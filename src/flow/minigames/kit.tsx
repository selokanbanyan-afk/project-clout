// ─────────────────────────────────────────────────────────────
// MINI-GAME KIT (Milestone 6): the shared contract and small hooks.
//
// Every mini-game gets the same props:
//   level  0–1 difficulty (game/minigames.ts difficulty)
//   twist  today's twist ('rush' | 'mirror' | 'long') or null
//   ctx    context from the action (the brand, the partner, the
//          comments to moderate, the duel target…)
//   done   call once with a score from 0 to 1
// Rules and scoring are the two-shot build's; the look is our
// wireframe (plain boxes, tokens from styles/tokens.css).
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef, useState } from 'react';
import type { FeedComment } from '../../data/feed';
import type { TwistId } from '../../data/minigames';

export type GameContext = {
  brand?: string;
  partner?: string;
  comments?: FeedComment[];
  /** Weekly duel: the rival's target score and which format this week. */
  duel?: { target: number; rival: string; format: number };
  /** Freeze!: a guard (the landmark) rather than a crowd. */
  guard?: boolean;
  /** Niche flavour line for Perfect Shot. */
  flavour?: string;
  /** v0.8 package games: the post's place (drawn by the scene engine), the day slot played, and the collab partner's id. */
  location?: string;
  slot?: number;
  partnerId?: string;
  /** Mystery Box: the find in the box being filmed (game/shopping.ts filmedFind), so the game shows what you get. */
  find?: FilmedFind;
  /** v0.8 our own games: a niche action's topic (genre, prank, dish, workout) and a gifted post's brand. */
  topic?: string;
  brandId?: string;
  /** ADR-105: what the video shows (data/contentMoves.ts) and the part of a series it is, for Edit Bay's takes. */
  move?: string;
  part?: number;
};

/** A Van find as the Mystery Box shows it: pictures are URLs; a pet is drawn by the rig in its skin. */
export type FilmedFind = {
  name: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  group: 'furn' | 'pet' | 'wear' | 'acc';
  picture?: string;
  pet?: { species: string; coat: string; shiny?: string };
  duplicate: boolean;
  newSkin: boolean;
  tokens: number;
  box: { name: string; index: number; picture: string };
};

export type GameProps = { level: number; twist: TwistId | null; ctx: GameContext; done: (score: number) => void };

/** Run `f(dt, t)` every animation frame while the component is on screen. */
export function useLoop(f: (dt: number, t: number) => void) {
  const ref = useRef(f);
  ref.current = f;
  useEffect(() => {
    let id = 0;
    let last = performance.now();
    let t = 0;
    const go = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      ref.current(dt, t);
      id = requestAnimationFrame(go);
    };
    id = requestAnimationFrame(go);
    return () => cancelAnimationFrame(id);
  }, []);
}

/** A countdown in seconds that calls `end` once. `f` is the share left (1 → 0). */
export function useClock(seconds: number, end: () => void) {
  const [left, setLeft] = useState(seconds);
  const finished = useRef(false);
  const value = useRef(seconds);
  const onEnd = useRef(end);
  onEnd.current = end;
  useLoop((dt) => {
    if (finished.current) return;
    value.current -= dt;
    if (value.current <= 0) { finished.current = true; setLeft(0); onEnd.current(); return; }
    setLeft(Math.ceil(value.current * 10) / 10);
  });
  return { left, f: Math.max(0, left / seconds), stop: () => { finished.current = true; } };
}

/** Key presses (no auto-repeat), and optionally key releases. */
export function useKeys(down: (key: string, e: KeyboardEvent) => void, up?: (key: string) => void) {
  const d = useRef(down);
  const u = useRef(up);
  d.current = down;
  u.current = up;
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => { if (!e.repeat) d.current(e.key, e); };
    const onUp = (e: KeyboardEvent) => u.current?.(e.key);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => { window.removeEventListener('keydown', onDown); window.removeEventListener('keyup', onUp); };
  }, []);
}

/** Re-render every frame (for games whose state lives in refs). */
export function useFrame() {
  const [, set] = useState(0);
  return () => set((n) => n + 1);
}

export const shuffle = <T,>(a: readonly T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export const randInt = (a: number, b: number) => Math.floor(rand(a, b + 1));
export const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** A plain progress bar (timers, meters). */
export function Bar({ f, tone = 'accent', height = 10 }: { f: number; tone?: 'accent' | 'good' | 'warn' | 'bad'; height?: number }) {
  return (
    <div className={`mg-bar mg-bar--${tone}`} style={{ height }}>
      <b style={{ width: `${clamp01(f) * 100}%` }} />
    </div>
  );
}
