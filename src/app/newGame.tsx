// New Game's confirmation (M13): the title screen and Settings → New game use the same one.
// Copying a save code first keeps the current game safe; nothing is replaced until the
// creator's Start Day 1.

import { useState } from 'react';
import { askConfirm } from '../components/ConfirmDialog';
import { Button } from '../components/Button';
import { exportCode, hasSave } from '../game/save';
import { getState } from '../game/store';
import { showTitle } from './front';

function CopyCode() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="row" style={{ gap: 'var(--space-2)', alignItems: 'center', marginTop: 'var(--space-2)' }}>
      <Button variant="secondary" onClick={() => { void navigator.clipboard?.writeText(exportCode(getState())); setCopied(true); }}>Copy save code</Button>
      {copied && <span className="small">Copied.</span>}
    </div>
  );
}

/** Ask before a new game when there is a game to lose; go straight on when there isn't. */
export function confirmNewGame(go: () => void): void {
  if (!hasSave()) { go(); return; }
  askConfirm({
    title: 'Start a new game?',
    body: <>Your current game will be replaced. Copy a save code first if you want to keep it.<CopyCode /></>,
    confirm: 'Start new game',
    keep: 'Cancel',
    onConfirm: go,
  });
}

/** M13 C4: leaving the creator goes back to the title; the old game (if any) is untouched. */
export function confirmLeaveCreator(close: () => void): void {
  askConfirm({
    title: 'Leave the creator?',
    body: 'Nothing is saved yet.',
    confirm: 'Back to title',
    keep: 'Stay',
    onConfirm: () => showTitle(close), // v0.9: the creator closes at the fade's switch, out of sight
  });
}
