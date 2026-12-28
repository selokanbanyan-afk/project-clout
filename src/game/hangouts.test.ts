// M11 S4 (v0.7): hangouts, invites, the Best Friend's story, romance (kissing is the limit).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ROMANCE } from '../config/socialConfig';
import { findSpot } from '../data/hangouts';
import { askHangout, continueAfterResult } from './commands';
import { answerSpark, askOfficial, bookInvite, breakUp, canDate, canSpark, chooseDateEnding, reactToMoment, hangoutOutcome, morningSocial, nightSocial, officialOdds, romanceOf, spotState } from './hangouts';
import { addBond, bestFriendPerson, bondScore, setFollow } from './social';
import { createInitialState, getState, updateState } from './store';
import type { GameState } from './types';

const base = (): GameState => {
  const s = createInitialState('new');
  return { ...s, player: { ...s.player, money: 500, fans: 900, haters: 100 }, social: { ...s.social, known: ['june', 'lena', 'sasha'], bonds: { ...s.social.bonds, june: { score: 35, history: [] }, lena: { score: 35, history: [] } } } };
};
const set = (s: GameState) => updateState(() => s);
afterEach(() => vi.restoreAllMocks());

describe('M11 S4 · hangouts', () => {
  it('a hangout spends its slot and money, raises the bond and cools Burnout; once a day per person', () => {
    const s = base();
    set({ ...s, player: { ...s.player, trouble: { ...s.player.trouble, Burnout: 10 } } });
    const bf = bestFriendPerson(getState()).id;
    const before = bondScore(getState(), bf);
    askHangout(bf, 'coffee', false);
    const after = getState();
    expect(after.flow.phase).toBe('result');
    expect(after.day.slotIndex).toBe(1);
    expect(bondScore(after, bf)).toBe(before + findSpot('coffee')!.bond);
    expect(after.player.trouble.Burnout).toBe(10 + findSpot('coffee')!.burnout);
    expect(after.flow.phase === 'result' && after.flow.result.change.money).toBe(-findSpot('coffee')!.cost);
    continueAfterResult();
    expect(spotState(getState(), bf, findSpot('park')!, false)).toEqual({ ok: false, why: 'Seen them today' });
  });

  it('a no spends no slot and arrives in the Inbox; in Danger Heat only the Best Friend says yes', () => {
    const s = base();
    set({ ...s, player: { ...s.player, trouble: { Outrage: 80, Legal: 0, Obsession: 0, Burnout: 0 } } });
    askHangout('june', 'park', false);
    expect(getState().day.slotIndex).toBe(0);
    expect(getState().social.inbox?.[0]).toMatchObject({ from: 'june', kind: 'hangoutNo' });
    askHangout(bestFriendPerson(getState()).id, 'park', false);
    expect(getState().flow.phase).toBe('result');
  });

  it('an accepted invite is booked; missing it costs bond and they write', () => {
    let s = bookInvite(base(), 'june', 1, 'coffee');
    s = nightSocial(s);
    expect(bondScore(s, 'june')).toBe(32);
    expect(s.social.inbox?.[0]).toMatchObject({ from: 'june', kind: 'missed' });
    expect(s.social.booked).toEqual([]);
  });
});

describe('M11 S4 · the Best Friend', () => {
  it('the story starts on day 4; their bond never falls below Friend', () => {
    let s = base();
    const bf = bestFriendPerson(s).id;
    s = morningSocial({ ...s, player: { ...s.player, day: 4 } });
    expect(s.social.inbox?.some((m) => m.from === bf && m.kind === 'bffStory')).toBe(true);
    expect(s.social.bff?.beat).toBe(1);
    set(s);
    updateState((x) => ({ ...x, social: { ...x.social, bonds: { ...x.social.bonds, [bf]: { score: 16, history: [] } } } }));
    expect(bondScore(addBond(getState(), bf, -30), bf)).toBe(15);
  });
});

describe('M11 S4 · romance', () => {
  it('who can spark: a Close friend who is open; not someone not interested; the rival only after the feud; the Best Friend at +70', () => {
    const s = base();
    expect(canSpark(s, 'june')).toBe(true);
    expect(canSpark(s, 'lena')).toBe(false);
    const rival = { ...s, social: { ...s.social, bonds: { ...s.social.bonds, sasha: { score: 40, history: [] } } } };
    expect(canSpark(rival, 'sasha')).toBe(false);
    expect(canSpark({ ...rival, flags: ['ally:sasha'] }, 'sasha')).toBe(true);
    const bf = bestFriendPerson(s).id;
    expect(canSpark(s, bf)).toBe(false);
    expect(canSpark({ ...s, social: { ...s.social, bonds: { ...s.social.bonds, [bf]: { score: 70, history: [] } } } }, bf)).toBe(true);
  });

  it('spark → dates → official → a date ends with a kiss; one partner at a time; a break-up costs bond', () => {
    let s = answerSpark(base(), 'june', 'date');
    expect(canDate(s, 'june')).toBe(true);
    expect(officialOdds(s, 'june').allowed).toBe(false);
    for (let i = 0; i < ROMANCE.need.anyone.dates; i++) s = hangoutOutcome(s, findSpot('arcade')!, { tone: 'neutral', pose: 'Stand', location: 'home', music: false, withPerson: 'june', date: true }).state;
    expect(romanceOf(s).dates.june).toBe(2);
    set(s);
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    askOfficial('june');
    expect(romanceOf(getState()).partner).toBe('june');
    expect(getState().social.inbox?.[0]).toMatchObject({ kind: 'officialYes' });
    // Another person can't be dated now.
    expect(canDate(answerSpark(getState(), 'lena', 'date'), 'lena')).toBe(false);
    // A date with the partner ends with a choice; a kiss adds bond.
    vi.restoreAllMocks();
    updateState((x) => ({ ...x, player: { ...x.player, day: 2 }, day: { ...x.day, slotIndex: 0 } }));
    askHangout('june', 'arcade', true);
    expect(getState().flow.phase === 'result' && getState().flow.phase === 'result' ? (getState().flow as { result: { hangout?: { endings?: boolean } } }).result.hangout?.endings : false).toBe(true);
    reactToMoment(0); // the talk comes before the ending (ADR-105)
    const beforeKiss = bondScore(getState(), 'june');
    chooseDateEnding('kiss');
    expect(bondScore(getState(), 'june')).toBe(beforeKiss + ROMANCE.endings.kiss);
    continueAfterResult();
    const bond = bondScore(getState(), 'june');
    breakUp();
    expect(romanceOf(getState()).partner).toBeUndefined();
    expect(bondScore(getState(), 'june')).toBe(bond + ROMANCE.breakupBond);
  });

  it('a partner whose bond falls below Friend ends it', () => {
    let s = answerSpark(base(), 'june', 'date');
    s = { ...s, social: { ...s.social, romance: { ...romanceOf(s), partner: 'june' }, bonds: { ...s.social.bonds, june: { score: 10, history: [] } } } };
    s = nightSocial(setFollow(s, 'me', 'june', true));
    expect(romanceOf(s).partner).toBeUndefined();
    expect(s.social.inbox?.[0]).toMatchObject({ from: 'june', kind: 'theyEnded' });
  });
});
