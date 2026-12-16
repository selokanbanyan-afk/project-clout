#!/usr/bin/env python3
"""Write src/data/kitCatalog.ts from the Character v0.6 catalogue (M10 expansion, ADR-033).

    python3 scripts/character/gen_kit_catalog.py public/assets/character/assets.json src/data/kitCatalog.ts

- KIT_STYLES: every piece's game styles (meta.game_styles), the list the trend check reads (Dec 16:
  an item can have several styles).
- KIT_ART6: the 15 pieces that give art to game items that had none (or a close stand-in).
- KIT_CLOTHING6: the v0.6 pieces with no game item yet, as store items. Grade and price follow the
  rules below (the lead asked for prices set the way the M10 list was): names come from the catalogue.
"""
import json, sys, zlib

assets = json.load(open(sys.argv[1]))
A = assets['assets']
fem = {v['id']: v for v in A.values() if v.get('kind') == 'wardrobe' and v.get('body') == 'female'}

styles = {i: v['meta']['game_styles'] for i, v in sorted(fem.items())}
for k, v in assets['aliases'].items():
    body, i = k.split('/')
    if body == 'female':
        styles[i] = styles[v['id'].split('/')[1]]

ART = {  # game item id -> piece (README "The game's items that had no art")
    'van-angel-wings': 'wings_angel', 'butterfly-clips': 'clips_butterfly', 'edgewave-shades': 'shades_edgewave',
    'van-glitter-sneakers': 'sneakers_glitter', 'van-holographic-jacket': 'jacket_holographic', 'luxelane-clutch': 'clutch_luxelane',
    'van-patterned-socks': 'socks_patterned', 'pocket-pixel-pin': 'pin_pocketpixel', 'used-crown': 'crown_used',
    'studded-belt-bag': 'beltbag_studded', 'sunny-soda-cap': 'cap_sunnysoda', 'cheap-designer-bag': 'bag_designer_fake',
    'tb-butterfly-top': 'tee_threadbare_butterfly', 'threadbare-tote': 'tote_threadbare', 'tote-bag': 'tote_canvas',
}

SLOT = {'Legwear (new slot)': 'Legwear'}
COUTURE = {'dress_goth_lace'}
DESIGNER = {'pants_leather_black', 'jacket_racer_red', 'boots_thigh_black', 'boots_platform_goth', 'jacket_suit_black', 'pants_suit_black',
            'coat_trench_black', 'dress_prom_tulle', 'dress_slip_pink', 'top_corset_black', 'heels_platform_pink', 'jacket_fur_white',
            'coat_teddy_brown', 'loafers_chunky_black', 'blouse_victorian_black', 'dress_bodycon_red', 'oxfords_brogue_brown', 'boots_chelsea_black'}
BASIC_WORDS = ('socks', 'tights', 'stockings', 'joggers', 'leggings', 'shorts_athletic', 'tank_muscle', 'tee_ringer', 'tee_tiedye', 'beanie',
               'bandana', 'sunglasses_wayfarer', 'bracelet_kandi', 'piercing_nose', 'shorts_cargo', 'shorts_basketball', 'tank_basketball',
               'tee_layered', 'sneakers_high', 'slipons', 'boots_rain', 'dress_tee_black', 'dress_polo', 'shirt_oversized', 'hoodie_cropped',
               'top_compression', 'necklace_dogtags', 'glasses_round', 'top_sports_bra')
RANGE = {
    'Basic':    {'Legwear': (8, 20), 'Jewellery': (12, 30), 'Headwear': (12, 25), 'Eyewear': (18, 35), 'Bags': (30, 45), 'Tops': (18, 40),
                 'Bottoms': (22, 40), 'Shoes': (25, 40), 'Dresses': (30, 45), 'Outerwear': (38, 50)},
    'Trendy':   {'Legwear': (30, 60), 'Jewellery': (45, 150), 'Headwear': (50, 120), 'Eyewear': (50, 110), 'Bags': (80, 160), 'Tops': (60, 160),
                 'Bottoms': (60, 130), 'Shoes': (70, 180), 'Dresses': (95, 170), 'Outerwear': (85, 190)},
    'Designer': {'Jewellery': (1200, 2800), 'Bags': (2000, 2800), 'Tops': (1100, 1600), 'Bottoms': (1300, 2200), 'Shoes': (1300, 3400),
                 'Dresses': (1500, 3200), 'Outerwear': (2200, 3800), 'Headwear': (1100, 1800), 'Eyewear': (1100, 1600), 'Legwear': (1000, 1200)},
    'Couture':  {k: (22000, 36000) for k in ['Dresses', 'Outerwear', 'Tops', 'Bottoms', 'Shoes', 'Bags', 'Jewellery', 'Headwear', 'Eyewear', 'Legwear']},
}
STEP = {'Basic': 1, 'Trendy': 5, 'Designer': 100, 'Couture': 1000}

def grade(i):
    if i in COUTURE: return 'Couture'
    if i in DESIGNER: return 'Designer'
    if any(i.startswith(w) or w in i for w in BASIC_WORDS): return 'Basic'
    return 'Trendy'

def price(i, g, slot):
    lo, hi = RANGE[g][slot]
    f = (zlib.crc32(i.encode()) % 1000) / 999        # a stable spread inside the range
    p = lo + f * (hi - lo)
    s = STEP[g]
    return int(round(p / s) * s)

new = [v for v in fem.values() if v['meta'].get('new_in') == '0.6' and not v['meta'].get('game')]
def q(s): return s.replace("\\", "\\\\").replace("'", "\\'")
lines = []
for v in sorted(new, key=lambda v: (['Basic', 'Trendy', 'Designer', 'Couture'].index(grade(v['id'])), v['meta']['game_slot'], v['id'])):
    i, slot = v['id'], SLOT.get(v['meta']['game_slot'], v['meta']['game_slot'])
    g = grade(i)
    lines.append(f"  K6('{i}', '{q(v['name'])}', '{slot}', '{g}', '{v['meta']['game_styles'][0]}', {price(i, g, slot)}),")

out = f"""// ─────────────────────────────────────────────────────────────
// KIT CATALOG (M10 expansion, ADR-033): generated from the Character
// v0.6 catalogue by scripts/character/gen_kit_catalog.py. Do not edit by
// hand; change the script's rules and run it again.
//
// - KIT_STYLES: the game styles each piece counts for. An item can have
//   several styles (Dec 16); the trend check reads the whole list.
// - KIT_ART6: art for the game items that had none or a stand-in.
// - KIT_CLOTHING6: the {len(new)} v0.6 pieces that had no game item, on sale
//   with grades and prices set by the script's rules (Dec 16).
// ─────────────────────────────────────────────────────────────

import type {{ ClothingItem }} from './clothing';

export const KIT_STYLES: Record<string, string[]> = {json.dumps(styles, separators=(',', ':'))};

export const KIT_ART6: Record<string, string> = {json.dumps(ART, indent=2)};

const K6 = (kit: string, name: string, slot: ClothingItem['slot'], grade: ClothingItem['grade'], style: string, price: number): ClothingItem =>
  ({{ id: `k-${{kit.replace(/_/g, '-')}}`, name, slot, grade, style, price, kit }});

export const KIT_CLOTHING6: ClothingItem[] = [
{chr(10).join(lines)}
];
"""
open(sys.argv[2], 'w').write(out)
from collections import Counter
print(len(new), Counter(grade(v['id']) for v in new))
