// ─────────────────────────────────────────────────────────────
// SPECIAL MINI-GAMES (Milestone 6): Style Match, Word Clash,
// Freeze!, Re-cut, and the weekly Flaunt Duel. Rules and scoring
// from the two-shot build; wireframe look; garments are ours.
// ─────────────────────────────────────────────────────────────

import { useMemo, useRef, useState } from 'react';
import { CLOTHING } from '../../data/clothing';
import { Duet } from './content';
import { Bar, clamp01, pick, randInt, shuffle, useClock, useFrame, useKeys, useLoop, type GameProps } from './kit';

/** One-line briefs for each of our style tags. PLACEHOLDER writing. */
const STYLE_HINTS: Record<string, string[]> = {
  y2k: ['Dial-up, but make it glitter', 'A flip phone with feelings'],
  artsy: ['You spilled it, so it’s art', 'A gallery with free olives'],
  casual: ['Someone returning a library book', 'Tuesday, but comfortable'],
  cottagecore: ['Something a goat would trust', 'Bread is in the oven'],
  formal: ['Accepting an award from a duke', 'The will is being read'],
  grunge: ['The band broke up. So did you.', 'Rain, but as clothes'],
  minimalist: ['Less. Then a bit less.', 'An expensive empty room'],
  sporty: ['Late for a train, on purpose', 'It must survive a sprint'],
  vintage: ['A person who owns a gramophone', 'Nan’s good wardrobe'],
  streetwear: ['Nine hours in a queue', 'Pockets. More pockets.'],
  preppy: ['The debate team won again', 'Boats. Opinions about boats.'],
  edgy: ['The door says no. You say no back.', 'A motorbike you don’t own'],
};

// ── STYLE MATCH: read the brief, dress the model ──
export function StyleMatch({ level, twist, done }: GameProps) {
  const R = twist === 'long' ? 4 : 3;
  const styles = useMemo(() => [...new Set(CLOTHING.map((c) => c.style.toLowerCase()))].filter((s) => CLOTHING.filter((c) => c.style.toLowerCase() === s).length >= 2), []);
  const rounds = useMemo(() => shuffle(styles).slice(0, R).map((style) => ({
    style,
    hint: pick(STYLE_HINTS[style] ?? ['Dress for the brief']),
    picks: [0, 1, 2].map(() => {
      const right = pick(CLOTHING.filter((c) => c.style.toLowerCase() === style));
      return shuffle([right, ...shuffle(CLOTHING.filter((c) => c.style.toLowerCase() !== style)).slice(0, 3)]);
    }),
  })), []);
  const [round, setRound] = useState(0);
  const [part, setPart] = useState(0);
  const score = useRef(0);
  const finish = () => done(clamp01(score.current / (R * 3)));
  const clock = useClock((twist === 'rush' ? 30 : 46) - level * 10, finish);
  const showName = level < 0.22;
  const cur = rounds[Math.min(round, R - 1)];
  const choose = (style: string) => {
    if (style.toLowerCase() === cur.style) score.current++;
    if (part < 2) { setPart(part + 1); return; }
    if (round + 1 >= R) { clock.stop(); finish(); } else { setRound(round + 1); setPart(0); }
  };

  return (
    <div className="mg">
      <Bar f={clock.f} tone="bad" />
      <span className="small muted">Model {round + 1} of {R} · piece {part + 1} of 3</span>
      <h3 className="mg-q">“{cur.hint}”</h3>
      {showName && <span className="mg-tag">{cur.style}</span>}
      <div className="mg-grid2">
        {cur.picks[part].map((g) => <button type="button" key={g.id} className="mg-choice" onClick={() => choose(g.style)}>{g.name}<small>{g.slot}</small></button>)}
      </div>
      <p className="small muted">{showName ? 'Match the style. Later you only get the hint.' : 'Only the hint now. Trust your eye.'}</p>
    </div>
  );
}

// ── WORD CLASH: the honest, short, slightly funny answer wins the room ──
const LINES: [string, string, string, string][] = [ // line, good, meh, bad
  ['“You copied everyone.”', 'I learned from everyone. Thanks, everyone.', 'No I didn’t.', 'Who even are you?'],
  ['“Is this an apology?”', 'Yes. A short, real one. I’m sorry.', 'It’s a statement.', 'Sorry you feel that way.'],
  ['“Say something funny!”', 'My landlord.', 'Um. Knock knock?', 'No.'],
  ['“My mum loves you.”', 'Tell her to sit down, she’s done enough.', 'Cool.', 'Everyone’s mum does.'],
  ['“You’re so fake.”', 'The lashes, yes. The rest is tired but real.', 'I’m real!', 'You’re fake.'],
  ['“How much did they pay you?”', 'Enough to say so on screen: it’s an ad.', 'I can’t discuss that.', 'More than you make.'],
  ['“Do you read these?”', 'Every one. Hi, Deborah.', 'Sometimes.', 'My team does.'],
  ['“Delete your account.”', 'And lose the photo of the goose? Never.', 'I won’t.', 'Delete yours!!'],
  ['“What went wrong?”', 'I posted before I thought. I’ve fixed it.', 'Nothing, really.', 'The internet did.'],
  ['“Any advice for beginners?”', 'Start badly. Keep the first one.', 'Be authentic.', 'Don’t bother.'],
  ['“You blocked my cousin.”', 'Tell me the handle. If I was wrong, I’ll fix it.', 'Probably a bot.', 'Good.'],
  ['“Are you okay?”', 'Getting there. Thank you for asking first.', 'I’m fine.', 'Next question.'],
  ['“Your old stuff was better.”', 'It had less of me in it and more of my ceiling.', 'Agree to disagree.', 'Then go watch it.'],
];

export function Clash({ level, twist, done }: GameProps) {
  const n = twist === 'long' ? 9 : 6;
  const qs = useMemo(() => shuffle(LINES).slice(0, n).map((q) => ({ q: q[0], options: shuffle([[q[1], 1], [q[2], 0.35], [q[3], 0]] as [string, number][]) })), []);
  const [i, setI] = useState(0);
  const [mood, setMood] = useState(50);
  const [msg, setMsg] = useState('');
  const score = useRef(0);
  const per = (twist === 'rush' ? 5 : 7.5) - level * 2.2;
  const left = useRef(per);
  const lock = useRef(false);
  const frame = useFrame();
  const answer = (v: number) => {
    if (lock.current) return;
    lock.current = true;
    score.current += v;
    setMood((m) => Math.max(0, Math.min(100, m + (v - 0.4) * 30)));
    setMsg(v > 0.8 ? 'The room softens' : v > 0.2 ? 'A shrug' : 'Ouch');
    window.setTimeout(() => { lock.current = false; left.current = per; setMsg(''); if (i + 1 >= n) done(score.current / n); else setI(i + 1); }, 650);
  };
  useLoop((dt) => { if (lock.current) return; left.current -= dt; if (left.current <= 0) answer(0); frame(); });
  const cur = qs[Math.min(i, n - 1)];
  useKeys((k) => { if ('123'.includes(k)) answer(cur.options[+k - 1][1]); });

  return (
    <div className="mg">
      <div className="row" style={{ justifyContent: 'space-between' }}><span className="small muted">The room</span><span className="small">{msg || (mood > 60 ? 'With you' : mood > 35 ? 'Listening' : 'Restless')}</span></div>
      <Bar f={mood / 100} tone={mood > 60 ? 'good' : mood > 35 ? 'warn' : 'bad'} />
      <h3 className="mg-q">{cur.q}</h3>
      <Bar f={left.current / per} tone="accent" height={6} />
      <div className="mg-col">{cur.options.map(([t, v]) => <button type="button" key={t} className="mg-choice" onClick={() => answer(v)}>{t}</button>)}</div>
      <p className="small muted">Pick the answer that is honest, short and a little funny. Keys 1–3.</p>
    </div>
  );
}

// ── FREEZE!: hold to move, let go when they look ──
export function Hide({ level, twist, done, ctx }: GameProps) {
  const pos = useRef(0);
  const holding = useRef(false);
  const eye = useRef({ open: false, t: 1.6, warn: false });
  const lives = useRef(3);
  const hurt = useRef(0);
  const over = useRef(false);
  const need = twist === 'long' ? 1.35 : 1;
  const frame = useFrame();
  const end = (v: number) => { if (over.current) return; over.current = true; window.setTimeout(() => done(v), 500); };
  useClock(40, () => end((pos.current / need) * 0.5));
  useLoop((dt) => {
    if (over.current) return;
    const e = eye.current;
    e.t -= dt;
    hurt.current = Math.max(0, hurt.current - dt);
    e.warn = !e.open && e.t < 0.42 - level * 0.16;
    if (e.t <= 0) {
      if (e.open) { e.open = false; e.t = 0.9 + Math.random() * (2 - level); }
      else if (level > 0.25 && Math.random() < 0.22) e.t = 0.5 + Math.random(); // a fake-out: no warning, no look
      else { e.open = true; e.t = 0.7 + Math.random() * 0.9; }
    }
    if (holding.current) {
      if (e.open && hurt.current <= 0) {
        lives.current--; hurt.current = 1; pos.current = Math.max(0, pos.current - 0.12); holding.current = false;
        if (lives.current <= 0) end((pos.current / need) * 0.45);
      } else if (!e.open) pos.current += dt * (twist === 'rush' ? 0.13 : 0.105);
    }
    if (pos.current >= need) end(0.5 + lives.current * 0.17);
    frame();
  });
  const down = () => { holding.current = true; };
  const up = () => { holding.current = false; };
  useKeys((k, e) => { if (k === ' ') { e.preventDefault(); down(); } }, (k) => { if (k === ' ') up(); });
  const e = eye.current;

  return (
    <div className="mg">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span>Chances {'♥'.repeat(Math.max(0, lives.current))}</span>
        <span className="small">{ctx.guard ? 'The guard' : 'The crowd'} is {e.open ? 'LOOKING' : e.warn ? 'turning…' : 'distracted'}</span>
      </div>
      <div className={`mg-view mg-track${e.open ? ' mg-track--look' : e.warn ? ' mg-track--warn' : ''}`}>
        <span className="mg-track__runner" style={{ left: `${4 + Math.min(1, pos.current / need) * 86}%` }}>{hurt.current > 0 ? '!' : 'You'}</span>
        <span className="mg-track__goal">Goal</span>
      </div>
      <button type="button" className="mg-go" onPointerDown={down} onPointerUp={up} onPointerLeave={up}>{e.open ? 'FREEZE' : 'Hold to move'}</button>
      <p className="small muted">Hold to walk (or Space). Let go before they look.</p>
    </div>
  );
}

// ── RE-CUT: watch the playhead, then cut exactly where the song was ──
export function Recut({ level, twist, done }: GameProps) {
  const N = 20 + (twist === 'long' ? 6 : 0);
  const song = useMemo(() => {
    const b = new Set<number>();
    const runs = 2 + (level > 0.25 ? 1 : 0);
    for (let j = 0; j < runs; j++) { const a = randInt(1, N - 5); const l = randInt(2, 4); for (let i = 0; i < l; i++) b.add(a + i); }
    return b;
  }, []);
  const heights = useMemo(() => Array.from({ length: N }, () => randInt(20, 80)), []);
  const [head, setHead] = useState(-1);
  const [cut, setCut] = useState<Set<number>>(new Set());
  const [plays, setPlays] = useState(2);
  const T = useRef(-1);
  const speed = (twist === 'rush' ? 9 : 6) + level * 4;
  useLoop((dt) => {
    if (T.current < 0) return;
    const before = Math.floor(T.current);
    T.current += dt * speed;
    const now = Math.floor(T.current);
    if (now !== before) { if (now >= N) { T.current = -1; setHead(-1); } else setHead(now); }
  });
  const play = () => { if (plays > 0 && T.current < 0) { setPlays(plays - 1); T.current = 0; setHead(0); } };
  const submit = () => {
    const hit = [...song].filter((b) => cut.has(b)).length;
    const wrong = [...cut].filter((b) => !song.has(b)).length;
    done(Math.max(0, hit / song.size - wrong * 0.12));
  };

  return (
    <div className="mg">
      <div className="mg-wave">
        {heights.map((h, i) => (
          <button type="button" key={i} aria-label={`segment ${i + 1}`} className={`${cut.has(i) ? 'mg-cut ' : ''}${head === i ? (song.has(i) ? 'mg-song' : 'mg-head') : ''}`} onClick={() => { const c = new Set(cut); if (c.has(i)) c.delete(i); else c.add(i); setCut(c); }}>
            <i style={{ height: `${h}%` }} />
          </button>
        ))}
      </div>
      <div className="row" style={{ gap: 'var(--space-2)' }}>
        <button type="button" className="mg-choice" onClick={play} disabled={!plays || head >= 0}>Play the clip ({plays} left)</button>
        <button type="button" className="mg-go" onClick={submit} disabled={!cut.size || head >= 0}>Submit the cut</button>
      </div>
      <p className="small muted">Play it and watch: segments flash where the song is. Then click exactly those to cut them.</p>
    </div>
  );
}

// ── FLAUNT DUEL: a different contest each week; beat the rival's score ──
export function Duel(props: GameProps) {
  const duel = props.ctx.duel ?? { target: 50, rival: 'your rival', format: 0 };
  const Game = [StyleMatch, Clash, Duet][duel.format % 3];
  return (
    <div className="mg">
      <div className="mg-vs"><strong>You</strong><span>beat {duel.target}</span><strong>{duel.rival}</strong></div>
      <Game {...props} />
    </div>
  );
}
