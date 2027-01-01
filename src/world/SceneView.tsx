// ─────────────────────────────────────────────────────────────
// SCENE VIEW (M12-2, ADR-039): a moving home or location from the
// Neon Editorial scene engine, with characters on its floor.
//
// Three stacked canvases at the engine's 440 × 216: the place's back
// layer, the characters, and the front layer they walk behind. The
// stack is scaled by a whole number when it fits (crisp pixels), and
// centred on the theme's stage colour.
//
// - The place moves 10 times a second (lamps, water, screens, plants)
//   and its people about 20 times a second. With Background motion
//   Off the place is drawn once (a still); characters keep breathing,
//   as before (lead, Dec 16).
// - Characters: the first actor is the player. A click on a character
//   calls onActorClick; a click on the floor walks the player there
//   (when it is wandering).
// - Until the engine has loaded, the view is a plain stage.
// - v0.9 (mobile): every view keeps its own last picture (its layers' pixels). iOS can throw a
//   canvas's pixels away (another app, the lock screen, low memory) and a canvas loses them
//   whenever its size changes, so a view paints that picture again when the page shows again
//   or its canvases change size, even while a newer view covers it (an event card). The view
//   on top also draws afresh then, with Background motion Off too (a still, as before).
// ─────────────────────────────────────────────────────────────

import { crowdLine, crowdName } from '../data/crowdText';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { RigCharacter } from '../character/characterAssets';
import MOTION from '../assets/ui/motion.json';
import { Actor, type ActorMode } from './actor';
import { CAMERA_X, HEADROOM, SCENE_H, SCENE_W, bounce, claim, enterPlace, isTop, onScene, placeKey, release, sceneGeneration, stepPets, tintForLight, type Live, type PlaceSpec, type SceneApi } from './scene';
import { Scratch } from './scratch';
import './SceneView.css';

export type ActorSpec = {
  key: string; character: RigCharacter; mode: ActorMode; dir?: 1 | -1; offset?: number;
  /** Playtest (Dec 21): on entering the place, start here (scene px from the entry point) and walk to `offset`. Ignored with motion Off. */
  enter?: number;
  /** Playtest (Dec 21): glance the way `dir` faces while holding a pose (two people talking). */
  look?: boolean;
  /** v0.8 (event scenes): when `offset` changes while holding a pose, walk there (e.g. off the screen) instead of appearing there. */
  walk?: boolean;
};

type Props = {
  place: PlaceSpec;
  actors: ActorSpec[];
  motion: boolean;
  label: string;
  onActorClick?: (key: string) => void;
  /** Clicking the floor walks the first actor there (the Studio). */
  walkOnClick?: boolean;
  className?: string;
  /**
   * 'whole' (default): the largest whole-number scale that fits, centred.
   * 'cover' (M12-4 follow-up): fill the box completely at any scale, cropping the top or the sides
   * (the sides follow the first character). Fractional scales are drawn "sharp bilinear": the scene is
   * enlarged by a whole number first, then smoothed down to the size, so pixels stay even.
   * 'height' (lead, Dec 17): the full height always shows; a box wider than the scene leaves margins at
   * the sides, a narrower one crops the sides and follows the first character. On very wide screens
   * (FILL_FROM) it zooms in instead of leaving margins: the ceiling goes first, then the floor.
   * 'fill' (ADR-088): 'height', but it always zooms in instead of leaving margins, at any width.
   */
  fit?: 'whole' | 'cover' | 'height' | 'fill';
  /**
   * v0.8 (event cards): with fit 'height', enlarge past the box's height by this much and crop: the scene
   * height `y` (scene px) is kept in the middle, and sideways the view follows `dx` px right of the first
   * character (the middle of a group). Feet and the ceiling may be cut off.
   */
  zoom?: { k: number; y: number; dx?: number };
  /** ADR-115: a full screen is opening over this view: it stops at once, so the opening has the time. */
  covered?: boolean;
  children?: ReactNode;
};

const SHADOW: [number, number][] = [[17, -2], [23, -1], [25, 0], [23, 1], [17, 2]];
/**
 * ADR-115: how often a character's picture is drawn again (ms): walking, and standing (breathing, blinking, poses).
 * Where it stands on the screen is moved on every frame, so a walk is smooth whatever this is. A slow device draws
 * the picture less often, so it never takes more than about a fifth of the time (COST_SHARE).
 */
const POSE_MS = { walk: 33, still: 50, most: 100 };
const COST_SHARE = 5;
/** The view glides to a character further away than this (screen px), instead of jumping. */
const GLIDE_FROM = 24;
/** How much of the room is painted past each side of the box (scene px), so the view can pan a little before the next painting. */
const PAN_ROOM = 40;
/** From this box width (px: ultrawide and very large screens) a scene zooms in to fill the box instead of leaving margins. */
const FILL_FROM = 1500;
/** ADR-116: where only a narrow part of the room is in view (a phone's Studio; less than `view` scene px), the camera in the corner is drawn at this size. */
const SMALL_CAMERA = { size: 0.66, view: 240 };
/** v0.9 (mobile): how far past a whole number the scale must go before the canvas resolution follows. */
const RES_SLACK = 0.1;

/** Two pictures with the same pixels. */
function same(a: Uint32Array, b: Uint32Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** Where one may walk to on the right: 36 from the picture's edge (440's WALK_AREA in a wider room). */
const walkMax = (width: number) => width - 36;

export function SceneView({ place, actors, motion, label, onActorClick, walkOnClick, className = '', fit = 'whole', zoom, covered = false, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const mid = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const frameEl = useRef<HTMLDivElement>(null);
  const [api, setApi] = useState<SceneApi | null>(null);
  const [scale, setScale] = useState(1);
  const [sw, setSw] = useState(SCENE_W);
  const corner = useRef<HTMLCanvasElement>(null);
  const [say, setSay] = useState<{ name: string; line: string; x: number; y: number; at: number } | null>(null);
  useEffect(() => {
    if (!say) return;
    const t = window.setTimeout(() => setSay(null), 3600);
    return () => window.clearTimeout(t);
  }, [say]);
  const key = placeKey(place);

  // Everything the loop reads lives here, so the loop never restarts.
  const live = useRef({
    api: null as SceneApi | null,
    place,
    placed: '',
    furniture: {} as Record<string, string>,
    scene: null as Live | null,
    actors: new Map<string, Actor>(),
    specs: actors,
    motion,
    dirty: true,
    tick: 0,
    lastTick: 0,
    lastCrowd: 0,
    lastActors: 0,
    /** ADR-115: when the characters last moved, what drawing them costs (ms), and where the picture on screen has the first one. */
    lastMove: 0,
    actorCost: 0,
    drawnX: 0,
    drawnY: 0,
    /** ADR-115: the columns of the characters' layer in use (scene px), so only those are cleared and copied. */
    cols: null as [number, number] | null,
    gliding: false,
    /** ADR-115: the columns of the room last painted (scene px). A narrow box shows a part of a wide room: only that part is painted. */
    span: [0, 0] as [number, number],
    covered: false,
    owner: null as ReturnType<typeof claim> | null,
    token: 0,
    o0: new ImageData(SCENE_W, SCENE_H),
    o2: new ImageData(SCENE_W, SCENE_H),
    /** Preview 17: the picture's width (homes up to 660; the view pans) and the camera in the screen's corner. */
    sw: SCENE_W,
    cam: null as ImageData | null,
    camY: 0,
    boxW: 0,
    zoomDx: 0 as number,
    pan: 0,
    dropPending: false,
    gen: 0,
    camDrawn: -1,
    /** v0.9: the light this view last showed (a change fades over --motion-light-change). */
    light: -1,
    /** v0.9: the view has followed its character at least once in this place (later big moves glide). */
    panReady: false,
    /** v0.9 (mobile): the page showed again or a canvas came back: paint the last picture again (any view) and look again. */
    wake: true,
    /** v0.9 (mobile): the canvases' size when last painted (a change clears them). */
    painted: '',
    /** v0.9 (mobile): the canvas resolution in use (it changes only when the scale is clearly past a whole number). */
    res: 0,
    resSet: false,
  });
  const s = live.current;
  s.specs = actors;
  s.motion = motion;
  s.covered = covered;

  // Load the engine (once for the whole game).
  useEffect(() => {
    // v0.9 (mobile): however many tries the download takes (scene.ts keeps trying), the view gets it.
    return onScene((a) => { s.api = a; setApi(a); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Whole-number scaling to the box. A box narrower than the scene (phones, tall windows) is filled by
  // height instead, and the view follows the first character sideways.
  const [follow, setFollow] = useState(false);
  const [lift, setLift] = useState(0);
  const [fill, setFill] = useState(false);
  const zoomKey = zoom ? `${zoom.k}|${zoom.y}` : '';
  s.zoomDx = zoom?.dx ?? 0;
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (fit !== 'whole') {
        const tall = height / SCENE_H, wide = width / sw;
        const full = tall * (zoom?.k ?? 1);
        const fills = (fit === 'fill' || (fit === 'height' && !zoom && width >= FILL_FROM)) && wide > full;
        const k = fills ? wide : fit === 'cover' ? Math.max(width / SCENE_W, tall) : full;
        setFill(fills);
        setScale(k); setFollow(sw * k > width + 1);
        const heads = -Math.min(SCENE_H * k - height, HEADROOM * k);
        const centred = zoom ? Math.min(0, Math.max(height - SCENE_H * k, height / 2 - zoom.y * k)) : 0;
        // Filled by width in a low box: people's heads are kept, their feet go (never the other way round).
        setLift(Math.round(!fills ? centred : zoom ? Math.max(centred, heads) : heads));
      } else {
        const fitK = Math.min(width / SCENE_W, height / SCENE_H);
        const tall = Math.floor(height / SCENE_H);
        if (fitK < 1.5 && tall >= 1 && SCENE_W * tall > width) { setScale(tall); setFollow(true); }
        else { const k = fitK >= 1 ? Math.floor(fitK) : Math.max(0.25, fitK); setScale(k); setFollow(sw * k > width + 1); }
      }
      s.boxW = width;
      s.painted = ''; // another size: paint all of it again, a view under a card too
    });
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fit, sw, zoomKey]);

  // Only a view that is on screen takes the engine (a hidden composer preview must not take it from the Studio).
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShown(e.isIntersecting && e.intersectionRect.width > 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Enter the place (and enter it again when this view comes back to the top).
  useEffect(() => {
    if (!api) return;
    if (!shown) { if (s.owner) { release(s.owner); s.owner = null; } return; }
    const enter = async () => {
      const token = ++s.token;
      const p = s.place;
      if (!s.owner || !isTop(s.owner)) return;
      // Furniture that changed since the last time drops in.
      const dropped = new Set<string>();
      if (p.kind === 'home') {
        for (const [slot, f] of Object.entries(p.furniture)) if (s.furniture[slot] !== undefined && s.furniture[slot] !== f.v) dropped.add(slot);
        s.furniture = Object.fromEntries(Object.entries(p.furniture).map(([k, f]) => [k, f.v]));
      }
      const scene = await enterPlace(api, p, s.scene, dropped, () => token === s.token && Boolean(s.owner && isTop(s.owner)));
      if (!scene || token !== s.token || !s.owner || !isTop(s.owner)) return;
      s.scene = scene;
      // Preview 17: a wider room; the layers grow with it, and the view pans after the character.
      if (scene.width !== s.sw) {
        s.sw = scene.width;
        s.o0 = new ImageData(s.sw, SCENE_H); s.o2 = new ImageData(s.sw, SCENE_H);
        setSw(s.sw);
      }
      for (const a of s.actors.values()) { a.maxX = walkMax(s.sw); if (a.tx > a.maxX) a.goTo(a.maxX); }
      // v0.9: the same place in another light (night → morning, a slot later): the old picture fades
      // into the new one instead of cutting. Coming back to the same place in the same light keeps
      // the picture as it is (the camera in the corner included).
      const sameWhere = (p.kind === 'home' ? `home:${p.home}` : `loc:${p.id}`) === s.placed;
      if (sameWhere && s.light >= 0 && s.light !== p.light) fadeFrom(frameEl.current, [back.current, front.current, corner.current]);
      s.light = p.light;
      if (!sameWhere || scene.camera === undefined) s.cam = null;
      // Placed while the Studio was covered (the Home screen): drop in when it shows again.
      if (dropped.size) s.dropPending = true;
      // A new place: characters come in at its entry point.
      const where = p.kind === 'home' ? `home:${p.home}` : `loc:${p.id}`;
      if (where !== s.placed) {
        s.placed = where;
        s.panReady = false;
        const x = scene.entry;
        for (const [k, a] of s.actors) {
          const spec = s.specs.find((q) => q.key === k), to = x + (spec?.offset ?? 0);
          // Walking in (a hangout's other person): start a few steps away, then walk to the spot.
          if (spec?.enter !== undefined && s.motion) { a.place(x + spec.enter); a.walkIn(to); } else a.place(to);
        }
      }
      s.dirty = true;
    };
    // v0.9 (ADR-091): a room that could not be unpacked (a phone short of memory) is tried again, not left empty.
    const tryEnter = (n = 0) => { enter().catch((e) => { console.warn('Place failed, trying again', e); if (n < 5) window.setTimeout(() => tryEnter(n + 1), 500 * (n + 1)); }); };
    s.place = place;
    // v0.8 (M13-1): only the view on top may switch the engine's place. A covered Studio whose slot changed
    // (Afternoon → Evening while a hangout shows) used to switch the engine to its night room under the hangout.
    if (!s.owner) s.owner = claim(() => tryEnter());
    if (isTop(s.owner)) tryEnter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, key, shown]);

  useEffect(() => () => { if (s.owner) release(s.owner); s.owner = null; }, [s]);

  // Keep the actors in step with the props (look, mode, who is there).
  useEffect(() => {
    const seen = new Set<string>();
    for (const spec of actors) {
      seen.add(spec.key);
      let a = s.actors.get(spec.key);
      const x = (s.scene?.entry ?? SCENE_W / 2) + (spec.offset ?? 0);
      if (!a) { a = new Actor(spec.character, spec.mode, x, undefined, spec.dir ?? 1); a.maxX = walkMax(s.sw); s.actors.set(spec.key, a); }
      a.character = spec.character;
      a.look = Boolean(spec.look);
      const moved = a.spot !== undefined && a.spot !== x;
      a.spot = x;
      if (moved && spec.walk && s.motion && spec.mode.kind === 'pose') { a.mode = spec.mode; a.walkIn(x); continue; }
      if (JSON.stringify(a.mode) !== JSON.stringify(spec.mode) || moved) {
        a.mode = spec.mode;
        // Holding a pose: stand at the spot, facing the right way. Taking out the phone (Action opened from
        // the Studio) happens where the character stands: they stop, face front and raise the phone, so the
        // character and the view don't jump back to the middle (lead, Dec 18).
        // Still walking in: the new pose shows on arrival (no jump back to the spot).
        if (spec.mode.kind === 'pose') { if (a.entering) a.walkIn(x); else { a.place(x); if (spec.dir) a.dir = spec.dir; } }
      }
    }
    for (const k of [...s.actors.keys()]) if (!seen.has(k)) s.actors.delete(k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actors, api]);

  // The loop.
  useEffect(() => {
    let raf = 0;
    let b0 = new Uint32Array(s.o0.data.buffer), b2 = new Uint32Array(s.o2.data.buffer);
    let checkedAt = 0, visible = true, paused = false;
    /** ADR-115: what stands in front as last painted: it rarely changes, so it is not painted again for nothing. */
    let front0 = new Uint32Array(0);
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // v0.9 (mobile): pixels lost (the page was away, a canvas changed size): every view, covered or not, paints its
      // own last picture again at once; the view on top then also draws afresh (below). Two cheap reads otherwise.
      const cv = back.current;
      if (cv && (s.wake || s.painted !== `${cv.width}x${cv.height}`)) {
        if (s.wake) { s.wake = false; s.dirty = true; checkedAt = 0; }
        s.painted = `${cv.width}x${cv.height}`;
        repaint();
      }
      if (s.covered) { checkedAt = 0; return; }
      const a = s.api, scene = s.scene;
      if (!a || !scene || !s.owner || !isTop(s.owner)) return;
      // Nothing to do while the scene is covered (a full screen hides the Studio) or the tab is hidden.
      if (now - checkedAt > 250) {
        checkedAt = now;
        const el = box.current;
        visible = !document.hidden && Boolean(el && (el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : el.offsetParent));
        // Mini-games, events and the tally pause background motion (App sets data-motion-paused), but not in
        // the card's own scene: an event's passers-by used to stand frozen while its people moved.
        paused = Boolean(el?.closest('[data-motion-paused]')) && !el?.closest('.flow');
      }
      if (!visible) return;
      // A post capture borrowed the engine (v0.8): draw again, people and pets included.
      if (s.gen !== sceneGeneration()) { s.gen = sceneGeneration(); s.dirty = true; }
      // ADR-115: behind a mini-game or the tally nobody moves, the character included: the game on top gets the time.
      if (paused && !s.dirty) return;
      if (s.dropPending) {
        // Freshly placed furniture drops in now, one piece after another.
        s.dropPending = false;
        let i = 0;
        for (const q of scene.live) if (q.at) q.at = now + 45 * i++;
      }
      const { RE, CROWD } = a;
      const moving = s.motion && !paused;
      let draw = s.dirty;
      if (moving && now - s.lastTick >= 100) { s.lastTick = now; s.tick++; RE.advance(RE.room); draw = true; }
      if (moving && scene.crowdId && now - s.lastCrowd >= 48) {
        const dt = Math.min(0.1, (now - (s.lastCrowd || now)) / 1000);
        s.lastCrowd = now;
        RE.folk(CROWD.step(dt, now / 1000));
        draw = true;
      } else if (s.dirty && scene.crowdId) RE.folk(CROWD.step(0, now / 1000));
      // v0.8: the home's pets potter about (preview 12's pet rig).
      if (scene.pets?.length) {
        if (moving && now - s.lastCrowd >= 48) {
          const dt = Math.min(0.1, (now - (s.lastCrowd || now)) / 1000);
          s.lastCrowd = now;
          RE.folk(stepPets(a, scene.pets, dt, now / 1000));
          draw = true;
        } else if (s.dirty) RE.folk(stepPets(a, scene.pets, 0, now / 1000, !moving));
      }
      if (bounce(scene.live, now)) draw = true;
      if (draw) {
        // The layers were made again for a room of another width.
        if (b0.buffer !== s.o0.data.buffer) { b0 = new Uint32Array(s.o0.data.buffer); b2 = new Uint32Array(s.o2.data.buffer); }
        if (b0.length !== RE.width * SCENE_H) return; // the engine is between rooms
        RE.draw(s.tick, b0, b2, 0);
        // Preview 17: the camera, drawn right after the room (the engine shades it with the room's light).
        if (scene.camera) { const q = RE.overlay(scene.camera, s.tick, 0); s.cam = q ? q.im : null; s.camY = q ? q.y : 0; } else s.cam = null;
        const was = s.span;
        s.span = inView(PAN_ROOM);
        blit(back.current, behind.put(s.o0), s.span);
        if (s.dirty || was[0] !== s.span[0] || was[1] !== s.span[1] || !same(b2, front0)) { blit(front.current, before.put(s.o2), s.span); front0 = b2.slice(); }
        // v0.9: the picture is there (a view can fade in on it instead of showing an empty stage, then popping).
        if (frameEl.current && !frameEl.current.dataset.drawn) frameEl.current.dataset.drawn = '1';
        s.dirty = false;
        s.camDrawn = -1;
      }
      // Characters: moved on every frame, drawn again at their own pace, and not in the same frame as the room.
      const list = [...s.actors.values()].sort((p, q) => p.y - q.y);
      const since = (now - (s.lastMove || now)) / 1000, dt = Math.min(0.1, since);
      s.lastMove = now;
      let walking = false;
      for (const actor of list) { actor.step(dt); walking ||= actor.walking; }
      const every = Math.min(POSE_MS.most, Math.max(walking ? POSE_MS.walk : POSE_MS.still, s.actorCost * COST_SHARE)) - 4, waited = now - s.lastActors;
      if (waited >= every && (!draw || waited >= every * 1.6)) {
        s.lastActors = now;
        const from = performance.now();
        for (const actor of list) {
          const r = actor.render();
          tintForLight(r.data, r.width, scene.mode);
          // putImageData ignores transparency, so go through a small canvas: each character's own (scratch.ts).
          let own = people.get(actor);
          if (!own) people.set(actor, own = new Scratch());
          own.put(new ImageData(r.data as Uint8ClampedArray<ArrayBuffer>, r.width, r.height));
        }
        for (const [actor, own] of people) if (!list.includes(actor)) { own.free(); people.delete(actor); }
        compose(list);
        s.actorCost = s.actorCost * 0.8 + (performance.now() - from) * 0.2;
      } else if (walking && list.length > 1) compose(list); // several people: each is put in its new place
      // One character: its layer is moved, which costs next to nothing.
      const el = frameEl.current, first = list.length ? s.actors.get(s.specs[0]?.key ?? '') : undefined;
      const k = Number(el?.dataset.scale) || 1, px = window.devicePixelRatio || 1, snap = (v: number) => Math.round(v * px) / px;
      // Following: keep the first character in the middle of a narrow box, never past the scene's edges.
      if (el && el.dataset.follow === '1' && first) {
        const want = Math.min(0, Math.max(s.boxW - s.sw * k, s.boxW / 2 - (first.x + (s.zoomDx ?? 0)) * k));
        // v0.9: a big move (back from a card, a resize, a character put somewhere else) glides there
        // over a few frames instead of jumping; walking is followed as it was. The first view of a place snaps.
        const far = Math.abs(want - s.pan);
        s.gliding = s.panReady && s.motion && (s.gliding ? far > 1 : far > GLIDE_FROM);
        s.pan = s.gliding ? s.pan + (want - s.pan) * (1 - Math.pow(0.7, since / 0.04)) : want;
        s.panReady = true;
      } else { s.pan = 0; s.panReady = s.gliding = false; }
      const at = snap(s.pan);
      if (el) move(el, at, 0);
      // Rounded together with the view, so a character walking in the middle of the screen doesn't tremble.
      if (mid.current) move(mid.current, list.length === 1 ? snap(s.pan + (list[0].x - s.drawnX) * k) - at : 0, list.length === 1 ? snap((list[0].y - s.drawnY) * k) : 0);
      // Panned (or the box grew) past what is painted: paint what is in view now.
      const seen = inView(0);
      if (seen[0] < s.span[0] || seen[1] > s.span[1]) {
        s.span = inView(PAN_ROOM);
        blit(back.current, behind.put(s.o0), s.span);
        blit(front.current, before.put(s.o2), s.span);
      }
      // The camera stays in the screen's corner while the view pans (preview 17): its layer moves the other way.
      if (corner.current) move(corner.current, -at, 0);
      if (s.camDrawn < 0) drawCorner();
    };
    /** The columns of the scene the box shows (scene px), and `room` more on each side. All of them when it isn't panned. */
    const inView = (room: number): [number, number] => {
      const el = frameEl.current, k = Number(el?.dataset.scale) || 1;
      if (el?.dataset.follow !== '1' || !s.boxW) return [0, s.sw];
      const a = -s.pan / k;
      return [Math.max(0, Math.floor(a) - room), Math.min(s.sw, Math.ceil(a + s.boxW / k) + room)];
    };
    /** Moves a layer on the screen (the graphics chip does it: nothing is drawn again). */
    const move = (el: HTMLElement, x: number, y: number) => {
      const to = x || y ? `translate3d(${x}px, ${y}px, 0)` : '';
      if (el.dataset.at !== to) { el.dataset.at = to; el.style.transform = to; }
    };
    /** Puts the characters' pictures in their places on their layer. */
    const compose = (list: Actor[]) => {
      const c = midSmall.getContext('2d');
      if (!c || !mid.current) return;
      if (midSmall.width !== s.sw) { midSmall.width = s.sw; s.cols = null; }
      const was = s.cols ?? [0, s.sw], xs = list.map((a) => Math.round(a.x));
      c.clearRect(was[0], 0, was[1] - was[0], SCENE_H);
      for (const [i, actor] of list.entries()) {
        const own = people.get(actor), x = xs[i], y = Math.round(actor.y);
        if (!own) continue;
        c.fillStyle = 'rgba(22,10,48,.38)';
        for (const [w, j] of SHADOW) c.fillRect(x - w + 3, y + j, 2 * w - 6, 1);
        c.drawImage(own.canvas, x - 64, y - 186);
      }
      if (list.length) { s.drawnX = xs[0]; s.drawnY = Math.round(list[0].y); }
      s.cols = list.length ? [Math.max(0, Math.min(...xs) - 64), Math.min(s.sw, Math.max(...xs) + 64)] : [0, 0];
      // Only the columns used before and now.
      blit(mid.current, midSmall, [Math.min(was[0], s.cols[0]), Math.max(was[1], s.cols[1])]);
    };
    const drawCorner = () => {
      const cc = corner.current;
      if (!cc) return;
      s.camDrawn = 1;
      const g = cc.getContext('2d')!;
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, cc.width, cc.height);
      if (s.cam) {
        const n = cc.height / SCENE_H; // canvas pixels per scene pixel (a whole number)
        const { width: cw, height: ch } = s.cam, small = s.boxW / (Number(frameEl.current?.dataset.scale) || 1) < SMALL_CAMERA.view;
        if (!small) g.drawImage(camera.put(s.cam), CAMERA_X * n, s.camY * n, cw * n, ch * n);
        else {
          // It keeps standing on the picture's lower edge. Whole canvas pixels where that is close (×3 → ×2), else smoothed.
          const even = Math.round(n * SMALL_CAMERA.size), m = Math.abs(even / n - SMALL_CAMERA.size) < 0.1 ? even : n * SMALL_CAMERA.size;
          g.imageSmoothingEnabled = m !== even;
          g.drawImage(camera.put(s.cam), Math.round(CAMERA_X * m), cc.height - Math.round((SCENE_H - s.camY) * m), cw * m, ch * m);
        }
      }
    };
    /** This view's last picture again: its own layers, its characters' last frame and the camera (no engine needed). */
    const repaint = () => {
      if (!frameEl.current?.dataset.drawn) return; // nothing drawn yet: the first draw comes anyway
      s.span = [0, s.sw];
      blit(back.current, behind.put(s.o0), s.span);
      blit(front.current, before.put(s.o2), s.span);
      if (midSmall.width === s.sw) blit(mid.current, midSmall, s.span);
      drawCorner();
    };
    // One canvas for each picture (scratch.ts says why: a shared one showed iPhones an empty room).
    const behind = new Scratch(), before = new Scratch(), camera = new Scratch(), people = new Map<Actor, Scratch>();
    // Each layer is drawn at 440 × 216, then copied to its on-screen canvas enlarged by a whole number (crisp).
    const midSmall = Object.assign(document.createElement('canvas'), { width: SCENE_W, height: SCENE_H });
    const blit = (to: HTMLCanvasElement | null, from: HTMLCanvasElement, [a, b]: [number, number]) => {
      if (!to || b <= a) return;
      const g = to.getContext('2d')!, n = to.width / s.sw;
      g.imageSmoothingEnabled = false;
      g.clearRect(a * n, 0, (b - a) * n, to.height);
      g.drawImage(from, a, 0, b - a, SCENE_H, a * n, 0, (b - a) * n, to.height);
    };
    raf = requestAnimationFrame(frame);
    // v0.9 (mobile): iOS may have thrown the pixels away while the page was away (another app, the lock screen,
    // the back-forward cache), or a canvas lost its context: paint again on the next frame.
    const wake = () => { if (document.visibilityState !== 'hidden') s.wake = true; };
    const canvases = [back.current, mid.current, front.current, corner.current];
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('pageshow', wake);
    window.addEventListener('focus', wake);
    for (const c of canvases) c?.addEventListener('contextrestored', wake);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('pageshow', wake);
      window.removeEventListener('focus', wake);
      for (const c of canvases) c?.removeEventListener('contextrestored', wake);
      // Give the off-screen canvases' memory back now (iOS counts it until they are collected).
      midSmall.width = 0;
      for (const c of [behind, before, camera, ...people.values()]) c.free();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Motion switched back on, or the place changed: draw again.
  useEffect(() => { s.dirty = true; }, [motion, s]);

  const toScene = (e: React.PointerEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * s.sw, ((e.clientY - r.top) / r.height) * SCENE_H];
  };
  const onClick = (e: React.PointerEvent) => {
    const [x, y] = toScene(e);
    for (const [k, a] of s.actors) if (a.hit(x, y)) { onActorClick?.(k); return; }
    // Background people say a line when clicked (the package's crowd, M12-3).
    const a = s.api;
    if (a && s.owner && isTop(s.owner) && s.scene?.crowdId) {
      const px = Math.floor(x), py = Math.floor(y);
      const n = px >= 0 && py >= 0 && px < a.RE.width && py < SCENE_H ? a.RE.who[py * a.RE.width + px] : 0;
      const who = n && n !== 255 ? a.CROWD.list[n - 1] : undefined;
      if (who?.says) {
        const line = crowdLine(a.CROWD.hello(who));
        setSay({ name: who.role ? `${who.name}, ${crowdName(who.role).toLowerCase()}` : crowdName(who.name ?? ''), line, x: (x / s.sw) * 100, y: Math.max(6, (y - 60) / SCENE_H * 100), at: Date.now() });
        s.dirty = true;
        return;
      }
    }
    const first = s.actors.get(actors[0]?.key ?? '');
    if (walkOnClick && first && first.mode.kind === 'wander') first.goTo(x, y);
  };

  const w = Math.round(sw * scale), h = Math.round(SCENE_H * scale);
  // The canvases' own size: the scene × the whole number at or above the scale (at most ×4).
  // v0.9 (mobile): it changes only when the scale is clearly past the line (RES_SLACK), so a box at about
  // 2 × 216 px (a phone's toolbar showing and hiding) doesn't clear and re-make the canvases each time.
  const want = Math.min(4, Math.max(1, Math.ceil(scale - 0.001)));
  const whole = Math.abs(scale - Math.round(scale)) < 0.001;
  // A whole-number scale always gets its own resolution (crisp pixels); so does the box's first measured size.
  if (whole || !s.resSet) s.res = want;
  else if ((want > s.res && scale > s.res + RES_SLACK) || (want < s.res && scale < s.res - 1 - RES_SLACK)) s.res = want;
  if (s.boxW) s.resSet = true;
  const res = s.res;
  useEffect(() => { s.dirty = true; }, [res, sw, s]);
  return (
    <div ref={box} className={`scene-view ${className}`} role="img" aria-label={label}>
      <div ref={frameEl} className={`scene-view__frame ${follow ? 'is-following' : ''} ${fit !== 'whole' ? `is-${fit}` : ''} ${zoom || fill ? 'is-zoomed' : ''}`} data-follow={follow ? '1' : '0'} data-scale={scale} style={{ width: w, height: h, ...(zoom || fill ? { marginTop: lift } : {}) }} onPointerUp={onClick}>
        <canvas ref={back} width={sw * res} height={SCENE_H * res} className={whole ? '' : 'is-smooth'} />
        <canvas ref={mid} width={sw * res} height={SCENE_H * res} className={whole ? '' : 'is-smooth'} />
        <canvas ref={front} width={sw * res} height={SCENE_H * res} className={whole ? '' : 'is-smooth'} />
        <canvas ref={corner} width={sw * res} height={SCENE_H * res} className={`scene-view__corner ${whole ? '' : 'is-smooth'}`} aria-hidden="true" />
        {say && (
          <div className="scene-say" style={{ left: `${Math.min(84, Math.max(16, say.x))}%`, top: `${say.y}%` }} role="status">
            <b>{say.name}</b>
            <span>{say.line}</span>
          </div>
        )}
      </div>
      {children}
    </div>
  );
}

/**
 * v0.9: the light changed. A still copy of each layer, as it was, is laid just over that layer and fades
 * out over --motion-light-change while the new light is drawn underneath. The characters' layer is not
 * copied (someone walking would leave a ghost). Background motion Off: a cut.
 */
function fadeFrom(frame: HTMLElement | null, layers: (HTMLCanvasElement | null)[]): void {
  if (!frame || document.documentElement.getAttribute('data-motion') === 'off') return;
  const ms = MOTION.transitions_v09.light_change_ms;
  // v0.9 (mobile): the copies are kept with their view and used again (they used to be made new each time).
  const kept = fadeCopies.get(frame) ?? [];
  fadeCopies.set(frame, kept);
  layers.forEach((layer, i) => {
    const old = kept[i];
    if (old) { old.getAnimations().forEach((a) => a.cancel()); old.remove(); }
    if (!layer || !layer.width) return;
    const copy = old ?? document.createElement('canvas');
    kept[i] = copy;
    if (copy.width !== layer.width) copy.width = layer.width;
    if (copy.height !== layer.height) copy.height = layer.height;
    copy.className = `${layer.className} scene-view__fade`;
    copy.setAttribute('aria-hidden', 'true');
    const g = copy.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, copy.width, copy.height);
    g.drawImage(layer, 0, 0);
    copy.style.transform = layer.style.transform; // the camera's layer is moved against the view
    layer.after(copy);
    const run = copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    run.onfinish = () => copy.remove();
  });
}

/** The fade copies of each view's frame (WeakMap: they go with the view). */
const fadeCopies = new WeakMap<HTMLElement, (HTMLCanvasElement | undefined)[]>();
