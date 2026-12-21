// Tests for the M9 UI import (v0.6): the parts of the new interface that
// compute something. The look itself is checked in the browser (Playwright).
// Run: npm test

import { afterEach, describe, expect, it, vi } from 'vitest';
import { JOBS } from '../data/actions';
import { SAVE_KEY, serialize } from './save';
import { startAction, continueAfterResult } from './commands';
import { createDay, createInitialState, getState, updateState } from './store';
import type { GameState } from './types';
import { formatCompact } from '../utils/format';
import { cashLedger, dueTonight, livingCostsToday } from '../shell/cashLedger';
import { isBigChange } from '../shell/useChangeFeedback';
import { DEFAULT_MOTION, applyTheme, cancelPreview, getUiSettings, previewTheme, resetUiSettingsForTests, setMotion, UI_SETTINGS_KEY } from '../app/uiSettings';

function setDay(day = 11, money = 200) {
  updateState(() => {
    const s = createInitialState('new');
    const player = { ...s.player, day, money };
    return { ...s, player, day: createDay(player), flow: { phase: 'idle' }, eventQueue: [], flaunt: { ...s.flaunt, feed: [] } } as GameState;
  });
}

afterEach(() => vi.restoreAllMocks());

describe('R4 · large numbers shortened from 100,000', () => {
  it('keeps exact numbers below 100,000 and shortens above', () => {
    expect(formatCompact(1_420)).toBe('1,420');
    expect(formatCompact(99_999)).toBe('99,999');
    expect(formatCompact(124_500)).toBe('124.5K');
    expect(formatCompact(100_000)).toBe('100K');
    expect(formatCompact(3_200_000)).toBe('3.2M');
    expect(formatCompact(-150_000)).toBe('−150K');
  });
});

describe('R2 · big change', () => {
  it('is a tier change or a gain of 100% or more', () => {
    expect(isBigChange(100, 199, false)).toBe(false);
    expect(isBigChange(100, 200, false)).toBe(true);
    expect(isBigChange(900, 950, true)).toBe(true);
    expect(isBigChange(100, 10, false)).toBe(false);
    expect(isBigChange(0, 50, false)).toBe(false);
  });
});

describe('R3 · cash ledger', () => {
  it('records what each action earned and adds up to the money now', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.97);
    setDay(11, 200);
    const job = JOBS[0];
    startAction(job.id, 'auto');
    if (getState().flow.phase === 'result') continueAfterResult();
    const s = getState();
    const entry = s.day.log[0];
    expect(entry.money).toBeGreaterThan(0);
    const rows = cashLedger(s);
    expect(rows[0]).toMatchObject({ label: 'Start of day', amount: 200 });
    expect(rows.at(-1)).toMatchObject({ label: 'Now', amount: s.player.money });
    const changes = rows.filter((r) => r.kind === 'change').reduce((a, r) => a + r.amount, 0);
    expect(200 + changes).toBe(s.player.money);
    expect(livingCostsToday(s).paid).toBe(s.day.livingCosts);
    expect(dueTonight(s).total).toBeGreaterThan(0);
  });

  it('old log entries without money still add up (shown as "other")', () => {
    setDay(11, 200);
    updateState((s) => ({ ...s, player: { ...s.player, money: 260 }, day: { ...s.day, log: [{ actionId: JOBS[0].id, mode: 'auto', slots: ['Morning'] }] } }));
    const rows = cashLedger(getState());
    expect(rows.find((r) => r.label.startsWith('Goals'))?.amount).toBe(60);
  });
});

describe('S3 · S6 · theme and motion live outside the save', () => {
  it('every new player starts on Full motion, whatever the device (lead, Dec 18)', () => {
    resetUiSettingsForTests();
    expect(DEFAULT_MOTION).toBe('full');
    expect(getUiSettings()).toMatchObject({ motion: 'full', motionChoice: null });
  });

  it('previews, cancels and applies a theme without touching the game state', () => {
    resetUiSettingsForTests();
    setDay(11, 200);
    const before = serialize(getState());
    previewTheme('night-terminal');
    expect(getUiSettings()).toMatchObject({ theme: 'nostalgic', preview: 'night-terminal' });
    cancelPreview();
    expect(getUiSettings().preview).toBeNull();
    previewTheme('sugar-gloss');
    applyTheme();
    setMotion('off');
    expect(getUiSettings()).toMatchObject({ theme: 'sugar-gloss', preview: null, motion: 'off', motionChoice: 'off' });
    // The save is the same, and the settings key is not the save key.
    expect(JSON.parse(serialize(getState())).state).toEqual(JSON.parse(before).state);
    expect(UI_SETTINGS_KEY).not.toBe(SAVE_KEY);
  });
});
