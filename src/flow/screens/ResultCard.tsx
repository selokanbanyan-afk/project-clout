// ─────────────────────────────────────────────────────────────
// RESULT (SD 2.6, 9.2): what an action did. For content, a preview
// of the post as it appears in Flaunt, with likes still climbing
// (the final count lands at the end of the day), a Popular / Viral
// banner, and what changed. The living cost of the slot is listed
// too, so money is never a surprise.
// ─────────────────────────────────────────────────────────────

import type { PanelRequest } from '../../app/panelTypes';
import { STAR_POP_MS } from '../../config/audioConfig';
import { useGameState } from '../../app/useGameState';
import { PlayerShot } from '../../character/PersonPic';
import { Button } from '../../components/Button';
import { Chip, Stat } from '../../components/Bits';
import { ChangeList, RewardChip } from '../../components/ChangeList';
import { SlotNews } from '../../components/SlotChips';
import { actionName } from '../../data/actions';
import { jobTitle } from '../../data/jobGrades';
import { postPose } from '../../data/look';
import { continueAfterResult } from '../../game/commands';
import { hangoutWaits } from '../../game/hangouts';
import { CliffPicks } from '../../components/CliffPicks';
import { cliffsOpen, seriesEnding } from '../../game/series';
import { getTier, heatArrows } from '../../game/selectors';
import type { ActionResult } from '../../game/types';
import { formatCompact, formatMoneyChange } from '../../utils/format';
import { FlowFrame } from '../FlowFrame';
import { HangoutBond, HangoutScene, hangoutTitle } from './HangoutScene';
import { PostPicture, hasPicture, placeTags, postPlace } from '../../world/PostPicture';
import { VideoPlayer, playable } from '../../world/VideoPlayer';

const REACH_BANNER = { ordinary: '', popular: 'Popular!', viral: 'VIRAL!', mega: 'MEGA-VIRAL!' } as const;

export function ResultCard({ result, onOpen }: { result: ActionResult; onOpen: (r: PanelRequest | null) => void }) {
  const state = useGameState();
  const { post } = result;
  // The post as Flaunt has it: it remembers the pose, the face and the outfit.
  const shown = state.flaunt.feed.find((p) => p.id === post?.id);
  // The money that actually moved: pay, the slot's living cost and any reward money, in one number.
  const net = result.cash ?? (result.change.money ?? 0) - result.livingCost;
  const moneyLabel = `Cash change${result.livingCost ? ` (includes living cost ${formatMoneyChange(-result.livingCost)})` : ''}`;

  // ADR-089: the player picks how this part of a series ends before going on.
  const cliff = Boolean(result.series && cliffsOpen(state));

  // The character on a plain background: shown until the scene's picture is ready, so the card is never empty.
  const plain = post && <PlayerShot look={state.look} outfitIds={shown?.outfitIds} fallback={state.wardrobe.equipped} pose={postPose(shown?.rigPose)} expression={shown?.expression} postId={post.id} />;

  return (
    <FlowFrame
      kicker={result.hangout ? `${result.hangout.date ? 'Date' : 'Hangout'} · ${result.slots.join(' + ')}` : `Result · ${result.slots.join(' + ')} · ${result.mode === 'auto' ? 'Automatic · reduced rewards' : `Manual${result.twist ? ` · ${result.twist}` : ''}`}`}
      title={result.hangout ? hangoutTitle(result.hangout) : jobTitle(result.actionId, getTier(state.player), actionName(result.actionId))}
      badge={result.mode === 'auto' || result.hangout ? undefined : <ResultStars stars={result.stars ?? 0} />}
    >
      {/* M11 S4: a hangout or date shows the two of you at the spot. */}
      {result.hangout && <HangoutScene scene={result.hangout} />}
      {post && (
        <div className="result-post">
          {REACH_BANNER[post.reach] && <div className="result-post__banner">{REACH_BANNER[post.reach]}</div>}
          {/* v0.8 (M13-4): the post as it was shot: the place, its light, the pose, the face and the outfit. */}
          <div className="result-post__image">
            {shown && playable(shown) ? <VideoPlayer post={shown} urgent fallback={plain} /> : shown && hasPicture(shown) ? <PostPicture post={shown} urgent fallback={plain} /> : plain}
            {shown && <span className="fz-tags">{placeTags(postPlace(shown)).map((t) => <i key={t}>{t}</i>)}</span>}
          </div>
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

      {/* What changed, large on a tinted panel: net cash first, then fans, haters and Heat; rewards as chips. */}
      <div className="hero-panel">
        {result.hangout && !hangoutWaits(result.hangout) && <HangoutBond scene={result.hangout} />}
        {/* v0.9: the numbers count up once the stars have popped (rstar-pop: .15 s + .18 s a star, .45 s each). */}
        <ChangeList change={{ ...result.change, money: net }} moneyLabel={moneyLabel} hero countDelay={result.mode === 'auto' || result.hangout ? 200 : STAR_POP_MS.first + STAR_POP_MS.step * Math.max(0, (result.stars ?? 0) - 1) + STAR_POP_MS.finish} />
        {result.heat && result.heat.length > 0 && (
          <div className="change-row">
            {result.heat.map((h, i) => (
              <Stat key={i} icon="heat" value={`${heatArrows(h.points)} ${h.trouble}`} label={`Heat: ${h.label}`} tone="bad" />
            ))}
          </div>
        )}
        {/* ADR-087: what the time of day and the last action did, and what is left for the next slot. */}
        {result.slotNews && <SlotNews news={result.slotNews} big={Boolean(post && post.reach !== 'ordinary')} />}
        {/* Milestone 6: special outcomes, goals, briefs and requests this action finished. */}
        {(result.tierReached || result.news) && (
          <div className="reward-chips">
            {result.tierReached && <Chip tone="dark">New tier: {result.tierReached}</Chip>}
            {result.news?.map((n) => <RewardChip key={n} line={n} />)}
          </div>
        )}
      </div>

      {result.series && (cliff ? <CliffPicks /> : result.series.part === 3 && <p className="cliff__end"><q>{seriesEnding(state, result.series.id)}</q></p>)}

      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        {/* A hangout waits for the player's reaction, a date with the partner for its ending. */}
        <Button variant="primary" onClick={continueAfterResult} disabled={cliff || Boolean(result.hangout && hangoutWaits(result.hangout))}>Continue</Button>
        {post && (
          <Button variant="secondary" disabled={cliff} onClick={() => { continueAfterResult(); onOpen({ id: 'flaunt', tab: 'mine' }); }}>
            Open in Flaunt
          </Button>
        )}
      </div>
    </FlowFrame>
  );
}

const STAR_WORDS = ['Missed it', 'Good', 'Great', 'Perfect!'] as const;

/** The mini-game's stars, large, at the right of the result's title bar. */
function ResultStars({ stars }: { stars: number }) {
  const n = Math.max(0, Math.min(3, stars));
  return (
    <div className={`rstars rstars--${n}`} role="img" aria-label={`${n} of 3 stars`}>
      <div className="rstars__row" aria-hidden="true">
        {[0, 1, 2].map((i) => <span key={i} className={`rstar ${i < n ? 'on' : ''}`} style={{ ['--i' as string]: i }}>★</span>)}
      </div>
      <span className="rstars__word">{STAR_WORDS[n]}</span>
    </div>
  );
}
