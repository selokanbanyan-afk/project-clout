// ─────────────────────────────────────────────────────────────
// SAVED TEXTS IN THE PLAYER'S LANGUAGE (ADR-110)
//
// Posts, comments and messages are stored in the save as text. When a
// save opens, this puts the ones written in the other language into the
// language the player has now. For each text, in this order:
//
//   1. it is one of today's texts already        → keep it
//   2. its other side is known (tx, savedLines)  → swap it
//   3. it is in the other language, but its words are no longer in the
//      game (an older version wrote it)          → a fitting line that is
//
// Step 3 always picks the same line for the same post, so nothing
// changes again the next time the save opens. No random rolls.
// ─────────────────────────────────────────────────────────────

import { FAVOURS, OWN_LINES, PERSON_FAVOUR } from '../data/favours';
import { ABOUT_PLAYER, COMMENTS } from '../data/comments';
import { DAY_SLOTS } from '../config/gameConfig';
import { EVENTS } from '../data/events';
import type { FeedComment, FeedPost } from '../data/feed';
import { findBrand, findOffer } from '../data/creators';
import {
  BFF_CHECK_IN, BFF_POSTS, BFF_STORY, BFF_UNFOLLOWED, BREAKUP_SENT, COLLAB_NO, COLLAB_YES, HANGOUT_NO, INVITE, MISSED,
  OFFICIAL_NO, OFFICIAL_YES, RIVAL_COUPLE, RIVAL_UNFOLLOWED, SPARK, THEY_ENDED, UNFOLLOW,
} from '../data/inboxLines';
import { captionFor } from '../data/captions';
import { creatorTone } from '../data/postScenes';
import { findSpot } from '../data/hangouts';
import { LOCATIONS, type LocationId } from '../data/locations';
import { findPerson } from '../data/people';
import { REQUESTS } from '../data/goals';
import { OLD_LINES, POST_LINES } from '../data/savedLines';
import { TUTORIAL_INVITE, type TutorialStepId } from '../data/story/tutorial';
import { atPhrase, contentCaption, isVideoKind, placePhrase, playerClipSeed, videoCaption } from '../data/videoClips';
import { fill, isShown, LANGUAGE, otherTexts, shownTexts } from '../text/language';
import { term, termHere } from '../text/terms';
import { answersFor, pickLine, pickedReply } from './inbox';
import { captioned, spoken, voice } from './personality';
import { bestFriendPerson, castText } from './social';
import { storyText } from '../data/characters';
import { chapterText } from '../data/story/chapters';
import { stepLines } from './tutorial';
import type { GameState, InboxMessage } from './types';

// ── Which language is this? ──

const ENGLISH = /\b(the|and|you|your|this|that|is|are|was|my|i|i'm|it|it's|so|of|to|for|what|how|who|why|where|not|don't|just|with|in|on|me|we|they|no|be|have|do|did|can|can't|will|at|now|when|here|like|love|get|got|all|too|today|every)\b/gi;
const INDONESIAN = /\b(yang|ini|itu|aku|gue|lo|kamu|di|ke|dari|dan|udah|sudah|belum|banget|bgt|dong|sih|kok|kak|deh|yuk|nih|nggak|enggak|tidak|gak|ga|bukan|buat|untuk|sama|lagi|ada|bisa|mau|juga|apa|siapa|kapan|kenapa|gimana|berapa|aja|saja|ya|wkwk|hari|cuma|bagus|makasih|dengan|akan|besok|semua|orang|\w{3,}nya)\b/gi;
const hits = (text: string, words: RegExp) => text.match(words)?.length ?? 0;

/** Written in the other language, as far as its words tell. A line without any Indonesian word is English. */
function foreign(text: string): boolean {
  if (!/[a-z]{2}/i.test(text)) return false; // emoji and numbers
  const en = hits(text, ENGLISH), id = hits(text, INDONESIAN);
  return LANGUAGE === 'id' ? id === 0 || en > id : id > en;
}

// ── The other side of a text ──

/** gue / lo and aku / kamu are the same line said by different people. */
const plain = (text: string) => text.replace(/\bgue\b/gi, 'aku').replace(/\blo\b/gi, 'kamu').replace(/\bnggak\b/gi, 'enggak').toLowerCase();

type Pattern = { find: RegExp; keys: string[]; shown: string };
let known: { plain: Map<string, string>; patterns: Pattern[]; now: RegExp[] } | undefined;

/** A line with {words} as a search for the finished sentence; undefined if it has none, or would fit anything (under three letters of its own). */
function asPattern(line: string): { find: RegExp; keys: string[] } | undefined {
  if (!/\{[\w.]+\}/.test(line) || line.replace(/\{[\w.]+\}/g, '').replace(/[^a-z]/gi, '').length < 3) return undefined;
  const keys: string[] = [];
  const find = plain(line).split(/(\{[\w.]+\})/).map((part) => {
    if (!/^\{[\w.]+\}$/.test(part)) return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    keys.push(part);
    return '(.+?)';
  }).join('');
  return { find: new RegExp(`^${find}$`, 'is'), keys };
}

/** Built the first time a text needs it: the lines without their case and pronouns, and those with {words}. */
function lookups() {
  if (known) return known;
  // "at the gym" is put together for each place: say them all once, so both sides are known.
  for (const l of LOCATIONS) { atPhrase(l.id); placePhrase(l.id); }
  const byPlain = new Map<string, string>();
  const patterns: Pattern[] = [];
  for (const [other, shown] of [...OLD_LINES, ...otherTexts()]) {
    if (!byPlain.has(plain(other))) byPlain.set(plain(other), shown);
    const p = asPattern(other);
    if (p) patterns.push({ ...p, shown });
  }
  // The most precise first.
  patterns.sort((a, b) => b.find.source.length - a.find.source.length);
  const now = [...shownTexts()].flatMap((line) => asPattern(line)?.find ?? []);
  known = { plain: byPlain, patterns, now };
  return known;
}

/** The text in the player's language, or undefined if its words aren't in the game (any more). */
function translate(state: GameState, text: string): string | undefined {
  if (isShown(text)) return text;
  const { plain: byPlain, patterns } = lookups();
  const direct = otherTexts().get(text) ?? byPlain.get(plain(text)) ?? termHere(text);
  if (direct !== undefined) return castText(state, direct);
  // "Hung out: the park" and "Evening: Prime time" are two texts.
  const at = text.indexOf(': ');
  if (at > 0) {
    const [a, b] = [translate(state, text.slice(0, at)), translate(state, text.slice(at + 2))];
    if (a !== undefined || b !== undefined) return `${a ?? text.slice(0, at)}: ${b ?? text.slice(at + 2)}`;
  }
  for (const { find, keys, shown } of patterns) {
    const found = find.exec(plain(text));
    if (!found) continue;
    // plain() keeps every length but the pronouns', so names are read from the text itself where they still fit.
    const values = Object.fromEntries(keys.map((key, i) => [key, (key === '{pet}' && petNamed(state, found[i + 1])) || named(state, text, found[i + 1])]));
    return castText(state, shown.replace(/\{[\w.]+\}/g, (key) => (key.toLowerCase().startsWith('{rival') ? key : values[key.toLowerCase()] ?? key)));
  }
  return undefined;
}

/** ADR-122: the name a player gave their pet stays as it is, also when it is a word of the game. */
const petNamed = (state: GameState, value: string): string | undefined => Object.values(state.owned.petCare ?? {}).find((c) => c.name && plain(c.name) === value)?.name;

/** What stood in a {word}: a place or a term in the player's language, a name as it was. */
function named(state: GameState, whole: string, value: string): string {
  const start = whole.toLowerCase().indexOf(value);
  const own = start >= 0 ? whole.slice(start, start + value.length) : value;
  const there = translate(state, own);
  if (there === undefined) return own;
  return own === own.toLowerCase() ? there.toLowerCase() : there;
}

/** Step 1 to 3 for one text. */
function here(state: GameState, text: string, instead: () => string | undefined): string {
  if (!text || isShown(text)) return text;
  const known = translate(state, text);
  if (known !== undefined) return known;
  if (!foreign(text) || lookups().now.some((find) => find.test(plain(text)))) return text;
  return instead() ?? text;
}

// ── Posts ──

function newComment(p: FeedPost, c: FeedComment, i: number): string {
  const lines = p.author === 'player' && c.kind !== 'bot' ? [...COMMENTS[c.kind], ...ABOUT_PLAYER[c.kind]] : COMMENTS[c.kind];
  // The line's place in the post is added, so two comments under one post differ.
  return lines[(lines.indexOf(pickLine(lines, p.id)) + i * 7) % lines.length];
}

function newCaption(state: GameState, p: FeedPost): string {
  const at = (p.shot?.at ?? p.location ?? 'home') as LocationId;
  const name = state.player.handle;
  if (p.kind === 'headline') return fill(POST_LINES.news, { name });
  if (p.kind === 'offer') {
    const offer = findOffer(p.offerId ?? '');
    return fill(POST_LINES.offer, { brand: findBrand(p.author)?.name ?? '', type: term(offer?.type ?? '').toLowerCase() });
  }
  const event = p.eventId ? EVENTS.find((e) => e.id === p.eventId) : undefined;
  if (event) {
    const written = p.author !== 'player' ? event.causePost?.caption
      : event.choices.flatMap((ch) => [ch.feedPost, ch.rolled?.bad?.feedPost, ch.rolled?.unique?.feedPost]).find(Boolean);
    if (written) return castText(state, written);
  }
  const tone = p.author === 'player' ? (p.tone as 'neutral' | undefined) ?? 'neutral' : creatorTone(findPerson(p.author)?.account.repScore ?? 0.2);
  if (p.author === 'player') {
    if (p.partner && p.kind === 'photo') return fill(POST_LINES.couple, { who: findPerson(p.partner)?.account.handle ?? '' });
    return contentCaption({ actionId: p.actionId ?? 'photo', video: isVideoKind(p.kind) || p.kind === 'collab', niche: state.player.niche, at, seed: playerClipSeed(p.day, DAY_SLOTS.indexOf(p.slot)), move: p.move }, tone);
  }
  if (p.author === bestFriendPerson(state).id) return pickLine(BFF_POSTS, p.id);
  if (p.kind === 'sponsored') return fill(POST_LINES.rivalDeal, { brand: 'brand' });
  return isVideoKind(p.kind) ? videoCaption({ kind: p.kind, at, seed: p.id, slot: p.slot }, tone) : captionFor(at, tone, p.id, p.slot);
}

function post(state: GameState, p: FeedPost): FeedPost {
  const caption = here(state, p.caption ?? '', () => newCaption(state, p));
  return {
    ...p,
    // The few who say gue / lo say it in their posts too.
    caption: p.author === 'player' || caption === p.caption ? caption : captioned(p.author, spoken(p.author, caption)),
    comments: (p.comments ?? []).map((c, i) => ({ ...c, text: here(state, c.text, () => newComment(p, c, i)) })),
    ...(p.breakdown ? { breakdown: p.breakdown.map((f) => ({ ...f, label: here(state, f.label, () => undefined) })) } : {}),
    ...(p.heat ? { heat: p.heat.map((h) => ({ ...h, label: here(state, h.label, () => undefined) })) } : {}),
  };
}

// ── Messages ──

/** The lines this message was picked from, as they are now. `older`: how many of its kind came after it. */
function linesFor(state: GameState, m: InboxMessage, older: number): string[] {
  const [spot] = m.ref?.split('@') ?? [];
  const inPlace = (lines: string[]) => lines.map((l) => l.replace('{spot}', findSpot(spot)?.name.toLowerCase() ?? ''));
  const bff = state.social.bff;
  switch (m.kind) {
    case 'collabYes': return voice(m.from, 'collabYes', COLLAB_YES);
    case 'collabNo': return voice(m.from, 'booked', COLLAB_NO.booked);
    case 'unfollow': return voice(m.from, 'unfollow', UNFOLLOW);
    case 'hangoutNo': return voice(m.from, 'hangoutNo', HANGOUT_NO);
    case 'invite': return inPlace(voice(m.from, 'invite', INVITE));
    case 'missed': return voice(m.from, 'missed', MISSED).map((l) => l.replace('{spot}', findSpot('coffee')?.name.toLowerCase() ?? ''));
    case 'spark': return voice(m.from, 'spark', SPARK);
    case 'officialYes': return voice(m.from, 'officialYes', OFFICIAL_YES);
    case 'officialNo': return voice(m.from, 'officialNo', OFFICIAL_NO);
    case 'breakup': return BREAKUP_SENT;
    case 'theyEnded': return THEY_ENDED;
    case 'rivalCouple': return RIVAL_COUPLE;
    case 'rivalUnfollowed': return RIVAL_UNFOLLOWED;
    case 'bffUnfollowed': return BFF_UNFOLLOWED;
    case 'request': return REQUESTS.filter((r) => r.id === m.ref).map((r) => r.text);
    case 'thanks': return REQUESTS.filter((r) => r.who === m.from).map((r) => r.thanks);
    case 'favour': return [OWN_LINES[m.from]?.done ?? FAVOURS[PERSON_FAVOUR[m.from]]?.done].filter(Boolean);
    // They are sent in a fixed order, and `said` and `beat` remember how many.
    case 'bffCheckIn': {
      const [key, tier] = (bff?.said[bff.said.length - 1 - older] ?? '').split(':');
      return (BFF_CHECK_IN[key] ?? BFF_CHECK_IN.fall).map((l) => l.replace('{tier}', term(tier ?? '')));
    }
    case 'story': return [(storyText(m.ref ?? '') ?? chapterText(m.ref ?? ''))?.text ?? ''].filter(Boolean).map((l) => castText(state, l));
    case 'bffStory': {
      const told = BFF_STORY.slice(0, bff?.beat ?? BFF_STORY.length).filter((b) => b.kind === 'message');
      return [(told[told.length - 1 - older] ?? BFF_STORY[0]).text];
    }
    case 'tutorialInvite': return [TUTORIAL_INVITE.text];
    default: return [];
  }
}

function message(state: GameState, m: InboxMessage, older: number): InboxMessage {
  /** Only what changed: their own lines already sound like them. */
  const said = (text: string, before: string) => (text === before ? text : captioned(m.from, spoken(m.from, text)));
  const fresh = () => pickLine(linesFor(state, m, older), `${m.from}:${m.kind}:${m.day}`).replace('{name}', state.player.handle) || undefined;
  let text = m.text;
  if (m.kind === 'tutorial') {
    // Several of Brian's lines in one message: built again from its step.
    const [id, after] = (m.ref ?? '').split(':');
    const lines = stepLines(state, id as TutorialStepId, after === 'after').map((l) => l.text).join('\n');
    if (lines && foreign(m.text)) text = lines;
  } else text = said(here(state, m.text, fresh), m.text);
  const reply = pickedReply(m);
  const answer = m.answer && said(here(state, m.answer, () => (reply ? pickLine(answersFor(m, reply), `${m.id}:${reply.id}`) || undefined : undefined)), m.answer);
  return { ...m, text, ...(answer === undefined ? {} : { answer }) };
}

/** The save with everything on Flaunt in the player's language. A text that can't be read must never cost someone their save. */
export function inPlayersLanguage(state: GameState): GameState {
  try { return translated(state); } catch { return state; }
}

function translated(state: GameState): GameState {
  const { flaunt, social } = state;
  const seen: Partial<Record<InboxMessage['kind'], number>> = {};
  return {
    ...state,
    flaunt: {
      ...flaunt,
      feed: (flaunt.feed ?? []).map((p) => post(state, p)),
      ...(flaunt.cooked ? { cooked: { ...flaunt.cooked, line: here(state, flaunt.cooked.line, () => undefined) } } : {}),
    },
    social: {
      ...social,
      bonds: Object.fromEntries(Object.entries(social.bonds ?? {}).map(([who, b]) => [who, { ...b, history: (b.history ?? []).map((h) => ({ ...h, text: here(state, h.text, () => undefined) })) }])),
      // Newest first.
      inbox: (social.inbox ?? []).map((m) => {
        const older = seen[m.kind] ?? 0;
        seen[m.kind] = older + 1;
        return message(state, m, older);
      }),
    },
  };
}
