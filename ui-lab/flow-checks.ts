// ─────────────────────────────────────────────────────────────
// FLOW CHECKS (UI lab): small safety fixes found in the UX audit. They wrap the
// game's buttons from outside, so the lab can show them without editing src/.
// When they move into the game, each becomes a line or two in the file named.
// ─────────────────────────────────────────────────────────────

import { askConfirm } from '../src/components/ConfirmDialog';
import { slotsLeft } from '../src/game/selectors';
import { getState } from '../src/game/store';

/** Buttons that throw something away on one click: ask first. (DayPanel.tsx, ProfilePanel.tsx) */
function question(label: string, where: Element) {
  if (label === 'Sleep early' && where.closest('.day')) {
    const left = slotsLeft(getState());
    return left > 0 ? { title: 'End the day now?', body: `You still have ${left} free slot${left > 1 ? 's' : ''}. Tonight's living costs stay the same.`, confirm: 'Sleep', keep: 'Keep playing' } : null;
  }
  if ((label === 'Restart demo' || label === 'New creator') && where.closest('.panel')) return { title: label === 'Restart demo' ? 'Restart the demo?' : 'Start a new creator?', body: 'This replaces the game you are playing.', confirm: label === 'Restart demo' ? 'Restart' : 'Start over', keep: 'Keep playing' };
  return null;
}

let sure: Element | null = null;

export function startFlowChecks(): void {
  window.addEventListener('click', (e) => {
    const button = (e.target as Element).closest?.('button');
    if (!button || button === sure) return;
    const ask = question(button.textContent?.trim() ?? '', button);
    if (!ask) return;
    e.stopPropagation(); e.preventDefault();
    askConfirm({ ...ask, onConfirm: () => { sure = button; button.click(); sure = null; } });
  }, true);

  // Escape closes the window in front, not the screen behind it. (Modal.tsx)
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const close = [...document.querySelectorAll<HTMLElement>('.modal-win .x')].pop();
    if (close) { e.stopImmediatePropagation(); close.click(); }
  }, true);
}
