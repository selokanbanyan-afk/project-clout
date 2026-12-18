# Clout Tycoon × Neon Editorial: missing assets and naming conventions

For the design chats (Character Design, Background Design) and the Studio Testing session that builds the
packages. From the Clout Tycoon build (M12, 17 December 2026), after importing **Neon Editorial preview 2**.

The game now draws every character with `ct-rig.bundle.js` and will draw homes and locations with the
scene engine (`source/custom/`). Below: (1) the naming rules the game depends on, so later updates drop in
without breaking saves; (2) what the game needs that has no art yet, with the id the game will look for.

---

## 1. Naming conventions

The game stores ids in players' saves. **An id, once shipped, is never renamed or reused.** Display names
(`name`, labels, lines) can change freely at any time.

### General

- Ids are lowercase ASCII, no spaces, no accents, no capitals.
- If a rename is unavoidable, add it to `CHANGELOG.md` as `old_id → new_id` (and keep the old id working
  for one update if possible). A removed id is listed as `removed: old_id`.
- Every package keeps `data/catalog.json` with `version` (`neon-preview-2` → `neon-preview-3` …). The game
  checks every id it uses against the catalogue on each update.
- New things are added; nothing existing is re-ordered in a way that changes what an id means.

### Characters (the rig catalogue)

| What | Rule | Examples in preview 2 |
| --- | --- | --- |
| Slots | Fixed set; a new slot is a new key, never a rename | `hair`, `hat`, `top`, `outer`, `bottom`, `dress`, `socks`, `shoes`, `neck`, `ears`, `wrist`, `bag`, `hand`, `belt`, `gloves`, `rings`, `hairacc`, `piercing`, `pin`, `wings`, `warmers`, `pattern`, `hairFx` |
| Items in a slot | `snake_case`, unique within the slot, named for the shape, not the colour (colour is a field) | `big_tee`, `crop_cami`, `box_braids`, `twin_tails` |
| Poses | `snake_case`, one action | `finger_guns`, `hair_flip`, `mirror_selfie`, `sitphone` |
| Two-person poses (new) | `duo_<action>`, one pose per side: `duo_<action>_a` (left) and `duo_<action>_b` (right), drawn to stand 40 px apart, feet on the same line | `duo_hug_a`, `duo_hug_b` |
| Expressions | One lowercase word | `calm`, `smug`, `bored` |
| Hand props | `snake_case` noun, in the `hand` slot | `phone`, `coffee`, `mic` |
| Patterns | `snake_case` | `plaid`, `tiedye` |
| Colours | Hex (`#rrggbb`), never names | `#d55763` |
| Bodies and builds | Fixed: `feminine`, `masculine`, `neutral`; `slim`, `curvy`, `broad` | |
| Recurring cast | Keyed by first name, lowercase; the name is what players see | `rowan` (Park keeper) |

### Places (the scene engine)

| What | Rule | Examples |
| --- | --- | --- |
| Locations | `kebab-case`, named for the place | `city-street`, `cafe-terrace`, `night-market` |
| Homes | `kebab-case`; the 8 tier homes keep their ids; a variant home is its own id | `bedroom-corner`, `penthouse` |
| Pictures | `<id>-<light>.png`, light = `day`, `evening` or `night`; homes add `-empty`, `-furnished`, `-furnished-front` | `city-street-night.png`, `1-bedroom-corner-day-furnished.png` |
| Furniture pieces | A kind (`sofa`, `chair`, `desk`, `computer`, `table`, `tabletop`, `lamp`, `studio`, `decor`, `plant`, `rug`, `wallart`, `big`, `pet`) + a short lowercase id unique within the kind; the game refers to `<kind>.<id>` | `sofa.modern`, `big.tank` |
| Pets | One lowercase word | `cat`, `dog`, `bunny` |

---

## 2. Missing assets

Each row gives the id the game will look for (please use it, or tell us the id you chose), what it is,
and where the game uses it. **Priority:** 1 = blocks something the game already does; 2 = the game has the
feature but shows a stand-in; 3 = planned.

Until art arrives, the game leaves the thing **blank** (not drawn), or uses the noted stand-in for places.

### 2.1 Clothing with no exact match (left blank in the game now)

These are sold in the game and players may own them. They are currently not drawn at all. Please draw
them as new items in the named slot. The second column is the game's own id (v0.6), for the converter.

| New id (slot) | Game id (v0.6) | What it should look like | Priority |
| --- | --- | --- | --- |
| `bondage_tartan` (bottom) | `pants_bondage_tartan` | Tartan bondage trousers: straps between the legs, D-rings | 1 |
| `leather` (bottom) | `pants_leather_black` | Black leather trousers with a sheen | 1 |
| `pleated_wide` (bottom) | `pants_pleated_cream` | Cream pleated wide-leg trousers | 1 |
| `tartan_belted` (dress) | `dress_tartan_punk` | Tartan mini dress with a belt, punk | 1 |
| `battle_vest` (outer) | `vest_battle_denim` | Denim vest covered in studs and patches | 1 |
| `waistcoat` (outer) | `vest_suit_grey` | Grey suit waistcoat with buttons | 1 |
| `utility_vest` (outer) | `vest_utility_tech` | Utility vest with many pockets | 1 |
| `shell` (outer) | `jacket_shell_tech` | Technical shell jacket, taped seams, hood | 1 |
| `racer_leather` (outer) | `jacket_racer_red` | Racing leather jacket, stripes and patches | 1 |
| `bow_cardigan` (outer) | `cardigan_cropped_pink` | Cropped cardigan with bow buttons | 1 |
| `shirt_tie` (top) | `shirt_white_tie` | White shirt with a school tie | 1 |
| `sunset_tee` (top) | `tee_oversized_sunset` | Oversized tee with a retro sunset print | 1 |
| `glitter_sneakers` (shoes) | `sneakers_glitter` | Sneakers covered in glitter | 1 |
| `bow_flats` (shoes) | `flats_bow_pink` | Ballet flats with bows | 1 |
| `patterned` (socks) | `socks_patterned` | Socks with a pattern (any pattern from the pattern list) | 1 |
| `pocket_pixel` (pin) | `pin_pocketpixel` | Brand pin for "Pocket Pixel" (a fictional game brand: a small pixel-art handheld console) | 1 |

Also: a **wallet chain worn with a belt** (two things in `belt` today): either a `chain` slot, or a belt
item `belt_chain` that draws both. Priority 2.

### 2.2 Character poses and props

| Id | What | Where the game uses it | Priority |
| --- | --- | --- | --- |
| `duo_hug_a`, `duo_hug_b` | Two characters hugging | Date ending "Hug", hangouts | 1 |
| `duo_kiss_a`, `duo_kiss_b` | Face to face, a kiss (nothing more) | Date ending "Kiss" | 1 |
| `duo_hold_hands_a`, `duo_hold_hands_b` | Walking or standing holding hands | Dates, going public | 2 |
| `duo_sit_a`, `duo_sit_b` | Sitting side by side (bench, café table) | Hangouts at a café, picnic | 2 |
| `sleep` (+ face `asleep`) | Lying down asleep | Sleep, the night in the Studio | 2 |
| `gaming` + prop `controller` | Holding a game controller, leaning in | Game clip, streams, Gaming niche | 2 |
| `eat` + props `fork`, `plate`, `snack` | Eating, tasting | Taste test, dinner hangouts, Travel niche | 2 |
| `spin` | Turning around for an outfit reveal (a few frames) | Outfit transition | 2 |
| `scare`, `laugh_big` | A jump-scare and laughing hard | Prank video, Comedy niche | 2 |
| `desk_type` + prop `headset` | Sitting at a desk typing, headset on | Streams, internet-café job | 2 |
| props `shopping_bag`, `gift_box`, `camera` | Held in the hand | Gifted posts, unboxing, photoshoots | 2 |

### 2.3 Pets

| Id | What | Priority |
| --- | --- | --- |
| `hamster`, `parrot`, `fox`, `axolotl` | Scene pets like `cat`, `dog`, `bunny` (idle animation in a home) | 3 |
| Pet sheets for `cat`, `dog`, `bunny` (and the four above) | A still per pet, for store and Home cards | 3 |

### 2.4 Places

The game will use the noted stand-in until each arrives.

| Id | What | Where the game uses it | Stand-in | Priority |
| --- | --- | --- | --- | --- |
| `arcade` | An arcade, day and night | Hangouts and dates | `cafe` at night | 1 |
| `picnic` | A picnic blanket on grass | The Picnic date | `garden` | 2 |
| `runway` | A fashion runway | Fashion niche special "Walk the runway" | `rooftop` | 2 |
| `festival-stage` | Festival stage and dance floor | Festival dance-off, festival job | `rooftop` | 2 |
| `open-mic` | Small open-mic stage | Comedy jobs | `cinema` | 3 |
| `internet-cafe` | Internet café | Gaming job | `cafe` | 3 |
| `casino` | Casino floor | Job | `hotel-lobby` | 3 |
| `factory` | Factory floor | Job | `office` | 3 |
| Town map | The map of the town with the places and shops | Map screen | Today's drawn map | 2 |

Home variants (real-estate listings that have no art of their own; today they reuse their tier's home).
Same pictures as the tier homes: empty, furnished, furnished-front, day and night, with furniture slots.

| Id | Name | Tier home it reuses | Priority |
| --- | --- | --- | --- |
| `bakery-room` | Room above a bakery | `rented-room` | 3 |
| `attic-room` | Attic room with a skylight | `rented-room` | 3 |
| `trainline-studio` | Studio flat by the train line | `small-apartment` | 3 |
| `garden-flat` | Garden-level apartment | `small-apartment` | 3 |
| `balcony-flat` | Apartment with a balcony | `city-apartment` | 3 |
| `warehouse-unit` | Converted warehouse unit | `city-apartment` | 3 |
| `nightclub-loft` | Loft above a nightclub | `loft` | 3 |
| `artists-loft` | Artists' loft | `loft` | 3 |
| `garage-townhouse` | Townhouse with a garage studio | `townhouse` | 3 |
| `canal-townhouse` | Canal-side townhouse | `townhouse` | 3 |
| `gated-mansion` | Gated mansion | `mansion` | 3 |
| `hillside-villa` | Hillside villa | `mansion` | 3 |
| `glass-penthouse` | Glass-box penthouse | `penthouse` | 3 |
| `rooftop-penthouse` | Penthouse with a rooftop studio | `penthouse` | 3 |

### 2.5 Furniture with no piece (left blank in the game now)

Sold in the game; not drawn until a piece exists. Please add them as pieces; the kind is a suggestion.
Each should animate where it makes sense, as the existing pieces do (lights glow, screens flicker).

| Game id | Name | Suggested piece | Priority |
| --- | --- | --- | --- |
| `comfy-bed` | Comfy bed | `big.comfy_bed` | 2 |
| `loft-bed` | Loft bed | `big.loft_bed` | 2 |
| `side-table` | Side table | `table.side` | 2 |
| `wall-shelf` | Wall shelf | `wallart.shelf` | 2 |
| `mannequin` | Mannequin | `decor.mannequin` | 2 |
| `full-length-mirror` | Full-length mirror | `decor.long_mirror` | 2 |
| `shoe-wall` | Shoe wall | `big.shoe_wall` | 2 |
| `sewing-machine` | Sewing machine | `tabletop.sewing` | 2 |
| `vanity-mirror` | Vanity mirror | `big.vanity` | 2 |
| `walk-in-wardrobe` | Walk-in wardrobe | `big.walk_in` | 2 |
| `atelier-wall` | Atelier wall | `big.atelier` | 2 |
| `neon-lol-sign` | Neon "LOL" sign | `wallart.lol` | 2 |
| `costume-rack` | Costume rack | `decor.costume_rack` | 2 |
| `rubber-chicken-shelf` | Rubber-chicken shelf | `wallart.chicken_shelf` | 2 |
| `laugh-track-speaker` | Laugh-track speaker | `decor.laugh_speaker` | 2 |
| `stool-and-mic` | Stool and mic | `big.stool_mic` | 2 |
| `prop-chest` | Prop chest | `decor.prop_chest` | 2 |
| `mini-comedy-stage` | Mini comedy stage | `big.comedy_stage` | 2 |
| `led-strips` | LED strips | `wallart.led_strips` | 2 |
| `figurine-shelf` | Figurine shelf | `wallart.figurines` | 2 |
| `old-console` | Old console | `tabletop.console` | 2 |
| `gaming-desk` | Gaming desk | `desk.gaming` | 2 |
| `gaming-rig` | Gaming rig | `computer.rig` | 2 |
| `battle-station` | Battle station | `big.battle_station` | 2 |
| `spice-rack` | Spice rack | `wallart.spices` | 2 |
| `souvenir-shelf` | Souvenir shelf | `wallart.souvenirs` | 2 |
| `globe` | Globe | `tabletop.globe` | 2 |
| `suitcase-stack` | Suitcase stack | `decor.suitcases` | 2 |
| `hot-plate` | Hot plate | `tabletop.hot_plate` | 2 |
| `kitchen-counter` | Kitchen counter | `big.counter` | 2 |
| `kitchen-island` | Kitchen island | `big.island` | 2 |
| `chefs-kitchen` | Chef's kitchen | `big.chefs_kitchen` | 2 |
| `yoga-blocks` | Yoga blocks | `decor.yoga_blocks` | 2 |
| `mirror-wall` | Mirror wall | `wallart.mirror_wall` | 2 |
| `smoothie-bar` | Smoothie bar | `big.smoothie_bar` | 2 |
| `punch-bag` | Punch bag | `decor.punch_bag` | 2 |
| `yoga-mat` | Yoga mat | `rug.yoga` | 2 |
| `dumbbell-rack` | Dumbbell rack | `decor.dumbbells` | 2 |
| `gym-rack` | Gym rack | `big.gym_rack` | 2 |
| `full-home-gym` | Full home gym | `big.home_gym` | 2 |
| `van-fuzzy-dice-lamp` | Fuzzy-dice lamp | `lamp.fuzzy_dice` | 3 |
| `van-road-trip-pillow` | Road-trip pillow | `decor.road_pillow` | 3 |
| `van-neon-bean-bag` | Neon bean bag | `chair.neon_bean` | 3 |
| `van-spare-tyre-stool` | Spare-tyre stool | `chair.tyre_stool` | 3 |
| `van-surfboard-shelf` | Surfboard shelf | `wallart.surfboard` | 3 |
| `van-floating-cloud-bed` | Floating cloud bed | `big.cloud_bed` | 3 |
| `van-hidden-drawer-vanity` | Hidden-drawer vanity | `big.hidden_vanity` | 3 |
| `van-crystal-chandelier` | Crystal chandelier | `lamp.chandelier` | 3 |
| `van-velvet-pouf` | Velvet pouf | `chair.pouf` | 3 |
| `van-golden-selfie-statue` | Golden selfie statue | `decor.selfie_statue` | 3 |
| `van-mystery-crate-side-table` | Mystery-crate side table | `table.mystery_crate` | 3 |
| `van-neon-throne` | Neon throne | `chair.throne` | 3 |
| `van-meteorite-coffee-table` | Meteorite coffee table | `table.meteorite` | 3 |
| `haunted-ring-light` | Haunted ring light (flickers on its own) | `studio.haunted_ring` | 3 |
| `follower-fertiliser` | Follower fertiliser (a plant that grows) | `plant.fertiliser` | 3 |
| `cursed-wheel` | Cursed hamster wheel | `big.hamster_wheel` | 3 |
| `half-mirror` | Half-and-half mirror | `decor.half_mirror` | 3 |

**Studio sets** (bought in the electronics store, set up in homes from tier 4 as a backdrop wall):
`set.garden_wall`, `set.thrift_rack`, `set.graffiti_wall`, `set.skyline_mural`, `set.green_screen`.
A new kind `set`; priority 2.

**Equipment** (owned tiers shown in the Studio): camera, lighting, microphone and the other lines have 8
tiers each in the game; the pieces `studio.ring`, `studio.softbox`, `studio.camera`, `computer.podcast`
cover a few. A piece per line per few tiers (for example `studio.camera_1` … `studio.camera_3`) would let
the Studio show progress. Priority 3.

## v0.8 (M13, preview 12): what the game still borrows

Since preview 12 every placeable piece is drawn, but some by a stand-in piece (ADR-049). The Van finds and
Van Specials above are drawn as the nearest engine piece until their own art arrives (in a slot category the
game now uses: bed, lounge, seat, table, desk, shelf, or what stands on a desk or table). Their names in the
table above should move to those categories: `seat.*` for chairs, `shelf.*` for big pieces, `decor.*` for
what stands on a table, `bed.*` for beds. Priority 3.

- **Pets** the documents name but the rig doesn't draw: mini pig, pixel dragon, robot dog, alien cat. The rig's
  capybara and penguin are Rare where the documents say Epic (the game follows the rig for now). Priority 3.
- **Product Reviewer** niche items and signature pieces are drawn (`unbox`, `dock`, `rchair`, `awards`; `boxes`,
  `pshelf`, `dwall`, `gallery`) but the niche isn't built, so they aren't sold.
- **Studio sets** are still not drawn in homes (preview 12's note). Priority 2.
- **Furniture pictures** for the stores and the Furnish tab: the engine can draw a piece's thumbnail (`RE.thumb`)
  only inside a loaded room; a room-free thumbnail, or a sheet of piece pictures, would let every store card show
  its piece. Priority 2.
