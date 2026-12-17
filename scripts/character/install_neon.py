"""Install the Neon Editorial character rig (M12) from a Development and Builds package.

Usage: python3 scripts/character/install_neon.py <unzipped development-and-builds folder>

Copies, unchanged:
  rig/ct-rig.bundle.js      -> src/character/neon/ct-rig.bundle.js   (the rig; sets globalThis.CTRig)
  v06/from-v06.js           -> src/character/neon/from-v06.js        (draws v0.6 looks; sets globalThis.CTFromV06)
  data/catalog.json         -> src/character/neon/catalog.json       (every valid id)
  data/recurring-cast.json  -> src/character/neon/recurring-cast.json
and writes src/character/neon/VERSION.txt. Re-run it when a numbered update arrives; never edit the copies.
"""
import json, pathlib, shutil, sys

src = pathlib.Path(sys.argv[1])
if not (src / 'rig' / 'ct-rig.bundle.js').exists():
    src = src / 'development-and-builds'
out = pathlib.Path(__file__).resolve().parents[2] / 'src' / 'character' / 'neon'
out.mkdir(parents=True, exist_ok=True)
for a, b in [('rig/ct-rig.bundle.js', 'ct-rig.bundle.js'), ('v06/from-v06.js', 'from-v06.js'),
             ('data/catalog.json', 'catalog.json'), ('data/recurring-cast.json', 'recurring-cast.json')]:
    shutil.copyfile(src / a, out / b)
version = json.loads((src / 'data' / 'catalog.json').read_text())['version']
(out / 'VERSION.txt').write_text(f'{version}\nInstalled by scripts/character/install_neon.py. Do not edit these copies.\n')
print('installed', version, 'into', out)
