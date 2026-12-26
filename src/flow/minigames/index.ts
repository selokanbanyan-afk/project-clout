// The mini-game components by id (Milestone 6). Register a new game here: one component, one line.
import type { ComponentType } from 'react';
import type { GameId } from '../../data/minigames';
import { Brief, Duet, Edit, Live, Moderate, Shot, Unbox } from './content';
import { Belt, Cafe, Cards, Change, Lights, Pack, Rail, Route } from './jobs';
import type { GameProps } from './kit';
import { Clash, Hide, Recut, StyleMatch } from './special';
import { Duel } from './Duel';
import { packageGame } from './PackageGame';

export const GAME_COMPONENTS: Record<GameId, ComponentType<GameProps>> = {
  shot: Shot, edit: Edit, live: Live, duet: Duet, brief: Brief, unbox: Unbox, mod: Moderate,
  change: Change, cafe: Cafe, belt: Belt, pack: Pack, route: Route, rail: Rail, lights: Lights, cards: Cards,
  style: StyleMatch, clash: Clash, hide: Hide, recut: Recut, duel: Duel,
  // v0.8: the mini-game package (public/minigames/), loaded when the game starts.
  perfectShot: packageGame('perfectShot'), editBay: packageGame('editBay'), goingLive: packageGame('goingLive'),
  inSync: packageGame('inSync'), pitchPerfect: packageGame('pitchPerfect'), commentCheck: packageGame('commentCheck'),
  tableService: packageGame('tableService'), shelfMemory: packageGame('shelfMemory'), qualityControl: packageGame('qualityControl'),
  returnsRail: packageGame('returnsRail'), flyerRun: packageGame('flyerRun'), styleShowdown: packageGame('styleShowdown'),
  // v0.8: our own games in the package's style (public/minigames-ct/).
  quickChange: packageGame('quickChange'), mysteryBox: packageGame('mysteryBox'), tasteTest: packageGame('tasteTest'),
  gameClip: packageGame('gameClip'), flatLay: packageGame('flatLay'), gotcha: packageGame('gotcha'), lastRep: packageGame('lastRep'),
  // v0.8: jobs, weekly things and one-offs, built on public/minigames-ct/src/kit.js.
  strikeAPose: packageGame('strikeAPose'), artDirector: packageGame('artDirector'), stackUp: packageGame('stackUp'),
  liveWire: packageGame('liveWire'), towelToss: packageGame('towelToss'), pushYourLuck: packageGame('pushYourLuck'),
  highNote: packageGame('highNote'), popUpPanic: packageGame('popUpPanic'), onTheGrill: packageGame('onTheGrill'),
  exactChange: packageGame('exactChange'), outrun: packageGame('outrun'), damageControl: packageGame('damageControl'),
  soundAlike: packageGame('soundAlike'), sneakIn: packageGame('sneakIn'), hereKitty: packageGame('hereKitty'),
  doubleAct: packageGame('doubleAct'), freshCoat: packageGame('freshCoat'), copycat: packageGame('copycat'),
  merchDrop: packageGame('merchDrop'), storyboard: packageGame('storyboard'),
  // Dec 26: each niche's middle and high content (ADR-095).
  cutAlong: packageGame('cutAlong'), beadByBead: packageGame('beadByBead'), pieFight: packageGame('pieFight'), keepItSpinning: packageGame('keepItSpinning'),
  iceRun: packageGame('iceRun'), finalBoss: packageGame('finalBoss'), packItIn: packageGame('packItIn'), grandTour: packageGame('grandTour'),
  keepyUppy: packageGame('keepyUppy'), summit: packageGame('summit'),
};
