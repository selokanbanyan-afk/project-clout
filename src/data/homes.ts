// ─────────────────────────────────────────────────────────────
// HOME (SD chapter 7): the housing progression system.
// Not the Studio (the main screen) and not the Map's Home
// location (the furniture store).
//
// Eight tiers, priced and counted as in SD 7.2 and 7.3. Every
// object sits on a FIXED SLOT in the room (Bible 7.3), so objects
// never overlap. M12-3 (decision M12-D4): furniture slots are the
// scene engine's slots for the tier's home (data/homeSlots.ts,
// generated); niche and signature slots keep their anchors.
// SAFE TO EXPERIMENT.
// ─────────────────────────────────────────────────────────────

import { ENGINE_DECO, ENGINE_HOME_SLOTS, ENGINE_TOPS } from './homeSlots';
import { tx } from '../text/language';
import { term } from '../text/terms';

export type AnchorId = 'wallL' | 'wallC' | 'wallR' | 'shelf' | 'floorL' | 'floorR' | 'cornerL' | 'cornerR';
export type SlotKind = 'furniture' | 'niche' | 'signature';

export type AnchorDef = {
  id: AnchorId;
  label: string;
  /** Position in the 4:3 room, in % of its width and height. */
  box: { left: number; top: number; width: number; height: number };
};

/** The room's fixed anchors: back wall left/centre/right, a shelf, floor left/right, the front corners. */
export const ANCHORS: AnchorDef[] = [
  { id: 'wallL', label: tx('Back wall left', 'Dinding belakang kiri'), box: { left: 4, top: 9, width: 22, height: 30 } },
  { id: 'wallC', label: tx('Back wall center', 'Dinding belakang tengah'), box: { left: 36, top: 5, width: 28, height: 26 } },
  { id: 'wallR', label: tx('Back wall right', 'Dinding belakang kanan'), box: { left: 74, top: 9, width: 22, height: 28 } },
  { id: 'shelf', label: tx('Shelf', 'Rak'), box: { left: 74, top: 41, width: 21, height: 9 } },
  { id: 'floorL', label: tx('Floor left', 'Lantai kiri'), box: { left: 3, top: 50, width: 19, height: 34 } },
  { id: 'floorR', label: tx('Floor right', 'Lantai kanan'), box: { left: 77, top: 54, width: 21, height: 30 } },
  { id: 'cornerL', label: tx('Front corner left', 'Pojok depan kiri'), box: { left: 1, top: 87, width: 13, height: 12 } },
  { id: 'cornerR', label: tx('Front corner right', 'Pojok depan kanan'), box: { left: 86, top: 87, width: 13, height: 12 } },
];

/** Fixed spots that are not furniture anchors: the character, the filming spot, two pets. */
export const STUDIO_SPOTS = {
  character: { left: 42, top: 30, width: 16, height: 67 },
  filming: { left: 25, top: 44, width: 14, height: 50 },
  pet1: { left: 59, top: 86, width: 9, height: 12 },
  pet2: { left: 69, top: 86, width: 9, height: 12 },
};

export type HomeSlot = {
  /** The key in owned.placed: the engine's slot id (bed, sofa, niche1, sig1…); a desk's or table's top is `<id>.top`. */
  id: string;
  kind: SlotKind;
  label: string;
  /** v0.8 (preview 12): large slots take large pieces (SD 7.3). */
  size: 'small' | 'large';
  /** Anchor in the old room diagram (unused since v0.8; kept for older tests and notes). */
  anchor?: AnchorId;
  /** The engine category it takes: bed, lounge, seat, table, desk, shelf, niche, signature; setup or decor on a top. */
  cat?: string;
  /** The engine pieces that fit (generated, data/homeSlots.ts). */
  fits?: string[];
  /** A top (what stands on a desk or table): the slot it stands on. */
  on?: string;
};

export type HomeDef = {
  id: string;
  tier: number;
  name: string;
  pricedFor: string;
  price: number;
  dailyCost: number;
  slots: HomeSlot[];
  /** Pet slots (preview 12: from the engine). Which pets may live there: data/pets.ts petsFor. */
  petSlots: number;
  customisation: string[];
  /** Real-estate listings (Milestone 5): where it is, what it's like, and an optional perk. */
  blurb?: string;
  /** Household tax rate; defaults to the tier's (config/economyConfig.ts). */
  taxRate?: number;
  perk?: HomePerk;
};

/**
 * A listing's perk (Milestone 5): a little more quality on photos (light)
 * or on videos and streams (a studio space), or extra Heat cooling each
 * night (quiet). PLACEHOLDER values.
 */
export type HomePerk = { kind: 'photo' | 'video' | 'quiet'; value: number; label: string };

// Niche and signature slots by anchor; furniture slots come from the engine's home (pets have their own slots).
/** The categories a slot takes besides its own: a sofa slot also takes the two raised beds (the engine's rule). */
const ALSO: Record<string, string[]> = { lounge: ['bed'] };
/** What stands on a desk or a table, as a game category (store ids keep the older names: setup.*, decor.*). */
export const TOP_CAT: Record<string, string> = { desk: 'setup', table: 'decor' };

/** v0.8 (M13-2): a home's slots straight from the engine (preview 12, SD 7.3); a desk or table also has a top. */
const furnished = (home: string): HomeSlot[] =>
  (ENGINE_HOME_SLOTS[home] ?? []).filter(([, , kind]) => kind !== 'pet' && kind !== 'equipment').flatMap(([id, cat, kind, label, large, fits, top]): HomeSlot[] => [
    { id, kind: kind as SlotKind, label: term(label), size: large ? 'large' : 'small', cat, fits },
    ...(top ? [{ id: `${id}.top`, kind: 'furniture' as const, label: top === 'desk' ? tx('On the desk', 'Di atas meja kerja') : tx('On the table', 'Di atas meja'), size: 'small' as const, cat: TOP_CAT[top], fits: (ENGINE_TOPS[top] ?? []).map(([v]) => v), on: id }] : []),
  ]);
/** The categories a slot takes. */
export const slotCats = (slot: HomeSlot): string[] => (slot.cat ? [slot.cat, ...(ALSO[slot.cat] ?? [])] : []);
const petCount = (home: string) => (ENGINE_HOME_SLOTS[home] ?? []).filter(([, , kind]) => kind === 'pet').length;

/**
 * The drawing each tier uses: an engine home (data/homeSlots.ts), by tier, 1 to 8.
 * Lead, Dec 18: tiers 1 and 2 swap drawings. The first home is now Brian's spare room above the bakery,
 * drawn with the engine's Rented room (the shabbier room); tier 2 is drawn with the attic. The slots come
 * with the drawing for now (the lead will redraw these rooms and tune their slots later).
 */
export const HOME_DRAWING = ['rented-room', 'bedroom-corner', 'small-apartment', 'city-apartment', 'loft', 'townhouse', 'mansion', 'penthouse'];
/** The engine's index of a tier's drawing (what the scene engine loads). */
export const homeDrawing = (tier: number): number => Math.max(0, Object.keys(ENGINE_HOME_SLOTS).indexOf(HOME_DRAWING[Math.min(8, Math.max(1, tier)) - 1]));

/** SD 7.3's first home: a bed and one niche item, no signature or pet slot (E-12), whatever the drawing has room for. */
const FIRST_HOME_SLOTS = ['bed', 'niche1'];

export const HOMES: HomeDef[] = [
  {
    id: 'bakery-room', tier: 1, name: tx('Room above a bakery', 'Kamar di atas toko roti'), pricedFor: 'Start', price: 0, dailyCost: 5,
    slots: furnished(HOME_DRAWING[0]).filter((s) => FIRST_HOME_SLOTS.includes(s.id)),
    // No pet slot in the first home; every home after it has one (decided Dec 14).
    petSlots: 0, customisation: [], blurb: tx('Brian\'s spare room above the bakery. You don\'t pay any rent here.', 'Kamar kosong Brian di atas toko roti. Kamu tidak perlu membayar sewa.'),
  },
  {
    id: 'rented-room', blurb: tx('A room in an apartment you share with other people.', 'Kamar di apartemen yang kamu tinggali bersama orang lain.'), tier: 2, name: tx('Rented room', 'Kamar kos'), pricedFor: 'Nobody', price: 720, dailyCost: 8,
    slots: furnished(HOME_DRAWING[1]),
    petSlots: petCount(HOME_DRAWING[1]), customisation: [tx('Wall color', 'Warna dinding')],
  },
  {
    id: 'small-apartment', blurb: tx('Your own place, on the fifth floor with no elevator.', 'Tempat milikmu sendiri, di lantai lima tanpa lift.'), tier: 3, name: tx('Small apartment', 'Apartemen kecil'), pricedFor: 'Micro', price: 1_200, dailyCost: 14,
    slots: furnished('small-apartment'),
    petSlots: petCount('small-apartment'), customisation: [tx('Wall color', 'Warna dinding'), tx('Floor', 'Lantai')],
  },
  {
    id: 'city-apartment', blurb: tx('A bright apartment in the city center. The neighbors know who you are.', 'Apartemen terang di pusat kota. Tetangganya sudah kenal kamu.'), tier: 4, name: tx('City apartment', 'Apartemen kota'), pricedFor: 'Rising', price: 3_700, dailyCost: 40,
    slots: furnished('city-apartment'),
    petSlots: petCount('city-apartment'), customisation: [tx('Wall color', 'Warna dinding'), tx('Floor', 'Lantai'), tx('Window view', 'Pemandangan jendela')],
  },
  {
    id: 'loft', blurb: tx('A loft with brick walls and big windows, popular with creators.', 'Loft berdinding bata dan berjendela besar, disukai para kreator.'), tier: 5, name: tx('Loft', 'Loft'), pricedFor: 'Late Rising', price: 5_200, dailyCost: 60,
    slots: furnished('loft'),
    petSlots: petCount('loft'), customisation: [tx('Wall color', 'Warna dinding'), tx('Floor', 'Lantai'), tx('Window view', 'Pemandangan jendela'), tx('Wall finish', 'Tekstur dinding')],
  },
  {
    id: 'townhouse', blurb: tx('A house with three floors and its own front door.', 'Rumah tiga lantai dengan pintu depan sendiri.'), tier: 6, name: tx('Townhouse', 'Townhouse'), pricedFor: 'Influencer', price: 21_000, dailyCost: 240,
    slots: furnished('townhouse'),
    petSlots: petCount('townhouse'), customisation: [tx('Wall color', 'Warna dinding'), tx('Floor', 'Lantai'), tx('Window view', 'Pemandangan jendela'), tx('Wall finish', 'Tekstur dinding'), tx('Lighting', 'Pencahayaan')],
  },
  {
    id: 'mansion', blurb: tx('A huge house with a gate, a pool and lots of rooms.', 'Rumah besar dengan gerbang, kolam renang, dan banyak kamar.'), tier: 7, name: tx('Mansion', 'Mansion'), pricedFor: 'Celebrity', price: 100_000, dailyCost: 1_200,
    slots: furnished('mansion'),
    petSlots: petCount('mansion'), customisation: [tx('Wall color', 'Warna dinding'), tx('Floor', 'Lantai'), tx('Window view', 'Pemandangan jendela'), tx('Wall finish', 'Tekstur dinding'), tx('Lighting', 'Pencahayaan'), tx('Room layout', 'Tata ruang')],
  },
  {
    id: 'penthouse', blurb: tx('The top floor, with a view over the whole city.', 'Lantai teratas, dengan pemandangan seluruh kota.'), tier: 8, name: tx('Penthouse', 'Penthouse'), pricedFor: 'Icon', price: 630_000, dailyCost: 7_200,
    slots: furnished('penthouse'),
    petSlots: petCount('penthouse'), customisation: [tx('Everything', 'Semuanya')],
  },
];

/**
 * More listings per tier (Milestone 5, decided Dec 14: "a wide variety").
 * Each shares its tier's slot layout and pet options; price, daily cost,
 * tax and perk vary. PLACEHOLDER values.
 */
type Variant = { id: string; tier: number; name: string; blurb: string; price: number; dailyCost: number; taxRate?: number; perk?: HomePerk };
const VARIANTS: Variant[] = [
  // Lead, Dec 18: the Bedroom corner (the first home until v0.8) and the Room above a bakery swapped places.
  { id: 'bedroom-corner', tier: 2, name: tx('Bedroom corner', 'Kamar masa kecil'), blurb: tx('Your old attic bedroom. It\'s small, but cheaper than renting.', 'Kamar lotengmu dulu. Sempit, tapi lebih murah daripada menyewa.'), price: 650, dailyCost: 7 },
  { id: 'attic-room', tier: 2, name: tx('Attic room with a skylight', 'Kamar loteng berjendela atap'), blurb: tx('An attic with a low ceiling and great light for photos.', 'Loteng dengan atap rendah dan cahaya yang bagus untuk foto.'), price: 820, dailyCost: 9, perk: { kind: 'photo', value: 0.04, label: tx('Skylight: photos +4%', 'Jendela atap: foto +4%') } },
  { id: 'trainline-studio', tier: 3, name: tx('Studio apartment by the train line', 'Studio pinggir rel kereta'), blurb: tx('Trains go past every eleven minutes and shake the room, so it\'s cheap.', 'Setiap sebelas menit kereta lewat dan kamarnya bergetar, jadi harganya murah.'), price: 950, dailyCost: 12, taxRate: 0.006 },
  { id: 'garden-flat', tier: 3, name: tx('Garden-level apartment', 'Apartemen lantai dasar bertaman'), blurb: tx('It has a small garden, and it\'s quiet because nobody lives above you.', 'Ada taman kecil, dan suasananya tenang karena tidak ada tetangga di atas.'), price: 1_500, dailyCost: 16, perk: { kind: 'quiet', value: 1, label: tx('Quiet: Heat −1 each night', 'Tenang: Heat −1 setiap malam') } },
  { id: 'warehouse-unit', tier: 4, name: tx('Converted warehouse unit', 'Unit bekas gudang'), blurb: tx('An old warehouse with concrete floors and enough space to film.', 'Bekas gudang berlantai beton, dan cukup luas untuk syuting.'), price: 4_300, dailyCost: 45, perk: { kind: 'video', value: 0.05, label: tx('Studio space: videos and streams +5%', 'Ruang studio: video dan live +5%') } },
  { id: 'balcony-flat', tier: 4, name: tx('Apartment with a balcony', 'Apartemen dengan balkon'), blurb: tx('The balcony gets warm sunset light every evening.', 'Balkonnya disinari cahaya senja yang hangat setiap sore.'), price: 3_400, dailyCost: 42, perk: { kind: 'photo', value: 0.04, label: tx('Balcony light: photos +4%', 'Cahaya balkon: foto +4%') } },
  { id: 'artists-loft', tier: 5, name: tx('Artists\' loft', 'Loft seniman'), blurb: tx('The big windows bring in soft light all day.', 'Jendela besarnya memberi cahaya lembut sepanjang hari.'), price: 6_000, dailyCost: 70, perk: { kind: 'photo', value: 0.06, label: tx('North light: photos +6%', 'Cahaya utara: foto +6%') } },
  { id: 'nightclub-loft', tier: 5, name: tx('Loft above a nightclub', 'Loft di atas kelab malam'), blurb: tx('It\'s big and cheap, but the club is loud and the tax is higher.', 'Luas dan murah, tapi kelabnya berisik dan pajaknya lebih tinggi.'), price: 4_400, dailyCost: 55, taxRate: 0.009 },
  { id: 'canal-townhouse', tier: 6, name: tx('Canal-side townhouse', 'Townhouse tepi kanal'), blurb: tx('A quiet house by the water, where nobody films your window.', 'Rumah tenang di tepi air. Tidak ada yang merekam jendelamu.'), price: 25_000, dailyCost: 280, perk: { kind: 'quiet', value: 2, label: tx('Quiet street: Heat −2 each night', 'Jalan sepi: Heat −2 setiap malam') } },
  { id: 'garage-townhouse', tier: 6, name: tx('Townhouse with a garage studio', 'Townhouse dengan studio garasi'), blurb: tx('The garage is a soundproof studio, so the car parks outside.', 'Garasinya menjadi studio kedap suara, jadi mobilnya parkir di luar.'), price: 24_000, dailyCost: 270, perk: { kind: 'video', value: 0.07, label: tx('Garage studio: videos and streams +7%', 'Studio garasi: video dan live +7%') } },
  { id: 'hillside-villa', tier: 7, name: tx('Hillside villa', 'Vila di lereng bukit'), blurb: tx('A villa with a pool and a view of the whole coast.', 'Vila dengan kolam renang dan pemandangan seluruh pesisir.'), price: 125_000, dailyCost: 1_400, perk: { kind: 'photo', value: 0.08, label: tx('Sunset views: photos +8%', 'Pemandangan senja: foto +8%') } },
  { id: 'gated-mansion', tier: 7, name: tx('Gated mansion', 'Mansion bergerbang'), blurb: tx('Guards at the gate keep fans away from your house.', 'Satpam di gerbang menjauhkan fans dari rumahmu.'), price: 115_000, dailyCost: 1_300, perk: { kind: 'quiet', value: 3, label: tx('Gated: Heat −3 each night', 'Ada gerbang: Heat −3 setiap malam') } },
  { id: 'glass-penthouse', tier: 8, name: tx('Glass-box penthouse', 'Penthouse kotak kaca'), blurb: tx('An apartment with glass walls on the fortieth floor.', 'Apartemen berdinding kaca di lantai empat puluh.'), price: 700_000, dailyCost: 8_000, perk: { kind: 'photo', value: 0.1, label: tx('Glass walls: photos +10%', 'Dinding kaca: foto +10%') } },
  { id: 'rooftop-penthouse', tier: 8, name: tx('Penthouse with a rooftop studio', 'Penthouse dengan studio atap'), blurb: tx('It has a full studio on the roof, next to a helipad.', 'Ada studio lengkap di atap, di sebelah helipad.'), price: 760_000, dailyCost: 8_500, perk: { kind: 'video', value: 0.1, label: tx('Rooftop studio: videos and streams +10%', 'Studio atap: video dan live +10%') } },
];

/** Every home on the market: the standard home of each tier plus the variants, cheapest first within a tier. */
export const LISTINGS: HomeDef[] = [
  ...HOMES,
  ...VARIANTS.map((v) => {
    const base = HOMES.find((h) => h.tier === v.tier)!;
    return { ...base, ...v, pricedFor: base.pricedFor };
  }),
].sort((a, b) => a.tier - b.tier || a.price - b.price);

export function findHome(id: string): HomeDef {
  return LISTINGS.find((h) => h.id === id) ?? HOMES[0];
}

export function findAnchor(id: AnchorId): AnchorDef {
  return ANCHORS.find((a) => a.id === id) ?? ANCHORS[0];
}

// ── Home customisation (v0.8, ADR-053; SD 7.3's table) ──
// Each home keeps its own look. A new home starts "as built". What unlocks with each tier follows
// SD 7.3: wall colour from tier 2, floor 3, window view 4, background 5, lighting mood 6, room layout 7,
// and the built-in furniture's colour at 8 (the "Full" column). The engine draws them all (preview 12);
// its own unlock table (ENGINE_DECO.unlock) is the same and is checked by a test. Free to change.

export type HomeLookKey = 'wall' | 'floor' | 'view' | 'finish' | 'mood' | 'layout' | 'accent';
/** A home's look. Missing = as built. Colours are the engine's material ids; `lay` is the floor type. */
export type HomeLook = { wall?: number; floor?: number; lay?: string; view?: string; finish?: string; mood?: string; layout?: 1; accent?: number };

export const HOME_CUSTOMISE: { key: HomeLookKey; label: string; fromTier: number }[] = [
  { key: 'wall', label: tx('Wall color', 'Warna dinding'), fromTier: 2 },
  { key: 'floor', label: tx('Floor', 'Lantai'), fromTier: 3 },
  { key: 'view', label: tx('Window view', 'Pemandangan jendela'), fromTier: 4 },
  { key: 'finish', label: tx('Wall finish', 'Tekstur dinding'), fromTier: 5 },
  { key: 'mood', label: tx('Lighting', 'Pencahayaan'), fromTier: 6 },
  { key: 'layout', label: tx('Room layout', 'Tata ruang'), fromTier: 7 },
  { key: 'accent', label: tx('Built-in color', 'Warna perabot bawaan'), fromTier: 8 },
];

/** Names of the engine's 18 materials, in its order (ENGINE_DECO.materials). */
export const HOME_MATERIAL_NAMES = ['Coral', 'Pink', 'Wine', 'Mustard', 'Leaf green', 'Deep green', 'Teal', 'Aqua', 'Blue', 'Purple', 'Cream', 'Stone', 'Concrete', 'Ink', 'Leather', 'Walnut', 'Light oak', 'Brass'];
export const HOME_MATERIALS = ENGINE_DECO.materials.map((id, i) => ({ id, name: HOME_MATERIAL_NAMES[i] ? term(HOME_MATERIAL_NAMES[i]) : `Color ${i + 1}` }));
export const HOME_FLOOR_TYPES = ENGINE_DECO.lays;
export const HOME_FINISHES = ENGINE_DECO.finishes;
export const HOME_VIEWS: { id: string; name: string }[] = ENGINE_DECO.views.map((id) => ({ id, name: term(id[0].toUpperCase() + id.slice(1)) }));
/** Lighting moods: a name and the light's colour (red, green, blue multipliers; the package's values). */
export const HOME_MOODS: { id: string; name: string; tint: [number, number, number] }[] = [
  { id: 'warm', name: tx('Warm', 'Hangat'), tint: [1.08, 0.96, 0.82] },
  { id: 'cool', name: tx('Cool', 'Sejuk'), tint: [0.86, 0.97, 1.12] },
  { id: 'sunset', name: tx('Sunset', 'Senja'), tint: [1.12, 0.86, 0.88] },
  { id: 'neon', name: tx('Neon', 'Neon'), tint: [0.98, 0.8, 1.18] },
  { id: 'dim', name: tx('Low light', 'Redup'), tint: [0.76, 0.74, 0.86] },
];

/** Can this home change this part of its look? */
export const canCustomise = (home: HomeDef, key: HomeLookKey): boolean => home.tier >= (HOME_CUSTOMISE.find((c) => c.key === key)?.fromTier ?? 9);
