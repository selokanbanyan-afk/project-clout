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
import { beginSaving, canSave, describeSave, exportCode, importCode, loadBackup, setAsideGame } from '../../game/save';
import { loadShortCode, makeShortCode, tidyCode } from '../../game/shortCode';
import { confirmNewGame } from '../../app/newGame';
import { hideTitle, showTitle, useFront } from '../../app/front';
import { enterGame } from '../../app/preload';
import { useGameState } from '../../app/useGameState';
import { askConfirm } from '../../components/ConfirmDialog';
import { LANGUAGE, tx } from '../../text/language';

const COPIED = tx('Copied.', 'Tersalin.');

function when(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(LANGUAGE === 'id' ? 'id-ID' : undefined);
}

export function SavesSection({ close, onOpen }: { close: () => void; onOpen: PanelProps['onOpen'] }) {
  const state = useGameState();
  const [code, setCode] = useState('');
  const [pasted, setPasted] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const backup = describeSave('backup');
  const current = describeSave('save');
  const inGame = useFront() === null;

  /** Makes a short code; without a connection, the long one. */
  const make = async () => {
    setBusy(true); setMessage(null); setCode('');
    const short = await makeShortCode(state);
    setCode(short ?? exportCode(state));
    setBusy(false);
  };
  const load = async () => {
    const short = tidyCode(pasted);
    setBusy(true); setMessage(null);
    const { state: loaded, error } = short ? await loadShortCode(short) : importCode(pasted);
    setBusy(false);
    if (!loaded) { setMessage(error); return; }
    setMessage(null);
    // V3 (M9): loading a code replaces the game, so it is confirmed.
    askConfirm({
      title: tx('Load this save code?', 'Muat kode simpanan ini?'),
      body: <>{tx(`${loaded.player.handle}, day ${loaded.player.day}, will replace your current game (${state.player.handle}, day ${state.player.day}). This morning's backup is kept.`, `${loaded.player.handle}, hari ${loaded.player.day}, akan menggantikan game yang sekarang (${state.player.handle}, hari ${state.player.day}). Cadangan pagi ini tetap ada.`)}</>,
      confirm: tx('Load the code', 'Muat kode'),
      keep: tx('Cancel', 'Batal'),
      // ADR-081: from the title, the game loader first (for the loaded game's room and music).
      onConfirm: () => enterGame('continue', () => { loadGame(loaded); beginSaving(); close(); }, loaded),
    });
  };

  // V3 (M9): a new game replaces the autosave, so it is confirmed.
  const startNew = (start: 'demo' | 'new') => askConfirm({
    title: tx('Start a new game?', 'Mulai game baru?'),
    body: <>{tx(`This replaces ${state.player.handle}, day ${state.player.day}. This morning's backup is kept until tomorrow.`, `Ini menggantikan ${state.player.handle}, hari ${state.player.day}. Cadangan pagi ini disimpan sampai besok.`)}</>,
    confirm: tx('Start new game', 'Mulai game baru'),
    keep: tx('Keep playing', 'Lanjut main'),
    onConfirm: () => hideTitle(() => { resetGame(start); beginSaving(); close(); }),
  });

  // M10: New game opens the character creator; the game is replaced only when the creator starts Day 1.
  // M13: the same confirmation as the title screen's New Game.
  const newGame = () => confirmNewGame(() => enterGame('new', () => { setAsideGame(); onOpen(null); }));

  return (
    <>
    {/* v0.9: back to the main menu. Nothing to confirm: the game saved itself after the last change. */}
    {inGame && (
      <section className="settings-row" aria-label={tx('Title screen', 'Layar judul')}>
        <h3 className="settings-row__title">{tx('Title screen', 'Layar judul')}</h3>
        <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap', alignItems: 'center' }}>
          <Button variant="secondary" onClick={() => showTitle(close)}>{tx('Title screen', 'Layar judul')}</Button>
          {canSave() && <span className="small muted">{tx('Your game is saved.', 'Game-mu sudah tersimpan.')}</span>}
        </div>
      </section>
    )}
    <section className="settings-row" aria-label={tx('Save and load', 'Simpan dan muat')}>
      <h3 className="settings-row__title">{tx('Save and load', 'Simpan dan muat')}</h3>
      <p className="settings-row__note">
        {canSave() ? tx('Your game saves itself after everything you do.', 'Game tersimpan otomatis setiap kali kamu melakukan sesuatu.') : tx('This browser isn\'t saving your game (private mode, or its storage is full). Make a save code to keep it.', 'Browser ini tidak menyimpan game-mu (mode privat, atau penyimpanan penuh). Buat kode simpanan supaya tidak hilang.')}
        {current && ` ${tx('Last save', 'Terakhir disimpan')}: ${current.handle}, ${tx('day', 'hari')} ${current.day}, ${when(current.savedAt)}.`}
      </p>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <Button
          variant="secondary"
          disabled={!backup || state.flow.phase !== 'idle'}
          title={backup ? `${backup.handle}, ${tx('day', 'hari')} ${backup.day}` : tx('Backups start on day 2', 'Cadangan mulai ada di hari ke-2')}
          onClick={() => { const b = loadBackup(); if (b) hideTitle(() => { loadGame(b); beginSaving(); close(); }); }}
        >
          {tx('Load this morning\'s backup', 'Muat cadangan pagi ini')}{backup ? ` (${tx('day', 'hari')} ${backup.day})` : ''}
        </Button>
        <Button variant="secondary" disabled={busy} onClick={() => void make()}>{tx('Make a save code', 'Buat kode simpanan')}</Button>
      </div>
      {code && (
        <div className="stack" style={{ gap: 'var(--space-1)' }}>
          {tidyCode(code) ? (
            <>
              <strong className="save-code">{code}</strong>
              <span className="small muted">{tx('Type this code on any device to go on from here. It lasts 90 days. Anyone who has it can load this game.', 'Ketik kode ini di perangkat mana pun untuk lanjut dari sini. Berlaku 90 hari. Siapa pun yang punya kodenya bisa memuat game ini.')}</span>
            </>
          ) : (
            <>
              <span className="small muted">{tx('A short code needs a connection. This long one works without it. Copy it and keep it somewhere safe.', 'Kode pendek butuh koneksi. Kode panjang ini bisa tanpa koneksi. Salin dan simpan di tempat aman.')}</span>
              <textarea className="text-input" readOnly rows={3} value={code} onFocus={(e) => e.currentTarget.select()} />
            </>
          )}
          <Button variant="secondary" onClick={() => { void navigator.clipboard?.writeText(code); setMessage(COPIED); }}>{tx('Copy', 'Salin')}</Button>
        </div>
      )}
      <div className="stack" style={{ gap: 'var(--space-1)' }}>
        <span className="small muted">{tx('Load a save code. It replaces your current game.', 'Muat kode simpanan. Ini menggantikan game yang sekarang.')}</span>
        <textarea className="text-input" rows={2} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder={tx('Your 8-character code', 'Kodemu (8 karakter)')} autoCapitalize="characters" autoComplete="off" spellCheck={false} />
        <div><Button variant="secondary" disabled={!pasted.trim() || busy} onClick={() => void load()}>{tx('Load code', 'Muat kode')}</Button></div>
      </div>
      {busy && <p className="small muted">{tx('One moment…', 'Sebentar…')}</p>}
      {message && <p className={message === COPIED ? 'small' : 'inline-error'}>{message}</p>}
    </section>

    <section className="settings-row" aria-label={tx('New game', 'Game baru')}>
      <h3 className="settings-row__title">{tx('New game', 'Game baru')}</h3>
      <p className="settings-row__note">{tx('Make a new character and start on day 1. This replaces your current game.', 'Buat karakter baru dan mulai dari hari 1. Ini menggantikan game yang sekarang.')}</p>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <Button onClick={() => newGame()}>{tx('New game', 'Game baru')}</Button>
        {DEV_TOOLS && <Button variant="secondary" onClick={() => startNew('demo')}>Test creator (day 6)</Button>}
      </div>
    </section>
    </>
  );
}
