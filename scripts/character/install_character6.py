#!/usr/bin/env python3
"""Copy what the game needs from a Character v0.6 package into public/assets/character/ (M10 expansion, ADR-033).

    python3 scripts/character/install_character6.py <Character_v0.6 folder> public/assets/character

The package's runtime is used as it is: rig6.js draws from palette-indexed atlases, so there is
no packing or colour swapping here (the v0.3 script, build_character_assets.py, is retired).
Copies: Runtime/atlas/*.png, Runtime/assets.json, Runtime/palettes.json, Rig/rig.json,
Rig/face.json, Rig/props.json, Poses/_all.json (as poses.json), Clips/*.clip.json.
"""
import json, shutil, sys
from pathlib import Path

src, dst = Path(sys.argv[1]), Path(sys.argv[2])
(dst / 'atlas').mkdir(parents=True, exist_ok=True)
(dst / 'clips').mkdir(exist_ok=True)
for p in sorted((src / 'Runtime' / 'atlas').glob('*.png')):
    shutil.copyfile(p, dst / 'atlas' / p.name)
for rel, name in [('Runtime/assets.json', 'assets.json'), ('Runtime/palettes.json', 'palettes.json'), ('Rig/rig.json', 'rig.json'),
                  ('Rig/face.json', 'face.json'), ('Rig/props.json', 'props.json'), ('Poses/_all.json', 'poses.json')]:
    shutil.copyfile(src / rel, dst / name)
for p in sorted((src / 'Clips').glob('*.clip.json')):
    shutil.copyfile(p, dst / 'clips' / p.name)
atlases = {a['atlas'] for a in json.load(open(dst / 'assets.json'))['assets'].values()}
missing = [a for a in atlases if not (dst / a).exists()]
print(f'{len(list((dst / "atlas").glob("*.png")))} atlases, {len(atlases)} used, missing: {missing or "none"}')
