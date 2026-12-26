// ─────────────────────────────────────────────────────────────
// SPECIAL MINI-GAMES (Milestone 6): Style Match, Word Clash,
// Freeze!, Re-cut, and the weekly Flaunt Duel. Rules and scoring
// from the two-shot build; wireframe look; garments are ours.
// ─────────────────────────────────────────────────────────────

import { useMemo, useRef, useState } from 'react';
import { CLOTHING } from '../../data/clothing';
import { Duet } from './content';
import { Bar, clamp01, pick, randInt, shuffle, useClock, useFrame, useKeys, useLoop, type GameProps } from './kit';
import { pickLanguage, tx } from '../../text/language';
import { term } from '../../text/terms';

/** One-line briefs for each of our style tags (the keys are ids). */
const STYLE_HINTS: Record<string, string[]> = pickLanguage<Record<string, string[]>>({
  y2k: ['Dial-up internet, covered in glitter', 'You text on a flip phone'],
  artsy: ['Paint on the cuffs, on purpose', 'Gallery opening, free olives'],
  casual: ['You’re just returning a library book', 'A Tuesday with no plans'],
  cottagecore: ['Goats trust you', 'There’s bread in the oven'],
  formal: ['You’re accepting an award from a duke', 'The will is being read at noon'],
  grunge: ['The band broke up in your garage', 'You slept in it and it shows'],
  minimalist: ['Take one thing off. Now another.', 'You own one chair'],
  sporty: ['The train leaves in one minute', 'It has to survive a sprint'],
  vintage: ['You own a gramophone and use it', 'Straight from Grandma’s closet'],
  streetwear: ['Nine hours in line for a sneaker drop', 'More pockets than things to carry'],
  preppy: ['The debate team won again', 'Your weekend has a boat in it'],
  edgy: ['You look like you own a motorbike', 'Bouncers check with you first'],
}, {
  y2k: ['Internet warnet, penuh gliter', 'SMS-an pakai HP lipat'],
  artsy: ['Lengan kena cat, sengaja', 'Pembukaan galeri, camilan gratis'],
  casual: ['Cuma mau ke warung', 'Hari Selasa tanpa rencana'],
  cottagecore: ['Kambing pun percaya sama kamu', 'Ada roti di oven'],
  formal: ['Terima penghargaan dari menteri', 'Kondangan anak bos'],
  grunge: ['Band-mu bubar di garasi', 'Baju tidur yang dipakai keluar'],
  minimalist: ['Lepas satu. Lepas satu lagi.', 'Di rumahmu cuma ada satu kursi'],
  sporty: ['Keretanya berangkat satu menit lagi', 'Harus tahan dipakai lari'],
  vintage: ['Kamu punya gramofon dan dipakai', 'Langsung dari lemari Nenek'],
  streetwear: ['Antre sembilan jam demi sneakers', 'Kantongnya lebih banyak dari isinya'],
  preppy: ['Tim debat menang lagi', 'Akhir pekanmu ada kapalnya'],
  edgy: ['Kelihatan punya motor gede', 'Satpam pun segan'],
});

// ── STYLE MATCH: read the brief, dress the model ──
export function StyleMatch({ level, twist, done }: GameProps) {
  const R = twist === 'long' ? 4 : 3;
  const styles = useMemo(() => [...new Set(CLOTHING.map((c) => c.style.toLowerCase()))].filter((s) => CLOTHING.filter((c) => c.style.toLowerCase() === s).length >= 2), []);
  const rounds = useMemo(() => shuffle(styles).slice(0, R).map((style) => ({
    style,
    hint: pick(STYLE_HINTS[style] ?? [tx('Dress for the brief', 'Sesuaikan dengan brief')]),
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
      <span className="small muted">{tx(`Model ${round + 1} of ${R} · piece ${part + 1} of 3`, `Model ${round + 1} dari ${R} · baju ${part + 1} dari 3`)}</span>
      <h3 className="mg-q">“{cur.hint}”</h3>
      {showName && <span className="mg-tag">{term(cur.style)}</span>}
      <div className="mg-grid2">
        {cur.picks[part].map((g) => <button type="button" key={g.id} className="mg-choice" onClick={() => choose(g.style)}>{g.name}<small>{term(g.slot)}</small></button>)}
      </div>
      <p className="small muted">{showName ? tx('Match the style. Later you only get the hint.', 'Cocokkan gayanya. Nanti cuma dikasih petunjuk.') : tx('Only the hint now. Trust your eye.', 'Sekarang cuma petunjuk. Percaya matamu.')}</p>
    </div>
  );
}

// ── WORD CLASH: the honest, short, slightly funny answer wins the room ──
const LINES: [string, string, string, string][] = pickLanguage<[string, string, string, string][]>([ // line, good, meh, bad
  ['“You copied everyone.”', 'I learned from a lot of people. I should name them.', 'No I didn’t.', 'Who even are you?'],
  ['“Is this an apology?”', 'Yes. I got it wrong, and I’m sorry.', 'It’s a statement.', 'Sorry you feel that way.'],
  ['“Say something funny!”', 'I once fell off a yacht. For free.', 'Um. Knock knock?', 'No.'],
  ['“My mom loves you.”', 'Tell her hi. Does she want a video?', 'Cool.', 'Everyone’s mom does.'],
  ['“You’re so fake.”', 'The lashes, yes. The panic is real.', 'I’m real!', 'You’re fake.'],
  ['“How much did they pay you?”', 'Enough that I put “ad” on it. It’s an ad.', 'I can’t discuss that.', 'More than you make.'],
  ['“Do you read these?”', 'Every one. Hi, Deborah.', 'Sometimes.', 'My team does.'],
  ['“Delete your account.”', 'I thought about it. Then someone sent me a goose photo.', 'I won’t.', 'Delete yours!!'],
  ['“What went wrong?”', 'I posted before I checked. That’s on me.', 'Nothing, really.', 'The internet did.'],
  ['“Any advice for beginners?”', 'Your first one will be bad. Post it anyway.', 'Be authentic.', 'Don’t bother.'],
  ['“You blocked my cousin.”', 'What’s the handle? If I got it wrong, I’ll undo it.', 'Probably a bot.', 'Good.'],
  ['“Are you okay?”', 'Getting there. Thanks for asking.', 'I’m fine.', 'Next question.'],
  ['“Your old stuff was better.”', 'Some of it was. I miss that lamp too.', 'Agree to disagree.', 'Then go watch it.'],
], [
  ['“Lo nyontek semua orang.”', 'Aku belajar dari banyak orang. Harusnya aku sebut namanya.', 'Nggak kok.', 'Emang kamu siapa?'],
  ['“Ini permintaan maaf?”', 'Iya. Aku salah, dan aku minta maaf.', 'Ini klarifikasi.', 'Maaf kalau kamu merasa begitu.'],
  ['“Coba ngelucu!”', 'Aku pernah jatuh dari yacht. Gratis.', 'Eee… tok tok?', 'Nggak.'],
  ['“Mamaku suka banget sama kamu.”', 'Salam, ya. Beliau mau dikirimi video?', 'Oh, oke.', 'Semua mama juga gitu.'],
  ['“Palsu banget lo.”', 'Bulu matanya, iya. Paniknya asli.', 'Aku asli kok!', 'Kamu yang palsu.'],
  ['“Dibayar berapa?”', 'Cukup buat aku tulis “iklan”. Ini memang iklan.', 'Itu rahasia.', 'Lebih dari gajimu.'],
  ['“Komennya dibaca nggak sih?”', 'Semua. Halo, Bu Endang.', 'Kadang-kadang.', 'Tim aku yang baca.'],
  ['“Hapus akun aja.”', 'Sempat kepikiran. Terus ada yang kirim foto angsa.', 'Nggak mau.', 'Kamu aja yang hapus!!'],
  ['“Kenapa bisa kacau?”', 'Aku posting sebelum ngecek. Itu salahku.', 'Nggak ada apa-apa kok.', 'Salah netizen.'],
  ['“Tips buat pemula dong?”', 'Yang pertama pasti jelek. Posting aja.', 'Jadi diri sendiri.', 'Nggak usah coba.'],
  ['“Sepupuku kamu blokir.”', 'Akunnya apa? Kalau aku salah, aku buka lagi.', 'Paling bot.', 'Bagus.'],
  ['“Kamu nggak apa-apa?”', 'Pelan-pelan membaik. Makasih udah nanya.', 'Baik-baik aja.', 'Pertanyaan lain.'],
  ['“Bagusan konten lama.”', 'Sebagian memang iya. Aku juga kangen lampu itu.', 'Beda pendapat boleh.', 'Ya udah, tonton aja itu.'],
]);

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
    setMsg(v > 0.8 ? tx('They like that', 'Mereka suka') : v > 0.2 ? tx('A few shrugs', 'Biasa aja') : tx('Ouch', 'Aduh'));
    window.setTimeout(() => { lock.current = false; left.current = per; setMsg(''); if (i + 1 >= n) done(score.current / n); else setI(i + 1); }, 650);
  };
  useLoop((dt) => { if (lock.current) return; left.current -= dt; if (left.current <= 0) answer(0); frame(); });
  const cur = qs[Math.min(i, n - 1)];
  useKeys((k) => { if ('123'.includes(k)) answer(cur.options[+k - 1][1]); });

  return (
    <div className="mg">
      <div className="row" style={{ justifyContent: 'space-between' }}><span className="small muted">{tx('The room', 'Suasana')}</span><span className="small">{msg || (mood > 60 ? tx('On your side', 'Di pihakmu') : mood > 35 ? tx('Listening', 'Menyimak') : tx('Restless', 'Gelisah'))}</span></div>
      <Bar f={mood / 100} tone={mood > 60 ? 'good' : mood > 35 ? 'warn' : 'bad'} />
      <h3 className="mg-q">{cur.q}</h3>
      <Bar f={left.current / per} tone="accent" height={6} />
      <div className="mg-col">{cur.options.map(([t, v]) => <button type="button" key={t} className="mg-choice" onClick={() => answer(v)}>{t}</button>)}</div>
      <p className="small muted">{tx('Pick the honest answer. Short and a little funny helps. Keys 1–3.', 'Pilih jawaban yang jujur. Singkat dan agak lucu lebih baik. Tombol 1–3.')}</p>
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
        <span>{tx('Chances', 'Nyawa')} {'♥'.repeat(Math.max(0, lives.current))}</span>
        <span className="small">{ctx.guard ? tx('The guard is', 'Penjaga') : tx('The crowd is', 'Orang-orang')} {e.open ? tx('LOOKING', 'MELIHAT') : e.warn ? tx('turning…', 'menoleh…') : tx('distracted', 'lengah')}</span>
      </div>
      <div className={`mg-view mg-track${e.open ? ' mg-track--look' : e.warn ? ' mg-track--warn' : ''}`}>
        <span className="mg-track__runner" style={{ left: `${4 + Math.min(1, pos.current / need) * 86}%` }}>{hurt.current > 0 ? '!' : tx('You', 'Kamu')}</span>
        <span className="mg-track__goal">{tx('Goal', 'Tujuan')}</span>
      </div>
      <button type="button" className="mg-go" onPointerDown={down} onPointerUp={up} onPointerLeave={up}>{e.open ? tx('FREEZE', 'DIAM') : tx('Hold to move', 'Tahan untuk jalan')}</button>
      <p className="small muted">{tx('Hold to walk (or Space). Let go before they look.', 'Tahan untuk jalan (atau Spasi). Lepas sebelum mereka melihat.')}</p>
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
          <button type="button" key={i} aria-label={tx(`segment ${i + 1}`, `bagian ${i + 1}`)} className={`${cut.has(i) ? 'mg-cut ' : ''}${head === i ? (song.has(i) ? 'mg-song' : 'mg-head') : ''}`} onClick={() => { const c = new Set(cut); if (c.has(i)) c.delete(i); else c.add(i); setCut(c); }}>
            <i style={{ height: `${h}%` }} />
          </button>
        ))}
      </div>
      <div className="row" style={{ gap: 'var(--space-2)' }}>
        <button type="button" className="mg-choice" onClick={play} disabled={!plays || head >= 0}>{tx(`Play the clip (${plays} left)`, `Putar klip (sisa ${plays})`)}</button>
        <button type="button" className="mg-go" onClick={submit} disabled={!cut.size || head >= 0}>{tx('Submit the cut', 'Kirim potongan')}</button>
      </div>
      <p className="small muted">{tx('Play the clip. Parts with the song light up. Then click those parts to cut them.', 'Putar klipnya. Bagian yang ada lagunya akan menyala. Lalu klik bagian itu untuk memotongnya.')}</p>
    </div>
  );
}

// ── FLAUNT DUEL: a different contest each week; beat the rival's score ──
export function Duel(props: GameProps) {
  const duel = props.ctx.duel ?? { target: 50, rival: tx('your rival', 'rivalmu'), format: 0 };
  const Game = [StyleMatch, Clash, Duet][duel.format % 3];
  return (
    <div className="mg">
      <div className="mg-vs"><strong>{tx('You', 'Kamu')}</strong><span>{tx('beat', 'kalahkan')} {duel.target}</span><strong>{duel.rival}</strong></div>
      <Game {...props} />
    </div>
  );
}
