// Character Stories (ADR-119): every story can be told to the end, its choices matter and its words are fair and short.
import { describe, expect, it } from 'vitest';
import { englishOf } from '../../text/language';
import { cardProblems, outcomes } from '../cardCheck';
import { HANGOUT_SPOTS } from '../hangouts';
import type { ReplyDef } from '../inboxLines';
import { findPerson } from '../people';
import { BRIAN_STORIES } from './brian';
import { CREATOR_STORIES } from './creators';
import type { CharacterStory } from './kit';
import { PARTNER_STORIES } from './partner';
import { RIVAL_STORIES } from './rival';
import { NICHE_RIVAL_STORIES } from './rivalsOfNiche';
import { TWIN_STORIES } from './twins';
import { CHARACTER_STORIES_LIST } from '.';

const FILES: Record<string, CharacterStory[]> = { brian: BRIAN_STORIES, rival: RIVAL_STORIES, twins: TWIN_STORIES, partner: PARTNER_STORIES, rivalsOfNiche: NICHE_RIVAL_STORIES, creators: CREATOR_STORIES };
const ROLES = ['bestFriend', 'rival', 'partner', 'twins'];
const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const flagsOf = (s: CharacterStory) => new Set(s.parts.flat().flatMap((p) => (p.kind === 'card' ? p.card.choices.flatMap(outcomes).flatMap((o) => o.flag ?? []) : p.kind === 'message' ? p.replies.flatMap((r) => r.flag ?? []) : [])));

function problems(s: CharacterStory): string[] {
  const bad: string[] = [];
  const say = (t: string) => bad.push(`${s.id}: ${t}`);
  const made = flagsOf(s);
  const chat = (id: string, text: string, replies: ReplyDef[]) => {
    if (words(englishOf(text)) > 26) say(`${id}: message has ${words(englishOf(text))} words (26 at most)`);
    if (replies.length < 2 || replies.length > 3) say(`${id}: needs 2 or 3 replies`);
    for (const r of replies) {
      if (words(englishOf(r.label)) > 7) say(`${id}: reply over 7 words: ${englishOf(r.label)}`);
      if (r.answers.some((a) => words(englishOf(a)) > 20)) say(`${id}: answer over 20 words: ${englishOf(r.label)}`);
      if (Math.abs(r.bond) > 4) say(`${id}: a reply moves the bond by 4 at most`);
      if ([r.label, ...r.answers].some((t) => /—|–/.test(englishOf(t)))) say(`${id}: a dash`);
    }
    if (new Set(replies.map((r) => r.bond)).size === 1 && !replies.some((r) => r.flag)) say(`${id}: the replies are all worth the same`);
    if (/—|–|royale|yacht/i.test(englishOf(text))) say(`${id}: a dash, or the main story`);
  };
  if (!findPerson(s.who) && !ROLES.includes(s.who)) say(`nobody is called ${s.who}`);
  const parts = s.parts.flat();
  for (const p of parts) {
    if (!p.id.startsWith(`${s.id}-`)) say(`${p.id} must start with ${s.id}-`);
    if (p.if && !made.has(p.if) && !p.if.startsWith('char:')) say(`${p.id}: nothing sets ${p.if}`);
    if (s.who === 'twins' && p.kind !== 'card') say('the twins only appear on cards');
    if (p.kind === 'card') {
      if (p.card.with !== s.who) say(`${p.id}: with must be ${s.who}`);
      bad.push(...cardProblems(p.card, 0.25));
      const moves = p.card.choices.flatMap(outcomes);
      if (moves.some((o) => o.followUp)) say(`${p.id}: no followUp, the story moves on by itself`);
      if (moves.some((o) => Math.abs(o.bond ?? 0) > 8)) say(`${p.id}: bond 8 at most`);
    } else if (p.kind === 'message') chat(p.id, p.text, p.replies);
    else if (!HANGOUT_SPOTS.some((x) => x.id === p.spot && !x.dateOnly)) say(`${p.id}: friends can't go to ${p.spot}`);
  }
  for (const version of s.parts) if (version.length === 0 || version[version.length - 1].if) say('the last version of a part must fit everyone (no `if`)');
  if (!s.endings.length || s.endings[s.endings.length - 1].if) say('the last ending must fit everyone (no `if`)');
  for (const e of s.endings) {
    if (e.if && !made.has(e.if)) say(`ending ${e.id}: nothing sets ${e.if}`);
    if (Math.abs(e.bond) > 10) say(`ending ${e.id}: bond 10 at most`);
    if (words(englishOf(e.history)) > 12) say(`ending ${e.id}: history line over 12 words`);
    if (s.who === 'twins' ? e.post : !e.post) say(`ending ${e.id}: ${s.who === 'twins' ? 'the twins don\'t post' : 'needs a post'}`);
  }
  const used = new Set([...parts.map((p) => p.if), ...s.endings.map((e) => e.if)]);
  for (const f of made) {
    if (!f.startsWith(`char:${s.id}:`)) say(`flag ${f} must start with char:${s.id}:`);
    if (s.endings.some((e) => f === `char:${s.id}:${e.id}`)) say(`flag ${f} is an ending's own`);
    if (!used.has(f)) say(`flag ${f} changes nothing later`);
  }
  if (findPerson(s.who)) { if (!s.fallOut || !s.mended) say('needs fallOut and mended'); else { chat('fallOut', s.fallOut.text, s.fallOut.replies); chat('mended', s.mended.text, s.mended.replies); } }
  return bad;
}

for (const [file, stories] of Object.entries(FILES)) {
  describe(file, () => {
    it('has stories', () => { expect(stories.length).toBeGreaterThan(0); });
    it('can be told to the end, fairly and in few words', () => { expect(stories.flatMap(problems)).toEqual([]); });
  });
}

it('every id is used once', () => {
  const ids = CHARACTER_STORIES_LIST.flatMap((s) => [s.id, ...s.parts.flat().map((p) => p.id)]);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});
