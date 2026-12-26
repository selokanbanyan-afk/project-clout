// ─────────────────────────────────────────────────────────────
// LEAVE IT COOKING (v0.9, ADR-090): at bedtime the player leaves one of
// today's posts running. Its result is the first thing in the morning.
// How wild it can go follows the post's vibe (config/overnightConfig.ts).
// {n} is how many likes the post lost (cold) or gained. Cold loses fans; a spicy
// one also adds haters. At most 60 characters. SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import type { IconName } from '../components/Icon';
import type { ToneId } from './actions';

export type OvernightResult = 'cold' | 'warm' | 'boiled';

export const OVERNIGHT_RISK: Record<ToneId, { name: string; icon: IconName }> = {
  wholesome: { name: 'Low risk', icon: 'chill' },
  neutral: { name: 'Medium risk', icon: 'trend' },
  spicy: { name: 'High risk', icon: 'spicy' },
};

export const OVERNIGHT_LINES: Record<OvernightResult, Record<ToneId, string[]>> = {
  cold: {
    wholesome: ['{n} people unliked your post and a few unfollowed', 'Few people saw your post overnight. You lost a few fans'],
    neutral: ['{n} people unliked your post and some unfollowed', 'Your post got buried overnight. You lost some fans'],
    spicy: ['{n} people unliked your post and some fans left', 'People said your post went too far. Some unfollowed'],
  },
  warm: {
    wholesome: ['Your post got {n} more likes and a few new fans', 'People sent your post to friends. {n} more liked it'],
    neutral: ['Your post got {n} more likes and some new fans', '{n} more people liked your post while you slept'],
    spicy: ['People argued in the comments, but {n} more liked it', '{n} more likes overnight. Mostly new fans, some haters'],
  },
  boiled: {
    wholesome: ['Your post took off overnight: {n} more likes, new fans', 'A big page shared your post. {n} more people liked it'],
    neutral: ['Your post blew up overnight: {n} more likes, new fans', 'A big account shared your post. {n} more people liked it'],
    spicy: ['Your post went viral: {n} more likes, and more haters too', 'Everyone is arguing over your post. {n} more liked it'],
  },
};
