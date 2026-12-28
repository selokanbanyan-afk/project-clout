// Which themes the player may use (ADR-105, config/shopConfig.ts). The one place to connect a real shop to.
import { THEME_SHOP } from '../config/shopConfig';

/** Themes the player has paid for. Nothing can be bought yet; later this is the server's answer for the signed-in player. */
const ownedThemes = (): readonly string[] => [];

export function themeOwned(id: string, shop = THEME_SHOP, owned = ownedThemes()): boolean {
  return !shop.open || shop.free.includes(id) || owned.includes(id);
}
