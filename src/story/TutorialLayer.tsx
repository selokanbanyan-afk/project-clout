// ─────────────────────────────────────────────────────────────
// BRIAN'S TUTORIAL ON SCREEN (M13): everything the player sees of it.
//
//   TalkCard       a run of Brian's lines (redesign, Dec 18): docked inside
//                  the Studio window, his face popping out over the card;
//                  the line types itself, a click (or Enter) finishes it,
//                  the next goes on, the last closes it (no Next or Got
//                  it buttons: the only buttons are replies); replies are full-width choices
//   Guide          the tip while the player does the thing: a speech
//                  bubble whose tail points at the target, one line per
//                  stop, never a line he just said
//   Ring           an outline drawn on the target itself (data-tut="…"),
//                  so it scrolls with the menu exactly
//   Dark           ADR-091: everything but the next thing to tap is dark and
//                  can't be tapped (tutorialAim.ts finds it), until the step
//                  is done or the player presses Skip tutorial, which is
//                  always in Brian's card and bubble
//   Chapter card   the morning after Brian's last day
//
// Which step is on, and what ends it, is game/tutorial.ts. This file
// only shows it and reports back with tutorialSignal(). With Brian's tips
// off only the chapter card shows (the story still plays).
// ─────────────────────────────────────────────────────────────

import { speak } from '../audio/engine';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { useGameState } from '../app/useGameState';
import { rootZoom } from '../app/viewportFix';
import { askConfirm } from '../components/ConfirmDialog';
import { PersonFace } from '../character/PersonPic';
import { CHAPTER_1 } from '../data/story/chapterCards';
import { findTutorialStep, type BrianLine, type TutorialStepId } from '../data/story/tutorial';
import { setTutorialTips, tutorialSignal } from '../game/commands';
import { useMorning } from '../daytrack/morningState';
import { getFollowers } from '../game/selectors';
import { bestFriendPerson, castText } from '../game/social';
import { currentStep, stepLines, tutorialActive } from '../game/tutorial';
import type { GameState } from '../game/types';
import { formatNumber } from '../utils/format';
import { isTouch } from '../utils/touch';
import { chapterMoment } from './moments';
import { StoryCard } from './StoryCard';
import { aimAt, cssBox, stopsOf, visibleBox, type Aim } from './tutorialAim';
import './story.css';
import { tx } from '../text/language';

/** Next is ready after this long, so a double-tap never skips a line unread (plan rule 7). */
const NEXT_DELAY_MS = 250;
/** Flow screens a pop-up may open over (never an event, a result, a mini-game or the tally; plan rule 1). */
const CALM = new Set(['idle', 'moderation']);
/** Letters a second while Brian's line types itself (the cutscene's pace). */
const TYPE_RATE = 55;

/** The window's size in CSS pixels (see cssBox). */
const viewW = () => window.innerWidth / rootZoom();
const viewH = () => window.innerHeight / rootZoom();

/**
 * Re-read the screen: on every frame something scrolls or the window resizes (so the ring and the
 * strip stay on their target while a list scrolls), and a few times a second for targets that
 * come and go as panels open.
 */
export function useTick(ms = 150): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    let frame = 0;
    const bump = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; setN((x) => x + 1); }); };
    window.addEventListener('scroll', bump, true);
    window.addEventListener('resize', bump);
    const t = window.setInterval(bump, ms);
    return () => { window.removeEventListener('scroll', bump, true); window.removeEventListener('resize', bump); window.clearInterval(t); cancelAnimationFrame(frame); };
  }, [ms]);
  return n;
}

/** A new target that is cut off or scrolled out of sight is brought into view (smoothly, unless motion is off). */
export function useBringIntoView(el: Element | null) {
  const last = useRef<{ el: Element | null; at: number }>({ el: null, at: 0 });
  useEffect(() => {
    if (!el) return;
    const fresh = last.current.el !== el, now = performance.now();
    const seen = visibleBox(el), whole = cssBox(el.getBoundingClientRect());
    const cut = fresh ? !seen || seen.height < Math.min(whole.height, viewH() / 2) - 2 || seen.width < Math.min(whole.width, viewW() / 2) - 2 : !seen;
    if (!cut || (!fresh && now - last.current.at < 700)) { if (fresh) last.current = { el, at: 0 }; return; }
    last.current = { el, at: now };
    el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: isStill() ? 'auto' : 'smooth' });
  });
}
export const isStill = () => document.documentElement.dataset.motion === 'off';

const askSkip = () => askConfirm({
  title: tx('Skip the tutorial?', 'Lewati tutorialnya?'),
  body: tx('No more pop-ups or pointers. New parts still open one at a time. To open everything now, go to Menu › Guide.', 'Tidak ada pop-up dan penunjuk lagi. Bagian baru tetap terbuka satu per satu. Untuk membuka semuanya sekarang, ke Menu › Panduan.'),
  confirm: tx('Skip tutorial', 'Lewati tutorial'), keep: tx('Keep going', 'Lanjutkan'),
  onConfirm: () => setTutorialTips(false),
});

// ── The layer ──

export function TutorialLayer() {
  const state = useGameState();
  useTick();
  const { night } = useMorning();
  // Brian waits until the night is over (ADR-076): nothing is said, or clicked away, behind the dark.
  if (!tutorialActive(state) || night) return null;

  const step = currentStep(state);
  const phase = state.flow.phase;

  // Chapter 1's card, with or without tips.
  if (step?.id === 'd5.chapter') return phase === 'idle' ? <ChapterCard state={state} /> : null;
  if (!state.tutorial.tips) return null;

  const filed = (ref: string) => (state.social.inbox ?? []).some((m) => m.kind === 'tutorial' && m.ref === ref);
  const after = state.tutorial.after;
  let run: { id: TutorialStepId; after: boolean } | null = null;
  if (after && !filed(`${after}:after`)) {
    if (CALM.has(phase)) run = { id: after, after: true };
  } else if (step && step.lines.length && !filed(step.id)) {
    const ok = step.id === 'd1.minigame' ? phase === 'minigame' && !(state.flow.phase === 'minigame' && state.flow.started) : CALM.has(phase);
    if (ok) run = { id: step.id, after: false };
  }
  // The steps waiting for a pop-up's turn show nothing yet.
  if (after && !filed(`${after}:after`) && !run) return null;

  return (
    <>
      {run && <TalkCard key={`${run.id}:${run.after}`} state={state} stepId={run.id} after={run.after} />}
      {run && <Dark aim={() => null} talking />}
      {!run && step && <Guide key={step.id} state={state} stepId={step.id} />}
    </>
  );
}

// ── Where the talk card goes ──

/** Inside the Studio window when it shows; otherwise along the bottom, above the navigation. */
function cardPlace(): CSSProperties {
  const stage = document.querySelector('.e2 .app > .stage');
  const screenBox = stage?.getBoundingClientRect();
  // What is on top there, leaving out the tutorial's own layer (the card itself sits on that spot).
  // elementsFromPoint takes screen pixels; the card's place below is in CSS pixels (cssBox).
  const hit = screenBox && document.elementsFromPoint(screenBox.left + screenBox.width / 2, screenBox.bottom - 40 * rootZoom()).find((el) => !el.closest('.tl-dark, .tl-card, .tl-tip'));
  const r = screenBox && cssBox(screenBox);
  const open = r && r.width > 300 && hit && stage!.contains(hit);
  if (open) {
    // A phone held sideways has a narrow Studio: the card may be wider than it.
    const width = Math.min(560, Math.max(r.width - 24, Math.min(420, viewW() - r.left - 24)));
    return { left: Math.max(r.left + 12, r.left + (r.width - width) / 2), width, bottom: viewH() - r.bottom + 50 };
  }
  const navBox = document.querySelector('.e2 .nav')?.getBoundingClientRect();
  const nav = navBox && cssBox(navBox);
  const above = nav && nav.width > nav.height && nav.top > viewH() * 0.6 ? viewH() - nav.top + 12 : 16;
  const width = Math.min(560, viewW() - 16);
  return { left: (viewW() - width) / 2, width, bottom: above };
}

// ── The talk card ──

/** What a tap on Brian's card does now. */
function tapHint(typed: boolean, closing: boolean): string {
  if (!typed) return isTouch() ? tx('Tap to skip ahead', 'Ketuk untuk percepat') : tx('Click to skip ahead', 'Klik untuk percepat');
  if (closing) return isTouch() ? tx('Tap to close', 'Ketuk untuk menutup') : tx('Click to close', 'Klik untuk menutup');
  return isTouch() ? tx('Tap to continue', 'Ketuk untuk lanjut') : tx('Click to continue', 'Klik untuk lanjut');
}

/** One line, typed letter by letter (CSS delays, so it costs nothing per frame). */
function Typed({ text, done }: { text: string; done: boolean }): ReactNode {
  return (
    <span className={`tl-typed ${done ? 'is-done' : ''}`} aria-label={text}>
      {[...text].map((ch, i) => <span key={i} aria-hidden="true" style={{ animationDelay: `${i / TYPE_RATE}s` }}>{ch}</span>)}
    </span>
  );
}

function TalkCard({ state, stepId, after }: { state: GameState; stepId: TutorialStepId; after: boolean }) {
  const lines = stepLines(state, stepId, after);
  const def = findTutorialStep(stepId)!;
  const replies = after ? [] : def.replies ?? [];
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<{ reply: string; text: string } | null>(null);
  const [typed, setTyped] = useState(false);
  const [ready, setReady] = useState(false);
  /** Focus goes to the card (Enter moves on) or to the first reply. */
  const next = useRef<HTMLElement>(null);
  const last = i >= lines.length - 1;
  const line: BrianLine = answer ? { text: castText(state, answer.text), face: 'smug' } : lines[Math.min(i, lines.length - 1)];
  const brian = bestFriendPerson(state);
  const still = document.documentElement.dataset.motion === 'off';
  const showReplies = last && replies.length > 0 && !answer && typed;
  /** The run's last word: no button, a click anywhere on the card closes it. */
  const closing = Boolean(answer) || (last && !replies.length);

  // The line types itself; when the last letter is out, it counts as read.
  useEffect(() => {
    setReady(false);
    setTyped(still);
    const typeMs = still ? 0 : (line.text.length / TYPE_RATE) * 1000;
    const a = window.setTimeout(() => setTyped(true), typeMs);
    const b = window.setTimeout(() => setReady(true), NEXT_DELAY_MS);
    return () => { window.clearTimeout(a); window.clearTimeout(b); };
  }, [i, answer]); // eslint-disable-line react-hooks/exhaustive-deps
  // Brian talks while his line types (pixel blips, audio/engine.speak); a click that finishes the line, or a new line, stops him.
  useEffect(() => {
    if (typed || still) return;
    return speak(line.text, 'brian', TYPE_RATE);
  }, [typed, i, answer]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    next.current?.focus({ preventScroll: true });
    return () => before?.focus?.({ preventScroll: true });
  }, []);

  const finish = (reply?: string) => {
    tutorialSignal(`run:${stepId}${after ? ':after' : ''}`);
    if (reply) tutorialSignal('reply');
  };
  /** First click finishes the line; the next one moves on (as in the cutscene). */
  const advance = () => {
    if (!typed) return setTyped(true);
    if (!ready) return;
    if (answer) return finish(answer.reply);
    if (!last) return setI(i + 1);
    if (!replies.length) finish();
  };
  const pick = (id: string) => {
    const r = replies.find((x) => x.id === id)!;
    if (r.answer) setAnswer({ reply: id, text: r.answer });
    else finish(id);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if ((e.target as HTMLElement)?.closest?.('.tl-replies, .tl-skip, .modal-win')) return;
        e.preventDefault(); e.stopImmediatePropagation(); advance();
      } else if (e.key === 'Escape') {
        if (document.querySelector('.modal-win')) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (replies.length && !answer) { setI(lines.length - 1); setTyped(true); } else finish(answer?.reply);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  return (
    <section ref={next as RefObject<HTMLElement>} tabIndex={-1} className="tl-card" style={cardPlace()} aria-live="polite" aria-label={`${brian.name} ${tx('says', 'bilang')}`}
      onClick={(e) => { if (!(e.target as HTMLElement).closest('button')) advance(); }}>
      <div className="tl-card__face"><PersonFace id={brian.id} expression={line.face ?? 'smile'} scale={3} /></div>
      <header className="tl-card__head">
        <span className="tl-card__name">{brian.name}</span>
        <span className="tl-card__steps" aria-label={`${i + 1} / ${lines.length}`}>
          {lines.map((_, n) => <i key={n} className={n < i ? 'done' : n === i ? 'on' : ''} />)}
        </span>
        <span className="tl-grow" />
        <button type="button" className="tl-skip" onClick={askSkip}>{tx('Skip tutorial', 'Lewati tutorial')}</button>
      </header>
      <p className="tl-card__line"><Typed key={`${i}:${answer?.reply ?? ''}`} text={line.text} done={typed} /></p>
      {showReplies ? (
        <div className="tl-replies">
          {replies.map((r, n) => (
            <button key={r.id} ref={n === 0 ? (next as RefObject<HTMLButtonElement>) : undefined} type="button" className="tl-reply" onClick={() => pick(r.id)}>
              <span className="tl-reply__n">{n + 1}</span>{r.label}
            </button>
          ))}
        </div>
      ) : (
        <footer className="tl-card__foot">
          {/* No Next or Got it (lead, Dec 18): a click anywhere on the card, or Enter, moves on. The only
              buttons in his dialogue are replies to him. */}
          <span className="tl-hint">{tapHint(typed, closing)}</span>
        </footer>
      )}
    </section>
  );
}

// ── The callout and the ring ──

export type Place = { style: CSSProperties; side: 'above' | 'below' | 'left' | 'right' | 'free'; tail: number };
/** The bubble's width beside a target may shrink to this (px). */
const SIDE_MIN = 220;

/**
 * The bubble sits above its target, or below, left or right of it: the first side where all of it is on screen (it
 * holds Skip tutorial and Next) and none of the choices are under it. `h` is how tall the bubble is.
 */
export function calloutPlace(aim: Aim | null, h: number): Place {
  const W = viewW(), H = viewH(), width = Math.min(360, W - 16);
  const r = aim && visibleBox(aim.el);
  if (!r) {
    const navBox = document.querySelector('.e2 .nav')?.getBoundingClientRect();
    const nav = navBox && cssBox(navBox);
    const bottom = nav && nav.width > nav.height ? H - nav.top + 14 : 16;
    return { style: { left: (W - width) / 2, bottom, width }, side: 'free', tail: 0 };
  }
  // Everything that may be tapped (a composer tool and its tray), in one box.
  const all = [r, ...aim.go.map(visibleBox).filter((b): b is DOMRect => !!b)];
  const l = Math.min(...all.map((b) => b.left)), t = Math.min(...all.map((b) => b.top));
  const rt = Math.max(...all.map((b) => b.right)), bt = Math.max(...all.map((b) => b.bottom));
  const left = Math.max(8, Math.min(W - width - 8, r.left + r.width / 2 - width / 2));
  const tail = Math.max(18, Math.min(width - 18, r.left + r.width / 2 - left));
  const GAP = 26, SIDE = 18;
  const top = Math.max(8, Math.min(H - h - 8, r.top + r.height / 2 - 30));
  const sideTail = Math.max(18, Math.min(h - 18, r.top + r.height / 2 - top));
  const above: Place = { style: { left, bottom: H - r.top + GAP, width }, side: 'above', tail };
  const below: Place = { style: { left, top: r.bottom + GAP, width }, side: 'below', tail };
  const roomL = l - SIDE - 8, roomR = W - rt - SIDE - 8;
  const toLeft: Place = { style: { left: l - SIDE - Math.min(width, roomL), top, width: Math.min(width, roomL) }, side: 'left', tail: sideTail };
  const toRight: Place = { style: { left: rt + SIDE, top, width: Math.min(width, roomR) }, side: 'right', tail: sideTail };
  const fitsAbove = r.top - GAP - h >= 8, fitsBelow = r.bottom + GAP + h <= H - 8;
  // A tall rail of buttons at the screen's edge: beside it.
  if (r.height > r.width * 0.8 && r.left < 120 && roomR >= width && H < 480) return toRight;
  if (fitsAbove && t >= r.top - 1) return above;
  if (fitsBelow && bt <= r.bottom + 1) return below;
  if (roomL >= SIDE_MIN) return toLeft;
  if (roomR >= SIDE_MIN) return toRight;
  if (fitsAbove) return above;
  if (fitsBelow) return below;
  // No side has room (a big target on a low screen): over the target's own top, all on screen.
  return { style: { left: Math.max(8, W - width - 8), top: 8, width }, side: 'free', tail: 0 };
}
/** The bubble's height before it has been measured. */
export const TIP_H = 110;

/** Moves the bubble to its place next to the target, in the same frame (no re-render). */
export function placeTip(node: HTMLElement, at: Aim): void {
  const p = calloutPlace(at, node.offsetHeight || TIP_H);
  const st = p.style as Record<string, string | number | undefined>;
  for (const k of ['left', 'top', 'bottom', 'width']) { const v = st[k]; node.style.setProperty(k, v === undefined ? '' : `${v}px`); }
  node.style.setProperty('--tail', `${p.tail}px`);
  node.className = `tl-tip tl-tip--${p.side}`;
}
/** A tap on the dark: the bubble shakes. */
export const shakeTip = (node: HTMLElement | null) => { if (!isStill()) node?.animate([{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 220); };

function Guide({ state, stepId }: { state: GameState; stepId: TutorialStepId }) {
  const def = findTutorialStep(stepId)!;
  const [hidden, setHidden] = useState(false);
  /** Which of the composer's tools (or the tally's parts) he is at. */
  const [stop, setStop] = useState(0);
  const stops = stopsOf(def);
  const phase = state.flow.phase;
  const calm = stepId === 'd1.tally' ? phase === 'tally' : CALM.has(phase);
  const aim = calm ? aimAt(def, stop) : null;
  const tips = def.tips ?? [];
  // A target's own line, or the step's line that belongs to no target (unless he just said it).
  const said = new Set(stepLines(state, stepId).map((l) => l.text));
  const loose = aim ? undefined : tips.find((t) => !t.at);
  const line = aim?.text ?? (aim ? tips.find((t) => t.at === aim.id)?.text : loose && !said.has(castText(state, loose.text)) ? loose.text : undefined);
  const text = line ? castText(state, line) : aim ? tx('This one.', 'Yang ini.') : null;
  const paged = aim && stops.includes(aim.id) && !(stepId === 'd1.composer' && stop >= stops.length - 1);
  useBringIntoView(aim?.el ?? null);
  // Next opens the tool he talks about, so its choices are lit at once.
  const tool = stepId === 'd1.composer' && paged ? aim.el : null;
  useEffect(() => { if (tool?.getAttribute('aria-selected') === 'false') (tool as HTMLElement).click(); }, [tool]);
  const brian = bestFriendPerson(state);
  // The callout moves in the same frame as what it points at (set directly, not through a re-render).
  const tipRef = useRef<HTMLDivElement>(null);
  const place = calloutPlace(aim, tipRef.current?.offsetHeight ?? TIP_H);
  const follow = (at: Aim | null) => {
    const node = tipRef.current;
    if (!node || !at) return;
    placeTip(node, at);
  };

  return (
    <>
      {aim && <Dark aim={() => aimAt(def, stop)} follow={follow} onBlocked={() => shakeTip(tipRef.current)} />}
      {aim && <Ring el={aim.el} />}
      {calm && text && (aim || !hidden) && (
        <div ref={tipRef} key={text} className={`tl-tip tl-tip--${place.side}`} role="status" style={{ ...place.style, ['--tail' as string]: `${place.tail}px` }}>
          <PersonFace id={brian.id} expression="smile" scale={1} className="tl-tip__face" />
          <span className="tl-tip__text">
            {text}
            {aim && (
              <span className="tl-tip__foot">
                <button type="button" className="tl-skip" onClick={askSkip}>{tx('Skip tutorial', 'Lewati tutorial')}</button>
                {paged && <button type="button" className="tl-tip__next" onClick={() => { if (stepId === 'd1.bar' && stop >= stops.length - 1) tutorialSignal('bar'); else setStop(stop + 1); }}>{stop < stops.length - 1 ? `${tx('Next', 'Lanjut')} ${stop + 1}/${stops.length}` : tx('Got it', 'Oke')}</button>}
              </span>
            )}
          </span>
          {!aim && <button type="button" className="tl-tip__btn tl-tip__x" onClick={() => setHidden(true)} aria-label={tx('Hide Brian\'s tip', 'Sembunyikan tips Brian')}>×</button>}
        </div>
      )}
    </>
  );
}

// ── The dark ──

/** Room around a lit target (px). */
const PAD = 5;
/** With nothing lit for this long, the dark lifts: the player is never stuck behind it (ms). */
const LOST_MS = 2500;
/** What may always be tapped: Brian's own card and bubble, and a confirmation in front of everything. */
const ALWAYS = '.tl-card, .tl-tip, .modal-win, .scrim--modal';

type Box = { l: number; t: number; r: number; b: number; /** The hole's corner radius: the target's own, plus the room around it. */ q: number };
/** A target's box, with the cards in it that reach past its edge (the composer's tray scrolls to the window's edges). */
function litBox(el: Element): Box | null {
  const own = visibleBox(el);
  if (!own) return null;
  const all = [own, ...[...el.querySelectorAll('.shoot-cards, .shoot-filters')].map(visibleBox).filter((r): r is DOMRect => !!r)];
  return { l: Math.min(...all.map((r) => r.left)), t: Math.min(...all.map((r) => r.top)), r: Math.max(...all.map((r) => r.right)), b: Math.max(...all.map((r) => r.bottom)), q: 0 };
}
/** The target's own corner radius (px), so the hole has its shape; a target with square corners gets soft ones. */
function cornerOf(el: Element, box: Box): number {
  const most = Math.min(box.r - box.l, box.b - box.t) / 2;
  for (const x of [el, el.firstElementChild]) {
    const v = x && getComputedStyle(x).borderTopLeftRadius;
    const n = parseFloat(v || '0');
    if (n) return Math.min(most, v!.includes('%') ? (n / 100) * most * 2 : n);
  }
  return Math.min(most, 7);
}
const meets = (a: Box, b: Box) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
/** The lit boxes, never overlapping (an overlap would turn dark again): those that meet become one. */
function lights(els: Element[]): Box[] {
  const boxes = els.map((el) => ({ el, r: litBox(el) })).filter((x): x is { el: Element; r: Box } => !!x.r).map((x) => ({ ...x.r, q: cornerOf(x.el, x.r) }));
  let out = boxes.map((a, i) => {
    const box = { l: a.l - PAD, t: a.t - PAD, r: a.r + PAD, b: a.b + PAD, q: a.q + PAD };
    // Two lit things side by side share the gap between them, each keeps its room on the other sides.
    for (const [k, b] of boxes.entries()) {
      if (k === i || !meets(box, { l: b.l - PAD, t: b.t - PAD, r: b.r + PAD, b: b.b + PAD, q: 0 })) continue;
      if (a.b <= b.t) box.b = Math.min(box.b, (a.b + b.t) / 2); else if (b.b <= a.t) box.t = Math.max(box.t, (a.t + b.b) / 2);
      else if (a.r <= b.l) box.r = Math.min(box.r, (a.r + b.l) / 2); else if (b.r <= a.l) box.l = Math.max(box.l, (a.l + b.r) / 2);
    }
    return box;
  });
  for (let i = 0; i < out.length; i++) {
    const k = out.findIndex((b, n) => n > i && meets(out[i], b));
    if (k < 0) continue;
    const a = out[i], b = out[k];
    out = [{ l: Math.min(a.l, b.l), t: Math.min(a.t, b.t), r: Math.max(a.r, b.r), b: Math.max(a.b, b.b), q: Math.max(a.q, b.q) }, ...out.filter((_, n) => n !== i && n !== k)];
    i = -1;
  }
  return out;
}
/** The whole screen with rounded holes in it. */
function darkPath(holes: Box[]): string {
  const hole = ({ l, t, r, b, q: corner }: Box) => {
    const q = Math.min(corner, (r - l) / 2, (b - t) / 2);
    return `M${l + q} ${t}H${r - q}A${q} ${q} 0 0 1 ${r} ${t + q}V${b - q}A${q} ${q} 0 0 1 ${r - q} ${b}H${l + q}A${q} ${q} 0 0 1 ${l} ${b - q}V${t + q}A${q} ${q} 0 0 1 ${l + q} ${t}Z`;
  };
  return `path(evenodd, "M-9 -9H${Math.ceil(viewW()) + 9}V${Math.ceil(viewH()) + 9}H-9Z${holes.map(hole).join('')}")`;
}

/**
 * Darkens everything but the target, and lets only the target be used: taps (and Enter) anywhere else do nothing but
 * shake Brian's bubble; while he talks they move him on. Follows its target on every frame (panels slide, lists scroll).
 */
export function Dark({ aim, follow, onBlocked, talking = false, stay = false }: { aim: () => Aim | null; follow?: (at: Aim | null) => void; onBlocked?: () => void; talking?: boolean; /** Dark even with nothing lit (an explanation with its own way out). */ stay?: boolean }) {
  const node = useRef<HTMLDivElement>(null);
  const now = useRef({ aim, follow, onBlocked });
  now.current = { aim, follow, onBlocked };
  useEffect(() => {
    let frame = 0, path = '', lost = 0, up = true;
    let at: Aim | null = null;
    const look = () => {
      frame = requestAnimationFrame(look);
      const el = node.current;
      if (!el) return;
      at = now.current.aim();
      const holes = at ? lights([...at.go, ...at.show]) : [];
      if (holes.length || talking || stay) lost = 0; else lost ||= performance.now();
      up = !lost || performance.now() - lost < LOST_MS;
      el.toggleAttribute('data-lost', !up);
      const next = darkPath(holes);
      if (next !== path) { path = next; el.style.clipPath = next; now.current.follow?.(at); }
    };
    look();
    const click = (e: MouseEvent) => {
      if (!up) return;
      const way = e.composedPath();
      const target = way[0] as Element;
      at = now.current.aim(); // the step may have moved on since the last frame
      if (target?.closest?.(ALWAYS) || at?.go.some((g) => way.includes(g))) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (talking) document.querySelector<HTMLElement>('.tl-card')?.click(); else now.current.onBlocked?.();
    };
    // Escape would close the panel the step is about. (While Brian talks, his card has the keys.)
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || talking || !up || document.querySelector('.modal-win')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (at && /\.close$/.test(at.id)) (at.el as HTMLElement).click(); else now.current.onBlocked?.();
    };
    window.addEventListener('click', click, true);
    window.addEventListener('keydown', key, true);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('click', click, true); window.removeEventListener('keydown', key, true); };
  }, [talking, stay]);
  return <div ref={node} className="tl-dark" aria-hidden="true" />;
}

// ── The ring ──

/** The highlight is drawn on the target itself (data-tut-ring, styled in src/story/story.css), so it scrolls with it exactly. */
export function Ring({ el }: { el: Element }) {
  const host = !el.getBoundingClientRect().width && el.firstElementChild ? el.firstElementChild : el;
  useEffect(() => {
    if (!(host instanceof HTMLElement)) return;
    if (host.getRootNode() instanceof ShadowRoot) {
      const before = { outline: host.style.outline, outlineOffset: host.style.outlineOffset };
      const colour = getComputedStyle(document.querySelector('.e2') ?? document.documentElement).getPropertyValue('--color-action').trim();
      host.style.outline = `3px solid ${colour}`;
      host.style.outlineOffset = '2px';
      return () => { host.style.outline = before.outline; host.style.outlineOffset = before.outlineOffset; };
    }
    host.setAttribute('data-tut-ring', '');
    return () => host.removeAttribute('data-tut-ring');
  }, [host]);
  return null;
}

// ── Chapter 1 ──

function ChapterCard({ state }: { state: GameState }) {
  const memory = state.story.flags.includes('ownedTheMeme') ? CHAPTER_1.memory.ownedTheMeme : state.story.flags.includes('saidNo') ? CHAPTER_1.memory.saidNo : '';
  const line = CHAPTER_1.line.replace('{followers}', formatNumber(getFollowers(state.player)));
  const scene = useMemo(() => chapterMoment(state), []); // eslint-disable-line react-hooks/exhaustive-deps -- one picture for as long as the card is open
  return (
    <StoryCard
      scene={scene}
      card={{ id: 'chapter-1', backdrop: 'dark', text: '', button: CHAPTER_1.button }}
      step={CHAPTER_1.title}
      text={[memory, line].filter(Boolean).join(' ')}
      onNext={() => tutorialSignal('chapter')}
    />
  );
}
