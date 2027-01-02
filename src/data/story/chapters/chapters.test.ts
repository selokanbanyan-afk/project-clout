// The Main Story's Chapters (ADR-120): fair choices, short texts, every flag read, every token filled, every part has a version for everybody.
import { describe, expect, it } from 'vitest';
import { castText } from '../../../game/social';
import { createInitialState } from '../../../game/store';
import { otherTexts, englishOf } from '../../../text/language';
import { cardProblems, outcomes } from '../../cardCheck';
import { BIO, CHAPTERS } from '.';

const beats = CHAPTERS.flatMap((c) => c.parts.flatMap((p) => p.versions));
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const sides = CHAPTERS.flatMap((c) => c.sides), quests = CHAPTERS.flatMap((c) => [...c.parts.flatMap((p) => (p.quest ? [p.quest] : [])), ...c.sides.map((x) => x.quest)]);
const cards = [...beats.flatMap((b) => (b.card ? [b.card] : [])), ...sides.flatMap((x) => [x.start, x.end])];
const texts = [
  ...CHAPTERS.flatMap((c) => [c.title, c.soon, ...c.aims.map((a) => a.text), c.close.line, c.close.button, c.close.about, ...c.close.helped.map((h) => h.text), ...c.close.memory.flat().map((m) => m.text)]),
  ...quests.flatMap((q) => [q.title, q.why, ...q.tasks.flatMap((t) => [t.text, t.hint])]),
  ...cards.flatMap((e) => [e.title, e.story, e.cast, ...e.choices.flatMap((c) => [c.label, ...outcomes(c).map((o) => o.outcome)])]),
  ...beats.flatMap((b) => [
    b.comment?.text, ...(b.echoes ?? []).map((e) => e.comment.text), b.message?.text, ...(b.message?.replies.flatMap((r) => [r.label, ...r.answers]) ?? []), ...(b.posts?.flatMap((p) => [p.caption, ...p.comments.map((c) => c.text)]) ?? []),
  ]),
  ...Object.values(BIO),
].filter((t): t is string => Boolean(t));

describe('Chapters', () => {
  it('have fair choices and short cards (the yacht and Royale are theirs to use)', () => {
    expect(cards.flatMap((e) => cardProblems(e, 0.4)).filter((p) => !/main story's/.test(p))).toEqual([]);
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
      // Every part but the last leads on with a quest, and there is time to do it.
      expect(c.parts.map((p) => Boolean(p.quest))).toEqual(c.parts.map((_, i) => i < c.parts.length - 1));
      for (const p of c.parts.slice(1)) expect(p.gap).toBeGreaterThanOrEqual(4);
      for (const x of c.sides) expect(x.after).toBeLessThan(c.parts.length);
    }
    const read = new Set([...beats.flatMap((b) => (b.if ? [b.if] : [])), ...beats.flatMap((b) => (b.echoes ?? []).flatMap((e) => (e.if ? [e.if] : []))), ...CHAPTERS.flatMap((c) => c.close.memory.flat().map((m) => m.if)), ...Object.keys(BIO)]);
    const set = cards.flatMap((e) => e.choices.flatMap((c) => outcomes(c).flatMap((o) => (o.flag ? [o.flag] : []))));
    expect([...new Set(set)].filter((f) => !read.has(f))).toEqual([]);
    expect([...read].filter((f) => !set.includes(f))).toEqual([]);
  });
  it('have quests everybody can do, with a reward', () => {
    for (const q of quests) { expect(q.tasks.length, q.title).toBeGreaterThan(0); expect((q.reward.money ?? 0) + (q.reward.tokens ?? 0), q.title).toBeGreaterThan(0); for (const t of q.tasks) expect(t.need, q.title).toBeGreaterThan(0); }
  });
  it('have their own ids, which start with the Chapter\'s', () => {
    const ids = [...cards.map((e) => e.id), ...new Set(beats.flatMap((b) => (b.posts ?? []).map((p) => p.id)))];
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CHAPTERS) for (const id of [...c.sides.map((x) => x.id), ...c.parts.flatMap((p) => p.versions.map((v) => v.id))]) expect(id.startsWith(`ch${c.id}-`), id).toBe(true);
  });
});
