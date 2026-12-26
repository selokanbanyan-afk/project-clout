// ─────────────────────────────────────────────────────────────
// EVENT CARD (Bible 4.6, SD 9.10–9.13). Top to bottom:
//   category tag (Scheduled / Stat / Chance) and trouble tag
//   context line: niche · tier
//   the scene (v0.8): the place, you and the cast (EventScene)
//   title and a short story
//   2–4 choices: a verb, with hint chips (arrows, never numbers,
//     except fixed money; ? = rolled, ↻ = books a follow-up)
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
import { EVENT_CATEGORY_LABEL, findEvent } from '../../data/events';
import { chooseEventOption, closeNotice, continueAfterEvent, isNotice } from '../../game/commands';
import { choiceAvailable, choiceHints, getTier } from '../../game/selectors';
import type { EventResult } from '../../game/types';
import { FlowFrame } from '../FlowFrame';
import { EventScene } from './EventScene';
import './EventCard.css';

type Props = { eventId: string; chosen: number | null; result?: EventResult; onOpen: (r: PanelRequest | null) => void };

const VARIANT_LABEL: Record<EventResult['variant'], string> = { good: 'It went well', bad: 'It went badly', unique: 'Something unexpected' };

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
        {event.trouble && <Chip tone="warn">{event.trouble}</Chip>}
        <span className="small muted">{player.niche} · {getTier(player)}</span>
      </div>

      {/* v0.8: the scene where it happens: you, and whoever is in it (data/eventStaging.ts). */}
      <EventScene event={event} chosen={chosen} variant={result?.variant} label={t(event.cast)} />

      <p>{t(event.story)}</p>

      {!picked ? (
        <div className="choices">
          {/* Each choice looks the same: a flat button and its hints, so colour never steers the decision (Bible 9.3). */}
          {event.choices.map((choice, i) => {
            const locked = !choiceAvailable(player, choice);
            if (locked && event.hideLocked) return null;
            const need = [choice.requires?.join(' / '), choice.heatMin !== undefined ? `Heat ${choice.heatMin}+` : '', choice.heatMax !== undefined ? `Heat under ${choice.heatMax + 1}` : ''].filter(Boolean).join(' · ');
            return (
              <div key={choice.label} className="choice">
                <button type="button" className={`btn lg event__choice ${locked ? 'off' : ''}`} disabled={locked} onClick={() => (isNotice(event) ? closeNotice() : chooseEventOption(i))}>{t(choice.label)}</button>
                <span className="hints">
                  {locked ? <span className="stat"><Icon name="lock" size={16} /> {need}</span> : choiceHints(choice).map((h) => <span key={h} className="stat">{h}</span>)}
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
            {picked.clearDebt && <p className="small">Balance back to $0.</p>}
            {(result?.followUp || result?.feedPost) && (
              <span className="row small muted" style={{ gap: 'var(--space-3)' }}>
                {result?.followUp && <span title="What you chose will come back in a later event">↻ This will come up again</span>}
                {result?.feedPost && <span title="Your post about this is on Flaunt"><Icon name="flaunt" size={12} /> You posted about it</span>}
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
