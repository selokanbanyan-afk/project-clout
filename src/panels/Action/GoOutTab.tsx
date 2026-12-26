// ─────────────────────────────────────────────────────────────
// GO OUT (ADR-089): three places open in this slot, each with who is
// there. People the player hasn't met are a dark shape. One slot, no
// mini-game: what happens is in flow/screens/OutingCard.tsx.
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../../app/useGameState';
import { PersonFigure } from '../../character/PersonPic';
import { LockOverlay, Stat } from '../../components/Bits';
import { useFirstTime } from '../../components/FirstTime';
import { PlacePic } from '../../components/PlacePic';
import { findLocation } from '../../data/locations';
import { findPerson } from '../../data/people';
import { locationScene } from '../../data/sceneMap';
import { goOut, outingsNow } from '../../game/outings';
import './GoOutTab.css';
import { tx } from '../../text/language';

export function GoOutTab({ onCommitted }: { onCommitted: () => void }) {
  const state = useGameState();
  useFirstTime('out');
  return (
    <div className="outs" data-tut="out.list">
      {[...outingsNow(state)].sort((a, b) => Number(Boolean(a.locked)) - Number(Boolean(b.locked))).map(({ def, known, locked }) => {
        const who = known ? findPerson(def.who)?.name ?? '' : tx('Someone', 'Seseorang');
        const place = findLocation(def.at).name;
        return (
          <button key={def.id} type="button" data-tut={known ? 'out.known' : 'out.stranger'} className={`out-card lockable ${known ? '' : 'is-stranger'}`} disabled={Boolean(locked)} onClick={() => { onCommitted(); goOut(def.id); }} title={locked ?? `${place}: ${who}`}>
            <PlacePic scene={locationScene(def.at)} night={state.day.slotIndex >= 3} />
            <span className="out-card__who"><PersonFigure id={def.who} /></span>
            <span className="out-card__text">
              <strong>{place}</strong>
              <span><b>{who}</b> · {def.see}</span>
            </span>
            <span className="out-card__slot"><Stat icon="slot" value={1} label="Slot" /></span>
            {locked && <LockOverlay why={locked} />}
          </button>
        );
      })}
    </div>
  );
}
