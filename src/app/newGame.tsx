// New Game's confirmation (M13): the title screen and Settings → New game use the same one.
// Copying a save code first keeps the current game safe; nothing is replaced until the
// creator's Start Day 1.

import { useState } from 'react';
import { askConfirm } from '../components/ConfirmDialog';
import { Button } from '../components/Button';
import { bringBackGame, exportCode, hasSave } from '../game/save';
import { getState } from '../game/store';
import { showTitle } from './front';
import { tx } from '../text/language';

function CopyCode() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="row" style={{ gap: 'var(--space-2)', alignItems: 'center', marginTop: 'var(--space-2)' }}>
      <Button variant="secondary" onClick={() => { void navigator.clipboard?.writeText(exportCode(getState())); setCopied(true); }}>{tx('Copy save code', 'Salin kode simpanan')}</Button>
      {copied && <span className="small">{tx('Copied.', 'Tersalin.')}</span>}
    </div>
  );
}

/** Ask before a new game when there is a game to lose; go straight on when there isn't. */
export function confirmNewGame(go: () => void): void {
  if (!hasSave()) { go(); return; }
  askConfirm({
    title: tx('Start a new game?', 'Mulai game baru?'),
    body: <>{tx('Your current game will be replaced. To keep it, copy a save code first.', 'Game yang sekarang akan diganti. Kalau mau disimpan, salin kodenya dulu.')}<CopyCode /></>,
    confirm: tx('Start new game', 'Mulai game baru'),
    keep: tx('Cancel', 'Batal'),
    onConfirm: go,
  });
}

/** M13 C4: leaving the creator goes back to the title; the old game (if any) is untouched. */
export function confirmLeaveCreator(close: () => void): void {
  askConfirm({
    title: tx('Stop creating your character?', 'Berhenti membuat karakter?'),
    body: tx('Nothing here is saved yet.', 'Belum ada yang tersimpan.'),
    confirm: tx('Back to title', 'Ke layar judul'),
    keep: tx('Stay', 'Tetap di sini'),
    onConfirm: () => showTitle(() => { bringBackGame(); close(); }), // v0.9: the creator closes at the fade's switch, out of sight
  });
}
