"""Optional Chromium smoke test. Set URL to target a running Next server."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 1280, 'height': 820}, has_touch=True)
    page.goto(os.getenv('URL', 'http://127.0.0.1:3000'))
    page.wait_for_selector('[data-status=ready]', timeout=30000)
    output = page.locator('output')

    def press(x, y, touch=False):
        box = page.locator('canvas').bounding_box()
        assert box['x'] >= 0 and box['x'] + box['width'] <= page.viewport_size['width']
        assert output.bounding_box()['y'] < page.viewport_size['height']
        action = page.touchscreen.tap if touch else page.mouse.click
        action(box['x']+x*box['width'], box['y']+y*box['height'])

    press(.12, .21)
    press(.2, .21, True)
    for code in ['Shift+a', 'Space', 'Period', 'Backspace', 'Enter', 'Control+b']:
        page.keyboard.press(code)
    assert output.text_content() == 'qwA \n'
    page.evaluate("document.body.appendChild(document.createElement('input')).focus()")
    page.keyboard.press('x')
    assert output.text_content() == 'qwA \n'
    page.evaluate("document.querySelector('input').remove()")
    page.keyboard.down('g')
    page.keyboard.down('h')
    page.keyboard.up('g')
    page.keyboard.up('h')
    expected = 'qwA \ngh'
    for w, h in [(820,1180),(390,844),(320,568),(844,390)]:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(550)
        press(.12, .21, True)
        expected += 'q'
        page.wait_for_function("s => document.querySelector('output').textContent === s", arg=expected)
    page.emulate_media(reduced_motion='reduce')
    page.keyboard.press('x')
    assert output.text_content() == expected+'x'
    page.route('**/keyboard.glb', lambda route: route.abort())
    page.reload()
    page.wait_for_timeout(2000)
    page.locator('button[aria-label=Q]').click()
    expect(output).to_have_text('q')
    page.add_init_script("""const get = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type, ...args) {
          return type === 'webgl2' ? null : get.call(this, type, ...args);
        }""")
    page.reload()
    page.wait_for_selector('[data-status=failed]')
    page.locator('button[aria-label=W]').tap()
    page.wait_for_timeout(350)
    assert output.text_content() == 'w'
    browser.close()
    print('Passed pointer, touch, modifier, editing, focus, viewport and fallback checks')
