// ─────────────────────────────────────────────────────────────
// ACTION ICONS (v0.9): the picture each content type, special action,
// niche and topic shows on its card. SAFE TO EDIT: icon names are in
// components/Icon.tsx; a missing entry falls back to the star.
// ─────────────────────────────────────────────────────────────

import type { IconName } from '../../components/Icon';

export const CONTENT_ICON: Record<string, IconName> = {
  photo: 'camera', 'short-video': 'clip', livestream: 'live', collab: 'duo', 'brand-deal': 'deal', gifted: 'gift',
  'outfit-transition': 'swap', 'game-clip': 'game', 'prank-video': 'laugh', 'taste-test': 'food', 'workout-challenge': 'muscle', unboxing: 'box',
  'thrift-flip': 'swap', 'couture-reveal': 'star', 'pie-fight': 'food', 'comedy-special': 'live', speedrun: 'motion', 'boss-fight': 'trophy',
  'pack-with-me': 'box', 'city-in-a-day': 'map', 'keepy-uppy': 'motion', 'summit-climb': 'outdoors',
};

export const SPECIAL_ICON: Record<string, IconName> = {
  'hide-from-haters': 'hater', 'damage-control': 'live', 'copyright-appeal': 'sound', 'sneak-landmark': 'town', 'find-pet': 'heart',
  expansion: 'duo', 'runway-walk': 'swap', 'dance-off': 'pose', duel: 'viral', 'ad-contract': 'money', 'popup-stall': 'shops', 'merch-drop': 'box', 'rebrand-reveal': 'vibe',
};

export const NICHE_ICON: Record<string, IconName> = { Fashion: 'swap', Comedy: 'laugh', Gaming: 'game', Travel: 'map', Sport: 'muscle' };

/** Post topics (data/trends.ts) as one small picture each. */
export const TOPIC_PICTURE: Record<string, string> = {
  // Comedy
  Harsh: '😈', Scare: '👻', 'Fake-out': '🎭', Wholesome: '🥰',
  // Gaming (their cards show the pixel screens in topicArt.ts; these are the stand-ins)
  Cozy: '🌱', Horror: '🧟', 'Rage game': '🤬', Retro: '👾', Shooter: '🎯', Speedrun: '⏱️',
  // Travel
  Food: '🍝', 'Hidden gem': '💎', 'Home cooking': '🍳', 'Landmark tour': '🗿', 'Night market': '🏮', 'Spicy challenge': '🌶️', 'Street food': '🌮',
  // Sport
  'Dance cardio': '💃', HIIT: '🔥', Lifting: '🏋️', Running: '🏃', Yoga: '🧘',
};
