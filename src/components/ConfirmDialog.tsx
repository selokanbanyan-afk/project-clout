// ─────────────────────────────────────────────────────────────
// CONFIRM DIALOG (M9, V3): a named confirmation before an action
// that costs a lot or replaces something. Decided in the UI package
// v2 for five actions: hire, move home, rebrand, load a save code,
// new game.
//   - the title names the action as a question,
//   - the body says what it costs or replaces,
//   - the primary repeats the action and its price ("Move · $680"),
//   - the secondary keeps things as they are ("Stay").
// The action itself is unchanged: confirming calls the same command.
//
// Usage: askConfirm({ title, body, confirm, keep, onConfirm }) from any
// panel; <ConfirmHost /> (in App) shows it above everything else.
// ─────────────────────────────────────────────────────────────

import { useSyncExternalStore, type ReactNode } from 'react';
import { Button } from './Button';
import { Modal } from './Modal';

export type Confirmation = {
  title: string;
  body: ReactNode;
  confirm: string;
  keep: string;
  onConfirm: () => void;
};

export function ConfirmDialog({ confirmation, onClose }: { confirmation: Confirmation | null; onClose: () => void }) {
  if (!confirmation) return null;
  const { title, body, confirm, keep, onConfirm } = confirmation;
  return (
    <Modal title={title} onClose={onClose}>
      <div className="small">{body}</div>
      <div className="sheet-actions">
        <Button variant="secondary" onClick={onClose}>{keep}</Button>
        <Button onClick={() => { onClose(); onConfirm(); }}>{confirm}</Button>
      </div>
    </Modal>
  );
}

// One confirmation at a time, shown by <ConfirmHost /> (interface state only).
let pending: Confirmation | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

export function askConfirm(confirmation: Confirmation): void {
  pending = confirmation;
  notify();
}

export function ConfirmHost() {
  const current = useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    () => pending,
  );
  return <ConfirmDialog confirmation={current} onClose={() => { pending = null; notify(); }} />;
}
