"""Build the game's character assets from the Character v0.3 package (M10, ADR-028).

    python3 scripts/character/build_character_assets.py <path to Character_v0.3> [out dir]

What it does
  1. Reads the package's manifest (1,637 assets) and atlases (one small PNG + JSON per asset).
  2. Adds nine hair colours by exact ramp swaps of the black hair (every pixel that is one of the
     7 black-ramp colours becomes the same step of the new ramp; outline, shadow, alpha and
     placement stay as drawn). Hair ties pick the accent ramp farthest in hue from the new colour.
  3. Packs every frame into 41 sheets grouped by what a character loads together, and writes one
     index, character.json: aid -> z, slot override and frames [sheet, x, y, w, h, ox, oy].
  4. Copies rig.json and poses.json unchanged.
  5. Checks the swap: outside the 7 ramp colours (and the swapped tie), every new-colour pixel
     equals its black source pixel.

The package itself is never modified. Output: public/assets/character/.
"""
import colorsys, json, os, shutil, sys
from collections import defaultdict
from PIL import Image

PKG = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else 'public/assets/character'
hx = lambda h: (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
ramp = lambda *c: [hx(x) for x in c]

BLACK = ramp('0a080e', '141019', '1f1826', '2c2234', '3d2f45', '554260', '76618a')
ACCENTS = {  # the kit's tie ramps (Source/hair.py, hair2.py)
    'teal': ramp('0c1c26', '143241', '1c4a5a', '23656f', '2f8582', '4ea79a', '7ccab6'),
    'pink': ramp('3c1630', '6a2850', '9a3f72', 'c45e92', 'e283b0', 'f3a9cb', 'ffd2e4'),
    'plum': ramp('120a16', '211024', '351730', '4e1f38', '6c2c40', '93414a', 'c06a5a'),
}
# Nine new 7-step ramps, darkest to lightest, hue-shifted like the kit's own (A1, Dec 16)
NEW = {
    'auburn':     ramp('1e0a0c', '3a1214', '5a1c1a', '7c2a20', '9c3c28', 'bc5a38', 'd8824e'),
    'chestnut':   ramp('1c0e0c', '341a14', '4e2a1c', '6a3c26', '865232', 'a46c44', 'c48e60'),
    'ashbrown':   ramp('1a1418', '2e2628', '463a3a', '5e5050', '786a66', '968a82', 'b8ada4'),
    'golden':     ramp('3e2a10', '6a4818', '966a22', 'bc8e30', 'd8b046', 'ecce6a', 'faea9e'),
    'strawberry': ramp('3a1a14', '64301e', '8e4a2c', 'b4663a', 'd08a52', 'e6ac72', 'f6d09a'),
    'lavender':   ramp('2a1e3e', '46345e', '64507e', '8470a0', 'a492be', 'c4b4d8', 'e4d8f0'),
    'cobalt':     ramp('0c1230', '162258', '203482', '2c4cac', '4870cc', '74a0e4', 'b0d0f6'),
    'cherry':     ramp('2a0614', '4a0c22', '720f2e', '9c1838', 'c42a44', 'e04e5c', 'f4848a'),
    'mint':       ramp('0e2a24', '16463a', '206650', '34886a', '58aa88', '88cca8', 'c0ecd0'),
}

def hue(rgb):
    return colorsys.rgb_to_hls(*(c / 255 for c in rgb))[0]

def hue_gap(a, b):
    d = abs(hue(a) - hue(b)); return min(d, 1 - d)

def tie_for(new_ramp):
    """The accent ramp whose midtone is farthest in hue from the new colour's midtone."""
    mid = new_ramp[3]
    return max(ACCENTS, key=lambda k: hue_gap(ACCENTS[k][3], mid))

man = {a['aid']: a for a in json.load(open(f'{PKG}/manifest.json'))}
cache = {}
def atlas(aid):
    if aid not in cache:
        base = f"{PKG}/{man[aid]['atlas']}"
        cache[aid] = (Image.open(base + '.png').convert('RGBA'), json.load(open(base + '.json'))['frames'])
    return cache[aid]

def frames_of(aid):
    """-> {key: (RGBA image of the trimmed frame, ox, oy)}"""
    img, fr = atlas(aid)
    out = {}
    for key, f in fr.items():
        r, ss = f['frame'], f['spriteSourceSize']
        out[key] = (img.crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h'])), ss['x'], ss['y'])
    return out

def recolour(im, src, dst, accent_src=None, accent_dst=None):
    px = im.load(); im = im.copy(); out = im.load()
    table = {s: d for s, d in zip(src, dst)}
    if accent_src: table.update({s: d for s, d in zip(accent_src, accent_dst)})
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and (r, g, b) in table:
                out[x, y] = table[(r, g, b)] + (a,)
    return im

# ---------------------------------------------------------------- 1. collect every frame
entries = {}   # aid -> {'z', 'slot', 'group', 'frames': {key: (img, ox, oy)}}
def group_of(a):
    k = a['kind']
    if k in ('body', 'underwear'): return 'body'
    if k == 'face':
        t = a['meta'].get('tone')
        return f'face_t{t}' if t else 'face_hair'
    if k == 'hair': return f"hair_{a['style']}"
    if k == 'wardrobe':
        s = a['slot']
        g = {'tops': 'top', 'bottoms': 'bottom', 'onepiece': 'dress', 'outerwear': 'outer', 'footwear': 'shoes', 'footwear_over': 'shoes'}.get(s, 'acc')
        return f"wear_{a['bt']}_{g}"
    return None

for aid, a in man.items():
    g = group_of(a)
    if not g: continue
    entries[aid] = {'z': a['z'], 'slot': a.get('slot_override'), 'group': g, 'frames': frames_of(aid)}
    if a['kind'] == 'hair' and a['color'] == 'black':
        tied = {'afro_puff': 'teal', 'high_ponytail_lift': 'pink', 'twin_braids': 'pink'}.get(a['style'])
        for name, rp in NEW.items():
            naid = aid.replace('__black__', f'__{name}__')
            acc = tie_for(rp) if tied else None
            fr = {}
            for key, (im, ox, oy) in entries[aid]['frames'].items():
                fr[key] = (recolour(im, BLACK, rp, ACCENTS[tied] if tied else None, ACCENTS[acc] if tied else None), ox, oy)
            entries[naid] = {'z': a['z'], 'slot': a.get('slot_override'), 'group': g, 'frames': fr, 'check': (aid, set(BLACK) | (set(ACCENTS[tied]) if tied else set()))}
# Underwear is referenced like a wardrobe piece: "<body>__underwear"
for bt in ('female', 'male'):
    entries[f'{bt}__underwear'] = entries.pop(f'underwear_{bt}')

# ---------------------------------------------------------------- 2. check the swaps
bad = 0
for aid, e in entries.items():
    if 'check' not in e: continue
    src, allowed = e['check']
    for key, (im, _, _) in e['frames'].items():
        a = entries[src]['frames'][key][0].load(); b = im.load()
        for y in range(im.height):
            for x in range(im.width):
                pa, pb = a[x, y], b[x, y]
                if pa[3] != pb[3]: bad += 1
                elif pa[3] and pa[:3] not in allowed and pa != pb: bad += 1
print('swap check: pixels changed outside the ramps =', bad)
assert bad == 0

# ---------------------------------------------------------------- 3. pack
if os.path.isdir(OUT): shutil.rmtree(OUT)
os.makedirs(f'{OUT}/sheets')
groups = defaultdict(list)
for aid, e in entries.items():
    for key, (im, ox, oy) in e['frames'].items():
        groups[e['group']].append((aid, key, im, ox, oy))
index = {aid: {'z': e['z'], 'slot': e['slot'], 'frames': {}} for aid, e in entries.items()}
MAXW = 1024
for g, items in sorted(groups.items()):
    items.sort(key=lambda t: -t[2].height)
    x = y = row_h = 0; placed = []
    for aid, key, im, ox, oy in items:
        if x + im.width > MAXW: x, y, row_h = 0, y + row_h + 1, 0
        placed.append((aid, key, im, ox, oy, x, y)); x += im.width + 1; row_h = max(row_h, im.height)
    sheet = Image.new('RGBA', (MAXW, y + row_h), (0, 0, 0, 0))
    for aid, key, im, ox, oy, px, py in placed:
        sheet.paste(im, (px, py)); index[aid]['frames'][key] = [g, px, py, im.width, im.height, ox, oy]
    sheet.save(f'{OUT}/sheets/{g}.png', optimize=True)

json.dump({'version': 1, 'source': 'Character v0.3', 'newHairColours': list(NEW), 'assets': index},
          open(f'{OUT}/character.json', 'w'), separators=(',', ':'))
for f in ('rig.json', 'poses.json'):
    shutil.copy(f'{PKG}/Rig/{f}', f'{OUT}/{f}')
print(len(index), 'assets in', len(groups), 'sheets')
