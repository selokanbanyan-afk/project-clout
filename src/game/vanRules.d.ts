import type { VanPoolItem, VanRarity } from '../data/vanPool';

export type PetAccessory = { id: string; color?: string };
export type OwnedPet = { species: string; coat: string; shiny?: string; accessories: PetAccessory[] };
export type VanCounter = { sinceEpic: number; sinceLegendary: number };
export type PetRoll = { pet: OwnedPet | null; duplicate: boolean; newSkin: boolean };
export type VanFind = PetRoll & { item: VanPoolItem; rarity: VanRarity; tokens: number; counter: VanCounter };

export const RARITIES: VanRarity[];
export const VAN_GUARANTEE: { epicWithin: number; legendaryWithin: number };
export const VAN_TOKENS: Record<VanRarity, number>;
export const VAN_SWAP_COST: Record<VanRarity, number>;
export function shinyOneIn(rarity: VanRarity): number;
export function rollPet(item: VanPoolItem, pets: OwnedPet[], rng?: () => number): PetRoll;
export function rollVanBox(boxId: string, counter: VanCounter, owned: { ids: string[]; pets: OwnedPet[] }, rng?: () => number): VanFind;
