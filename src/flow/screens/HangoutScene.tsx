// ─────────────────────────────────────────────────────────────
// HANGOUT SCENE (M11 S4; the spot's own scene since M12-2): the result
// of a hangout or a date: the player and the other person at the spot,
// drawn by the scene engine with its people about. A date with the
// partner ends with a choice, after the talk: Kiss, Hug or Say goodbye. Kissing is
// the most the game shows: both characters' kiss face, close together,
// a heart, and a fade. (Two-person hug and kiss poses are on the
// missing-assets list.)
// v0.9 (ADR-080): halfway through, they do or say something and the
// player picks one of three reactions (data/hangoutMoments.ts).
// Playtest fix (Dec 21): they stood almost on top of each other (26 px
// from the spot each, a character is ~40 wide). The spacing and a few
// small beats (wave, wave back, settle; lean in; kiss face) now come
// from data/hangoutStaging.ts: the other person walks in from their side,
// and the two glance at each other while they talk. It plays in
// full on every motion setting (ADR-082).
// ─────────────────────────────────────────────────────────────

import { useMemo } from 'react';
import { useGameState } from '../../app/useGameState';
import { PersonPic } from '../../character/PersonPic';
import { Stat } from '../../components/Bits';
import { DAY_SLOTS } from '../../config/gameConfig';
import { BOND_LEVELS } from '../../config/socialConfig';
import { spoken } from '../../game/personality';
import { LANDING_STAGE, LOW_LOVE_STAGE, REACTIONS, replyTo, findMoment, landing } from '../../data/hangoutMoments';
import { findCreator } from '../../data/creators';
import { findSpot } from '../../data/hangouts';
import { HANGOUT_STAGING, SPOT_HOLD, type HangoutMoment, type StageBeat } from '../../data/hangoutStaging';
import { chooseDateEnding, reactToMoment } from '../../game/hangouts';
import { bondLevel } from '../../game/social';
import type { ActionResult } from '../../game/types';
import { DuoScene } from './DuoScene';
import './HangoutScene.css';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

type Scene = NonNullable<ActionResult['hangout']>;

export function HangoutScene({ scene }: { scene: Scene }) {
  const state = useGameState();
  const spot = findSpot(scene.spot);
  const moment = (scene.ending ?? (scene.date ? 'date' : 'hangout')) as HangoutMoment;
  const stage = HANGOUT_STAGING[moment] ?? HANGOUT_STAGING.hangout;
  // A plain hangout ends on the spot's own pose for them (a coffee at the café, dancing on a night out).
  const event = findMoment(scene.moment);
  const picked = event && scene.pick !== undefined ? event.choices[scene.pick] : undefined;
  const beats: StageBeat[] = useMemo(() => {
    // v0.9: the moment. They say their line after the hellos; once the player reacts, both do.
    // A date's ending comes after the talk, and then plays its own beats.
    if (scene.ending) return stage.beats;
    if (event && picked) {
      const how = landing(event, picked.react, scene.with);
      return [
        { at: 0, me: ['stand', 'happy'], them: event.them, look: true },
        { at: 0.2, me: REACTIONS[picked.react].me },
        { at: 0.9, them: how === 'love' && event.low ? LOW_LOVE_STAGE : LANDING_STAGE[how] },
      ];
    }
    if (event) return [...stage.beats, { at: stage.beats[stage.beats.length - 1].at, them: event.them, me: ['weight_shift', event.low ? 'calm' : 'happy'], look: true }];
    const hold = moment === 'hangout' ? SPOT_HOLD[scene.spot] : undefined;
    return hold ? [...stage.beats, { at: stage.beats[stage.beats.length - 1].at, them: hold }] : stage.beats;
  }, [stage, moment, scene.spot, scene.with, scene.ending, event, picked]);
  const who = findCreator(scene.with)?.handle ?? scene.with;
  const slot = scene.slot ?? Math.max(0, state.day.slotIndex - 1);
  const late = slot >= DAY_SLOTS.indexOf('Evening');
  return (
    <div className="hbox">
      <div className={`hscene hscene--${moment}`}>
        {/* The slot the hangout happened in (v0.8): by the time the result shows, the day has moved on. */}
        <DuoScene who={scene.with} scene={spot?.scene ?? 'park'} slot={slot} night={spot?.night} beats={beats} apart={stage.apart} walkIn={stage.walkIn} label={`${spot?.name ?? tx('Hangout', 'Nongkrong')}: ${tx('you and', 'kamu dan')} ${who}`}>
          {scene.ending === 'kiss' && <span className="hscene__heart" aria-hidden="true">♥</span>}
        </DuoScene>
      </div>
      {event && (
        <div className="hmoment" aria-live="polite">
          <p key={scene.pick ?? 'say'} className="hmoment__line"><PersonPic id={scene.with} /><q>{spoken(scene.with, picked ? replyTo(event, picked, scene.with) : event.say)}</q></p>
          {!picked && (
            <div className="hmoment__picks" role="group" aria-label={tx('How you react', 'Reaksimu')}>
              {event.choices.map((choice, i) => (
                <button key={choice.react} type="button" className="hmoment__pick" onClick={() => reactToMoment(i)}>
                  {/* Only the answer: naming the reaction would give away how it lands (ADR-105). */}
                  <strong>{choice.label}</strong>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
      {scene.endings && !scene.ending && (!event || picked) && (
        <div className="hscene__endings" role="group" aria-label={tx('How the date ends', 'Akhir kencan')}>
          <button type="button" className="btn" onClick={() => chooseDateEnding('kiss')}>{tx('Kiss', 'Cium')}</button>
          <button type="button" className="btn" onClick={() => chooseDateEnding('hug')}>{tx('Hug', 'Peluk')}</button>
          <button type="button" className="btn" onClick={() => chooseDateEnding('goodnight')}>{late ? tx('Say goodnight', 'Ucapkan selamat malam') : tx('Say goodbye', 'Pamit')}</button>
        </div>
      )}
    </div>
  );
}

/** What the hangout did for the two of you: the points, the level and how far to the next one. */
export function HangoutBond({ scene }: { scene: { bondFrom?: number; bondTo?: number } }) {
  if (scene.bondFrom === undefined || scene.bondTo === undefined) return null;
  const { bondFrom: from, bondTo: to } = scene;
  const change = Math.round((to - from) * 10) / 10;
  const at = BOND_LEVELS.findIndex((l) => to >= l.min);
  const min = BOND_LEVELS[at].min, next = at > 0 ? BOND_LEVELS[at - 1] : undefined;
  const share = (n: number) => Math.max(0, Math.min(100, ((n - min) / ((next?.min ?? 100) - min)) * 100));
  const up = bondLevel(from) !== bondLevel(to) && to > from;
  return (
    <div className={`hbond ${up ? 'is-up' : ''}`} title={next ? `${term(next.name)}: ${next.min}` : tx('As close as it gets', 'Sudah sedekat mungkin')}>
      <Stat icon="bond" value={change > 0 ? `+${change}` : change < 0 ? `−${-change}` : '0'} label={tx('Bond', 'Kedekatan')} tone={change < 0 ? 'bad' : change > 0 ? 'good' : 'muted'} size="big" />
      <span className="hbond__meter" role="meter" aria-label={tx('Bond', 'Kedekatan')} aria-valuemin={-100} aria-valuemax={100} aria-valuenow={Math.round(to)}><i style={{ width: `${share(to)}%` }} /></span>
      <strong>{term(BOND_LEVELS[at].name)}{up && '!'}</strong>
    </div>
  );
}

/** The result card's title for a hangout. */
export function hangoutTitle(scene: Scene): string {
  const who = findCreator(scene.with)?.handle ?? scene.with;
  return `${scene.date ? tx('Date', 'Kencan') : findSpot(scene.spot)?.name ?? tx('Hangout', 'Nongkrong')} ${tx('with', 'bersama')} ${who}`;
}
