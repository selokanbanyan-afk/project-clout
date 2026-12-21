"""Install the Neon Editorial scene engine (M12-2) from a Development and Builds package.

Usage: python3 scripts/scene/install_scene.py <unzipped development-and-builds or clout-tycoon-backgrounds folder>

Builds public/scene/ct-scene.js: the package's scene files, unchanged, in one classic script
(engine.js, pets.js, pieces.js, scenery.js, locations.js, people.js), with the room data
(source/custom/rooms/*.bin and, from preview 12, views/*.bin as base64, ramps.json) in front, wrapped in a function so nothing leaks,
and one export: globalThis.CTScene = { RE, PIECES, PETS, LOCATIONS, makeLocation, CROWD, KIT, RAMPS, ROOMS, VIEWS }.
The files rely on globalThis.CTRig, which the game loads first (src/character/neon/ct-rig.bundle.js).
It is loaded after the first screen (src/world/scene.ts). Re-run for a numbered update; never edit the output.
"""
import base64, json, pathlib, sys

src = pathlib.Path(sys.argv[1])
if not (src / 'source' / 'custom').exists():
    src = src / 'development-and-builds'
custom = src / 'source' / 'custom'
out = pathlib.Path(__file__).resolve().parents[2] / 'public' / 'scene'
out.mkdir(parents=True, exist_ok=True)

ramps = json.loads((custom / 'rooms' / 'ramps.json').read_text())
rooms = {p.stem: base64.b64encode(p.read_bytes()).decode() for p in sorted((custom / 'rooms').glob('*.bin'))}
# Preview 12: the window outlooks a home can choose (views/<outlook>-<light>.bin).
views = {p.stem: base64.b64encode(p.read_bytes()).decode() for p in sorted((custom / 'views').glob('*.bin'))} if (custom / 'views').exists() else {}
# The version: the package's catalog (preview 12), or home-slots.json (the backgrounds package, preview 17).
version = json.loads((src / 'data' / 'catalog.json').read_text())['version'] if (src / 'data' / 'catalog.json').exists() else json.loads((src / 'home-slots.json').read_text())['version']
parts = [f'// Clout Tycoon scene engine, built by scripts/scene/install_scene.py from Neon Editorial {version}. Do not edit.',
         '(function () {', '"use strict";',
         'const RAMPS = ' + json.dumps(ramps, separators=(',', ':')) + ';',
         'const ROOMS = ' + json.dumps(rooms, separators=(',', ':')) + ';',
         'const VIEWS = ' + json.dumps(views, separators=(',', ':')) + ';']
# The package's script order (preview 17's pack.ps1; files a package doesn't have are skipped).
ORDER = ['engine.js', 'pets.js', 'yinyang.js', 'pieces.js', 'scenery.js', 'detail.js', 'streets.js', 'locations.js', 'polish.js',
         'polish-parks.js', 'polish-outdoor.js', 'polish-shops.js', 'polish-food.js', 'polish-indoor.js', 'people.js']
for f in [f for f in ORDER if (custom / f).exists()]:
    parts.append(f'// ---- {f} ----')
    parts.append((custom / f).read_text())
parts.append(f'globalThis.CTScene = {{ RE, PIECES, PETS, LOCATIONS, makeLocation, CROWD, KIT, RAMPS, ROOMS, VIEWS, YINYANG: typeof YINYANG === "undefined" ? null : YINYANG, version: {json.dumps(version)} }};')
parts.append('})();')
(out / 'ct-scene.js').write_text('\n'.join(parts))
print('built', out / 'ct-scene.js', round((out / 'ct-scene.js').stat().st_size / 1024), 'KB,', version)
