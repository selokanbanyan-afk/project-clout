// ─────────────────────────────────────────────────────────────
// COLD OPEN, "Overboard" (M13): seven cutscene cards, then
// "But first: who are you?", then the creator. Skip story goes straight
// to the creator (Brian recaps in his first message). Back to title
// leaves the old game untouched: nothing is replaced until Start Day 1.
//
// - The pictures come from cinema/: our own small film renderer, apart
//   from the scene engine. One pixel size everywhere: each frame is drawn
//   small and enlarged by a whole number (close-ups double it). The
//   places are pixel art (cinema/art, made with pxl); what moves is drawn
//   live. Each card plays a shot list (cinema/cards.ts and card4.ts).
//   The player is a dark shape until the creator.
// - Over the picture: the LIVE badge, the phone with the post, the text.
//   The words are in data/story/coldOpen.ts.
// - No Next button: a click (or Enter / Space / →) anywhere first finishes
//   the card (the text appears in full, the picture jumps to the end of
//   its action and keeps moving from there); the next click goes on.
//   A short pause after each click, so a double tap never skips a card.
// - Background motion Off: each card holds one still frame, and the text
//   and overlays only fade. Reduced plays the cutscenes in full, like Full
//   (lead, Dec 18).
// ─────────────────────────────────────────────────────────────

import { Children, cloneElement, isValidElement, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { COLD_OPEN, WHO_ARE_YOU, type StoryCardDef } from '../data/story/coldOpen';
import { setColdOpenResult, showTitle, hideTitle } from '../app/front';
import type { PanelRequest } from '../app/panelTypes';
import { useUiSettings } from '../app/uiSettings';
import { PersonPic } from '../character/PersonPic';
import { castText, rivalPerson } from '../game/social';
import { getState } from '../game/store';
import { allSets, makeCards } from './cinema/cards';
import { CONTENT_AT } from './cinema/card4';
import { Stage, endOf } from './cinema/engine';
import './coldopen.css';
import { tx } from '../text/language';

const STORY_LEN = COLD_OPEN.length;
/** A click is taken this long after the card appears, and after the last click (no double-tap skips). */
const CLICK_GAP_MS = 300;
const TYPE_MS = 26; // per letter

// ── The text: marks, then letter by letter ──

/** *italic*, **bold**, ***both***, ^^the shout^^ → elements. */
function marked(text: string): ReactNode {
  const out: ReactNode[] = [];
  const re = /\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*|\^\^(.+?)\^\^/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] !== undefined) out.push(<b key={k++}><i>{m[1]}</i></b>);
    else if (m[2] !== undefined) out.push(<b key={k++}>{m[2]}</b>);
    else if (m[3] !== undefined) out.push(<i key={k++}>{m[3]}</i>);
    else out.push(<b key={k++} className="st-shout">{m[4]}</b>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** Splits text into letters, each appearing a little after the last (in CSS, so a skipped card shows them all).
 *  Returns the letters and when the last appears (ms). The shout waits for `holdShoutAt`. */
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
  return { node: walk(text, false), end: t };
}

// ── Over the picture ──

/** The livestream: LIVE badge, viewers and floating hearts. After the spill it goes quiet, then explodes at "Content!". */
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
      <div className="st-live__count">{phase === 'boom' ? '31.4M' : '30.1M'} {tx('watching', 'menonton')}</div>
      <div className="st-hearts">{Array.from({ length: hearts }, (_, i) => <i key={`${phase}${i}`} style={{ left: `${(i * 23) % 70}%`, animationDelay: `${(i * 0.29) % 2.4}s`, ['--sway' as string]: `${((i * 17) % 30) - 15}px` }}>♥</i>)}</div>
    </div>
  );
}

/** The viral post: the rival's Flaunt post on a phone, its views rolling up to 40 million, then the crack. */
function PhonePost({ shot, done, post, author }: { shot: string | null; done: boolean; post: NonNullable<StoryCardDef['post']>; author: string }) {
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
          <div className="st-post__head"><PersonPic id={author} className="st-post__av" /><b>{post.handle}</b><span className="st-post__time">· {tx('2m', '2 mnt')}</span></div>
          <div className="st-post__pic">{shot ? <img src={shot} alt="" /> : <div className="st-post__blank" />}<span className="st-post__splash">{tx('SPLASH', 'BYURR')}</span></div>
          <div className="st-post__cap"><b>{post.caption}</b></div>
          <div className="st-post__row"><span>▶ {fmt} {tx('views', 'tayangan')}</span><span>♥ {fmt === '0' ? '0' : `${(views / 9e6).toFixed(1)}M`}</span></div>
        </div>
      </div>
      <svg className="st-crack" viewBox="0 0 200 400" preserveAspectRatio="none"><polyline points="0,168 38,182 61,171 92,206 118,196 141,231 166,222 200,248" /><polyline points="92,206 99,238 90,262" /><polyline points="141,231 152,258" /></svg>
    </div>
  );
}

/** A full-screen title line, letter by letter: "But first:" over "who are you?". */
function TitleLine({ text }: { text: string }) {
  const cut = text.indexOf(':');
  const small = cut >= 0 ? text.slice(0, cut + 1) : '', big = cut >= 0 ? text.slice(cut + 1).trim() : text;
  return (
    <div className="st-titlecard">
      {small && <span className="st-titlecard__small">{small}</span>}
      <span className="st-titlecard__big" aria-label={big}>{[...big].map((c, i) => <span key={i} style={{ animationDelay: `${300 + i * 40}ms` }} aria-hidden="true">{c === ' ' ? '\u00a0' : c}</span>)}</span>
    </div>
  );
}

// ── The cold open ──

export function ColdOpen({ onOpen, replay = false, onDone }: { onOpen: (r: PanelRequest | null) => void; replay?: boolean; onDone?: () => void }) {
  const [step, setStep] = useState(0); // 0–6 the cards, 7 "who are you?"
  const [shot, setShot] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const still = useUiSettings().motion === 'off';
  const def = step < STORY_LEN ? COLD_OPEN[step] : null;
  const rootRef = useRef<HTMLDivElement>(null);
  const shownAt = useRef(performance.now());
  const lastClick = useRef(0);

  // The words, with the rival's name filled in (the same tokens as Brian's messages).
  const fill = (s: string) => castText(getState(), s);
  const rival = useMemo(() => rivalPerson(getState()).id, []);
  const panelDelay = step === 0 ? 1000 : step === 3 ? 800 : 250; // the panel slides in first (coldopen.css)
  const text = useMemo(() => (def ? typed(marked(fill(def.text)), panelDelay, def.screen?.includes('boom') ? CONTENT_AT : undefined) : null),
    [def, panelDelay]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setDone(false); shownAt.current = performance.now(); }, [step]);

  // The pictures: one stage for the whole story; each card plays its shot list.
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const cards = useRef(makeCards().cards);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const st = new Stage(canvasRef.current!), box = rootRef.current!;
    stage.current = st;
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
    if (step < STORY_LEN) { const tl = cards.current[step]; st.play(tl, still ? tl.still : null); } else st.stop();
  }, [step, still, loaded]);

  const finish = (result: 'seen' | 'skipped') => {
    // Settings › Guide replays the story and changes nothing.
    if (replay) { onDone?.(); return; }
    setColdOpenResult(result);
    hideTitle();
    onOpen({ id: 'creator' });
  };
  const go = (to: number) => {
    // The viral clip is the moment just seen: the frame as it is when card 4 ends.
    if (step === 3) { const url = stage.current?.grab(); if (url) setShot(url); }
    setStep(to);
  };

  /** A click: finish the card if it's still going, otherwise go on. */
  const advance = () => {
    const now = performance.now();
    if (now - shownAt.current < CLICK_GAP_MS || now - lastClick.current < CLICK_GAP_MS) return;
    lastClick.current = now;
    const st = stage.current, tl = cards.current[step];
    const textGoing = !still && text !== null && now - shownAt.current < text.end;
    const picGoing = !still && !!st && !!tl && st.time < endOf(tl);
    if (!done && (textGoing || picGoing)) { st?.finish(); setDone(true); }
    else go(step + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (step >= STORY_LEN || e.target instanceof HTMLButtonElement) return;
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); advance(); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const fx = new Set(def?.screen ?? []);

  return (
    <div className={`st ${still ? 'is-still' : ''} ${def ? 'is-tap' : ''}`} data-step={step} ref={rootRef} role="dialog" aria-label={tx('Story', 'Cerita')}
      onClick={(e) => { if (def && !(e.target as HTMLElement).closest('button')) advance(); }}>
      <div className={`st-back ${def ? '' : 'is-off'}`}>
        <canvas ref={canvasRef} className="st-cine" aria-label={tx('The story\'s pictures', 'Gambar cerita')} role="img" />
        <div className="st-vignette" />
      </div>

      {fx.has('live') && <LiveHud spilled={fx.has('boom')} still={still} done={done} />}
      {fx.has('phone') && def?.post && <PhonePost shot={shot} done={done} author={rival} post={{ ...def.post, handle: fill(def.post.handle) }} />}

      {/* Cinema bars: the story is a different mode from the game screen. */}
      <div className="st-bar st-bar--top" /><div className="st-bar st-bar--bottom" />

      <div className="st-top">
        {!replay && <button type="button" className="st-skip" onClick={() => showTitle()}><span aria-hidden="true">‹</span> {tx('Title', 'Layar judul')}</button>}
        {def && <button type="button" className="st-skip" onClick={() => finish('skipped')}>{tx('Skip story', 'Lewati cerita')} <span aria-hidden="true">»</span></button>}
      </div>

      {def && text && (
        <section className={`st-panel ${done ? 'is-done' : ''}`} key={`p${step}`} aria-live="polite">
          <div className="st-dots" aria-label={`${step + 1} / ${STORY_LEN}`}>{COLD_OPEN.map((_, i) => <i key={i} className={i === step ? 'on' : i < step ? 'done' : ''} />)}</div>
          {/* The letters are for the eye; a screen reader gets the whole sentence at once. */}
          <p className="st-text" aria-hidden="true">{text.node}</p>
          <p className="st-sr">{fill(def.text).replace(/[*^]/g, '')}</p>
          <span className="st-more" aria-hidden="true" style={{ animationDelay: `${done || still ? 0 : text.end}ms` }}>▸</span>
        </section>
      )}

      {step === STORY_LEN && (
        <div className="st-full" key="who">
          <TitleLine text={WHO_ARE_YOU.text} />
          <button type="button" className="btn pri lg st-cta" onClick={() => finish('seen')} autoFocus>{WHO_ARE_YOU.button}</button>
        </div>
      )}
    </div>
  );
}

// ── The bridge: after the creator's Start Day 1 ──

/** The phone on the nightstand: buzzing, the count climbing. */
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

/** "Spring 1, year 1. You wake up in Brian's spare room…": dawn light, the phone buzzing, Check phone. */
export function Bridge({ card, onNext }: { card: StoryCardDef; onNext: () => void }) {
  const still = useUiSettings().motion === 'off';
  return (
    <div className={`st st--bridge ${still ? 'is-still' : ''}`} role="dialog" aria-label={tx('Story', 'Cerita')}>
      <div className="st-full st-full--dawn">
        <div className="st-sunbeam" aria-hidden="true" />
        <Buzz />
        <div className="st-panel st-panel--center">
          <p className="st-text">{marked(castText(getState(), card.text))}</p>
          <button type="button" className="btn pri lg st-next" onClick={onNext} autoFocus>{card.button ?? tx('Next', 'Lanjut')}</button>
        </div>
      </div>
    </div>
  );
}
