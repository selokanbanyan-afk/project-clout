// The mini-game components by id (Milestone 6). Register a new game here: one component, one line.
import type { ComponentType } from 'react';
import type { GameId } from '../../data/minigames';
import { Brief, Duet, Edit, Live, Moderate, Shot, Unbox } from './content';
import { Belt, Cafe, Cards, Change, Lights, Pack, Rail, Route } from './jobs';
import type { GameProps } from './kit';
import { Clash, Duel, Hide, Recut, StyleMatch } from './special';

export const GAME_COMPONENTS: Record<GameId, ComponentType<GameProps>> = {
  shot: Shot, edit: Edit, live: Live, duet: Duet, brief: Brief, unbox: Unbox, mod: Moderate,
  change: Change, cafe: Cafe, belt: Belt, pack: Pack, route: Route, rail: Rail, lights: Lights, cards: Cards,
  style: StyleMatch, clash: Clash, hide: Hide, recut: Recut, duel: Duel,
};
