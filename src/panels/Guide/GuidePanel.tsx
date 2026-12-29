// ─────────────────────────────────────────────────────────────
// GUIDE (v0.9, ADR-106): every part of the game in one list, to read again
// at any time: the ones that are open, then the closed ones with what opens
// them. From the Menu, Settings and Goals. Words: data/features.ts.
// ─────────────────────────────────────────────────────────────

import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Button } from '../../components/Button';
import { askConfirm } from '../../components/ConfirmDialog';
import { Icon } from '../../components/Icon';
import { showPart } from '../../components/partTopic';
import '../../components/PartWindow.css';
import { BASICS, findPart, partWords } from '../../data/features';
import { openAllParts } from '../../game/commands';
import { lockLine, nextParts, partLock, partOpen, specialsKnown } from '../../game/features';
import { PARTS, type Basic, type Part } from '../../data/features';
import { tx } from '../../text/language';

/** The first sentence, for the row. */
const short = (text: string) => text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? text;

export function GuidePanel(_: PanelProps) {
  const state = useGameState();
  const shut = nextParts(state).map((id) => findPart(id)!);
  const open = [...BASICS.filter((b) => b.id !== 'special' || specialsKnown(state)), ...PARTS.filter((p) => partOpen(state, p.id))];
  const row = (t: Basic | Part, lock?: string) => (
    <li key={t.id}>
      <button type="button" className={`guide__row ${lock ? 'is-shut' : ''}`} onClick={() => showPart(t.id)}>
        <Icon name={lock ? 'lock' : t.icon} size={lock ? 16 : 32} />
        <span><b>{t.name}</b><small>{lock ?? short(partWords(t.words).what)}</small></span>
        <i aria-hidden="true">›</i>
      </button>
    </li>
  );
  return (
    <div className="guide">
      <p className="small" style={{ margin: 0 }}>{tx('Tap anything to read what it is and how to use it.', 'Ketuk apa saja untuk membaca penjelasan dan cara memakainya.')}</p>
      <section>
        <h3 className="section-title">{tx('Open now', 'Sudah terbuka')}</h3>
        <ul className="guide__list">{open.map((t) => row(t))}</ul>
      </section>
      {shut.length > 0 && (
        <section>
          <h3 className="section-title">{tx('Opens later', 'Terbuka nanti')}</h3>
          <p className="small muted">{tx('They open one at a time, a few days apart, always in the morning.', 'Terbuka satu per satu, berjarak beberapa hari, selalu di pagi hari.')}</p>
          <ul className="guide__list">{shut.map((t) => row(t, lockLine(partLock(state, t.id)!)))}</ul>
          <p><Button variant="secondary" onClick={() => askConfirm({
            title: tx('Open everything now?', 'Buka semuanya sekarang?'),
            body: tx('For players who already know the game. All parts open at once, and this can\'t be undone.', 'Untuk yang sudah kenal game-nya. Semua bagian terbuka sekaligus, dan ini tidak bisa dibatalkan.'),
            confirm: tx('Open everything', 'Buka semuanya'), keep: tx('One at a time', 'Satu per satu'), onConfirm: openAllParts,
          })}>{tx('Open everything now', 'Buka semuanya sekarang')}</Button></p>
        </section>
      )}
    </div>
  );
}
