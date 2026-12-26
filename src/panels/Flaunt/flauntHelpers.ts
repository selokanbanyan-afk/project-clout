// Small helpers for the Flaunt app: who wrote a post, and their tier.

import { tx } from '../../text/language';
import { roleOf } from '../../game/social';
import { findBrand, findCreator } from '../../data/creators';
import { STORY_CAST } from '../../data/people';
import type { FeedPost } from '../../data/feed';
import { getTier, tierFor } from '../../game/selectors';
import type { GameState } from '../../game/types';

export type AuthorInfo = { name: string; tier?: string; isBrand?: boolean; isRival?: boolean; isPlayer?: boolean; creatorId?: string; castId?: string };

export function authorOf(state: GameState, post: FeedPost): AuthorInfo {
  if (post.author === 'player') return { name: state.player.handle, tier: getTier(state.player), isPlayer: true };
  if (post.author === 'flaunt') return { name: 'Flaunt' };
  const creator = findCreator(post.author);
  if (creator) {
    return { name: creator.handle, tier: tierFor(creatorFollowers(state, creator.id)), isRival: roleOf(state, creator.id) === 'rival', creatorId: creator.id };
  }
  // The story's cast (Royale): a byline and a face, but no account to open or follow yet.
  const cast = STORY_CAST.find((p) => p.id === post.author);
  if (cast) return { name: cast.handle, tier: 'Icon', castId: cast.id };
  const brand = findBrand(post.author);
  return { name: brand?.name ?? post.author, isBrand: true };
}

/** A creator's followers, kept in state (Milestone 3, SD 2.8–2.9). */
export function creatorFollowers(state: GameState, creatorId: string): number {
  return state.flaunt.creators[creatorId]?.followers ?? 0;
}

export const REACH_LABEL = { ordinary: '', popular: tx('Popular', 'Populer'), viral: 'Viral', mega: tx('Mega-viral', 'Mega-viral') };
