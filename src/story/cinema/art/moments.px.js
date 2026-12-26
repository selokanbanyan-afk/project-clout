// ─────────────────────────────────────────────────────────────
// THE TIER AND MILESTONE CUTSCENES' SETS. Pixel art with pxl:
//   node <pxl>/bin/pxl.js build src/story/cinema/art/moments.px.js --out src/story/cinema/art/out
// One picture per layer in out/scenes/<set>/<layer>.png. Same pixel size
// as the characters (a person is about 170 pixels tall, feet near y 262).
//   street_day / street_dusk / street_night   the shopping street
//   attic    the room above the bakery, at night
//   chapel   a wedding hall         mart     the corner shop
//   kitchen  Brian's bakery         clouds   up in the sky (tall)
//   field    the duel at sunset     museum   a gallery
//   nan      nan's living room      flat     the rival's bedroom
//   stage    an award show          quay     the harbour wall (Icon)
//   tower    a tower block's blank wall (tall), for the mural
// Moving parts and people are drawn by the cinema code.
// Safe to edit: rebuild, then reload the page.
// ─────────────────────────────────────────────────────────────

const H = 310, FLOOR = 214

// ── The street, three times of day ──
const STREET = {
  day: { sky: ["#5aa9e6", "#7cc0ee", "#a4d8f4", "#cfeefb", "#f4fbff"], far: ["#8fb4d8", "#a3c4e2"], win: null, cloud: "#ffffff",
    walls: ["#d98a6a", "#e8c27a", "#7fb0a0", "#c97a8c", "#9a8fc8"], dark: "#3a2f4c", trim: "#fff2dc", glass: "#a8dcf0", glass2: "#d6f2fb", awn: ["#e0506a", "#fff2dc"], pave: "#c9bfc4", pave2: "#a89cab", kerb: "#8a7f94", road: "#5c5670", line: "#f4e6b0", lamp: "#3c3654", lit: "#e9e6f2" },
  dusk: { sky: ["#2c2358", "#5e3576", "#a84a7c", "#e8786a", "#ffc27a"], far: ["#43306a", "#54397a"], win: "#ffd27a", cloud: "#d8688a",
    walls: ["#8e4a58", "#a06a58", "#4a5878", "#7a3f68", "#5a4884"], dark: "#1e1636", trim: "#e8b09a", glass: "#ffd27a", glass2: "#ffe9b0", awn: ["#a03058", "#e8b09a"], pave: "#7e6484", pave2: "#664e72", kerb: "#4c3a5e", road: "#33284a", line: "#c89a78", lamp: "#1c1630", lit: "#ffe9b0" },
  night: { sky: ["#0a0a22", "#0e0d2a", "#17184a", "#2a2366", "#4a2f7e"], far: ["#0d1030", "#161a44"], win: "#ffd27a", cloud: "#1c1d50",
    walls: ["#3a2a4c", "#40324c", "#24304e", "#36244c", "#2c2858"], dark: "#0b0818", trim: "#6c5a86", glass: "#2a3468", glass2: "#3a4c96", awn: ["#54204a", "#6c5a86"], pave: "#3b3454", pave2: "#2f2946", kerb: "#201b36", road: "#15122a", line: "#5c5068", lamp: "#0b0818", lit: "#ffcf7a" },
}
const SHOPS = [["BAKERY", 170], ["RECORDS", 150], ["SUPER NICE HATS", 180], ["CAFE", 150], ["NOODLES", 160], ["LAUNDRY", 150], ["PHONES", 140], ["FLOWERS", 160]]
for (const [when, T] of Object.entries(STREET)) {
  pal(Object.fromEntries([...T.sky.map((c, i) => [String(i), c]), ["a", T.walls[0]], ["d", T.dark]]))
  scene("street_" + when, { w: 1240, h: H, layers: true },
    layer("sky",
      grad(0, 0, 1240, FLOOR, "01234", "v", 0.6),
      (c) => {
        const r = c.rng(5)
        if (when === "night") for (let i = 0; i < 160; i++) c.px(Math.floor(r() * 1240), Math.floor(r() * 120), r() < 0.3 ? "#e9e6ff" : "#8f8ccc")
        else for (let i = 0; i < 9; i++) { const x = r() * 1200, y = 14 + r() * 60, w = 50 + r() * 60; for (let k = 0; k < 4; k++) c.ellipse(Math.round(x + k * w / 4), Math.round(y - (k % 2) * 5), Math.round(w / 4), 6, T.cloud); c.rect(Math.round(x - w / 4), Math.round(y + 2), Math.round(w * 1.25), 5, T.cloud) }
      }),
    layer("far", (c) => {
      const r = c.rng(9)
      for (let x = 0; x < 1240;) { const w = 26 + Math.floor(r() * 40), h = 90 + Math.floor(r() * 90); c.rect(x, FLOOR - h, w, h, T.far[Math.floor(r() * 2)]); if (T.win) for (let y = FLOOR - h + 5; y < 200; y += 7) for (let i = x + 4; i < x + w - 4; i += 6) if (r() < 0.3) c.rect(i, y, 2, 3, T.win); x += w }
    }),
    layer("shops", (c) => {
      let x = -10
      SHOPS.forEach(([name, w], i) => {
        const wall = T.walls[i % T.walls.length], top = 18 + (i * 23) % 34
        c.rect(x, top, w, FLOOR - top, wall); c.rect(x - 2, top - 5, w + 4, 6, T.trim); c.hline(x - 2, top + 1, w + 4, T.dark)
        c.vline(x, top, FLOOR - top, T.dark)
        // brick courses, only near the corners where the render has worn off
        for (let y = top + 10; y < 100; y += 5) { const n = 5 + ((y * 7 + i) % 9); c.hline(x + 2, y, n, T.dark); c.hline(x + w - 2 - n, y + 2, n, T.dark) }
        // upstairs windows
        const n = Math.floor(w / 46), gap = w / n
        for (let k = 0; k < n; k++) { const wx = Math.round(x + gap * k + gap / 2 - 11); c.rect(wx - 2, 52, 26, 40, T.trim); const on = T.win && (k + i) % 3 !== 0; c.rect(wx, 54, 22, 36, on ? T.lit : T.glass); if (!on) c.poly([wx, 90, wx, 72, wx + 18, 54, wx + 22, 54, wx + 22, 60], T.glass2); c.vline(wx + 11, 54, 36, T.trim); c.hline(wx, 71, 22, T.trim); c.rect(wx - 4, 92, 30, 3, T.dark) }
        // the shop front: a sign, an awning, a big window and a door
        c.rect(x + 6, 104, w - 12, 15, T.dark); c.text(x + Math.round(w / 2), 107, name, T.lit, { scale: name.length > 10 ? 1 : 2, align: "c" })
        for (let k = 0; k < (w - 12) / 10; k++) { const ax = x + 6 + k * 10, aw = Math.min(10, x + w - 6 - ax); c.poly([ax, 119, ax + aw, 119, ax + aw, 131, ax, 131], T.awn[k % 2]); c.rect(ax + 1, 131, Math.max(1, aw - 2), 2, T.awn[k % 2]) }
        c.hline(x + 6, 133, w - 12, T.dark)
        c.rect(x + 10, 136, w - 56, 58, T.dark); c.rect(x + 12, 138, w - 60, 54, when === "day" ? T.glass : when === "dusk" ? T.glass : T.glass)
        c.poly([x + 12, 190, x + 12, 170, x + 44, 138, x + 60, 138], T.glass2)
        for (let k = 0; k < (w - 66) / 13; k++) { const hh = 6 + ((k * 5 + i * 3) % 10); c.rect(x + 16 + k * 13, 190 - hh, 8, hh, T.walls[(k + i + 1) % 5]) }
        c.rect(x + 8, 194, w - 52, FLOOR - 194, T.dark); c.rect(x + 10, 196, w - 56, 14, wall)
        c.rect(x + w - 40, 136, 30, FLOOR - 136, T.dark); c.rect(x + w - 37, 140, 24, 46, T.glass); c.rect(x + w - 16, 176, 2, 8, T.trim); c.rect(x + w - 37, 190, 24, 20, wall)
        x += w
      })
    }),
    layer("floor",
      rect(0, FLOOR, 1240, 66, T.pave), hline(0, FLOOR, 1240, T.dark),
      (c) => { for (const y of [228, 244, 262]) c.hline(0, y, 1240, T.pave2); [[214, 228, 44, 0], [228, 244, 52, 20], [244, 262, 62, 8], [262, 280, 74, 40]].forEach(([a, b, s, o]) => { for (let x = o; x < 1240; x += s) c.vline(x, a, b - a, T.pave2) }) },
      rect(0, 280, 1240, 5, T.kerb), hline(0, 280, 1240, T.trim), rect(0, 285, 1240, 25, T.road),
      (c) => { for (let x = 20; x < 1240; x += 90) c.rect(x, 299, 46, 3, T.line) }),
    layer("lamps", (c) => {
      for (const x of [160, 490, 800, 1210]) { c.rect(x - 2, 66, 4, 146, T.lamp); c.rect(x - 5, 206, 10, 8, T.lamp); c.rect(x - 9, 50, 18, 16, T.lamp); c.rect(x - 6, 53, 12, 11, T.lit); c.poly([x - 11, 50, x + 11, 50, x + 5, 43, x - 5, 43], T.lamp) }
    }))
}

// ── A room: wall, skirting, floor. Shared by the interiors. ──
const boards = (c, w, y0, col, line, gap = 90) => {
  c.rect(0, y0, w, H - y0, col)
  for (let y = y0 + 6, row = 0; y < H; y += 7 + row * 2, row++) { c.hline(0, y, w, line); for (let x = (row * 53) % gap; x < w; x += gap) c.vline(x, y - 6 - row, 6 + row, line) }
}

// ── ATTIC: the room above the bakery, late ──
pal({ 0: "#141232", 1: "#1c1a44", 2: "#262254" })
scene("attic", { w: 700, h: H, layers: true },
  layer("room",
    grad(0, 0, 700, FLOOR, "210", "v", 0.5),
    (c) => {
      for (let x = 20; x < 700; x += 26) c.vline(x, 0, FLOOR, "#1a183e")
      // the sloping roof beam, the window with the moon
      c.poly([0, 0, 260, 0, 0, 120], "#100e28"); c.line(262, 0, 0, 121, "#3a2f5c", 5)
      c.rect(300, 34, 104, 104, "#3a2f5c"); c.rect(306, 40, 92, 92, "#2a3a80"); c.circ(372, 66, 13, "#f6ecd0"); c.circ(368, 62, 2, "#cfc2a0")
      for (const [x, y] of [[320, 60], [336, 92], [316, 112], [384, 106]]) c.px(x, y, "#e9e6ff")
      c.rect(306, 108, 60, 24, "#141a44"); c.rect(340, 98, 26, 34, "#141a44"); c.px(350, 106, "#ffd27a"); c.px(322, 118, "#ffd27a")
      c.vline(351, 40, 92, "#3a2f5c"); c.vline(352, 40, 92, "#3a2f5c"); c.hline(306, 85, 92, "#3a2f5c"); c.rect(292, 138, 120, 6, "#4c3f70")
      // shelf, poster, coat hooks
      c.rect(470, 96, 110, 5, "#4c3f70"); [["#6a3f68", 9, 30], ["#3f5a88", 7, 24], ["#8a5a58", 11, 28], ["#4a4684", 8, 33], ["#3f6a68", 9, 22]].reduce((x, [col, w, h]) => { c.rect(x, 96 - h, w, h, col); return x + w + 1 }, 480)
      c.rect(608, 50, 52, 72, "#4c3f70"); c.rect(611, 53, 46, 66, "#7a2f68"); c.circ(634, 82, 14, "#e8786a")
      c.rect(0, FLOOR - 8, 700, 8, "#2f2a58")
    }),
  layer("floor", (c) => {
    boards(c, 700, FLOOR, "#241e40", "#19152f")
    // the bed: headboard, pillow, blanket
    c.rect(60, 150, 12, 100, "#4c3a50"); c.rect(66, 196, 190, 46, "#3a2c44"); c.rect(70, 182, 184, 34, "#46509a"); c.poly([70, 206, 254, 206, 254, 236, 70, 232], "#333c7c"); c.rect(74, 174, 46, 18, "#a8a8d8"); c.rect(74, 188, 46, 4, "#7a78b0"); c.rect(246, 236, 8, 14, "#2a2034")
    // moonlight on the boards
    c.poly([330, FLOOR + 4, 420, FLOOR + 4, 480, 296, 360, 296], "#34305e"); c.hline(330, 232, 110, "#241e40"); c.hline(346, 254, 110, "#241e40")
  }))

// ── CHAPEL: a wedding hall ──
pal({ 0: "#4a2a58", 1: "#6a3c6c", 2: "#8e5478" })
scene("chapel", { w: 900, h: H, layers: true },
  layer("wall",
    grad(0, 0, 900, FLOOR, "012", "v", 0.6),
    (c) => {
      const G = ["#ff8fb8", "#ffd27a", "#7fe6ff", "#c6a0ff", "#8ff0b0"]
      for (let i = 0; i < 7; i++) {
        const x = 40 + i * 132
        c.rect(x - 34, 0, 12, FLOOR, "#3a2048"); c.vline(x - 34, 0, FLOOR, "#8e5478"); c.rect(x - 38, 60, 20, 6, "#c98aa0")
        c.circ(x + 32, 54, 32, "#3a2048"); c.rect(x, 54, 65, 112, "#3a2048"); c.circ(x + 32, 54, 28, G[i % 5]); c.rect(x + 4, 54, 57, 108, G[(i + 1) % 5])
        for (let k = 0; k < 5; k++) c.rect(x + 4 + (k % 2) * 29, 60 + k * 21, 28, 20, G[(i + k) % 5])
        for (let k = 0; k < 5; k++) c.hline(x + 4, 59 + k * 21, 57, "#3a2048"); c.vline(x + 32, 26, 136, "#3a2048"); c.circ(x + 32, 48, 9, "#fff6da"); c.ring(x + 32, 48, 10, "#3a2048")
      }
      c.rect(0, FLOOR - 14, 900, 14, "#54304e"); c.hline(0, FLOOR - 14, 900, "#c98aa0")
    }),
  layer("floor",
    rect(0, FLOOR, 900, 96, "#7c4e6c"),
    (c) => { for (let y = FLOOR; y < H; y += 12) for (let x = (((y - FLOOR) / 12) % 2) * 24; x < 900; x += 48) c.rect(x, y, 24, 12, "#8e5e7a") },
    // the aisle runner, along the front
    rect(0, 246, 900, 34, "#c23a5c"), hline(0, 246, 900, "#ffd27a"), hline(0, 248, 900, "#8a2444"), hline(0, 279, 900, "#ffd27a"), hline(0, 277, 900, "#8a2444"),
    // the flower arch at the far end
    (c) => { const r = c.rng(3); for (let a = 0; a <= 60; a++) { const t = Math.PI * a / 60, x = 690 + Math.cos(t) * 62, y = 150 - Math.sin(t) * 92; for (let k = 0; k < 5; k++) c.circ(Math.round(x + (r() - 0.5) * 14), Math.round(y + (r() - 0.5) * 14), 2 + Math.floor(r() * 3), ["#fff2f6", "#ff8fb8", "#ffd0e0", "#6aa878", "#e0506a"][Math.floor(r() * 5)]) } for (const s of [628, 752]) for (let y = 150; y < 246; y += 4) for (let k = 0; k < 3; k++) c.circ(Math.round(s + (r() - 0.5) * 14), y, 2 + Math.floor(r() * 3), ["#fff2f6", "#ff8fb8", "#6aa878", "#4a8a60", "#ffd0e0"][Math.floor(r() * 5)]) }))

// ── MART: the corner shop at the counter ──
/** A shelf of groceries: the same thing three to five times in a row, the way a shop stacks it. Tins, bottles, boxes, crisps, jars. */
const stock = (c, from, to, y, P, r) => {
  let last = -1
  for (let i = from; ;) {
    let kind = Math.floor(r() * 5); if (kind === last) kind = (kind + 1) % 5; last = kind
    const w = [9, 7, 13, 12, 9][kind], h = [11, 21, 19, 16, 13][kind], n = 3 + Math.floor(r() * 3), col = P[Math.floor(r() * 7)], alt = P[Math.floor(r() * 7)]
    for (let k = 0; k < n; k++, i += w + 1) {
      if (i + w > to) return
      const t = y - h
      if (kind === 0) { for (const j of [0, 1]) { const q = t - j * h; c.rect(i, q, w, h, "#c8d4dc"); c.rect(i, q + 2, w, h - 4, col); c.rect(i + 2, q + 4, 4, 3, "#fff2dc"); c.hline(i, q + h - 1, w, "#6c8088"); c.vline(i + w - 1, q + 1, h - 2, "#2c3c50") } }
      if (kind === 1) { c.rect(i, t + 8, w, h - 8, col); c.rect(i + 1, t + 6, w - 2, 2, col); c.rect(i + 2, t + 2, 3, 5, col); c.rect(i + 2, t, 3, 2, "#fff2dc"); c.rect(i, t + 11, w, 5, "#fff2dc"); c.vline(i + 1, t + 8, 3, "#ffffff") }
      if (kind === 2) { c.rect(i, t, w, h, col); c.rect(i, t, w, 5, "#fff2dc"); c.circ(i + 6, t + 11, 4, alt === col ? "#fff2dc" : alt); c.vline(i + w - 1, t, h, "#2c3c50") }
      if (kind === 3) { c.rect(i + 1, t + 2, w - 2, h - 2, col); c.rect(i, t + 1, w, 2, "#fff2dc"); c.rect(i, y - 2, w, 2, "#fff2dc"); c.circ(i + 5, t + 8, 3, "#ffd86a"); c.vline(i + w - 3, t + 4, 6, "#ffffff") }
      if (kind === 4) { c.rect(i, t + 3, w, h - 3, col); c.rect(i + 1, t, w - 2, 3, "#fff2dc"); c.rect(i + 1, t + 6, w - 2, 4, "#fff2dc"); c.vline(i + 1, t + 3, 2, "#ffffff") }
    }
    i += 3
  }
}
scene("mart", { w: 760, h: H, layers: true },
  layer("wall",
    rect(0, 0, 760, FLOOR, "#cfe6dc"), rect(0, 0, 760, 20, "#8fb8b4"),
    (c) => {
      for (let x = 30; x < 760; x += 150) { c.rect(x, 6, 90, 6, "#f8fff8"); c.hline(x, 12, 90, "#5c8c90") }
      c.rect(0, 28, 760, 14, "#e0506a"); c.rect(0, 42, 760, 4, "#fff2dc"); c.text(150, 32, "SNACKS", "#fff2dc", { scale: 1 }); c.text(380, 32, "OPEN 24 HOURS. EVEN CHRISTMAS.", "#fff2dc", { scale: 1 })
      const P = ["#e0506a", "#ffb347", "#5aa9e6", "#7fb0a0", "#c97ab8", "#ffd86a", "#6a6ac8"], r = c.rng(14)
      for (let u = 0; u < 5; u++) { const x = 6 + u * 152; c.rect(x, 54, 144, 160, "#5c7c88"); c.rect(x + 3, 57, 138, 154, "#40586a"); for (let s = 0; s < 5; s++) { const y = 86 + s * 30; stock(c, x + 6, x + 137, y, P, r); c.rect(x + 3, y, 138, 4, "#8fb0b8"); for (let i = x + 10; i < x + 136; i += 24) c.rect(i, y + 1, 10, 3, "#ffd86a") } }
    }),
  layer("floor", rect(0, FLOOR, 760, 96, "#d8d4e0"), (c) => { for (let y = FLOOR, k = 0; y < H; y += 14, k++) for (let x = (k % 2) * 40; x < 760; x += 80) c.rect(x, y, 40, 14, "#b8b4c8") }, hline(0, FLOOR, 760, "#40586a")),
  layer("counter", (c) => {
    c.rect(330, 186, 430, 124, "#b86a4c"); c.rect(322, 176, 438, 12, "#f0c890"); c.hline(322, 188, 438, "#7a3f38"); for (let x = 350; x < 760; x += 46) c.vline(x, 192, 118, "#9a5440"); c.rect(330, 292, 430, 18, "#7a3f38")
    // the till with its little screen; the scanner's stand; a lollipop pot
    c.rect(560, 138, 66, 38, "#4c4a68"); c.poly([554, 176, 632, 176, 626, 164, 560, 164], "#6c6a8c"); c.rect(568, 114, 48, 26, "#2c2a44"); c.rect(571, 117, 42, 20, "#8ff0b0"); for (let i = 0; i < 12; i++) c.rect(566 + (i % 6) * 9, 146 + Math.floor(i / 6) * 8, 6, 5, "#cfcbe4")
    c.rect(676, 154, 22, 22, "#7fb0d0"); for (const [x, col] of [[678, "#e0506a"], [686, "#ffd86a"], [694, "#7fd080"]]) { c.vline(x, 140, 16, "#fff2dc"); c.circ(x, 138, 4, col) }
  }))

// ── KITCHEN: Brian's bakery before dawn, the big oven in the middle ──
pal({ 0: "#4a2c3c", 1: "#5e3a42", 2: "#74484a" })
scene("kitchen", { w: 760, h: H, layers: true },
  layer("wall",
    grad(0, 0, 760, FLOOR, "012", "v", 0.6),
    (c) => {
      for (let y = 110, k = 0; y < FLOOR; y += 13, k++) for (let x = (k % 2) * 13; x < 760; x += 26) { c.rect(x, y, 25, 12, "#c9a08c"); c.hline(x, y, 25, "#e0bca4") }
      c.rect(0, 104, 760, 6, "#8a5a50")
      c.rect(40, 62, 170, 6, "#8a5a50"); for (let i = 0; i < 6; i++) { c.rect(48 + i * 27, 40, 18, 22, ["#e8d8c0", "#c97a5c", "#a8b890"][i % 3]); c.rect(50 + i * 27, 36, 14, 5, "#54343c") }
      c.rect(560, 40, 120, 60, "#54343c"); c.rect(565, 45, 110, 50, "#2c3a34"); c.text(620, 52, "TODAY", "#e8f0e0", { scale: 2, align: "c" }); c.text(620, 70, "BREAD", "#ffd86a", { align: "c" }); c.text(620, 80, "MORE BREAD", "#ffd86a", { align: "c" })
      // the oven: bricks, an arch, a dark mouth (the fire is drawn live)
      c.poly([264, FLOOR, 264, 60, 300, 30, 300, 0, 460, 0, 460, 30, 496, 60, 496, FLOOR], "#a8543c")
      for (let y = 6, k = 0; y < FLOOR; y += 10, k++) { c.hline(264, y, 232, "#7a382c"); for (let x = 270 + (k % 2) * 11; x < 496; x += 22) c.vline(x, y, 10, "#7a382c") }
      c.poly([0, 0, 300, 0, 300, 30, 264, 60, 264, 0], "."), c.circ(380, 132, 62, "#54262a"); c.rect(318, 132, 125, 62, "#54262a"); c.circ(380, 132, 55, "#1a0c14"); c.rect(325, 132, 111, 58, "#1a0c14"); c.rect(306, 192, 150, 9, "#8a8498"); c.hline(306, 192, 150, "#d8d4e8")
    }),
  layer("floor", (c) => {
    boards(c, 760, FLOOR, "#6a4038", "#4c2c2c", 110)
    // the table, dusted with flour (the flour lies where the dough is worked)
    c.rect(60, 214, 180, 10, "#e0b080"); c.hline(60, 224, 180, "#8a5a40"); c.rect(70, 224, 10, 60, "#a87050"); c.rect(220, 224, 10, 60, "#a87050"); c.ellipse(140, 217, 50, 2, "#fff6e8")
    c.rect(560, 210, 150, 10, "#e0b080"); c.hline(560, 220, 150, "#8a5a40"); c.rect(570, 220, 10, 64, "#a87050"); c.rect(690, 220, 10, 64, "#a87050")
    for (let i = 0; i < 5; i++) { c.ellipse(584 + i * 26, 204, 12, 6, "#d8924c"); c.ellipse(582 + i * 26, 202, 8, 3, "#f0b870"); for (const k of [-4, 1, 6]) c.line(584 + i * 26 + k, 200, 582 + i * 26 + k, 205, "#a8602c") }
  }))

// ── CLOUDS: straight up, from the roofs to the top of the sky ──
pal({ 0: "#1c1a4c", 1: "#3a2c78", 2: "#7a4a9c", 3: "#d0709c", 4: "#ff9f7c", 5: "#ffd08a", 6: "#fff0c0" })
scene("clouds", { w: 900, h: 1000, layers: true },
  layer("sky", grad(0, 0, 900, 1000, "0123456", "v", 0.6),
    (c) => { const r = c.rng(2); for (let i = 0; i < 160; i++) c.px(Math.floor(r() * 900), Math.floor(r() * r() * 360), r() < 0.3 ? "#ffffff" : "#b8a8e8") }),
  layer("banks", (c) => {
    const r = c.rng(11)
    for (let i = 0; i < 26; i++) {
      const x = r() * 900, y = 120 + i * 32, w = 60 + r() * 90, warm = y / 1000
      const [hi, lo] = warm > 0.65 ? ["#fff4dc", "#ffc08a"] : warm > 0.35 ? ["#ffd0c8", "#e088a8"] : ["#b88ac8", "#7a58a8"]
      for (let k = 0; k < 6; k++) { const cx = Math.round(x + (k - 2.5) * w / 5), cr = Math.round(8 + r() * 12); c.circ(cx, Math.round(y + 4), cr, lo); c.circ(cx - 2, Math.round(y), cr - 1, hi) }
      c.rect(Math.round(x - w * 0.62), Math.round(y + 6), Math.round(w * 1.24), 6, hi); c.hline(Math.round(x - w * 0.6), Math.round(y + 12), Math.round(w * 1.2), lo)
    }
  }),
  layer("roofs", (c) => {
    const r = c.rng(21)
    for (let x = 0; x < 900;) { const w = 40 + Math.floor(r() * 50), h = 50 + Math.floor(r() * 90), col = ["#4c2c5c", "#5a3468", "#40264f"][Math.floor(r() * 3)]; c.rect(x, 1000 - h, w, h, col); c.hline(x, 1000 - h, w, "#ff9f7c"); for (let y = 1000 - h + 8; y < 996; y += 10) for (let i = x + 6; i < x + w - 6; i += 9) if (r() < 0.45) c.rect(i, y, 3, 4, "#ffd08a"); x += w }
  }))

// ── FIELD: the duel, the biggest sun in cinema ──
pal({ 0: "#3a1c4c", 1: "#7a2a58", 2: "#c83c50", 3: "#f0703c", 4: "#ffb04c", 5: "#ffd87a" })
scene("field", { w: 1100, h: H, layers: true },
  layer("sky", grad(0, 0, 1100, 226, "012345", "v", 0.6),
    (c) => { c.circ(550, 156, 92, "#ffe9a8"); c.circ(550, 156, 86, "#fff6d8"); for (const [y, h] of [[150, 3], [166, 5], [182, 7], [198, 9]]) c.rect(450, y, 200, h, "#ffb04c"); for (const [x, y, w] of [[120, 50, 150], [300, 82, 90], [700, 40, 190], [880, 96, 120], [60, 110, 80]]) { c.rect(x, y, w, 3, "#a83458"); c.hline(x + 14, y + 3, w - 30, "#e86048") } }),
  layer("hills", (c) => { for (let x = 0; x < 1100; x++) { const a = Math.round(204 + Math.sin(x * 0.008) * 10 + Math.sin(x * 0.021) * 5); c.vline(x, a, H - a, "#7a2a48"); c.px(x, a, "#f0703c") }
    // a lone gate and a crooked tree, dark on the sun's edge
    c.rect(706, 118, 8, 92, "#3a1230"); c.rect(774, 118, 8, 92, "#3a1230"); c.poly([688, 112, 800, 112, 806, 102, 682, 102], "#3a1230"); c.rect(698, 126, 92, 6, "#3a1230")
    c.line(236, 210, 244, 150, "#3a1230", 6); c.line(244, 156, 206, 122, "#3a1230", 4); c.line(244, 152, 286, 112, "#3a1230", 3); for (const [x, y, q] of [[202, 116, 18], [224, 106, 15], [286, 106, 17], [264, 118, 10]]) c.circ(x, y, q, "#5a1a3c") }),
  layer("grass", (c) => {
    c.rect(0, 230, 1100, 80, "#4c1838")
    const r = c.rng(6)
    for (let x = 0; x < 1100; x += 3) { const h = 6 + Math.floor(r() * 16); c.line(x, 234, x + 3 + Math.floor(r() * 5), 234 - h, r() < 0.4 ? "#a8344c" : "#6a2040") }
    for (let i = 0; i < 420; i++) { const x = Math.floor(r() * 1100), y = 244 + Math.floor(r() * 64); c.line(x, y, x + 3, y - 6, r() < 0.35 ? "#c84850" : "#6a2040") }
  }))

// ── MUSEUM ──
scene("museum", { w: 760, h: H, layers: true },
  layer("wall", rect(0, 0, 760, FLOOR, "#7c2c3c"),
    (c) => {
      for (let x = 0; x < 760; x += 32) { c.vline(x, 0, FLOOR, "#6a2434"); for (let y = 12; y < 150; y += 32) c.poly([x + 16, y, x + 20, y + 6, x + 16, y + 12, x + 12, y + 6], "#8e3848") }
      c.rect(0, 160, 760, 54, "#4c2030"); for (let x = 8; x < 760; x += 60) { c.box(x, 168, 48, 38, "#3a1826"); c.hline(x, 206, 49, "#7a4048") } c.rect(0, 156, 760, 5, "#d8a04c"); c.hline(0, 161, 760, "#7a4828"); c.rect(0, 0, 760, 8, "#d8a04c")
      // the neighbours: a pear, a ship, a square
      const frame = (x, y, w, h) => { c.rect(x - 6, y - 6, w + 12, h + 12, "#7a4828"); c.rect(x - 5, y - 5, w + 10, h + 10, "#d8a04c"); c.box(x - 2, y - 2, w + 4, h + 4, "#7a4828") }
      frame(60, 50, 60, 74); c.rect(60, 50, 60, 74, "#4c5a48"); c.ellipse(90, 98, 17, 15, "#b8b84c"); c.circ(90, 80, 9, "#b8b84c"); c.line(90, 72, 94, 64, "#54343c", 2); c.rect(60, 112, 60, 12, "#8a5a40")
      frame(160, 66, 76, 48); c.rect(160, 66, 76, 48, "#8fb0c8"); c.rect(160, 98, 76, 16, "#3a5a88"); c.poly([178, 98, 218, 98, 210, 106, 186, 106], "#54343c"); c.poly([198, 72, 198, 96, 216, 96], "#fff2dc")
      frame(624, 48, 76, 76); c.rect(624, 48, 76, 76, "#fff6e8"); c.rect(648, 72, 28, 28, "#c8344c")
    }),
  layer("floor", (c) => { boards(c, 760, FLOOR, "#b87848", "#8e5434", 120); c.hline(0, FLOOR, 760, "#54281c") }))

// ── NAN: the living room, headquarters ──
scene("nan", { w: 760, h: H, layers: true },
  layer("wall", rect(0, 0, 760, FLOOR, "#8a9c78"),
    (c) => {
      for (let x = 10; x < 760; x += 28) for (let y = 8 + ((x / 28) % 2 | 0) * 13; y < 160; y += 27) { c.px(x, y, "#e8a0a8"); c.px(x + 1, y + 1, "#e8a0a8"); c.px(x - 1, y + 1, "#e8a0a8"); c.px(x, y + 2, "#e8a0a8"); c.px(x, y + 1, "#fff2dc"); c.px(x + 2, y + 3, "#6a7c5c") }
      c.rect(0, 166, 760, 48, "#c8b490"); c.rect(0, 162, 760, 5, "#e8d8b4"); for (let x = 0; x < 760; x += 24) c.vline(x, 168, 46, "#a8906c")
      // the window with net curtains, the clock, plates on the wall
      c.rect(70, 36, 120, 100, "#e8d8b4"); c.rect(76, 42, 108, 88, "#ffd8a0"); c.rect(76, 104, 108, 26, "#c8886c"); for (const s of [76, 150]) { c.rect(s, 42, 34, 88, "#fff6e8"); for (let i = 4; i < 34; i += 6) c.vline(s + i, 42, 88, "#e0c8b0") } c.rect(62, 32, 136, 6, "#8a5a40")
      for (const [x, y] of [[250, 60], [282, 44], [282, 80]]) { c.circ(x, y, 13, "#fff6e8"); c.ring(x, y, 11, "#5a88b8"); c.circ(x, y, 4, "#5a88b8") }
      c.rect(676, 60, 34, 156, "#7a4430"); c.rect(672, 54, 42, 8, "#8e5840"); c.rect(672, 204, 42, 14, "#8e5840"); c.hline(672, 217, 42, "#3a2030"); c.circ(693, 84, 12, "#fff6e8"); c.vline(693, 76, 9, "#3a2030"); c.hline(693, 84, 6, "#3a2030"); c.rect(682, 108, 22, 70, "#4c2828")
    }),
  layer("floor", (c) => { boards(c, 760, FLOOR, "#9a6448", "#7a4a38", 100); c.ellipse(380, 268, 240, 26, "#a83c4c"); c.ellipse(380, 268, 226, 22, "#e8c890"); c.ellipse(380, 268, 218, 20, "#a83c4c")
    c.rect(560, 196, 90, 8, "#8e5840"); c.rect(568, 204, 7, 58, "#7a4430"); c.rect(636, 204, 7, 58, "#7a4430"); c.ellipse(605, 197, 40, 4, "#fff6e8"); for (let x = 566; x < 646; x += 6) c.px(x, 202, "#fff6e8")
  }))

// ── FLAT: the rival's bedroom, all pink, all theirs ──
pal({ 0: "#e8a0c0", 1: "#f0b8cc", 2: "#f8d0d8" })
scene("flat", { w: 760, h: H, layers: true },
  layer("wall", grad(0, 0, 760, FLOOR, "012", "v", 0.6),
    (c) => {
      for (let x = 0; x < 760; x += 30) c.rect(x, 0, 14, 206, "#eaa8c4")
      c.rect(0, 204, 760, 10, "#fff6f8")
      // the window's frame: the view and the curtains are drawn live
      c.rect(300, 26, 176, 134, "#fff6f8"); c.rect(308, 34, 160, 118, "_"); c.rect(290, 160, 196, 7, "#fff6f8"); c.hline(290, 167, 196, "#c87898")
      // the fridge, left; the mirror and its bulbs, right
      c.rect(70, 60, 96, 154, "#8fd0d8"); c.rect(70, 60, 96, 5, "#c8f0f0"); c.vline(165, 60, 154, "#5a98a8"); c.hline(70, 112, 96, "#5a98a8"); c.rect(76, 76, 5, 26, "#fff6f8"); c.rect(76, 122, 5, 40, "#fff6f8")
      c.rect(590, 56, 100, 90, "#fff6f8"); c.rect(598, 64, 84, 74, "#c8e0f0"); c.poly([598, 138, 598, 110, 640, 64, 662, 64], "#e8f4fb"); for (let i = 0; i < 6; i++) { c.circ(594, 66 + i * 14, 2, "#ffe9a8"); c.circ(686, 66 + i * 14, 2, "#ffe9a8") } c.rect(576, 168, 128, 8, "#fff6f8"); c.rect(584, 176, 112, 38, "#f0b8cc"); c.hline(584, 194, 112, "#c87898")
    }),
  layer("floor", rect(0, FLOOR, 760, 96, "#c890a8"), (c) => { for (let y = FLOOR + 8, k = 0; y < H; y += 12, k++) c.hline(0, y, 760, "#b87c98"); c.ellipse(380, 264, 170, 22, "#fff6f8"); c.ellipse(380, 263, 160, 18, "#f8e0e8") }))

// ── STAGE: the award show ──
scene("stage", { w: 900, h: H, layers: true },
  layer("curtain", rect(0, 0, 900, FLOOR, "#7a1830"),
    (c) => { for (let x = 0; x < 900; x += 22) { c.rect(x, 0, 6, FLOOR, "#9e2440"); c.rect(x + 6, 0, 3, FLOOR, "#c03a54"); c.rect(x + 16, 0, 6, FLOOR, "#54102a") }
      for (let i = 0; i < 9; i++) { const x = i * 112; c.ellipse(x + 56, 0, 62, 34, "#54102a"); c.ellipse(x + 56, 0, 58, 30, "#9e2440"); for (let k = -50; k <= 50; k += 5) c.vline(x + 56 + k, Math.round(30 * Math.sqrt(1 - (k / 58) ** 2)), 5, "#ffd27a") } }),
  layer("floor", (c) => { boards(c, 900, FLOOR, "#8a5038", "#6a3a2c", 120); c.hline(0, FLOOR, 900, "#3a1020"); c.rect(0, 288, 900, 22, "#2c1020"); c.hline(0, 288, 900, "#ffd27a"); for (let x = 20; x < 900; x += 40) { c.rect(x, 282, 16, 7, "#3a2438"); c.rect(x + 2, 280, 12, 3, "#fff0c0") } }))

// ── QUAY: the harbour wall in front of the dawn (the Icon cutscene; behind it is sets.px.js "dawn") ──
scene("quay", { w: 900, h: H, layers: true },
  layer("quay", rect(0, FLOOR, 900, 96, "#6a4468"), rect(0, FLOOR - 6, 900, 7, "#b87888"), hline(0, FLOOR - 6, 900, "#ffd0a0"), hline(0, FLOOR + 1, 900, "#3a2648"),
    (c) => { for (let y = FLOOR + 14, k = 0; y < H; y += 14 + k * 3, k++) { c.hline(0, y, 900, "#54365a"); for (let x = (k % 2) * 40; x < 900; x += 80 + k * 10) c.vline(x, y - 13 - k * 3 + 3, 13 + k * 3 - 3, "#54365a") }
      // the plinth
      c.rect(388, 196, 124, 74, "#9a7088"); c.rect(380, 188, 140, 9, "#d8a0a0"); c.hline(380, 188, 140, "#ffe0c0"); c.rect(380, 268, 140, 10, "#7a5470"); c.hline(380, 268, 140, "#c08c98"); c.vline(511, 197, 71, "#6a4468"); c.rect(412, 210, 76, 40, "#d8a04c"); c.box(412, 210, 76, 40, "#7a4828"); c.px(414, 212, "#fff0c0"); c.px(485, 212, "#fff0c0")
      for (const x of [90, 250, 650, 810]) { c.rect(x - 7, 200, 14, 16, "#3a2648"); c.rect(x - 10, 196, 20, 5, "#54365a"); c.hline(x - 10, 196, 20, "#ffb08a") } }))

// ── TOWER: a tower block's blank side wall, at night (the mural is drawn live) ──
pal({ 0: "#0a0a22", 1: "#0e0d2a", 2: "#17184a", 3: "#2a2366", 4: "#4a2f7e" })
scene("tower", { w: 700, h: 760, layers: true },
  layer("sky", grad(0, 0, 700, 760, "001234", "v", 0.6), (c) => { const r = c.rng(8); for (let i = 0; i < 260; i++) c.px(Math.floor(r() * 700), Math.floor(r() * 600), r() < 0.3 ? "#e9e6ff" : "#8f8ccc") }),
  layer("city", (c) => { const r = c.rng(4); for (let x = 0; x < 700;) { const w = 26 + Math.floor(r() * 34), h = 120 + Math.floor(r() * 150); c.rect(x, 700 - h, w, h, r() < 0.5 ? "#0d1030" : "#161a44"); for (let y = 700 - h + 6; y < 690; y += 8) for (let i = x + 4; i < x + w - 4; i += 6) if (r() < 0.25) c.rect(i, y, 2, 3, r() < 0.7 ? "#ffd27a" : "#7fe6ff"); x += w } }),
  layer("block", (c) => {
    c.rect(170, 60, 360, 604, "#4c4468"); c.vline(170, 60, 604, "#6c628c"); c.rect(522, 60, 8, 604, "#38324f"); c.rect(162, 50, 376, 12, "#6c628c"); c.hline(162, 50, 376, "#9a90bc")
    for (let y = 74, k = 0; y < 664; y += 12, k++) c.hline(170, y, 352, "#443d5e")
    // water tank and aerial on the roof
    c.rect(210, 14, 56, 30, "#38324f"); c.rect(216, 44, 5, 8, "#38324f"); c.rect(254, 44, 5, 8, "#38324f"); c.vline(470, 0, 50, "#6c628c"); c.hline(458, 12, 25, "#6c628c"); c.hline(462, 22, 17, "#6c628c")
    c.rect(0, 664, 700, 60, "#3b3454"); c.hline(0, 664, 700, "#6c5a86"); for (const y of [678, 694, 712]) c.hline(0, y, 700, "#2f2946"); for (let x = 20; x < 700; x += 60) c.vline(x, 664, 60, "#2f2946"); c.rect(0, 724, 700, 5, "#201b36"); c.hline(0, 724, 700, "#6c5a86"); c.rect(0, 729, 700, 31, "#15122a")
    for (const x of [90, 610]) { c.rect(x - 2, 526, 4, 138, "#0b0818"); c.rect(x - 9, 510, 18, 16, "#0b0818"); c.rect(x - 6, 513, 12, 11, "#ffcf7a") }
  }))
