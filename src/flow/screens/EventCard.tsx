// ─────────────────────────────────────────────────────────────
// EVENT CARD (Bible 4.6, SD 9.10–9.13). Top to bottom:
//   category tag (Scheduled / Stat / Chance) and trouble tag
//   context line: niche · tier
//   the scene (v0.8): the place, you and the cast (EventScene)
//   title and a short story
//   2–4 choices: a verb, and only what it costs for certain (money,
//     slots). What comes of it is never shown before choosing (ADR-104)
//   at most one locked choice, greyed, with its requirement
// After choosing: the outcome and what changed.
// ─────────────────────────────────────────────────────────────

import { castText } from '../../game/social';
import type { PanelRequest } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip } from '../../components/Bits';
import { Button } from '../../components/Button';
import { ChangeList } from '../../components/ChangeList';
import { Icon } from '../../components/Icon';
import { EVENT_CATEGORY_LABEL, findEvent, type EventChoice } from '../../data/events';
import { findPerson } from '../../data/people';
import { chooseEventOption, closeNotice, continueAfterEvent, isNotice } from '../../game/commands';
import { choiceAvailable, choiceCost, getTier, slotsAllow } from '../../game/selectors';
import type { EventResult } from '../../game/types';
import { FlowFrame } from '../FlowFrame';
import { EventScene } from './EventScene';
import './EventCard.css';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

/** What a choice costs for certain. */
function Cost({ choice }: { choice: EventChoice }) {
  const { player } = useGameState();
  const { money, slots } = choiceCost(choice, player);
  return (
    <>
      {money && <span className="stat"><Icon name="money" size={16} /> {tx('Costs', 'Bayar')} {money}</span>}
      {slots && <span className="stat"><Icon name="slot" size={16} /> {tx(`Uses ${slots} slot${slots > 1 ? 's' : ''}`, `Pakai ${slots} slot`)}</span>}
    </>
  );
}

type Props = { eventId: string; chosen: number | null; result?: EventResult; onOpen: (r: PanelRequest | null) => void };

const VARIANT_LABEL: Record<EventResult['variant'], string> = { good: tx('It went well', 'Berjalan lancar'), bad: tx('It went badly', 'Hasilnya buruk'), unique: tx('A surprise!', 'Kejutan!') };

export function EventCard({ eventId, chosen, result, onOpen }: Props) {
  const state = useGameState();
  const { player } = state;
  const event = findEvent(eventId);
  if (!event) return null;
  // M11: the rival's name and pronouns in the text are tokens ({rival}); fill them for this player.
  const t = (text: string) => castText(state, text);
  const picked = chosen !== null ? event.choices[chosen] : null;

  return (
    <FlowFrame kicker={EVENT_CATEGORY_LABEL[event.category]} title={t(event.title)}>
      <div className="event__tags">
        {event.because && <Chip tone="dark">↩ {t(event.because)}</Chip>}
        {event.trouble && <Chip tone="warn">{term(event.trouble)}</Chip>}
        <span className="small muted">{term(player.niche)} · {term(getTier(player))}</span>
      </div>

      {/* v0.8: the scene where it happens: you, and whoever is in it (data/eventStaging.ts). */}
      <EventScene event={event} chosen={chosen} variant={result?.variant} label={t(event.cast)} />

      <p>{t(event.story)}</p>

      {!picked ? (
        <div className="choices">
          {/* Each choice looks the same: a flat button and its price, so colour never steers the decision (Bible 9.3). */}
          {event.choices.map((choice, i) => {
            const noTime = !slotsAllow(state, choice);
            const locked = noTime || !choiceAvailable(player, choice);
            if (locked && event.hideLocked) return null;
            const need = [noTime ? tx('Not enough free slots today', 'Slot hari ini tidak cukup') : '', choice.requires?.map(term).join(' / '), choice.heatMin !== undefined ? `Heat ${choice.heatMin}+` : '', choice.heatMax !== undefined ? tx(`Heat under ${choice.heatMax + 1}`, `Heat di bawah ${choice.heatMax + 1}`) : ''].filter(Boolean).join(' · ');
            return (
              <div key={choice.label} className="choice">
                <button type="button" className={`btn lg event__choice ${locked ? 'off' : ''}`} disabled={locked} onClick={() => (isNotice(event) ? closeNotice() : chooseEventOption(i))}>{t(choice.label)}</button>
                <span className="hints">
                  {locked ? <span className="stat"><Icon name="lock" size={16} /> {need}</span> : <Cost choice={choice} />}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <>
          <div className="reward hero-panel">
            <span className="section-title">{t(picked.label)}</span>
            {picked.rolled && result && <Chip tone={result.variant === 'bad' ? 'warn' : 'dark'}>? {VARIANT_LABEL[result.variant]}</Chip>}
            <p className="event__outcome">{result?.outcome ?? t(picked.outcome)}</p>
            <ChangeList change={result?.change ?? picked.change} hero />
            {result?.bond && <span className="row small" style={{ gap: 'var(--space-1)' }}><Icon name="duo" size={16} /> {result.bond.up ? tx(`You and ${findPerson(result.bond.who)?.name} are closer now`, `Kamu dan ${findPerson(result.bond.who)?.name} jadi lebih dekat`) : tx(`You and ${findPerson(result.bond.who)?.name} are less close now`, `Kamu dan ${findPerson(result.bond.who)?.name} jadi kurang dekat`)}</span>}
            {picked.clearDebt && <p className="small">{tx('Your debt is gone. You’re back at $0.', 'Utangmu lunas. Saldomu kembali ke $0.')}</p>}
            {(result?.followUp || result?.feedPost) && (
              <span className="row small muted" style={{ gap: 'var(--space-3)' }}>
                {result?.followUp && <span title={tx('What you chose will come back in a later event', 'Pilihanmu akan muncul lagi di event lain')}>↻ {tx('This will come up again', 'Ini akan muncul lagi')}</span>}
                {result?.feedPost && <span title={tx('Your post about this is on Flaunt', 'Post-mu soal ini ada di Flaunt')}><Icon name="flaunt" size={12} /> {tx('You posted about it', 'Kamu posting soal ini')}</span>}
              </span>
            )}
          </div>
          <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <Button variant="primary" onClick={continueAfterEvent}>{tx('Continue', 'Lanjut')}</Button>
            {result?.opensSpecial && (
              <Button variant="secondary" onClick={() => { continueAfterEvent(); onOpen({ id: 'action', tab: 'special' }); }}>
                {tx('Special actions', 'Aksi spesial')}
              </Button>
            )}
          </div>
        </>
      )}
    </FlowFrame>
  );
}
