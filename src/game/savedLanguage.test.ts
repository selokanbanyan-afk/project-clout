// A save opened in the other language (ADR-110): Flaunt is in the player's language, whatever it was written in.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { LANGUAGE_KEY } from '../text/language';
import type { GameState, InboxMessage, MessageKind } from './types';

async function gameIn(language: 'en' | 'id') {
  vi.resetModules();
  const store = new Map<string, string>([[LANGUAGE_KEY, language]]);
  vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) });
  return { c: await import('./commands'), store: await import('./store'), save: await import('./save'), text: await import('../text/language'), lines: await import('../data/inboxLines'), inbox: await import('./inbox') };
}
type Game = Awaited<ReturnType<typeof gameIn>>;

/** Days of posts, a shift, an event's first choice, and messages of every kind that needs no story. */
function play({ c, store, lines, inbox }: Game, days: number): void {
  const get = store.getState;
  c.resetGame('demo');
  const settle = () => {
    for (let i = 0; i < 20; i++) {
      const f = get().flow;
      if (f.phase === 'result') c.continueAfterResult();
      else if (f.phase === 'event') { if (f.chosen === null) c.chooseEventOption(0); else c.continueAfterEvent(); }
      else if (f.phase === 'celebration' || f.phase === 'milestone' || f.phase === 'chapter') c.continueAfterCelebration();
      else break;
    }
  };
  for (let d = 0; d < days; d++) {
    c.startAction(d % 2 ? 'photo' : 'short-video', 'auto'); settle();
    c.startAction('convenience-store', 'auto'); settle();
    c.goToSleep(); settle();
    if (get().flow.phase === 'moderation') { c.moderateAutomatically(); settle(); }
    if (get().flow.phase === 'tally') c.startNextDay();
    settle();
  }
  store.updateState((s) => {
    const send = (st: GameState, from: string, kind: MessageKind, l: string[], ref?: string) => inbox.sendMessage(st, from, kind, l, ref);
    let n = send(s, 'rio', 'collabYes', lines.COLLAB_YES);
    n = send(n, 'june', 'collabNo', lines.COLLAB_NO.booked);
    n = send(n, 'june', 'invite', lines.INVITE.map((l) => l.replace('{spot}', 'coffee shop')), `coffee@${s.player.day + 1}`);
    n = send(n, 'sasha', 'rivalCouple', lines.RIVAL_COUPLE);
    return send(n, 'brian', 'bffStory', [lines.BFF_STORY[0].text]);
  });
}

function flaunt(s: GameState): string[] {
  return [
    ...s.flaunt.feed.flatMap((p) => [p.caption, ...p.comments.map((x) => x.text), ...(p.breakdown ?? []).map((b) => b.label), ...(p.heat ?? []).map((h) => h.label)]),
    ...(s.social.inbox ?? []).flatMap((m) => [m.text, m.answer ?? '']),
    ...Object.values(s.social.bonds).flatMap((b) => b.history.map((h) => h.text)),
  ].filter(Boolean);
}
const ENGLISH = /\b(the|you|your|this|is|are|was|my|i|i'm|it|to|for|what|how|who|just|with|we|they|today|people|when|here)\b/i;
const INDONESIAN = /\b(yang|ini|itu|aku|gue|kamu|di|dari|udah|sudah|banget|bgt|dong|sih|kok|kak|enggak|buat|lagi|ada|bisa|mau|hari|orang)\b/i;

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe('Flaunt follows the language setting', () => {
  it('an English game opened in Indonesian has no English left, and opens the same the next time', async () => {
    const en = await gameIn('en');
    play(en, 30);
    const file = en.save.serialize(en.store.getState());
    const id = await gameIn('id');
    const state = id.save.deserialize(file)!;
    const left = flaunt(state).filter((t) => ENGLISH.test(t) && !INDONESIAN.test(t));
    expect(left).toEqual([]);
    expect(flaunt(id.save.deserialize(id.save.serialize(state))!)).toEqual(flaunt(state));
  }, 30_000);

  it('an Indonesian game opened in English has no Indonesian left', async () => {
    const id = await gameIn('id');
    play(id, 30);
    const file = id.save.serialize(id.store.getState());
    const en = await gameIn('en');
    expect(flaunt(en.save.deserialize(file)!).filter((t) => INDONESIAN.test(t))).toEqual([]);
  }, 30_000);

  it('opening a game in its own language changes nothing', async () => {
    for (const language of ['en', 'id'] as const) {
      const g = await gameIn(language);
      play(g, 10);
      const now = g.store.getState();
      expect(flaunt(g.save.deserialize(g.save.serialize(now))!)).toEqual(flaunt(now));
    }
  }, 30_000);

  it('a line an older version wrote gets a line of its kind; gue and lo only from those who say it', async () => {
    const en = await gameIn('en');
    en.c.resetGame('demo');
    const s = en.store.getState();
    const old = (from: string, kind: MessageKind, text: string): InboxMessage => ({ id: `m-${from}`, day: 5, slot: 'Morning', from, kind, text });
    const feed = s.flaunt.feed.map((p) => ({ ...p, caption: 'these words are gone from the game', comments: p.comments.map((c) => ({ ...c, text: 'this is an old comment' })) }));
    const file = en.save.serialize({ ...s, flaunt: { ...s.flaunt, feed }, social: { ...s.social, inbox: [old('june', 'collabYes', 'yes and i will bring the bread'), old('rio', 'invite', 'you and me at the pond')] } });
    const id = await gameIn('id');
    const state = id.save.deserialize(file)!;
    expect(flaunt(state).filter((t) => /these words|old comment|the bread|the pond/.test(t))).toEqual([]);
    for (const p of state.flaunt.feed) expect(new Set(p.comments.map((c) => c.text)).size).toBe(p.comments.length);
    expect(state.social.inbox!.find((m) => m.from === 'june')!.text).not.toMatch(/\b(gue|lo)\b/i);
    expect(state.social.inbox!.find((m) => m.from === 'rio')!.text).not.toMatch(/\b(aku|kamu)\b/i);
  });
});
