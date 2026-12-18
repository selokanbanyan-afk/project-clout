// ─────────────────────────────────────────────────────────────
// COLD OPEN STUDY (M13 plan, step 2 "Overboard", and the StoryCard).
// A design for review, not yet part of the game: nothing in src/ uses it.
//
// How it works:
// - The pictures come from cinema2/: our own small "film" renderer, apart
//   from the game's scene engine. One pixel size everywhere: each frame is
//   drawn small and enlarged by a whole number (close-ups double it).
//   The places are pixel art (cinema2/art, made with pxl); what moves is
//   drawn live: fireworks, the LED wall, champagne, water, fog.
// - Each card plays a shot list (cinema2/cards.ts and card4.ts): wide
//   shots, close-ups, a phone's camera, a fall the camera follows, slow
//   motion, cuts, flashes and dips.
// - People are our rig's characters (cinema2/actor.ts). You, the player,
//   are a dark shape until the character creator.
// - Over the picture: the LIVE badge, the phone and the text panel.
// - No Next button: a click (or Enter / Space / →) anywhere first finishes
//   the card (the text appears in full, the picture jumps to the end of
//   its action and keeps moving from there); the next click goes on.
//   A card that has finished by itself goes on at the first click.
//   A short pause after each click, so a double tap never skips a card.
// - Background motion Reduced or Off: each card holds one still frame,
//   and everything else only fades.
//
// The cards' words are the plan's placeholders. In the game they move
// to data/story/coldOpen.ts, and Royale's look to data/people.ts.
// ─────────────────────────────────────────────────────────────

import { Children, StrictMode, cloneElement, isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/styles/tokens.css';
import '../src/styles/base.css';
import '../src/styles/theme-e.css';
import '../src/styles/layout.css';
import '../src/styles/e2.css';
import '../src/styles/e2-build.css';
import '../src/styles/e2-motion.css';
import '../src/styles/e2-scenes.css';
import '../src/styles/netspace.css';
import './story.css';
import { MOTION_OPTIONS, THEMES, applyTheme, setMotion, startUiSettings, useUiSettings, type MotionSetting, type ThemeId } from '../src/app/uiSettings';
import { installSmoothIcons } from '../src/components/smoothIcons';
import { startSaving } from '../src/game/save';
import { allSets, makeCards } from './cinema2/cards';
import { CONTENT_AT } from './cinema2/card4';
import { Stage, endOf } from './cinema2/engine';

startSaving();
startUiSettings();
installSmoothIcons();
const params = new URLSearchParams(location.search);
const asked = params.get('theme');
if (THEMES.some((t) => t.id === asked)) applyTheme(asked as ThemeId);
const motionAsked = params.get('motion');
if (MOTION_OPTIONS.some((m) => m.id === motionAsked)) setMotion(motionAsked as MotionSetting);
/** ?t=ms freezes the first card shown at that moment (for checking a shot). */
const FROZEN = params.has('t') ? Number(params.get('t')) : null;

// ── The cards ──
// The pictures are in cinema/ (sets.ts paints the places, script.ts is the shot list);
// a card here is its text and the screen effects drawn over the picture.

type Fx = 'live' | 'boom' | 'phone';
/** holdShoutAt: the "shout" (st-shout) waits for this moment (ms), to land with the picture. */
type Card = { fx?: Fx[]; text: ReactNode; holdShoutAt?: number };

const CARDS: Card[] = [
  {
    text: <><b>The last night of winter.</b> Out on the water, the <i>Clout Nine</i> is lit up like a phone screen at 3 a.m. It's Royale's end-of-season party. Thirty million followers are watching.</> },
  {
    text: <>You're not a guest. You're a temp waiter, carrying a tower of champagne. Your phone is full of videos you've never posted. <i>One day</i>, you tell yourself. Not tonight.</> },
  { fx: ['live'],
    text: <>Royale is live. Royale is <i>always</i> live. You step around the ring light, and your foot finds the livestream cable.</> },
  { fx: ['live', 'boom'], holdShoutAt: CONTENT_AT,
    text: <>Thirty glasses of champagne. Most of it lands on Royale. The stream goes silent. Then Royale looks into the camera and smiles: <b className="st-shout">“Content!”</b></> },
  {
    text: <>Security doesn't even put down their drinks. You go over the rail. The water is very, very cold.</> },
  { fx: ['phone'],
    text: <>A guest got it all on camera, and posted it first. <b><i>yacht waiter gets YEETED 💀</i></b> By morning: 40 million views. You're fired, unpaid, and your phone has a crack right across the middle.</> },
  {
    text: <>3 a.m. on the dock. Soaked. Nowhere to go. Then a voice: <i>“…It IS you. Come on. I've got a spare room. It's above a bakery, so it smells great and the floor's a bit warm.”</i> It's Brian. You haven't talked in years.</> },
];
const STORY_LEN = CARDS.length;

// ── The text, letter by letter ──
const TYPE_MS = 26; // per letter

/** Splits a card's text into letters, each appearing a little after the last (in CSS, so a
 *  frozen or skipped card shows them all). Returns the letters and when the last appears (ms). */
function typed(text: ReactNode, start: number, holdShoutAt?: number): { node: ReactNode; end: number } {
  let t = start, key = 0;
  const walk = (n: ReactNode, inShout: boolean): ReactNode => {
    if (typeof n === 'string') return [...n].map((ch) => {
      if (inShout && holdShoutAt !== undefined) t = Math.max(t, holdShoutAt);
      const el = <span key={key++} className="st-ch" style={{ animationDelay: `${t}ms` }}>{ch}</span>;
      t += ch === '.' || ch === ':' ? TYPE_MS * 8 : ch === ',' ? TYPE_MS * 4 : TYPE_MS; // a beat at the end of a sentence
      return el;
    });
    if (isValidElement(n)) {
      const el = n as ReactElement<{ children?: ReactNode; className?: string; style?: object }>;
      const shout = el.props.className?.includes('st-shout') ?? false;
      if (shout && holdShoutAt !== undefined) t = Math.max(t, holdShoutAt);
      const at = t;
      const kids = Children.map(el.props.children, (c) => walk(c, inShout || shout));
      return cloneElement(el, shout ? { style: { ...el.props.style, animationDelay: `${at}ms` } } : {}, kids);
    }
    return n;
  };
  const node = walk(text, false);
  return { node, end: t };
}

// ── Pieces ──

/** The livestream: LIVE badge, viewers and floating hearts. After the spill, it goes quiet, then explodes. */
function LiveHud({ spilled, still, done }: { spilled: boolean; still: boolean; done: boolean }) {
  const [phase, setPhase] = useState<'on' | 'quiet' | 'boom'>(spilled ? 'quiet' : 'on');
  useEffect(() => {
    if (!spilled) { setPhase('on'); return; }
    setPhase('quiet');
    const t = window.setTimeout(() => setPhase('boom'), still || done ? 0 : CONTENT_AT);
    return () => window.clearTimeout(t);
  }, [spilled, still, done]);
  const hearts = phase === 'boom' ? 18 : phase === 'on' ? 7 : 0;
  return (
    <div className={`st-live is-${phase}`} aria-hidden="true">
      <div className="st-live__badge"><i />LIVE</div>
      <div className="st-live__count">{phase === 'boom' ? '31.4M' : '30.1M'} watching</div>
      <div className="st-hearts">{Array.from({ length: hearts }, (_, i) => <i key={`${phase}${i}`} style={{ left: `${(i * 23) % 70}%`, animationDelay: `${(i * 0.29) % 2.4}s`, ['--sway' as string]: `${((i * 17) % 30) - 15}px` }}>♥</i>)}</div>
    </div>
  );
}

/** The viral post: a Flaunt card on a phone, its views rolling up to 40 million, then the crack. */
function PhonePost({ shot, done }: { shot: string | null; done: boolean }) {
  const [views, setViews] = useState(0);
  useEffect(() => {
    if (done) { setViews(40_000_000); return; }
    const t0 = performance.now(), dur = 2400;
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - t0 - 700) / dur);
      setViews(k <= 0 ? 0 : 40_000_000 * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [done]);
  const fmt = views >= 1e6 ? `${(views / 1e6).toFixed(1)}M` : views >= 1e3 ? `${Math.round(views / 1e3)}K` : `${Math.round(views)}`;
  return (
    <div className="st-phone" aria-hidden="true">
      <div className="st-phone__screen">
        <div className="st-post">
          <div className="st-post__head"><span className="st-post__av" /><b>@deckside.daisy</b><span className="st-post__time">· 2m</span></div>
          <div className="st-post__pic">{shot ? <img src={shot} alt="" /> : <div className="st-post__blank" />}<span className="st-post__splash">SPLASH</span></div>
          <div className="st-post__cap"><b>yacht waiter gets YEETED</b> 💀</div>
          <div className="st-post__row"><span>▶ {fmt} views</span><span>♥ {fmt === '0' ? '0' : `${(views / 9e6).toFixed(1)}M`}</span></div>
        </div>
      </div>
      <svg className="st-crack" viewBox="0 0 200 400" preserveAspectRatio="none"><polyline points="0,168 38,182 61,171 92,206 118,196 141,231 166,222 200,248" /><polyline points="92,206 99,238 90,262" /><polyline points="141,231 152,258" /></svg>
    </div>
  );
}

/** A full-screen title line, letter by letter. */
function TitleLine({ small, big }: { small: string; big: string }) {
  return (
    <div className="st-titlecard">
      <span className="st-titlecard__small">{small}</span>
      <span className="st-titlecard__big" aria-label={big}>{[...big].map((c, i) => <span key={i} style={{ animationDelay: `${300 + i * 40}ms` }} aria-hidden="true">{c === ' ' ? '\u00a0' : c}</span>)}</span>
    </div>
  );
}

/** The bridge card's phone: buzzing, the count climbing. */
function Buzz() {
  const [n, setN] = useState(1);
  useEffect(() => {
    const steps = [1, 2, 7, 23, 99];
    let i = 0;
    const t = window.setInterval(() => { i = Math.min(steps.length - 1, i + 1); setN(steps[i]); }, 650);
    return () => window.clearInterval(t);
  }, []);
  return <div className="st-buzz" aria-hidden="true"><span className="st-buzz__phone" /><b className="st-buzz__n">{n >= 99 ? '99+' : n}</b></div>;
}

// ── The player ──

type Step = number; // 0–6 the cold open, 7 = "who are you?", 8 = the creator (stub), 9 = bridge, 10 = chapter

function useReadyAfter(ms: number, key: unknown): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(false); const t = window.setTimeout(() => setReady(true), ms); return () => window.clearTimeout(t); }, [key, ms]);
  return ready;
}

function StoryPlayer() {
  const asked = Math.max(1, Math.min(10, Number(params.get('card')) || 1));
  const start = asked <= 8 ? asked - 1 : asked; // 1–7 the cards, 8 "who are you?", 9 the bridge, 10 the chapter
  const [step, setStep] = useState<Step>(start);
  const [shot, setShot] = useState<string | null>(null);
  const [dip, setDip] = useState(false);
  const motion = useUiSettings().motion;
  const still = motion !== 'full';
  const card = step < STORY_LEN ? CARDS[step] : null;
  const ready = useReadyAfter(400, step);
  /** The card was finished by a click: text in full, picture at the end of its action. */
  const [done, setDone] = useState(false);
  const shownAt = useRef(performance.now());
  const lastClick = useRef(0);
  useEffect(() => { setDone(false); shownAt.current = performance.now(); }, [step]);
  const panelDelay = step === 0 ? 1000 : step === 3 ? 800 : 250; // the panel slides in first (story.css)
  const text = card ? typed(card.text, panelDelay, card.holdShoutAt) : null;
  const stageRef = useRef<HTMLDivElement>(null);

  // The pictures: one cinema stage for the whole story. Each card plays its shot list.
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const cards = useRef(makeCards().cards);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const st = new Stage(canvasRef.current!), box = stageRef.current!;
    stage.current = st;
    if (params.get('debug') === '1') Object.assign(window, { __stage: st, __cards: cards.current }); // for timing checks
    // The frame takes as many whole pixels as fit; the page enlarges it with crisp pixels.
    const fit = () => st.fit(box.clientWidth, box.clientHeight);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    let alive = true;
    st.load(...allSets(cards.current)).then(() => { if (alive) setLoaded(true); });
    return () => { alive = false; ro.disconnect(); st.stop(); stage.current = null; };
  }, []);
  useEffect(() => {
    const st = stage.current;
    if (!st || !loaded) return;
    if (step < STORY_LEN) { const tl = cards.current[step]; st.play(tl, FROZEN ?? (still ? tl.still : null)); } else st.stop();
  }, [step, still, loaded]);

  /** The viral clip is the moment just seen: the frame as it is when card 4 ends. */
  const grab = () => { const url = stage.current?.grab(); if (url) setShot(url); };

  const go = (to: Step) => {
    if (step === 3) grab();
    // Leaving the pictures (into the title cards): a short dip to black. Between cards, the stage cuts or fades itself.
    if (step < STORY_LEN && to >= STORY_LEN && !still) { setDip(true); window.setTimeout(() => { setStep(to); window.setTimeout(() => setDip(false), 60); }, 320); }
    else setStep(to);
  };
  /** A click: finish the card if it's still going, otherwise go on. */
  const advance = () => {
    const now = performance.now();
    if (!ready || now - lastClick.current < 300) return;
    lastClick.current = now;
    const st = stage.current, tl = cards.current[step];
    const textGoing = !still && text !== null && now - shownAt.current < text.end;
    const picGoing = !still && FROZEN === null && !!st && !!tl && st.time < endOf(tl);
    if (!done && (textGoing || picGoing)) { st?.finish(); setDone(true); }
    else go(step + 1);
  };
  const skip = () => go(7);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (step >= STORY_LEN) return;
      if ((e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); advance(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const fx = new Set(card?.fx ?? []);
  const showScene = step < STORY_LEN;

  return (
    <div className={`st e2 ${still ? 'is-still' : ''} ${card ? 'is-tap' : ''}`} data-step={step} ref={stageRef}
      onClick={(e) => { if (card && !(e.target as HTMLElement).closest('button')) advance(); }}>
      {/* The picture stays mounted for the whole story: the sets are painted once. */}
      <div className={`st-back ${showScene ? '' : 'is-off'}`}>
        <canvas ref={canvasRef} className="st-cine" aria-label="The story's pictures" role="img" />
        <div className="st-vignette" />
      </div>

      {fx.has('live') && <LiveHud spilled={fx.has('boom')} still={still} done={done} />}
      {fx.has('phone') && <PhonePost shot={shot} done={done} />}

      {/* Cinema bars: the story is a different mode from the game screen. */}
      <div className="st-bar st-bar--top" /><div className="st-bar st-bar--bottom" />

      {step < 8 && <button type="button" className="st-skip" onClick={skip}>Skip story <span aria-hidden="true">»</span></button>}

      {card && (
        <section className={`st-panel ${done ? 'is-done' : ''}`} key={`p${step}`} aria-live="polite">
          <div className="st-dots" aria-label={`Card ${step + 1} of ${STORY_LEN}`}>{CARDS.map((_, i) => <i key={i} className={i === step ? 'on' : i < step ? 'done' : ''} />)}</div>
          {/* The letters are for the eye; a screen reader gets the whole sentence at once. */}
          <p className="st-text" aria-hidden="true">{text?.node}</p>
          <p className="st-sr">{card.text}</p>
          {/* "Click to continue": shown once the text is all there. */}
          <span className="st-more" aria-hidden="true" style={{ animationDelay: `${done || still ? 0 : text?.end ?? 0}ms` }}>▸</span>
        </section>
      )}

      {step === 7 && (
        <div className="st-full" key="who">
          <TitleLine small="But first:" big="who are you?" />
          <button type="button" className="btn pri lg st-cta" onClick={() => go(8)} autoFocus>Create your character</button>
        </div>
      )}

      {step === 8 && (
        <div className="st-full st-full--lab" key="lab">
          <p className="st-lab">The creator opens here. After <b>Start Day 1</b>:</p>
          <div className="st-lab__row">
            <button type="button" className="btn pri" onClick={() => go(9)}>Bridge card</button>
            <button type="button" className="btn" onClick={() => go(10)}>Chapter card (after day 3)</button>
            <button type="button" className="btn ter" onClick={() => { setShot(null); setStep(0); }}>Replay the story</button>
          </div>
        </div>
      )}

      {step === 9 && (
        <div className="st-full st-full--dawn" key="bridge">
          <div className="st-sunbeam" aria-hidden="true" />
          <Buzz />
          <div className="st-panel st-panel--center">
            <p className="st-text"><b>Spring 1, year 1.</b> You wake up in Brian's spare room. The radiator clanks. Downstairs, someone is already making bread. Your phone buzzes. Then it buzzes again. Then it doesn't stop.</p>
            <button type="button" className="btn pri lg st-next" onClick={() => go(8)} autoFocus>Check phone</button>
          </div>
        </div>
      )}

      {step === 10 && (
        <div className="st-full st-full--chapter" key="chapter">
          <TitleLine small="Chapter 1" big="Day One" />
          <p className="st-memory">You signed the receipt.</p>
          <p className="st-memory st-memory--2">40 million people know your face. <b>1,420</b> know your name.</p>
          <button type="button" className="btn pri lg st-cta" onClick={() => go(8)} autoFocus>Day 4</button>
        </div>
      )}

      <div className={`st-dip ${dip ? 'on' : ''}`} aria-hidden="true" />
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><StoryPlayer /></StrictMode>);
