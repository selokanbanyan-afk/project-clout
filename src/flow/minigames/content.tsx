// ─────────────────────────────────────────────────────────────
// CONTENT MINI-GAMES (Milestone 6): Perfect Shot, Edit Bay, Going
// Live, Duet, The Brief, Slow Reveal, Comment Duty. Rules and
// scoring from the two-shot build; wireframe look.
// ─────────────────────────────────────────────────────────────

import { isTouch } from '../../utils/touch';
import { useEffect, useMemo, useRef, useState } from 'react';
import { QUIET_AT_HOME } from '../../data/minigames';
import { Bar, clamp01, pick, rand, randInt, shuffle, useClock, useFrame, useKeys, useLoop, type GameProps } from './kit';
import { pickLanguage, tx } from '../../text/language';

// ── PERFECT SHOT: one tap when the moving subject is inside the frame ──
export function Shot({ level, twist, ctx, done }: GameProps) {
  const rounds = twist === 'long' ? 3 : 1;
  const speed = (1.15 + level * 1.5) * (twist === 'rush' ? 1.35 : 1);
  const phase = useMemo(() => rand(0, 6), []);
  const AMP = 74; // how far the subject sways, in "frame units"
  const at = (t: number) => Math.sin(t * speed + phase) * AMP * (0.86 + 0.14 * Math.sin(t * speed * 0.37)) + (level > 0.3 ? Math.sin(t * 3.1) * 10 * level : 0);
  const s = useRef({ x: 0, hold: 0, bomb: -200, t: 0 });
  const scores = useRef<number[]>([]);
  const [msg, setMsg] = useState('');
  const frame = useFrame();
  // From a quarter difficulty, a photobomber crosses the shot now and then (never at home: QUIET_AT_HOME).
  const bombs = level > 0.25 && !(ctx.location === 'home' && QUIET_AT_HOME.includes('shot'));

  useLoop((dt) => {
    const z = s.current;
    if (z.hold > 0) {
      z.hold -= dt;
      if (z.hold <= 0) {
        if (scores.current.length >= rounds) { done(scores.current.reduce((a, b) => a + b, 0) / rounds); z.hold = 99; } else setMsg('');
      }
      return;
    }
    z.t += dt;
    z.x = at(z.t);
    if (bombs) { z.bomb += dt * (60 + level * 60); if (z.bomb > 300) z.bomb = rand(-420, -200); }
    frame();
  });

  const fire = () => {
    const z = s.current;
    if (z.hold > 0) return;
    const off = Math.abs(z.x);
    const width = 46 - level * 12;
    const bombed = bombs && Math.abs(z.bomb) < 34;
    const q = Math.max(0, (off < 5 ? 1 : Math.max(0, 1 - off / width)) - (bombed ? 0.3 : 0));
    scores.current.push(q);
    z.hold = 0.9;
    setMsg(bombed ? tx('Photobombed!', 'Ada yang nyelonong!') : q > 0.85 ? tx('Perfect', 'Sempurna') : q > 0.5 ? tx('Good frame', 'Bagus') : q > 0.2 ? tx('Half in the frame', 'Cuma setengah badan') : tx('You shot the wall', 'Yang kefoto temboknya'));
  };
  useKeys((k, e) => { if (k === ' ' || k === 'Enter') { e.preventDefault(); fire(); } });

  const pos = (x: number) => `${50 + (x / (AMP + 40)) * 50}%`;
  return (
    <div className="mg">
      <button type="button" className="mg-view mg-shot" onPointerDown={fire} aria-label={tx('Take the shot', 'Ambil foto')}>
        <span className="mg-shot__frame" />
        <span className="mg-shot__subject" style={{ left: pos(s.current.x) }} />
        {bombs && Math.abs(s.current.bomb) < 160 && <span className="mg-shot__bomb" style={{ left: pos(s.current.bomb) }} />}
        {msg && <span className="mg-flash">{msg}</span>}
      </button>
      <p className="small muted">{ctx.flavour ?? tx('Strike the pose', 'Tangkap posenya')}: {tx('tap or press Space when the subject is inside the frame.', 'ketuk atau tekan Spasi saat objeknya masuk bingkai.')}{rounds > 1 ? tx(` Shot ${Math.min(rounds, scores.current.length + 1)} of ${rounds}.`, ` Foto ${Math.min(rounds, scores.current.length + 1)} dari ${rounds}.`) : ''}</p>
    </div>
  );
}

// ── EDIT BAY: fill the timeline exactly, hook first, payoff last, no duds ──
type Clip = { id: number; len: number; kind: 'hook' | 'body' | 'payoff' | 'dud'; name: string };
const CLIP_LABEL = { hook: 'Hook', body: tx('Story', 'Cerita'), payoff: 'Payoff', dud: tx('Dud', 'Gagal') } as const;
const CLIP_NAMES = pickLanguage({
  hook: ['"Wait for it"', 'Fast zoom', 'Loud entrance'],
  body: ['Walk and talk', 'Close-up', 'Hands doing things', 'A cat walks by', 'Outfit spin'],
  payoff: ['The reveal', 'Big laugh', 'Slow turn'],
  dud: ['Lens cap on', '40 seconds of floor', 'Your thumb', 'Mom calls'],
}, {
  hook: ['"Tonton sampai habis"', 'Zoom kilat', 'Masuk heboh'],
  body: ['Jalan sambil ngobrol', 'Close-up', 'Tangan lagi sibuk', 'Kucing lewat', 'Muter pamer outfit'],
  payoff: ['Momen reveal', 'Ketawa ngakak', 'Menoleh pelan'],
  dud: ['Tutup lensa nempel', '40 detik lantai', 'Jempolmu', 'Mama nelepon'],
});

export function Edit({ level, twist, done }: GameProps) {
  const L = (twist === 'long' ? 20 : 14) + Math.round(level * 5);
  const reversed = twist === 'mirror';
  const clips = useMemo(() => {
    const n = 2 + randInt(1, 2) + (level > 0.3 ? 1 : 0);
    const h = randInt(2, 4);
    const p = randInt(2, 5);
    let rest = L - h - p;
    const mid: number[] = [];
    for (let i = 0; i < n && rest > 0; i++) { const x = i === n - 1 ? rest : Math.max(1, Math.min(rest - (n - 1 - i), randInt(2, 6))); mid.push(x); rest -= x; }
    let id = 0;
    const mk = (kind: Clip['kind'], len: number): Clip => ({ id: id++, kind, len, name: pick(CLIP_NAMES[kind]) });
    return shuffle([mk('hook', h), mk('payoff', p), ...mid.map((m) => mk('body', m)), mk('hook', h === 2 ? 4 : 2), mk('payoff', p === 5 ? 3 : p + 1), mk('body', randInt(1, 5)), mk('dud', randInt(1, 4)), ...(level > 0.2 ? [mk('dud', randInt(2, 5))] : [])]);
  }, []);
  const [timeline, setTimeline] = useState<Clip[]>([]);
  const sum = timeline.reduce((a, c) => a + c.len, 0);
  const finish = () => {
    clock.stop();
    const first = timeline[0]?.kind;
    const last = timeline[timeline.length - 1]?.kind;
    const want = reversed ? ['payoff', 'hook'] : ['hook', 'payoff'];
    const count = (k: Clip['kind']) => timeline.filter((c) => c.kind === k).length;
    done(Math.max(0,
      (1 - Math.min(1, Math.abs(L - sum) / 5)) * 0.5 + (first === want[0] ? 0.2 : 0) + (last === want[1] && timeline.length > 1 ? 0.2 : 0) + 0.1 * Math.min(1, clock.f * 2)
      - count('dud') * 0.2 - Math.max(0, count('hook') - 1) * 0.1 - Math.max(0, count('payoff') - 1) * 0.1));
  };
  const clock = useClock((twist === 'rush' ? 26 : 42) - level * 10, finish);
  const add = (c: Clip) => { if (sum + c.len <= L + 3) setTimeline([...timeline, c]); };

  return (
    <div className="mg">
      <Bar f={clock.f} tone="warn" />
      <div className="mg-timeline">
        {timeline.map((c, i) => (
          <button type="button" key={c.id} className={`mg-clip mg-clip--${c.kind}`} style={{ width: `${(c.len / (L + 3)) * 100}%` }} onClick={() => setTimeline(timeline.filter((_, j) => j !== i))} title={tx('Click to remove', 'Klik untuk melepas')}>{c.len}s</button>
        ))}
        <i className="mg-timeline__target" style={{ left: `${(L / (L + 3)) * 100}%` }} />
      </div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong className={sum === L ? 'mg-ok' : sum > L ? 'mg-no' : ''}>{tx(`${sum}s of ${L}s`, `${sum} dari ${L} detik`)}</strong>
        <span className="small muted">{reversed ? tx('Backwards today: start on a Payoff, end on a Hook', 'Hari ini dibalik: mulai dari Payoff, tutup dengan Hook') : tx('Start on a Hook, end on a Payoff, no Duds', 'Mulai dari Hook, tutup dengan Payoff, jangan ada Gagal')}</span>
      </div>
      <div className="mg-bin">
        {clips.filter((c) => !timeline.includes(c)).map((c) => (
          <button type="button" key={c.id} className="mg-bin__clip" onClick={() => add(c)}>
            <em className={`mg-tag mg-tag--${c.kind}`}>{CLIP_LABEL[c.kind]}</em> <span>{c.name}</span> <b>{c.len}s</b>
          </button>
        ))}
      </div>
      <button type="button" className="mg-go" disabled={!timeline.length} onClick={finish}>{tx('Export', 'Ekspor')}</button>
    </div>
  );
}

// ── GOING LIVE: keep four meters up, answer the chat's polls ──
// [what the chat wants, the answer it likes, the other one]
const POLLS: [string, string, string][] = pickLanguage<[string, string, string][]>([
  ['Chat wants a song', 'Sing off-key', 'Read your electric bill'], ['Chat wants a dance', 'Spin once', 'Fix your sock'], ['Someone wants to see a cat', 'Find a cat', 'Describe a cat'],
  ['Chat says you look cold', 'Put on a hat', 'Open a window'], ['Chat wants a story', 'Tell the yacht story', 'Show a receipt'], ['Chat says LOUDER', 'Shout hello', 'Whisper hello'],
  ['Chat says too loud', 'Whisper', 'Blow an airhorn'], ['Chat wants the truth', 'Admit a fear', 'Plug a soda'],
], [
  ['Chat minta lagu', 'Nyanyi fals', 'Baca tagihan listrik'], ['Chat minta joget', 'Muter sekali', 'Benerin kaus kaki'], ['Ada yang mau lihat kucing', 'Cari kucing', 'Jelaskan kucing'],
  ['Kata chat kamu kedinginan', 'Pakai topi', 'Buka jendela'], ['Chat minta cerita', 'Cerita soal yacht', 'Tunjukkan struk'], ['Chat bilang KERASIN', 'Teriak halo', 'Bisik halo'],
  ['Chat bilang berisik', 'Berbisik', 'Bunyikan terompet'], ['Chat minta jujur', 'Akui satu ketakutan', 'Promosi soda'],
]);
const METERS = pickLanguage(['Chat', 'Show', 'Sound', 'Energy'], ['Chat', 'Aksi', 'Suara', 'Energi']);
const CHATTER = pickLanguage(
  ['W', 'lol', 'sound?', 'hiiii', 'first', 'do the thing', 'is that a lamp', '❤', 'L', 'hello from bed', 'mods??', 'louder', 'so real'],
  ['gg', 'wkwk', 'suaranya mana', 'haiii', 'pertamax', 'ayo dong kak', 'itu lampu apa', '❤', 'cupu', 'nonton sambil rebahan', 'mod tolong', 'kerasin kak', 'relate'],
);

export function Live({ level, twist, done }: GameProps) {
  const meters = useRef([70, 70, 70, 70]);
  const cooldown = useRef([0, 0, 0, 0]);
  const hype = useRef(0);
  const low = useRef(0);
  const total = useRef(0);
  const [poll, setPoll] = useState<{ q: string; a: string[]; ok: number } | null>(null);
  const pollTimer = useRef(4);
  const chat = useRef<string[]>([]);
  const frame = useFrame();
  const finish = () => done(clamp01((1 - (low.current / Math.max(1, total.current)) * 1.6) * 0.75 + Math.min(0.25, hype.current * 0.085)));
  const clock = useClock(twist === 'long' ? 34 : 24, finish);

  useLoop((dt, t) => {
    const m = meters.current;
    total.current += dt;
    let bad = 0;
    for (let i = 0; i < 4; i++) {
      m[i] = Math.max(0, m[i] - dt * (9 + level * 8 + [0, 3, 1, 2][i] + (twist === 'rush' ? 4 : 0) + Math.sin(t * 0.7 + i * 2) * 4));
      cooldown.current[i] = Math.max(0, cooldown.current[i] - dt);
      if (m[i] < 25) bad += 0.25;
    }
    low.current += bad * dt;
    pollTimer.current -= dt;
    if (pollTimer.current <= 0) {
      if (!poll) { const p = pick(POLLS); const flip = Math.random() < 0.5; setPoll({ q: p[0], a: flip ? [p[1], p[2]] : [p[2], p[1]], ok: flip ? 0 : 1 }); pollTimer.current = 4.5 - level; }
      else { setPoll(null); pollTimer.current = 3; }
    }
    if (Math.random() < dt * 2.2) chat.current = [...chat.current.slice(-5), pick(CHATTER)];
    frame();
  });

  const tap = (i: number) => {
    const k = twist === 'mirror' ? 3 - i : i;
    if (cooldown.current[k] > 0) return;
    meters.current[k] = Math.min(100, meters.current[k] + 34);
    cooldown.current[k] = 0.9;
  };
  const answer = (i: number) => {
    if (!poll) return;
    if (i === poll.ok) { hype.current++; meters.current = meters.current.map((v) => Math.min(100, v + 10)); } else meters.current[0] -= 15;
    setPoll(null);
    pollTimer.current = 3;
  };
  useKeys((k) => { if ('1234'.includes(k)) tap(+k - 1); if (k === 'ArrowLeft') answer(0); if (k === 'ArrowRight') answer(1); });

  return (
    <div className="mg">
      <div className="row" style={{ justifyContent: 'space-between' }}><strong>● LIVE</strong><span className="small muted">{Math.ceil(clock.left)}s</span></div>
      <Bar f={clock.f} tone="bad" />
      <div className="mg-plates">
        {METERS.map((name, i) => {
          const v = meters.current[i];
          return (
            <button type="button" key={name} className={`mg-plate${v < 25 ? ' mg-plate--danger' : ''}`} onClick={() => tap(i)}>
              <strong>{name}</strong>
              <Bar f={v / 100} tone={v < 25 ? 'bad' : v < 50 ? 'warn' : 'good'} />
              <span className="small muted">{twist === 'mirror' ? tx(`fills ${METERS[3 - i]}`, `mengisi ${METERS[3 - i]}`) : tx(`key ${i + 1}`, `tombol ${i + 1}`)}</span>
            </button>
          );
        })}
      </div>
      <div className="mg-poll">
        {poll ? (
          <>
            <strong>{poll.q}</strong>
            <div className="row" style={{ gap: 'var(--space-2)' }}>{poll.a.map((a, i) => <button type="button" key={a} className="mg-choice" onClick={() => answer(i)}>{a}</button>)}</div>
          </>
        ) : <span className="small muted">{chat.current.slice(-4).join('  ·  ') || tx('Chat is arriving…', 'Chat mulai berdatangan…')}</span>}
      </div>
      <p className="small muted">{tx('Tap a meter before it empties (keys 1–4). Give the chat what it asks for (← →).', 'Ketuk meter sebelum habis (tombol 1–4). Turuti permintaan chat (← →).')}</p>
    </div>
  );
}

// ── DUET: four-lane rhythm ──
export function Duet({ level, twist, done, ctx }: GameProps) {
  const bpm = 96 + level * 44 + (twist === 'rush' ? 20 : 0);
  const beat = 60 / bpm;
  const count = twist === 'long' ? 44 : 28;
  const notes = useMemo(() => {
    const out: { t: number; lane: number; hit?: number }[] = [];
    let t = 2.2;
    let last = 1;
    for (let i = 0; i < count; i++) {
      let lane = randInt(0, 3);
      if (lane === last && Math.random() < 0.6) lane = (lane + randInt(1, 3)) % 4;
      last = lane;
      out.push({ t, lane });
      if (level > 0.25 && Math.random() < 0.18 + level * 0.2) out.push({ t: t + beat / 2, lane: (lane + 2) % 4 });
      t += beat * (Math.random() < 0.18 ? 2 : 1);
    }
    return out;
  }, []);
  const T = useRef(0);
  const finished = useRef(false);
  const flashes = useRef<{ lane: number; t: number; good: boolean }[]>([]);
  const [combo, setCombo] = useState(0);
  const frame = useFrame();
  const end = notes[notes.length - 1].t + 1.2;
  const fall = 110 + level * 60; // px per second

  const hit = (key: number) => {
    const lane = twist === 'mirror' ? 3 - key : key;
    const n = notes.filter((q) => q.lane === lane && q.hit === undefined && Math.abs(q.t - T.current) < 0.19).sort((a, b) => Math.abs(a.t - T.current) - Math.abs(b.t - T.current))[0];
    if (!n) { setCombo(0); flashes.current.push({ lane, t: T.current, good: false }); return; }
    n.hit = Math.abs(n.t - T.current) < 0.075 ? 1 : 0.65;
    flashes.current.push({ lane, t: T.current, good: true });
    setCombo((c) => c + 1);
  };
  useKeys((k, e) => {
    const i = ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'].indexOf(k);
    const j = ['d', 'f', 'j', 'k'].indexOf(k.toLowerCase());
    if (i >= 0 || j >= 0) { e.preventDefault(); hit(i >= 0 ? i : j); }
  });
  useLoop((dt) => {
    if (finished.current) return;
    T.current += dt;
    for (const q of notes) if (q.hit === undefined && T.current - q.t > 0.2) { q.hit = 0; setCombo(0); }
    flashes.current = flashes.current.filter((f) => T.current - f.t < 0.25);
    if (T.current > end) { finished.current = true; done(notes.reduce((a, q) => a + (q.hit ?? 0), 0) / notes.length); }
    frame();
  });

  const HIT_Y = 200;
  return (
    <div className="mg">
      <div className="mg-view mg-lanes" style={{ height: 230 }}>
        {[0, 1, 2, 3].map((lane) => (
          <div key={lane} className="mg-lane">
            <span className={`mg-lane__target${flashes.current.some((f) => f.lane === lane) ? (flashes.current.some((f) => f.lane === lane && f.good) ? ' mg-good' : ' mg-bad') : ''}`} style={{ top: HIT_Y - 10 }} />
            {notes.filter((q) => q.lane === lane && q.hit === undefined).map((q, i) => {
              const y = HIT_Y - (q.t - T.current) * fall;
              return y > -20 && y < 240 ? <span key={i} className="mg-note" style={{ top: y - 8 }} /> : null;
            })}
          </div>
        ))}
      </div>
      <div className="mg-lane-keys">{['←', '↓', '↑', '→'].map((a, i) => <button type="button" key={a} onPointerDown={() => hit(i)}>{a}</button>)}</div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong>{combo > 2 ? tx(`${combo} in a row`, `${combo} beruntun`) : tx('Find the beat', 'Ikuti ketukannya')}</strong>
        <span className="small muted">{isTouch() ? tx('Tap the lanes.', 'Ketuk jalurnya.') : tx('Arrow keys, D F J K, or tap.', 'Tombol panah, D F J K, atau ketuk.')}{twist === 'mirror' ? tx(' The lanes are flipped today!', ' Hari ini jalurnya dibalik!') : ''}{ctx.partner ? tx(` ${ctx.partner} counts you in.`, ` ${ctx.partner} yang kasih aba-aba.`) : ''}</span>
      </div>
    </div>
  );
}

// ── THE BRIEF: memorise, then deliver ──
const BRIEF_ROWS: [string, string[]][] = pickLanguage<[string, string[]][]>([
  ['Backdrop', ['Sunrise yellow', 'Deep plum', 'Mint', 'Hot pink', 'Cream']], ['Say the word', ['"crisp"', '"journey"', '"honest"', '"bold"', '"family"']],
  ['Face', ['Delighted', 'Mysterious', 'Trustworthy', 'Surprised', 'Sleepy']], ['Hold it', ['In your left hand', 'With both hands', 'On your head', 'Like a baby', 'At arm’s length']],
  ['Never mention', ['The recall', 'The wasps', 'The price', 'The old logo', 'Dave']], ['End with', ['A wink', 'A bow', 'Silence', 'The jingle', 'A long look']],
  ['Music', ['Ukulele', 'Dramatic choir', 'Lo-fi', 'None at all', 'Whale song']],
], [
  ['Warna latar', ['Kuning fajar', 'Ungu tua', 'Hijau mint', 'Pink menyala', 'Krem']], ['Kata wajib', ['"segar"', '"perjalanan"', '"jujur"', '"berani"', '"keluarga"']],
  ['Ekspresi', ['Gembira', 'Misterius', 'Bisa dipercaya', 'Kaget', 'Ngantuk']], ['Cara pegang', ['Di tangan kiri', 'Dengan dua tangan', 'Di atas kepala', 'Kayak bayi', 'Dijauhkan dari badan']],
  ['Jangan disebut', ['Penarikan produk', 'Soal tawon', 'Harganya', 'Logo lama', 'Pak Dedi']], ['Penutup', ['Kedipan mata', 'Membungkuk', 'Hening', 'Jingle-nya', 'Tatapan panjang']],
  ['Musik', ['Ukulele', 'Paduan suara dramatis', 'Lo-fi', 'Tanpa musik', 'Suara paus']],
]);

export function Brief({ level, twist, done, ctx }: GameProps) {
  const n = Math.min(7, 4 + Math.floor(level * 3) + (twist === 'long' ? 1 : 0));
  const rows = useMemo(() => shuffle(BRIEF_ROWS).slice(0, n).map(([k, o]) => ({ k, opts: shuffle(o).slice(0, 4), a: randInt(0, 3) })), []);
  const order = useMemo(() => (twist === 'mirror' ? rows.map((_, i) => rows.length - 1 - i) : rows.map((_, i) => i)), []);
  const [phase, setPhase] = useState<'study' | 'answer'>('study');
  const [picks, setPicks] = useState<number[]>([]);
  const left = useRef((twist === 'rush' ? 4 : 6.5) - level * 1.5 + n * 0.35);
  const total = useRef(left.current);
  const frame = useFrame();
  useLoop((dt) => { if (phase === 'study') { left.current -= dt; if (left.current <= 0) setPhase('answer'); frame(); } });
  const at = picks.length;
  const cur = at < n ? rows[order[at]] : null;
  const choose = (i: number) => {
    const p = [...picks, i];
    setPicks(p);
    if (p.length === n) window.setTimeout(() => done(p.filter((x, j) => x === rows[order[j]].a).length / n), 500);
  };

  return (
    <div className="mg">
      <strong>{tx(`${ctx.brand ?? 'The brand'} sent a brief`, `${ctx.brand ?? 'Brand-nya'} kirim brief`)}</strong>
      {phase === 'study' ? (
        <>
          <Bar f={left.current / total.current} tone="warn" />
          <dl className="mg-brief">{rows.map((r) => <div key={r.k}><dt>{r.k}</dt><dd>{r.opts[r.a]}</dd></div>)}</dl>
          <button type="button" className="mg-go" onClick={() => setPhase('answer')}>{tx('Got it', 'Sudah hafal')}</button>
        </>
      ) : cur ? (
        <>
          <div className="mg-dots">{rows.map((_, i) => <i key={i} className={i < at ? (picks[i] === rows[order[i]].a ? 'mg-good' : 'mg-bad') : ''} />)}</div>
          <h3 className="mg-q">{cur.k}?</h3>
          <div className="mg-grid2">{cur.opts.map((o, i) => <button type="button" key={o} className="mg-choice" onClick={() => choose(i)}>{o}</button>)}</div>
        </>
      ) : <h3 className="mg-q">{tx('And… cut!', 'Dan… cut!')}</h3>}
      <p className="small muted">{tx('Memorize the brief, then answer from memory.', 'Hafalkan brief-nya, lalu jawab dari ingatan.')}{twist === 'mirror' ? tx(' Today they ask in reverse order.', ' Hari ini ditanyanya dari bawah.') : ''}</p>
    </div>
  );
}

// ── SLOW REVEAL: hold to build suspense, let go in the gold zone ──
export function Unbox({ level, twist, done }: GameProps) {
  const rounds = twist === 'long' ? 5 : 3;
  const [v, setV] = useState(0);
  const holding = useRef(false);
  const z = useRef(0);
  const scores = useRef<number[]>([]);
  const zone = useRef({ a: 0.62, w: 0.16 });
  const lock = useRef(0);
  const [msg, setMsg] = useState(tx('Hold to lift the lid', 'Tahan untuk mengangkat tutup'));
  const newZone = () => { zone.current = { a: rand(0.5, 0.84), w: 0.17 - level * 0.08 }; };
  useEffect(newZone, []);
  const release = () => {
    if (!holding.current && z.current < 0.02) return;
    holding.current = false;
    if (lock.current > 0) return;
    const { a, w } = zone.current;
    const d = Math.abs(z.current - a);
    const q = z.current >= 1 ? 0 : d < w / 2 ? 1 : Math.max(0, 1 - (d - w / 2) * 4);
    scores.current.push(q);
    setMsg(z.current >= 1 ? tx('Too far! The lid flew off', 'Kebablasan! Tutupnya terbang') : q > 0.8 ? tx('Everyone gasped', 'Semua menahan napas') : q > 0.3 ? tx('A polite "ooh"', 'Cuma dapat "oh" sopan') : tx('Not in the zone', 'Belum kena zonanya'));
    lock.current = 0.8;
  };
  useLoop((dt, t) => {
    if (lock.current > 0) {
      lock.current -= dt;
      if (lock.current <= 0) { z.current = 0; newZone(); setMsg(tx('Hold to lift the lid', 'Tahan untuk mengangkat tutup')); if (scores.current.length >= rounds) done(scores.current.reduce((a, b) => a + b, 0) / rounds); }
      return;
    }
    if (holding.current) {
      z.current += dt * (0.42 + level * 0.4 + z.current * 0.5 + (twist === 'rush' ? 0.25 : 0)) * (1 + Math.sin(t * 7) * 0.3 * level);
      if (z.current >= 1) release();
    }
    setV(z.current);
  });
  useKeys((k, e) => { if (k === ' ') { e.preventDefault(); if (lock.current <= 0) holding.current = true; } }, (k) => { if (k === ' ') release(); });
  const { a, w } = zone.current;

  return (
    <div className="mg" style={{ textAlign: 'center' }}>
      <button type="button" className="mg-view mg-box" onPointerDown={() => { if (lock.current <= 0) holding.current = true; }} onPointerUp={release} onPointerLeave={() => holding.current && release()}>
        <span className="mg-box__lid" style={{ transform: `translateY(${-v * 30}px)` }} />
        <span className="mg-box__body" />
      </button>
      <div className="mg-gauge"><b style={{ width: `${v * 100}%` }} /><i style={{ left: `${(a - w / 2) * 100}%`, width: `${w * 100}%` }} /></div>
      <strong>{msg}</strong>
      <p className="small muted">{tx('Hold the box (or Space), then let go in the marked zone.', 'Tahan kotaknya (atau Spasi), lalu lepas di zona yang ditandai.')} {tx(`Reveal ${Math.min(rounds, scores.current.length + 1)} of ${rounds}.`, `Kotak ${Math.min(rounds, scores.current.length + 1)} dari ${rounds}.`)}</p>
    </div>
  );
}

// ── COMMENT DUTY: block bots, reply to haters, like fans, against a timer ──
export function Moderate({ level, ctx, done }: GameProps) {
  const list = ctx.comments ?? [];
  const [i, setI] = useState(0);
  const [flash, setFlash] = useState<'' | 'good' | 'bad'>('');
  const right = useRef(0);
  const hideLabels = level > 0.28;
  const per = Math.max(2.6, 5.5 - level * 3);
  const left = useRef(per);
  const lock = useRef(false);
  const frame = useFrame();
  const c = list[i];
  const go = (kind: 'bot' | 'hater' | 'fan' | null) => {
    if (lock.current || !c) return;
    lock.current = true;
    const ok = kind === c.kind;
    if (ok) right.current++;
    setFlash(ok ? 'good' : 'bad');
    window.setTimeout(() => {
      lock.current = false;
      left.current = per;
      setFlash('');
      if (i + 1 >= list.length) done(right.current / list.length);
      else setI(i + 1);
    }, 330);
  };
  useLoop((dt) => { if (lock.current) return; left.current -= dt; if (left.current <= 0) go(null); frame(); });
  useKeys((k) => { if (k === '1' || k === 'ArrowLeft') go('bot'); if (k === '2' || k === 'ArrowDown') go('hater'); if (k === '3' || k === 'ArrowRight') go('fan'); });
  useEffect(() => { if (!list.length) done(1); }, []);
  if (!c) return null;
  const show = !hideLabels || flash;

  return (
    <div className="mg">
      <Bar f={left.current / per} tone="warn" />
      <div className={`mg-comment${flash ? ` mg-${flash}` : ''}`}>
        <span className={`mg-tag${show ? ` mg-tag--${c.kind}` : ''}`}>{show ? c.kind : tx('who is this?', 'ini siapa?')}</span>
        <strong>{c.author}</strong>
        <p>{c.text}</p>
      </div>
      <div className="mg-grid3">
        <button type="button" className="mg-choice" onClick={() => go('bot')}>{tx('Block', 'Blokir')}<small>{tx('bots', 'bot')}</small></button>
        <button type="button" className="mg-choice" onClick={() => go('hater')}>{tx('Reply', 'Balas')}<small>haters</small></button>
        <button type="button" className="mg-choice" onClick={() => go('fan')}>Like<small>fans</small></button>
      </div>
      <p className="small muted">{tx(`${i + 1} of ${list.length}.`, `${i + 1} dari ${list.length}.`)} {hideLabels ? tx('No labels now. Read closely.', 'Sekarang tanpa label. Baca baik-baik.') : tx('The labels go away as you improve.', 'Labelnya hilang kalau kamu makin jago.')} {tx('Keys 1 2 3.', 'Tombol 1 2 3.')}</p>
    </div>
  );
}
