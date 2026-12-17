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

import { ENGINE_HOME_SLOTS } from './homeSlots';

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
  { id: 'wallL', label: 'Back wall left', box: { left: 4, top: 9, width: 22, height: 30 } },
  { id: 'wallC', label: 'Back wall centre', box: { left: 36, top: 5, width: 28, height: 26 } },
  { id: 'wallR', label: 'Back wall right', box: { left: 74, top: 9, width: 22, height: 28 } },
  { id: 'shelf', label: 'Shelf', box: { left: 74, top: 41, width: 21, height: 9 } },
  { id: 'floorL', label: 'Floor left', box: { left: 3, top: 50, width: 19, height: 34 } },
  { id: 'floorR', label: 'Floor right', box: { left: 77, top: 54, width: 21, height: 30 } },
  { id: 'cornerL', label: 'Front corner left', box: { left: 1, top: 87, width: 13, height: 12 } },
  { id: 'cornerR', label: 'Front corner right', box: { left: 86, top: 87, width: 13, height: 12 } },
];

/** Fixed spots that are not furniture anchors: the character, the filming spot, two pets. */
export const STUDIO_SPOTS = {
  character: { left: 42, top: 30, width: 16, height: 67 },
  filming: { left: 25, top: 44, width: 14, height: 50 },
  pet1: { left: 59, top: 86, width: 9, height: 12 },
  pet2: { left: 69, top: 86, width: 9, height: 12 },
};

export type HomeSlot = {
  /** The key in owned.placed: the engine's slot id for furniture, the anchor for niche and signature slots. */
  id: string;
  kind: SlotKind;
  label: string;
  size: 'small' | 'large';
  /** Niche and signature slots: where they sit in the old room diagram. */
  anchor?: AnchorId;
  /** Furniture slots: the kind of piece that fits (the engine's: sofa, chair, rug, wall…). */
  cat?: string;
  /** Furniture slots on top of another (a setup on the desk): that slot's id. */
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
  petSlots: number;
  petOptions: string[];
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
const n = (anchor: AnchorId, size: 'small' | 'large' = 'small'): HomeSlot => ({ id: anchor, anchor, kind: 'niche', size, label: findAnchor(anchor).label });
const s = (anchor: AnchorId): HomeSlot => ({ id: anchor, anchor, kind: 'signature', size: 'large', label: findAnchor(anchor).label });
const furnished = (home: string, ...more: HomeSlot[]): HomeSlot[] => [
  ...(ENGINE_HOME_SLOTS[home] ?? []).filter(([, cat]) => cat !== 'pet').map(([id, cat, label, on]): HomeSlot => ({ id, kind: 'furniture', size: 'large', label, cat, ...(on ? { on } : {}) })),
  ...more,
];

export const HOMES: HomeDef[] = [
  {
    id: 'bedroom-corner', tier: 1, name: 'Bedroom corner', pricedFor: 'Start', price: 0, dailyCost: 5,
    slots: furnished('bedroom-corner', n('shelf')),
    // No pet slot in the first home; every home after it has one (decided Dec 14).
    petSlots: 0, petOptions: [], customisation: [], blurb: 'A corner of your childhood bedroom. Free, cramped, familiar.',
  },
  {
    id: 'rented-room', blurb: "A room in a shared flat. Your housemate's cat thinks it owns it.", tier: 2, name: 'Rented room', pricedFor: 'Nobody', price: 680, dailyCost: 8,
    slots: furnished('rented-room', n('shelf'), s('wallC')),
    petSlots: 1, petOptions: ['hamster', 'bunny'], customisation: ['Wall colour'],
  },
  {
    id: 'small-apartment', blurb: "A place of your own, if you don't mind the stairs.", tier: 3, name: 'Small apartment', pricedFor: 'Micro', price: 1_200, dailyCost: 14,
    slots: furnished('small-apartment', n('shelf'), s('wallC')),
    petSlots: 1, petOptions: ['hamster', 'bunny', 'cat'], customisation: ['Wall colour', 'Floor'],
  },
  {
    id: 'city-apartment', blurb: 'Central, bright, and the neighbours have heard of you.', tier: 4, name: 'City apartment', pricedFor: 'Rising', price: 3_700, dailyCost: 40,
    slots: furnished('city-apartment', n('shelf'), n('cornerR'), s('wallC')),
    petSlots: 1, petOptions: ['hamster', 'bunny', 'cat', 'dog'], customisation: ['Wall colour', 'Floor', 'Window view'],
  },
  {
    id: 'loft', blurb: 'Brick walls and big windows: the creator dream.', tier: 5, name: 'Loft', pricedFor: 'Late Rising', price: 5_200, dailyCost: 60,
    slots: furnished('loft', n('shelf'), n('cornerR'), s('wallC')),
    petSlots: 2, petOptions: ['hamster', 'bunny', 'cat', 'dog', 'parrot'], customisation: ['Wall colour', 'Floor', 'Window view', 'Background'],
  },
  {
    id: 'townhouse', blurb: 'Three floors, a staircase for content, a door you can close.', tier: 6, name: 'Townhouse', pricedFor: 'Influencer', price: 21_000, dailyCost: 240,
    slots: furnished('townhouse', n('shelf'), n('cornerR'), s('wallC'), s('cornerL')),
    petSlots: 2, petOptions: ['hamster', 'bunny', 'cat', 'dog', 'parrot'], customisation: ['Wall colour', 'Floor', 'Window view', 'Background', 'Lighting mood'],
  },
  {
    id: 'mansion', blurb: 'Gates, a pool, and a staff entrance.', tier: 7, name: 'Mansion', pricedFor: 'Celebrity', price: 100_000, dailyCost: 1_200,
    slots: furnished('mansion', n('shelf', 'large'), n('cornerR'), s('wallC'), s('cornerL')),
    petSlots: 2, petOptions: ['hamster', 'bunny', 'cat', 'dog', 'parrot', 'exotic'], customisation: ['Wall colour', 'Floor', 'Window view', 'Background', 'Lighting mood', 'Room layout'],
  },
  {
    id: 'penthouse', blurb: 'The top floor. The whole city is your backdrop.', tier: 8, name: 'Penthouse', pricedFor: 'Icon', price: 630_000, dailyCost: 7_200,
    slots: furnished('penthouse', n('shelf', 'large'), n('cornerR', 'large'), s('wallC'), s('cornerL')),
    petSlots: 2, petOptions: ['hamster', 'bunny', 'cat', 'dog', 'parrot', 'exotic'], customisation: ['Full customisation'],
  },
];

/**
 * More listings per tier (Milestone 5, decided Dec 14: "a wide variety").
 * Each shares its tier's slot layout and pet options; price, daily cost,
 * tax and perk vary. PLACEHOLDER values.
 */
type Variant = { id: string; tier: number; name: string; blurb: string; price: number; dailyCost: number; taxRate?: number; perk?: HomePerk };
const VARIANTS: Variant[] = [
  { id: 'bakery-room', tier: 2, name: 'Room above a bakery', blurb: 'Cheaper, smells amazing, and the floor is always warm. Higher tax: the landlord is creative.', price: 520, dailyCost: 7, taxRate: 0.006 },
  { id: 'attic-room', tier: 2, name: 'Attic room with a skylight', blurb: 'Slanted ceiling, perfect light.', price: 820, dailyCost: 9, perk: { kind: 'photo', value: 0.04, label: 'Skylight: photos +4%' } },
  { id: 'trainline-studio', tier: 3, name: 'Studio flat by the train line', blurb: 'Every eleven minutes, the room shakes. Cheap for a reason.', price: 950, dailyCost: 12, taxRate: 0.006 },
  { id: 'garden-flat', tier: 3, name: 'Garden-level apartment', blurb: 'A tiny garden and no one above you stomping.', price: 1_500, dailyCost: 16, perk: { kind: 'quiet', value: 1, label: 'Quiet: Heat −1 each night' } },
  { id: 'warehouse-unit', tier: 4, name: 'Converted warehouse unit', blurb: 'Concrete floors and room for a set.', price: 4_300, dailyCost: 45, perk: { kind: 'video', value: 0.05, label: 'Studio space: videos and streams +5%' } },
  { id: 'balcony-flat', tier: 4, name: 'Apartment with a balcony', blurb: 'Golden hour, every evening, on your own balcony.', price: 3_400, dailyCost: 42, perk: { kind: 'photo', value: 0.04, label: 'Balcony light: photos +4%' } },
  { id: 'artists-loft', tier: 5, name: "Artists' loft", blurb: 'North-facing windows painters would fight for.', price: 6_000, dailyCost: 70, perk: { kind: 'photo', value: 0.06, label: 'North light: photos +6%' } },
  { id: 'nightclub-loft', tier: 5, name: 'Loft above a nightclub', blurb: 'Cheap, huge, and the bass never stops. Higher tax.', price: 4_400, dailyCost: 55, taxRate: 0.009 },
  { id: 'canal-townhouse', tier: 6, name: 'Canal-side townhouse', blurb: 'Ducks, water, and nobody filming your window.', price: 25_000, dailyCost: 280, perk: { kind: 'quiet', value: 2, label: 'Quiet street: Heat −2 each night' } },
  { id: 'garage-townhouse', tier: 6, name: 'Townhouse with a garage studio', blurb: 'The garage is a soundproofed studio. The car lives outside now.', price: 24_000, dailyCost: 270, perk: { kind: 'video', value: 0.07, label: 'Garage studio: videos and streams +7%' } },
  { id: 'hillside-villa', tier: 7, name: 'Hillside villa', blurb: 'Infinity pool, infinite sunsets.', price: 125_000, dailyCost: 1_400, perk: { kind: 'photo', value: 0.08, label: 'Sunset views: photos +8%' } },
  { id: 'gated-mansion', tier: 7, name: 'Gated mansion', blurb: 'Security at the gate. The superfans stay outside.', price: 115_000, dailyCost: 1_300, perk: { kind: 'quiet', value: 3, label: 'Gated: Heat −3 each night' } },
  { id: 'glass-penthouse', tier: 8, name: 'Glass-box penthouse', blurb: 'Walls of glass, forty floors up.', price: 700_000, dailyCost: 8_000, perk: { kind: 'photo', value: 0.1, label: 'Glass walls: photos +10%' } },
  { id: 'rooftop-penthouse', tier: 8, name: 'Penthouse with a rooftop studio', blurb: 'A full studio on the roof, helipad optional.', price: 760_000, dailyCost: 8_500, perk: { kind: 'video', value: 0.1, label: 'Rooftop studio: videos and streams +10%' } },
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
