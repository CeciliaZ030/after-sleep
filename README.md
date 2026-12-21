# After Sleep · Tidelands

Use Node.js 20+ with npm and Python 3.10+ in this folder.

    npm ci
    python3 build.py

Open After-Sleep-Tidelands.html locally in a WebGL 2 browser. Everything needed to play is embedded. No server or account is needed.

Walk with WASD and drag to look, or use the arrow keys or Mouse look. Shift runs, Space jumps and deep water switches to swimming. Press E or click to interact. M opens the map and fast travel, R recenters on the current district, H hides the HUD. Touch players can use the stick, drag the view and tap prompts.

Start at the keyboard. Follow the peach road between the eight districts, cross four bridges to the central lighthouse and use the lift there. Recover all eight musical notes and return to Gate 08 to play the lullaby. The cyan diamond keepsakes are optional. Progress lasts for the session. The world has a finite swimming boundary.

## Editing

main.js contains the Three.js scene, procedural terrain, buildings, water shaders, interactions and controls. ui.html supplies the interface and license notices. The eight numbered gzip files contain converted Blender geometry and materials. Corresponding WebP images are the travel thumbnails. To optionally regenerate geometry from the separate original Blender studio files, put the eight named .blend files under Blender/ and run blender -b -P export.py from this folder. Building from the supplied geometry requires no Blender installation.
