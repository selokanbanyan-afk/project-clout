// ─────────────────────────────────────────────────────────────
// SLOT CHIPS (v0.9, ADR-087): the pictures of slots that matter.
//   <SlotStrip />   above the Action list: what this time of day is good
//                   at, and what the last action left
//   <SlotNews />    on a result: what helped, and what is left for next
// Words: data/slots.ts. Rules: game/slots.ts.
// ─────────────────────────────────────────────────────────────

import { CARRIES, NIGHT_WORDS, SLOT_MOODS } from '../data/slots';
import { carryName, carryNow, moodNow } from '../game/slots';
import { slotsLeft } from '../game/selectors';
import type { ActionResult, GameState } from '../game/types';
import { useFirstTime } from './FirstTime';
import { Icon, type IconName } from './Icon';
import './SlotChips.css';
import { tx } from '../text/language';

type ChipProps = { icon: IconName; name: string; does?: string; tone?: 'mood' | 'carry' | 'good' | 'bad'; /** Shown darkened with a lock, and why. */ locked?: string };

function SlotChip({ icon, name, does, tone = 'mood', locked }: ChipProps) {
  return (
    <span className={`slot-chip slot-chip--${tone} ${locked ? 'is-locked' : ''}`} title={`${name}${locked || does ? `: ${locked ?? does}` : ''}`}>
      <span className="slot-chip__icon"><Icon name={locked ? 'lock' : icon} size={16} /></span>
      <span className="slot-chip__text"><b>{name}</b>{(locked || does) && <small>{locked ?? does}</small>}</span>
    </span>
  );
}

export function SlotStrip({ state }: { state: GameState }) {
  const mood = moodNow(state);
  const carry = carryNow(state);
  const on = slotsLeft(state) > 0;
  useFirstTime(on && mood && 'mood');
  useFirstTime(on && carry && `carry:${carry.kind}`);
  if (!mood || slotsLeft(state) < 1) return null;
  return (
    <div className="slot-strip" data-tut="slot.now" aria-label={tx('This slot', 'Slot ini')}>
      <SlotChip key={mood} icon={SLOT_MOODS[mood].icon} name={SLOT_MOODS[mood].name} does={SLOT_MOODS[mood].does} />
      {carry && <SlotChip key={carry.kind} tone="carry" icon={CARRIES[carry.kind].icon} name={carryName(carry)} does={CARRIES[carry.kind].next} />}
    </div>
  );
}

export function SlotNews({ news, big = false }: { news: NonNullable<ActionResult['slotNews']>; /** The post went Popular or better. */ big?: boolean }) {
  const { mood, night, used, left } = news;
  if (!mood && !used && !left) return null;
  return (
    <div className="slot-news">
      {mood && <SlotChip icon={SLOT_MOODS[mood].icon} name={night ? NIGHT_WORDS[night === 'flop' && big ? 'both' : night] : SLOT_MOODS[mood].name} tone={night === 'flop' ? 'bad' : 'good'} />}
      {used && <SlotChip icon={CARRIES[used.kind].icon} name={carryName(used)} does={CARRIES[used.kind].did} tone="good" />}
      {left && (
        <span className="slot-news__next">
          <span className="small muted">{tx('Next slot', 'Slot berikutnya')}</span>
          <SlotChip tone="carry" icon={CARRIES[left.kind].icon} name={carryName(left)} does={CARRIES[left.kind].next} locked={left.again ? tx(`Again on Day ${left.again}`, `Bisa lagi Hari ${left.again}`) : undefined} />
        </span>
      )}
    </div>
  );
}
