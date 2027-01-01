// The Main Story's Chapters (ADR-120): fair choices, short texts, every flag read, every token filled, every part has a version for everybody.
import { describe, expect, it } from 'vitest';
import { FOLLOWER_TIERS } from '../../../config/gameConfig';
import { castText } from '../../../game/social';
import { createInitialState } from '../../../game/store';
import { otherTexts, englishOf } from '../../../text/language';
import { cardProblems, outcomes } from '../../cardCheck';
import { BIO, CHAPTERS } from '.';

const beats = CHAPTERS.flatMap((c) => c.parts.flatMap((p) => p.versions));
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const texts = [
  ...CHAPTERS.flatMap((c) => [c.title, c.goal.text, c.goal.why, c.goal.soon, c.close.line, c.close.about, c.close.button, ...c.close.memory.map((m) => m.text)]),
  ...beats.flatMap((b) => [
    b.comment?.text, b.message?.text, ...(b.message?.replies.flatMap((r) => [r.label, ...r.answers]) ?? []), ...(b.posts?.flatMap((p) => [p.caption, ...p.comments.map((c) => c.text)]) ?? []),
    ...(b.card ? [b.card.title, b.card.story, b.card.cast, ...b.card.choices.flatMap((c) => [c.label, ...outcomes(c).map((o) => o.outcome)])] : []),
  ]),
  ...Object.values(BIO),
].filter((t): t is string => Boolean(t));

describe('Chapters', () => {
  it('have fair choices and short cards (the yacht and Royale are theirs to use)', () => {
    expect(beats.flatMap((b) => (b.card ? cardProblems(b.card, 0.4) : [])).filter((p) => !/main story's/.test(p))).toEqual([]);
  });
  it('have short messages and replies', () => {
    for (const b of beats) if (b.message) {
      expect(words(englishOf(b.message.text)), b.id).toBeLessThanOrEqual(26);
      for (const r of b.message.replies) { expect(words(englishOf(r.label)), b.id).toBeLessThanOrEqual(7); for (const a of r.answers) expect(words(englishOf(a)), b.id).toBeLessThanOrEqual(20); }
    }
  });
  it('fill every name, and use no dashes', () => {
    const state = createInitialState('demo');
    for (const t of texts) { expect(castText(state, t).replace(/\{(followers|name|niche)\}/g, ''), t).not.toMatch(/[{}]/); expect(t).not.toMatch(/[—–]/); }
    const both = new Set([...otherTexts()].map(([, shown]) => shown));
    expect(texts.filter((t) => !both.has(t))).toEqual([]); // written in both languages, and the language switch finds them
  });
  it('have a version for everybody, waits in order, and read every flag they set', () => {
    for (const c of CHAPTERS) {
      for (const p of c.parts) { const last = p.versions[p.versions.length - 1]; expect(last.if ?? last.rough, last.id).toBeUndefined(); }
      expect(c.parts.map((p) => p.at)).toEqual([...c.parts.map((p) => p.at)].sort((a, b) => a - b));
      expect(c.parts[c.parts.length - 1].at).toBe(1);
      const tier = (n: string) => FOLLOWER_TIERS.findIndex((t) => t.name === n);
      expect(tier(c.tier)).toBeLessThan(tier(c.until)); expect(tier(c.until)).toBeLessThan(tier(c.skipFrom));
    }
    const read = new Set([...beats.flatMap((b) => (b.if ? [b.if] : [])), ...CHAPTERS.flatMap((c) => c.close.memory.map((m) => m.if)), ...Object.keys(BIO)]);
    const set = beats.flatMap((b) => b.card?.choices.flatMap((c) => outcomes(c).flatMap((o) => (o.flag ? [o.flag] : []))) ?? []);
    expect([...new Set(set)].filter((f) => !read.has(f))).toEqual([]);
    expect([...read].filter((f) => !set.includes(f))).toEqual([]);
  });
  it('have their own ids', () => { const ids = [...beats.map((b) => b.id), ...beats.flatMap((b) => (b.posts ?? []).map((p) => p.id))]; expect(new Set(ids).size).toBe(ids.length - 1); /* Royale's last post is in both versions */ });
});
