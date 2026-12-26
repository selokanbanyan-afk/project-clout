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
// Words follow docs/WRITING_GUIDE.md; `does` says the true effect. SAFE TO EDIT: names,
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
  tip: { name: 'Trend tip', icon: 'trend', does: 'Tells you the next trend early', offer: 'I heard what\'s going to trend next. Do you want to know?', done: 'Now you can get something ready before everyone else does.', got: 'Next: #{trend}, from Day {day}' },
  paint: { name: 'Painted shirt', icon: 'style', does: 'A free shirt that fits the trend', offer: 'I could paint you a shirt that fits the trend. Do you want one?', done: 'Here you go. I think it really suits you.', got: '{item}, now in Style' },
  raid: { name: 'Stream raid', icon: 'live', does: 'More viewers on your next livestream', offer: 'Next time you go live, I\'ll send my viewers over to you.', done: 'Great. I\'ll tell everyone to come and watch you.', got: 'Go live by Day {day}' },
  cover: { name: 'Night cover', icon: 'night', does: 'Moderates tonight, but blocks a few fans', offer: 'Take tonight off. I\'ll look after your comments for you.', done: 'Okay, I\'m on it. I might make a mistake or two, sorry.', got: 'Your Night is free' },
  stall: { name: 'Pop-up stall', icon: 'shops', does: 'Opens a stall where you can earn cash', offer: 'I\'ve got a table at the market. Do you want to sell your things there?', done: 'It\'s all yours. Come and set up when you\'re ready.', got: 'Action › Special' },
  dance: { name: 'Dance-off', icon: 'sound', does: 'Opens a dance-off where you can win fans', offer: 'Some of us are having a dance-off in the street. Do you want to be in it?', done: 'You\'re in! It\'s just a small crowd, so don\'t be nervous.', got: 'Action › Special' },
  runway: { name: 'Runway spot', icon: 'star', does: 'Opens a small show where you can win fans', offer: 'A model dropped out of a small fashion show. Do you want the spot?', done: 'You\'re in the show. Walk slowly and you\'ll be fine.', got: 'Action › Special' },
  duel: { name: 'Flaunt Duel', icon: 'trophy', does: 'Opens a duel for fans and tokens', offer: 'Do you want a Flaunt Duel this week? I can set one up.', done: 'It\'s set up. Good luck, I\'ll be watching.', got: 'Action › Special' },
  pass: { name: 'Landmark pass', icon: 'pin', does: 'One landmark post today with no Heat', offer: 'I know the guard at the landmark. I can get you in to post without any trouble.', done: 'They\'re expecting you. It\'s only for today, though.', got: 'Post at the landmark today' },
  pep: { name: 'Second wind', icon: 'muscle', does: 'Your next post today gets full reach', offer: 'One post doesn\'t have to be it for today. Want help getting ready for another?', done: 'You\'ve got this. Go and make the next one!', got: 'Next post today: full reach' },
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
  theo: { offer: 'People in the sneaker queue know the next trend already. Want me to tell you?', done: 'There you go. You\'ll be ready before anyone else.' },
  nova: { offer: 'Go live and I\'ll send my viewers over to you. You could use a few of them.', done: 'I\'ll send them over. They talk a lot, but they\'re nice.' },
  june: { offer: 'There\'s room at my market stall, if you\'d like to sell something there.', done: 'Half the table is yours. I\'m really glad you\'re doing it.' },
  rio: { offer: 'I painted a dance floor in the street and people want a dance-off. Are you in?', done: 'Yes! It\'s mostly my mates watching, so just have fun.' },
  'harsh-critic': { offer: 'I think the landmark is overrated, but I can get you in to post there today.', done: 'The guard knows you\'re coming. You\'ve only got today, so be quick.' },
  sasha: { offer: 'I want a Flaunt Duel. You against me, this week.', done: 'Good. I\'ve been practising, so don\'t expect me to go easy on you.' },
  brian: { offer: 'Get some rest tonight. I\'ll look after your comments for you.', done: 'I\'m on it! I\'ve never done this before, so sorry if I block the wrong person.' },
};

/** The morning after a night a friend covered. {name}, {n} = fans blocked by accident. */
export const COVER_REPORT = '{name} "moderated" your comments last night and blocked {n} fans by accident.';
