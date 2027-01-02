// ─────────────────────────────────────────────────────────────
// ICONS: the pixel-art sprites from the M9 UI package (direction E).
//
// Every icon in the game comes from here. Names used in code are
// mapped to a sprite by src/assets/ui/icon-map.json:
//   - icons16.png: 16×16 cells, drawn at 1× or 2×
//   - nav32.png:   32×32 cells (the dock), drawn at 1×
// Pixel art is only ever drawn at a whole-number scale: `size` is
// rounded DOWN to a multiple of the cell (minimum 1×). A nav icon
// asked for under 32 px uses its 16 px stand-in (`_inline`).
//
// Each sheet has one row per theme. The row comes from the
// --icon-row token, so switching the theme recolours every icon
// with no re-render.
// ─────────────────────────────────────────────────────────────

import type { CSSProperties } from 'react';
import ICON_MAP from '../assets/ui/icon-map.json';
import ICONS16 from '../assets/ui/icons16.json';
import NAV32 from '../assets/ui/nav32.json';

export type IconName =
  | 'paw'
  | 'person'
  | 'warning'
  | 'mail'
  | 'trend'
  | 'fan'
  | 'hater'
  | 'viral'
  | 'slot'
  | 'info'
  | 'star'
  | 'check'
  | 'views'
  | 'flaunt'
  | 'map'
  | 'heart'
  | 'comment'
  | 'pin'
  | 'lock'
  | 'box'
  | 'calendar'
  | 'play'
  | 'studio'
  | 'actions'
  | 'social'
  | 'style'
  | 'upgrades'
  | 'more'
  | 'equipment'
  | 'home'
  | 'team'
  | 'profile'
  | 'settings'
  | 'sleep'
  | 'followers'
  | 'money'
  | 'heat'
  | 'close'
  | 'back'
  | 'name'
  // New in M9
  | 'menu'
  | 'theme'
  | 'motion'
  | 'cash_breakdown'
  // Direct sprite names used by the E shell (day slots, Goals)
  | 'trophy'
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'night'
  // v0.8 Team roster: moderation bots' face (an E2 sprite)
  | 'bot'
  // New in the Social v1 package (M11 S2)
  | 'follow'
  | 'following'
  | 'mutual'
  | 'follow_request'
  | 'inbox'
  | 'message'
  | 'bond'
  | 'search'
  | 'discover'
  | 'insights'
  | 'pinned'
  // Drawn only as a smooth icon (smoothIcons.ts): the creator's random handle
  | 'dice'
  // v0.9 visual pickers: smooth icons only (SMOOTH_ONLY)
  | 'camera'
  | 'save'
  | 'pose'
  | 'face'
  | 'vibe'
  | 'sound'
  | 'clip'
  | 'live'
  | 'deal'
  | 'gift'
  | 'swap'
  | 'game'
  | 'laugh'
  | 'food'
  | 'muscle'
  | 'job'
  | 'chill'
  | 'sofa'
  | 'sweet'
  | 'spicy'
  | 'outdoors'
  | 'town'
  | 'shops'
  | 'indoors'
  | 'duo';

type Cell = { x: number; y: number; w: number; h: number };
type Sheet = { url: string; cells: Record<string, Cell>; step: number; width: number; height: number };

/** Rows in the boards' own sheets (e2_icons16, e2_nav32): 8 themes, then Nebula (row 8, Dec 17). */
const E2_ROWS = 9;

const SHEETS: Record<'icons16' | 'nav32', Sheet> = {
  icons16: { url: '/assets/ui/icons/icons16.png', cells: ICONS16 as unknown as Record<string, Cell>, step: ICONS16._row_step, width: 988, height: 196 },
  nav32: { url: '/assets/ui/icons/nav32.png', cells: NAV32 as unknown as Record<string, Cell>, step: NAV32._row_step, width: 202, height: 372 },
};

const MAP = ICON_MAP as unknown as Record<string, string> & { _inline: Record<string, string> };

/** Icons that exist only in smoothIcons.ts (no sprite on the old sheets). */
const SMOOTH_ONLY: readonly string[] = ['pose', 'face', 'vibe', 'sound', 'clip', 'live', 'deal', 'gift', 'swap', 'game', 'laugh', 'food', 'muscle', 'job', 'chill', 'sofa', 'sweet', 'spicy', 'outdoors', 'town', 'shops', 'indoors', 'duo'];

/** Which sheet and cell an icon name draws, at a given requested size. */
export function resolveIcon(name: IconName, size: number): { sheet: keyof typeof SHEETS; sprite: string } {
  // A name not in the map is taken as a sprite name on the 16 px sheet.
  let ref = MAP[name] ?? (SHEETS.icons16.cells[name] || E2_ICONS.includes(name) || SMOOTH_ONLY.includes(name) ? `icons16:${name}` : 'icons16:info');
  if (ref.startsWith('nav32:') && size < 32) ref = MAP._inline[name] ?? 'icons16:info';
  const [sheet, sprite] = ref.split(':') as [keyof typeof SHEETS, string];
  return { sheet, sprite };
}

type IconProps = {
  name: IconName;
  /** Requested size in css px. Drawn at the largest whole-number scale that fits (at least 1×). */
  size?: number;
  /** Kept for callers from the wireframe (a filled heart); the sprites have one form. */
  filled?: boolean;
  /** Extra class names (the E shell places icons by class, e.g. "ic"). */
  className?: string;
};

/**
 * The design boards' own sprites (the "E refined" canvas): 41 icons at 16 px in alphabetical order and
 * the five navigation icons at 32 px, no gaps, one row per theme (8 rows from UI package v5: rows 4–7 are Nostalgic, Aero, Metro and Crimson, copied from the package sheets, whose rows 0–3 match these pixel for pixel). They are drawn first, so the game's
 * icons are the boards' icons; the package sheets supply the few the boards did not have
 * (menu, theme, settings, motion, cash_breakdown).
 */
const E2_ICONS = ['afternoon', 'back', 'bot', 'box', 'camera', 'check', 'close', 'comment', 'day', 'down', 'evening', 'fan', 'followers', 'gear', 'hanger', 'hater', 'heat', 'home', 'info', 'like', 'lock', 'mail', 'money', 'morning', 'night', 'note', 'paw', 'person', 'pin', 'play', 'plus', 'save', 'sleep', 'slot', 'star', 'trend', 'trophy', 'up', 'views', 'viral', 'warning'];
const E2_NAV = ['studio', 'action', 'flaunt', 'map', 'team'];
const E2_ALIAS: Record<string, string> = { settings: 'gear' };

export function Icon({ name, size = 20, className = '' }: IconProps) {
  const { sheet: sheetName, sprite: mapped } = resolveIcon(name, size);
  const sprite = E2_ALIAS[mapped] ?? mapped;
  // display comes from the stylesheet (.icon), so a size class can hide one of two sizes.
  const base: CSSProperties = { flex: 'none', backgroundRepeat: 'no-repeat', imageRendering: 'pixelated', verticalAlign: 'middle' };
  const cls = `icon icon--${name} px ${className}`;

  const e2Index = sheetName === 'nav32' ? E2_NAV.indexOf(sprite) : E2_ICONS.indexOf(sprite);
  if (e2Index >= 0) {
    const cell = sheetName === 'nav32' ? 32 : 16;
    const count = sheetName === 'nav32' ? E2_NAV.length : E2_ICONS.length;
    const scale = Math.max(1, Math.floor(size / cell));
    const s = cell * scale;
    const style: CSSProperties = {
      ...base,
      width: s,
      height: s,
      backgroundImage: `url('/assets/ui/icons/${sheetName === 'nav32' ? 'e2_nav32' : 'e2_icons16'}.png')`,
      backgroundSize: `${count * s}px ${E2_ROWS * s}px`,
      // Likes are always a bright pink or red heart (Dec 16): the Netspace row unless the theme names its own (--like-row).
      backgroundPosition: `${-e2Index * s}px calc(${sprite === 'like' ? 'var(--like-row, 0)' : 'var(--row, 0)'} * ${-s}px)`,
    };
    return <span className={cls} style={style} aria-hidden="true" data-sprite={`e2:${sprite}`} />;
  }

  const sheet = SHEETS[sheetName];
  const cell = sheet.cells[mapped] ?? SHEETS.icons16.cells.info;
  const scale = Math.max(1, Math.floor(size / cell.w));
  const style: CSSProperties = {
    ...base,
    width: cell.w * scale,
    height: cell.h * scale,
    backgroundImage: `url('${sheet.url}')`,
    backgroundSize: `${sheet.width * scale}px ${sheet.height * scale}px`,
    backgroundPosition: `${-cell.x * scale}px calc(${-cell.y * scale}px - var(--icon-row, 0) * ${sheet.step * scale}px)`,
  };
  return <span className={cls} style={style} aria-hidden="true" data-sprite={`${sheetName}:${mapped}`} />;
}
