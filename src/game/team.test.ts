// Tests for the v0.5 Team pass (TM-01 to TM-04) and the Team system's
// integration with the day, moderation, contracts, wages and debt. Run: npm test

import { describe, expect, it } from 'vitest';
import { CONTRACTS, HIRING_FEE_WEEKS, MODERATOR_MISTAKE, ROLE_WAGE_MULT, STAFF_EFFECT, STAFF_WAGE } from '../config/economyConfig';
import { OFFER_RETURN_DAYS } from '../config/flauntConfig';
import { MODERATION_WIN_OVER } from '../config/gameConfig';
import { OFFERS } from '../data/creators';
import { MOD_BOT_NAMES } from '../data/team';
import { goToSleep, loseAsset, morningOf } from './commands';
import { assessPost } from './performance';
import { contractFee, contractSlots, getWeeklyCosts, offerPay, slotsLeft } from './selectors';
import { growStaff, hiringFee, moderatorMistakeChance, moderatorNight, staffWage } from './staff';
import { candidatesFor, hireStaff, openStaffTier, removeStaffState } from './team';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';
import type { StaffMember } from '../data/team';
import { DEFAULT_OPTIONS } from './commands';
import { findRosterPerson } from '../data/staffRoster';
import { deserialize, serialize } from './save';

function at(fans: number, haters = Math.round(fans / 4), change: (s: GameState) => GameState = (s) => s): GameState {
  const s = createInitialState('new');
  const player = { ...s.player, day: 11, fans, haters, money: 1_000 };
  return change({ ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], flaunt: { ...s.flaunt, feed: [] } });
}
const member = (role: StaffMember['role'], tier: StaffMember['tier'], skill: number): StaffMember => ({ id: `${role}-${tier}-${skill}`, name: 'X', role, tier, skill, startSkill: skill, potential: skill + 20, hiredDay: 1, note: '' });

describe('Team pass: who can be hired (E-14, TM-04)', () => {
  it('no Moderators at staff tier 1; the first ones (tier 2, from Rising) are bots', () => {
    const micro = at(2_000, 0);
    expect(openStaffTier(micro.player)).toBe(1);
    expect(candidatesFor(micro, 'Moderator')).toEqual([]);
    expect(candidatesFor(micro, 'Editor').length).toBeGreaterThan(0);
    const rising = candidatesFor(at(20_000, 0), 'Moderator');
    expect(rising.length).toBeGreaterThan(0);
    expect(rising.every((c) => c.tier === 2 && MOD_BOT_NAMES.includes(c.name))).toBe(true);
    // At Influencer the best candidate is tier 3 and a person, not a bot.
    const influencer = candidatesFor(at(200_000, 0), 'Moderator');
    expect(influencer[0].tier).toBe(3);
    expect(MOD_BOT_NAMES.includes(influencer[0].name)).toBe(false);
  });

  it('candidates change every week and stay the same within a week', () => {
    const d = (day: number) => candidatesFor(at(20_000, 0, (x) => ({ ...x, player: { ...x.player, day } })), 'Editor').map((c) => c.id);
    expect(d(8)).toEqual(d(14));
    expect(d(15)).not.toEqual(d(14));
  });

  it('hiring needs the fee in hand; the fee is two weeks of the starting wage', () => {
    const c = candidatesFor(at(20_000, 0), 'Manager')[0];
    expect(hiringFee(c)).toBe(Math.round(STAFF_WAGE[c.tier][0] * ROLE_WAGE_MULT.Manager * HIRING_FEE_WEEKS));
    const poor = at(20_000, 0, (x) => ({ ...x, player: { ...x.player, money: hiringFee(c) - 1 } }));
    const after = hireStaff(poor, c);
    expect(after.owned.team).toHaveLength(0);
    expect(after.player.money).toBe(poor.player.money);
  });
});

describe('Team pass: what staff do (E-13, TM-01, TM-04)', () => {
  it('a Moderator wins over a share of haters, like Comment Duty at a score of skill/100', () => {
    const s = at(100_000, 40_000, (x) => ({ ...x, owned: { ...x.owned, team: [member('Moderator', 3, 60)] } }));
    const night = moderatorNight(s)!;
    expect(night.converted).toBe(Math.round(40_000 * (MODERATION_WIN_OVER.base + MODERATION_WIN_OVER.perScore * 0.6)));
    expect(night.cooling).toBe(Math.round(STAFF_EFFECT.moderator.coolingMin + (STAFF_EFFECT.moderator.coolingMax - STAFF_EFFECT.moderator.coolingMin) * 0.6));
  });

  it('a botched night cools half, wins over no one and annoys a few fans; bots botch more, skill helps', () => {
    const bot = member('Moderator', 2, 40);
    const pro = member('Moderator', 4, 90);
    expect(moderatorMistakeChance(bot)).toBeCloseTo(MODERATOR_MISTAKE.chanceByTier[2] * 0.6);
    expect(moderatorMistakeChance(pro)).toBeLessThan(0.01);
    const s = at(100_000, 40_000, (x) => ({ ...x, owned: { ...x.owned, team: [bot] } }));
    const bad = moderatorNight(s, 0)!;
    const good = moderatorNight(s, 0.99)!;
    expect(bad.mistake).toBe(true);
    expect(bad.converted).toBe(0);
    expect(bad.misblocked).toBe(Math.round(100_000 * MODERATOR_MISTAKE.misblockedFanShare));
    expect(bad.cooling).toBeLessThan(good.cooling);
    expect(good.mistake).toBe(false);
  });

  it('a Moderator hired today starts tonight: the Night slot is free at once (ADR-083)', () => {
    let s = at(20_000, 0, (x) => ({ ...x, player: { ...x.player, money: 5_000 } }));
    s = hireStaff(s, candidatesFor(s, 'Moderator')[0]);
    expect(s.day.moderation).toBe('staff');
    expect(slotsLeft(s)).toBe(4);
    s = morningOf(s, s.player.day + 1);
    expect(s.day.moderation).toBe('staff');
    expect(slotsLeft(s)).toBe(4);
  });

  it('a Moderator hired after a skipped night covers it; one already moderated, or over, stays as it was', () => {
    const rich = at(20_000, 0, (x) => ({ ...x, player: { ...x.player, money: 5_000 } }));
    const hiredOn = (day: Partial<typeof rich.day>) => { const s = { ...rich, day: { ...rich.day, ...day } }; return hireStaff(s, candidatesFor(s, 'Moderator')[0]).day.moderation; };
    expect(hiredOn({ moderation: 'skipped' })).toBe('staff');
    expect(hiredOn({ moderation: 'scheduled', slotIndex: 3 })).toBe('staff');
    expect(hiredOn({ moderation: 'done', slotIndex: 4 })).toBe('done');
    expect(hiredOn({ moderation: 'skipped', slotIndex: 4 })).toBe('skipped');
  });

  it('an older save with a Moderator on the team is put right when it opens', () => {
    const s = at(20_000, 0, (x) => ({ ...x, owned: { ...x.owned, team: [member('Moderator', 2, 40)] } }));
    const old = { ...s, day: { ...s.day, moderation: 'scheduled' as const } };
    expect(deserialize(serialize(old))?.day.moderation).toBe('staff');
    expect(deserialize(serialize({ ...old, owned: { ...old.owned, team: [] } }))?.day.moderation).toBe('scheduled');
  });

  it('a night the Moderator works counts for the "nights moderated" goal', () => {
    let s = at(20_000, 0, (x) => ({ ...x, player: { ...x.player, money: 5_000 } }));
    s = hireStaff(s, candidatesFor(s, 'Moderator')[0]);
    const before = s.progress.stats.mods ?? 0;
    updateState(() => s);
    goToSleep();
    expect(getState().progress.stats.mods).toBe(before + 1);
  });

  it('an Editor lifts post quality by 0.25% per skill point, from the moment they are hired', () => {
    const s = at(20_000, 0);
    const ed = { ...s, owned: { ...s.owned, team: [member('Editor', 2, 40)] } };
    expect(assessPost(ed, 'photo', DEFAULT_OPTIONS, { kind: 'auto' }).factors.find((f) => f.id === 'editor')?.value).toBeCloseTo(1 + 40 * STAFF_EFFECT.editorQualityPerSkill);
  });

  it('a Manager adds a contract slot and raises contract and shout-out pay by 0.5% per skill point', () => {
    const s = at(300_000, 0);
    const m = { ...s, owned: { ...s.owned, team: [member('Manager', 3, 60)] } };
    expect(contractSlots(s)).toBe(CONTRACTS.slots);
    expect(contractSlots(m)).toBe(CONTRACTS.slots + CONTRACTS.managerExtraSlots);
    const contract = OFFERS.find((o) => o.contract)!;
    expect(contractFee(m, contract)).toBe(Math.round(contractFee(s, contract) * 1.3));
    const shout = OFFERS.find((o) => o.type === 'Paid shout-out')!;
    expect(offerPay(m, shout)).toBe(Math.round(offerPay(s, shout) * 1.3));
  });
});

describe('Team pass: wages, paydays, losing staff (E-14, TM-02)', () => {
  it('wages are weekly bills; skill grows +2 a payday to potential, and the wage with it', () => {
    const m = member('Editor', 2, 40);
    const s = at(20_000, 0, (x) => ({ ...x, owned: { ...x.owned, team: [m] } }));
    expect(getWeeklyCosts(s)).toBe(staffWage(m));
    const grown = growStaff([m])[0];
    expect(grown.skill).toBe(42);
    expect(staffWage(grown)).toBeGreaterThan(staffWage(m));
  });

  it('letting the Moderator go mid-day hands tonight back to the player; after the Night, the comments go unmoderated', () => {
    const mod = member('Moderator', 2, 40);
    const s = morningOf(at(20_000, 0, (x) => ({ ...x, owned: { ...x.owned, team: [mod] } })), 12);
    expect(s.day.moderation).toBe('staff');
    expect(removeStaffState(s, mod.id).day.moderation).toBe('scheduled');
    const nightUsed = { ...s, day: { ...s.day, slotIndex: 4 } };
    expect(removeStaffState(nightUsed, mod.id).day.moderation).toBe('skipped');
  });

  it('debt takes the latest hire, by name, and a covering Moderator hands the night back', () => {
    const mod = member('Moderator', 2, 40);
    let s = morningOf(at(20_000, 0, (x) => ({ ...x, owned: { ...x.owned, team: [member('Editor', 2, 40), mod] } })), 12);
    s = { ...s, player: { ...s.player, debt: { ...s.player.debt, assetTurn: 1 } } };
    // assetTurn 1 = 'team' in SD 8.4's order (equipment, team, pet, home).
    const after = loseAsset(s);
    expect(after.owned.team.map((m) => m.role)).toEqual(['Editor']);
    expect(after.day.moderation).toBe('scheduled');
    expect(after.toast).toContain('quit');
    expect(after.player.debt.assetTurn).toBe(2);
  });
});

describe('Team pass: brand offers come back (TM-03)', () => {
  it('a finished offer opens again a season later, with a feed post', () => {
    const id = OFFERS[0].id;
    let s = at(20_000, 0, (x) => ({ ...x, flaunt: { ...x.flaunt, offers: { [id]: { status: 'done' } } } }));
    s = morningOf(s, 12);
    expect(s.flaunt.offers[id]?.closedDay).toBe(12);
    s = morningOf(s, 12 + OFFER_RETURN_DAYS - 1);
    expect(s.flaunt.offers[id]).toBeDefined();
    s = morningOf(s, 12 + OFFER_RETURN_DAYS);
    expect(s.flaunt.offers[id]).toBeUndefined();
    expect(s.flaunt.feed.some((p) => p.kind === 'offer' && p.offerId === id)).toBe(true);
  });
});

describe('Team roster (v0.8): candidates are people from data/staffRoster.ts', () => {
  const ALL: StaffMember['role'][] = ['Manager', 'Editor', 'Moderator'];
  const week = (fans: number, day: number) => at(fans, 0, (x) => ({ ...x, player: { ...x.player, day } }));

  it('every non-bot candidate is a roster person of the right tier and role, nobody twice in a week', () => {
    for (const fans of [2_000, 20_000, 200_000, 2_000_000]) {
      for (const day of [1, 8, 15, 22, 29]) {
        const s = week(fans, day);
        const all = ALL.flatMap((r) => candidatesFor(s, r));
        expect(all.length).toBeGreaterThan(0);
        for (const c of all) {
          if (c.role === 'Moderator' && c.tier === 2) { expect(c.personId).toBeUndefined(); expect(MOD_BOT_NAMES).toContain(c.name); continue; }
          const p = findRosterPerson(c.personId);
          expect(p, `${c.id} at ${fans} fans`).toBeDefined();
          expect(p!.tier).toBe(c.tier);
          expect(p!.roles).toContain(c.role);
          expect(c.name).toBe(p!.name);
        }
        const people = all.map((c) => c.personId).filter(Boolean);
        expect(new Set(people).size).toBe(people.length);
      }
    }
  });

  it('a hired person keeps their face and is not offered again next week; the rest of this week stays put', () => {
    const s = week(200_000, 8);
    const [first, ...rest] = candidatesFor(s, 'Editor');
    const after = hireStaff({ ...s, player: { ...s.player, money: 1_000_000 } }, first);
    expect(after.owned.team[0].personId).toBe(first.personId);
    expect(candidatesFor(after, 'Editor').map((c) => c.personId)).toEqual(rest.map((c) => c.personId));
    const later = { ...after, player: { ...after.player, day: 15 } };
    expect(ALL.flatMap((r) => candidatesFor(later, r)).some((c) => c.personId === first.personId)).toBe(false);
  });

  it('save v17: older staff keep their names; a matching roster person gives them a face', () => {
    const old = at(200_000, 0, (x) => ({ ...x, owned: { ...x.owned, team: [
      { ...member('Editor', 1, 25), name: 'Ari' },
      { ...member('Manager', 3, 55), name: 'Ari' },
      { ...member('Moderator', 2, 40), name: MOD_BOT_NAMES[0] },
    ] } }));
    const back = deserialize(JSON.stringify({ v: 16, savedAt: '', state: old }))!;
    expect(back.owned.team.map((m) => m.name)).toEqual(['Ari', 'Ari', MOD_BOT_NAMES[0]]);
    expect(back.owned.team.map((m) => m.personId)).toEqual(['staff_ari', undefined, undefined]);
  });
});
