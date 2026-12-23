# After Sleep — PHASE III, Two Skies

Open After-Sleep-Phase-III.html in a modern WebGL 2 browser. This edition is self-contained. Audio starts with your first input. Progress lasts for the session.

The world has two modes, day and night. Press N, or the Night button at the top, to change it. The change takes six seconds and the choice is remembered in this browser. Add #night or #day to the address to open in that mode.

Eight shores are eight hours of one night, from 23:12 to 06:12. Every surface reflects the hour of the opposite shore. Coral can fill a sky, and it marks the one thing a hand can touch. The full grammar, tokens and asset guidance are in [brand/GRAMMAR.md](brand/GRAMMAR.md).

| Shore | Primitive | Image |
|---|---|---|
| The Terminal | Horizon | The keyboard is the ground, then it rises and breaks like a wave |
| The Archive | Veil | A book stands open and every page kept one second of daylight |
| The Observatory | Orbit | An instrument wide enough to hold an evening while morning has started outside |
| The Garden | Pearl | One drop is about to fall with the whole morning inside it, upside down |
| The Exchange | Thread | One silk is drawn through the eye of a needle and fills the sky |
| The Pool | Ripple | Two hands lifted the water and the night came with it |
| The Cathedral | Veil | A vault made of the gaps between threads |
| The Waiting Room | Horizon | A pearl and its reflection make an eye, and the door is its pupil |

## The Atelier

You begin facing Pearl in the central Atelier. Follow the circular inlays to the six sculptures. Approach their glowing markers and press E or tap the prompt. Each form completes its verb when tuned. Pearl settles, Thread carries, Orbit measures, Veil permits, Ripple answers, Horizon joins. When all six are tuned, ascend at the central Axis and walk the new arches. The two skies agree there. Return to the center to descend.

## The lost lullaby

Follow the four bridges out to the eight original landscapes. You can walk around the coast, swim, cross the pearl curtains, or jump to any destination on the map. Collect the eight coral notes and play the lullaby at the Waiting Room. The cyan keepsakes and the Atelier are independent of the ending.

WASD walks. Drag or use the arrow keys to look. Hold Shift to run, Space to jump. N changes day and night. P opens a clean still. M opens the map, R recenters, H hides the walking interface. On touchscreens use the stick and drag the scene.

## The shores wake

Each shore sleeps until you do one thing with your body there. It stays awake for the session and the other shores can see it. None of this is needed for the ending.

| Shore | What to do |
|---|---|
| The Terminal | Walk into the wave and keep walking up. Step on the pearl key at the crest. Space lets go |
| The Archive | Walk between the pages, then step inside |
| The Observatory | Step on the moon under the ring. Hold still when it crosses the evening |
| The Garden | Walk under the drop and look inside |
| The Exchange | Take hold of the threads |
| The Pool | Climb the stairs and let go. You fall into the other side, and Surface brings you back |
| The Cathedral | Hold the second thread at the far end of the nave |
| The Waiting Room | Lie down on the pearl. If the other seven are awake, morning comes |

You can also dive anywhere in open water. When four shores are awake, wait on a bridge and the Tide will come to you.

## Pictures

Press P anywhere, or use the Still button at the top. The game takes what you see with no interface and no labels, and shows it. Choose the screen's shape, 16:9, 21:9, 4:3, 1:1, 4:5 or 9:16, then save. Pictures are about four megapixels. The aim is that any frame can be used as a graphic, in both worlds.

## Director

Press C or use Director. Fly with WASD and Q/E for vertical motion. Choose a preset for a new viewpoint. Drag to frame your shot. On touch, use the stick and Rise or Descend. Fold with H. Exit with C, Escape or Exit. Your walking position is preserved. Lighting and film settings persist until reset. Sky above and Sky in the water place any shore under any two hours. Light persistence sets how long a highlight stays on the film. Move, The night plays a ten-shot film joined by seams and can also be exported.

Stills include the rendered scene without interface overlays. They preserve the viewport aspect ratio up to 4096 pixels tall. Large renders require sufficient GPU memory. Preview a looping arc, push, float or locked shot. Freeze stops environmental motion. The silent WebM exporter uses offline VP8 keyframes, supports browsers with lossy WebP canvas encoding and may take several minutes at high resolutions. Keep the tab active and start with 640 pixels. Playback duration is independent of render speed. The camera path repeats and scene time moves gently forward and backward each cycle. The export panel retains the last file for manual download.

## Build and verification

Run npm ci with Node.js 20+, then python3 build.py. The build uses the included Atlas font files and license notices. sky.js holds the nine hours and the analytic sky. matter.js holds the materials. places.js and atelier.js hold the shores and the six forms. life/ holds one file for each shore's waking, the other side, the Tide, the ground up close and the small finds. sound.js makes every sound in the browser. main.js holds the terrain, water, compositor, controls, camera and encoder. The plan for the world is in [brand/WORLD.md](brand/WORLD.md). engrave.js draws the lines on land and water, and heavens.js holds the great dials, the ringed planet and the star figures. dev/frames.mjs drops a person at random places with random looks, in day or night, and makes a sheet of what they would see. dev/look.mjs photographs and films the real game, and dev/listen.mjs renders and measures its sound. ui.html contains the interface and dependency notices. The thumbnails are captured from gameplay. For the regression test run npm i --no-save playwright-core, then node verify.mjs. Set CHROME to a Chrome or Chromium path if it is not /usr/bin/google-chrome. Seven independent parts cover the coast walk, six tunings and the Choir, all thresholds with keepsakes, notes and the ending, real keyboard entry, Director stills, the silent loop and touch.
