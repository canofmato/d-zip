# d.zip Liquid Keyboard

1. Confirm installed Next, R3F, Drei, Blender and available navigation. Preserve existing dependency edits.
2. Build shared beveled meshes and child legends in modeling/keyboard/generate.py. Check public/models/keyboard.glb with verify.py and inspect Cycles front and side views.
3. Load GLB in src/components/LiquidKeyboard/Scene.tsx with studio environment and transmission. Compare browser capture with the front reference before input work.
4. Test input ownership, shortcuts and text editing. Use pointer IDs and physical codes to drive a shared press controller and animate local Y.
5. Render transient noise-warped ink below the base. Check overlap and fade in Chromium.
6. Integrate into src/app/page.tsx. Verify viewport fit, fallback, navigation, tsc, lint and production build. Document reproduction and measured geometry.
