// ─────────────────────────────────────────────────────────────
// LOADING PROGRESS (v0.9, ADR-081): pure rules for the loaders' bar
// and steps (tested in loadProgress.test.ts). No DOM, no React.
// ─────────────────────────────────────────────────────────────

import { LOADING, LOAD_STEPS, type LoadStepId } from '../config/loadingConfig';

/** One step as the loader sees it: started when its work began (ms), done, and how far it says it is (0 to 1), if it can tell. */
export type StepStatus = { id: LoadStepId; done: boolean; since: number | null; part?: number };

/** What the menu loader waits for. Music off: its file is never downloaded, so there is nothing to wait for. */
export function menuSteps(musicOn: boolean): LoadStepId[] {
  return musicOn ? ['look', 'music'] : ['look'];
}

/** What the game loader waits for: the story's pictures only before a new game's cold open. */
export function gameSteps(kind: 'new' | 'continue', musicOn: boolean): LoadStepId[] {
  return [...(musicOn ? ['music' as const] : []), 'scenes', ...(kind === 'new' ? ['story' as const] : []), 'room', 'games'];
}

/** A step that can't measure itself: eases towards creepMax, about two thirds of the way after its usual time. */
export function creep(elapsedMs: number, expectMs: number): number {
  if (elapsedMs <= 0 || expectMs <= 0) return 0;
  return LOADING.creepMax * (1 - Math.exp(-elapsedMs / expectMs));
}

/** How far one step is (0 to 1). */
export function stepFraction(s: StepStatus, now: number): number {
  if (s.done) return 1;
  const measured = Math.min(LOADING.creepMax, Math.max(0, s.part ?? 0));
  const crept = s.since === null ? 0 : creep(now - s.since, LOAD_STEPS[s.id].expectMs);
  return Math.max(measured, crept);
}

/** The whole bar (0 to 1): each step by its weight. No steps: full. */
export function overall(steps: readonly StepStatus[], now: number): number {
  const total = steps.reduce((t, s) => t + LOAD_STEPS[s.id].weight, 0);
  if (!total) return 1;
  return steps.reduce((t, s) => t + LOAD_STEPS[s.id].weight * stepFraction(s, now), 0) / total;
}

/** The game loader can end: everything is here (the music may be late: it starts by itself when it arrives). */
export function gameReady(steps: readonly StepStatus[], startedAt: number, now: number, timeoutMs: number): boolean {
  return steps.every((s) => s.done || (s.id === 'music' && now - startedAt >= timeoutMs));
}

/** The menu loader can end: every step done, or it has waited long enough (`timeoutMs` since it began). */
export function canFinish(steps: readonly StepStatus[], startedAt: number, now: number, timeoutMs: number): boolean {
  return steps.every((s) => s.done) || now - startedAt >= timeoutMs;
}
