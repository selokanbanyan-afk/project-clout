// ─────────────────────────────────────────────────────────────
// SAVES AND NEW GAME (Milestone 6). The game saves itself after
// every change; this section shows the saves, loads this morning's
// backup, copies and pastes save codes, and starts a new game
// (M10: New game opens the character creator). M9: two Settings rows (Save and load,
// New game); loading a code and a new game are confirmed (V3).
// v0.9: Title screen goes back to the main menu (no question: the game is
// already saved after every change); every switch fades through (app/front.ts).
// ─────────────────────────────────────────────────────────────

import { DEV_TOOLS } from '../../app/devTools';
import { useState } from 'react';
import { Button } from '../../components/Button';
import type { PanelProps } from '../../app/panelTypes';
import { loadGame, resetGame } from '../../game/commands';
import { beginSaving, canSave, describeSave, exportCode, importCode, loadBackup } from '../../game/save';
import { confirmNewGame } from '../../app/newGame';
import { hideTitle, showTitle, useFront } from '../../app/front';
import { enterGame } from '../../app/preload';
import { useGameState } from '../../app/useGameState';
import { askConfirm } from '../../components/ConfirmDialog';

function when(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString();
}

export function SavesSection({ close, onOpen }: { close: () => void; onOpen: PanelProps['onOpen'] }) {
  const state = useGameState();
  const [code, setCode] = useState('');
  const [pasted, setPasted] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const backup = describeSave('backup');
  const current = describeSave('save');
  const inGame = useFront() === null;

  const load = () => {
    const { state: loaded, error } = importCode(pasted);
    if (!loaded) { setMessage(error); return; }
    setMessage(null);
    // V3 (M9): loading a code replaces the game, so it is confirmed.
    askConfirm({
      title: 'Load this save code?',
      body: <>It replaces the current game ({state.player.handle}, day {state.player.day}) with {loaded.player.handle}, day {loaded.player.day}. This morning’s backup is kept.</>,
      confirm: 'Load the code',
      keep: 'Cancel',
      // ADR-081: from the title, the game loader first (for the loaded game's room and music).
      onConfirm: () => enterGame('continue', () => { loadGame(loaded); beginSaving(); close(); }, loaded),
    });
  };

  // V3 (M9): a new game replaces the autosave, so it is confirmed.
  const startNew = (start: 'demo' | 'new') => askConfirm({
    title: 'Start a new game?',
    body: <>It replaces the autosave of {state.player.handle} (day {state.player.day}). This morning’s backup is kept until tomorrow.</>,
    confirm: 'Start new game',
    keep: 'Keep playing',
    onConfirm: () => hideTitle(() => { resetGame(start); beginSaving(); close(); }),
  });

  // M10: New game opens the character creator; the game is replaced only when the creator starts Day 1.
  // M13: the same confirmation as the title screen's New Game.
  const newGame = () => confirmNewGame(() => enterGame('new', () => onOpen(null)));

  return (
    <>
    {/* v0.9: back to the main menu. Nothing to confirm: the game saved itself after the last change. */}
    {inGame && (
      <section className="settings-row" aria-label="Title screen">
        <h3 className="settings-row__title">Title screen</h3>
        <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="secondary" onClick={() => showTitle(close)}>Title screen</Button>
          {canSave() && <span className="small muted">Your game is saved.</span>}
        </div>
      </section>
    )}
    <section className="settings-row" aria-label="Save and load">
      <h3 className="settings-row__title">Save and load</h3>
      <p className="settings-row__note">
        {canSave() ? 'Saved automatically after every action.' : 'This browser is not keeping saves (private mode or full storage). Copy a save code to keep your game.'}
        {current && ` Last save: ${current.handle}, day ${current.day}, ${when(current.savedAt)}.`}
      </p>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <Button
          variant="secondary"
          disabled={!backup || state.flow.phase !== 'idle'}
          title={backup ? `${backup.handle}, day ${backup.day}` : 'A backup is kept from the second day on'}
          onClick={() => { const b = loadBackup(); if (b) hideTitle(() => { loadGame(b); beginSaving(); close(); }); }}
        >
          Load this morning’s backup{backup ? ` (day ${backup.day})` : ''}
        </Button>
        <Button variant="secondary" onClick={() => setCode(exportCode(state))}>Make a save code</Button>
      </div>
      {code && (
        <div className="stack" style={{ gap: 'var(--space-1)' }}>
          <span className="small muted">Copy this code and keep it somewhere safe ({Math.round(code.length / 1024)} KB).</span>
          <textarea className="text-input" readOnly rows={3} value={code} onFocus={(e) => e.currentTarget.select()} />
          <Button variant="secondary" onClick={() => { void navigator.clipboard?.writeText(code); setMessage('Copied.'); }}>Copy</Button>
        </div>
      )}
      <div className="stack" style={{ gap: 'var(--space-1)' }}>
        <span className="small muted">Load a save code (replaces the current game)</span>
        <textarea className="text-input" rows={2} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder="Paste a code that starts with CT1." />
        <div><Button variant="secondary" disabled={!pasted.trim()} onClick={load}>Load code</Button></div>
      </div>
      {message && <p className={message === 'Copied.' ? 'small' : 'inline-error'}>{message}</p>}
    </section>

    <section className="settings-row" aria-label="New game">
      <h3 className="settings-row__title">New game</h3>
      <p className="settings-row__note">Create your character, choose a niche and a trait, and start on Day 1. A new game replaces the autosave; this morning’s backup is kept until tomorrow.</p>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <Button onClick={() => newGame()}>New game</Button>
        {DEV_TOOLS && <Button variant="secondary" onClick={() => startNew('demo')}>Test creator (day 6)</Button>}
      </div>
    </section>
    </>
  );
}
