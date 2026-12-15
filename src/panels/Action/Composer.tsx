// ─────────────────────────────────────────────────────────────
// POST COMPOSER (SD 1.3), in two steps:
//
//   Step 1 · Content type: the list of content types, each with its
//            Automatic estimate (D-04). Clicking a row opens step 2
//            (Manual). Each row also has Automatic ("Reduced rewards"):
//            posts right away with the default settings Neutral ·
//            Stand · Home, skipping step 2 (D-01). Short video is
//            Automatic only for now (D-07).
//   Step 2 · Customise: the post preview, then outfit, tone, pose,
//            shooting location, sound and offer (those this type
//            uses), the Manual estimate, and CREATE (plays the
//            mini-game).
//
// The trend is NOT a setting (D-02). Trend compatibility comes from
// the content type, the outfit style and the location; the pose is
// cosmetic. Choices that fit today's trend carry its #tag.
// Estimates and results both come from game/performance.ts.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import type { PanelRequest } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { AffinityDots, LockOverlay, Open, Segmented, Stat } from '../../components/Bits';
import { Icon } from '../../components/Icon';
import { SOUND } from '../../config/contentConfig';
import { CAPTION_TONES, CONTENT, type ContentDef, type ToneId } from '../../data/actions';
import { findClothing } from '../../data/clothing';
import { findBrand } from '../../data/creators';
import { findCreator } from '../../data/creators';
import { LOCATIONS, findLocation, reachArrows } from '../../data/locations';
import { POSES } from '../../data/look';
import { findNiche } from '../../data/niches';
import { TOPIC_HEAT, topicsFor } from '../../data/trends';
import { findBoxTier } from '../../data/van';
import { DEFAULT_OPTIONS, startAction } from '../../game/commands';
import { assessPost, type Assessment } from '../../game/performance';
import { acceptedOffers, activeContracts, describeRequirements, heatArrows, locationFitsTrend, poseFitsTrend, trendTopic, contentRequirements, meetsRequirements, outfitStyle, slotsLeft } from '../../game/selectors';
import type { ComposerOptions, GameState } from '../../game/types';
import { formatPercent, formatRange } from '../../utils/format';
import { PostPreview } from './PostPreview';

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
  if (content.id === 'collab' && !(state.flaunt.collab && state.flaunt.collab.untilDay >= state.player.day)) return 'Ask a creator in Flaunt first (Mutual or Friend)';
  if (content.id === 'brand-deal' && !activeContracts(state).some((o) => o.id === offerId)) return 'Sign a brand contract in Flaunt → Offers first';
  if (content.id === 'gifted') {
    const offer = acceptedOffers(state).find((o) => o.id === offerId);
    if (offer?.giftItemId && !Object.values(state.wardrobe.equipped).includes(offer.giftItemId)) return `Wear the ${findClothing(offer.giftItemId)?.name}`;
  }
  return null;
}

export function Composer({ onCommitted, onOpen }: ComposerProps) {
  const state = useGameState();
  const [contentId, setContentId] = useState<string | null>(null);
  const content = visibleContent(state).find((c) => c.id === contentId);

  if (!content) return <ContentPicker onPick={setContentId} onCommitted={onCommitted} />;
  return <Customise key={content.id} content={content} onBack={() => setContentId(null)} onCommitted={onCommitted} onOpen={onOpen} />;
}

// ── Step 1: content type ──

function ContentPicker({ onPick, onCommitted }: { onPick: (id: string) => void; onCommitted: () => void }) {
  const state = useGameState();
  const niche = findNiche(state.player.niche);
  const firstOffer = acceptedOffers(state)[0]?.id;
  const firstContract = activeContracts(state)[0]?.id;

  return (
    <ul className="content-list" aria-label="Content type">
      {visibleContent(state).map((c) => {
        const locked = !meetsRequirements(state.player, contentRequirements(state.player, c));
        const offerFor = c.id === 'brand-deal' ? firstContract : firstOffer;
        const blocked = blockedReason(state, c, offerFor);
        const autoOnly = c.manual === false;
        const auto = locked ? null : assessPost(state, c.id, { ...DEFAULT_OPTIONS, offerId: offerFor }, { kind: 'auto' });
        return (
          <li key={c.id} className="content-row lockable">
            <button
              type="button"
              className="content-row__main"
              onClick={() => onPick(c.id)}
              disabled={locked || autoOnly}
              title={autoOnly ? `${c.description} Automatic only for now: its mini-game is still to be designed.` : `${c.description} Click to create it yourself.`}
            >
              <strong>{c.name}</strong>
              <span className="content-row__meta">
                <AffinityDots value={niche.affinity[c.affinityKind]} />
                <Stat icon="slot" value={c.slots} label="Slots" tone="muted" />
                {auto && (
                  <span className="content-row__estimate" title="Automatic estimate: default settings, reduced rewards">
                    <Stat icon="fan" value={`+${formatRange(auto.range.fans)}`} label="Fans (Automatic)" tone="good" />
                    <Stat icon="heart" value={formatRange(auto.range.likes)} label="Likes (Automatic)" />
                  </span>
                )}
                {autoOnly && !locked && <span className="small muted">Automatic only</span>}
                {c.conditional === 'unboxing' && state.van.toFilm && <span className="small muted">{findBoxTier(state.van.toFilm).name}</span>}
              </span>
            </button>
            <span className="content-row__actions">
              <button
                type="button"
                className="mini-btn mini-btn--auto"
                disabled={Boolean(blocked)}
                title={blocked ?? 'Post now with default settings'}
                onClick={() => {
                  onCommitted();
                  startAction(c.id, 'auto', { ...DEFAULT_OPTIONS, offerId: offerFor });
                }}
              >
                Automatic
                <span>Reduced rewards</span>
              </button>
            </span>
            {locked && <LockOverlay compact why={describeRequirements(contentRequirements(state.player, c))} />}
          </li>
        );
      })}
    </ul>
  );
}

/** A trend tag on any choice that fits today's trend. */
function TrendTag({ tag }: { tag: string }) {
  return <span className="trend-tag" title="Fits today's trend">{tag}</span>;
}

// ── Step 2: customise ──

type CustomiseProps = { content: ContentDef; onBack: () => void; onCommitted: () => void; onOpen: (r: PanelRequest | null) => void };

function Customise({ content, onBack, onCommitted, onOpen }: CustomiseProps) {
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

  function create() {
    onCommitted();
    startAction(content.id, 'manual', options);
  }

  return (
    <div className="composer">
      <div className="composer__head">
        <button type="button" className="text-button" onClick={onBack}>← Content</button>
        <strong>{content.name}</strong>
        <Stat icon="slot" value={content.slots} label="Slots" tone="muted" />
      </div>

      {/* Trend: context, not a setting */}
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

      <PostPreview content={content} options={options} match={match} />

      <div className="composer__options">
        <div className="option-row">
          <span className="option-row__label">Outfit</span>
          <span className="row" style={{ gap: 'var(--space-2)' }}>
            {match.outfit ? <TrendTag tag={tag} /> : <strong className="small">#{style ?? 'none'}</strong>}
          </span>
          <button type="button" className="text-button small" onClick={() => onOpen({ id: 'style' })}>Change</button>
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

        <div className="option-row">
          <span className="option-row__label">Tone</span>
          <Segmented<ToneId>
            label="Caption tone"
            options={CAPTION_TONES.map((t) => ({ value: t.id, label: t.label, title: t.effect }))}
            value={options.tone}
            onChange={(tone) => set({ tone })}
          />
        </div>

        {content.options.includes('pose') && (
          <div className="option-row">
            <span className="option-row__label">Pose</span>
            <div className="pose-grid" role="radiogroup" aria-label="Pose">
              {POSES.map((p) => (
                <button key={p} type="button" role="radio" aria-checked={options.pose === p} className={`location ${options.pose === p ? 'is-on' : ''}`} onClick={() => set({ pose: p })}>
                  <span>{p}</span>
                  {poseFitsTrend(state, p) && <TrendTag tag={tag} />}
                </button>
              ))}
            </div>
          </div>
        )}

        {locations.length > 1 && (
          <div className="option-row option-row--top">
            <span className="option-row__label">Location</span>
            <div className="location-grid" role="radiogroup" aria-label="Shooting location">
              {locations.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={options.location === l.id}
                  className={`location ${options.location === l.id ? 'is-on' : ''}`}
                  onClick={() => set({ location: l.id })}
                  title={[reachArrows(l.reach) ? `Reach ${reachArrows(l.reach)}` : '', l.heat ? `Heat ${heatArrows(l.heat.points)} ${l.heat.trouble}` : ''].filter(Boolean).join(' · ') || 'Safe: no bonus, no Heat'}
                >
                  <span>{l.name}</span>
                  <span className="location__fx">
                    {locationFitsTrend(state, l.id) && <TrendTag tag={tag} />}
                    {reachArrows(l.reach) && <span>{reachArrows(l.reach)}</span>}
                    {l.heat && <Icon name="heat" size={12} />}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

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

      {/* Manual estimate (D-04): the range covers every Perfect Shot result, 1★ to 3★ */}
      <EstimateRow estimate={estimate} slots={content.slots} />

      {blocked && <p className="action-notice small">{blocked}</p>}

      <button type="button" className="create-btn" disabled={Boolean(blocked)} onClick={create} title={`Mini-game: ${content.miniGame}`}>
        Create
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
