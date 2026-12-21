// ─────────────────────────────────────────────────────────────
// GAME CUES (v0.10, ADR-068): which sounds a change in the game
// state should make. A PURE function: it reads the state before and
// after a change and returns a list of cues. It never plays anything
// itself, which is what lets audio/cues.test.ts check it without a
// browser.
//
// Sounds follow what HAPPENED, not the animation, so they still play
// with motion Off (the flash, the night wipe and the count-ups are
// skipped there, but the moments still happen).
//
// A replaced game (a new game, a loaded save) is not a change: silent.
// ─────────────────────────────────────────────────────────────

import { CUE_STAGGER_MS, VAN_SHAKE_MS, type CueId } from '../config/audioConfig';
import { getHeatBand } from '../game/selectors';
import type { GameState } from '../game/types';
import { HEAT_BANDS } from '../config/gameConfig';
import { isReplacement } from '../shell/useChangeFeedback';

export type Cue = { id: CueId; delayMs?: number };

const bandIndex = (s: GameState): number => HEAT_BANDS.findIndex((b) => b.name === getHeatBand(s.player));

export function cuesFor(prev: GameState, next: GameState, opts: { calm: boolean } = { calm: false }): Cue[] {
  if (prev === next || isReplacement(prev, next)) return [];
  const out: Cue[] = [];
  const a = prev.flow;
  const b = next.flow;

  // ── The day flow ──
  if (a.phase !== b.phase) {
    switch (b.phase) {
      case 'minigame':
        // CREATE from the composer (Auto-post skips the mini-game and goes straight to a result).
        if (b.options && !b.started) out.push({ id: 'shutter' });
        break;
      case 'result': {
        const reach = b.result.post?.reach;
        out.push({ id: reach === 'viral' || reach === 'mega' ? 'viral' : 'result' });
        break;
      }
      case 'celebration': out.push({ id: 'fanfare' }); break;
      case 'milestone': out.push({ id: 'milestone' }); break;
      case 'event': out.push({ id: 'event' }); break;
      case 'moderation': out.push({ id: 'night' }); break;
      case 'tally': out.push({ id: 'tally' }); break;
    }
  } else if (a.phase === 'event' && b.phase === 'event') {
    if (a.eventId !== b.eventId) out.push({ id: 'event' });
    else if (!a.result && b.result) out.push({ id: b.result.variant === 'bad' ? 'bad' : b.result.variant === 'good' ? 'good' : 'result' });
  } else if (a.phase === 'moderating' && b.phase === 'moderating' && b.index > a.index) {
    out.push({ id: b.correct > a.correct ? 'right' : 'wrong' });
  }

  // ── A new day ──
  if (next.player.day > prev.player.day) out.push({ id: 'morning' });

  // ── Money, outside the cards (the cards have their own sounds) ──
  if (b.phase === 'idle' && a.phase === 'idle') {
    const d = next.player.money - prev.player.money;
    if (d < 0) out.push({ id: 'buy' });
    else if (d > 0) out.push({ id: 'coin' });
  }

  // ── Heat climbed into a hotter band ──
  if (bandIndex(next) > bandIndex(prev)) out.push({ id: 'heat' });

  // ── The Van: the box shakes, then the find by rarity ──
  // Only in the Van itself (flow idle): a filmed unboxing finds its box during the result card, where nothing shakes.
  const pull = next.van.lastPull;
  if (pull && pull !== prev.van.lastPull && a.phase === 'idle' && b.phase === 'idle') {
    // The money for a box is part of opening it: drop the 'buy' so the shake is heard clearly.
    const buy = out.findIndex((c) => c.id === 'buy');
    if (buy >= 0) out.splice(buy, 1);
    out.push({ id: 'boxShake' }, { id: `reveal${pull.rarity}`, delayMs: opts.calm ? VAN_SHAKE_MS.calm : VAN_SHAKE_MS.full });
  }

  // ── A toast, only when nothing else spoke (a purchase already has its sound) ──
  if (next.toast && next.toast !== prev.toast && out.length === 0) out.push({ id: 'toast' });

  // Two sounds in one moment: the later ones wait a little (unless they have their own timing).
  return out.map((c, i) => (i === 0 || c.delayMs !== undefined ? c : { ...c, delayMs: i * CUE_STAGGER_MS }));
}
