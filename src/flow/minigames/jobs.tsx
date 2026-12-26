// ─────────────────────────────────────────────────────────────
// JOB MINI-GAMES (Milestone 6): Exact Change, Table Service,
// Quality Check, Pack the Crate, Street Route, Returns Rail,
// Lighting Cue, Push Your Luck. Rules and scoring from the two-shot
// build; wireframe look.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from 'react';
import { Bar, clamp01, pick, rand, randInt, shuffle, useClock, useFrame, useKeys, useLoop, type GameProps } from './kit';
import { pickLanguage, tx } from '../../text/language';

const cents = (n: number) => `$${(n / 100).toFixed(2)}`;

// ── EXACT CHANGE ──
export function Change({ level, twist, done }: GameProps) {
  const N = twist === 'long' ? 7 : 5;
  const coins = [1000, 500, 100, 25, 10, 5].slice(level > 0.2 ? 0 : 1);
  const customers = useMemo(() => Array.from({ length: N }, () => {
    const price = randInt(8, level > 0.25 ? 180 : 90) * 5;
    return { price, given: [500, 1000, 2000].find((x) => x > price)!, who: pick(['@uncle.reply', '@turbo.gran', '@pigeon.dad', '@lil.puddle', '@wet.sock']), item: pick(pickLanguage(['one banana', 'a very small cactus', 'batteries (wrong size)', 'four spoons', 'a birthday card, late', 'a single egg'], ['sebuah pisang', 'kaktus super kecil', 'baterai (salah ukuran)', 'empat sendok', 'kartu ultah, udah telat', 'sebutir telur'])) };
  }), []);
  const [i, setI] = useState(0);
  const [hand, setHand] = useState(0);
  const [msg, setMsg] = useState('');
  const right = useRef(0);
  const finish = () => done(right.current / N);
  const clock = useClock((twist === 'rush' ? 34 : 52) * (N / 5) - level * 12, finish);
  const cur = customers[Math.min(i, N - 1)];
  const need = cur.given - cur.price;
  const give = () => {
    if (msg) return;
    if (hand === need) right.current += 1;
    else if (Math.abs(hand - need) <= 10) right.current += 0.4;
    setMsg(hand === need ? tx('Exact!', 'Pas!') : hand < need ? tx(`Short by ${cents(need - hand)}`, `Kurang ${cents(need - hand)}`) : tx(`${cents(hand - need)} too much`, `Lebih ${cents(hand - need)}`));
    window.setTimeout(() => { setMsg(''); setHand(0); if (i + 1 >= N) { clock.stop(); finish(); } else setI(i + 1); }, 700);
  };

  return (
    <div className="mg">
      <Bar f={clock.f} tone="warn" />
      <div className="mg-till">
        <div><span className="small muted">{cur.who} {tx('is buying', 'beli')}</span><strong>{cur.item}</strong></div>
        <div><span className="small muted">{tx('Price', 'Harga')}</span><strong>{cents(cur.price)}</strong></div>
        <div><span className="small muted">{twist === 'mirror' ? tx('Change they want', 'Minta kembalian') : tx('They gave', 'Uangnya')}</span><strong>{cents(twist === 'mirror' ? need : cur.given)}</strong></div>
      </div>
      <div className="mg-sum"><span>{msg || tx('In your hand', 'Di tanganmu')}</span><strong>{cents(hand)}</strong></div>
      <div className="mg-coins">{coins.map((c) => <button type="button" key={c} className="mg-choice" onClick={() => setHand(hand + c)}>{c >= 100 ? `$${c / 100}` : `${c}¢`}</button>)}</div>
      <div className="row" style={{ gap: 'var(--space-2)' }}>
        <button type="button" className="mg-choice" onClick={() => setHand(0)}>{tx('Start over', 'Ulang')}</button>
        <button type="button" className="mg-go" onClick={give}>{tx('Hand it over', 'Serahkan')}</button>
      </div>
      <p className="small muted">{tx(`Customer ${Math.min(N, i + 1)} of ${N}. Give exact change.`, `Pelanggan ${Math.min(N, i + 1)} dari ${N}. Kembaliannya harus pas.`)}</p>
    </div>
  );
}

// ── TABLE SERVICE ──
const DISHES = pickLanguage(['Latte', 'Matcha', 'Croissant', 'Cake'], ['Latte', 'Matcha', 'Croissant', 'Kue']);
export function Cafe({ level, twist, done }: GameProps) {
  type Table = { order: number; t: number; max: number; age: number } | null;
  const tables = useRef<Table[]>([null, null, null, null]);
  const [hand, setHand] = useState<number | null>(null);
  const served = useRef(0);
  const lost = useRef(0);
  const nextAt = useRef(0.3);
  const frame = useFrame();
  const hide = level > 0.22;
  const finish = () => done(clamp01((served.current - lost.current * 0.6) / Math.max(5, (served.current + lost.current) * 0.92)));
  const clock = useClock(twist === 'long' ? 40 : 28, finish);
  useLoop((dt) => {
    nextAt.current -= dt;
    if (nextAt.current <= 0) {
      const free = tables.current.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0);
      if (free.length) { const m = 8.5 - level * 3.5 - (twist === 'rush' ? 1.5 : 0); tables.current[pick(free)] = { order: randInt(0, 3), t: m, max: m, age: 0 }; }
      nextAt.current = rand(1.5, 2.5) - level * 0.6;
    }
    tables.current.forEach((x, i) => { if (x) { x.t -= dt; x.age += dt; if (x.t <= 0) { tables.current[i] = null; lost.current++; } } });
    frame();
  });
  const serve = (i: number) => {
    const x = tables.current[i];
    if (hand === null || !x) return;
    if (x.order === hand) { served.current++; tables.current[i] = null; } else x.t -= 2.5;
    setHand(null);
  };
  useKeys((k) => { if ('qwer'.includes(k)) setHand('qwer'.indexOf(k)); if ('1234'.includes(k)) serve(+k - 1); });

  return (
    <div className="mg">
      <Bar f={clock.f} tone="warn" />
      <div className="mg-tables">
        {tables.current.map((x, i) => (
          <button type="button" key={i} className="mg-table" onClick={() => serve(i)}>
            <span className="small muted">{tx('Table', 'Meja')} {i + 1}</span>
            {x ? <><strong>{!hide || x.age < 1.6 ? DISHES[x.order] : '?'}</strong><Bar f={x.t / x.max} tone={x.t / x.max < 0.35 ? 'bad' : 'good'} height={6} /></> : <span className="small muted">{tx('empty', 'kosong')}</span>}
          </button>
        ))}
      </div>
      <div className="mg-grid4">{DISHES.map((d, k) => <button type="button" key={d} className={`mg-choice${hand === k ? ' mg-on' : ''}`} onClick={() => setHand(k)}>{d}</button>)}</div>
      <p className="small muted">{tx(`Served ${served.current}, lost ${lost.current}. Pick a dish, then its table.`, `Tersaji ${served.current}, pergi ${lost.current}. Pilih makanan, lalu mejanya.`)}{hide ? tx(' Orders disappear after a moment, so remember them.', ' Pesanannya cepat hilang, jadi ingat-ingat.') : ''} {tx('Keys Q W E R, then 1–4.', 'Tombol Q W E R, lalu 1–4.')}</p>
    </div>
  );
}

// ── QUALITY CHECK: grab the faulty items as the belts roll ──
const DEFECTS = pickLanguage(['', 'green', 'backwards', 'no eyes', 'blue beak', 'party hat'], ['', 'hijau', 'terbalik', 'tanpa mata', 'paruh biru', 'topi pesta']);
export function Belt({ level, twist, done }: GameProps) {
  const items = useRef<{ id: number; x: number; defect: number; row: number; hit?: number }[]>([]);
  const nextAt = useRef(0);
  const score = useRef({ good: 0, missed: 0, wrong: 0 });
  const uid = useRef(0);
  const dir = twist === 'mirror' ? -1 : 1;
  const speed = 46 + level * 60 + (twist === 'rush' ? 26 : 0); // units per second on a 240-wide belt
  const frame = useFrame();
  const finish = () => { const z = score.current; done(clamp01((z.good - z.wrong * 0.8) / Math.max(3, z.good + z.missed))); };
  const clock = useClock(twist === 'long' ? 38 : 26, finish);
  useLoop((dt) => {
    nextAt.current -= dt;
    if (nextAt.current <= 0) {
      items.current.push({ id: uid.current++, x: dir > 0 ? -20 : 260, defect: Math.random() < 0.36 ? randInt(1, level > 0.2 ? 5 : 3) : 0, row: randInt(0, 1) });
      nextAt.current = rand(0.45, 0.85) / (1 + level * 0.5);
    }
    for (const it of items.current) { it.x += dir * speed * dt; if (it.hit) it.hit += dt; }
    items.current = items.current.filter((it) => {
      const off = dir > 0 ? it.x > 258 : it.x < -18;
      if (off && !it.hit && it.defect) score.current.missed++;
      return !off && !(it.hit && it.hit > 0.4);
    });
    frame();
  });
  const grab = (id: number) => {
    const it = items.current.find((x) => x.id === id);
    if (!it || it.hit) return;
    it.hit = 0.01;
    if (it.defect) score.current.good++; else score.current.wrong++;
  };

  return (
    <div className="mg">
      <Bar f={clock.f} tone="good" />
      <div className="mg-view mg-belts">
        {[0, 1].map((row) => (
          <div key={row} className="mg-belt">
            {items.current.filter((it) => it.row === row).map((it) => (
              <button type="button" key={it.id} className={`mg-item${it.hit ? (it.defect ? ' mg-good' : ' mg-bad') : ''}`} style={{ left: `${(it.x / 240) * 100}%` }} onPointerDown={() => grab(it.id)}>
                {DEFECTS[it.defect] || 'ok'}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <span>{tx('Caught', 'Ketangkap')} <strong className="mg-ok">{score.current.good}</strong></span>
        <span>{tx('Good ones grabbed', 'Salah ambil')} <strong className="mg-no">{score.current.wrong}</strong></span>
        <span>{tx('Slipped by', 'Lolos')} <strong>{score.current.missed}</strong></span>
      </div>
      <p className="small muted">{tx('Tap the faulty ones', 'Ketuk yang cacat')}: {DEFECTS.slice(1, level > 0.2 ? 6 : 4).join(', ')}. {tx('Leave the “ok” ones.', 'Yang “ok” biarkan.')}</p>
    </div>
  );
}

// ── PACK THE CRATE: fit every parcel with no gaps ──
type Cell = [number, number];
type Piece = { id: number; cells: Cell[] };
const rotate = (c: Cell[]): Cell[] => {
  const r = c.map(([x, y]) => [-y, x] as Cell);
  const mx = Math.min(...r.map((a) => a[0]));
  const my = Math.min(...r.map((a) => a[1]));
  return r.map(([x, y]) => [x - mx, y - my] as Cell);
};

export function Pack({ level, twist, done }: GameProps) {
  const W = 5;
  const H = 4 + (level > 0.25 ? 1 : 0) + (twist === 'long' ? 1 : 0);
  // Cut the crate into random pieces of 3–5 cells, then scramble their rotation: it always has a perfect fit.
  const initial = useMemo(() => {
    const grid: number[][] = Array.from({ length: H }, () => Array(W).fill(-1));
    const out: Piece[] = [];
    let id = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (grid[y][x] >= 0) continue;
      const cells: Cell[] = [[x, y]];
      grid[y][x] = id;
      const want = randInt(3, 5);
      while (cells.length < want) {
        const options = cells.flatMap(([a, b]) => [[a + 1, b], [a, b + 1], [a - 1, b], [a, b - 1]] as Cell[]).filter(([a, b]) => a >= 0 && b >= 0 && a < W && b < H && grid[b][a] < 0);
        if (!options.length) break;
        const [a, b] = pick(options);
        grid[b][a] = id;
        cells.push([a, b]);
      }
      const mx = Math.min(...cells.map((c) => c[0]));
      const my = Math.min(...cells.map((c) => c[1]));
      let c = cells.map(([a, b]) => [a - mx, b - my] as Cell);
      for (let k = randInt(0, 3); k > 0; k--) c = rotate(c);
      out.push({ id: id++, cells: c });
    }
    return out;
  }, []);
  const [pieces, setPieces] = useState(initial);
  const [placed, setPlaced] = useState<{ id: number; x: number; y: number; cells: Cell[] }[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const filled = placed.reduce((a, p) => a + p.cells.length, 0) / (W * H);
  const finish = (q = filled) => { clock.stop(); done(q >= 0.999 ? 0.88 + 0.12 * clock.f : q * 0.9 - 0.05); };
  const clock = useClock((twist === 'rush' ? 50 : 80) - level * 15, () => finish());
  const at = (x: number, y: number) => placed.find((p) => p.cells.some(([a, b]) => p.x + a === x && p.y + b === y));
  const cur = pieces.find((p) => p.id === selected);
  const fits = (c: Cell[], x: number, y: number) => c.every(([a, b]) => x + a < W && y + b < H && !at(x + a, y + b));
  const turn = () => { if (selected !== null) setPieces(pieces.map((p) => (p.id === selected ? { ...p, cells: rotate(p.cells) } : p))); };
  useKeys((k) => { if (k.toLowerCase() === 'r') turn(); });
  const click = (x: number, y: number) => {
    const here = at(x, y);
    if (here) { setPlaced(placed.filter((p) => p !== here)); setSelected(here.id); return; }
    if (!cur) return;
    const spot = cur.cells.map(([a, b]) => [x - a, y - b]).find(([X, Y]) => X >= 0 && Y >= 0 && fits(cur.cells, X, Y));
    if (!spot) return;
    const next = [...placed, { id: cur.id, x: spot[0], y: spot[1], cells: cur.cells }];
    setPlaced(next);
    setSelected(null);
    if (next.reduce((a, p) => a + p.cells.length, 0) === W * H) window.setTimeout(() => finish(1), 350);
  };

  return (
    <div className="mg">
      <Bar f={clock.f} tone="warn" />
      <div className="mg-pack">
        <div className="mg-crate" style={{ gridTemplateColumns: `repeat(${W}, 1fr)` }}>
          {Array.from({ length: W * H }, (_, i) => {
            const x = i % W;
            const y = Math.floor(i / W);
            const p = at(x, y);
            return <button type="button" key={i} aria-label={tx(`cell ${x + 1},${y + 1}`, `kotak ${x + 1},${y + 1}`)} className={p ? `mg-cell mg-cell--p${p.id % 6}` : 'mg-cell'} onClick={() => click(x, y)}>{p ? p.id + 1 : ''}</button>;
          })}
        </div>
        <div className="mg-pieces">
          {pieces.filter((p) => !placed.some((q) => q.id === p.id)).map((p) => {
            const w = Math.max(...p.cells.map((a) => a[0])) + 1;
            const h = Math.max(...p.cells.map((a) => a[1])) + 1;
            return (
              <button type="button" key={p.id} className={`mg-piece${selected === p.id ? ' mg-on' : ''}`} style={{ width: w * 16 + 10, height: h * 16 + 10 }} onClick={() => setSelected(p.id)}>
                {p.cells.map(([a, b], i) => <i key={i} className={`mg-cell--p${p.id % 6}`} style={{ left: 5 + a * 16, top: 5 + b * 16 }} />)}
              </button>
            );
          })}
        </div>
      </div>
      <div className="row" style={{ gap: 'var(--space-2)' }}>
        <button type="button" className="mg-choice" onClick={turn} disabled={selected === null}>{tx('Rotate (R)', 'Putar (R)')}</button>
        <button type="button" className="mg-go" onClick={() => finish()}>{tx('Seal the crate', 'Tutup peti')} · {Math.round(filled * 100)}%</button>
      </div>
      <p className="small muted">{tx('Pick a parcel, turn it, then click the crate. Click a packed parcel to take it out.', 'Pilih paket, putar, lalu klik petinya. Klik paket di dalam peti untuk mengeluarkannya.')}</p>
    </div>
  );
}

// ── STREET ROUTE: reach every door in limited steps; the guard moves when you do ──
function distances(from: number, walls: Set<number>, W: number, H: number): number[] {
  const d = Array(W * H).fill(99);
  d[from] = 0;
  const queue = [from];
  while (queue.length) {
    const i = queue.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = (i % W) + dx;
      const y = Math.floor(i / W) + dy;
      const j = y * W + x;
      if (x < 0 || y < 0 || x >= W || y >= H || walls.has(j) || d[j] < 99) continue;
      d[j] = d[i] + 1;
      queue.push(j);
    }
  }
  return d;
}

export function Route({ level, twist, done }: GameProps) {
  const W = 7;
  const H = 5;
  const START = 28;
  const map = useMemo(() => {
    const loop = [10, 11, 12, 19, 26, 25, 24, 17]; // the guard's patrol
    for (let tries = 0; ; tries++) {
      const walls = new Set<number>();
      for (let i = 0; i < 7 + level * 4; i++) walls.add(randInt(1, W * H - 1));
      loop.forEach((g) => walls.delete(g));
      walls.delete(START);
      const free = [...Array(W * H).keys()].filter((i) => !walls.has(i));
      const d = distances(START, walls, W, H);
      const doors = shuffle(free.filter((i) => i !== START && d[i] < 99 && !loop.includes(i))).slice(0, twist === 'long' ? 6 : 4 + (level > 0.3 ? 1 : 0));
      if (doors.length >= 4 || tries > 50) {
        let cost = 0;
        let pos = START;
        const left = [...doors];
        while (left.length) { const dd = distances(pos, walls, W, H); left.sort((a, b) => dd[a] - dd[b]); cost += dd[left[0]]; pos = left.shift()!; }
        return { walls, doors, steps: cost + (twist === 'rush' ? 3 : 6) - Math.round(level * 2), loop };
      }
    }
  }, []);
  const [me, setMe] = useState(START);
  const [got, setGot] = useState<number[]>([]);
  const [n, setN] = useState(0);
  const over = useRef(false);
  const guardAt = (k: number) => map.loop[(((twist === 'mirror' ? -k : k) % 8) + 8) % 8];
  const guard = guardAt(n);
  const guardNext = guardAt(n + 1);
  const end = (v: number) => { if (over.current) return; over.current = true; window.setTimeout(() => done(v), 500); };
  const go = (i: number) => {
    if (over.current || map.walls.has(i)) return;
    if (Math.abs((i % W) - (me % W)) + Math.abs(Math.floor(i / W) - Math.floor(me / W)) !== 1) return;
    const k = n + 1;
    const ng = guardAt(k);
    const g2 = map.doors.includes(i) && !got.includes(i) ? [...got, i] : got;
    setMe(i); setN(k); setGot(g2);
    if (i === ng || (i === guard && ng === me)) { end((g2.length / map.doors.length) * 0.5); return; }
    if (g2.length === map.doors.length) { end(Math.min(1, 0.8 + (map.steps - k) * 0.07)); return; }
    if (k >= map.steps) end((g2.length / map.doors.length) * 0.75);
  };
  useKeys((k, e) => {
    const d = ({ ArrowLeft: me % W ? -1 : 0, ArrowRight: me % W < W - 1 ? 1 : 0, ArrowUp: -W, ArrowDown: W } as Record<string, number>)[k];
    if (d) { e.preventDefault(); const i = me + d; if (i >= 0 && i < W * H) go(i); }
  });

  return (
    <div className="mg">
      <div className="row" style={{ justifyContent: 'space-between' }}><strong>{tx(`${map.steps - n} steps left`, `Sisa ${map.steps - n} langkah`)}</strong><span>{tx(`${got.length} of ${map.doors.length} doors`, `${got.length} dari ${map.doors.length} pintu`)}</span></div>
      <div className="mg-grid-map" style={{ gridTemplateColumns: `repeat(${W}, 1fr)` }}>
        {Array.from({ length: W * H }, (_, i) => (
          <button type="button" key={i} aria-label={tx(`street ${i}`, `jalan ${i}`)} onClick={() => go(i)} className={`mg-square${map.walls.has(i) ? ' mg-square--wall' : ''}${i === guardNext ? ' mg-square--warn' : ''}`}>
            {i === me ? tx('You', 'Kamu') : i === guard ? '!' : map.doors.includes(i) ? (got.includes(i) ? '·' : tx('Door', 'Pintu')) : ''}
          </button>
        ))}
      </div>
      <p className="small muted">{tx('Click a square next to you, or use the arrows. The guard moves when you do. The marked square is the next step.', 'Klik kotak di sebelahmu, atau pakai tombol panah. Penjaga bergerak saat kamu bergerak. Kotak bertanda adalah langkah berikutnya.')}</p>
    </div>
  );
}

// ── RETURNS RAIL: sort by shade in as few swaps as you can ──
export function Rail({ level, twist, done }: GameProps) {
  const n = Math.min(10, 7 + Math.round(level * 4) + (twist === 'long' ? 1 : 0));
  const goal = (i: number) => (twist === 'mirror' ? n - 1 - i : i);
  const initial = useMemo(() => { let a: number[]; do a = shuffle([...Array(n).keys()]); while (a.filter((x, i) => x !== i).length < n - 2); return a; }, []);
  const best = useMemo(() => { const b = [...initial]; let c = 0; for (let i = 0; i < n; i++) while (b[i] !== goal(i)) { const j = b.indexOf(goal(i)); [b[i], b[j]] = [b[j], b[i]]; c++; } return c; }, []);
  const [rail, setRail] = useState(initial);
  const [sel, setSel] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const right = rail.filter((x, i) => x === goal(i)).length;
  const finish = () => { clock.stop(); done(right === n ? Math.max(0.5, 1 - Math.max(0, moves - best) * 0.09) : (right / n) * 0.6); };
  const clock = useClock((twist === 'rush' ? 26 : 42) - level * 8, () => finish());
  const tap = (i: number) => {
    if (sel === null) { setSel(i); return; }
    if (sel !== i) { const b = [...rail]; [b[i], b[sel]] = [b[sel], b[i]]; setRail(b); setMoves(moves + 1); }
    setSel(null);
  };
  useEffect(() => { if (right === n) { const t = window.setTimeout(finish, 450); return () => window.clearTimeout(t); } }, [right]);

  return (
    <div className="mg">
      <Bar f={clock.f} tone="accent" />
      <div className="mg-rail">
        {rail.map((v, i) => (
          <button type="button" key={v} aria-label={tx(`garment ${i + 1}`, `baju ${i + 1}`)} className={`mg-garment${sel === i ? ' mg-on' : ''}`} onClick={() => tap(i)}>
            <i style={{ background: `hsl(0 0% ${88 - (v / (n - 1)) * 70}%)` }} />
          </button>
        ))}
      </div>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong>{twist === 'mirror' ? tx('Darkest → lightest', 'Gelap → terang') : tx('Lightest → darkest', 'Terang → gelap')}</strong>
        <span>{tx(`${moves} swaps (best possible: ${best})`, `${moves} kali tukar (paling sedikit: ${best})`)}</span>
      </div>
      <button type="button" className="mg-go" onClick={finish}>{tx('Done', 'Selesai')}</button>
      <p className="small muted">{tx('Click two garments to swap them. Fewer swaps earn more stars.', 'Klik dua baju untuk menukarnya. Makin sedikit tukar, makin banyak bintang.')}</p>
    </div>
  );
}

// ── LIGHTING CUE: watch the sequence, play it back; it grows by one ──
export function Lights({ level, twist, done }: GameProps) {
  const goalLen = (twist === 'long' ? 8 : 6) + (level > 0.3 ? 1 : 0);
  const seq = useMemo(() => Array.from({ length: 12 }, () => randInt(0, 3)), []);
  const [len, setLen] = useState(3);
  const [on, setOn] = useState(-1);
  const [phase, setPhase] = useState<'show' | 'play' | 'over'>('show');
  const at = useRef(0);
  const gap = (twist === 'rush' ? 330 : 520) - level * 200;
  useEffect(() => {
    if (phase !== 'show') return;
    const timers: number[] = [];
    seq.slice(0, len).forEach((v, i) => {
      timers.push(window.setTimeout(() => setOn(v), 600 + i * gap));
      timers.push(window.setTimeout(() => setOn(-1), 600 + i * gap + gap * 0.65));
    });
    timers.push(window.setTimeout(() => { at.current = 0; setPhase('play'); }, 650 + len * gap));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [phase, len]);
  const want = (i: number) => (twist === 'mirror' ? seq[len - 1 - i] : seq[i]);
  const tap = (v: number) => {
    if (phase !== 'play') return;
    setOn(v);
    window.setTimeout(() => setOn(-1), 160);
    if (v !== want(at.current)) {
      setPhase('over');
      window.setTimeout(() => done(Math.max(0, ((len - 3) / (goalLen - 2)) * 0.9 + (at.current / len) * 0.12)), 600);
      return;
    }
    at.current++;
    if (at.current === len) {
      if (len >= goalLen) { setPhase('over'); window.setTimeout(() => done(1), 500); } else { setLen(len + 1); setPhase('show'); }
    }
  };
  useKeys((k) => { if ('1234'.includes(k)) tap(+k - 1); });

  return (
    <div className="mg">
      <div className="mg-dots">{Array.from({ length: goalLen - 2 }, (_, i) => <i key={i} className={i < len - 3 ? 'mg-good' : ''} />)}</div>
      <div className="mg-grid4">{[0, 1, 2, 3].map((i) => <button type="button" key={i} aria-label={tx(`light ${i + 1}`, `lampu ${i + 1}`)} className={`mg-light${on === i ? ' mg-on' : ''}`} onPointerDown={() => tap(i)}>{i + 1}</button>)}</div>
      <strong>{phase === 'show' ? tx('Watch', 'Perhatikan') : phase === 'play' ? (twist === 'mirror' ? tx('Now backwards', 'Sekarang dari belakang') : tx('Your turn', 'Giliranmu')) : tx('That’s it', 'Selesai')}</strong>
      <p className="small muted">{tx('Repeat the lights in order. One more is added each time. Keys 1–4.', 'Ulangi urutan lampunya. Tiap kali tambah satu. Tombol 1–4.')}</p>
    </div>
  );
}

// ── PUSH YOUR LUCK: higher or lower; bank it before it bites ──
const CARD_FACES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const LADDER = [0, 0.24, 0.42, 0.58, 0.74, 0.88, 1];
export function Cards({ twist, done }: GameProps) {
  const [card, setCard] = useState(() => randInt(4, 10));
  const [history, setHistory] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const [msg, setMsg] = useState(tx('Higher or lower?', 'Lebih tinggi atau rendah?'));
  const over = useRef(false);
  const max = LADDER.length - 1;
  const call = (up: boolean) => {
    if (over.current) return;
    let next = randInt(1, 13);
    while (next === card) next = randInt(1, 13);
    const ok = next > card === up;
    setHistory([...history, card]);
    setCard(next);
    if (ok) {
      const k = step + 1;
      setStep(k);
      setMsg(k >= max ? tx('All the way up! Take it.', 'Mentok! Ambil.') : pick(pickLanguage(['Correct. Again?', 'Still in.', 'Your manager stopped blinking.'], ['Benar. Lagi?', 'Masih aman.', 'Manajermu berhenti berkedip.'])));
      if (k >= max) { over.current = true; window.setTimeout(() => done(1), 800); }
    } else {
      over.current = true;
      setMsg(tx('Wrong. The house wins.', 'Salah. Bandar menang.'));
      window.setTimeout(() => done(twist === 'mirror' ? LADDER[Math.max(0, step - 2)] : 0.1), 1000);
    }
  };

  return (
    <div className="mg" style={{ textAlign: 'center' }}>
      <div className="mg-deck">
        {history.slice(-4).map((x, i) => <span key={i} className="mg-card mg-card--old">{CARD_FACES[x - 1]}</span>)}
        <span className="mg-card">{CARD_FACES[card - 1]}</span>
      </div>
      <strong>{msg}</strong>
      <div className="mg-ladder">{LADDER.slice(1).map((v, i) => <span key={v} className={i < step ? 'mg-on' : ''}>{Math.round(v * 100)}</span>)}</div>
      <div className="row" style={{ gap: 'var(--space-2)', justifyContent: 'center' }}>
        <button type="button" className="mg-go" onClick={() => call(true)}>{tx('Higher', 'Lebih tinggi')}</button>
        <button type="button" className="mg-go" onClick={() => call(false)}>{tx('Lower', 'Lebih rendah')}</button>
      </div>
      <button type="button" className="mg-choice" disabled={!step} onClick={() => { if (!over.current) { over.current = true; done(LADDER[step]); } }}>{tx('Stop and keep', 'Berhenti dan simpan')} {Math.round(LADDER[step] * 100)}</button>
      <p className="small muted">{tx('Every right call raises your score.', 'Tiap tebakan benar menaikkan skormu.')} {twist === 'mirror' ? tx('One wrong call drops you two steps.', 'Sekali salah, turun dua langkah.') : tx('One wrong call loses almost all of it.', 'Sekali salah, hampir semuanya hilang.')} {tx('Aces are low.', 'As paling rendah.')}</p>
    </div>
  );
}
