// ─────────────────────────────────────────────────────────────
// SOCIAL BITS (M11 S2): small pieces the social screens share,
// drawn with the Social v1 package's classes (social.css, scoped
// under .sx): the follow button, the person row, the bond bar.
// ─────────────────────────────────────────────────────────────

import { BOND_LEVELS } from '../../config/socialConfig';
import { Icon } from '../../components/Icon';
import { PersonPic } from '../../character/PersonPic';
import { findCreator } from '../../data/creators';
import { creatorFollowers } from '../../game/feed';
import { toggleFollow } from '../../game/network';
import { tierFor } from '../../game/selectors';
import { follows, isMutual, ME } from '../../game/social';
import type { GameState } from '../../game/types';

/** Follow · Follow back · Following. Unfollowing needs no confirmation (the package; M9-15's five are unchanged). */
export function FollowButton({ state, id, size = 'sm', primary = false }: { state: GameState; id: string; size?: 'sm' | 'lg'; primary?: boolean }) {
  const c = findCreator(id);
  if (!c) return null;
  const on = follows(state, ME, id);
  const back = !on && follows(state, id, ME);
  const cls = on ? 'btn--on' : primary ? 'btn--primary' : '';
  return (
    <button type="button" className={`btn btn--${size} ${cls}`} aria-pressed={on} onClick={() => toggleFollow(id)}>
      <Icon name={on ? 'following' : 'follow'} size={16} />
      {on ? 'Following' : back ? 'Follow back' : 'Follow'}
    </button>
  );
}

export function TierChip({ followers }: { followers: number }) {
  return <span className="chip chip--tier">{tierFor(followers)}</span>;
}

/** A person row: picture, handle, niche, tier, Follows you or Mutual, and the follow button. */
export function PersonRow({ state, id, onOpen }: { state: GameState; id: string; onOpen: (id: string) => void }) {
  const c = findCreator(id);
  if (!c) return null;
  const mutual = isMutual(state, id);
  const followsMe = follows(state, id, ME);
  return (
    <div className="person">
      <button type="button" className="who" onClick={() => onOpen(id)}>
        <PersonPic id={id} />
        <span className="person__main">
          <span className="handle">{c.handle}</span>
          <span className="person__meta">
            <span>{c.niche}</span>
            <TierChip followers={creatorFollowers(state, id)} />
            {mutual ? <span className="chip chip--mutual"><Icon name="mutual" size={16} />Mutual</span> : followsMe ? <span className="chip chip--follows">Follows you</span> : null}
          </span>
        </span>
      </button>
      <FollowButton state={state} id={id} />
    </div>
  );
}

const TICKS: number[] = BOND_LEVELS.slice(0, -1).map((l) => l.min);

/** The bond bar: −100 … +100 with zero always visible; ticks at the level lines (S-D1). */
export function BondBar({ score }: { score: number }) {
  const v = Math.max(-100, Math.min(100, score));
  return (
    <>
      <div className="bond-bar" style={{ ['--v' as string]: v }} role="meter" aria-valuemin={-100} aria-valuemax={100} aria-valuenow={v} aria-label="Bond">
        {TICKS.map((t) => <i key={t} className="bond-bar__tick" style={{ left: `${(t + 100) / 2}%` }} />)}
        {v !== 0 && <i className={`bond-bar__fill bond-bar__fill--${v > 0 ? 'pos' : 'neg'}`} />}
        <i className="bond-bar__zero" />
        <i className="bond-bar__knob" />
      </div>
      <div className="bond-scale"><span>−100</span><span>0</span><span>+100</span></div>
    </>
  );
}

/** The chip style for a level: positive, negative or Stranger. */
export function bondTone(score: number): 'pos' | 'neg' | 'zero' {
  return score >= 5 ? 'pos' : score <= -5 ? 'neg' : 'zero';
}
