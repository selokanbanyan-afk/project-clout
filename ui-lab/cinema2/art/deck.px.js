// ─────────────────────────────────────────────────────────────
// THE PARTY DECK of the Clout Nine, for the cold open (cards 2–4).
// Pixel art written with pxl (see the pxl-pixel-art skill):
//   node <pxl>/bin/pxl.js build ui-lab/cinema/art/deck.px.js
// writes out/scenes/deck/<layer>.png, one picture per depth layer.
// The set is 960 × 310 at the characters' own pixel size (a person is
// about 170 pixels tall; feet stand on y 262). Moving parts (the LED
// wall's picture, the bulbs, the water's glints) are drawn by the cinema
// code on top; this file is everything that stays still.
// Safe to edit: change a colour or a shape, rebuild, reload the page.
// ─────────────────────────────────────────────────────────────

pal({
  k: "#0b0818",                                              // ink
  N: "#0e0d2a", n: "#17184a", v: "#2a2366", V: "#4a2f7e", h: "#8a3f86", H: "#d45f8e", // night sky → horizon haze
  s: "#e9e6ff", S: "#8f8ccc",                                // stars
  m: "#f6ecd0", M: "#cfc2a0", o: "#a89878",                  // moon
  c: "#0d1030", C: "#161a44", u: "#252a62",                  // far city
  y: "#ffd27a", Y: "#ff9f5a", q: "#7fe6ff",                  // lit windows
  w: "#0b1236", W: "#121c4c", x: "#1d2b66", X: "#3a4c96", z: "#7f8fd8", // sea, glints
  e: "#2b2544", E: "#463c66", r: "#7c74a6", R: "#c9c4e6", f: "#f2f0ff", // steel / chrome rail
  g: "#1a2a44", G: "#26405e",                                // rail glass
  t: "#3c2418", T: "#5a3422", d: "#7a4a2c", D: "#9c6236", l: "#c4884e", L: "#e8b070", // teak deck
  p: "#ff5fb2", P: "#a8306e", b: "#62e6ff", B: "#2a7c9c",    // party pink / cyan
  a: "#ffe39a", A: "#d9a84a",                                // champagne gold
  j: "#16111f", J: "#241b33", i: "#3a2c4c",                  // dark foreground
  F: "#1f3a2a", O: "#2f5a3c",                                // palm leaves
})
ramps("kNnvVhH", "kcCu", "kwWxXz", "keErRf", "ktTdDlL", "kPp", "kBb", "kAa", "kjJi", "kFO")

const SW = 960, SH = 310, HORIZON = 150, FLOOR_FAR = 196, FEET = 262

// ── parts ──
sprite("_star", "s")
sprite("_star_dim", "S")
sprite("_star_big", `
  .S.
  SsS
  .S.`)
group("stars", ["_star_dim", "_star_dim", "_star_dim", "_star", "_star", "_star_big"])

sprite("_bottle", { outline: "k" }, `
  .a.
  .F.
  .F.
  FFF
  FOF
  FaF
  FaF
  FFF`)

sprite("_leaf", { outline: "k", w: 44, h: 30 }, (c) => {
  // a palm frond: a curved spine with leaflets
  for (let i = 0; i < 40; i++) {
    const x = i, y = Math.round(18 - Math.sin(i / 40 * Math.PI) * 14 + i * 0.25)
    c.px(x, y, "O")
    if (i % 3 === 0 && i > 2) { c.line(x, y, x - 3, y + 8 - i / 10, "F"); c.line(x, y, x + 1, y - 7 + i / 12, "F") }
  }
})

// ── the set ──
scene("deck", { w: SW, h: SH, layers: true },

  // p 0.05: the sky, the moon, the stars
  layer("sky",
    grad(0, 0, SW, HORIZON + 4, "NNnnvVhH", "v", 0.6),
    scatter("stars", 0, 0, SW, 110, 160, { on: "Nn" }),
    (c) => {
      // the moon, top right, with its maria
      c.circ(500, 40, 13, "m"); c.circ(496, 36, 3, "M"); c.circ(504, 45, 2, "M"); c.circ(507, 34, 1, "o")
      c.light([500, 40, 26], 1, 0.35)
    }),

  // p 0.2: the city across the water, and the sea
  layer("city",
    (c) => {
      const r = c.rng(5)
      for (let x = -4; x < SW;) {
        const w = 14 + Math.floor(r() * 22), h = 18 + Math.floor(r() * (x > 300 && x < 600 ? 60 : 32)), y = HORIZON - h
        c.rect(x, y, w, h, r() < 0.5 ? "c" : "C"); c.hline(x, y, w, "u")
        if (r() < 0.25) { c.vline(x + Math.floor(w / 2), y - 8, 8, "u"); c.px(x + Math.floor(w / 2), y - 9, "H") }
        for (let wy = y + 3; wy < HORIZON - 2; wy += 4)
          for (let wx = x + 2; wx < x + w - 2; wx += 3) if (r() < 0.2) c.px(wx, wy, r() < 0.7 ? "y" : "q")
        x += w + (r() < 0.3 ? 3 : 0)
      }
    },
    grad(0, HORIZON, SW, SH - HORIZON, "XxWwww", "v", 0.5),
    hline(0, HORIZON, SW, "X"),
    // the moon's path on the water: broken horizontal glints, wider near us
    (c) => {
      const r = c.rng(9)
      for (let y = HORIZON + 2; y < SH; y += 2) {
        const k = (y - HORIZON) / (SH - HORIZON), w = 2 + Math.floor(k * 14 * r())
        c.hline(500 - w / 2 + Math.floor((r() - 0.5) * 10 * k), y, w, k < 0.4 ? "z" : "X")
      }
      // city light reflections
      for (let i = 0; i < 70; i++) { const x = Math.floor(r() * SW), y = HORIZON + 2 + Math.floor(r() * 30); c.hline(x, y, 2 + Math.floor(r() * 4), r() < 0.6 ? "x" : "Y") }
    }),

  // p 0.6: the deck's back edge: LED wall on its truss, the bar, the glass rail
  layer("structure",
    // the LED wall's truss and frame (its picture is drawn live)
    rect(110, 30, 260, 150, "k"), box(110, 30, 260, 150, "e"), box(112, 32, 256, 146, "E"),
    (c) => { for (let x = 104; x <= 376; x += 272) { c.rect(x, 20, 6, 180, "e"); for (let y = 24; y < 196; y += 8) { c.line(x, y, x + 5, y + 4, "E"); c.line(x + 5, y, x, y + 4, "E") } } },
    rect(98, 16, 284, 6, "E"), hline(98, 16, 284, "r"),
    // speaker stacks either side
    (c) => { for (const x of [70, 384]) { c.rect(x, 110, 26, 86, "j"); c.box(x, 110, 26, 86, "J"); for (const y of [122, 150, 178]) { c.circ(x + 13, y, 9, "J"); c.circ(x + 13, y, 5, "k"); c.ring(x + 13, y, 9, "i") } } },
    // the bar on the right: the yacht's saloon wall, windows, shelf, bottles, a neon "C9"
    rect(620, 8, 320, 160, "J"), hline(620, 8, 320, "i"), rect(620, 4, 320, 4, "e"), hline(620, 4, 320, "r"),
    (c) => { for (let x = 628; x < 930; x += 300) { c.rect(x, 20, 26, 140, "k"); c.rect(x + 2, 22, 22, 136, "g"); c.dither(x + 2, 22, 22, 136, "g", "G", 0.3); c.line(x + 4, 140, x + 20, 30, "G") } },
    rect(640, 120, 250, 76, "J"), hline(640, 120, 250, "R"), hline(640, 121, 250, "r"), rect(640, 122, 250, 3, "e"),
    rect(660, 60, 210, 4, "e"), rect(660, 90, 210, 4, "e"),
    (c) => { for (let x = 668; x < 862; x += 9) { c.stamp("_bottle", x, 50, {}); c.stamp("_bottle", x + 4, 80, {}) } },
    text(765, 30, "C9", "p", { scale: 3, align: "c", shadow: "P" }),
    // the glass rail along the back of the deck
    rect(0, 168, SW, 28, "g"), dither(0, 168, SW, 28, "g", "G", 0.25),
    (c) => { for (let x = 0; x < SW; x += 48) { c.rect(x, 164, 3, 32, "r"); c.px(x, 164, "f") } },
    hline(0, 163, SW, "f"), hline(0, 164, SW, "R"), hline(0, 165, SW, "r"),
  ),

  // p 1: the teak deck in perspective, planks running to a vanishing point behind the bar
  layer("floor",
    rect(0, FLOOR_FAR, SW, SH - FLOOR_FAR, "T"),
    (c) => {
      const vx = 520, vy = 120
      // plank seams: lines from the far edge toward us, spreading out
      for (let i = -40; i <= 40; i++) {
        const x0 = vx + i * 22 * ((FLOOR_FAR - vy) / (SH - vy)), x1 = vx + i * 22
        c.line(x0, FLOOR_FAR, x1, SH, "t"); c.line(x0 + 1, FLOOR_FAR, x1 + 1, SH, "D")
      }
      // the far half darker, the near half lit by the party
      for (let y = FLOOR_FAR; y < SH; y++) {
        const k = (y - FLOOR_FAR) / (SH - FLOOR_FAR)
        if (k > 0.3) c.recolor({ T: "d", D: "l" }, [0, y, SW, 1], Math.min(1, (k - 0.3) * 2.5))
        if (k < 0.25) c.recolor({ D: "d" }, [0, y, SW, 1], 1)
      }
      // butt joints, staggered
      const r = c.rng(3)
      for (let y = FLOOR_FAR + 6; y < SH; y += 7 + Math.floor((y - FLOOR_FAR) / 12)) for (let x = Math.floor(r() * 60); x < SW; x += 50 + Math.floor(r() * 60)) c.hline(x, y, 4, "t")
    },
    hline(0, FLOOR_FAR, SW, "e"), hline(0, FLOOR_FAR + 1, SW, "t"),
    // varnish: the LED wall's pink and the bar's warmth reflected
  ),

  // p 1.3: things right by the lens: a cocktail table edge, palm fronds
  layer("front",
    // table at bottom left: ice bucket, bottle neck
    ellipse(40, 300, 70, 16, "J"), ellipse(40, 296, 70, 14, "i"), ellipse(40, 296, 66, 12, "J"),
    rect(28, 258, 30, 38, "e"), rect(28, 258, 30, 3, "R"), rect(31, 262, 3, 30, "r"),
    line(40, 258, 52, 226, "F", 4), rect(50, 220, 5, 8, "A"),
    // palm fronds hanging in from the top right
    stamp("_leaf", 900, -6, { flip: "x" }), stamp("_leaf", 870, 10, { flip: "x" }), stamp("_leaf", 920, 24, { flip: "x" }),
  ),
)
