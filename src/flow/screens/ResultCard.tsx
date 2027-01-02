// ─────────────────────────────────────────────────────────────
// RESULT (SD 2.6, 9.2): what an action did. For content, a preview
// of the post as it appears in Flaunt, with likes still climbing
// (the final count lands at the end of the day), a Popular / Viral
// banner, and what changed. The living cost of the slot is listed
// too, so money is never a surprise.
// ─────────────────────────────────────────────────────────────

import { Icon } from '../../components/Icon';
import { PetPic } from '../../character/PetPic';
import { PetBond } from '../../components/PetBond';
import { PET_LOVES, PET_REPLIES, findPet } from '../../data/pets';
import { petName } from '../../game/pets';
import type { PanelRequest } from '../../app/panelTypes';
import { STAR_POP_MS } from '../../config/audioConfig';
import { useGameState } from '../../app/useGameState';
import { PlayerShot } from '../../character/PersonPic';
import { Button } from '../../components/Button';
import { Chip, Stat } from '../../components/Bits';
import { Burst } from '../../components/Burst';
import { ChangeList, RewardChip, useCountUp } from '../../components/ChangeList';
import '../../components/GoalPop.css';
import { SlotNews } from '../../components/SlotChips';
import { actionName, findAction } from '../../data/actions';
import { jobTitle } from '../../data/jobGrades';
import { postPose } from '../../data/look';
import { continueAfterResult } from '../../game/commands';
import { hangoutWaits } from '../../game/hangouts';
import { CliffPicks } from '../../components/CliffPicks';
import { cliffsOpen, seriesEnding } from '../../game/series';
import { getFollowers, getTier, heatArrows, tierProgress } from '../../game/selectors';
import type { ActionResult, GameState } from '../../game/types';
import { formatCompact, formatMoney, formatMoneyChange, formatNumber } from '../../utils/format';
import { FlowFrame } from '../FlowFrame';
import { HangoutBond, HangoutScene, hangoutTitle } from './HangoutScene';
import { PostPicture, hasPicture, placeTags, postPlace } from '../../world/PostPicture';
import { VideoPlayer, playable } from '../../world/VideoPlayer';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

const REACH_BANNER = { ordinary: '', popular: tx('Popular! More people than usual are seeing this', 'Popular! Yang melihat lebih banyak dari biasanya'), viral: tx('VIRAL! Everyone is sharing your post', 'VIRAL! Semua orang membagikan post-mu'), mega: tx('MEGA-VIRAL! The whole internet is watching', 'MEGA-VIRAL! Seisi internet menonton') } as const;

export function ResultCard({ result, onOpen }: { result: ActionResult; onOpen: (r: PanelRequest | null) => void }) {
  const state = useGameState();
  const { post } = result;
  // Only work has a mini-game to skip: an outing or a signed contract pays in full, so nothing is said there.
  const how = result.mode === 'manual' ? ` · Manual${result.twist ? ` · ${result.twist}` : ''}` : ['outing', 'special', 'pet'].includes(findAction(result.actionId)?.kind ?? '') ? '' : ` · ${tx('Automatic · reduced rewards', 'Otomatis · hasil berkurang')}`;
  // The post as Flaunt has it: it remembers the pose, the face and the outfit.
  const shown = state.flaunt.feed.find((p) => p.id === post?.id);
  // The money that actually moved: pay, the slot's living cost and any reward money, in one number.
  const net = result.cash ?? (result.change.money ?? 0) - result.livingCost;
  const moneyLabel = `${tx('Cash change', 'Perubahan uang')}${result.livingCost ? ` (${tx('includes living cost', 'termasuk biaya hidup')} ${formatMoneyChange(-result.livingCost)})` : ''}`;

  // ADR-089: the player picks how this part of a series ends before going on.
  const cliff = Boolean(result.series && cliffsOpen(state));

  // The character on a plain background: shown until the scene's picture is ready, so the card is never empty.
  const plain = post && <PlayerShot look={state.look} outfitIds={shown?.outfitIds} fallback={state.wardrobe.equipped} pose={postPose(shown?.rigPose)} expression={shown?.expression} postId={post.id} />;

  return (
    <FlowFrame
      kicker={result.hangout ? `${result.hangout.date ? tx('Date', 'Kencan') : tx('Hangout', 'Nongkrong')} · ${result.slots.map(term).join(' + ')}` : `${tx('Result', 'Hasil')} · ${result.slots.map(term).join(' + ')}${how}`}
      title={result.hangout ? hangoutTitle(result.hangout) : jobTitle(result.actionId, getTier(state.player), actionName(result.actionId))}
      badge={result.mode === 'auto' || result.hangout ? undefined : <ResultStars stars={result.stars ?? 0} />}
    >
      {/* M11 S4: a hangout or date shows the two of you at the spot. */}
      {result.hangout && <HangoutScene scene={result.hangout} />}
      {/* ADR-122: time with the pet. */}
      {result.pet && <PetMoment pet={result.pet} />}
      {post && (
        <div className="result-post">
          {REACH_BANNER[post.reach] && <div className="result-post__banner">{REACH_BANNER[post.reach]}<Burst kind="confetti" n={post.reach === 'popular' ? 18 : 44} delay={500} /></div>}
          {/* v0.8 (M13-4): the post as it was shot: the place, its light, the pose, the face and the outfit. */}
          <div className="result-post__image">
            {shown && playable(shown) ? <VideoPlayer post={shown} urgent fallback={plain} /> : shown && hasPicture(shown) ? <PostPicture post={shown} urgent fallback={plain} /> : plain}
            {shown && <span className="fz-tags">{placeTags(postPlace(shown)).map((t) => <i key={t}>{t}</i>)}</span>}
          </div>
          <div className="row" style={{ gap: 'var(--space-3)' }} title={tx('Likes keep climbing until the end of the day', 'Likes terus naik sampai hari berakhir')}>
            <PostLikes likes={post.likesShown} reach={post.reach} />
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

      {/* What changed, large on a tinted panel: net cash first, then fans, haters and Heat; rewards as chips. */}
      <div className="hero-panel">
        {result.hangout && !hangoutWaits(result.hangout) && <HangoutBond scene={result.hangout} />}
        {result.petHelped && <span className="small"><Icon name="paw" size={16} /> {tx(`${petName(state, result.petHelped)} helped this post do well`, `${petName(state, result.petHelped)} membantu post ini berhasil`)}</span>}
        {result.pet && <PetBond from={result.pet.from} to={result.pet.to} />}
        {/* v0.9: the numbers count up once the stars have popped (rstar-pop: .15 s + .18 s a star, .45 s each). */}
        <ChangeList change={{ ...result.change, money: net }} moneyLabel={moneyLabel} hero countDelay={result.mode === 'auto' || result.hangout ? 200 : STAR_POP_MS.first + STAR_POP_MS.step * Math.max(0, (result.stars ?? 0) - 1) + STAR_POP_MS.finish} />
        <Growth state={state} fans={result.change.fans ?? 0} haters={result.change.haters ?? 0} />
        {result.tips && <div className="change-row"><Stat icon="money" value={`+${formatMoney(result.tips)} ${tx('in tips', 'dari tip')}`} label={tx('Fans tip your posts while your account is small. From 5K followers, ads pay you instead.', 'Fans memberi tip selama akunmu masih kecil. Mulai 5K followers, kamu dibayar dari iklan.')} tone="good" /></div>}
        {result.adPay && <div className="change-row"><Stat icon="money" value={`+${formatMoney(result.adPay)} ${tx('ad contract', 'kontrak iklan')}`} label={tx('Your ad contract pays for every post while it runs.', 'Kontrak iklanmu membayar tiap post selama masih berlaku.')} tone="good" /></div>}
        {result.heat && result.heat.length > 0 && (
          <div className="change-row">
            {result.heat.map((h, i) => (
              <Stat key={i} icon="heat" value={`${heatArrows(h.points)} ${term(h.trouble)}`} label={`Heat: ${h.label}`} tone="bad" />
            ))}
          </div>
        )}
        {/* ADR-087: what the time of day and the last action did, and what is left for the next slot. */}
        {result.slotNews && <SlotNews news={result.slotNews} big={Boolean(post && post.reach !== 'ordinary')} />}
        {/* Milestone 6: special outcomes, goals, briefs and requests this action finished. */}
        {(result.tierReached || result.news) && (
          <div className="reward-chips">
            {result.tierReached && <Chip tone="dark">{tx('New tier', 'Tier baru')}: {term(result.tierReached)}</Chip>}
            {result.news?.map((n) => <RewardChip key={n} line={n} />)}
          </div>
        )}
      </div>

      {result.series && (cliff ? <CliffPicks /> : result.series.part === 3 && <p className="cliff__end"><q>{seriesEnding(state, result.series.id)}</q></p>)}

      <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        {/* A hangout waits for the player's reaction, a date with the partner for its ending. */}
        <Button variant="primary" onClick={continueAfterResult} disabled={cliff || Boolean(result.hangout && hangoutWaits(result.hangout))}>{tx('Continue', 'Lanjut')}</Button>
        {post && (
          <Button variant="secondary" disabled={cliff} onClick={() => { continueAfterResult(); onOpen({ id: 'flaunt', tab: 'mine' }); }}>
            {tx('See it on Flaunt', 'Lihat di Flaunt')}
          </Button>
        )}
      </div>
    </FlowFrame>
  );
}

/** What the pet thought of it. */
function PetMoment({ pet }: { pet: NonNullable<ActionResult['pet']> }) {
  const state = useGameState();
  const look = state.owned.pets.find((p) => p.species === pet.species) ?? { species: pet.species };
  const line = (pet.loved ? PET_LOVES[findPet(pet.species)!.temper][state.player.day % 3] : PET_REPLIES[pet.way][pet.hated ? 'hated' : 'fine']).split('{pet}').join(petName(state, pet.species));
  return (
    <div className="pet-moment">
      <span className="pet-moment__pic"><PetPic {...look} />{pet.loved && <Burst kind="hearts" n={12} delay={250} />}</span>
      <p>{line}</p>
    </div>
  );
}

/** The post's likes, counting up, with hearts flying off them. */
function PostLikes({ likes, reach }: { likes: number; reach: 'ordinary' | 'popular' | 'viral' | 'mega' }) {
  const shown = useCountUp(likes, 250);
  return (
    <span className="result-likes">
      <Stat icon="heart" value={`${formatCompact(shown)} ▲`} label="Likes" size="big" />
      <Burst kind="hearts" n={{ ordinary: 7, popular: 14, viral: 26, mega: 40 }[reach]} delay={250} />
    </span>
  );
}

/** What the new followers mean: how much closer the next tier is. */
function Growth({ state, fans, haters }: { state: GameState; fans: number; haters: number }) {
  const gained = fans + haters;
  const now = tierProgress(state.player);
  if (gained <= 0 || !now.next) return null;
  const before = tierProgress({ ...state.player, fans: Math.max(0, state.player.fans - fans), haters: Math.max(0, state.player.haters - haters) });
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  // Crossed into a new tier: the bar starts again from the left.
  const was = before.next === now.next ? before.fraction : 0;
  return (
    <div className="grow">
      <span className="grow__row"><span>{formatNumber(getFollowers(state.player))} followers</span><span><b>{formatNumber(now.needed)}</b> {tx('more to become', 'lagi untuk jadi')} {term(now.next)}</span></span>
      <span className="meter"><i style={{ width: pct(now.fraction), ['--was' as string]: pct(was) }} /><i className="was" style={{ width: pct(was) }} /></span>
      <Burst kind="fans" n={Math.min(16, 3 + Math.round(Math.log2(gained + 1)))} delay={700} />
    </div>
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
