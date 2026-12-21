// ─────────────────────────────────────────────────────────────
// POST COMPOSER (SD 1.3), in two steps:
//
//   Step 1 · Content type: the list of content types, each with its
//            Automatic estimate (D-04). Clicking a row opens step 2
//            (Manual). Each row also has Automatic ("Reduced rewards"):
//            posts right away with the default settings Neutral ·
//            Stand · Home, skipping step 2 (D-01). Short video is
//            Automatic only for now (D-07).
//   Step 2 · Customise (M10 expansion): the Studio on the left becomes
//            the post's preview (the location's placeholder backdrop
//            and the character in the chosen pose and expression);
//            on phones, where the Studio is covered, the composer has
//            its own preview at the top. On the right: location,
//            pose (one button per family, each click the next pose),
//            expression, outfit, caption (three per place, one per
//            tone, v0.8), sound and offer (those this type uses), the Manual
//            estimate, and CREATE (plays the mini-game).
//
// The trend is NOT a setting (D-02). Trend compatibility comes from
// the content type, the outfit style and the location; the pose is
// cosmetic. Choices that fit today's trend carry its #tag.
// Estimates and results both come from game/performance.ts.
// ─────────────────────────────────────────────────────────────

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { DAY_SLOTS } from '../../config/gameConfig';
import type { FeedPost } from '../../data/feed';
import { useScrollTopOn } from '../../utils/scrollTop';
import type { PanelRequest } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Open, Segmented, Stat } from '../../components/Bits';
import { Icon } from '../../components/Icon';
import { SOUND } from '../../config/contentConfig';
import { contentCaption, playerClipSeed } from '../../data/videoClips';
import { CAPTION_TONES, CONTENT, type ContentDef, type ToneId } from '../../data/actions';
import { findClothing } from '../../data/clothing';
import { findBrand } from '../../data/creators';
import { findCreator } from '../../data/creators';
import { LOCATIONS, LOCATION_GROUPS, findLocation, reachArrows, type LocationGroup } from '../../data/locations';
import { POSE_FAMILIES, poseFamily, poseName } from '../../data/look';
import { EXPRESSIONS } from '../../data/character';
import { ComposerScene } from '../../world/ComposerScene';
import { setStudioPreview } from '../../app/studioPreview';
import { findNiche } from '../../data/niches';
import { TOPIC_HEAT, topicsFor } from '../../data/trends';
import { findBoxTier } from '../../data/van';
import { DEFAULT_OPTIONS, startAction, tutorialSignal } from '../../game/commands';
import { assessPost, type Assessment } from '../../game/performance';
import { acceptedOffers, activeContracts, describeRequirements, heatArrows, locationFitsTrend, poseFitsTrend, trendTopic, contentRequirements, meetsRequirements, outfitStyle, slotsLeft, nextTrendDay } from '../../game/selectors';
import type { ComposerOptions, GameState } from '../../game/types';
import { BackButton, useBackKey } from '../../components/BackButton';
import { clearComposerDraft, composerDraft, saveComposerDraft } from './composerDraft';
import { formatPercent, formatRange } from '../../utils/format';

type ComposerProps = {
  onCommitted: () => void;
  onOpen: (request: PanelRequest | null) => void;
};

/** Content types the player can see right now (gifted posts and unboxing appear when available). */
function visibleContent(state: GameState): ContentDef[] {
  return CONTENT.filter((c) => {
    if (c.conditional === 'gifted') return acceptedOffers(state).length > 0;
    if (c.conditional === 'unboxing') return Boolean(state.van.toFilm);
    // v0.5: a niche's own content action shows only to that niche (or a secondary niche).
    if (c.niche) return c.niche === state.player.niche || c.niche === state.player.niche2;
    return true;
  });
}

/** Why a content type can't be posted right now (null = it can). */
function blockedReason(state: GameState, content: ContentDef, offerId?: string): string | null {
  if (!meetsRequirements(state.player, contentRequirements(state.player, content))) return describeRequirements(contentRequirements(state.player, content));
  if (content.slots > slotsLeft(state)) return 'Not enough slots';
  if (content.id === 'collab' && !(state.flaunt.collab && state.flaunt.collab.untilDay >= state.player.day)) return 'Ask a creator in Flaunt first (Acquainted or Friend)';
  if (content.id === 'brand-deal' && !activeContracts(state).some((o) => o.id === offerId)) return 'Sign a brand contract in Flaunt → Inbox → Offers first';
  if (content.id === 'gifted') {
    const offer = acceptedOffers(state).find((o) => o.id === offerId);
    if (offer?.giftItemId && !Object.values(state.wardrobe.equipped).includes(offer.giftItemId)) return `Wear the ${findClothing(offer.giftItemId)?.name}`;
  }
  return null;
}

export function Composer({ onCommitted, onOpen }: ComposerProps) {
  const state = useGameState();
  // v0.9: a draft left for Style (Change outfit) reopens on step 2 (composerDraft.ts).
  const [contentId, setContentId] = useState<string | null>(() => composerDraft(state.player.day, state.day.slotIndex)?.contentId ?? null);
  const content = visibleContent(state).find((c) => c.id === contentId);
  // Step 2 (and back to step 1) starts at the top.
  const mark = useRef<HTMLSpanElement>(null);
  useScrollTopOn(mark, contentId);

  if (!content) return <><span ref={mark} hidden /><ContentPicker onPick={setContentId} onCommitted={onCommitted} /></>;
  return <><span ref={mark} hidden /><Customise key={content.id} content={content} onBack={() => { clearComposerDraft(); setContentId(null); }} onCommitted={onCommitted} onOpen={onOpen} /></>;
}

// ── Step 1: content type ──

function ContentPicker({ onPick, onCommitted }: { onPick: (id: string) => void; onCommitted: () => void }) {
  const state = useGameState();
  const niche = findNiche(state.player.niche);
  const firstOffer = acceptedOffers(state)[0]?.id;
  const firstContract = activeContracts(state)[0]?.id;

  return (
    <>
      {/* The Action list as on the design boards: a row opens the composer; Auto-post is the row's secondary. */}
      <ul className="rows" aria-label="Content type">
        {visibleContent(state).map((c) => {
          const requires = contentRequirements(state.player, c);
          const locked = !meetsRequirements(state.player, requires);
          const offerFor = c.id === 'brand-deal' ? firstContract : firstOffer;
          const blocked = blockedReason(state, c, offerFor);
          const autoOnly = c.manual === false;
          const auto = locked ? null : assessPost(state, c.id, { ...DEFAULT_OPTIONS, offerId: offerFor }, { kind: 'auto' });
          const fit = niche.affinity[c.affinityKind];
          if (locked) {
            return (
              <li key={c.id} className="arow lock" data-tut={`action.content.${c.id}`} title={`Needs ${describeRequirements(requires)}`}>
                <span className="nm"><Icon name="lock" size={16} />{c.name}</span>
                <span className="meta"><span className="stat">Unlocks at {describeRequirements(requires)}</span></span>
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
                title={autoOnly ? `${c.description} Auto-post only for now: its mini-game is still to be designed.` : `${c.description} Open it to set up the post and play it.`}
              >
                <span className={`nm ${autoOnly ? 'nm--plain' : ''}`}>
                  {c.name}
                  {auto?.trend.content && <span className="chip go">Trend match</span>}
                </span>
                <span className="meta">
                  <span className="stat" title={`Niche affinity: ${fit} of 3`}>Fit <span className="fit">{[1, 2, 3].map((n) => <i key={n} className={n <= fit ? 'on' : ''} />)}</span></span>
                  <span className="stat"><Icon name="slot" size={16} /><b>{c.slots}<span className="w-word"> slot{c.slots === 1 ? '' : 's'}</span></b></span>
                  {auto && <span className="stat fans" title="Fans (Auto-post estimate)"><Icon name="fan" size={16} /><span className="w-word">Fans </span><b className="up">+{formatRange(auto.range.fans)}</b></span>}
                  {auto && <span className="stat" title="Likes (Auto-post estimate)"><Icon name="heart" size={16} /><b>{formatRange(auto.range.likes)}</b></span>}
                  {autoOnly && <span className="stat">Auto-post only</span>}
                  {c.conditional === 'unboxing' && state.van.toFilm && <span className="stat">{findBoxTier(state.van.toFilm).name}</span>}
                </span>
              </button>
              <span className="go">
                <button
                  type="button"
                  className={`btn sm ${blocked ? 'off' : ''}`}
                  disabled={Boolean(blocked)}
                  title={blocked ?? 'Post now with default settings, for a smaller result'}
                  onClick={() => {
                    onCommitted();
                    startAction(c.id, 'auto', { ...DEFAULT_OPTIONS, offerId: offerFor });
                  }}
                >
                  Auto-post
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      <div className="note"><Icon name="info" size={16} /><span>Tap a row to set up the post and play it. Auto-post skips the mini-game for a smaller result.</span></div>
    </>
  );
}

/**
 * A trend tag on any choice that fits today's trend. It stays inside its box; a tag too long for it
 * waits, scrolls to show its end, waits, and comes back (still when motion is Off).
 */
function TrendTag({ tag }: { tag: string }) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);
  useLayoutEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const measure = () => setShift(Math.max(0, Math.ceil(i.scrollWidth - o.clientWidth + 2)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    return () => ro.disconnect();
  }, [tag]);
  const style = shift ? ({ '--shift': `-${shift}px`, '--dur': `${(4 + shift / 15).toFixed(1)}s` } as CSSProperties) : undefined;
  return <span ref={outer} className={`trend-tag ${shift ? 'is-long' : ''}`} style={style} title={`${tag}: fits today's trend`}><span ref={inner} className="trend-tag__text">{tag}</span></span>;
}

// ── Step 2: customise ──

type CustomiseProps = { content: ContentDef; onBack: () => void; onCommitted: () => void; onOpen: (r: PanelRequest | null) => void };

function Customise({ content, onBack, onCommitted, onOpen }: CustomiseProps) {
  const state = useGameState();
  // Gifted posts use accepted one-off offers; Brand deal posts use running contracts (Milestone 5).
  const offers = content.id === 'brand-deal' ? activeContracts(state) : acceptedOffers(state);
  const kept = composerDraft(state.player.day, state.day.slotIndex);
  const resume = kept?.contentId === content.id ? kept : null;
  const [options, setOptions] = useState<ComposerOptions>(() => resume?.options ?? { ...DEFAULT_OPTIONS, offerId: offers[0]?.id, topic: content.options.includes('topic') ? topicsFor(content.niche ?? state.player.niche)[0] : undefined });
  const set = (change: Partial<ComposerOptions>) => setOptions((o) => ({ ...o, ...change }));

  const locations = LOCATIONS.filter((l) => !l.needs || content.options.includes(l.needs));
  const estimate = assessPost(state, content.id, options, { kind: 'manual' });
  const match = estimate.trend;
  const tag = `#${state.trend.tag}`;
  const style = outfitStyle(state);
  const blocked = blockedReason(state, content, options.offerId);

  const location = findLocation(options.location);
  const groups = LOCATION_GROUPS.filter((g) => locations.some((l) => l.group === g.id));
  const [group, setGroup] = useState<LocationGroup>(resume?.group ?? location.group);
  // v0.9: the draft follows every choice, so leaving for Style (or closing) and coming back keeps it.
  useEffect(() => {
    saveComposerDraft({ contentId: content.id, options, group, day: state.player.day, slot: state.day.slotIndex });
  }, [content.id, options, group, state.player.day, state.day.slotIndex]);
  // Escape goes back to the list, like "‹ Content".
  useBackKey(true, onBack);
  const shown = locations.filter((l) => l.group === group);
  const rigPose = options.rigPose ?? 'stand';
  const expression = options.expression ?? 'calm';
  const family = poseFamily(rigPose);
  const offer = offers.find((o) => o.id === options.offerId);
  // A video's three captions follow what it shows (its clip, data/videoClips.ts); a picture's follow the place.
  const placeCaption = (tone: ToneId) => contentCaption({ actionId: content.id, video: Boolean(content.views) || content.id === 'livestream', niche: state.player.niche, at: location.id, seed: playerClipSeed(state.player.day, state.day.slotIndex) }, tone);
  const caption = content.id === 'gifted' && offer ? `Thank you ${findBrand(offer.brandId)?.name}! 💖`
    : content.id === 'brand-deal' && offer ? `#ad ${findBrand(offer.brandId)?.name} partner post`
    : placeCaption(options.tone);
  const ownCaption = (content.id === 'gifted' || content.id === 'brand-deal') && Boolean(offer);

  // v0.8: a video post being composed plays in the preview: a draft of the post (its place, action, day and
  // slot decide its clip, data/videoClips.ts).
  const isVideo = Boolean(content.views) || content.id === 'livestream';
  const draft = useMemo<FeedPost | undefined>(() => (isVideo ? {
    id: 'draft', author: 'player', kind: content.id === 'livestream' ? 'stream' : 'video', day: state.player.day,
    slot: DAY_SLOTS[Math.min(state.day.slotIndex, DAY_SLOTS.length - 1)], caption, likes: 0, reach: 'ordinary', comments: [],
    actionId: content.id, shot: { at: options.location }, partner: content.id === 'collab' ? state.flaunt.collab?.creatorId : undefined,
  } : undefined), [isVideo, content.id, state.player.day, state.day.slotIndex, caption, options.location, state.flaunt.collab?.creatorId]);

  // The Studio shows this post while the composer is open.
  useEffect(() => {
    setStudioPreview({ location: options.location, pose: rigPose, expression, label: location.name, video: draft });
  }, [options.location, rigPose, expression, location.name, draft]);
  useEffect(() => () => setStudioPreview(null), []);
  // M13: Brian's tutorial notices the composer opening (D1-3).
  useEffect(() => { tutorialSignal('open:composer'); }, []);

  /** A family button: picks the family, or the family's next pose if it is already picked. */
  function pickFamily(id: string) {
    const f = POSE_FAMILIES.find((x) => x.id === id)!;
    const next = f.id === family.id ? f.poses[(f.poses.indexOf(rigPose) + 1) % f.poses.length] : f.poses[0];
    set({ rigPose: next, pose: f.trend });
  }

  function create() {
    clearComposerDraft();
    tutorialSignal('create');
    onCommitted();
    startAction(content.id, 'manual', options);
  }

  return (
    <div className="composer">
      <div className="composer__head">
        <BackButton to="Content" onBack={onBack} />
        <strong>{content.name}</strong>
        <Stat icon="slot" value={content.slots} label="Slots" tone="muted" />
      </div>

      {/* Trend: context, not a setting */}
      {!state.trend.tag ? (
        <div className="trend-line"><span className="small muted">No trend right now. Posts do as well as usual; the next trend starts on Day {nextTrendDay(state)}.</span></div>
      ) : (
      <div className="trend-line" title="Trend match: the main tag (your outfit's style, or the topic of your niche's own post) 60%, the place 20%, the pose 20%.">
        <span className="small muted">Trending</span>
        <strong>#{state.trend.tag}</strong>
        <span className="small muted">day {state.trend.dayOfTrend}</span>
        <span className={`trend-chip ${match.content ? 'is-on' : ''}`}>{match.content ? '✓' : '✗'} {content.name}</span>
        <span className={`trend-chip ${match.main ? 'is-on' : ''}`}>{match.main ? '✓' : '✗'} {trendTopic(state) ? `Topic: ${trendTopic(state)}` : 'Outfit'}</span>
        {locations.length > 1 && <span className={`trend-chip ${match.location ? 'is-on' : ''}`}>{match.location ? '✓' : '✗'} Place</span>}
        {content.options.includes('pose') && <span className={`trend-chip ${match.pose ? 'is-on' : ''}`}>{match.pose ? '✓' : '✗'} Pose</span>}
        {match.repeat && match.rides && <span className="small muted" title="Riding the same trend again within a week pays less">ridden this week</span>}
      </div>
      )}

      {/* Phones: the Studio is covered by this sheet, so the preview sits here (decision B10). */}
      <div className="composer__stage" aria-label="Post preview">
        <ComposerScene location={options.location} label={`${location.name}: your character, ${poseName(rigPose)}, ${expression}`} pose={rigPose} expression={expression} video={draft} />
      </div>

      <div className="composer__options">
        {locations.length > 1 && (
          <div className="option-row option-row--top" data-tut="composer.place">
            <span className="option-row__label">Location</span>
            <div className="location-picker">
            {groups.length > 1 && (
              <div className="location-groups" role="tablist" aria-label="Location groups">
                {groups.map((g) => (
                  <button key={g.id} type="button" role="tab" aria-selected={group === g.id} className={`location-group ${group === g.id ? 'is-on' : ''}`} onClick={() => setGroup(g.id)}>
                    {g.name}
                    {locations.some((l) => l.group === g.id && l.id === options.location) && <span className="location-group__dot" aria-label="(picked)" />}
                    {locations.some((l) => l.group === g.id && locationFitsTrend(state, l.id)) && <span className="trend-tag" title={`A place here fits ${tag}`}>#</span>}
                  </button>
                ))}
              </div>
            )}
            {/* v0.8: pick a group, then the place from a drop-down (lead, Dec 17: more compact). */}
            <div className="location-pick">
              <select className="text-input composer-select" aria-label="Shooting location" value={shown.some((l) => l.id === options.location) ? options.location : ''} onChange={(e) => e.target.value && set({ location: e.target.value as typeof options.location })}>
                {!shown.some((l) => l.id === options.location) && <option value="">Choose a place…</option>}
                {shown.map((l) => (
                  <option key={l.id} value={l.id}>
                    {[l.name, locationFitsTrend(state, l.id) ? tag : '', reachArrows(l.reach), l.heat ? `Heat ${heatArrows(l.heat.points)}` : ''].filter(Boolean).join('  ·  ')}
                  </option>
                ))}
              </select>
              <span className="location__fx" title={[reachArrows(location.reach) ? `Reach ${reachArrows(location.reach)}` : '', location.heat ? `Heat ${heatArrows(location.heat.points)} ${location.heat.trouble}` : ''].filter(Boolean).join(' · ') || 'Safe: no bonus, no Heat'}>
                {reachArrows(location.reach) && <span>{reachArrows(location.reach)}</span>}
                {location.heat && <Icon name="heat" size={12} />}
              </span>
            </div>
            </div>
          </div>
        )}

        {content.options.includes('pose') && (
          <div className="option-row option-row--top" data-tut="composer.pose">
            <span className="option-row__label">Pose</span>
            <div className="stack" style={{ gap: 'var(--space-2)' }}>
              <div className="pose-grid pose-grid--families" role="radiogroup" aria-label="Pose family. Click again for the next pose">
                {POSE_FAMILIES.map((f) => {
                  const on = f.id === family.id;
                  return (
                    <button key={f.id} type="button" role="radio" aria-checked={on} className={`location ${on ? 'is-on' : ''}`} onClick={() => pickFamily(f.id)} title={on ? `Next ${f.name.toLowerCase()} pose` : `${f.poses.length} poses`}>
                      <span>{f.name}{on && <span className="pose-count"> {f.poses.indexOf(rigPose) + 1}/{f.poses.length}</span>}</span>
                      {poseFitsTrend(state, f.trend) && <TrendTag tag={tag} />}
                    </button>
                  );
                })}
              </div>
              <span className="small muted">{poseName(rigPose)} · click {family.name} again for the next pose</span>
            </div>
          </div>
        )}

        <div className="option-row" data-tut="composer.face">
          <span className="option-row__label">Face</span>
          <select className="text-input composer-select" aria-label="Expression" value={expression} onChange={(e) => set({ expression: e.target.value })}>
            {EXPRESSIONS.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>

        <div className="option-row">
          <span className="option-row__label">Outfit</span>
          <span className="row" style={{ gap: 'var(--space-2)' }}>
            {match.outfit ? <TrendTag tag={tag} /> : <strong className="small">#{style ?? 'none'}</strong>}
          </span>
          {/* v0.9: Style remembers the composer (Back returns to this step; the draft is kept). */}
          <button type="button" className="text-button small" onClick={() => onOpen({ id: 'style', from: { id: 'action', tab: 'content' } })}>Change</button>
        </div>

        {/* v0.5: a niche's own content action picks a topic; today's trending topic is tagged. */}
        {content.options.includes('topic') && (
          <div className="option-row">
            <span className="option-row__label">Topic</span>
            <div className="pose-grid" role="radiogroup" aria-label="Topic">
              {topicsFor(content.niche ?? state.player.niche).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={options.topic === t} className={`location ${options.topic === t ? 'is-on' : ''}`} onClick={() => set({ topic: t })} title={TOPIC_HEAT[t] ? `Heat ${heatArrows(TOPIC_HEAT[t].points)} ${TOPIC_HEAT[t].trouble}` : undefined}>
                  <span>{t}</span>
                  {trendTopic(state) === t && <TrendTag tag={tag} />}
                  {TOPIC_HEAT[t] && <Icon name="heat" size={12} />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Milestone 6: with a secondary niche, each post is made for one of the two (SD 4.9). */}
        {state.player.niche2 && (
          <div className="option-row">
            <span className="option-row__label">For</span>
            <Segmented<'primary' | 'secondary'>
              label="Niche"
              options={[{ value: 'primary', label: state.player.niche, title: 'Your main niche' }, { value: 'secondary', label: state.player.niche2, title: 'Secondary niche: its affinity at 80%' }]}
              value={options.forNiche ?? 'primary'}
              onChange={(forNiche) => set({ forNiche })}
            />
          </div>
        )}

        {/* v0.8: the place gives three captions, one per tone; the chosen one shows under Caption. */}
        <div className="option-row" data-tut="composer.tone">
          <span className="option-row__label">Tone</span>
          <Segmented<ToneId>
            label="Caption tone"
            options={CAPTION_TONES.map((t) => ({ value: t.id, label: t.label, title: ownCaption ? t.effect : `${t.effect} · "${placeCaption(t.id)}"` }))}
            value={options.tone}
            onChange={(tone) => set({ tone })}
          />
        </div>

        {content.options.includes('music') && (
          <div className="option-row">
            <span className="option-row__label">Sound</span>
            <button
              type="button"
              className={`pill ${options.music ? 'is-on' : ''}`}
              aria-pressed={options.music}
              onClick={() => set({ music: !options.music })}
              title={`Likes ▲ · Heat ${heatArrows(SOUND.heat)} ${SOUND.trouble}`}
            >
              Trending sound <Icon name="heat" size={12} />
            </button>
          </div>
        )}

        {content.options.includes('offer') && (
          <div className="option-row">
            <span className="option-row__label">Offer</span>
            {offers.length === 0 ? (
              <span className="small muted">{content.id === 'brand-deal' ? 'No contract running' : 'None accepted'}</span>
            ) : (
              <div className="pills">
                {offers.map((o) => (
                  <button key={o.id} type="button" className={`pill ${options.offerId === o.id ? 'is-on' : ''}`} onClick={() => set({ offerId: o.id })} title={o.requirement}>
                    {findBrand(o.brandId)?.name} · {o.contract ? `${state.flaunt.offers[o.id]?.progress ?? 0}/${o.contract.posts} posts · ends day ${state.flaunt.offers[o.id]?.dueDay}` : `Day ${state.flaunt.offers[o.id]?.dueDay}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {content.id === 'collab' && state.flaunt.collab && (
        <p className="small">Collab with <strong>{findCreator(state.flaunt.collab.creatorId)?.handle}</strong>: they become a Friend once it's posted.</p>
      )}

      <div className="composer__caption" title="The caption comes from the place and the tone">
        <span className="option-row__label">Caption</span>
        <p><strong>{state.player.handle}</strong> {caption}{match.rides && <span className="post__tag"> #{state.trend.tag}</span>}</p>
      </div>

      {/* The estimate and CREATE stay at the sheet's foot while the options scroll. */}
      <div className="composer__foot">
        {/* Manual estimate (D-04): the range covers every Perfect Shot result, 1★ to 3★ */}
        <EstimateRow estimate={estimate} slots={content.slots} />

        {blocked && <p className="action-notice small">{blocked}</p>}

        <button type="button" className="create-btn" data-tut="composer.create" disabled={Boolean(blocked)} onClick={create} title={`Mini-game: ${content.miniGame}`}>
          Create
        </button>
      </div>

      <Open>Which content types and locations suit which trends, how they add up, and every location's numbers are placeholders (config/contentConfig.ts, data/locations.ts). {findLocation('park').name} and {findLocation('thrift').name} are examples.</Open>
    </div>
  );
}

/** The estimate row and, under it, the factors that moved it. */
function EstimateRow({ estimate, slots }: { estimate: Assessment; slots: number }) {
  const heatTotal = estimate.heat.reduce((sum, h) => sum + h.points, 0);
  const viral = estimate.chances.viral;
  return (
    <div className="estimate" aria-live="polite" title="Estimates only: every post performs differently. Popular and Viral posts go above the range.">
      <span className="section-title">Estimate · Manual</span>
      <div className="estimate__row">
        <Stat icon="fan" value={`+${formatRange(estimate.range.fans)}`} label="Fans" tone="good" />
        <Stat icon="hater" value={`+${formatRange(estimate.range.haters)}`} label="Haters" tone="bad" />
        <Stat icon="heart" value={formatRange(estimate.range.likes)} label="Expected likes" />
        {estimate.range.views && <Stat icon="views" value={formatRange(estimate.range.views)} label="Views" />}
        <Stat icon="viral" value={viral[0] === viral[1] ? formatPercent(viral[0]) : `${formatPercent(viral[0])}–${formatPercent(viral[1])}`} label={`Viral chance (3★ raises it) · Popular ${formatPercent(estimate.chances.popular[0])}`} />
        {heatTotal > 0 && <Stat icon="heat" value={heatArrows(heatTotal)} label={`Heat: ${estimate.heat.map((h) => `${h.label} (${h.trouble})`).join(', ')}`} tone="bad" />}
        <Stat icon="slot" value={slots} label="Slots" />
      </div>
      <details className="estimate__why">
        <summary className="small">Why</summary>
        <ul className="small">
          {estimate.factors.map((f) => (
            <li key={f.id}>
              {f.label} <strong>×{f.value.toFixed(2)}</strong> <span className="muted">{f.acts === 'discovery' ? 'new audience' : f.acts === 'followers' ? 'new followers' : 'whole post'}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
