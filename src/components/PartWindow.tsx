// ─────────────────────────────────────────────────────────────
// PART WINDOW (v0.9, ADR-106): one part of the game, explained: what it is,
// how to use it and, while it is closed, what opens it. Opened by a locked
// button (dock, tab, shop), "New today", the "?" in a window and the Guide.
// Words: data/features.ts. <PartHost /> in App shows it over everything.
// ─────────────────────────────────────────────────────────────

import type { PanelRequest } from '../app/panelTypes';
import { useGameState } from '../app/useGameState';
import { findPart, findTopic, partWords, type TopicId } from '../data/features';
import { closedBy, partLock, specialsKnown } from '../game/features';
import { tx } from '../text/language';
import { Button } from './Button';
import { GoalBar } from './GoalBar';
import { Icon } from './Icon';
import { Modal } from './Modal';
import { showPart, useOpenPart } from './partTopic';
import './PartWindow.css';

export function PartHost({ onOpen, here, still }: { onOpen: (request: PanelRequest) => void; /** Behind the title: nothing to go to. */ still?: boolean; /** The screen that is open: no button to it. */ here?: PanelRequest | null }) {
  const id = useOpenPart();
  return id ? <PartWindow id={id} here={here} still={still} onOpen={onOpen} /> : null;
}

function PartWindow({ id, here, still, onOpen }: { id: TopicId; still?: boolean; here?: PanelRequest | null; onOpen: (request: PanelRequest) => void }) {
  const state = useGameState();
  const topic = findTopic(id)!;
  const part = findPart(id);
  const lock = part ? partLock(state, part.id) : null;
  const { what, how } = partWords(topic.words);
  const close = () => showPart(null);
  const to = topic.goesTo;
  const go = !still && to && !lock && here?.id !== to.id && !closedBy(state, to) && (id !== 'special' || specialsKnown(state)) && state.flow.phase === 'idle' ? to : undefined;
  const done = lock?.target !== undefined && lock.value === lock.target;
  return (
    <Modal title={topic.name} onClose={close}>
      <div className="part">
        <p className="part__what"><Icon name={topic.icon} size={32} /><span>{what}</span></p>
        {lock && (
          <div className="part__lock">
            <Icon name="lock" size={16} />
            <span>
              <b>{done ? tx('You did it. This opens soon, in the morning.', 'Syaratnya sudah terpenuhi. Sebentar lagi terbuka, di pagi hari.') : lock.target === undefined ? lock.why : tx(`To open it: ${lock.why}`, `Cara membukanya: ${lock.why}`)}</b>
              {lock.target !== undefined && lock.target > 1 && !done && <span className="part__bar"><GoalBar value={lock.value!} target={lock.target} /><i>{lock.value!.toLocaleString('en-US')} / {lock.target.toLocaleString('en-US')}</i></span>}
            </span>
          </div>
        )}
        <h4>{lock ? tx('What you will do there', 'Yang bisa kamu lakukan di sana') : tx('How it works', 'Cara kerjanya')}</h4>
        <ul className="part__how">{how.map((h) => <li key={h.text}><Icon name={h.icon} size={16} /><span>{h.text}</span></li>)}</ul>
      </div>
      <div className="sheet-actions">
        {go ? <>
          <Button variant="secondary" onClick={close}>{tx('Close', 'Tutup')}</Button>
          <Button onClick={() => { close(); onOpen(go); }}>{tx('Go there', 'Ke sana')}</Button>
        </> : <Button onClick={close}>{tx('Got it', 'Oke')}</Button>}
      </div>
    </Modal>
  );
}
