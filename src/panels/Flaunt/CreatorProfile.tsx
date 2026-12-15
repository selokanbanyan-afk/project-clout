// A creator's profile (SD 2.8–2.9): niche, reputation, followers,
// rapport with the player, and their posts. Liking their posts
// builds rapport up to Mutual; Friend needs a collab or an event.

import { useGameState } from '../../app/useGameState';
import { Chip, Stat } from '../../components/Bits';
import { Icon } from '../../components/Icon';
import { findCreator } from '../../data/creators';
import { collabOdds, requestCollab } from '../../game/flaunt';
import { rapportLevel } from '../../game/selectors';
import { formatCompact } from '../../utils/format';
import { creatorFollowers } from './flauntHelpers';

type Props = { creatorId: string; onBack: () => void; onOpenPost: (id: string) => void };

export function CreatorProfile({ creatorId, onBack, onOpenPost }: Props) {
  const state = useGameState();
  const creator = findCreator(creatorId);
  if (!creator) return null;
  const points = state.flaunt.rapport[creator.id] ?? 0;
  const level = rapportLevel(points);
  const posts = state.flaunt.feed.filter((p) => p.author === creator.id).reverse();
  const odds = collabOdds(state, creator.id);
  const ready = state.flaunt.collab?.creatorId === creator.id && state.flaunt.collab.untilDay >= state.player.day;

  return (
    <div className="flaunt__detail">
      <button type="button" className="text-button" onClick={onBack}>← Back</button>
      <div className="flaunt__profile-head">
        <span className="post__avatar post__avatar--big" aria-hidden="true">{creator.handle.slice(1, 2).toUpperCase()}</span>
        <div className="stack" style={{ gap: 2 }}>
          <strong>{creator.handle}</strong>
          <span className="small">
            {creator.niche} · {creator.repBand} {creator.isRival && <Chip tone="warn">Rival</Chip>}
          </span>
          <Stat icon="followers" value={formatCompact(creatorFollowers(state, creator.id))} label="Followers" tone="muted" />
        </div>
      </div>
      <p className="small">{creator.bio}</p>

      <div className="reward">
        <span className="section-title">Rapport · {level}</span>
        <div className="meter" title="Stranger 0 · Mutual 5 (likes, max +1 a day) · Friend 15 (a collab, or siding with them in an event)">
          <span style={{ width: `${Math.min(100, (points / 15) * 100)}%` }} />
          <i style={{ left: `${(5 / 15) * 100}%` }} />
        </div>
        {ready ? (
          <span className="small"><strong>Collab agreed.</strong> Make it from the Action tab by Day {state.flaunt.collab!.untilDay}.</span>
        ) : (
          <span className="row" style={{ gap: 'var(--space-2)' }}>
            <button type="button" className="post__btn" disabled={!odds.allowed} onClick={() => requestCollab(creator.id)} title={odds.allowed ? 'Asking uses no slot' : odds.reason}>
              {!odds.allowed && <Icon name="lock" size={12} />} Ask to collab
            </button>
            <span className="small muted">{odds.allowed ? `They may say no (${Math.round(odds.decline * 100)}%: Heat and haters raise it)` : odds.reason}</span>
          </span>
        )}
      </div>

      <h3 className="section-title">Posts</h3>
      <div className="flaunt__grid">
        {posts.map((p) => (
          <button key={p.id} type="button" className="flaunt__tile" onClick={() => onOpenPost(p.id)}>
            <Stat icon="heart" value={formatCompact(p.likes)} label="Likes" />
          </button>
        ))}
      </div>
    </div>
  );
}
