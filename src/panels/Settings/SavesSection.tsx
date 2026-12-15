// ─────────────────────────────────────────────────────────────
// SAVES AND NEW GAME (Milestone 6). The game saves itself after
// every change; this section shows the saves, loads this morning's
// backup, copies and pastes save codes, and starts a new game with
// a chosen niche and trait. Wireframe only: no final look.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { Button } from '../../components/Button';
import { NICHES } from '../../data/niches';
import { TRAITS } from '../../data/traits';
import { loadGame, resetGame } from '../../game/commands';
import { canSave, describeSave, exportCode, importCode, loadBackup } from '../../game/save';
import { useGameState } from '../../app/useGameState';

function when(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString();
}

export function SavesSection({ close }: { close: () => void }) {
  const state = useGameState();
  const [code, setCode] = useState('');
  const [pasted, setPasted] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [niche, setNiche] = useState(NICHES[0].id);
  const [trait, setTrait] = useState('random');
  const backup = describeSave('backup');
  const current = describeSave('save');

  const load = () => {
    const { state: loaded, error } = importCode(pasted);
    if (!loaded) { setMessage(error); return; }
    loadGame(loaded);
    setMessage(null);
    close();
  };

  const options = { niche, trait: trait === 'random' ? undefined : trait };

  return (
    <div className="stack" style={{ gap: 'var(--space-3)' }}>
      <h3 className="section-title">Saves</h3>
      <p className="small muted">
        {canSave() ? 'Saved automatically after every action.' : 'This browser is not keeping saves (private mode or full storage). Copy a save code to keep your game.'}
        {current && ` Last save: ${current.handle}, day ${current.day}, ${when(current.savedAt)}.`}
      </p>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <Button
          variant="secondary"
          disabled={!backup || state.flow.phase !== 'idle'}
          title={backup ? `${backup.handle}, day ${backup.day}` : 'A backup is kept from the second day on'}
          onClick={() => { const b = loadBackup(); if (b) { loadGame(b); close(); } }}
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
      {message && <p className="small">{message}</p>}

      <h3 className="section-title">New game</h3>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <label className="stack small" style={{ gap: 2 }}>
          Niche
          <select className="text-input" value={niche} onChange={(e) => setNiche(e.target.value)}>
            {NICHES.map((n) => <option key={n.id} value={n.id}>{n.name}</option>)}
          </select>
        </label>
        <label className="stack small" style={{ gap: 2 }}>
          Trait
          <select className="text-input" value={trait} onChange={(e) => setTrait(e.target.value)}>
            <option value="random">Surprise me</option>
            {TRAITS.map((t) => <option key={t.id} value={t.id}>{t.name}: {t.note}</option>)}
          </select>
        </label>
      </div>
      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={() => { resetGame('demo', options); close(); }}>Test creator (day 6)</Button>
        <Button variant="secondary" onClick={() => { resetGame('new', options); close(); }}>New creator (day 1)</Button>
      </div>
      <p className="small muted">A new game replaces the autosave. This morning’s backup is kept until tomorrow.</p>
    </div>
  );
}
