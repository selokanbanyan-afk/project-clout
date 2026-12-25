// ─────────────────────────────────────────────────────────────
// BRIAN'S TUTORIAL ON SCREEN (M13): everything the player sees of it.
//
//   TalkCard       a run of Brian's lines (redesign, Dec 18): docked inside
//                  the Studio window, his face popping out over the card;
//                  the line types itself, a click (or Enter) finishes it,
//                  the next goes on, the last closes it (no Next or Got
//                  it buttons: the only buttons are replies); replies are full-width choices; Skip and Skip
//                  tips sit in a ⋯ menu
//   Guide          the tip while the player does the thing: a speech
//                  bubble whose tail points at the target, one line per
//                  stop, never a line he just said
//   Ring           an outline drawn on the target itself (data-tut="…"),
//                  so it scrolls with the menu exactly
//   Lock           before the first post only: everything but the Photo
//                  row, the Studio and the Today card is dimmed
//   Chapter card   after day 3's tally
//
// Which step is on, and what ends it, is game/tutorial.ts. This file
// only shows it and reports back with tutorialSignal(). With Brian's tips
// off only the chapter card shows (the story still plays).
// ─────────────────────────────────────────────────────────────

import { speak } from '../audio/engine';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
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
import { currentStep, firstPostLock, stepLines, tutorialActive } from '../game/tutorial';
import type { GameState } from '../game/types';
import { formatNumber } from '../utils/format';
import { isTouch } from '../utils/touch';
import { chapterMoment } from './moments';
import { StoryCard } from './StoryCard';
import './story.css';

/** Next is ready after this long, so a double-tap never skips a line unread (plan rule 7). */
const NEXT_DELAY_MS = 250;
/** Flow screens a pop-up may open over (never an event, a result, a mini-game or the tally; plan rule 1). */
const CALM = new Set(['idle', 'moderation']);
/** Letters a second while Brian's line types itself (the cutscene's pace). */
const TYPE_RATE = 55;

// ── Finding targets ──

/** Targets inside the town map's own (shadow) page: the module is never edited, so they are found by their text. */
const SHADOW_TARGETS: Record<string, { host: string; selector: string; text: string }> = {
  'map.clothing': { host: '[data-tut-shadow="map"] > div', selector: 'button.tag', text: 'Clothing store' },
};

function findTarget(id: string): Element | null {
  const shadow = SHADOW_TARGETS[id];
  if (shadow) {
    const root = document.querySelector(shadow.host)?.shadowRoot;
    return [...(root?.querySelectorAll(shadow.selector) ?? [])].find((el) => el.textContent?.trim() === shadow.text) ?? null;
  }
  for (const el of document.querySelectorAll(`[data-tut="${id}"]`)) {
    if (boxOf(el)) return el;
  }
  return null;
}

/** A box in CSS pixels. Under the Desktop-site fix's page zoom (app/viewportFix.ts) measured boxes are in
 *  screen pixels, and the pop-ups' left/top would be multiplied by the zoom again. */
function cssBox(r: DOMRect): DOMRect {
  const z = rootZoom();
  return z === 1 ? r : new DOMRect(r.x / z, r.y / z, r.width / z, r.height / z);
}
/** The window's size in CSS pixels (see cssBox). */
const viewW = () => window.innerWidth / rootZoom();
const viewH = () => window.innerHeight / rootZoom();

/** A target's box on screen, or null when it isn't showing (a wrapper's first child stands in for it). */
function boxOf(el: Element): DOMRect | null {
  let r = el.getBoundingClientRect();
  if ((!r.width || !r.height) && el.firstElementChild) r = el.firstElementChild.getBoundingClientRect();
  return r.width && r.height ? cssBox(r) : null;
}

/** The deepest target of a step that is on screen (the pointer moves on as the player goes in). */
function pickTarget(ids: string[] | undefined): string | null {
  for (const id of [...(ids ?? [])].reverse()) if (findTarget(id)) return id;
  return null;
}

/**
 * Re-read the screen: on every frame something scrolls or the window resizes (so the ring and the
 * strip stay on their target while a list scrolls), and a few times a second for targets that
 * come and go as panels open.
 */
function useTick(ms = 150): number {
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

/** The part of a target that its scroll boxes actually show (null when it is scrolled out of sight). */
function visibleBox(el: Element): DOMRect | null {
  const r = boxOf(el);
  if (!r) return null;
  let { left, top, right, bottom } = r;
  for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
    const o = getComputedStyle(a);
    if (!/(auto|scroll|hidden)/.test(o.overflowY + o.overflowX)) continue;
    const c = cssBox(a.getBoundingClientRect());
    left = Math.max(left, c.left); top = Math.max(top, c.top); right = Math.min(right, c.right); bottom = Math.min(bottom, c.bottom);
  }
  return right - left > 2 && bottom - top > 2 ? new DOMRect(left, top, right - left, bottom - top) : null;
}

/** A new target that is scrolled out of sight is brought into view once (smoothly, unless motion is off). */
function useBringIntoView(id: string | null) {
  useEffect(() => {
    const el = id ? findTarget(id) : null;
    if (!el || visibleBox(el)) return;
    const still = document.documentElement.dataset.motion === 'off';
    el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: still ? 'auto' : 'smooth' });
  }, [id]);
}

// ── The layer ──

export function TutorialLayer() {
  const state = useGameState();
  useTick();
  const { night } = useMorning();
  const lockTip = useLock(state) ? <div className="tut-lock-tip" role="status">After your first post!</div> : null;
  // Brian waits until the night is over (ADR-076): nothing is said, or clicked away, behind the dark.
  if (!tutorialActive(state) || night) return null;

  const step = currentStep(state);
  const phase = state.flow.phase;

  // Chapter 1's card, with or without tips.
  if (step?.id === 'd3.chapter') return phase === 'idle' ? <ChapterCard state={state} /> : null;
  if (!state.tutorial.tips) return lockTip;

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
  if (after && !filed(`${after}:after`) && !run) return lockTip;

  const target = run ? null : pickTarget(step?.pointer);
  return (
    <>
      {run && <TalkCard key={`${run.id}:${run.after}`} state={state} stepId={run.id} after={run.after} />}
      {!run && step && <Guide key={step.id} state={state} stepId={step.id} target={target} />}
      {lockTip}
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
  const hit = screenBox && document.elementsFromPoint(screenBox.left + screenBox.width / 2, screenBox.bottom - 40 * rootZoom()).find((el) => !el.closest('.tl-card, .tl-tip'));
  const r = screenBox && cssBox(screenBox);
  const open = r && r.width > 300 && hit && stage!.contains(hit);
  if (open) {
    const width = Math.min(560, r.width - 24);
    // Above the Studio's corner shortcuts (Style, Home, Equipment), which stay usable.
    return { left: r.left + (r.width - width) / 2, width, bottom: viewH() - r.bottom + 50 };
  }
  const navBox = document.querySelector('.e2 .nav')?.getBoundingClientRect();
  const nav = navBox && cssBox(navBox);
  const above = nav && nav.width > nav.height && nav.top > viewH() * 0.6 ? viewH() - nav.top + 12 : 16;
  const width = Math.min(560, viewW() - 16);
  return { left: (viewW() - width) / 2, width, bottom: above };
}

// ── The talk card ──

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
  const [menu, setMenu] = useState(false);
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
        if ((e.target as HTMLElement)?.closest?.('.tl-replies, .tl-menu')) return;
        e.preventDefault(); e.stopImmediatePropagation(); advance();
      } else if (e.key === 'Escape') {
        e.preventDefault(); e.stopImmediatePropagation();
        if (menu) return setMenu(false);
        if (replies.length && !answer) { setI(lines.length - 1); setTyped(true); } else finish(answer?.reply);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const askSkipTips = () => askConfirm({
    title: 'Skip the rest of Brian\'s tips?',
    body: 'No more pop-ups or pointers. The story still plays, and Settings › Guide turns them back on.',
    confirm: 'Skip tips', keep: 'Keep them',
    onConfirm: () => setTutorialTips(false),
  });

  return (
    <section ref={next as RefObject<HTMLElement>} tabIndex={-1} className="tl-card" style={cardPlace()} aria-live="polite" aria-label={`${brian.name} says`}
      onClick={(e) => { if (!(e.target as HTMLElement).closest('button')) advance(); }}>
      <div className="tl-card__face"><PersonFace id={brian.id} expression={line.face ?? 'smile'} scale={3} /></div>
      <header className="tl-card__head">
        <span className="tl-card__name">{brian.name}</span>
        <span className="tl-card__steps" aria-label={`Line ${i + 1} of ${lines.length}`}>
          {lines.map((_, n) => <i key={n} className={n < i ? 'done' : n === i ? 'on' : ''} />)}
        </span>
        <span className="tl-grow" />
        <button type="button" className="tl-more" aria-label="More" aria-expanded={menu} onClick={() => setMenu(!menu)}>⋯</button>
        {menu && (
          <div className="tl-menu" role="menu">
            {!last && !answer && <button type="button" role="menuitem" onClick={() => { setMenu(false); setI(lines.length - 1); setTyped(true); }}>Skip to the end</button>}
            <button type="button" role="menuitem" onClick={() => { setMenu(false); askSkipTips(); }}>Turn off Brian's tips</button>
          </div>
        )}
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
          <span className="tl-hint">{`${isTouch() ? 'Tap' : 'Click'} to ${!typed ? 'skip ahead' : closing ? 'close' : 'continue'}`}</span>
        </footer>
      )}
    </section>
  );
}

// ── The callout and the ring ──

/** The bubble sits above its target (below when there is no room, beside a tall rail), with its tail on that side. */
function calloutPlace(r: DOMRect | null): { style: CSSProperties; side: 'above' | 'below' | 'right' | 'free'; tail: number } {
  const width = Math.min(360, viewW() - 16);
  if (!r) {
    const navBox = document.querySelector('.e2 .nav')?.getBoundingClientRect();
    const nav = navBox && cssBox(navBox);
    const bottom = nav && nav.width > nav.height ? viewH() - nav.top + 14 : 16;
    return { style: { left: (viewW() - width) / 2, bottom, width }, side: 'free', tail: 0 };
  }
  const cx = r.left + r.width / 2;
  if (r.height > r.width * 0.8 && r.left < 120 && r.right + width + 24 < viewW()) {
    return { style: { left: r.right + 18, top: Math.max(8, r.top + r.height / 2 - 30), width }, side: 'right', tail: 30 };
  }
  const left = Math.max(8, Math.min(viewW() - width - 8, cx - width / 2));
  const tail = Math.max(18, Math.min(width - 18, cx - left));
  return r.top > 110
    ? { style: { left, bottom: viewH() - r.top + 26, width }, side: 'above', tail }
    : { style: { left, top: r.bottom + 26, width }, side: 'below', tail };
}

function Guide({ state, stepId, target }: { state: GameState; stepId: TutorialStepId; target: string | null }) {
  const def = findTutorialStep(stepId)!;
  const [hidden, setHidden] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const tips = def.tips ?? [];
  const cycling = (stepId === 'd1.composer' || stepId === 'd1.tally') && tips.length > 1;
  const tip = cycling
    ? tips[Math.min(tipIndex, tips.length - 1)]
    : tips.find((t) => t.at && t.at === target) ?? tips.find((t) => t.at && findTarget(t.at)) ?? tips.find((t) => !t.at);
  // One line per stop; a stop with no tip of its own, or a tip he just said, shows only the highlight.
  const said = new Set(stepLines(state, stepId).map((l) => l.text));
  const tipText = tip ? castText(state, tip.text) : null;
  const text = tipText && !said.has(tipText) ? tipText : null;
  const pointAt = tip?.at && findTarget(tip.at) ? tip.at : target;
  useBringIntoView(pointAt);
  const phase = state.flow.phase;
  const calm = CALM.has(phase) || (stepId === 'd1.tally' && phase === 'tally');
  const el = pointAt ? findTarget(pointAt) : null;
  const r = el ? visibleBox(el) : null;
  const brian = bestFriendPerson(state);
  const place = calloutPlace(r);
  // The callout moves in the same frame as the scroll (set directly, not through a re-render).
  const tipRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const follow = () => {
      const node = tipRef.current;
      if (!node) return;
      const target = pointAt ? findTarget(pointAt) : null;
      const p = calloutPlace(target ? visibleBox(target) : null);
      const st = p.style as Record<string, string | number | undefined>;
      for (const k of ['left', 'top', 'bottom', 'width']) { const v = st[k]; node.style.setProperty(k, v === undefined ? '' : `${v}px`); }
      node.style.setProperty('--tail', `${p.tail}px`);
      node.className = `tl-tip tl-tip--${p.side}`;
    };
    window.addEventListener('scroll', follow, true);
    return () => window.removeEventListener('scroll', follow, true);
  }, [pointAt]);

  return (
    <>
      {calm && el && <Ring el={el} />}
      {calm && text && !hidden && (
        <div ref={tipRef} key={text} className={`tl-tip tl-tip--${place.side}`} role="status" style={{ ...place.style, ['--tail' as string]: `${place.tail}px` }}>
          <PersonFace id={brian.id} expression="smile" scale={1} className="tl-tip__face" />
          <span className="tl-tip__text">{text}</span>
          {cycling && (
            <span className="tl-tip__pager">
              <span className="tl-tip__count">{tipIndex + 1}/{tips.length}</span>
              {tipIndex < tips.length - 1 && <button type="button" className="tl-tip__btn" onClick={() => setTipIndex(tipIndex + 1)} aria-label="Next tip">›</button>}
            </span>
          )}
          <button type="button" className="tl-tip__btn tl-tip__x" onClick={() => setHidden(true)} aria-label="Hide Brian's tip">×</button>
        </div>
      )}
    </>
  );
}

/** The highlight is drawn on the target itself (data-tut-ring, styled in src/story/story.css), so it scrolls with it exactly. */
function Ring({ el }: { el: Element }) {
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

// ── The lock before the first post ──

const LOCKED = [
  '[data-tut="nav.flaunt"]', '[data-tut="nav.map"]', '[data-tut="nav.team"]',
  '[data-tut^="action.tab."]:not([data-tut="action.tab.content"])',
  '[data-tut^="action.content."]:not([data-tut="action.content.photo"])',
].join(',');

function useLock(state: GameState): boolean {
  const locked = firstPostLock(state);
  const [said, setSaid] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute('data-tut-lock', locked);
    if (!locked) return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element)?.closest?.(LOCKED)) return;
      e.preventDefault(); e.stopImmediatePropagation();
      setSaid(true);
      window.setTimeout(() => setSaid(false), 1800);
    };
    document.addEventListener('click', onClick, true);
    return () => { document.removeEventListener('click', onClick, true); root.removeAttribute('data-tut-lock'); };
  }, [locked]);
  return said;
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
