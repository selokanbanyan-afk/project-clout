// ─────────────────────────────────────────────────────────────
// EVENT CARD (Bible 4.6, SD 9.10–9.13). Top to bottom:
//   category tag (Scheduled / Stat / Chance) and trouble tag
//   context line: niche · tier
//   cast art (placeholder) with the player's expression
//   title and a short story
//   2–4 choices: a verb, with hint chips (arrows, never numbers,
//     except fixed money; ? = rolled, ↻ = books a follow-up)
//   at most one locked choice, greyed, with its requirement
// After choosing: the outcome and what changed.
// ─────────────────────────────────────────────────────────────

import type { PanelRequest } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip } from '../../components/Bits';
import { Button } from '../../components/Button';
import { ChangeList } from '../../components/ChangeList';
import { Icon } from '../../components/Icon';
import { EVENT_CATEGORY_LABEL, findEvent } from '../../data/events';
import { chooseEventOption, continueAfterEvent } from '../../game/commands';
import { choiceAvailable, choiceHints, getTier } from '../../game/selectors';
import type { EventResult } from '../../game/types';
import { FlowFrame } from '../FlowFrame';
import './EventCard.css';

type Props = { eventId: string; chosen: number | null; result?: EventResult; onOpen: (r: PanelRequest | null) => void };

const VARIANT_LABEL: Record<EventResult['variant'], string> = { good: 'It went well', bad: 'It went badly', unique: 'Something unexpected' };

export function EventCard({ eventId, chosen, result, onOpen }: Props) {
  const { player } = useGameState();
  const event = findEvent(eventId);
  if (!event) return null;
  const picked = chosen !== null ? event.choices[chosen] : null;

  return (
    <FlowFrame kicker={`${EVENT_CATEGORY_LABEL[event.category]} event`} title={event.title}>
      <div className="event__tags">
        <Chip tone="dark">{EVENT_CATEGORY_LABEL[event.category]}</Chip>
        {event.trouble && <Chip tone="warn">{event.trouble}</Chip>}
        <span className="small muted">{player.niche} · {getTier(player)}</span>
      </div>

      <div className="event__art">
        <span className="event__cast">{event.cast}</span>
        <span className="event__face" title="Your expression">{picked ? '' : event.expression}</span>
      </div>

      <p>{event.story}</p>

      {!picked ? (
        <div className="event__choices">
          {event.choices.map((choice, i) => {
            const locked = !choiceAvailable(player, choice);
            if (locked && event.hideLocked) return null;
            const need = [choice.requires?.join(' / '), choice.heatMin !== undefined ? `Heat ${choice.heatMin}+` : '', choice.heatMax !== undefined ? `Heat under ${choice.heatMax + 1}` : ''].filter(Boolean).join(' · ');
            return (
              <button key={choice.label} type="button" className={`event__choice ${locked ? 'is-locked' : ''}`} disabled={locked} onClick={() => chooseEventOption(i)}>
                <strong>{choice.label}</strong>
                <span className="event__hints">
                  {locked ? <span className="row" style={{ gap: 4 }}><Icon name="lock" size={12} /> {need}</span> : choiceHints(choice).map((h) => <span key={h} className="event__hint">{h}</span>)}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <div className="reward">
            <span className="section-title">{picked.label}</span>
            {picked.rolled && result && <Chip tone={result.variant === 'bad' ? 'warn' : 'dark'}>? {VARIANT_LABEL[result.variant]}</Chip>}
            <p>{result?.outcome ?? picked.outcome}</p>
            <ChangeList change={result?.change ?? picked.change} />
            {picked.clearDebt && <p className="small">Balance back to $0.</p>}
            {(result?.followUp || result?.feedPost) && (
              <span className="row small muted" style={{ gap: 'var(--space-3)' }}>
                {result?.followUp && <span title="Something will follow">↻ To be continued</span>}
                {result?.feedPost && <span title="Posted to the Flaunt feed"><Icon name="flaunt" size={12} /> In the feed</span>}
              </span>
            )}
          </div>
          <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            <Button variant="primary" onClick={continueAfterEvent}>Continue</Button>
            {result?.opensSpecial && (
              <Button variant="secondary" onClick={() => { continueAfterEvent(); onOpen({ id: 'action', tab: 'special' }); }}>
                Special actions
              </Button>
            )}
          </div>
        </>
      )}
    </FlowFrame>
  );
}
