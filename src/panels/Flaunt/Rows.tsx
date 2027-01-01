// ─────────────────────────────────────────────────────────────
// FLAUNT ROWS: the one row every list in Flaunt uses (people, messages,
// offers, activity, the trend), so they all have the same height, the same
// picture size and the same button size. Change it here and every list follows.
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { term } from '../../text/terms';
import type { ReactNode } from 'react';
import { Icon, type IconName } from '../../components/Icon';
import { PersonPic } from '../../character/PersonPic';
import { findCreator } from '../../data/creators';
import { creatorFollowers } from '../../game/feed';
import { toggleFollow } from '../../game/network';
import { tierFor } from '../../game/selectors';
import { follows, isMutual, ME } from '../../game/social';
import type { GameState } from '../../game/types';

type RowProps = {
  pic: ReactNode; title: ReactNode; sub: ReactNode;
  onOpen?: () => void; end?: ReactNode; tone?: 'new' | 'quiet' | 'wrap'; tip?: string;
  /** A target for Brian's tutorial (data-tut). */ tut?: string;
};

export function Row({ pic, title, sub, onOpen, end, tone, tip, tut }: RowProps) {
  const body = <>{pic}<span className="fz-row__text"><b>{title}</b><span>{sub}</span></span></>;
  return (
    <div className={`fz-row ${tone ? `fz-row--${tone}` : ''}`} title={tip} data-tut={tut}>
      {onOpen ? <button type="button" className="fz-row__main" onClick={onOpen}>{body}</button> : <div className="fz-row__main">{body}</div>}
      {end && <div className="fz-row__end">{end}</div>}
    </div>
  );
}

/** A round picture made of an icon or a letter, the same size as a person's picture. */
export function Badge({ icon, letter }: { icon?: IconName; letter?: string }) {
  return <span className="fz-badge" aria-hidden="true">{icon ? <Icon name={icon} size={16} /> : letter}</span>;
}

type ActProps = { children: ReactNode; onClick: () => void; kind?: 'main' | 'plain' | 'on'; disabled?: boolean; tip?: string };

/** The button at the end of a row: always the same width. */
export function Act({ children, onClick, kind = 'plain', disabled, tip }: ActProps) {
  return <button type="button" className={`fz-btn fz-btn--${kind}`} onClick={onClick} disabled={disabled} title={tip}>{children}</button>;
}

export function Follow({ state, id }: { state: GameState; id: string }) {
  const on = follows(state, ME, id);
  const back = follows(state, id, ME);
  return <span className="fz-follow" data-tut={on ? undefined : 'flaunt.follow'}><Act kind={on ? 'on' : back ? 'main' : 'plain'} onClick={() => toggleFollow(id)}>{on ? tx('Following', 'Following') : back ? tx('Follow back', 'Follow balik') : tx('Follow', 'Follow')}</Act></span>;
}

/** A creator. `why` replaces the usual second line ("Followed by @…"). */
export function PersonRow({ state, id, onOpen, why }: { state: GameState; id: string; onOpen: (id: string) => void; why?: string }) {
  const c = findCreator(id);
  if (!c) return null;
  const tie = isMutual(state, id) ? tx('Mutual', 'Mutual') : follows(state, id, ME) ? tx('Follows you', 'Follow kamu') : term(c.niche);
  return <Row pic={<PersonPic id={id} />} title={c.handle} sub={`${term(tierFor(creatorFollowers(state, id)))} · ${why ?? tie}`} onOpen={() => onOpen(id)} end={<Follow state={state} id={id} />} />;
}

/** Two or three views of one screen, side by side (never a new screen). */
export function Switch<T extends string>({ options, value, onChange, label }: { options: { key: T; label: string; count?: number }[]; value: T; onChange: (k: T) => void; label: string }) {
  return (
    <div className="fz-switch" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.key} type="button" role="tab" aria-selected={value === o.key} className={value === o.key ? 'is-on' : ''} onClick={() => onChange(o.key)}>
          {o.label}{o.count ? <i>{o.count}</i> : null}
        </button>
      ))}
    </div>
  );
}

export function Empty({ title, line, children }: { title: string; line: string; children?: ReactNode }) {
  return <div className="fz-empty"><b>{title}</b><span>{line}</span>{children}</div>;
}
