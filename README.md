# After Sleep — PHASE II

Open After-Sleep-Phase-II.html in a modern WebGL 2 browser. This edition is self-contained. Audio starts with your first input. Progress lasts for the session.

## The Atelier

You begin facing Pearl in the central Atelier. Follow the circular inlays to the six sculptures. Approach their glowing markers and press E or tap the prompt. When all six are tuned, ascend at the central Axis and walk the new arches. Return to the center to descend.

## The lost lullaby

Follow the four bridges out to the eight original landscapes. You can walk around the coast, swim, cross the pearl curtains, or jump to any destination on the map. Collect the eight coral notes and play the lullaby at the Waiting Room. The cyan keepsakes and the Atelier are independent of the ending.

WASD walks. Drag or use the arrow keys to look. Hold Shift to run, Space to jump. M opens the map, R recenters, H hides the walking interface. On touchscreens use the stick and drag the scene.

## Director

Press C or use Director. Fly with WASD and Q/E for vertical motion. Choose a preset for a new viewpoint. Drag to frame your shot. On touch, use the stick and Rise or Descend. Fold with H. Exit with C, Escape or Exit. Your walking position is preserved. Lighting and film settings persist until reset.

Stills include the rendered scene without interface overlays. They preserve the viewport aspect ratio up to 4096 pixels tall. Large renders require sufficient GPU memory. Preview a looping arc, push, float or locked shot. Freeze stops environmental motion. The silent WebM exporter uses offline VP8 keyframes, supports browsers with lossy WebP canvas encoding and may take several minutes at high resolutions. Keep the tab active and start with 640 pixels. Playback duration is independent of render speed. The camera path repeats and scene time moves gently forward and backward each cycle. The export panel retains the last file for manual download.

## Build and verification

Run npm ci with Node.js 20+, then python3 build.py. The build uses the included Atlas font files and license notices. main.js contains the world, shader programs, camera controls and encoder. ui.html contains the interface and dependency notices. The thumbnails are captured from gameplay. For the optional movement regression test install Playwright for Python and Chromium at /usr/bin/chromium, then run python3 verify.py from the build folder.
