// v0.9 (ADR-104): the day-20 feedback: quests, ad contracts, lucky events, town finds, tier stars, and New Game with an old save.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { REACH_DUE } from '../config/contentConfig';
import { AD_CONTRACT, TOWN_FINDS } from '../config/economyConfig';
import { LUCKY } from '../config/eventsConfig';
import { FOLLOWER_TIERS } from '../config/gameConfig';
import { findAction } from '../data/actions';
import { AD_CONTRACTS } from '../data/adContracts';
import { REQUESTS } from '../data/goals';
import { HANGOUT_TALKS } from '../data/hangoutTalks';
import { PERSONALITIES } from '../data/personalities';
import { TIER_STARS } from '../data/tierStars';
import { TOWN_FINDS_LIST } from '../data/townFinds';
import { findClothing } from '../data/clothing';
import { DEFAULT_OPTIONS, applyEventChoice, startAction } from './commands';
import { chanceCheck } from './events';
import { replyToMessage, sendMessage } from './inbox';
import { dueFor } from './performance';
import { closeQuest, openQuest, requestStatus } from './quests';
import { SAVE_KEY, beginSaving, bringBackGame, deserialize, loadSave, serialize, setAsideGame } from './save';
import { adContractNow, adContractPay, getHeat } from './selectors';
import { weeklySpecials } from './specials';
import { createDay, createInitialState, getState, updateState } from './store';
import { findReady, pickUpFind, townFind } from './townFinds';
import type { GameState } from './types';

const at = (day: number, change: (s: GameState) => GameState = (s) => s): GameState => {
  const s = createInitialState('new');
  const player = { ...s.player, day, fans: 1_400, haters: 60, money: 500 };
  return change({ ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], booked: [], flags: [], tutorial: { ...s.tutorial, step: 'done' } });
};
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('quests from the inbox', () => {
  const r = REQUESTS[0];
  const asked = () => sendMessage(at(12, (s) => ({ ...s, progress: { ...s.progress, request: { id: r.id, until: 16, pay: 45 } } })), 'june', 'request', [r.text], r.id);
  const message = (s: GameState) => s.social.inbox!.find((m) => m.kind === 'request')!;

  it('says asked, then accepted, then done', () => {
    let s = asked();
    expect(requestStatus(s, message(s))).toBe('asked');
    expect(openQuest(s)?.accepted).toBe(false);
    updateState(() => s);
    replyToMessage(message(s).id, 'onIt');
    s = getState();
    expect(requestStatus(s, message(s))).toBe('accepted');
    expect(openQuest(s)?.accepted).toBe(true);
    s = closeQuest(s, r.id, 'done');
    expect(requestStatus(s, message(s))).toBe('done');
  });
});

describe('ad contracts', () => {
  const signed = (id: 'steady' | 'reach' | 'loud') => at(12, (s) => ({ ...s, progress: { ...s.progress, adContract: { id, until: 12 + AD_CONTRACT.days } } }));

  it('pay for every post while they run, and stop after', () => {
    const s = signed('steady');
    expect(adContractNow(s)?.id).toBe('steady');
    expect(adContractPay(s, 'steady')).toBeGreaterThan(0);
    updateState(() => s);
    startAction('photo', 'auto');
    const flow = getState().flow;
    expect(JSON.stringify(flow)).toContain('adPay');
    expect(adContractNow({ ...s, player: { ...s.player, day: 13 + AD_CONTRACT.days } })).toBeUndefined();
  });

  // Through the real button's command: the first version showed the contract but nothing happened on Sign.
  it('can be signed in any free slot, whoever the sponsor is, and then pay', () => {
    for (const deal of AD_CONTRACTS) for (const slotIndex of [0, 1, 2]) {
      updateState(() => at(12, (s) => weeklySpecials({ ...s, day: { ...s.day, slotIndex }, player: { ...s.player, fans: 1_450 } })));
      expect(getState().specials).toContain('ad-contract');
      startAction('ad-contract', 'auto', { ...DEFAULT_OPTIONS, adContract: deal.id });
      const s = getState();
      expect(s.flow.phase, `${deal.id}, slot ${slotIndex}`).toBe('result');
      expect(JSON.stringify(s.flow)).toContain(deal.brand);
      expect(adContractNow(s)).toEqual({ id: deal.id, until: 12 + AD_CONTRACT.days });
      expect(s.day.slotIndex).toBe(slotIndex + 1);
      expect(s.day.carry).toBeUndefined();
      expect(s.specials).not.toContain('ad-contract');
      expect(weeklySpecials(s).specials).not.toContain('ad-contract');
    }
  });
  it('every special the game opens can be started', () => {
    for (const id of ['duel', 'popup-stall', 'merch-drop', 'expansion', 'rebrand-reveal', 'ad-contract', 'find-pet']) expect(findAction(id)?.kind, id).toBe('special');
  });

  it('the one that pays by reach pays less for an ordinary post and more for a Viral one', () => {
    const s = signed('reach');
    expect(adContractPay(s, 'reach', 1, 'ordinary')).toBeLessThan(adContractPay(s, 'steady'));
    expect(adContractPay(s, 'reach', 1, 'viral')).toBeGreaterThan(adContractPay(s, 'steady'));
  });
});

describe('lucky events', () => {
  it('each comes once for sure in the first weeks', () => {
    let s = chanceCheck(at(12), undefined, () => 0.99);
    const first = s.eventQueue.length;
    expect(first).toBe(1);
    s = chanceCheck({ ...at(14), memory: { ...s.memory, seen: { 'quick-money': 12, 'big-stream': 12 } } }, undefined, () => 0.99);
    expect(s.eventQueue).toHaveLength(0);
  });

  it('$500 costs haters; the whole stream costs two slots and brings more than the hour', () => {
    const play = (id: string, i: number, s = at(12)) => applyEventChoice({ ...s, flow: { phase: 'event', eventId: id, chosen: null } }, i, () => 0.5);
    const paid = play('quick-money', 0);
    expect(paid.player.money).toBe(500 + LUCKY.money);
    expect(paid.player.haters).toBeGreaterThan(60);
    const whole = play('big-stream', 0), hour = play('big-stream', 1);
    expect(whole.day.slotIndex).toBe(2);
    expect(hour.day.slotIndex).toBe(1);
    expect(whole.player.fans).toBeGreaterThan(hour.player.fans);
  });
});

describe('something in town', () => {
  const dayWith = (gives?: string) => { for (let d = TOWN_FINDS.fromDay; d < 400; d++) { const f = townFind(at(d)); if (f && (!gives || f.gives === gives)) return d; } throw new Error('none'); };

  it('comes on most days, never on the first ones, and is given once', () => {
    const days = Array.from({ length: 200 }, (_, i) => i + 1);
    const n = days.filter((d) => townFind(at(d))).length;
    expect(n).toBeGreaterThan(110); expect(n).toBeLessThan(170);
    expect(days.filter((d) => d < TOWN_FINDS.fromDay && townFind(at(d)))).toEqual([]);
    const s = at(dayWith('cash')), find = townFind(s)!;
    updateState(() => s);
    pickUpFind(find.at === 'van' ? 'clothing' : 'van');
    expect(getState().player.money).toBe(500);
    pickUpFind(find.at);
    expect(getState().player.money).toBe(500 + TOWN_FINDS.cash.Micro);
    pickUpFind(find.at);
    expect(getState().player.money).toBe(500 + TOWN_FINDS.cash.Micro);
  });

  it('every kind gives something; the van waits for the Night', () => {
    for (const gives of new Set(TOWN_FINDS_LIST.map((f) => f.gives))) {
      const s = at(dayWith(gives), (x) => ({ ...x, player: { ...x.player, trouble: { ...x.player.trouble, Outrage: 20 } }, day: { ...x.day, slotIndex: gives === 'box' ? 3 : 0 } })), find = townFind(s)!;
      updateState(() => s);
      pickUpFind(find.at);
      const now = getState();
      expect(townFind(now), gives).toBeUndefined();
      expect([now.player.money > s.player.money, now.player.fans > s.player.fans, now.van.tokens > s.van.tokens, (now.van.boxes.trunk ?? 0) > (s.van.boxes.trunk ?? 0), getHeat(now.player) < getHeat(s.player)].filter(Boolean), gives).toHaveLength(1);
    }
    expect(findReady(at(12), TOWN_FINDS_LIST.find((f) => f.at === 'van')!)).toBe(false);
  });
});

describe('the most famous person of each tier', () => {
  it('stands inside the tier and wears real clothes', () => {
    FOLLOWER_TIERS.forEach((t, i) => {
      const star = TIER_STARS[t.name], next = FOLLOWER_TIERS[i + 1];
      expect(star.followers, t.name).toBeGreaterThanOrEqual(t.minFollowers);
      if (next) expect(star.followers, t.name).toBeLessThan(next.minFollowers);
      for (const id of star.wear) expect(findClothing(id), id).toBeTruthy();
    });
  });
});

describe('hangout talks', () => {
  it('everyone finds something to love and something to avoid in some talk; three choices each', () => {
    for (const t of HANGOUT_TALKS) expect(new Set(t.choices.map(([r]) => r)).size, t.id).toBe(3);
    for (const p of Object.values(PERSONALITIES)) expect(HANGOUT_TALKS.some((t) => { const r = t.choices.map(([x]) => x); return r.includes(p.loves) && r.includes(p.hates); }), p.line).toBe(true);
  });
});

describe('going viral', () => {
  it('gets likelier with every ordinary post in a row, up to a limit, and starts again after a hit', () => {
    const post = (reach: string) => ({ author: 'player', engagementSample: 1, reach });
    const feed = (list: string[]) => ({ ...at(12), flaunt: { ...at(12).flaunt, feed: list.map(post) } }) as unknown as GameState;
    expect(dueFor(feed([]))).toBe(1);
    expect(dueFor(feed(['ordinary', 'ordinary', 'viral', 'ordinary']))).toBeCloseTo(1 + 2 * REACH_DUE.perPost);
    expect(dueFor(feed(Array(40).fill('ordinary')))).toBe(REACH_DUE.most);
  });
});

describe('New Game with an old save', () => {
  const disk = new Map<string, string>();
  beforeEach(() => {
    disk.clear();
    vi.stubGlobal('localStorage', { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, v: string) => void disk.set(k, v), removeItem: (k: string) => void disk.delete(k) });
  });
  const oldGame = () => at(20, (s) => ({ ...s, player: { ...s.player, money: 7_777 } }));

  it('the old game leaves the screen at once, and comes back if New Game is given up', () => {
    updateState(oldGame); beginSaving();
    expect(loadSave()?.player.money).toBe(7_777);
    setAsideGame();
    expect(getState().player.day).toBe(1);
    expect(getState().flow.phase).toBe('idle'); // nothing of Day 1 opens over the creator
    expect(getState().eventQueue).toEqual([]);
    expect(loadSave()?.player.money).toBe(7_777); // still kept until Start Day 1
    bringBackGame();
    expect(getState().player.money).toBe(7_777);
  });

  it('once started, the new game is what is saved', () => {
    updateState(oldGame); beginSaving();
    setAsideGame(); beginSaving();
    expect(disk.get(SAVE_KEY)).not.toContain('7777');
    expect(loadSave()?.player.day).toBe(1);
  });

  it('keeps the contract, the quest and the town find', () => {
    const s = at(12, (x) => ({ ...x, progress: { ...x.progress, adContract: { id: 'loud', until: 15 }, requestAccepted: 'a', townFind: 12 } }));
    expect(deserialize(serialize(s))?.progress).toMatchObject({ adContract: { id: 'loud', until: 15 }, requestAccepted: 'a', townFind: 12 });
  });
});
