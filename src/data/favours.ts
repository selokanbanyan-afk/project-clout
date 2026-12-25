// ─────────────────────────────────────────────────────────────
// FAVOURS (v0.9, ADR-086): what a friend can do for you, about once a
// week. A favour opens something the player could not do otherwise; it
// is never a permanent bonus.
//
//   FAVOURS          the ten favours: name, picture, what it does
//   PERSON_FAVOUR    whose favour is whose (everyone has one)
//   OWN_LINES        a person's own words, where the usual ones won't do
//
// Two people with the same favour share its week (config/socialConfig.ts
// FAVOUR), so different friends are worth more than many alike.
// The rules are in game/favours.ts.
//
// PLACEHOLDER text; the team rewrites it when ready. SAFE TO EDIT: names,
// lines, and who offers what. `offer` is what they say before, `done`
// after. {trend}, {day}, {item} and {fits} are filled in by the game.
// ─────────────────────────────────────────────────────────────

import type { IconName } from '../components/Icon';

export type FavourKind = 'tip' | 'paint' | 'raid' | 'cover' | 'stall' | 'dance' | 'runway' | 'duel' | 'pass' | 'pep';

export type FavourDef = {
  name: string;
  icon: IconName;
  /** What it does, in a few words (under the name). */
  does: string;
  offer: string;
  done: string;
  /** What the player has now, on the last picture. */
  got: string;
};

export const FAVOURS: Record<FavourKind, FavourDef> = {
  tip: { name: 'Trend tip', icon: 'trend', does: 'The next trend, early', offer: 'I hear things. Want to know what\'s next?', done: 'You did not hear it from me.', got: '#{trend} · Day {day}' },
  paint: { name: 'Painted shirt', icon: 'style', does: 'A shirt that fits the trend', offer: 'Give me a shirt and ten minutes. I\'ll make it fit the trend.', done: 'Still wet. Don\'t hug anyone.', got: '{item} · in Style' },
  raid: { name: 'Stream raid', icon: 'live', does: 'Sends viewers to your livestream', offer: 'Go live. I\'ll send my whole chat over.', done: 'They are loud. Good luck.', got: 'Go live by Day {day}' },
  cover: { name: 'Night cover', icon: 'night', does: 'Moderates tonight, badly', offer: 'I\'ll watch your comments tonight. How hard can it be?', done: 'Which button is block? Never mind. Found it.', got: 'Your Night is free' },
  stall: { name: 'Half a stall', icon: 'shops', does: 'Opens a pop-up stall', offer: 'I have half a table at the market. The good half.', done: 'Bring change. Nobody ever brings change.', got: 'Action › Special' },
  dance: { name: 'Dance-off', icon: 'sound', does: 'Opens a street dance-off', offer: 'I know a corner, a speaker and some very bored people.', done: 'Stretch first. I didn\'t. Look at me.', got: 'Action › Special' },
  runway: { name: 'Runway spot', icon: 'star', does: 'Opens a small runway show', offer: 'A model cancelled. You have legs. Think about it.', done: 'Walk straight. Look bored. That is the job.', got: 'Action › Special' },
  duel: { name: 'Rematch', icon: 'trophy', does: 'Opens a Flaunt Duel', offer: 'You and me. A duel. I\'ll even warn you first.', done: 'This was the warning.', got: 'Action › Special' },
  pass: { name: 'Landmark pass', icon: 'pin', does: 'One landmark post, no Heat', offer: 'I know the guard at the landmark. Well, the guard knows me.', done: 'You have until tonight. Wave at the guard.', got: 'Landmark open today' },
  pep: { name: 'Second wind', icon: 'muscle', does: 'Your next post counts as the first', offer: 'One post and you\'re done? No. Up. Shake it out.', done: 'There it is! Go again!', got: 'Post again today' },
};

/** Where the favour's picture is set (public/places/). */
export const FAVOUR_SCENE: Record<FavourKind, string> = {
  tip: 'city-street', paint: 'thrift-shop', raid: 'electronics-store', cover: 'cafe', stall: 'night-market',
  dance: 'waterfront', runway: 'boutique', duel: 'rooftop', pass: 'landmark', pep: 'gym',
};

export const PERSON_FAVOUR: Record<string, FavourKind> = {
  theo: 'tip', felix: 'tip', hana: 'tip', min: 'tip',
  priya: 'paint', kiki: 'paint', noor: 'paint',
  nova: 'raid', dae: 'raid', raven: 'raid', ash: 'raid', 'rage-streamer': 'raid',
  brian: 'cover', beth: 'cover',
  june: 'stall', otto: 'stall', ivy: 'stall',
  rio: 'dance', sam: 'dance', bea: 'dance', cruz: 'dance',
  imani: 'runway', kofi: 'runway', lux: 'runway',
  sasha: 'duel', simon: 'duel', 'joke-thief': 'duel',
  'harsh-critic': 'pass', arjun: 'pass', wren: 'pass', sol: 'pass',
  lena: 'pep', marcus: 'pep', tori: 'pep', 'supplement-guru': 'pep',
};

export const OWN_LINES: Record<string, { offer: string; done: string }> = {
  theo: { offer: 'The sneaker queue knows everything a week early. Want it?', done: 'Act surprised when it drops.' },
  nova: { offer: 'My chat needs a walk. Go live and I\'ll send them over.', done: 'They bite. Mostly in capitals.' },
  june: { offer: 'My market stall has room. It\'s mostly jam right now.', done: 'Your half is the half without wasps.' },
  rio: { offer: 'I painted a dance floor. On a street. Want to test it?', done: 'It\'s dry. I think. Dance fast.' },
  'harsh-critic': { offer: 'The landmark is overrated. I can get you in. Two stars.', done: 'Be quick. The guard is one star.' },
  sasha: { offer: 'Rematch. I practised. I mean, I didn\'t. Shut up.', done: 'Wear something nice to lose in.' },
  brian: { offer: 'I\'ll do your comments tonight! I have read a comment before.', done: 'I blocked someone! It was my mum. It\'s fine.' },
};

/** The morning after a night a friend covered. {name}, {n} = fans blocked by accident. */
export const COVER_REPORT = '{name} "moderated" last night. {n} fans got blocked by accident.';
