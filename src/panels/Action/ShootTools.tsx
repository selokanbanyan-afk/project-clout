// ─────────────────────────────────────────────────────────────
// SHOOT TOOLS (v0.9): the composer's step 2, like a camera app.
//   TrendMeter  how well the post rides today's trend, as a bar
//   ToolDock    one big icon per choice; a tick = fits the trend,
//               a # = something in there would fit it
//   Tray        the open tool's choices, as pictures:
//                 Place   small pictures of the places
//                 Pose    the player's own character in each pose (photos)
//                 Move    what happens in a video, stream or collab (data/contentMoves.ts)
//                 Face    the player's own face, each expression
//                 Vibe    the caption's tone, with what it does
//                 Outfit  what is worn and the saved outfits
//                 Topic, Sound, Offer, Niche  for the posts that use them
// Wide screens: the tray is a grid that scrolls with the sheet.
// Phones: one row to swipe, so the preview stays in view (shoot.css).
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { PanelRequest } from '../../app/panelTypes';
import { FACE_VIEW, LookThumb } from '../../character/LookThumb';
import type { RigCharacter } from '../../character/characterAssets';
import { Icon, type IconName } from '../../components/Icon';
import { PlacePic } from '../../components/PlacePic';
import { picture } from '../../utils/picturePack';
import { SOUND, TREND_WEIGHTS } from '../../config/contentConfig';
import { CAPTION_TONES, type ContentDef, type ToneId } from '../../data/actions';
import { EXPRESSIONS, kitWardrobe, rigCharacter } from '../../data/character';
import { findBrand } from '../../data/creators';
import { LOCATION_GROUPS, findLocation, reachArrows, type LocationGroup } from '../../data/locations';
import { POSE_FAMILIES, poseFamily, poseName } from '../../data/look';
import { locationScene } from '../../data/sceneMap';
import { carriesSeries } from '../../game/series';
import { beatsRival } from '../../game/rivalMove';
import { rivalPerson } from '../../game/social';
import { findBoxTier } from '../../data/van';
import { VAN_POOL } from '../../data/vanPool.js';
import { liveFavour } from '../../game/social';
import { TOPIC_HEAT, findTrend, topicsFor } from '../../data/trends';
import type { TrendCompat } from '../../game/performance';
import { placesFor } from '../../game/autoPost';
import { findMove, moveOptions, movesFor } from '../../data/contentMoves';
import { newsOpen } from '../../game/morningNews';
import { heatArrows, locationFitsTrend, nextTrendDay, outfitStyle, poseFitsTrend, trendTopic, type acceptedOffers } from '../../game/selectors';
import { keptBoxes } from '../../game/shopping';
import { wearOutfit } from '../../game/style';
import type { ComposerOptions, GameState } from '../../game/types';
import { capture, persist, type Picture } from '../../world/capture';
import { playerPlace } from '../../world/PostPicture';
import { useSceneApi } from '../../world/scene';
import { NICHE_ICON, TOPIC_PICTURE } from './actionIcons';
import { TOPIC_ART } from './topicArt';
import './shoot.css';

export type ToolId = 'place' | 'pose' | 'move' | 'face' | 'vibe' | 'outfit' | 'topic' | 'sound' | 'offer' | 'niche' | 'box';
/** `fit`: 'yes' this choice fits today's trend, 'could' another one here would, undefined = no trend to fit. */
type Tool = { id: ToolId; name: string; icon: IconName; tut?: string; value: string; fit?: 'yes' | 'could' };

const TONE_ICON: Record<ToneId, IconName> = { wholesome: 'sweet', neutral: 'chill', spicy: 'spicy' };
const GROUP_ICON: Record<LocationGroup, IconName> = { outdoors: 'outdoors', town: 'town', indoors: 'indoors', shops: 'shops' };

/** The tools this post uses, each with what is picked now. */
export function shootTools(state: GameState, content: ContentDef, options: ComposerOptions, match: TrendCompat): Tool[] {
  const has = (o: ContentDef['options'][number]) => content.options.includes(o);
  const trend = match.content ? findTrend(state.player.niche, state.trend.tag) : undefined;
  const fit = (yes: boolean, could = true) => (trend ? (yes ? 'yes' as const : could ? 'could' as const : undefined) : undefined);
  const tone = CAPTION_TONES.find((t) => t.id === options.tone)!;
  // A photo has a pose and a face; a video, stream or collab has something that happens in it (data/contentMoves.ts).
  const moves = movesFor(content.id);
  const list: (Tool | false)[] = [
    has('topic') && { id: 'topic', name: 'Topic', icon: NICHE_ICON[content.niche ?? state.player.niche] ?? 'star', value: options.topic ?? '', fit: trendTopic(state) ? fit(match.main) : undefined },
    content.id === 'unboxing' && { id: 'box', name: 'Box', icon: 'box', value: findBoxTier(options.boxId ?? '').name },
    has('offer') && { id: 'offer', name: 'Offer', icon: 'deal', value: '' },
    placesFor(content).length > 1 && { id: 'place', name: 'Place', icon: 'map', tut: 'composer.place', value: findLocation(options.location).name, fit: fit(match.location) },
    Boolean(moves) && { id: 'move', name: moves!.tool, icon: moves!.icon, value: findMove(content.id, options.move)?.name ?? '', fit: fit(match.pose) },
    !moves && has('pose') && { id: 'pose', name: 'Pose', icon: 'pose', tut: 'composer.pose', value: poseName(options.rigPose ?? 'stand'), fit: fit(match.pose) },
    !moves && { id: 'face', name: 'Face', icon: 'face', tut: 'composer.face', value: EXPRESSIONS.find((e) => e.id === (options.expression ?? 'calm'))?.name ?? '' },
    { id: 'vibe', name: 'Vibe', icon: 'vibe', tut: 'composer.tone', value: tone.label },
    { id: 'outfit', name: 'Outfit', icon: 'swap', value: `#${outfitStyle(state) ?? 'none'}`, fit: trend?.kind === 'style' ? fit(match.outfit) : undefined },
    has('music') && { id: 'sound', name: 'Sound', icon: 'sound', value: options.music ? 'Trending' : 'Your own' },
    Boolean(state.player.niche2) && { id: 'niche', name: 'For', icon: NICHE_ICON[(options.forNiche === 'secondary' ? state.player.niche2 : state.player.niche) ?? ''] ?? 'star', value: (options.forNiche === 'secondary' ? state.player.niche2 : state.player.niche) ?? '' },
  ];
  return list.filter((t): t is Tool => Boolean(t));
}

/** Today's trend and how much of it this post rides: outfit (or topic) 60%, place 20%, pose 20%. */
export function TrendMeter({ state, match, contentId }: { state: GameState; match: TrendCompat; contentId: string }) {
  if (!state.trend.tag && !newsOpen(state)) return null;
  if (!state.trend.tag) return <div className="trend-meter is-none small muted"><Icon name="trend" size={16} /> {state.trend.next ? <><strong>#{state.trend.next}</strong> starts Day {nextTrendDay(state)}</> : <>No trend right now · next on Day {nextTrendDay(state)}</>}</div>;
  const pct = Math.round(match.score * 100);
  const parts: [string, number, boolean][] = [
    [trendTopic(state) ? `Topic: ${trendTopic(state)}` : 'Outfit', TREND_WEIGHTS.main, match.main],
    ['Place', TREND_WEIGHTS.location, match.location],
    [movesFor(contentId)?.tool ?? 'Pose', TREND_WEIGHTS.pose, match.pose],
  ];
  return (
    <div className={`trend-meter ${pct >= 100 ? 'is-full' : ''}`} title={`Trend match: ${parts.map(([n, w, on]) => `${on ? '✓' : '✗'} ${n} ${Math.round(w * 100)}%`).join(' · ')}\nDay ${state.trend.dayOfTrend} of the trend.`}>
      <Icon name="trend" size={16} />
      <strong>#{state.trend.tag}</strong>
      {match.content ? (
        <>
          <span className="trend-meter__bar" role="meter" aria-label="Trend match" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            {parts.map(([n, w, on]) => <i key={n} className={on ? 'is-on' : ''} style={{ flexGrow: w * 10 }} />)}
          </span>
          <b key={pct} className="trend-meter__pct">{pct >= 100 ? 'Perfect!' : `${pct}%`}</b>
          {match.repeat && match.rides && <span className="small muted" title="Riding the same trend again within a week pays less">again</span>}
        </>
      ) : <span className="small muted">not for this post</span>}
    </div>
  );
}

/** The row of tools. */
export function ToolDock({ tools, active, onPick }: { tools: Tool[]; active: ToolId; onPick: (id: ToolId) => void }) {
  return (
    <div className="shoot-dock" role="tablist" aria-label="Set up the post" style={{ ['--tools' as string]: tools.length }}>
      {tools.map((t) => (
        <button key={t.id} type="button" role="tab" aria-selected={t.id === active} data-tut={t.tut} className={`shoot-tool ${t.id === active ? 'is-on' : ''}`} onClick={() => onPick(t.id)} title={`${t.name}: ${t.value}${t.fit === 'yes' ? ' · fits today\'s trend' : t.fit === 'could' ? ' · something here fits today\'s trend' : ''}`}>
          <Icon name={t.icon} size={32} />
          <span className="shoot-tool__name">{t.name}</span>
          {t.value && <span className="shoot-tool__value">{t.value}</span>}
          {t.fit && <span className={`shoot-tool__fit is-${t.fit}`}>{t.fit === 'yes' ? <Icon name="check" size={16} /> : '#'}</span>}
        </button>
      ))}
    </div>
  );
}

// ── Trays ──

type TrayProps = {
  tool: ToolId; state: GameState; content: ContentDef; options: ComposerOptions; set: (change: Partial<ComposerOptions>) => void;
  offers: ReturnType<typeof acceptedOffers>; captionFor: (tone: ToneId) => string; ownCaption: boolean; onOpen: (r: PanelRequest | null) => void;
};

export function Tray(p: TrayProps) {
  switch (p.tool) {
    case 'place': return <PlaceTray {...p} />;
    case 'pose': return <PoseTray {...p} />;
    case 'move': return <MoveTray {...p} />;
    case 'face': return <FaceTray {...p} />;
    case 'vibe': return <VibeTray {...p} />;
    case 'outfit': return <OutfitTray {...p} />;
    case 'topic': return <TopicTray {...p} />;
    case 'sound': return <SoundTray {...p} />;
    case 'offer': return <OfferTray {...p} />;
    case 'box': return <BoxTray {...p} />;
    case 'niche': return <NicheTray {...p} />;
  }
}

/** A tray of picture cards. When it opens (or `show` changes) the picked card is brought into view. */
function Cards({ label, kind, show, children }: { label: string; kind: string; show?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current, on = el?.querySelector<HTMLElement>('.is-on');
    if (el) el.scrollLeft = on ? on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2 : 0;
  }, [show]);
  return <div ref={box} className={`shoot-cards shoot-cards--${kind}`} role="radiogroup" aria-label={label}>{children}</div>;
}

type CardProps = { on: boolean; name: string; onPick: () => void; title?: string; hot?: string; children?: ReactNode; note?: ReactNode; className?: string };
/** One choice: its picture, its name, and a # when it fits today's trend. */
function Card({ on, name, onPick, title, hot, children, note, className = '' }: CardProps) {
  return (
    <button type="button" role="radio" aria-checked={on} className={`shoot-card ${on ? 'is-on' : ''} ${className}`} onClick={onPick} title={title ?? name}>
      <span className="shoot-card__pic">{children}</span>
      {hot && <span className="shoot-card__hot" title={`${hot}: fits today's trend`}>#</span>}
      {note && <span className="shoot-card__note">{note}</span>}
      <span className="shoot-card__name">{name}</span>
      {on && <span className="shoot-card__tick"><Icon name="check" size={16} /></span>}
    </button>
  );
}

/** Small round filters over a tray (place groups, pose families). */
function Filters<T extends string>({ label, list, active, onPick }: { label: string; list: { id: T; name: string; icon?: IconName; hot: boolean; here: boolean }[]; active: T; onPick: (id: T) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current, on = el?.querySelector<HTMLElement>('.is-on');
    if (el && on) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, [active]);
  return (
    <div ref={box} className="shoot-filters" role="tablist" aria-label={label}>
      {list.map((f) => (
        <button key={f.id} type="button" role="tab" aria-selected={f.id === active} className={`shoot-filter ${f.id === active ? 'is-on' : ''}`} onClick={() => onPick(f.id)}>
          {f.icon && <Icon name={f.icon} size={16} />}{f.name}
          {f.hot && <b className="shoot-filter__hot" title="Something here fits today's trend">#</b>}
          {f.here && f.id !== active && <i className="shoot-filter__here" aria-label="(picked)" />}
        </button>
      ))}
    </div>
  );
}

function useMe(state: GameState): RigCharacter {
  return useMemo(() => rigCharacter(state.look, kitWardrobe(state.wardrobe.equipped)) as RigCharacter, [state.look, state.wardrobe.equipped]);
}

/** The player's own home, drawn by the engine as it is furnished now. */
/** The player's own home, drawn small (the other places have a file in public/places/). */
export function HomePic({ state }: { state: GameState }) {
  const api = useSceneApi();
  const [pic, setPic] = useState<Picture | null>(null);
  const place = api ? playerPlace(state, 'home', 1, api) : null;
  const key = place ? `thumb|${JSON.stringify(place)}` : '';
  useEffect(() => (place ? persist(() => capture(key, () => ({ place, actors: [] })), setPic) : undefined), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return pic ? <img className="place-pic" src={pic.url} alt="" draggable={false} /> : <Icon name="home" size={32} />;
}

function PlaceTray({ state, content, options, set }: TrayProps) {
  const places = placesFor(content);
  const at = findLocation(options.location);
  const [group, setGroup] = useState<LocationGroup>(at.group);
  // The dice can move to another group: follow it.
  useEffect(() => setGroup(at.group), [at.id, at.group]);
  const tag = `#${state.trend.tag}`;
  const groups = LOCATION_GROUPS.filter((g) => places.some((l) => l.group === g.id));
  return (
    <>
      {groups.length > 1 && (
        <Filters label="Kind of place" active={group} onPick={setGroup}
          list={groups.map((g) => ({ ...g, icon: GROUP_ICON[g.id], here: at.group === g.id, hot: places.some((l) => l.group === g.id && locationFitsTrend(state, l.id)) }))} />
      )}
      {liveFavour(state, 'pass') && <p className="small muted"><Icon name="pin" size={16} /> Landmark: no Heat today</p>}
      <Cards label="Place" kind="place" show={group}>
        {places.filter((l) => l.group === group).map((l) => {
          const arrows = reachArrows(l.reach);
          // ADR-089: the rival said they will be here: be first.
          const first = carriesSeries(content) && beatsRival(state, l.id);
          return (
            <Card key={l.id} name={l.name} on={l.id === options.location} onPick={() => set({ location: l.id })} hot={locationFitsTrend(state, l.id) ? tag : undefined}
              title={[l.name, first && `Get here before ${rivalPerson(state).name}`, arrows && `Reach ${arrows}`, l.heat && `Heat ${heatArrows(l.heat.points)} ${l.heat.trouble}`].filter(Boolean).join(' · ')}
              note={(first || arrows || l.heat) && <>{first && <b className="is-first">Be first</b>}{arrows && <span className="is-reach">{arrows}</span>}{l.heat && <Icon name="heat" size={16} />}</>}>
              {l.id === 'home' ? <HomePic state={state} /> : <PlacePic scene={locationScene(l.id)} />}
            </Card>
          );
        })}
      </Cards>
    </>
  );
}

function PoseTray({ state, options, set }: TrayProps) {
  const me = useMe(state);
  const pose = options.rigPose ?? 'stand';
  const mine = poseFamily(pose).id;
  const [family, setFamily] = useState(mine);
  useEffect(() => setFamily(mine), [pose, mine]);
  const f = POSE_FAMILIES.find((x) => x.id === family)!;
  return (
    <>
      <Filters label="Kind of pose" active={family} onPick={setFamily} list={POSE_FAMILIES.map((x) => ({ id: x.id, name: x.name, here: x.id === mine, hot: poseFitsTrend(state, x.trend) }))} />
      <Cards label="Pose" kind="pose" show={family}>
        {f.poses.map((p) => (
          <Card key={p} name={poseName(p)} on={p === pose} onPick={() => set({ rigPose: p, pose: f.trend })} hot={poseFitsTrend(state, f.trend) ? `#${state.trend.tag}` : undefined}>
            <LookThumb character={me} pose={p} expression={options.expression ?? 'calm'} />
          </Card>
        ))}
      </Cards>
    </>
  );
}

/** What happens in the video, stream or collab: your own character doing it, and what viewers see. */
function MoveTray({ state, content, options, set }: TrayProps) {
  const me = useMe(state);
  const tool = movesFor(content.id);
  if (!tool) return null;
  const now = findMove(content.id, options.move);
  return (
    <>
      <p className="shoot-ask small"><strong>{tool.ask}</strong>{now && <span className="muted"> {now.does}.</span>}</p>
      <Cards label={tool.ask} kind="pose" show={content.id}>
        {tool.moves.map((m) => (
          <Card key={m.id} name={m.name} title={`${m.name}: ${m.does}`} on={m.id === options.move} onPick={() => set(moveOptions(m))} hot={poseFitsTrend(state, m.trend) ? `#${state.trend.tag}` : undefined}>
            <LookThumb character={me} pose={m.pose} expression={m.face} />
          </Card>
        ))}
      </Cards>
    </>
  );
}

function FaceTray({ state, options, set }: TrayProps) {
  const me = useMe(state);
  return (
    <Cards label="Face" kind="face" show="face">
      {EXPRESSIONS.map((e) => (
        <Card key={e.id} name={e.name} on={e.id === (options.expression ?? 'calm')} onPick={() => set({ expression: e.id })}>
          <LookThumb character={me} expression={e.id} view={FACE_VIEW} scale={2} />
        </Card>
      ))}
    </Cards>
  );
}

/** What each tone does (config/contentConfig.ts TONE), as signs. */
const TONE_SIGNS: Record<ToneId, [IconName, string, 'good' | 'bad'][]> = {
  wholesome: [['fan', '▲', 'good'], ['heart', '▼', 'bad']],
  neutral: [],
  spicy: [['heart', '▲', 'good'], ['hater', '▲', 'bad'], ['heat', '▲', 'bad']],
};

function VibeTray({ options, set, captionFor, ownCaption }: TrayProps) {
  return (
    <>
      <div className="vibes" role="radiogroup" aria-label="Vibe: the caption's tone">
        {CAPTION_TONES.map((t) => (
          <button key={t.id} type="button" role="radio" aria-checked={options.tone === t.id} className={`vibe vibe--${t.id} ${options.tone === t.id ? 'is-on' : ''}`} onClick={() => set({ tone: t.id })} title={t.effect}>
            <Icon name={TONE_ICON[t.id]} size={32} />
            <span className="vibe__text">
              <span className="vibe__head"><strong>{t.label}</strong>
                <span className="vibe__fx">{TONE_SIGNS[t.id].length ? TONE_SIGNS[t.id].map(([icon, sign, tone]) => <span key={icon} className={`is-${tone}`}><Icon name={icon} size={16} />{sign}</span>) : <span className="muted">Safe</span>}</span>
              </span>
              {!ownCaption && <q>{captionFor(t.id)}</q>}
            </span>
          </button>
        ))}
      </div>
      {ownCaption && <p className="vibe__own small"><q>{captionFor(options.tone)}</q></p>}
    </>
  );
}

function OutfitTray({ state, onOpen }: TrayProps) {
  const me = useMe(state);
  const style = outfitStyle(state);
  const same = (o: Partial<Record<string, string>>) => JSON.stringify(Object.entries(o).filter(([, v]) => v).sort()) === JSON.stringify(Object.entries(state.wardrobe.equipped).filter(([, v]) => v).sort());
  const saved = state.wardrobe.outfits.map((o, i) => ({ o, i })).filter(({ o }) => o && Object.values(o).some(Boolean));
  const worn = saved.find(({ o }) => same(o!));
  return (
    <Cards label="Outfit" kind="pose" show="outfit">
      {!worn && <Card name={`Now · #${style ?? 'none'}`} on onPick={() => undefined}><LookThumb character={me} /></Card>}
      {saved.map(({ o, i }) => (
        <Card key={i} name={`Outfit ${i + 1}`} on={worn?.i === i} onPick={() => wearOutfit(i)}>
          <LookThumb character={rigCharacter(state.look, kitWardrobe(o!)) as RigCharacter} />
        </Card>
      ))}
      {/* Style remembers the composer: Back returns to this step with every choice kept. */}
      <button type="button" className="shoot-card shoot-card--more" onClick={() => onOpen({ id: 'style', from: { id: 'action', tab: 'content' } })}>
        <span className="shoot-card__pic"><Icon name="style" size={32} /></span>
        <span className="shoot-card__name">Wardrobe ›</span>
      </button>
    </Cards>
  );
}

/** A topic's own pixel picture (topicArt.ts), or its emoji. */
function TopicPicture({ topic }: { topic: string }) {
  const art = TOPIC_ART[topic];
  if (!art) return <span className="shoot-card__emoji">{TOPIC_PICTURE[topic] ?? '⭐'}</span>;
  return (
    <svg className="shoot-card__art" viewBox={`0 0 ${art.rows[0].length} ${art.rows.length}`} aria-hidden="true" shapeRendering="crispEdges">
      {art.rows.flatMap((row, y) => [-30, row.length].map((x) => <rect key={`${y}:${x}`} x={x} y={y} width={30} height={1} fill={art.colors[art.side ?? row.at(x < 0 ? 0 : -1)!]} />))}
      {art.rows.flatMap((row, y) => [...row.matchAll(/(.)\1*/g)].map((m) => <rect key={`${y}-${m.index}`} x={m.index} y={y} width={m[0].length} height={1} fill={art.colors[m[1]]} />))}
    </svg>
  );
}

function TopicTray({ state, content, options, set }: TrayProps) {
  return (
    <Cards label="Topic" kind="tile" show="topic">
      {topicsFor(content.niche ?? state.player.niche, content.topics).map((t) => {
        const heat = TOPIC_HEAT[t];
        return (
          <Card key={t} name={t} on={options.topic === t} onPick={() => set({ topic: t })} hot={trendTopic(state) === t ? `#${state.trend.tag}` : undefined}
            title={heat ? `${t} · Heat ${heatArrows(heat.points)} ${heat.trouble}` : t} note={heat && <Icon name="heat" size={16} />}>
            <TopicPicture topic={t} />
          </Card>
        );
      })}
    </Cards>
  );
}

function SoundTray({ options, set }: TrayProps) {
  return (
    <Cards label="Sound" kind="tile" show="sound">
      <Card name="Your own sound" on={!options.music} onPick={() => set({ music: false })} title="No bonus, no risk"><Icon name="chill" size={32} /></Card>
      <Card name="Trending sound" on={options.music} onPick={() => set({ music: true })} title={`Likes ▲ · Heat ${heatArrows(SOUND.heat)} ${SOUND.trouble}`} note={<><Icon name="heart" size={16} /><span className="is-reach">▲</span><Icon name="heat" size={16} /></>}><Icon name="sound" size={32} /></Card>
    </Cards>
  );
}

function OfferTray({ state, content, options, set, offers }: TrayProps) {
  if (!offers.length) return <p className="small muted">{content.id === 'brand-deal' ? 'No contract running' : 'None accepted'}</p>;
  return (
    <Cards label="Offer" kind="tile" show="offer">
      {offers.map((o) => {
        const s = state.flaunt.offers[o.id];
        const when = o.contract ? `${s?.progress ?? 0}/${o.contract.posts} posts · Day ${s?.dueDay}` : `By Day ${s?.dueDay}`;
        return (
          <Card key={o.id} name={findBrand(o.brandId)?.name ?? 'Brand'} on={options.offerId === o.id} onPick={() => set({ offerId: o.id })} title={o.requirement} className="shoot-card--wide">
            <Icon name={o.contract ? 'deal' : 'gift'} size={32} /><span className="small">{when}</span>
          </Card>
        );
      })}
    </Cards>
  );
}

/** Unboxing: the boxes in storage; the picked one is opened on camera. */
function BoxTray({ state, options, set }: TrayProps) {
  return (
    <Cards label="Box" kind="tile" show="box">
      {keptBoxes(state).map((id) => {
        const box = VAN_POOL.boxes.find((b) => b.id === id)!;
        return (
          <Card key={id} name={box.name} on={options.boxId === id} onPick={() => set({ boxId: id })} title={`${box.name}: ${state.van.boxes[id]} in storage`} note={<b>×{state.van.boxes[id]}</b>}>
            <img className="shoot-card__box" src={picture(`${import.meta.env.BASE_URL}shops/${box.picture}`)} alt="" draggable={false} />
          </Card>
        );
      })}
    </Cards>
  );
}

function NicheTray({ state, options, set }: TrayProps) {
  const pick = options.forNiche ?? 'primary';
  return (
    <Cards label="Niche" kind="tile" show="niche">
      <Card name={state.player.niche} on={pick === 'primary'} onPick={() => set({ forNiche: 'primary' })} title="Your main niche"><Icon name={NICHE_ICON[state.player.niche] ?? 'star'} size={32} /></Card>
      <Card name={state.player.niche2 ?? ''} on={pick === 'secondary'} onPick={() => set({ forNiche: 'secondary' })} title="Secondary niche: its affinity at 80%"><Icon name={NICHE_ICON[state.player.niche2 ?? ''] ?? 'star'} size={32} /></Card>
    </Cards>
  );
}
