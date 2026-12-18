// ─────────────────────────────────────────────────────────────
// THE COLD OPEN'S OTHER SETS (the deck is deck.px.js). Pixel art with pxl:
//   node <pxl>/bin/pxl.js build ui-lab/cinema2/art/sets.px.js
// Each scene exports one picture per layer to out/scenes/<set>/<layer>.png.
// Same pixel size as the characters (a person is about 170 pixels tall).
//   sea    the Clout Nine at anchor, from the water (card 1)
//   hull   the yacht's side, rail to waterline, for the fall (card 5)
//   under  under the water (card 5)
//   dawn   the harbour at sunrise, behind the phone (card 6)
//   dock   the harbour at 3 a.m. (card 7)
// Moving parts (lights, water, fireworks, people) are drawn by the cinema code.
// Safe to edit: rebuild, then reload the page.
// ─────────────────────────────────────────────────────────────

pal({
  k: "#0b0818",
  N: "#0e0d2a", n: "#17184a", v: "#2a2366", V: "#4a2f7e", h: "#8a3f86", H: "#d45f8e",
  s: "#e9e6ff", S: "#8f8ccc",
  m: "#f6ecd0", M: "#cfc2a0",
  c: "#0d1030", C: "#161a44", u: "#252a62",
  y: "#ffd27a", Y: "#ff9f5a", q: "#7fe6ff",
  w: "#0b1236", W: "#121c4c", x: "#1d2b66", X: "#3a4c96", z: "#7f8fd8",
  e: "#2b2544", E: "#463c66", r: "#7c74a6", R: "#c9c4e6", f: "#f2f0ff",
  a: "#d9dcf0", A: "#a4a8c8", b: "#6c6f98", B: "#3c3f66",         // white hull, lit to shadow
  p: "#ff5fb2", P: "#a8306e", t: "#62e6ff",
  // under water
  "1": "#0d5a7a", "2": "#0a4664", "3": "#073550", "4": "#05263c", "5": "#031828", "6": "#7fd8f0",
  // dawn
  D: "#2b2560", d: "#5a3c80", o: "#b0557a", O: "#e8826e", g: "#f6b77a", G: "#ffe3a8", j: "#3a2a5c", J: "#241c44", l: "#8a5a88",
  // dock
  i: "#3b3242", I: "#2f2836", F: "#5c5068", T: "#1c1722", L: "#ffcf7a",
})
ramps("kNnvVhH", "kcCu", "kwWxXz", "keErRf", "kBbAa", "kPp", "54321", "JjDdloOgG", "TIiF")

sprite("_star", "s")
sprite("_star_dim", "S")
sprite("_star_big", ".S.\nSsS\n.S.")
group("stars", ["_star_dim", "_star_dim", "_star_dim", "_star", "_star", "_star_big"])

const skyline = (c, x0, x1, base, seed, tall, cols, win) => {
  const r = c.rng(seed)
  for (let x = x0; x < x1;) {
    const w = 12 + Math.floor(r() * 22), h = 10 + Math.floor(r() * tall), y = base - h
    c.rect(x, y, w, h, cols[Math.floor(r() * cols.length)])
    if (r() < 0.2) c.vline(x + (w >> 1), y - 6, 6, cols[0])
    if (win) for (let wy = y + 3; wy < base - 2; wy += 4) for (let wx = x + 2; wx < x + w - 2; wx += 3) if (r() < 0.18) c.px(wx, wy, r() < 0.7 ? win[0] : win[1])
    x += w + (r() < 0.3 ? 2 : 0)
  }
}

// ── SEA: the Clout Nine at anchor, seen from the water ──
const SEA_W = 1200, SEA_H = 310, SEA_HZ = 196
scene("sea", { w: SEA_W, h: SEA_H, layers: true },
  layer("sky",
    grad(0, 0, SEA_W, SEA_HZ + 2, "NNnnvVhH", "v", 0.6),
    scatter("stars", 0, 0, SEA_W, 150, 220, { on: "Nn" }),
    (c) => { c.circ(300, 52, 14, "m"); c.circ(296, 48, 3, "M"); c.circ(305, 57, 2, "M"); c.light([300, 52, 30], 1, 0.35) }),
  layer("shore",
    (c) => skyline(c, 0, SEA_W, SEA_HZ, 31, 34, ["c", "C"], ["y", "q"]),
    hline(0, SEA_HZ - 1, SEA_W, "u")),
  layer("water",
    grad(0, SEA_HZ, SEA_W, SEA_H - SEA_HZ, "XxWwww", "v", 0.5),
    hline(0, SEA_HZ, SEA_W, "X"),
    (c) => {
      const r = c.rng(8)
      for (let y = SEA_HZ + 2; y < SEA_H; y += 2) {
        const k = (y - SEA_HZ) / (SEA_H - SEA_HZ), w = 2 + Math.floor(k * 16 * r())
        c.hline(300 - (w >> 1) + Math.floor((r() - 0.5) * 12 * k), y, w, k < 0.4 ? "z" : "X")
      }
    }),
  // The yacht: 380 long, waterline at y 222, three decks and a mast.
  layer("yacht",
    (c) => {
      const X = 560, Y = 222
      // hull: a long white wedge, the bow rising to the right
      c.poly([X, Y - 26, X + 330, Y - 30, X + 380, Y - 46, X + 350, Y, X + 10, Y], "a")
      c.poly([X + 10, Y - 10, X + 352, Y - 10, X + 350, Y, X + 10, Y], "A")
      c.hline(X + 4, Y - 18, 340, "B"); c.hline(X + 4, Y - 17, 340, "b")
      c.hline(X, Y - 26, 330, "f")
      // main deck cabin
      c.poly([X + 40, Y - 26, X + 290, Y - 26, X + 268, Y - 52, X + 52, Y - 52], "a")
      c.rect(X + 58, Y - 46, 200, 9, "e"); c.hline(X + 52, Y - 52, 216, "f")
      // upper deck
      c.poly([X + 90, Y - 52, X + 250, Y - 52, X + 232, Y - 72, X + 100, Y - 72], "a")
      c.rect(X + 106, Y - 67, 124, 7, "e"); c.hline(X + 100, Y - 72, 132, "f")
      // the party deck on top with the LED wall's frame
      c.poly([X + 130, Y - 72, X + 220, Y - 72, X + 212, Y - 84, X + 136, Y - 84], "A")
      c.rect(X + 150, Y - 104, 38, 20, "k"); c.box(X + 150, Y - 104, 38, 20, "e")
      // mast and radar
      c.vline(X + 205, Y - 140, 56, "A"); c.hline(X + 196, Y - 124, 20, "A"); c.hline(X + 199, Y - 112, 14, "A")
      c.px(X + 205, Y - 141, "p")
      c.shade([X, Y - 26, 380, 26], 1, 0.25)
    }),
)

// ── HULL: the side of the yacht, from the rail to the water, for the fall ──
const HULL_W = 480, HULL_H = 1000, HULL_WL = 900
scene("hull", { w: HULL_W, h: HULL_H, layers: true },
  layer("sky",
    grad(0, 0, HULL_W, HULL_WL, "NNnnvVh", "v", 0.6),
    scatter("stars", 0, 0, HULL_W, 600, 120, { on: "Nn" }),
    grad(0, HULL_WL, HULL_W, HULL_H - HULL_WL, "Xxww", "v", 0.5)),
  layer("side",
    // the white hull face, getting darker toward the water
    rect(250, 120, 230, HULL_WL - 120, "a"),
    grad(250, 120, 230, HULL_WL - 120, "aaaAAbbB", "v", 0.5),
    // the deck's edge and the rail on top
    rect(240, 112, 240, 8, "f"), hline(240, 119, 240, "A"),
    (c) => { for (let x = 246; x < HULL_W; x += 22) { c.vline(x, 70, 42, "R"); c.vline(x + 1, 70, 42, "r") } },
    hline(240, 70, 240, "f"), hline(240, 71, 240, "R"), hline(240, 90, 240, "r"),
    // the hull's curve: its edge, a darker line where it turns away
    vline(250, 120, HULL_WL - 120, "f"), vline(251, 120, HULL_WL - 120, "R"),
    // a stripe and the name
    rect(250, 300, 230, 10, "B"), hline(250, 300, 230, "b"),
    text(380, 340, "CLOUT", "B", { scale: 5, align: "c" }),
    text(380, 380, "NINE", "B", { scale: 5, align: "c" }),
    // portholes, rows going down
    (c) => { for (const y of [180, 240, 470, 560, 650]) for (let x = 290; x < HULL_W; x += 50) { c.circ(x, y, 9, "B"); c.circ(x, y, 7, "e"); c.circ(x, y, 6, "y"); c.px(x - 3, y - 3, "f") } },
    // the anchor's hawse pipe and rust runs under it
    (c) => { c.circ(300, 780, 10, "B"); c.circ(300, 780, 7, "k"); for (let i = 0; i < 4; i++) c.vline(296 + i * 3, 790, 30 + i * 9, "b") },
    // where the water meets the hull: a dark band
    rect(250, HULL_WL - 6, 230, 6, "B")),
)

// ── UNDER: below the surface ──
scene("under", { w: 600, h: 400, layers: true },
  layer("water", grad(0, 0, 600, 400, "6123455", "v", 0.6),
    (c) => { for (let x = 0; x < 600; x++) c.px(x, 30 + Math.round(Math.sin(x * 0.06) * 3), "6") }),
  layer("deep",
    // the yacht's hull far above, a dark shape against the light
    poly([380, 0, 600, 0, 600, 46, 400, 36], "4"),
    // weed and the seabed far below
    (c) => { const r = c.rng(5); for (let x = 0; x < 600; x += 6 + Math.floor(r() * 10)) { const h = 20 + Math.floor(r() * 40); for (let y = 0; y < h; y++) c.px(x + Math.round(Math.sin(y * 0.2 + x) * 2), 400 - y, y < h * 0.5 ? "4" : "3") } }),
)

// ── DAWN: the harbour at sunrise (behind the phone) ──
scene("dawn", { w: 900, h: 310, layers: true },
  layer("sky",
    grad(0, 0, 900, 200, "JjDdloOgG", "v", 0.6),
    (c) => { c.circ(600, 196, 26, "G"); c.circ(600, 196, 20, "#fff4d0"); c.light([600, 190, 70], 1, 0.3) },
    (c) => { const r = c.rng(3); for (let i = 0; i < 9; i++) { const y = 40 + Math.floor(r() * 110), x = Math.floor(r() * 900), w = 60 + Math.floor(r() * 140); c.hline(x, y, w, "l"); c.hline(x + 10, y + 1, w - 30, "o") } }),
  layer("city", (c) => skyline(c, 0, 900, 200, 12, 70, ["J", "j"], ["G", "g"])),
  layer("water",
    grad(0, 200, 900, 110, "djJJ", "v", 0.5), hline(0, 200, 900, "g"),
    (c) => { for (let y = 202; y < 310; y += 2) { const w = 4 + Math.floor((y - 200) * 0.4); c.hline(600 - w + Math.round(Math.sin(y) * 4), y, w * 2, (y - 200) < 30 ? "G" : "g") } },
    // the Clout Nine, small, anchored where it was
    poly([140, 200, 236, 199, 246, 192, 150, 194], "j"), poly([168, 194, 222, 194, 216, 186, 174, 186], "j"), vline(206, 170, 16, "j")),
)

// ── DOCK: the harbour at 3 a.m. ──
const DK_W = 1000, DK_H = 310, DK_HZ = 168, DK_EDGE = 214
scene("dock", { w: DK_W, h: DK_H, layers: true },
  layer("sky",
    grad(0, 0, DK_W, DK_HZ + 2, "NNnnvVh", "v", 0.6),
    scatter("stars", 0, 0, DK_W, 110, 120, { on: "Nn" }),
    (c) => { c.circ(260, 40, 9, "m"); c.circ(257, 38, 2, "M"); c.light([260, 40, 20], 1, 0.3) }),
  layer("city",
    (c) => skyline(c, 0, DK_W, DK_HZ, 17, 64, ["C", "c"], ["y", "Y"]),
    // the lighthouse on the breakwater
    rect(860, 110, 8, 58, "C"), rect(858, 104, 12, 6, "u"), px(863, 106, "y")),
  layer("water",
    grad(0, DK_HZ, DK_W, DK_H - DK_HZ, "Xxwww", "v", 0.5), hline(0, DK_HZ, DK_W, "X")),
  layer("boats",
    // two moored boats (they bob: the code moves this layer)
    (c) => {
      for (const [x, w] of [[120, 120], [600, 150]]) {
        const y = 196
        c.poly([x, y - 14, x + w, y - 16, x + w - 12, y, x + 10, y], "A"); c.hline(x + 10, y - 4, w - 22, "B")
        c.rect(x + w * 0.3, y - 30, w * 0.36, 16, "a"); c.rect(x + w * 0.34, y - 26, w * 0.28, 5, "e")
        c.vline(x + Math.round(w * 0.5), y - 80, 50, "b")
      }
    }),
  layer("dock",
    // the dock: planks from its far edge toward us
    rect(0, DK_EDGE, DK_W, DK_H - DK_EDGE, "I"),
    (c) => {
      for (let y = DK_EDGE + 2, row = 0; y < DK_H; y += 4 + Math.floor((y - DK_EDGE) / 16), row++) {
        c.hline(0, y, DK_W, "T")
        for (let x = (row * 37) % 90; x < DK_W; x += 70 + (row % 3) * 20) c.vline(x, y - 3, 3, "T")
      }
      for (let y = DK_EDGE; y < DK_H; y++) if ((y - DK_EDGE) / (DK_H - DK_EDGE) > 0.4) c.recolor({ I: "i" }, [0, y, DK_W, 1], Math.min(1, ((y - DK_EDGE) / (DK_H - DK_EDGE) - 0.4) * 2))
    },
    // the far edge: a beam and the pilings below it
    rect(0, DK_EDGE - 4, DK_W, 5, "F"), hline(0, DK_EDGE - 4, DK_W, "r"),
    (c) => { for (let x = 30; x < DK_W; x += 120) { c.rect(x, DK_EDGE - 14, 10, 12, "T"); c.hline(x, DK_EDGE - 14, 10, "F") } },
    // lamp posts
    (c) => { for (const x of [300, 760]) { c.rect(x - 2, 96, 5, DK_EDGE - 96, "T"); c.vline(x, 96, DK_EDGE - 96, "F"); c.rect(x - 9, 88, 19, 9, "T"); c.rect(x - 6, 96, 13, 4, "L") } },
    // a bollard, a coil of rope, a bench
    rect(470, 232, 14, 18, "T"), rect(468, 230, 18, 4, "F"),
    ellipse(880, 262, 14, 5, "M"), ellipse(880, 262, 9, 3, "T"), ellipse(880, 262, 5, 1, "M"),
    rect(120, 236, 70, 5, "F"), rect(124, 241, 4, 14, "T"), rect(182, 241, 4, 14, "T"), rect(120, 222, 70, 4, "F")),
)
