# 古文明 360 · Ancient Worlds 360

Walk reconstructed 3D streets of eight ancient civilizations (Egypt, Mesopotamia, Indus, China, Greece, Rome, Maya, Inca),
with daily life, inventions, architecture, trade, languages, beliefs, a comparative timeline and a number converter.
Chinese, English or both. Phone first, installable.

Open it: https://yct4792-cpu.github.io/ancient-worlds-360/ (the top `index.html` sends you to `docs/`).

- `dist/ancient-worlds-360.html`: everything in one file (this is what is published).
- `docs/`: the same page as an installable phone app (GitHub Pages can serve this folder).
- `data/civs.js`, `data/timeline.js`, `data/compare.js`: all text. `src/3d/scenes/*.js`: one street each, with its stops.
- `src/3d/kit.js`: textures, building parts, people, animals. `src/3d/viewer.js`: walking, bird's-eye view. `src/app.js`: pages.

## Lifelike people
Everyone on the eight streets, and every statue, is built from Microsoft Rocketbox avatars and motion capture
(MIT, (c) 2020 Microsoft). The clothing is made for this page.
- `tools/people/build_people.py RB_DIR ANIM_DIR data/people [names]` bakes bodies, heads, children, clothes and motions
  into `data/people/*.js` (needs `pip install bpy pillow numpy`).
- `src/3d/people.js` loads them, dresses each person and moves them. Scenes call `actor()` / `statue()` (via `kit.js`).
- The page loads `people/*.js` from beside itself, only for the street being walked.
- `node tools/crowd.mjs OUTDIR [street]` pictures everyone close up, `tools/statues.mjs OUTDIR` the statues,
  `tools/shots.mjs OUTDIR` plays through the greeting, `tools/perf.mjs` counts drawing cost.

## Change something
1. In some folder: `npm i three@0.169.0 esbuild@0.24.0 world-atlas@2 topojson-client@3 @sparticuz/chromium puppeteer-core`
   and set `NODE_MODULES` and `NODE_PATH` to that `node_modules`.
2. `python3 -I tools/build.py` rebuilds `dist/` and `docs/` (needs Pillow); add `--thumbs` after changing a scene.
3. `node tools/test.mjs` walks through the built page at phone size.

## Not checked
The streets are illustrative reconstructions, not surveys; each stop is labelled solid / inferred / debated.
Text was written by AI from general knowledge and not fact-checked line by line. Wikipedia and map pop-ups could not
be tested where this was built. Screen-tested only in a headless browser, not on a real phone.

Fonts: subsets of Noto Sans Egyptian Hieroglyphs and Noto Sans Cuneiform (SIL OFL). three.js (MIT). Land outline: world-atlas (Natural Earth).
