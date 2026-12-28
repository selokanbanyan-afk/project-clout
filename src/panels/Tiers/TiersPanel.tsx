// ─────────────────────────────────────────────────────────────
// TIERS (v0.9, ADR-104; lead, Dec 28): the follower tiers as a ladder,
// the highest on top. Each step: its name and size, what it opens, and
// the biggest account in it (data/tierStars.ts) with how many followers
// the player still needs to pass them. Opens at the player's own step.
// Opened from the Followers well, the Profile and the Goals.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from 'react';
import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { PersonPic } from '../../character/PersonPic';
import { Avatar } from '../../components/Avatar';
import { GoalBar } from '../../components/GoalBar';
import { Icon } from '../../components/Icon';
import { FOLLOWER_TIERS, type TierName } from '../../config/gameConfig';
import { TIER_STARS } from '../../data/tierStars';
import { creatorFollowers } from '../../game/feed';
import { getFollowers, getTier } from '../../game/selectors';
import { rivalPerson } from '../../game/social';
import { formatCompact, formatNumber } from '../../utils/format';
import { tx } from '../../text/language';
import { term } from '../../text/terms';
import './Tiers.css';

export function TiersPanel(_: PanelProps) {
  const state = useGameState();
  const mine = getFollowers(state.player);
  const tier = getTier(state.player);
  const at = FOLLOWER_TIERS.findIndex((t) => t.name === tier);
  const here = useRef<HTMLLIElement>(null);
  useEffect(() => { here.current?.scrollIntoView({ block: 'center' }); }, []);
  return (
    <div className="stack" style={{ gap: 'var(--space-3)' }}>
      <p className="small" style={{ margin: 0 }}>{tx('Reach the next number of followers to move up. Every tier opens new things, and has one account bigger than all the others.', 'Capai jumlah followers berikutnya untuk naik. Tiap tier membuka hal baru, dan punya satu akun yang paling besar.')}</p>
      <ol className="ladder">
        {FOLLOWER_TIERS.map((t, i) => ({ t, i })).reverse().map(({ t, i }) => {
          const next = FOLLOWER_TIERS[i + 1];
          return (
            <li key={t.name} ref={i === at ? here : undefined} className={`rung ${i === at ? 'is-here' : i < at ? 'is-done' : 'is-ahead'}`} data-tier={t.name} aria-current={i === at ? 'step' : undefined}>
              <span className="rung__badge" aria-hidden="true">{i < at ? <Icon name="check" size={16} /> : i + 1}</span>
              <div className="rung__body">
                <header><h3>{term(t.name)}</h3><b className="num">{next ? `${formatCompact(t.minFollowers)}–${formatCompact(next.minFollowers)}` : `${formatCompact(t.minFollowers)}+`}</b></header>
                {i === at && (
                  <div className="rung__me">
                    <Avatar avatar={state.player.avatar} size={40} />
                    <span><b>{tx('You', 'Kamu')} · {formatNumber(mine)}</b>
                      {next && <GoalBar value={mine - t.minFollowers} target={next.minFollowers - t.minFollowers} />}
                      {next && <span className="small">{tx(`${formatNumber(next.minFollowers - mine)} more to ${term(next.name)}`, `${formatNumber(next.minFollowers - mine)} lagi ke ${term(next.name)}`)}</span>}
                    </span>
                  </div>
                )}
                <p className="rung__opens small"><Icon name={i <= at ? 'check' : 'lock'} size={16} /><span>{t.opens}</span></p>
                <Star tier={t.name} mine={mine} />
                {i === at && <Rival name={rivalPerson(state).name} id={rivalPerson(state).id} theirs={creatorFollowers(state, rivalPerson(state).id)} mine={mine} />}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Star({ tier, mine }: { tier: TierName; mine: number }) {
  const star = TIER_STARS[tier];
  const passed = mine > star.followers;
  return (
    <div className={`rung__star ${passed ? 'is-passed' : ''}`}>
      <PersonPic id={star.id} />
      <span className="rung__who">
        <span className="small muted">{tx('Biggest here', 'Terbesar di sini')}</span>
        <b>{star.name} <span className="muted">{star.handle}</span></b>
        <span className="small">{star.known}</span>
      </span>
      <span className="rung__count"><b className="num">{formatCompact(star.followers)}</b><span className="small">{passed ? tx('Passed', 'Terlewati') : tx(`${formatCompact(star.followers - mine + 1)} to pass`, `${formatCompact(star.followers - mine + 1)} lagi`)}</span></span>
    </div>
  );
}

/** The player's own rival, who grows along with them. */
function Rival({ name, id, theirs, mine }: { name: string; id: string; theirs: number; mine: number }) {
  if (theirs <= 0) return null;
  return (
    <div className={`rung__star ${mine > theirs ? 'is-passed' : ''}`}>
      <PersonPic id={id} />
      <span className="rung__who"><span className="small muted">{tx('Your rival', 'Rivalmu')}</span><b>{name}</b><span className="small">{tx('Grows when you grow', 'Ikut naik kalau kamu naik')}</span></span>
      <span className="rung__count"><b className="num">{formatCompact(theirs)}</b><span className="small">{mine > theirs ? tx('Behind you', 'Di belakangmu') : tx('Ahead of you', 'Di depanmu')}</span></span>
    </div>
  );
}
