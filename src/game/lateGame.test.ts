// ADR-082: jobs never cost money, royalties help but never carry you, and cutscenes play on every motion setting.
import { describe, expect, it } from 'vitest';
import { AUTO_SHARE, STAR_SHARES } from '../config/contentConfig';
import { DAY_SLOTS, FOLLOWER_TIERS } from '../config/gameConfig';
import { JOBS } from '../data/actions';
import { JOB_GRADES, jobPlace, jobTitle } from '../data/jobGrades';
import { DEFAULT_LOOK } from '../data/character';
import { jobPay, livingCostPerSlot, royalties } from './selectors';
import { goToSleep, resetGame } from './commands';
import { castText } from './social';
import { createInitialState, getState, updateState } from './store';
import { tomorrowHooks } from './tomorrow';

const at = (followers: number) => { const s = createInitialState('new'); return { ...s, player: { ...s.player, trait: 'none', fans: followers, haters: 0 } }; };
const sizes = FOLLOWER_TIERS.flatMap((t, i) => { const next = FOLLOWER_TIERS[i + 1]?.minFollowers ?? 60_000_000; return [t.minFollowers, Math.floor((t.minFollowers + next) / 2), next - 1]; });

describe('late game money (ADR-082)', () => {
  it('no job loses money at any size, even on Auto or with no stars', () => {
    const worst = Math.min(AUTO_SHARE, ...Object.values(STAR_SHARES));
    for (const n of sizes) for (const job of JOBS) {
      const s = at(n);
      expect(jobPay(s, job) * worst - livingCostPerSlot(s) * job.slots, `${job.id} at ${n}`).toBeGreaterThan(0);
    }
  });

  it('royalties start at 5K, grow, and never pay the whole living cost', () => {
    expect(royalties(at(4_999))).toBe(0);
    let last = 0;
    for (const n of [5_000, ...sizes.filter((x) => x > 5_000)]) {
      const s = at(n), r = royalties(s);
      expect(r).toBeGreaterThan(0);
      expect(r).toBeLessThan(DAY_SLOTS.length * livingCostPerSlot(s) * 0.61);
      expect(r).toBeGreaterThanOrEqual(last);
      last = r;
    }
  });

  it('a night pays them once, and the tally adds up', () => {
    resetGame('new');
    updateState((s) => ({ ...s, eventQueue: [], player: { ...s.player, money: 5_000, fans: 150_000, day: 40 }, day: { ...s.day, start: { ...s.day.start, money: 5_000 }, moderation: 'skipped' } }));
    const due = royalties(getState());
    goToSleep();
    expect(getState().day.royalties).toBe(due);
  });

  it('jobs change name and place with the tier; the first ones stay', () => {
    const pictures = Object.keys(import.meta.glob('/public/places/*.webp')).map((p) => p.split('/').pop()!.replace('.webp', ''));
    expect(jobTitle('waiting-tables', 'Nobody')).toBe('Waiting tables');
    expect(jobTitle('waiting-tables', 'Influencer')).toBe('Guest waiter night');
    for (const id of Object.keys(JOB_GRADES)) {
      expect(JOBS.some((j) => j.id === id), id).toBe(true);
      for (const tier of ['Rising', 'Celebrity'] as const) expect(pictures, id).toContain(jobPlace(id, tier));
    }
  });
});

describe('names and cutscenes (ADR-082)', () => {
  it('a new game calls the player by their own body', () => {
    for (const [body, name] of [['masculine', 'Yacht Guy'], ['feminine', 'Yacht Girl'], ['neutral', 'Yacht Kid']] as const) {
      resetGame('new', { look: { ...DEFAULT_LOOK, body } });
      expect(castText(getState(), '{yacht}')).toBe(name);
    }
  });

  it('the Tomorrow strip never shows a raw token', () => {
    resetGame('new');
    updateState((s) => ({ ...s, booked: [{ id: 'receipt-for-sale', day: 1 }] as never }));
    for (const h of tomorrowHooks(getState())) expect(`${h.title}${h.sub}`).not.toContain('{');
  });

  it('cutscenes do not read the motion setting', () => {
    const src = import.meta.glob(['/src/story/ColdOpen.tsx', '/src/story/MomentPlayer.tsx', '/src/flow/screens/EventScene.tsx', '/src/flow/screens/HangoutScene.tsx'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    expect(Object.keys(src)).toHaveLength(4);
    for (const [file, text] of Object.entries(src)) expect(text, file).not.toMatch(/useUiSettings|prefers-reduced-motion|dataset\.motion/);
  });

  it('no stylesheet stops every animation on a device that asks for less motion', () => {
    const css = import.meta.glob('/src/**/*.css', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
    for (const [file, text] of Object.entries(css)) expect(text, file).not.toMatch(/[{}]\s*\*\s*\{[^}]*animation\s*:\s*none/);
  });
});
