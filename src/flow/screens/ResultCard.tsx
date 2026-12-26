// ─────────────────────────────────────────────────────────────
// RESULT (SD 2.6, 9.2): what an action did. For content, a preview
// of the post as it appears in Flaunt, with likes still climbing
// (the final count lands at the end of the day), a Popular / Viral
// banner, and what changed. The living cost of the slot is listed
// too, so money is never a surprise.
// ─────────────────────────────────────────────────────────────

import type { PanelRequest } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { PlayerShot } from '../../character/PersonPic';
import { Button } from '../../components/Button';
import { Chip, Stat } from '../../components/Bits';
import { ChangeList } from '../../components/ChangeList';
import { actionName } from '../../data/actions';
import { continueAfterResult } from '../../game/commands';
import { heatArrows } from '../../game/selectors';
import type { ActionResult } from '../../game/types';
import { formatCompact } from '../../utils/format';
import { FlowFrame } from '../FlowFrame';
import { HangoutScene, hangoutTitle } from './HangoutScene';
import { PostPicture, hasPicture, placeTags, postPlace } from '../../world/PostPicture';
import { VideoPlayer, playable } from '../../world/VideoPlayer';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

const REACH_BANNER = { ordinary: '', popular: tx('Popular!', 'Ramai!'), viral: tx('VIRAL!', 'VIRAL!'), mega: tx('MEGA-VIRAL!', 'VIRAL BANGET!') } as const;

export function ResultCard({ result, onOpen }: { result: ActionResult; onOpen: (r: PanelRequest | null) => void }) {
  const state = useGameState();
  const { post } = result;
  // The post as Flaunt has it: it remembers the pose, the face and the outfit.
  const shown = state.flaunt.feed.find((p) => p.id === post?.id);
  const extra: [string, number][] = result.livingCost ? [[tx('Living cost', 'Biaya hidup'), -result.livingCost]] : [];

  return (
    <FlowFrame
      kicker={result.hangout ? `${result.hangout.date ? tx('Date', 'Kencan') : tx('Hangout', 'Nongkrong')} · ${result.slots.map(term).join(' + ')}` : `${tx('Result', 'Hasil')} · ${result.slots.map(term).join(' + ')} · ${result.mode === 'auto' ? tx('Automatic · reduced rewards', 'Otomatis · hasil berkurang') : `Manual${result.twist ? ` · ${result.twist}` : ''}`}`}
      title={result.hangout ? hangoutTitle(result.hangout) : actionName(result.actionId)}
      badge={result.mode === 'auto' || result.hangout ? undefined : <ResultStars stars={result.stars ?? 0} />}
    >
      {/* M11 S4: a hangout or date shows the two of you at the spot. */}
      {result.hangout && <HangoutScene scene={result.hangout} />}
      {post && (
        <div className="result-post">
          {REACH_BANNER[post.reach] && <div className="result-post__banner">{REACH_BANNER[post.reach]}</div>}
          {/* v0.8 (M13-4): the post as it was shot: the place, its light, the pose, the face and the outfit. */}
          <div className="result-post__image">
            {shown && playable(shown) ? <VideoPlayer post={shown} /> : shown && hasPicture(shown) ? <PostPicture post={shown} /> : <PlayerShot look={state.look} outfitIds={shown?.outfitIds} fallback={state.wardrobe.equipped} pose={shown?.rigPose} expression={shown?.expression} postId={post.id} />}
            {shown && <span className="fz-tags">{placeTags(postPlace(shown)).map((t) => <i key={t}>{t}</i>)}</span>}
          </div>
          <div className="row" style={{ gap: 'var(--space-3)' }} title={tx('Likes keep climbing until the end of the day', 'Likes terus naik sampai hari berakhir')}>
            <Stat icon="heart" value={`${formatCompact(post.likesShown)} ▲`} label={tx('Likes, still climbing', 'Likes, masih naik')} />
            {post.views && <Stat icon="views" value={formatCompact(post.views)} label="Views" />}
            <Stat icon="comment" value={formatCompact(post.commentCount ?? post.comments.length)} label={tx('Comments', 'Komentar')} />
            {post.trendTag && <span className="post__tag">{post.trendTag}</span>}
          </div>
        </div>
      )}

      {result.pull && (
        <div className={`reveal rarity--${result.pull.rarity.toLowerCase()}`}>
          <strong>{result.pull.name}</strong>
          <span className="small">{term(result.pull.rarity)}{result.pull.duplicate ? tx(` · +${result.pull.tokens} tokens`, ` · +${result.pull.tokens} token`) : ''}</span>
        </div>
      )}

      <ChangeList change={result.change} extra={extra} />
      {result.heat && result.heat.length > 0 && (
        <div className="change-row">
          {result.heat.map((h, i) => (
            <Stat key={i} icon="heat" value={`${heatArrows(h.points)} ${term(h.trouble)}`} label={`Heat: ${h.label}`} tone="bad" />
          ))}
        </div>
      )}
      {result.tierReached && <p><Chip tone="dark">{tx('New tier', 'Tier baru')}: {term(result.tierReached)}</Chip></p>}
      {/* Milestone 6: special outcomes, goals, briefs and requests this action finished. */}
      {result.news && <ul className="small" style={{ margin: 0, paddingLeft: '1.2em' }}>{result.news.map((n) => <li key={n}>{n}</li>)}</ul>}

      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        {/* A date with the partner waits for its ending before moving on. */}
        <Button variant="primary" onClick={continueAfterResult} disabled={Boolean(result.hangout?.endings && !result.hangout.ending)}>{tx('Continue', 'Lanjut')}</Button>
        {post && (
          <Button variant="secondary" onClick={() => { continueAfterResult(); onOpen({ id: 'flaunt', tab: 'mine' }); }}>
            {tx('See it on Flaunt', 'Lihat di Flaunt')}
          </Button>
        )}
      </div>
    </FlowFrame>
  );
}

const STAR_WORDS = [tx('Missed it', 'Meleset'), tx('Good', 'Bagus'), tx('Great', 'Keren'), tx('Perfect!', 'Sempurna!')] as const;

/** The mini-game's stars, large, at the right of the result's title bar. */
function ResultStars({ stars }: { stars: number }) {
  const n = Math.max(0, Math.min(3, stars));
  return (
    <div className={`rstars rstars--${n}`} role="img" aria-label={tx(`${n} of 3 stars`, `${n} dari 3 bintang`)}>
      <div className="rstars__row" aria-hidden="true">
        {[0, 1, 2].map((i) => <span key={i} className={`rstar ${i < n ? 'on' : ''}`} style={{ ['--i' as string]: i }}>★</span>)}
      </div>
      <span className="rstars__word">{STAR_WORDS[n]}</span>
    </div>
  );
}
