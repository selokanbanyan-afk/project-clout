// ───────────────────────────────────────────────────────────
// CHARACTER STORIES (ADR-119): one for each important person, told in
// messages, invites and cards as the player gets closer to them.
//   brian          the Best Friend's second and third (the first is BFF_STORY in inboxLines.ts)
//   rival          settling the feud, then one story for each way it can end
//   twins          Yin and Yang and the Van
//   partner        after going official
//   rivalsOfNiche  Jax, Zed, Hugo, Dez
//   creators       five named creators, one in each niche
// The order here is who goes first when two could start on one day.
// ───────────────────────────────────────────────────────────

import type { GameEvent } from '../events';
import type { ReplyDef } from '../inboxLines';
import { BRIAN_STORIES } from './brian';
import { CREATOR_STORIES } from './creators';
import type { CharacterStory, StoryPart } from './kit';
import { PARTNER_STORIES } from './partner';
import { RIVAL_STORIES } from './rival';
import { NICHE_RIVAL_STORIES } from './rivalsOfNiche';
import { TWIN_STORIES } from './twins';

export type * from './kit';

export const CHARACTER_STORIES_LIST: CharacterStory[] = [...BRIAN_STORIES, ...RIVAL_STORIES, ...TWIN_STORIES, ...PARTNER_STORIES, ...NICHE_RIVAL_STORIES, ...CREATOR_STORIES];

const PARTS = new Map<string, StoryPart>(CHARACTER_STORIES_LIST.flatMap((s) => s.parts.flat()).map((p) => [p.id, p]));
export const findStory = (id: string): CharacterStory | undefined => CHARACTER_STORIES_LIST.find((s) => s.id === id);
export const findPart = (id: string): StoryPart | undefined => PARTS.get(id);

/** The text and replies of a story message, by its ref in the Inbox ('<story>:fallOut' and '<story>:mended' too). */
export function storyText(ref: string): { text: string; replies: ReplyDef[] } | undefined {
  const part = findPart(ref);
  if (part?.kind === 'message') return part;
  const [id, key] = ref.split(':');
  const story = findStory(id);
  return key === 'fallOut' ? story?.fallOut : key === 'mended' ? story?.mended : undefined;
}

/** Every story card, for the game's list of events. */
export const CHARACTER_EVENTS: GameEvent[] = CHARACTER_STORIES_LIST.flatMap((s) => s.parts.flat()).flatMap((p) => (p.kind === 'card' ? [p.card] : []));
