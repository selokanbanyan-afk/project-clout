// ─────────────────────────────────────────────────────────────
// OUT SOMEWHERE (ADR-089): the two of you at the place, their line and
// two choices with what each gives. The pick spends the slot; the same
// card then shows how they took it and what changed.
// Words: data/outings.ts. Rules: game/outings.ts.
// ─────────────────────────────────────────────────────────────

import { useMemo } from 'react';
import { useGameState } from '../../app/useGameState';
import { ItemPic, bodyFor } from '../../character/ItemPic';
import { PersonPic } from '../../character/PersonPic';
import { LockOverlay } from '../../components/Bits';
import { Button } from '../../components/Button';
import { ChangeList, RewardChip } from '../../components/ChangeList';
import { Icon } from '../../components/Icon';
import { SlotNews } from '../../components/SlotChips';
import { DAY_SLOTS } from '../../config/gameConfig';
import { findClothing } from '../../data/clothing';
import type { StageBeat } from '../../data/hangoutStaging';
import { findLocation } from '../../data/locations';
import { GIFT_ICON, type OutingChoice } from '../../data/outings';
import { findPerson } from '../../data/people';
import { locationScene } from '../../data/sceneMap';
import { chooseOuting, continueAfterResult } from '../../game/commands';
import { findOuting, outingChoiceLock } from '../../game/outings';
import type { ActionResult } from '../../game/types';
import { formatMoney } from '../../utils/format';
import { FlowFrame } from '../FlowFrame';
import { DuoScene } from './DuoScene';
import { HangoutBond } from './HangoutScene';
import './HangoutScene.css';
import './OutingCard.css';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

export function OutingCard({ id, result }: { id: string; result?: ActionResult }) {
  const state = useGameState();
  const done = result?.outing;
  // The rival's plan is over once they were met: the place is on the result.
  const found = findOuting(state, id, done?.at);
  const at = found?.at, them = found?.them, picked = done && found?.choices[done.pick];
  const beats: StageBeat[] = useMemo(() => (!them ? [] : picked
    ? [{ at: 0, me: ['stand', 'happy'], them, look: true }, { at: 0.2, me: picked.me }, { at: 0.9, them: picked.then }]
    : [{ at: 0, me: ['stand', 'calm'], them, look: false }, { at: 1, me: ['wave', 'happy'], look: true }, { at: 2.2, me: ['stand', 'happy'] }]), [them, picked]);
  if (!found || !at) return null;
  const place = findLocation(at).name;
  const who = findPerson(found.who)?.name ?? '';
  const slot = done?.slot ?? state.day.slotIndex;
  const item = findClothing(done?.item ?? '');

  return (
    <FlowFrame kicker={`${tx('Out', 'Di luar')} · ${term(DAY_SLOTS[slot])}`} title={`${who} · ${place}`}>
      <div className="hbox">
        <div className="hscene"><DuoScene who={found.who} scene={locationScene(at)} slot={slot} beats={beats} apart={26} label={`${place}: ${tx('you and', 'kamu dan')} ${who}`} /></div>
        <div className="hmoment" aria-live="polite">
          <p key={done ? 'reply' : 'say'} className="hmoment__line"><PersonPic id={found.who} /><q>{picked ? picked.reply : found.say}</q></p>
          {!done && (
            <div className="outing__picks" role="group" aria-label={tx('What you do', 'Pilihanmu')}>
              {found.choices.map((choice, i) => {
                const lock = outingChoiceLock(state, choice);
                return (
                  <button key={choice.label} type="button" className="hmoment__pick lockable" disabled={Boolean(lock)} onClick={() => chooseOuting(i)}>
                    <strong>{choice.label}</strong>
                    <Gives choice={choice} />
                    {lock && <LockOverlay why={lock} />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
      {result && done && (
        <>
          <div className="hero-panel">
            <HangoutBond scene={done} />
            <ChangeList change={{ ...result.change, money: result.cash ?? (result.change.money ?? 0) - result.livingCost }} moneyLabel={`${tx('Cash change', 'Perubahan uang')}${result.livingCost ? ` (${tx('includes living cost', 'termasuk biaya hidup')})` : ''}`} hero countDelay={200} />
            {item && <div className="outing__item"><ItemPic item={item} body={bodyFor(item, state.look.body)} /><strong>{item.name}</strong></div>}
            {result.slotNews && <SlotNews news={result.slotNews} />}
            {result.news && <div className="reward-chips">{result.news.map((n) => <RewardChip key={n} line={n} />)}</div>}
          </div>
          <div className="row"><Button variant="primary" onClick={continueAfterResult}>{tx('Continue', 'Lanjut')}</Button></div>
        </>
      )}
    </FlowFrame>
  );
}

/** What a choice does, in small pictures: the bond, what you get, what it costs. */
function Gives({ choice }: { choice: OutingChoice }) {
  return (
    <span className="outing__gives">
      {choice.bond && <i className={choice.bond === 'up' ? 'is-good' : 'is-bad'} title={choice.bond === 'up' ? tx('Closer', 'Makin dekat') : tx('Less close', 'Makin jauh')}><Icon name="bond" size={16} />{choice.bond === 'up' ? '▲' : '▼'}</i>}
      {choice.gives && <i className="is-good" title={GIFT_ICON[choice.gives].name}><Icon name={GIFT_ICON[choice.gives].icon} size={16} />▲</i>}
      {choice.pays && <i className="is-bad" title={tx('It costs', 'Keluar uang')}><Icon name="money" size={16} />{formatMoney(choice.pays)}</i>}
    </span>
  );
}
