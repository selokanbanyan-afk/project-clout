export type VanRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary';
export type VanGroup = 'furn' | 'pet' | 'wear' | 'acc';
export type VanSkin = { id: string; name: string; picture: string };
export type VanPoolBox = { id: string; index: number; name: string; price: number; odds: Record<VanRarity, number>; picture: string };
export type VanPoolItem = {
  id: string;
  name: string;
  group: VanGroup;
  rarity: VanRarity;
  picture: string;
  /** Pets only. `species`, each skin id (the coat) and each shiny id are the character rig's own ids. */
  species?: string;
  skins?: VanSkin[];
  shinies?: VanSkin[];
  /** Pet accessories only. `accessory` is the rig's own id. */
  accessory?: string;
  slot?: string;
  color?: string;
};
export const VAN_POOL: { boxes: VanPoolBox[]; groups: { id: VanGroup; name: string; chance: number }[]; items: VanPoolItem[] };
