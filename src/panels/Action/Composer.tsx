// ─────────────────────────────────────────────────────────────
// POST COMPOSER (SD 1.3), in two steps:
//
//   Step 1 · Content type: the list of content types, each with its
//            Automatic estimate (D-04). Clicking a row opens step 2
//            (Manual). Each row also has Automatic ("Reduced rewards"):
//            posts right away with random, Heat-free settings
//            (game/autoPost.ts), skipping step 2. Short video is
//            Automatic only for now (D-07).
//   Step 2 · Customise (v0.9, like a camera app): the Studio on the
//            left becomes the post's preview; on phones, where the
//            Studio is covered, the composer has its own preview at
//            the top. Under it, a row of tools (Place, Pose, Face,
//            Vibe, Outfit and those this type uses) and the open
//            tool's tray of pictures (ShootTools.tsx). The dice picks
//            for you. Then the Manual estimate and CREATE (plays the
//            mini-game).
//
// The trend is NOT a setting (D-02). Trend compatibility comes from
// the content type, the outfit style and the location; the pose is
// cosmetic. Choices that fit today's trend carry its #tag.
// Estimates and results both come from game/performance.ts.
// ─────────────────────────────────────────────────────────────

import { petCaption } from '../../data/pets';
import { petName, starOf } from '../../game/pets';
import { miniGameName } from '../../data/minigames';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DAY_SLOTS } from '../../config/gameConfig';
import type { FeedPost } from '../../data/feed';
import './shoot.css';
import { useScrollTopOn } from '../../utils/scrollTop';
import type { PanelRequest } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Open, Stat } from '../../components/Bits';
import { SlotStrip } from '../../components/SlotChips';
import { Icon } from '../../components/Icon';
import { contentCaption, playerClipSeed } from '../../data/videoClips';
import { CONTENT, type ContentDef, type ToneId } from '../../data/actions';
import { findClothing } from '../../data/clothing';
import { findBrand } from '../../data/creators';
import { findCreator } from '../../data/creators';
import { findLocation } from '../../data/locations';
import { poseName } from '../../data/look';
import { EXPRESSIONS } from '../../data/character';
import { ComposerScene } from '../../world/ComposerScene';
import { setStudioPreview } from '../../app/studioPreview';
import { findNiche } from '../../data/niches';
import { topicsFor } from '../../data/trends';
import { findBoxTier } from '../../data/van';
import { useFirstTime } from '../../components/FirstTime';
import { autoOptions, safePicks } from '../../game/autoPost';
import { findMove, moveOptions, movesFor } from '../../data/contentMoves';
import { DEFAULT_OPTIONS, startAction, tutorialSignal } from '../../game/commands';
import { boxToFilm } from '../../game/shopping';
import { assessPost, type Assessment } from '../../game/performance';
import { acceptedOffers, activeContracts, fanTips, heatArrows, contentLock, slotsLeft, adContractNow, adContractPay, type ContentLock } from '../../game/selectors';
import type { ComposerOptions, GameState } from '../../game/types';
import { BackButton, useBackKey } from '../../components/BackButton';
import { clearComposerDraft, composerDraft, saveComposerDraft } from './composerDraft';
import { CONTENT_ICON } from './actionIcons';
import { SeriesCard } from './SeriesCard';
import { estimatesSeen } from '../../game/staff';
import type { EstimatePart } from '../../config/economyConfig';
import { carriesSeries, partFor, partProblem, seriesCaption, seriesTitle } from '../../game/series';
import { useHelpTopic } from '../../components/partTopic';
import { opensStepwise, partOpen } from '../../game/features';
import { ToolDock, Tray, TrendMeter, shootTools, type ToolId } from './ShootTools';
import { formatPercent, formatRange } from '../../utils/format';
import { itemName } from '../../text/items';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

type ComposerProps = {
  onCommitted: () => void;
  onOpen: (request: PanelRequest | null) => void;
};

/** The content of the player's own niches and what anybody can make; what can be posted now comes first, locked ones after, greyed (ADR-096). */
function contentList(state: GameState): ContentDef[] {
  const mine = (c: ContentDef) => !c.niche || c.niche === state.player.niche || c.niche === state.player.niche2;
  const stuck = (c: ContentDef) => (contentLock(state, c) ? 2 : c.slots > slotsLeft(state) ? 1 : 0);
  return CONTENT.filter(mine).sort((a, b) => stuck(a) - stuck(b));
}

/** Where a locked content type can be sorted out. */
const LOCK_FIX: Record<NonNullable<ContentLock['fix']>, PanelRequest> = {
  van: { id: 'map', store: 'van' }, creators: { id: 'flaunt', tab: 'discover' }, offers: { id: 'flaunt', tab: 'offers' },
};

/** Why a content type can't be posted right now (null = it can). */
function blockedReason(state: GameState, content: ContentDef, offerId?: string): string | null {
  const lock = contentLock(state, content);
  if (lock) return lock.why;
  if (content.slots > slotsLeft(state)) return tx('Not enough slots', 'Slot tidak cukup');
  if (content.id === 'gifted') {
    const offer = acceptedOffers(state).find((o) => o.id === offerId);
    if (offer?.giftItemId && !Object.values(state.wardrobe.equipped).includes(offer.giftItemId)) return tx(`Wear the ${findClothing(offer.giftItemId)?.name}`, `Pakai ${findClothing(offer.giftItemId)?.name}`);
  }
  return null;
}

export function Composer({ onCommitted, onOpen }: ComposerProps) {
  const state = useGameState();
  // v0.9: a draft left for Style (Change outfit) reopens on step 2 (composerDraft.ts).
  const [contentId, setContentId] = useState<string | null>(() => composerDraft(state.player.day, state.day.slotIndex)?.contentId ?? null);
  const picked = CONTENT.find((c) => c.id === contentId);
  const content = picked && !contentLock(state, picked) ? picked : undefined;
  // Step 2 (and back to step 1) starts at the top.
  const mark = useRef<HTMLSpanElement>(null);
  useScrollTopOn(mark, contentId);

  if (!content) return <><span ref={mark} hidden /><ContentPicker onPick={setContentId} onCommitted={onCommitted} onOpen={onOpen} /></>;
  return <><span ref={mark} hidden /><Customize key={content.id} content={content} onBack={() => { clearComposerDraft(); setContentId(null); }} onCommitted={onCommitted} onOpen={onOpen} /></>;
}

// ── Step 1: content type ──

function ContentPicker({ onPick, onCommitted, onOpen }: { onPick: (id: string) => void; onCommitted: () => void; onOpen: (r: PanelRequest | null) => void }) {
  const state = useGameState();
  const niche = findNiche(state.player.niche);
  const sees = estimatesSeen(state);
  const firstOffer = acceptedOffers(state)[0]?.id;
  const firstContract = activeContracts(state)[0]?.id;

  return (
    <>
      {partOpen(state, 'series') && <SeriesCard onStart={(id, options) => { saveComposerDraft({ contentId: id, options, day: state.player.day, slot: state.day.slotIndex }); onPick(id); }} />}
      {/* The Action list as on the design boards: a row opens the composer; Auto-post is the row's secondary. */}
      <ul className="rows" aria-label={tx('Content type', 'Jenis konten')}>
        {contentList(state).map((c) => {
          const lock = contentLock(state, c);
          const offerFor = c.id === 'brand-deal' ? firstContract : firstOffer;
          const blocked = blockedReason(state, c, offerFor);
          const autoOnly = c.manual === false;
          // Auto-post picks the place, topic, pose and tone itself (never anything with Heat); the estimate is for those picks.
          const picks = autoOptions(state, c, { ...DEFAULT_OPTIONS, offerId: offerFor });
          const auto = lock ? null : assessPost(state, c.id, picks, { kind: 'auto' });
          const fit = niche.affinity[c.affinityKind];
          if (lock) {
            const face = (
              <>
                <span className="arow__pic"><Icon name={CONTENT_ICON[c.id] ?? 'star'} size={32} /></span>
                <span className="nm"><Icon name="lock" size={16} />{c.name}</span>
                <span className="meta"><span className="stat">{lock.why}{lock.fix && ' ›'}</span></span>
              </>
            );
            // One the player can sort out now opens the place to do it; Back returns here.
            const fix = lock.fix && LOCK_FIX[lock.fix];
            return (
              <li key={c.id} className={`arow lock ${fix ? 'lock--go' : ''}`} data-tut={`action.content.${c.id}`} title={`${c.description} ${lock.why}.`}>
                {fix ? <button type="button" className="arow__open" onClick={() => onOpen({ ...fix, from: { id: 'action', tab: 'content' } })}>{face}</button> : face}
              </li>
            );
          }
          return (
            <li key={c.id} className="arow" data-tut={`action.content.${c.id}`}>
              <button
                type="button"
                className="arow__open"
                onClick={() => onPick(c.id)}
                disabled={autoOnly}
                title={autoOnly ? `${c.description} ${tx('Auto-post only for now.', 'Untuk sekarang cuma bisa Auto-post.')}` : c.description}
              >
                <span className="arow__pic"><Icon name={CONTENT_ICON[c.id] ?? 'star'} size={32} /></span>
                <span className={`nm ${autoOnly ? 'nm--plain' : ''}`}>
                  {c.name}
                  {auto?.trend.tag && auto.trend.content && <span className="chip go" title={tx('Fits today\'s trend', 'Cocok dengan tren hari ini')}>{tx('#Trend', '#Tren')}</span>}
                </span>
                <span className="meta">
                  <span className="stat" title={`${tx('Fits your niche', 'Cocok dengan niche-mu')}: ${fit}/3`}><span className="fit">{[1, 2, 3].map((n) => <i key={n} className={n <= fit ? 'on' : ''} />)}</span></span>
                  <span className="stat"><Icon name="slot" size={16} /><b>{c.slots}<span className="w-word"> {c.slots === 1 ? 'slot' : tx('slots', 'slot')}</span></b></span>
                  {auto && sees.includes('fans') && <span className="stat fans" title={tx('Fans you might get with Auto-post', 'Perkiraan fans kalau pakai Auto-post')}><Icon name="fan" size={16} /><span className="w-word">Fans </span><b className="up">+{formatRange(auto.range.fans)}</b></span>}
                  {auto && <span className="stat likes" title={tx('Likes you might get with Auto-post', 'Perkiraan likes kalau pakai Auto-post')}><Icon name="heart" size={16} /><b>{formatRange(auto.range.likes)}</b></span>}
                  {autoOnly && <span className="stat">{tx('Auto-post only', 'Cuma Auto-post')}</span>}
                  {c.id === 'unboxing' && <span className="stat">{itemName(findBoxTier(boxToFilm(state) ?? '').name)}</span>}
                </span>
              </button>
              <span className="go">
                <button
                  type="button"
                  className={`btn sm ${blocked ? 'off' : ''}`}
                  disabled={Boolean(blocked)}
                  title={blocked ?? tx('Posts right away with a random place, look and caption. No mini-game, smaller results.', 'Langsung diposting dengan tempat, gaya, dan caption acak. Tanpa mini-game, hasilnya lebih kecil.')}
                  onClick={() => {
                    onCommitted();
                    startAction(c.id, 'auto', picks);
                  }}
                >
                  Auto-post
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      <div className="note"><Icon name="info" size={16} /><span>{tx('Pick one to set up your post. Auto-post skips setup and the mini-game, for smaller results.', 'Pilih satu untuk mengatur post. Auto-post melewati itu dan mini-game, tapi hasilnya lebih kecil.')}</span></div>
    </>
  );
}

// ── Step 2: customise ──

type CustomizeProps = { content: ContentDef; onBack: () => void; onCommitted: () => void; onOpen: (r: PanelRequest | null) => void };

function Customize({ content, onBack, onCommitted, onOpen }: CustomizeProps) {
  const state = useGameState();
  useFirstTime(Boolean(state.trend.tag) && 'trend');
  // ADR-106: the vibe and the outfit are new on day 2 (nothing to say to someone who had them all along).
  useFirstTime(opensStepwise(state) && partOpen(state, 'look') && 'look');
  useHelpTopic(partOpen(state, 'look') ? 'look' : null);
  // Gifted posts use accepted one-off offers; Brand deal posts use running contracts (Milestone 5).
  const offers = content.id === 'brand-deal' ? activeContracts(state) : acceptedOffers(state);
  const kept = composerDraft(state.player.day, state.day.slotIndex);
  const resume = kept?.contentId === content.id ? kept : null;
  const [options, setOptions] = useState<ComposerOptions>(() => {
    // A video, stream or collab starts on its first choice (data/contentMoves.ts).
    const first = movesFor(content.id)?.moves[0];
    const start = first ? moveOptions(first) : {};
    if (resume) return first && !findMove(content.id, resume.options.move) ? { ...resume.options, ...start } : resume.options;
    return { ...DEFAULT_OPTIONS, ...start, offerId: offers[0]?.id, boxId: content.id === 'unboxing' ? boxToFilm(state) ?? undefined : undefined, topic: content.options.includes('topic') ? topicsFor(content.niche ?? state.player.niche, content.topics)[0] : undefined };
  });
  const [spins, setSpins] = useState(0);
  const set = (change: Partial<ComposerOptions>) => setOptions((o) => ({ ...o, ...change, ...(change.location && change.location !== 'home' ? { withPet: false } : {}) }));

  const estimate = assessPost(state, content.id, options, { kind: 'manual' });
  const match = estimate.trend;
  // ADR-089: this post is a part of a series: it has its caption, and what the part needs must fit.
  const part = carriesSeries(content) ? partFor(state, options) : undefined;
  const blocked = blockedReason(state, content, options.offerId) ?? (part ? partProblem(state, part, options) : null);

  const location = findLocation(options.location);
  const tools = shootTools(state, content, options, match);
  const [toolId, setTool] = useState<ToolId>((resume?.tool as ToolId | undefined) ?? (content.id === 'unboxing' ? 'box' : 'place'));
  const tool = tools.find((t) => t.id === toolId) ?? tools[0];
  // v0.9: the draft follows every choice, so leaving for Style (or closing) and coming back keeps it.
  useEffect(() => {
    saveComposerDraft({ contentId: content.id, options, tool: tool.id, day: state.player.day, slot: state.day.slotIndex });
  }, [content.id, options, tool.id, state.player.day, state.day.slotIndex]);
  // Escape goes back to the list, like "‹ Content".
  useBackKey(true, onBack);
  const rigPose = options.rigPose ?? 'stand';
  const expression = options.expression ?? 'calm';
  const offer = offers.find((o) => o.id === options.offerId);
  // A video's three captions follow what it shows (its clip, data/videoClips.ts); a picture's follow the place.
  const placeCaption = (tone: ToneId) => contentCaption({ actionId: content.id, video: Boolean(content.views) || content.id === 'livestream', niche: state.player.niche, at: location.id, seed: playerClipSeed(state.player.day, state.day.slotIndex), move: options.move }, tone);
  const star = starOf(state, content.id, options);
  const caption = part ? seriesCaption(state, part)
    : content.id === 'gifted' && offer ? tx(`thank you ${findBrand(offer.brandId)?.name}!! i actually love it 💖`, `makasih ${findBrand(offer.brandId)?.name}!! beneran suka 💖`)
    : content.id === 'brand-deal' && offer ? tx(`they pay me but i'd say it anyway 🫶 #ad ${findBrand(offer.brandId)?.name}`, `dibayar sih, tapi emang bagus 🫶 #ad ${findBrand(offer.brandId)?.name}`)
    : star ? petCaption(petName(state, star.species), state.player.day)
    : placeCaption(options.tone);
  const ownCaption = Boolean(part || star) || (content.id === 'gifted' || content.id === 'brand-deal') && Boolean(offer);

  // v0.8: a video post being composed plays in the preview: a draft of the post (its place, action, day and
  // slot decide its clip, data/videoClips.ts).
  const isVideo = Boolean(content.views) || content.id === 'livestream';
  const draft = useMemo<FeedPost | undefined>(() => (isVideo ? {
    id: 'draft', author: 'player', kind: content.id === 'livestream' ? 'stream' : 'video', day: state.player.day,
    slot: DAY_SLOTS[Math.min(state.day.slotIndex, DAY_SLOTS.length - 1)], caption, likes: 0, reach: 'ordinary', comments: [],
    actionId: content.id, move: options.move, shot: { at: options.location }, partner: content.id === 'collab' ? state.flaunt.collab?.creatorId : undefined,
  } : undefined), [isVideo, content.id, state.player.day, state.day.slotIndex, caption, options.location, options.move, state.flaunt.collab?.creatorId]);

  // The Studio shows this post while the composer is open.
  useEffect(() => {
    setStudioPreview({ location: options.location, pose: rigPose, expression, label: location.name, video: draft, withPet: Boolean(star) });
  }, [Boolean(star), options.location, rigPose, expression, location.name, draft]);
  useEffect(() => () => setStudioPreview(null), []);
  // M13: Brian's tutorial notices the composer opening (D1-3).
  useEffect(() => { tutorialSignal('open:composer'); }, []);

  /** The dice: everything about the post at random, without anything that adds Heat. A part of a series keeps what it needs. */
  function surprise() {
    const picks = safePicks(state, content, Math.random);
    set(part ? { ...picks, location: options.location, tone: options.tone } : picks);
    setSpins((n) => n + 1);
  }

  function create() {
    // The draft stays until the post is made: "Back out" of the mini-game returns to it. It belongs to this day and
    // slot, so making the post (which spends the slot) ends it by itself.
    tutorialSignal('create');
    onCommitted();
    startAction(content.id, 'manual', options);
  }

  return (
    <div className="composer composer--shoot">
      <div className="composer__head">
        <BackButton to={tx('Content', 'Konten')} onBack={onBack} />
        <Icon name={CONTENT_ICON[content.id] ?? 'star'} size={16} />
        <strong title={part ? seriesTitle(state, part.def) : undefined}>{part ? tx(`Part ${part.part}/3`, `Bagian ${part.part}/3`) : content.name}</strong>
        <Stat icon="slot" value={content.slots} label={tx('Slots', 'Slot')} tone="muted" />
        <button type="button" className="shoot-dice" onClick={surprise} title={tx('Surprise me: a random place, topic, look and caption, without Heat', 'Pilihkan acak: tempat, topik, gaya, dan caption, tanpa Heat')} aria-label={tx('Surprise me', 'Pilihkan acak')}>
          <span key={spins} className={spins ? 'is-rolling' : ''}><Icon name="dice" size={32} /></span>
        </button>
      </div>

      {/* Phones: the Studio is covered by this sheet, so the preview sits here (decision B10). */}
      <div className="composer__stage" aria-label={tx('Post preview', 'Pratinjau post')}>
        {/* ADR-088: what this slot is good at lies on the picture here, so the choices keep the room. */}
        <SlotStrip state={state} />
        <ComposerScene location={options.location} label={`${location.name}: ${tx('your character', 'karaktermu')}, ${findMove(content.id, options.move)?.name ?? poseName(rigPose)}, ${EXPRESSIONS.find((e) => e.id === expression)?.name ?? ''}`} pose={rigPose} expression={expression} video={draft} withPet={Boolean(star)} />
      </div>

      <TrendMeter state={state} match={match} contentId={content.id} />

      {/* v0.9: like a camera app: one row of tools, and the open tool's tray of pictures (ShootTools.tsx). */}
      <ToolDock tools={tools} active={tool.id} onPick={setTool} />
      <div key={tool.id} className="shoot-tray" role="tabpanel" aria-label={tool.name}>
        <Tray
          tool={tool.id} state={state} content={content} options={options} set={set} offers={offers}
          captionFor={(tone) => (ownCaption ? caption : placeCaption(tone))} ownCaption={ownCaption} onOpen={onOpen}
        />
      </div>

      {content.id === 'collab' && state.flaunt.collab && (
        <p className="small">{tx('Collab with', 'Collab dengan')} <strong>{findCreator(state.flaunt.collab.creatorId)?.handle}</strong>. {tx('You become friends when you post it.', 'Setelah diposting, kalian jadi teman.')}</p>
      )}

      {/* The estimate and CREATE stay at the sheet's foot while the options scroll. */}
      <div className="composer__foot">
        {/* Manual estimate (D-04): the range covers every Perfect Shot result, 1★ to 3★ */}
        <EstimateRow sees={estimatesSeen(state)} estimate={estimate} tips={content.id === 'gifted' || content.id === 'brand-deal' ? undefined : [fanTips(state, 1), fanTips(state, 3)]} ad={(() => { const c = content.id === 'gifted' || content.id === 'brand-deal' ? undefined : adContractNow(state); return c && adContractPay(state, c.id); })()} />

        {blocked && <p className="action-notice small">{blocked}</p>}

        <button type="button" className="create-btn" data-tut="composer.create" disabled={Boolean(blocked)} onClick={create} title={`Mini-game: ${miniGameName(content.miniGame)}`}>
          <Icon name="camera" size={32} /> {tx('Create', 'Buat')}
        </button>
      </div>

      <Open>Which content types and locations suit which trends, how they add up, and every location's numbers are placeholders (config/contentConfig.ts, data/locations.ts). {findLocation('park').name} and {findLocation('thrift').name} are examples.</Open>
    </div>
  );
}

/** The estimate row and, under it, the factors that moved it. */
function EstimateRow({ sees, estimate, tips, ad }: { /** What the player's Manager can tell (ADR-105): likes only without one. */ sees: EstimatePart[]; estimate: Assessment; /** What the ad contract pays for an ordinary post. */ ad?: number; /** What fans tip for one star and for three; 0 once ads pay. */ tips?: [number, number] }) {
  const heatTotal = estimate.heat.reduce((sum, h) => sum + h.points, 0);
  const viral = estimate.chances.viral;
  const on = (part: EstimatePart) => sees.includes(part);
  return (
    <div className="estimate" aria-live="polite" title={tx('Just an estimate. Popular and Viral posts can beat these numbers.', 'Cuma perkiraan. Post yang Popular atau Viral bisa melewati angka ini.')}>
      <span className="section-title">{tx('What to expect', 'Perkiraan hasil')}</span>
      <div className="estimate__row">
        <Stat icon="heart" value={formatRange(estimate.range.likes)} label={tx('Likes', 'Likes')} />
        {on('fans') && <Stat icon="fan" value={`+${formatRange(estimate.range.fans)}`} label="Fans" tone="good" />}
        {on('haters') && <Stat icon="hater" value={`+${formatRange(estimate.range.haters)}`} label="Haters" tone="bad" />}
        {on('views') && estimate.range.views && <Stat icon="views" value={formatRange(estimate.range.views)} label={tx('Views', 'Views')} />}
        {on('viral') && <Stat icon="viral" value={viral[0] === viral[1] ? formatPercent(viral[0]) : `${formatPercent(viral[0])}–${formatPercent(viral[1])}`} label={tx(`Chance to go viral. Three stars raise it. Popular: ${formatPercent(estimate.chances.popular[0])}`, `Peluang viral. Bintang tiga menaikkannya. Popular: ${formatPercent(estimate.chances.popular[0])}`)} />}
        {on('money') && tips && tips[1] > 0 && <Stat icon="money" value={`+$${tips[0]}–${tips[1]}`} label={tx('Tips from fans. More stars, more tips.', 'Tip dari fans. Makin banyak bintang, makin besar tip-nya.')} tone="good" />}
        {on('money') && ad ? <Stat icon="money" value={`+$${ad.toLocaleString('en-US')}`} label={tx('From your ad contract, for a normal post.', 'Dari kontrak iklanmu, untuk post biasa.')} tone="good" /> : null}
        {on('heat') && heatTotal > 0 && <Stat icon="heat" value={heatArrows(heatTotal)} label={`Heat: ${estimate.heat.map((h) => `${h.label} (${term(h.trouble)})`).join(', ')}`} tone="bad" />}
      </div>
      {!on('why') && <span className="estimate__more small muted"><Icon name="lock" size={16} /> {on('fans') ? tx('More with a better manager', 'Lebih lengkap dengan manajer yang lebih bagus') : tx('More with a manager', 'Lebih lengkap dengan manajer')}</span>}
      {on('why') && <details className="estimate__why">
        <summary title={tx('What affects these numbers', 'Yang memengaruhi angka ini')} aria-label={tx('What affects these numbers', 'Yang memengaruhi angka ini')}><Icon name="info" size={16} /></summary>
        <ul className="small">
          {estimate.factors.map((f) => (
            <li key={f.id}>
              {f.label} <strong>×{f.value.toFixed(2)}</strong> <span className="muted">{f.acts === 'discovery' ? tx('new audience', 'orang baru') : f.acts === 'followers' ? tx('new followers', 'followers baru') : tx('whole post', 'semua hasil')}</span>
            </li>
          ))}
        </ul>
      </details>}
    </div>
  );
}
