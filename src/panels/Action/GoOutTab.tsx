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
import { goOut, headedTo, outingsNow } from '../../game/outings';
import { keyWords, placeUnlocked } from '../../game/places';
import { Icon } from '../../components/Icon';
import './GoOutTab.css';
import { tx } from '../../text/language';

export function GoOutTab({ onCommitted }: { onCommitted: () => void }) {
  const state = useGameState();
  useFirstTime('out');
  // ADR-106: the player came here for one closed place: if nobody is there now, say when.
  const now = outingsNow(state), headed = headedTo(state);
  const away = headed && !now.some((o) => o.def.at === headed);
  return (
    <div className="outs" data-tut="out.list">
      {away && <p className="small"><Icon name="info" size={16} /> {tx('Nobody is there right now.', 'Sekarang lagi nggak ada orang di sana.')} {keyWords({ how: 'meet' }, headed).when}.</p>}
      {[...now].sort((a, b) => Number(Boolean(a.locked)) - Number(Boolean(b.locked))).map(({ def, known, locked }) => {
        const who = known ? findPerson(def.who)?.name ?? '' : tx('Someone', 'Seseorang');
        const place = findLocation(def.at).name, opens = !placeUnlocked(state, def.at) && findLocation(def.at).opens?.some((k) => k.how === 'meet');
        return (
          <button key={def.id} type="button" data-tut={known ? 'out.known' : 'out.stranger'} className={`out-card lockable ${known ? '' : 'is-stranger'}`} disabled={Boolean(locked)} onClick={() => { onCommitted(); goOut(def.id); }} title={locked ?? `${place}: ${who}`}>
            <PlacePic scene={locationScene(def.at)} night={state.day.slotIndex >= 3} />
            <span className="out-card__who"><PersonFigure id={def.who} /></span>
            <span className="out-card__text">
              <strong>{place}</strong>
              <span><b>{who}</b> · {def.see}</span>
              {opens && <span className="out-card__new"><Icon name="camera" size={16} /> {tx('Opens this place for filming', 'Tempat ini jadi bisa dipakai rekam')}</span>}
            </span>
            <span className="out-card__slot"><Stat icon="slot" value={1} label="Slot" /></span>
            {locked && <LockOverlay why={locked} />}
          </button>
        );
      })}
    </div>
  );
}
