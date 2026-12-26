// ─────────────────────────────────────────────────────────────
// FAVOUR (v0.9, ADR-086): the card of what a friend can do for you,
// and the window where you ask. Locked ones stay, darkened, with why.
// The window has two pictures: what they offer, then what you got.
// The rules are in game/favours.ts, the words in data/favours.ts.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useGameState } from '../app/useGameState';
import { ItemPic } from '../character/ItemPic';
import { PersonFigure } from '../character/PersonPic';
import { paintedShirt } from '../data/clothing';
import { FAVOUR_SCENE, type FavourKind } from '../data/favours';
import { findPerson } from '../data/people';
import { findTrend } from '../data/trends';
import { askFavour } from '../game/commands';
import { favourGot, favourOf } from '../game/favours';
import { LockOverlay } from './Bits';
import { Button } from './Button';
import './FavourCard.css';
import { Icon } from './Icon';
import { Modal } from './Modal';
import { PlacePic } from './PlacePic';
import { tx } from '../text/language';
import { term } from '../text/terms';

/** What the coming trend asks for, for a tip: "Wear Y2K", "Post about cooking". */
function tipFits(niche: string, tag?: string): string | null {
  const def = tag ? findTrend(niche, tag) : undefined;
  const main = def?.main === 'y2k' ? 'Y2K' : def ? term(def.main) : '';
  return def ? (def.kind === 'style' ? tx(`Wear ${main}`, `Pakai outfit ${main}`) : tx(`Post about ${main}`, `Bikin post tentang ${main}`)) : null;
}

export function FavourWindow({ id, onClose }: { id: string; onClose: () => void }) {
  const state = useGameState();
  const favour = favourOf(state, id);
  // Once asked, the favour is on cooldown: what was asked for is kept here.
  const [asked, setAsked] = useState<{ kind: FavourKind; done: string; owned: string[] } | null>(null);
  if (!favour) return null;
  const { def } = favour;
  const name = findPerson(id)?.name ?? id;
  const shirt = asked?.kind === 'paint' ? state.wardrobe.owned.find((o) => o.startsWith('painted-') && !asked.owned.includes(o)) : undefined;
  const item = shirt ? paintedShirt(shirt.slice('painted-'.length)) : undefined;
  const fits = asked?.kind === 'tip' ? tipFits(state.player.niche, state.trend.next) : null;
  return (
    <Modal title={`${name} · ${def.name}`} onClose={onClose}>
      <div className="favour">
        <div className="favour__pic">
          <PlacePic scene={FAVOUR_SCENE[favour.kind]} night={favour.kind === 'cover' || favour.kind === 'dance'} />
          <PersonFigure id={id} expression={asked ? 'delighted' : 'happy'} />
          <p key={asked ? 'done' : 'offer'} className="favour__say">{asked ? asked.done : favour.offer}</p>
        </div>
        <div className={`favour__what ${asked ? 'is-got' : ''}`} role="status">
          {item ? <span className="favour__item"><ItemPic item={item} body={state.look.body} /></span> : <span className="favour__icon"><Icon name={def.icon} size={24} /></span>}
          <span><strong>{asked ? (item ? `${item.name} · ${tx('in Style', 'ada di Gaya')}` : favourGot(state, asked.kind)) : def.does}</strong>{fits && <span className="small muted">{fits}</span>}</span>
        </div>
        <div className="sheet-actions">
          {asked ? <Button onClick={onClose}>{tx('Thanks!', 'Makasih!')}</Button> : (
            <>
              <Button variant="secondary" onClick={onClose}>{tx('Not now', 'Nanti dulu')}</Button>
              <Button disabled={!favour.ready} onClick={() => { setAsked({ kind: favour.kind, done: favour.done, owned: state.wardrobe.owned }); askFavour(id); }}>{tx('Yes, please', 'Mau dong')}</Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

/** The card in Action › Hangouts for the picked person. */
export function FavourCard({ id }: { id: string }) {
  const state = useGameState();
  const [open, setOpen] = useState(false);
  const favour = favourOf(state, id);
  if (!favour) return null;
  return (
    <>
      <button type="button" className="favour-card lockable" disabled={!favour.ready} onClick={() => setOpen(true)} title={favour.ready ? favour.def.does : favour.why}>
        <span className="favour-card__icon"><Icon name={favour.def.icon} size={24} /></span>
        <span className="favour-card__text"><strong>{favour.def.name}</strong><span className="small muted">{favour.def.does}</span></span>
        {favour.ready ? <span className="favour-card__go">{tx('Ask', 'Minta')}</span> : <LockOverlay why={favour.why} />}
      </button>
      {open && <FavourWindow id={id} onClose={() => setOpen(false)} />}
    </>
  );
}
