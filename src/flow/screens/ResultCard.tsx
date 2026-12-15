// ─────────────────────────────────────────────────────────────
// RESULT (SD 2.6, 9.2): what an action did. For content, a preview
// of the post as it appears in Flaunt, with likes still climbing
// (the final count lands at the end of the day), a Popular / Viral
// banner, and what changed. The living cost of the slot is listed
// too, so money is never a surprise.
// ─────────────────────────────────────────────────────────────

import type { PanelRequest } from '../../app/panelTypes';
import { Button } from '../../components/Button';
import { Chip, Stat } from '../../components/Bits';
import { ChangeList } from '../../components/ChangeList';
import { actionName } from '../../data/actions';
import { continueAfterResult } from '../../game/commands';
import { heatArrows } from '../../game/selectors';
import type { ActionResult } from '../../game/types';
import { formatCompact } from '../../utils/format';
import { FlowFrame } from '../FlowFrame';

const REACH_BANNER = { ordinary: '', popular: 'Popular!', viral: 'VIRAL!', mega: 'MEGA-VIRAL!' } as const;

export function ResultCard({ result, onOpen }: { result: ActionResult; onOpen: (r: PanelRequest | null) => void }) {
  const { post } = result;
  const extra: [string, number][] = result.livingCost ? [['Living cost', -result.livingCost]] : [];

  return (
    <FlowFrame kicker={`Result · ${result.slots.join(' + ')} · ${result.mode === 'auto' ? 'Automatic · reduced rewards' : `${'★'.repeat(result.stars ?? 0)}${'☆'.repeat(3 - (result.stars ?? 0))}${result.twist ? ` · ${result.twist}` : ''}`}`} title={actionName(result.actionId)}>
      {post && (
        <div className="result-post">
          {REACH_BANNER[post.reach] && <div className="result-post__banner">{REACH_BANNER[post.reach]}</div>}
          <div className="result-post__image" />
          <div className="row" style={{ gap: 'var(--space-3)' }} title="Likes keep climbing until the end of the day">
            <Stat icon="heart" value={`${formatCompact(post.likesShown)} ▲`} label="Likes (climbing)" />
            {post.views && <Stat icon="views" value={formatCompact(post.views)} label="Views" />}
            <Stat icon="comment" value={formatCompact(post.commentCount ?? post.comments.length)} label="Comments" />
            {post.trendTag && <span className="post__tag">{post.trendTag}</span>}
          </div>
        </div>
      )}

      {result.pull && (
        <div className={`reveal rarity--${result.pull.rarity.toLowerCase()}`}>
          <strong>{result.pull.name}</strong>
          <span className="small">{result.pull.rarity}{result.pull.duplicate ? ` · +${result.pull.tokens} tokens` : ''}</span>
        </div>
      )}

      <ChangeList change={result.change} extra={extra} />
      {result.heat && result.heat.length > 0 && (
        <div className="change-row">
          {result.heat.map((h, i) => (
            <Stat key={i} icon="heat" value={`${heatArrows(h.points)} ${h.trouble}`} label={`Heat: ${h.label}`} tone="bad" />
          ))}
        </div>
      )}
      {result.tierReached && <p><Chip tone="dark">New tier: {result.tierReached}</Chip></p>}
      {/* Milestone 6: special outcomes, goals, briefs and requests this action finished. */}
      {result.news && <ul className="small" style={{ margin: 0, paddingLeft: '1.2em' }}>{result.news.map((n) => <li key={n}>{n}</li>)}</ul>}

      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        <Button variant="primary" onClick={continueAfterResult}>Continue</Button>
        {post && (
          <Button variant="secondary" onClick={() => { continueAfterResult(); onOpen({ id: 'flaunt', tab: 'mine' }); }}>
            Open in Flaunt
          </Button>
        )}
      </div>
    </FlowFrame>
  );
}
