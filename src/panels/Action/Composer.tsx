// ─────────────────────────────────────────────────────────────
// POST COMPOSER (SD 1.3), in two steps:
//
//   Step 1 · Content type: the list of content types, each with its
//            Automatic estimate (D-04). Clicking a row opens step 2
//            (Manual). Each row also has Automatic ("Reduced rewards"):
//            posts right away with the default settings Neutral ·
//            Stand · Home, skipping step 2 (D-01). Short video is
//            Automatic only for now (D-07).
//   Step 2 · Customize (M10 expansion): the Studio on the left becomes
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
import { findNiche, nicheLabel } from '../../data/niches';
import { TOPIC_HEAT, topicsFor } from '../../data/trends';
import { findBoxTier } from '../../data/van';
import { DEFAULT_OPTIONS, startAction, tutorialSignal } from '../../game/commands';
import { assessPost, type Assessment } from '../../game/performance';
import { acceptedOffers, activeContracts, describeRequirements, heatArrows, locationFitsTrend, poseFitsTrend, trendTopic, contentRequirements, meetsRequirements, outfitStyle, slotsLeft, nextTrendDay } from '../../game/selectors';
import type { ComposerOptions, GameState } from '../../game/types';
import { formatPercent, formatRange } from '../../utils/format';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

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
  if (content.slots > slotsLeft(state)) return tx('Not enough slots', 'Slot tidak cukup');
  if (content.id === 'collab' && !(state.flaunt.collab && state.flaunt.collab.untilDay >= state.player.day)) return tx('Ask a creator you know in Flaunt first', 'Ajak dulu kreator yang kamu kenal di Flaunt');
  if (content.id === 'brand-deal' && !activeContracts(state).some((o) => o.id === offerId)) return tx('Sign a brand contract first: Flaunt → Inbox → Offers', 'Teken kontrak brand dulu: Flaunt → Inbox → Tawaran');
  if (content.id === 'gifted') {
    const offer = acceptedOffers(state).find((o) => o.id === offerId);
    if (offer?.giftItemId && !Object.values(state.wardrobe.equipped).includes(offer.giftItemId)) return tx(`Wear the ${findClothing(offer.giftItemId)?.name}`, `Pakai ${findClothing(offer.giftItemId)?.name}`);
  }
  return null;
}

export function Composer({ onCommitted, onOpen }: ComposerProps) {
  const state = useGameState();
  const [contentId, setContentId] = useState<string | null>(null);
  const content = visibleContent(state).find((c) => c.id === contentId);
  // Step 2 (and back to step 1) starts at the top.
  const mark = useRef<HTMLSpanElement>(null);
  useScrollTopOn(mark, contentId);

  if (!content) return <><span ref={mark} hidden /><ContentPicker onPick={setContentId} onCommitted={onCommitted} /></>;
  return <><span ref={mark} hidden /><Customize key={content.id} content={content} onBack={() => setContentId(null)} onCommitted={onCommitted} onOpen={onOpen} /></>;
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
      <ul className="rows" aria-label={tx('Content type', 'Jenis konten')}>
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
              <li key={c.id} className="arow lock" data-tut={`action.content.${c.id}`} title={`${tx('Needs', 'Butuh')} ${describeRequirements(requires)}`}>
                <span className="nm"><Icon name="lock" size={16} />{c.name}</span>
                <span className="meta"><span className="stat">{tx('Needs', 'Butuh')} {describeRequirements(requires)}</span></span>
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
                <span className={`nm ${autoOnly ? 'nm--plain' : ''}`}>
                  {c.name}
                  {auto?.trend.content && <span className="chip go">{tx('Trend match', 'Cocok tren')}</span>}
                </span>
                <span className="meta">
                  <span className="stat" title={`${tx('Fits your niche', 'Cocok dengan niche-mu')}: ${fit}/3`}>{tx('Fit', 'Cocok')} <span className="fit">{[1, 2, 3].map((n) => <i key={n} className={n <= fit ? 'on' : ''} />)}</span></span>
                  <span className="stat"><Icon name="slot" size={16} /><b>{c.slots} {c.slots === 1 ? tx('slot', 'slot') : tx('slots', 'slot')}</b></span>
                  {auto && <span className="stat fans" title={tx('Fans you might get with Auto-post', 'Perkiraan fans kalau pakai Auto-post')}><Icon name="fan" size={16} />{tx('Fans', 'Fans')} <b className="up">+{formatRange(auto.range.fans)}</b></span>}
                  {auto && <span className="stat" title={tx('Likes you might get with Auto-post', 'Perkiraan like kalau pakai Auto-post')}><Icon name="heart" size={16} /><b>{formatRange(auto.range.likes)}</b></span>}
                  {autoOnly && <span className="stat">{tx('Auto-post only', 'Cuma Auto-post')}</span>}
                  {c.conditional === 'unboxing' && state.van.toFilm && <span className="stat">{findBoxTier(state.van.toFilm).name}</span>}
                </span>
              </button>
              <span className="go">
                <button
                  type="button"
                  className={`btn sm ${blocked ? 'off' : ''}`}
                  disabled={Boolean(blocked)}
                  title={blocked ?? tx('Posts right away for you. Smaller results.', 'Langsung diposting. Hasilnya lebih kecil.')}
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
      <div className="note"><Icon name="info" size={16} /><span>{tx('Pick one to set up your post and play its mini-game. Auto-post skips all that, for smaller results.', 'Pilih satu untuk mengatur post dan main mini-game-nya. Auto-post melewati semuanya, tapi hasilnya lebih kecil.')}</span></div>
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
  return <span ref={outer} className={`trend-tag ${shift ? 'is-long' : ''}`} style={style} title={`${tag}: ${tx('fits today\'s trend', 'cocok dengan tren hari ini')}`}><span ref={inner} className="trend-tag__text">{tag}</span></span>;
}

// ── Step 2: customise ──

type CustomizeProps = { content: ContentDef; onBack: () => void; onCommitted: () => void; onOpen: (r: PanelRequest | null) => void };

function Customize({ content, onBack, onCommitted, onOpen }: CustomizeProps) {
  const state = useGameState();
  // Gifted posts use accepted one-off offers; Brand deal posts use running contracts (Milestone 5).
  const offers = content.id === 'brand-deal' ? activeContracts(state) : acceptedOffers(state);
  const [options, setOptions] = useState<ComposerOptions>({ ...DEFAULT_OPTIONS, offerId: offers[0]?.id, topic: content.options.includes('topic') ? topicsFor(content.niche ?? state.player.niche)[0] : undefined });
  const set = (change: Partial<ComposerOptions>) => setOptions((o) => ({ ...o, ...change }));

  const locations = LOCATIONS.filter((l) => !l.needs || content.options.includes(l.needs));
  const estimate = assessPost(state, content.id, options, { kind: 'manual' });
  const match = estimate.trend;
  const tag = `#${state.trend.tag}`;
  const style = outfitStyle(state);
  const blocked = blockedReason(state, content, options.offerId);

  const location = findLocation(options.location);
  const groups = LOCATION_GROUPS.filter((g) => locations.some((l) => l.group === g.id));
  const [group, setGroup] = useState<LocationGroup>(location.group);
  const shown = locations.filter((l) => l.group === group);
  const rigPose = options.rigPose ?? 'stand';
  const expression = options.expression ?? 'calm';
  const family = poseFamily(rigPose);
  const offer = offers.find((o) => o.id === options.offerId);
  // A video's three captions follow what it shows (its clip, data/videoClips.ts); a picture's follow the place.
  const placeCaption = (tone: ToneId) => contentCaption({ actionId: content.id, video: Boolean(content.views) || content.id === 'livestream', niche: state.player.niche, at: location.id, seed: playerClipSeed(state.player.day, state.day.slotIndex) }, tone);
  const caption = content.id === 'gifted' && offer ? tx(`Thank you ${findBrand(offer.brandId)?.name}! 💖`, `Makasih ${findBrand(offer.brandId)?.name}! 💖`)
    : content.id === 'brand-deal' && offer ? tx(`#ad ${findBrand(offer.brandId)?.name} partner post`, `#ad kerja sama bareng ${findBrand(offer.brandId)?.name}`)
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
    tutorialSignal('create');
    onCommitted();
    startAction(content.id, 'manual', options);
  }

  return (
    <div className="composer">
      <div className="composer__head">
        <button type="button" className="text-button" onClick={onBack}>{tx('← Content', '← Konten')}</button>
        <strong>{content.name}</strong>
        <Stat icon="slot" value={content.slots} label={tx('Slots', 'Slot')} tone="muted" />
      </div>

      {/* Trend: context, not a setting */}
      {!state.trend.tag ? (
        <div className="trend-line"><span className="small muted">{tx(`No trend right now. The next one starts on day ${nextTrendDay(state)}.`, `Belum ada tren. Yang berikutnya mulai hari ${nextTrendDay(state)}.`)}</span></div>
      ) : (
      <div className="trend-line" title={tx('What fits today\'s trend. Your outfit or topic counts most, then the place and the pose.', 'Yang cocok dengan tren hari ini. Outfit atau topik paling berpengaruh, lalu tempat dan pose.')}>
        <span className="small muted">{tx('Trending', 'Tren')}</span>
        <strong>#{state.trend.tag}</strong>
        <span className="small muted">{tx('day', 'hari')} {state.trend.dayOfTrend}</span>
        <span className={`trend-chip ${match.content ? 'is-on' : ''}`}>{match.content ? '✓' : '✗'} {content.name}</span>
        <span className={`trend-chip ${match.main ? 'is-on' : ''}`}>{match.main ? '✓' : '✗'} {trendTopic(state) ? `${tx(tx('Topic', 'Topik'), 'Topik')}: ${term(trendTopic(state)!)}` : tx('Outfit', 'Outfit')}</span>
        {locations.length > 1 && <span className={`trend-chip ${match.location ? 'is-on' : ''}`}>{match.location ? '✓' : '✗'} {tx('Place', 'Tempat')}</span>}
        {content.options.includes('pose') && <span className={`trend-chip ${match.pose ? 'is-on' : ''}`}>{match.pose ? '✓' : '✗'} {tx(tx('Pose', 'Pose'), tx('Pose', 'Pose'))}</span>}
        {match.repeat && match.rides && <span className="small muted" title={tx('You already used this trend this week, so it helps less', 'Tren ini sudah kamu pakai minggu ini, jadi efeknya berkurang')}>{tx('used this week', 'sudah dipakai minggu ini')}</span>}
      </div>
      )}

      {/* Phones: the Studio is covered by this sheet, so the preview sits here (decision B10). */}
      <div className="composer__stage" aria-label={tx('Post preview', 'Pratinjau post')}>
        <ComposerScene location={options.location} label={`${location.name}: ${tx('your character', 'karaktermu')}, ${poseName(rigPose)}, ${EXPRESSIONS.find((e) => e.id === expression)?.name ?? ''}`} pose={rigPose} expression={expression} video={draft} />
      </div>

      <div className="composer__options">
        {locations.length > 1 && (
          <div className="option-row option-row--top" data-tut="composer.place">
            <span className="option-row__label">{tx('Location', 'Tempat')}</span>
            <div className="location-picker">
            {groups.length > 1 && (
              <div className="location-groups" role="tablist" aria-label={tx('Location groups', 'Kelompok tempat')}>
                {groups.map((g) => (
                  <button key={g.id} type="button" role="tab" aria-selected={group === g.id} className={`location-group ${group === g.id ? 'is-on' : ''}`} onClick={() => setGroup(g.id)}>
                    {g.name}
                    {locations.some((l) => l.group === g.id && l.id === options.location) && <span className="location-group__dot" aria-label={tx('(picked)', '(dipilih)')} />}
                    {locations.some((l) => l.group === g.id && locationFitsTrend(state, l.id)) && <span className="trend-tag" title={tx(`A place here fits ${tag}`, `Ada tempat yang cocok dengan ${tag}`)}>#</span>}
                  </button>
                ))}
              </div>
            )}
            {/* v0.8: pick a group, then the place from a drop-down (lead, Dec 17: more compact). */}
            <div className="location-pick">
              <select className="text-input composer-select" aria-label={tx('Shooting location', 'Tempat foto')} value={shown.some((l) => l.id === options.location) ? options.location : ''} onChange={(e) => e.target.value && set({ location: e.target.value as typeof options.location })}>
                {!shown.some((l) => l.id === options.location) && <option value="">{tx('Choose a place…', 'Pilih tempat…')}</option>}
                {shown.map((l) => (
                  <option key={l.id} value={l.id}>
                    {[l.name, locationFitsTrend(state, l.id) ? tag : '', reachArrows(l.reach), l.heat ? `Heat ${heatArrows(l.heat.points)}` : ''].filter(Boolean).join('  ·  ')}
                  </option>
                ))}
              </select>
              <span className="location__fx" title={[reachArrows(location.reach) ? `${tx('Reach', 'Jangkauan')} ${reachArrows(location.reach)}` : '', location.heat ? `Heat ${heatArrows(location.heat.points)} ${term(location.heat.trouble)}` : ''].filter(Boolean).join(' · ') || tx('Safe. No bonus, no Heat', 'Aman. Tanpa bonus, tanpa Heat')}>
                {reachArrows(location.reach) && <span>{reachArrows(location.reach)}</span>}
                {location.heat && <Icon name="heat" size={12} />}
              </span>
            </div>
            </div>
          </div>
        )}

        {content.options.includes('pose') && (
          <div className="option-row option-row--top" data-tut="composer.pose">
            <span className="option-row__label">{tx('Pose', 'Pose')}</span>
            <div className="stack" style={{ gap: 'var(--space-2)' }}>
              <div className="pose-grid pose-grid--families" role="radiogroup" aria-label={tx('Pose type. Click again for the next pose', 'Jenis pose. Klik lagi untuk pose berikutnya')}>
                {POSE_FAMILIES.map((f) => {
                  const on = f.id === family.id;
                  return (
                    <button key={f.id} type="button" role="radio" aria-checked={on} className={`location ${on ? 'is-on' : ''}`} onClick={() => pickFamily(f.id)} title={on ? tx('Next pose', 'Pose berikutnya') : tx(`${f.poses.length} poses`, `${f.poses.length} pose`)}>
                      <span>{f.name}{on && <span className="pose-count"> {f.poses.indexOf(rigPose) + 1}/{f.poses.length}</span>}</span>
                      {poseFitsTrend(state, f.trend) && <TrendTag tag={tag} />}
                    </button>
                  );
                })}
              </div>
              <span className="small muted">{poseName(rigPose)} · {tx(`click ${family.name} again for the next pose`, `klik ${family.name} lagi untuk pose berikutnya`)}</span>
            </div>
          </div>
        )}

        <div className="option-row" data-tut="composer.face">
          <span className="option-row__label">{tx('Face', 'Wajah')}</span>
          <select className="text-input composer-select" aria-label={tx('Expression', 'Ekspresi')} value={expression} onChange={(e) => set({ expression: e.target.value })}>
            {EXPRESSIONS.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        </div>

        <div className="option-row">
          <span className="option-row__label">{tx('Outfit', 'Outfit')}</span>
          <span className="row" style={{ gap: 'var(--space-2)' }}>
            {match.outfit ? <TrendTag tag={tag} /> : <strong className="small">{style ? `#${style}` : tx('No style', 'Tanpa gaya')}</strong>}
          </span>
          <button type="button" className="text-button small" onClick={() => onOpen({ id: 'style' })}>{tx('Change', 'Ganti')}</button>
        </div>

        {/* v0.5: a niche's own content action picks a topic; today's trending topic is tagged. */}
        {content.options.includes('topic') && (
          <div className="option-row">
            <span className="option-row__label">{tx('Topic', 'Topik')}</span>
            <div className="pose-grid" role="radiogroup" aria-label={tx('Topic', 'Topik')}>
              {topicsFor(content.niche ?? state.player.niche).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={options.topic === t} className={`location ${options.topic === t ? 'is-on' : ''}`} onClick={() => set({ topic: t })} title={TOPIC_HEAT[t] ? `Heat ${heatArrows(TOPIC_HEAT[t].points)} ${term(TOPIC_HEAT[t].trouble)}` : undefined}>
                  <span>{term(t)}</span>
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
            <span className="option-row__label">{tx('For', 'Untuk')}</span>
            <Segmented<'primary' | 'secondary'>
              label={tx('Niche', 'Niche')}
              options={[{ value: 'primary', label: nicheLabel(state.player.niche), title: tx('Your main niche', 'Niche utamamu') }, { value: 'secondary', label: nicheLabel(state.player.niche2), title: tx('Your second niche. It works a little less well.', 'Niche keduamu. Efeknya sedikit lebih kecil.') }]}
              value={options.forNiche ?? 'primary'}
              onChange={(forNiche) => set({ forNiche })}
            />
          </div>
        )}

        {/* v0.8: the place gives three captions, one per tone; the chosen one shows under Caption. */}
        <div className="option-row" data-tut="composer.tone">
          <span className="option-row__label">{tx('Tone', 'Nada')}</span>
          <Segmented<ToneId>
            label={tx('Caption tone', 'Nada caption')}
            options={CAPTION_TONES.map((t) => ({ value: t.id, label: t.label, title: ownCaption ? t.effect : `${t.effect} · "${placeCaption(t.id)}"` }))}
            value={options.tone}
            onChange={(tone) => set({ tone })}
          />
        </div>

        {content.options.includes('music') && (
          <div className="option-row">
            <span className="option-row__label">{tx('Sound', 'Suara')}</span>
            <button
              type="button"
              className={`pill ${options.music ? 'is-on' : ''}`}
              aria-pressed={options.music}
              onClick={() => set({ music: !options.music })}
              title={`${tx('Likes', 'Like')} ▲ · Heat ${heatArrows(SOUND.heat)} ${term(SOUND.trouble)}`}
            >
              {tx('Trending sound', 'Suara yang lagi tren')} <Icon name="heat" size={12} />
            </button>
          </div>
        )}

        {content.options.includes('offer') && (
          <div className="option-row">
            <span className="option-row__label">{tx('Offer', 'Tawaran')}</span>
            {offers.length === 0 ? (
              <span className="small muted">{content.id === 'brand-deal' ? tx('No contract yet', 'Belum ada kontrak') : tx('No accepted offers', 'Belum ada tawaran yang diterima')}</span>
            ) : (
              <div className="pills">
                {offers.map((o) => (
                  <button key={o.id} type="button" className={`pill ${options.offerId === o.id ? 'is-on' : ''}`} onClick={() => set({ offerId: o.id })} title={o.requirement}>
                    {findBrand(o.brandId)?.name} · {o.contract ? `${state.flaunt.offers[o.id]?.progress ?? 0}/${o.contract.posts} ${tx('posts · ends day', 'post · berakhir hari')} ${state.flaunt.offers[o.id]?.dueDay}` : `${tx('Day', 'Hari')} ${state.flaunt.offers[o.id]?.dueDay}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {content.id === 'collab' && state.flaunt.collab && (
        <p className="small">{tx('Collab with', 'Collab dengan')} <strong>{findCreator(state.flaunt.collab.creatorId)?.handle}</strong>. {tx('Posting it makes you friends.', 'Setelah diposting, kalian jadi teman.')}</p>
      )}

      <div className="composer__caption" title={tx('Your place and tone decide the caption', 'Caption mengikuti tempat dan nadanya')}>
        <span className="option-row__label">{tx('Caption', 'Caption')}</span>
        <p><strong>{state.player.handle}</strong> {caption}{match.rides && <span className="post__tag"> #{state.trend.tag}</span>}</p>
      </div>

      {/* Manual estimate (D-04): the range covers every Perfect Shot result, 1★ to 3★ */}
      <EstimateRow estimate={estimate} slots={content.slots} />

      {blocked && <p className="action-notice small">{blocked}</p>}

      <button type="button" className="create-btn" data-tut="composer.create" disabled={Boolean(blocked)} onClick={create} title={`Mini-game: ${content.miniGame}`}>
        {tx('Create', 'Buat')}
      </button>

      <Open>Which content types and locations suit which trends, how they add up, and every location's numbers are placeholders (config/contentConfig.ts, data/locations.ts). {findLocation('park').name} and {findLocation('thrift').name} are examples.</Open>
    </div>
  );
}

/** The estimate row and, under it, the factors that moved it. */
function EstimateRow({ estimate, slots }: { estimate: Assessment; slots: number }) {
  const heatTotal = estimate.heat.reduce((sum, h) => sum + h.points, 0);
  const viral = estimate.chances.viral;
  return (
    <div className="estimate" aria-live="polite" title={tx('Just an estimate. No two posts do the same, and a popular or viral one can beat these numbers.', 'Cuma perkiraan. Tiap post beda hasilnya, dan yang populer atau viral bisa jauh melewati angka ini.')}>
      <span className="section-title">{tx('What to expect', 'Perkiraan hasil')}</span>
      <div className="estimate__row">
        <Stat icon="fan" value={`+${formatRange(estimate.range.fans)}`} label={tx('Fans', 'Fans')} tone="good" />
        <Stat icon="hater" value={`+${formatRange(estimate.range.haters)}`} label={tx('Haters', 'Haters')} tone="bad" />
        <Stat icon="heart" value={formatRange(estimate.range.likes)} label={tx('Likes', 'Like')} />
        {estimate.range.views && <Stat icon="views" value={formatRange(estimate.range.views)} label={tx('Views', 'Tayangan')} />}
        <Stat icon="viral" value={viral[0] === viral[1] ? formatPercent(viral[0]) : `${formatPercent(viral[0])}–${formatPercent(viral[1])}`} label={tx(`Chance to go viral. Three stars raise it. Popular: ${formatPercent(estimate.chances.popular[0])}`, `Peluang viral. Bintang tiga menaikkannya. Populer: ${formatPercent(estimate.chances.popular[0])}`)} />
        {heatTotal > 0 && <Stat icon="heat" value={heatArrows(heatTotal)} label={`Heat: ${estimate.heat.map((h) => `${h.label} (${term(h.trouble)})`).join(', ')}`} tone="bad" />}
        <Stat icon="slot" value={slots} label={tx('Slots', 'Slot')} />
      </div>
      <details className="estimate__why">
        <summary className="small">{tx('Why', 'Kenapa')}</summary>
        <ul className="small">
          {estimate.factors.map((f) => (
            <li key={f.id}>
              {f.label} <strong>×{f.value.toFixed(2)}</strong> <span className="muted">{f.acts === 'discovery' ? tx('new audience', 'orang baru') : f.acts === 'followers' ? tx('new followers', 'followers baru') : tx('whole post', 'semua hasil')}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
