import test from 'node:test';
import assert from 'node:assert/strict';
import { KeyboardInput, physicalKey } from '../../src/components/LiquidKeyboard/input.ts';

test('separate owners, repeats and edits', () => {
  const input = new KeyboardInput();
  input.down('ShiftLeft', 'Shift');
  input.down('p1', 'A');
  input.down('p1', 'A');
  input.down('KeyA', 'A');
  input.up('p1');
  assert(input.held('A'));
  input.clear();
  assert(!input.held('A'));
  for (const key of ['Space', 'Period', 'Backspace', 'B', 'Enter']) input.down(key, key);
  assert.equal(input.text, 'AA b\n');
});
test('physical mapping and shortcuts', () => {
  assert.equal(physicalKey('KeyQ'), 'Q');
  assert.equal(physicalKey('MetaRight'), 'Cmd');
  assert.equal(physicalKey('Digit3'), undefined);
  const input = new KeyboardInput();
  input.down('MetaLeft', 'Cmd');
  input.down('KeyS', 'S', true);
  assert.equal(input.text, '');
});

test('recover missed shortcut releases without dropping a touch modifier', () => {
  const input = new KeyboardInput();
  input.down('MetaLeft', 'Cmd');
  input.down('ShiftLeft', 'Shift');
  input.down('pointer2', 'Shift');
  input.syncModifiers({ metaKey: false, shiftKey: false, ctrlKey: false, altKey: false });
  assert(!input.held('Cmd'));
  assert(input.held('Shift'));
  input.up('pointer2');
  assert(!input.held('Shift'));
});
