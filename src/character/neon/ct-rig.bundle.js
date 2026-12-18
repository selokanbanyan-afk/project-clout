// CT modular rig - engine: colour ramps, pixel layers, skeleton solver.
// Parts are never rotated as bitmaps. Every part is rasterised from the posed skeleton,
// so joints stay seamless and pixels stay on-grid in every pose.
(function (root) {
  const CT = root.CTRig = root.CTRig || {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  CT.util = { clamp, lerp, smooth };

  // ---------- colour (OKLab) ----------
  const toLin = c => (c /= 255) <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
  const toS = c => Math.round(255 * clamp(c <= .0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - .055, 0, 1));
  function hex2lab(h) {
    const n = parseInt(h.slice(1), 16), r = toLin(n >> 16), g = toLin(n >> 8 & 255), b = toLin(n & 255);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b),
      m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b),
      s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
  }
  function lab2rgb([L, a, b]) {
    const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    return [toS(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s), toS(-1.2684380046 * l + 2.6097574011 * m - .3413193965 * s), toS(-.0041960863 * l - .7034186147 * m + 1.707614701 * s)];
  }
  // Shift hue toward a target angle, scale chroma, then tint.
  function tone(lab, L, target, amt, chroma, tint) {
    let C = Math.hypot(lab[1], lab[2]), h = Math.atan2(lab[2], lab[1]);
    let d = target - h; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    h += d * amt; C *= chroma;
    return lab2rgb([clamp(L, 0, 1), C * Math.cos(h) + tint * Math.cos(target), C * Math.sin(h) + tint * Math.sin(target)]);
  }
  const COOL = -1.12, WARM = 1.5; // purple-blue shadows, yellow lights
  // Ramp levels: 0 line, 1 deep, 2 shadow, 3 base, 4 light, 5 highlight / rim
  const cache = {};
  function ramp(hex, styleId) {
    const key = styleId + hex; if (cache[key]) return cache[key];
    const c = hex2lab(hex), L = c[0], up = 1 - L, W = L > .9 ? .07 : 0;
    let r;
    if (styleId === 'neon') {
      const rim = hex2lab('#ff9d8a');
      r = [tone(c, L * .42, COOL, .4, 1, .04), tone(c, L * .5, COOL, .36, 1.05, .05), tone(c, L * (.68 + W), COOL, .28, 1.08, .045), lab2rgb(c),
        tone(c, L + Math.min(.07, up * .5), WARM, .1, 1, .008), lab2rgb([lerp(Math.max(L, .5), rim[0], .7), lerp(c[1], rim[1], .75), lerp(c[2], rim[2], .75)])];
    } else if (styleId === 'chibi') {
      r = [tone(c, L * .42, COOL, .2, 1, .025), tone(c, L * .66, COOL, .18, 1.05, .02), tone(c, L * (.83 + W), COOL, .13, 1.1, .014), lab2rgb(c),
        tone(c, L + Math.min(.075, up * .5), WARM, .1, .95, .006), tone(c, L + Math.min(.17, up * .85), WARM, .15, .7, .008)];
    } else {
      r = [tone(c, L * .36, COOL, .26, .9, .03), tone(c, L * (.62 + W), COOL, .22, 1, .022), tone(c, L * (.81 + W), COOL, .14, 1.06, .012), lab2rgb(c),
        tone(c, L + Math.min(.065, up * .5), WARM, .12, .95, .006), tone(c, L + Math.min(.14, up * .85), WARM, .18, .75, .008)];
    }
    return cache[key] = r;
  }
  CT.ramp = ramp;

  // ---------- frame + layers ----------
  class Frame {
    constructor(style) {
      this.S = style; this.W = style.canvas[0]; this.H = style.canvas[1];
      const n = this.W * this.H;
      this.rp = new Array(n).fill(null); this.lv = new Int8Array(n).fill(-1); this.sl = new Array(n).fill(null);
    }
    ramp(hex) { return ramp(hex, this.S.id); }
    put(x, y, rp, lv, slot) {
      x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.W || y >= this.H) return;
      const i = y * this.W + x; this.rp[i] = rp; this.lv[i] = lv; this.sl[i] = slot;
    }
    has(x, y) { return x >= 0 && y >= 0 && x < this.W && y < this.H && this.lv[y * this.W + x] >= 0; }
    layer(hex, slot) { return new Layer(this, this.ramp(hex), slot); }
    // symbol grid straight onto the frame; map: char -> [ramp, level]
    grid(rows, x, y, map, slot, mirrorAt) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) { const m = map[row[i]]; if (!m) continue; const X = mirrorAt === undefined ? x + i : 2 * mirrorAt - 1 - (x + i); this.put(X, y + j, m[0], m[1], slot); } });
    }
    // remove orphan line pixels left where two same-colour garment parts merge
    tidy(slots) {
      const { W, H } = this, max = this.S.id === 'chibi' ? 1 : 0, fix = [];
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const i = y * W + x; if (this.lv[i] !== 0 || !slots.includes(this.sl[i])) continue; let n = 0, solid = 1;
        for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { if (!a && !b) continue; const j = i + b * W + a; if (this.lv[j] < 0) solid = 0; else if (this.lv[j] === 0) n++; }
        if (solid && n <= max) fix.push(i);
      }
      fix.forEach(i => { this.lv[i] = 3; const j = this.lv[i - 1] > 0 ? i - 1 : i + 1; if (this.lv[j] > 0) { this.lv[i] = this.lv[j]; this.rp[i] = this.rp[j]; } });
    }
    toRGBA() {
      const { W, H, S } = this, out = new Uint8ClampedArray(W * H * 4), ink = S.ink;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, l = this.lv[i]; if (l < 0) continue;
        let c = this.rp[i][l];
        if (l === 0 && S.outline) {
          const r = !this.has(x + 1, y), b = !this.has(x, y + 1), t = !this.has(x, y - 1), lf = !this.has(x - 1, y);
          if (S.outline === 'full' ? (r || b || t || lf) : (r || b)) c = ink;
        }
        if (S.rim && l > 0 && !this.has(x + 1, y) && this.has(x - 1, y)) c = this.rp[i][5];
        out.set([c[0], c[1], c[2], 255], i * 4);
      }
      return { width: W, height: H, data: out, slots: this.sl };
    }
  }

  class Layer {
    constructor(F, rp, slot) { this.F = F; this.W = F.W; this.H = F.H; this.rp = rp; this.slot = slot; this.lv = new Int8Array(F.W * F.H).fill(-1); this.r = {}; this.merge = null; this.b = [F.W, F.H, -1, -1]; }
    in(x, y) { return x >= 0 && y >= 0 && x < this.W && y < this.H && this.lv[y * this.W + x] >= 0; }
    set(x, y, lv = 3, rp) {
      if (x < 0 || y < 0 || x >= this.W || y >= this.H) return; const i = y * this.W + x; this.lv[i] = lv; if (rp) this.r[i] = rp;
      const b = this.b; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y;
    }
    fill(x0, y0, x1, y1, test, rp) {
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(this.W - 1, Math.ceil(x1)); y1 = Math.min(this.H - 1, Math.ceil(y1));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (test(x + .5, y + .5)) this.set(x, y, 3, rp); return this;
    }
    erase(test) { this.each((x, y, i) => { if (test(x + .5, y + .5)) { this.lv[i] = -1; delete this.r[i]; } }); return this; }
    each(fn) { const [a, b, c, d] = this.b; for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const i = y * this.W + x; if (this.lv[i] >= 0) fn(x, y, i); } }
    circle(x, y, r, ry = r, rp) { return this.fill(x - r, y - ry, x + r, y + ry, (a, b) => ((a - x) / r) ** 2 + ((b - y) / ry) ** 2 <= 1, rp); }
    rect(x, y, w, h, rp) { return this.fill(x, y, x + w, y + h, (a, b) => a > x && a < x + w && b > y && b < y + h, rp); }
    poly(pts, curved = true, rp) {
      if (curved) { const o = [], n = pts.length; for (let i = 0; i < n; i++) { const p = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]]; for (let k = 0; k < 6; k++) o.push(cat(p, k / 6)); } pts = o; }
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      return this.fill(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
        let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c;
      }, rp);
    }
    // Tapered limb along a joint chain from fraction t0 to t1, cut flat at t1 (hems, cuffs).
    limb(pts, rad, t0 = 0, t1 = 1, rp) {
      const len = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) || .001; len.push(l); tot += l; }
      const R = Math.max(...rad) + 1, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      return this.fill(Math.min(...xs) - R, Math.min(...ys) - R, Math.max(...xs) + R, Math.max(...ys) + R, (x, y) => {
        let acc = 0;
        for (let i = 0; i < len.length; i++) {
          const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1]; let t = ((x - a[0]) * dx + (y - a[1]) * dy) / (len[i] * len[i]);
          const s0 = (t0 * tot - acc) / len[i], s1 = (t1 * tot - acc) / len[i]; acc += len[i];
          if (s1 <= 0 || s0 >= 1) continue;
          if (s0 > 0 && t < s0) continue; if (s1 <= 1.001 && t1 < 1.5 && t > s1) continue;
          t = clamp(t, 0, 1); if (Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) <= lerp(rad[i], rad[i + 1], t)) return true;
        } return false;
      }, rp);
    }
    // clipped detail: only lands on pixels already in the layer
    px(x, y, lv, rp) { x = Math.floor(x); y = Math.floor(y); if (this.in(x, y)) this.set(x, y, lv, rp); }
    line(pts, lv, rp, curved = true) {
      if (curved && pts.length > 2) { const o = [], n = pts.length; for (let i = 0; i < n - 1; i++) for (let k = 0; k < 6; k++) o.push(cat([pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n - 1, i + 2)]], k / 6)); o.push(pts[n - 1]); pts = o; }
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))) || 1; for (let k = 0; k <= n; k++) this.px(lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n), lv, rp); } return this;
    }
    solid(x, y) {
      if (this.in(x, y)) return true; const m = this.merge;
      return !!(m && this.F.has(x, y) && this.F.rp[y * this.W + x] === this.rp && Math.hypot(x + .5 - m[0], y + .5 - m[1]) < m[2]);
    }
    // Form shading from the silhouette: light from upper left, clean clusters, no banding.
    shade(k = 3, o = {}) {
      const S = this.F.S, g = this.F.sg || 1, ky = o.ky === undefined ? Math.max(1, Math.round(k * .5)) : o.ky, res = []; k = Math.max(1, Math.round(k * S.shadeK));
      this.each((x, y, i) => {
        let l = 3;
        if (!this.solid(x + k * g, y + (ky && 1)) || !this.solid(x + g, y + ky)) l = 2;
        if (S.deep && k > 3 && !this.solid(x + g * (Math.max(1, k >> 1) - 1), y)) l = 1;
        if (S.lights && l === 3 && o.hl !== 0) { const h = o.hl || 1; if (!this.solid(x - h * g, y) || !this.solid(x - g, y - h)) l = 4; }
        res.push(i, l);
      });
      for (let j = 0; j < res.length; j += 2) this.lv[res[j]] = res[j + 1]; return this;
    }
    recolor(test, rp) { this.each((x, y, i) => { if (test(x + .5, y + .5)) this.r[i] = rp; }); return this; }
    commit(o = {}) {
      const { F, W } = this, S = F.S, cast = o.cast === undefined ? S.cast : o.cast;
      if (cast) { const hit = new Set(); this.each((x, y) => { if (y < (o.castFrom || 0)) return; for (let c = 1; c <= cast; c++) { const X = x + (S.castX || 0) * (F.sg || 1), Y = y + c; if (!this.in(X, Y) && F.has(X, Y) && !this.solid(X, Y)) hit.add(Y * W + X); } }); hit.forEach(i => { if (F.lv[i] > 1 && F.rp[i] !== (o.noCastOn || 0)) F.lv[i] = F.lv[i] > 3 ? 2 : F.lv[i] - 1; }); }
      if (S.outline && o.outline !== false) {
        const add = []; this.each((x, y, i) => { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b; if (this.in(X, Y) || X < 0 || Y < 0 || X >= W || Y >= this.H) continue; if (this.merge && this.solid(X, Y)) continue; add.push(X, Y, this.r[i] || this.rp); } });
        for (let j = 0; j < add.length; j += 3) F.put(add[j], add[j + 1], add[j + 2], 0, this.slot);
      }
      this.each((x, y, i) => F.put(x, y, this.r[i] || this.rp, this.lv[i], this.slot));
    }
  }
  function cat(p, t) { return [0, 1].map(k => .5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t)); }
  CT.Frame = Frame;

  // ---------- styles: proportions and rendering rules ----------
  CT.styles = {
    studio: { id: 'studio', name: 'Studio+', canvas: [128, 176], outline: 'sel', ink: [26, 16, 38], shadeK: 1, deep: true, lights: true, cast: 1, u: 1,
      cx: 64, ground: 169, head: { top: 45, h: 27, hw: 11.6 }, sh: 78, waist: 97, hip: 108, crotch: 113, neckHw: 3.6, shHw: 12, chestHw: 10, waistHw: 7.6, hipHw: 10.6,
      arm: [18, 16], armR: [3.5, 2.9, 2.2], hand: 2.7, legR: [5.6, 4.2, 2.9], hipX: 5.3, ankle: 161, foot: 4.6,
      eye: { x: 2, y: 57, w: 7, h: 4 }, browY: 54, noseY: 62, mouthY: 66 },
    chibi: { id: 'chibi', name: 'Pocket', canvas: [72, 80], outline: 'full', ink: [44, 24, 56], shadeK: .7, deep: false, lights: true, cast: 1, u: .5,
      cx: 36, ground: 75, head: { top: 18, h: 27, hw: 15 }, sh: 49, waist: 56, hip: 60, crotch: 62, neckHw: 2.5, shHw: 7, chestHw: 6.2, waistHw: 5.6, hipHw: 6.6,
      arm: [7, 7], armR: [2.4, 2.1, 1.9], hand: 2.2, legR: [3.1, 2.8, 2.4], hipX: 3.5, ankle: 71, foot: 3.3,
      eye: { x: 4, y: 30, w: 6, h: 7 }, browY: 27, noseY: 38, mouthY: 40 },
    neon: { id: 'neon', name: 'Neon Editorial', canvas: [128, 192], outline: null, ink: [30, 16, 60], shadeK: 1.5, deep: false, lights: false, rim: true, cast: 2, castX: 1, u: 1.15,
      cx: 64, ground: 186, head: { top: 38, h: 25, hw: 9.8 }, sh: 74, waist: 96, hip: 109, crotch: 114, neckHw: 3, shHw: 13.5, chestHw: 10.6, waistHw: 7.2, hipHw: 10.2,
      arm: [22, 20], armR: [3.5, 2.7, 1.9], hand: 2.5, legR: [5.8, 3.9, 2.5], hipX: 5.1, ankle: 177, foot: 4.2,
      eye: { x: 2, y: 50, w: 6, h: 3 }, browY: 47, noseY: 54, mouthY: 58 }
  };
  CT.styles.neonKid = { ...CT.styles.neon, sh: 72, waist: 87, hip: 95, crotch: 99, ankle: 129, ground: 138, shHw: 10.4, chestHw: 8.6, waistHw: 7.4, hipHw: 8.6, arm: [14, 13], armR: [3, 2.4, 1.9], hand: 2.3, legR: [4.6, 3.3, 2.4], hipX: 4.3, stride: 36 };
  CT.builds = { slim: [1, 1, 1, 1], curvy: [.97, 1.06, 1.15, 1.14], broad: [1.17, 1.2, .97, 1.06] }; // shoulders, waist, hips, limbs

  // bodies: the same clothes, poses and builds fit all three. neutral is the original body.
  CT.bodies = {
    neutral: { sh: 1, waist: 1, hip: 1, limb: 1, chest: 1, neck: 1 },
    feminine: { sh: .92, waist: .92, hip: 1.12, limb: .95, chest: .98, neck: .92, bust: 1.5 },
    masculine: { sh: 1.17, waist: 1.2, hip: .94, limb: 1.12, chest: 1.08, neck: 1.34, flat: 1 }
  };
  // who = a build id, or a character with { body, build }
  CT.figure = who => {
    const c = typeof who === 'string' ? { build: who } : who || {}, B = CT.builds[c.build] || CT.builds.slim, b = CT.bodies[c.body] || CT.bodies.neutral, w = { slim: 0, curvy: 1.4, broad: .5 }[c.build] || 0;
    // the feminine shoulders stay wide enough for the arms to hang beside the chest and hips, not across them
    const fs = c.body === 'feminine' && { slim: [.96, .94, 1, 1], curvy: [1.02, .9, 1.13, 1.03], broad: [1.1, 1, 1.06, 1.02] }[CT.builds[c.build] ? c.build : 'slim'];
    return { arm: fs ? fs[1] : 0, thigh: fs ? fs[2] : 1, calf: fs ? fs[3] : 1, body: CT.bodies[c.body] ? c.body : 'neutral', sh: fs ? fs[0] : Math.min(1.27, B[0] * b.sh), waist: Math.min(1.36, B[1] * b.waist), hip: B[2] * b.hip, limb: B[3] * b.limb, chest: b.chest, neck: b.neck, flat: !!b.flat, fem: c.body === 'feminine' ? { slim: 1, curvy: 1.5, broad: 1.25 }[c.build] || 1 : 0, bust: b.flat ? 0 : w + (b.bust || 0) };
  };

  // ---------- poses: style-independent targets ----------
  // arms: anchor hang|hip|head|chest, p = [outward, down] offsets; feet offsets in units
  CT.poses = {
    stand: { arms: { l: ['hang', .2, .96], r: ['hang', .2, .96] } },
    model: { hip: [2.5, 0], chest: [-1, 0], head: [-1, 0], tilt: 1.5, feet: { l: [-2.5, 0], r: [1, 0] }, arms: { l: ['hang', .24, .95], r: ['hip', .06, -.06, 'out', 'fist'] } },
    sass: { hip: [-2, 0], chest: [1, 0], head: [2, 0], tilt: -1, feet: { l: [-1, 0], r: [3, 0] }, arms: { l: ['hip', .06, -.06, 'out', 'fist'], r: ['hip', .06, -.06, 'out', 'fist'] } },
    wave: { hip: [-2, 0], chest: [0, 0], head: [1, 0], tilt: 1, feet: { l: [-1, 0], r: [2, 0] }, arms: { l: ['hang', .22, .95], r: ['hang', .62, -.66, 'down', 'open'] } },
    peace: { hip: [2, 0], chest: [-1, 0], head: [-1, 0], tilt: 1.5, feet: { l: [-2, 0], r: [1, 0] }, arms: { l: ['hip', .06, -.06, 'out', 'fist'], r: ['hang', .48, -.52, 'down', 'peace'] } },
    selfie: { hip: [-2, 0], chest: [1, 0], head: [2, 0], tilt: 2, feet: { l: [-1, 0], r: [2, 0] }, arms: { l: ['hang', .2, .95], r: ['hang', .82, -.5, 'down', 'hold'] }, prop: 'phone' },
    hold: { hip: [1.5, 0], head: [-1, 0], tilt: 1, feet: { l: [-2, 0], r: [1, 0] }, arms: { l: ['hang', .22, .95], r: ['hang', .46, .1, 'down', 'hold'] } },
    shrug: { head: [1, 1], feet: { l: [-1, 0], r: [1, 0] }, arms: { l: ['hang', .8, .22, 'down', 'open'], r: ['hang', .8, .22, 'down', 'open'] } },
    strut: { hip: [2, 0], chest: [-1, 0], head: [0, 0], tilt: 1, feet: { l: [4, -3], r: [-1, 0] }, arms: { l: ['hang', .5, .8, 'out'], r: ['hang', .02, .9, 'out'] } },
    cheer: { head: [0, -1], feet: { l: [-3, 0], r: [3, 0] }, arms: { l: ['hang', .5, -.78, 'down', 'fist'], r: ['hang', .5, -.78, 'down', 'fist'] } }
  };

  // background people: seated, working, exercising
  const both = a => ({ l: a, r: a }), lap = ['hang', -.04, .84];
  Object.assign(CT.poses, {
    sit: { sit: 1, arms: both(lap) }, sitphone: { sit: 1, head: [0, 1], arms: { l: lap, r: ['hang', -.16, .44, 'out', 'hold'] }, prop: 'phone' }, sithold: { sit: 1, arms: { l: lap, r: ['hang', .02, .4, 'out', 'hold'] } },
    sitread: { sit: 1, head: [0, 1], arms: { l: ['hang', -.2, .5, 'out', 'fist'], r: ['hang', -.24, .5, 'out', 'hold'] }, prop: 'book' }, read: { head: [0, 1], arms: { l: ['hang', -.2, .46, 'out', 'fist'], r: ['hang', -.24, .46, 'out', 'hold'] }, prop: 'book' },
    clip: { hip: [1, 0], arms: { l: ['hang', -.16, .5, 'out', 'fist'], r: ['hang', -.22, .5, 'out', 'hold'] }, prop: 'clipboard' }, tray: { hip: [-1.5, 0], feet: { l: [0, 0], r: [2, 0] }, arms: { l: ['hang', .2, .95], r: ['hang', .42, .06, 'down', 'hold'] }, prop: 'tray' },
    wipeA: { arms: { l: ['hang', .06, .74], r: ['hang', .26, .6] } }, wipeB: { chest: [-1, 0], head: [-1, 0], arms: { l: ['hang', .1, .72], r: ['hang', -.34, .64] } }, behind: { arms: both(['hang', .06, .8, 'out', 'fist']) },
    runA: { feet: { l: [0, -10], r: [0, 0] }, arms: { l: ['hang', .16, .36, 'out', 'fist'], r: ['hang', .2, .74, 'out', 'fist'] } }, runB: { feet: { l: [0, 0], r: [0, -10] }, arms: { l: ['hang', .2, .74, 'out', 'fist'], r: ['hang', .16, .36, 'out', 'fist'] } },
    curlA: { feet: { l: [-2, 0], r: [2, 0] }, arms: both(['hang', .22, .9, 'out', 'hold']), prop: 'dumbbell' }, curlB: { head: [0, -1], feet: { l: [-2, 0], r: [2, 0] }, arms: both(['hang', .26, .16, 'out', 'hold']), prop: 'dumbbell' },
    bopA: { hip: [-2, 0], chest: [1, 0], head: [1, 1], tilt: 1, arms: { l: ['hang', .3, .5, 'out', 'fist'], r: ['hang', .36, -.3, 'down', 'fist'] } }, bopB: { hip: [2, 0], chest: [-1, 0], head: [-1, 0], tilt: -1, arms: { l: ['hang', .24, .6, 'out', 'fist'], r: ['hang', .3, -.12, 'down', 'fist'] } }
  });

  // poses matching Character v0.6. Extra anchors: head = [half head widths out, head heights down from the crown], mid = arm lengths from the middle of the collarbone.
  const pocket = ['hip', .02, .07, 'out', 'pocket'], onHip = ['hip', .06, -.06, 'out', 'fist'], easy = ['hang', .2, .96];
  Object.assign(CT.poses, {
    relaxed: { hip: [3, 0], chest: [-1.5, 0], head: [-1, 0], tilt: 2, feet: { l: [-1, 0], r: [4, 0] }, arms: { l: ['hang', .16, .96], r: ['hang', .3, .92] } },
    pockets: { hip: [1.5, 0], chest: [-.5, 0], feet: { l: [-2, 0], r: [1, 0] }, arms: both(pocket) },
    lean: { hip: [3, 0], chest: [-2, 0], head: [-2, 0], tilt: 3, feet: { l: [6, 0], r: [-3, 0] }, arms: { l: ['hang', .3, .9], r: pocket } },
    neck: { hip: [-1.5, 0], head: [-1, 1], tilt: -1, feet: { l: [0, 0], r: [2, 0] }, arms: { l: easy, r: ['head', .7, .92, 'out', 'fist'] }, behind: 'r' },
    stretch: { hip: [1, 0], head: [0, 0], feet: { l: [-1, 0], r: [1, 0] }, arms: { l: ['head', .4, .3, 'out', 'fist'], r: ['head', .4, .26, 'out', 'fist'] }, behind: 'lr' },
    crossed: { hip: [1.5, 0], chest: [0, 0], feet: { l: [-3, 0], r: [2, 0] }, arms: { l: ['mid', -.16, .36, 'out', 'tuck'], r: ['mid', -.2, .3, 'out', 'relax'] } },
    think: { hip: [1.5, 0], head: [1, 0], tilt: 1, feet: { l: [-2, 0], r: [1, 0] }, arms: { l: ['mid', -.24, .42, 'out', 'fist'], r: ['head', .34, 1.06, 'down', 'fist'] } },
    hips: { feet: { l: [-2, 0], r: [2, 0] }, arms: both(onHip) },
    power: { chest: [0, -1], head: [0, -2], feet: { l: [-7, 0], r: [7, 0] }, arms: both(['hip', .08, -.08, 'out', 'fist']) },
    chin_up: { hip: [-2.5, 0], chest: [1, 0], head: [2, -2], tilt: -1.5, feet: { l: [-1, 0], r: [4, 0] }, arms: { l: easy, r: onHip } },
    lapels: { hip: [1.5, 0], head: [0, -1], feet: { l: [-3, 0], r: [2, 0] }, arms: both(['mid', .16, .15, 'out', 'fist']) },
    finger_guns: { hip: [-2, 0], chest: [1, 0], head: [2, 0], tilt: 1, feet: { l: [-2, 0], r: [3, 0] }, arms: { l: ['hang', .36, .2, 'down', 'gun'], r: ['hang', .78, .02, 'down', 'gun'] } },
    hair_flip: { hip: [-2.5, 0], chest: [1, 0], head: [-1, 0], tilt: -2, feet: { l: [0, 0], r: [4, 0] }, arms: { l: onHip, r: ['head', 1.2, .16, 'out', 'open'] } },
    flex: { head: [0, 0], feet: { l: [-4, 0], r: [4, 0] }, arms: both(['hang', .46, -.36, 'down', 'fist']) },
    selfie_left: { hip: [2, 0], chest: [-1, 0], head: [-2, 0], tilt: -2, feet: { l: [-2, 0], r: [1, 0] }, arms: { r: easy, l: ['hang', .82, -.5, 'down', 'hold'] }, prop: 'phone' },
    mirror_selfie: { hip: [-2.5, 0], chest: [1, 0], head: [-1, 0], tilt: 1, feet: { l: [0, 0], r: [4, 0] }, arms: { l: ['head', 1.08, .12, 'out', 'open'], r: ['mid', .34, .04, 'out', 'hold'] }, prop: 'phone' },
    phone: { hip: [1.5, 0], head: [1, 1], tilt: 1, feet: { l: [-2, 0], r: [1, 0] }, arms: { l: easy, r: ['mid', .14, .26, 'out', 'hold'] }, prop: 'phone' },
    vlog: { hip: [-1.5, 0], head: [1, 0], tilt: 1, feet: { l: [-1, 0], r: [2, 0] }, arms: { l: ['hang', .5, -.6, 'down', 'open'], r: ['hang', .84, -.14, 'down', 'hold'] }, prop: 'phone' },
    present: { hip: [-1.5, 0], chest: [1, 0], head: [1, 0], tilt: 1, feet: { l: [-1, 0], r: [2, 0] }, arms: { l: ['mid', -.36, .12, 'out', 'open'], r: ['hang', .56, -.12, 'down', 'hold'] }, prop: 'bottle' },
    unboxing: { head: [0, 1], feet: { l: [-1, 0], r: [1, 0] }, arms: both(['mid', .25, .4, 'out', 'fist']), prop: 'parcel' },
    fist_pump: { hip: [-2, 0], chest: [1, 0], head: [0, -1], tilt: 2, feet: { l: [-3, 0], r: [4, 0] }, arms: { l: ['hang', .34, .42, 'out', 'fist'], r: ['hang', .2, -.84, 'out', 'fist'] } },
    jump: { chest: [0, -1], head: [0, -2], feet: { l: [-3, -13], r: [3, -18] }, arms: both(['hang', .56, -.74, 'down', 'open']) },
    clap: { hip: [1, 0], head: [0, 0], feet: { l: [-1, 0], r: [1, 0] }, arms: both(['mid', .035, .28, 'out', 'flat']) },
    blow_kiss: { hip: [-2, 0], chest: [.5, 0], head: [1, 0], tilt: 1, feet: { l: [0, 0], r: [3, 0] }, arms: { l: onHip, r: ['hang', .34, -.28, 'down', 'flat'] }, prop: 'kiss' },
    over_shoulder: { hip: [-2.5, 0], chest: [1, 0], head: [1, 0], tilt: 2, feet: { l: [1, 0], r: [3, 0] }, arms: { l: ['hang', .12, .96], r: ['mid', -.24, .05, 'out', 'relax'] }, turn: 1 },
    collar: { hip: [2, 0], chest: [-1, 0], head: [-1, 0], tilt: 1, feet: { l: [-2, 0], r: [1, 0] }, arms: { l: pocket, r: ['mid', .1, .06, 'out', 'fist'] } },
    shades: { hip: [2, 0], chest: [-1, 0], head: [-1, 1], tilt: 1, feet: { l: [-2, 0], r: [1, 0] }, arms: { l: onHip, r: ['head', 1.14, .62, 'out', 'fist'] } },
    hat_tip: { hip: [-1.5, 0], head: [1, 1], tilt: 1, feet: { l: [-1, 0], r: [2, 0] }, arms: { l: pocket, r: ['head', 1.2, .22, 'out', 'fist'] } },
    heart_hands: { hip: [1, 0], feet: { l: [-1, 0], r: [1, 0] }, arms: both(['head', .62, -.12, 'out', 'relax']), behind: 'lr', prop: 'heart' },
    point: { hip: [-2.5, 0], chest: [1, 0], head: [1, -1], tilt: 2, feet: { l: [-2, 0], r: [4, 0] }, arms: { l: onHip, r: ['hang', .58, -.7, 'down', 'point'] } },
    double_peace: { hip: [1.5, 0], head: [-1, 0], tilt: 1, feet: { l: [-2, 0], r: [1, 0] }, arms: both(['hang', .46, -.5, 'down', 'peace']) },
    salute: { hip: [1, 0], head: [0, -1], feet: { l: [0, 0], r: [0, 0] }, arms: { l: ['hang', .1, .97], r: ['head', 1.02, .3, 'out', 'flat'] } },
    sitwave: { sit: 1, head: [1, 0], tilt: 1, arms: { l: lap, r: ['hang', .56, -.6, 'down', 'open'] } },
    sitrelaxed: { sit: 1, chest: [-2, 1], head: [-4, 3], tilt: 3, arms: { l: ['hang', .3, .84, 'out', 'relax'], r: ['hang', -.02, .86] } },
    sitcrossed: { sit: 1, cross: 1, hip: [1, 0], head: [1, 0], arms: { l: ['mid', .04, .8, 'out', 'relax'], r: ['mid', .02, .76, 'out', 'relax'] } }
  });

  function ik(a, t, l1, l2, side, mode) {
    let dx = t[0] - a[0], dy = t[1] - a[1], d = Math.hypot(dx, dy) || .01; const D = clamp(d, Math.abs(l1 - l2) + .5, (l1 + l2) * .999);
    dx *= D / d; dy *= D / d; const A = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - A * A)), mx = a[0] + dx / D * A, my = a[1] + dy / D * A;
    const p = [mx - dy / D * h, my + dx / D * h], q = [mx + dy / D * h, my - dx / D * h];
    const pick = mode === 'down' ? p[1] > q[1] : mode === 'in' ? p[0] * side < q[0] * side : p[0] * side > q[0] * side;
    return [pick ? p : q, [a[0] + dx, a[1] + dy]];
  }

  CT.solve = function (S, buildId, poseId, t = 0) {
    const P = CT.poses[poseId] || CT.poses.stand, f0 = CT.figure(buildId), B = [f0.sh, f0.waist, f0.hip, f0.limb], u = S.u;
    const br = Math.sin(t * 2.1) > .3 ? 1 : 0, v = k => (P[k] || [0, 0]).map(n => Math.round(n * u));
    const g = { S, u, cx: S.cx, shHw: S.shHw * B[0], chestHw: S.chestHw * lerp(1, B[0], .8) * f0.chest, waistHw: S.waistHw * B[1], hipHw: S.hipHw * B[2], neckHw: S.neckHw * f0.neck, limb: B[3], body: f0.body, flat: f0.flat, fem: f0.fem, behind: P.behind, turn: P.turn, hip: v('hip'), chest: v('chest'), head: v('head'), tilt: (P.tilt || 0) * u, prop: P.prop, hands: {}, arm: {}, leg: {} };
    g.chest[1] += br; g.head[1] += br; g.hip[0] += 0;
    g.armR = S.armR.map(r => r * (f0.arm || lerp(1, B[3], .7))); g.legR = f0.arm ? [S.legR[0] * f0.thigh, S.legR[1] * f0.calf, S.legR[2] * .97] : S.legR.map(r => r * lerp(1, B[3], .7));
    const al = S.arm[0] + S.arm[1];
    for (const s of ['l', 'r']) {
      const side = s === 'l' ? -1 : 1, a = P.arms[s], sh = [S.cx + g.chest[0] + side * (g.shHw - g.armR[0] + .4), S.sh + g.armR[0] - 1 + g.chest[1] - side * g.tilt * .6];
      const hipP = [S.cx + g.hip[0] + side * (g.hipHw + .5), lerp(S.waist, S.hip, .75)];
      const hd = a[0] === 'head', mid = a[0] === 'mid', o = hd ? [S.cx + g.chest[0] + g.head[0], S.head.top + g.head[1]] : mid ? [S.cx + g.chest[0], S.sh + g.chest[1]] : a[0] === 'hip' ? hipP : sh, sway = a[0] === 'hang' && a[2] < 0 && poseId === 'wave' ? Math.sin(t * 7) * .12 : 0;
      let ax = a[1], ay = a[2]; if (S.id === 'chibi' && a[0] === 'hang' && ay < 0) { ax = .74; ay = Math.max(ay, -.46); } // clear the big head
      // hanging arms clear the hips
      if (f0.fem && a[0] === 'hang' && ay > .7 && ax > .1) { const need = g.hip[0] * side + g.hipHw + g.armR[2] + 2.4 * u, have = (sh[0] - S.cx) * side + ax * al; if (have < need) { ax += (need - have) / al; ay = Math.min(ay, Math.sqrt(Math.max(.2, .95 - ax * ax))); } }
      const [el, wr] = ik(sh, hd ? [o[0] + side * ax * S.head.hw, o[1] + ay * S.head.h] : [o[0] + side * (ax + sway) * al, o[1] + ay * al], S.arm[0], S.arm[1], side, a[3] || 'out');
      g.arm[s] = [sh, el, wr]; g.hands[s] = a[4] || 'relax';
      const f = (P.feet && P.feet[s]) || [0, 0], hp = [S.cx + g.hip[0] + side * S.hipX * lerp(1, B[2], .8), S.hip + 1], an = [S.cx + side * (S.hipX + .6 * u) + f[0] * u, S.ankle + f[1] * u];
      if (P.sit) { const up = Math.round((S.ankle - S.hip) * .44), kx = S.cx + side * (S.hipX + 2.6 * u); g.sit = up; g.leg[s] = P.cross && s === 'r' ? [hp, [S.cx + 2 * u, S.hip + up * .16], [S.cx - 15 * u, S.ankle - up - 13 * u]] : [hp, [kx, S.hip + up * .28], [kx + side * .6, S.ankle - up]]; continue; }
      const L = S.ankle - S.hip, kn = [(hp[0] + an[0]) / 2 + (f[1] < 0 ? side * 2 * u : side * .4 * u), lerp(hp[1], an[1], .49)];
      g.leg[s] = [hp, kn, an]; void L;
    }
    return g;
  };
  CT.mix = function (a, b, t) { // blend two solved skeletons
    const m = (x, y) => typeof x === 'number' ? lerp(x, y, t) : Array.isArray(x) ? x.map((v, i) => m(v, y[i])) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).map(k => [k, k === 'S' ? x.S : m(x[k], y[k])])) : (t < .5 ? x : y);
    const g = m(a, b); for (const k of ['hip', 'chest', 'head']) g[k] = g[k].map(Math.round); return g;
  };
  if (typeof module !== 'undefined') module.exports = CT;
})(typeof globalThis !== 'undefined' ? globalThis : window);

// CT modular rig - facial features. Hand-placed pixel grids, one set per style.
// Grids are written for the screen-right eye, inner corner on the left; the left eye is mirrored.
// K lash  W white  w shaded white  H catchlight  P pupil  I iris  i iris light  d/D skin shadow
// M mouth line  L lip  l lip light  T teeth  R tongue
(function (root) {
  const CT = root.CTRig;
  const g = s => s.trim().split(/\s+/);
  const EYES = {
    studio: {
      round: g('.KKKKK. KWHPPWK .WPPPW. .WIiIW. ..ddd..'), almond: g('..KKKK. KKHPPWK .WPPIWK ..Iii.. ...dd..'), cat: g('.....KK .KKKKK. KWHPPK. .WPIiW. ..ddd..'),
      sleepy: g('....... KKKKKKK .WPPPWK ..IiI.. ..ddd..'), droopy: g('KK..... .KKKKKK ..HPPWK ..WIIK. ...dd..'), doe: g('.KKKKKK KWHPPWK .WHPPWK .WPIIW. ..iii..'),
      monolid: g('....... ..KKKKK .KHPPWK ..WPIW. .......'), closed: g('....... ....... K.....K .KKKKK. .......'), happy: g('....... ..KKK.. .K...K. K.....K .......'), wide: g('.KKKKK. KWWWWWK KWHPPWK KWPPPWK .KWWWK.')
    },
    chibi: {
      round: g('.KKKK. KPPPPK KHHPPK KHPPPK KPPIIK KPIiiK .KiiK.'), almond: g('...... .KKKKK KPPPPK KHHPPK KHPIIK .PIiK. ..KK..'), cat: g('.....K .KKKK. KPPPPK KHHPPK KHPIIK KPIiiK .KKKK.'),
      sleepy: g('...... ...... KKKKKK KPPPPK KHPPIK KPIiiK .KKKK.'), droopy: g('KK.... KKKKK. KPPPKK KHHPPK KHPIIK .PIiK. ..KK..'), doe: g('.KKKKK KPPPPK KHHPPK KHHPPK KPPIHK KIiiiK .KiiK.'),
      monolid: g('...... ...... .KKKKK KHPPPK KHPIIK .PIiK. ......'), closed: g('...... ...... ...... ...... K....K .KKKK. ......'), happy: g('...... ...... ..KK.. .K..K. K....K ...... ......'), wide: g('.KKKK. KWWWWK KWWWWK KWHPWK KWPPWK KWWWWK .KKKK.')
    },
    neon: {
      round: g('.KKKK. .WPPW. ..PP..'), almond: g('.KKKKK KWPPW. ......'), cat: g('....KK KKKKK. .WPP..'), sleepy: g('...... KKKKKK ..PPW.'), droopy: g('KK.... .KKKKK ..WPPK'), doe: g('.KKKKK KWPPWK .WPPW.'), monolid: g('...... .KKKKK .WPPK.'),
      closed: g('...... KKKKKK ......'), happy: g('..KK.. KK..KK ......'), wide: g('.KKKK. KWPPWK .WPPW.')
    }
  };
  const BROWS = { soft: [[1, 0, 0, 0, 1], 1], arched: [[0, 0, -1, -1, 0, 1], 1], thick: [[1, 0, 0, 0, 1, 1], 2], flat: [[0, 0, 0, 0, 0, 0], 1], bold: [[0, 0, 0, -1, -1, 0], 2], thin: [[1, 0, 0, 1], 1], sharp: [[1, 1, 0, -1, -1, 0], 2] };
  const MOUTH = {
    studio: { calm: g('.MMMM. ..LL..'), smile: g('M....M .MMMM. ..LL..'), grin: g('MMMMMMMM .TTTTTT. ..LLLL..'), open: g('MMMMMM MTTTTM .MRRM. ..LL..'), o: g('.LL. LMML LMML .LL.'), smirk: g('.....M MMMMM. ..LL..'), frown: g('..LL.. .MMMM. M....M'), pout: g('.LL. MMMM .LL.'), kiss: g('.LLL. LMMML .LLL.'), flat: g('MMMMMM'), tongue: g('MMMMMM .MRRM. ..RR..') },
    chibi: { calm: g('MM'), smile: g('M..M .MM.'), grin: g('MMMMMM .TTTT.'), open: g('MMMM MRRM .RR.'), o: g('MM MM'), smirk: g('...M MMM.'), frown: g('.MM. M..M'), pout: g('.LL. .MM.'), kiss: g('LL MM LL'), flat: g('MMMM'), tongue: g('MMMM .RR.') },
    neon: { calm: g('.MMMM. ..LL..'), smile: g('M....M .MMMM.'), grin: g('MTTTTM .LLLL.'), open: g('MTTTTM .MMMM. ..LL..'), o: g('LMML LMML'), smirk: g('.....M .MMMM.'), frown: g('.MMMM. M....M'), pout: g('.LL. MMMM .LL.'), kiss: g('LLL LML LLL'), flat: g('MMMMM'), tongue: g('MMMMMM ..RR..') }
  };
  const FULL = { studio: { top: '..L..L..', up: '.LLLLLL.', low: '..LlLL..' }, chibi: { low: '.LL.' }, neon: { up: '.LLLL.', low: '.LLLL.' } };
  const NOSE = { studio: { button: g('.dd. D..D'), straight: g('.d.. .d.. .DD.'), wide: g('..dd.. D.dd.D'), snub: g('.hh. .DD.') }, chibi: { button: g('dd'), straight: g('d. dd'), wide: g('dddd'), snub: g('hh dd') }, neon: { button: g('.dd.'), straight: g('..d. ..d. .dd.'), wide: g('dddd'), snub: g('..d. .dd.') } };
  CT.expressions = {
    calm: { eyes: 'open', brow: [0, 0], mouth: 'calm' }, happy: { eyes: 'happy', brow: [-1, 0], mouth: 'grin', blush: 1 }, smile: { eyes: 'open', brow: [0, 0], mouth: 'smile' },
    hyped: { eyes: 'open', brow: [-1, 0], mouth: 'open', blush: 1 }, smug: { eyes: 'half', brow: [0, 0, 1], mouth: 'smirk' }, shocked: { eyes: 'wide', brow: [-2, 0], mouth: 'o' },
    sad: { eyes: 'half', brow: [0, -1], mouth: 'frown' }, angry: { eyes: 'half', brow: [1, 1], mouth: 'frown' }, wink: { eyes: 'wink', brow: [-1, 0], mouth: 'smile' }, pout: { eyes: 'open', brow: [0, -1], mouth: 'pout' }, silly: { eyes: 'wink', brow: [-1, 0], mouth: 'tongue' }, asleep: { eyes: 'closed', brow: [0, 0], mouth: 'calm' },
    kiss: { eyes: 'closed', brow: [-1, 0], mouth: 'kiss', blush: 1 }, bored: { eyes: 'half', brow: [0, 0], mouth: 'flat' }, neutral: { eyes: 'open', brow: [0, 0], mouth: 'flat' }
  };
  CT.faceOptions = { eyes: ['round', 'almond', 'cat', 'sleepy', 'droopy', 'doe', 'monolid'], brows: Object.keys(BROWS), nose: Object.keys(NOSE.studio), lips: ['natural', 'full'], shape: ['oval', 'round', 'square', 'heart'], beard: ['none', 'stubble', 'mustache', 'goatee', 'soul_patch', 'beard'], marks: ['none', 'freckles', 'mole', 'blush', 'bandage', 'stars'], liner: ['none', 'thin', 'wing'], glasses: ['none', 'round', 'square', 'shades', 'cateye', 'aviator', 'tiny', 'visor', 'heart'] };
  // face.marks is one id or a list of ids, so freckles and a mole can show together
  CT.hasMark = (f, id) => Array.isArray(f.marks) ? f.marks.includes(id) : f.marks === id;

  CT.headPoly = (shape, ox, oy, hw, h, grow = 0) => {
    const J = { oval: [[.99, .52], [.84, .77], [.46, .95]], round: [[1, .55], [.92, .78], [.54, .96]], square: [[.99, .54], [.89, .81], [.56, .98]], heart: [[.98, .48], [.74, .74], [.34, .94]] }[shape] || [];
    const r = [[.5, .015], [.84, .12], [1, .32], ...J], pts = [[0, -.035], ...r, [0, 1.01], ...r.slice().reverse().map(p => [-p[0], p[1]])];
    return pts.map(([a, b]) => [ox + a * (hw + grow), oy + b * h]);
  };

  CT.drawFace = function (F, c, G, expr, blink) {
    const S = F.S, id = S.id, f = c.face, E = CT.expressions[expr] || CT.expressions.calm, cx = S.cx + G.chest[0] + G.head[0] + (G.look || 0), dy = G.head[1];
    const skin = F.ramp(c.skin), ink = F.ramp('#2a1830'), white = F.ramp('#fbf6f2'), iris = F.ramp(f.iris), lip = F.ramp(f.lipColor || c.skin), hair = F.ramp(f.browColor || c.hair.color), natural = !f.lipColor;
    const eyeMap = { K: [ink, id === 'studio' ? 1 : 1], W: [white, 3], w: [white, 2], H: [white, 3], P: [iris, id === 'neon' ? 2 : 1], I: [iris, 3], i: [iris, 5], d: [skin, 2], D: [skin, 1] };
    if (id === 'neon') eyeMap.P = [iris, 1];
    // marks under features
    const mk = id => CT.hasMark(f, id), ex = S.eye.x, ew = S.eye.w, ey = S.eye.y + dy, pink = F.ramp('#ef7285'), both = (x, y, r, l, s) => { F.put(cx + x, y, r, l, s); F.put(cx - 1 - x, y, r, l, s); };
    if (mk('blush') || E.blush) { const y = ey + S.eye.h + (id === 'neon' ? 1 : 0); for (let i = 0; i < (id === 'neon' ? 3 : 4); i++) { both(ex + ew - 4 + i, y, pink, id === 'chibi' ? 4 : 3, 'marks'); } if (id === 'studio') for (let i = 0; i < 2; i++) both(ex + ew - 3 + i, y + 1, pink, 4, 'marks'); }
    if (mk('freckles')) [[ex, 0], [ex + 2, 1], [ex + 4, 0], ...(id === 'studio' ? [[ex + 1, 2], [ex + 5, 1]] : [])].forEach(([x, y]) => both(x, ey + S.eye.h + y + (id === 'neon'), skin, 1, 'marks'));
    // nose
    const n = NOSE[id][f.nose] || NOSE[id].button; F.grid(n, cx - (n[0].length >> 1), S.noseY + dy, { d: [skin, 2], D: [skin, 1], h: [skin, 5] }, 'nose');
    // beard
    const b = f.beard, my = S.mouthY + dy, hd = F.ramp(c.hair.color), bl = id === 'neon' ? 2 : 2;
    if (b && b !== 'none') {
      const top = S.head.top + dy, hh = S.head.h, hw = S.head.hw;
      const inHead = (x, y) => F.has(x, y) && F.rp[y * F.W + x] === skin && F.lv[y * F.W + x] > 0;
      for (let y = top; y < top + hh + 1; y++) for (let x = Math.floor(cx - hw - 1); x < cx + hw + 1; x++) {
        if (!inHead(x, y)) continue; const a = Math.abs(x + .5 - cx) / hw, v = (y - top) / hh, m = (my - top) / hh;
        const full = v > m - .07 + .0 * a && (v > m - .02 || a > .3) || (a > .78 && v > .56), gt = a < .3 && v > m + .09, mu = Math.abs(v - (m - .055 + a * .12)) < .045 && a < .42, sp = a < .17 && v > m + .085 && v < m + .17;
        if (b === 'stubble' && full && (x + y) % 2 === 0) F.put(x, y, skin, 1, 'beard');
        if ((b === 'beard' && full) || (b === 'goatee' && (gt || mu)) || (b === 'soul_patch' && sp) || (b === 'mustache' && mu)) F.put(x, y, hd, a > .6 ? bl : 3, 'beard');
      }
    }
    // mouth
    let m = MOUTH[id][E.mouth]; const mm = { M: [natural ? skin : lip, natural ? (id === 'studio' ? 0 : 1) : 1], L: [natural ? F.ramp('#d4656c') : lip, natural && id !== 'studio' ? 3 : 3], l: [lip, 5], T: [white, 3], R: [pink, 3] };
    if (natural) { mm.L = [skin, f.lips === 'full' ? 1 : 2]; mm.l = [skin, 3]; mm.M = [skin, id === 'studio' ? 0 : 1]; }
    const ctr = (r, y) => F.grid([r], cx - (r.length >> 1), y, mm, 'lips');
    m.forEach((r, i) => ctr(r, my + i));
    if (f.lips === 'full' && ['calm', 'smile', 'smirk', 'grin', 'open'].includes(E.mouth)) { const q = FULL[id]; if (q.up && E.mouth === 'calm') ctr(q.up, my - 1); else if (q.up) ctr('..LL..', my - 1 + (E.mouth !== 'grin' && E.mouth !== 'open')); if (E.mouth === 'calm' && q.low) ctr(q.low, my + 1); }
    // eyes, with eyeshadow underneath and liner on top
    const sc = f.shadow && F.ramp(f.shadow); if (sc) { const y = ey + (id === 'chibi' ? 1 : 0); for (let i = 1; i < ew + 1; i++) { if (id !== 'neon' || i > 1) both(ex + i - 1, y - 1, sc, 3, 'makeup'); both(ex + i, y, sc, i > ew - 2 ? 2 : 3, 'makeup'); } }
    const draw = (side) => {
      let st = E.eyes; if (blink && ['open', 'half', 'wide'].includes(st)) st = 'closed'; if (st === 'wink') st = side > 0 ? 'happy' : 'open';
      const set = S.eyes || EYES[id]; let grid = set[st] || set[f.eyes] || set.round;
      if (st === 'half' && id !== 'neon') { const k = grid.findIndex(r => r.replace(/\./g, '').length > 3), cut = id === 'chibi' ? 2 : 1; grid = grid.map((r, i) => i < k + cut ? '.'.repeat(r.length) : i === k + cut ? (id === 'chibi' ? 'KKKKKK' : '.KKKKK.') : r); }
      F.grid(grid, cx + ex, ey, eyeMap, 'eyes', side < 0 ? cx : undefined);
    }; draw(1); draw(-1);
    if (f.liner && f.liner !== 'none') { const e = ex + ew - 1, y = ey + (id === 'chibi' ? 2 : 1); both(e, y, ink, 1, 'makeup'); both(e - 1, y - 1, ink, 1, 'makeup'); if (f.liner === 'wing') { both(e + 1, y - 1, ink, 1, 'makeup'); if (id !== 'neon') both(e + 1, y - 2, ink, 1, 'makeup'); } }
    // brows
    const [bx, th] = BROWS[f.brows] || BROWS.soft, len = id === 'studio' ? 6 : 5; let arr = bx.slice(0, len); if (id !== 'studio') arr = arr.map(v => Math.min(1, Math.max(-1, v)));
    for (const side of [1, -1]) arr.forEach((o, i) => {
      const tl = E.brow[1] * (i < arr.length / 2 ? 1 : 0), up = E.brow[2] && side > 0 ? -1 : 0, y = S.browY + dy + o + (E.brow[0] < 0 && id !== 'studio' ? -1 : E.brow[0]) + tl + up, x = ex + 1 + i - (id === 'chibi' ? 0 : 0);
      for (let k = 0; k < (id === 'studio' ? th : 1 + (th > 1 ? 1 : 0)); k++) F.put(side > 0 ? cx + x : cx - 1 - x, y + k, hair, f.brows === 'thin' ? 2 : id === 'neon' ? 2 : 1, 'brows');
    });
    if (mk('mole')) F.put(cx + ex + (id === 'studio' ? 3 : 2), S.mouthY + dy - 1, skin, 0, 'marks');
    if (mk('bandage')) { const p = F.ramp('#ffffff'), q = F.ramp('#ef8f7a'); for (let i = -3; i < 3; i++) { F.put(cx + i, S.noseY + dy - 1, p, i === -1 || i === 0 ? 2 : 3, 'marks'); if (id !== 'neon') F.put(cx + i, S.noseY + dy, i === -1 || i === 0 ? q : p, 3, 'marks'); } }
    if (mk('stars')) { const s = F.ramp('#ffd34d'), y = ey + S.eye.h + 1; for (const [x, o] of [[ex + ew - 3, 0], [ex + ew - 1, id === 'neon' ? 0 : 2]]) { both(x, y + o, s, 3, 'marks'); if (id === 'studio') { both(x - 1, y + o, s, 3, 'marks'); both(x, y + o - 1, s, 4, 'marks'); } } }
  };

  CT.drawGlasses = function (F, c, G) {
    const t = c.glasses.id; if (!t || t === 'none') return; const S = F.S, id = S.id, cx = S.cx + G.chest[0] + G.head[0] + (G.look || 0), ey = S.eye.y + G.head[1], fr = F.ramp(c.glasses.color), e = S.eye, white = F.ramp('#ffffff');
    const x0 = e.x - (id === 'chibi' ? 1 : 1), x1 = e.x + e.w, y0 = ey - (id === 'neon' || (t === 'heart' && id === 'studio') ? 1 : 0), y1 = ey + e.h + (id === 'chibi' ? 0 : id === 'neon' ? 1 : 1), my = (y0 + y1) / 2, mx = (x0 + x1) / 2, put = (x, y, l, r = fr) => { F.put(cx + x, y, r, l, 'glasses'); F.put(cx - 1 - x, y, r, l, 'glasses'); };
    const tinted = ['shades', 'visor', 'heart', 'cateye', 'aviator', 'tiny'].includes(t);
    if (t === 'visor') { const w = Math.ceil(S.head.hw) + 1; for (let y = y0; y <= y1 - 1; y++) for (let x = -w; x < w; x++) { const s = (x + w + (y - y0) * 1.0) / (2 * w); F.put(cx + x, y, fr, y === y0 ? (S.outline ? 0 : 1) : y === y1 - 1 ? 1 : (s > .2 && s < .34) || (s > .4 && s < .46) ? 5 : 3, 'glasses'); } return; }
    const inside = (x, y) => {
      const a = (x - mx) / ((x1 - x0) / 2 + .5), b = (y - my) / ((y1 - y0) / 2 + .5);
      if (t === 'round') return a * a + b * b <= 1.12; if (t === 'heart') return b < -.1 ? (Math.abs(Math.abs(a) - .5) < .5 && !(b < -.7 && Math.abs(a) < .25)) : Math.abs(a) < 1.05 - (b + .1) * .95;
      if (t === 'tiny') return a * a * .9 + (b * 1.75) ** 2 <= 1; if (t === 'aviator') return b < -.1 || Math.abs(a - .1) < 1.1 - (b + .1) * .55; if (t === 'cateye') return b < 0 ? a > -.95 + (b < -.6 ? .5 : 0) : Math.abs(a + .05) < 1.05 - b * .5;
      if (t === 'shades') return b < .2 || Math.abs(a) < 1.15 - (b - .2) * .6; return !(Math.abs(a) > .8 && Math.abs(b) > .85 && false);
    };
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inside(x, y)) continue; const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1) || x === x0 || x === x1 || y === y0 || y === y1;
      if (edge) put(x, y, tinted ? (S.outline ? 1 : 2) : y === y0 ? 3 : 2); else if (tinted) put(x, y, 3);
    }
    if (tinted) for (const s of [0, 1]) for (let k = 0; k < (id === 'neon' ? 2 : 3); k++) { const x = (s ? cx + x0 + 2 : cx - x1 + 1) + 2 - k, y = y0 + 1 + k; if (F.sl[y * F.W + x] === 'glasses') F.put(x, y, fr, 5, 'glasses'); }
    if (t === 'cateye') { put(x1 + 1, y0, 2); put(x1 + 1, y0 - 1, 2); put(x1, y0 - 1, 2); } if (t === 'aviator') for (let x = 0; x < x0; x++) put(x, y0, 3);
    const by = y0 + (t === 'tiny' ? 2 : id === 'chibi' ? 2 : 1); for (let x = 0; x < x0; x++) put(x, by, 2); for (let x = x1 + 1; x < S.head.hw; x++) put(x, by, 2);
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

// CT modular rig - hairstyles described as data, with front, back, head-turn and side-walk shapes for each.
// Front shapes: x in half head widths from the middle, y as a fraction of head height (0 top, 1 chin).
// Side shapes: x in pixels from the head centre, facing right; y as above. Functions receive the walk sway.
//   fade   shaved sides (hair blended with skin)      f / fc  front outline / curl circles      s  strand lines
//   b / bc shape or circles behind the head           bun     buns [x, y, rx, ry], hidden under hats
//   rope   hanging braids or locs {back, front, r, step}         tie  hair ties in the second colour
//   sp sc ss sb sbun srope stie   the same parts in side view        low  how far the back of the hair reaches
(function (root) {
  const CT = root.CTRig;
  const CAP = [[-1.06, .5], [-1.12, .24], [-.86, -.04], [-.4, -.13], [0, -.15], [.4, -.13], [.86, -.04], [1.12, .24], [1.06, .5]];
  const BACK = [[.95, .42], [.84, .26], [.46, .17], [0, .15], [-.46, .17], [-.84, .26], [-.95, .42]], PART = [[.95, .52], [.84, .34], [.46, .22], [.02, .07], [-.46, .22], [-.84, .34], [-.95, .52]];
  const SCAP = [[9.9, .27], [11, .1], [7.5, -.08], [0, -.15], [-8.5, -.08], [-12.6, .2], [-12.2, .5], [-7.5, .8], [-4.6, .74], [-3.6, .48], [.4, .46], [1.4, .56], [3.2, .5], [4.2, .34], [7, .27]];
  const SLICK = [[8.6, .2], [8.4, .02], [5, -.14], [-1, -.2], [-8.5, -.12], [-12.8, .18], [-12.4, .5], [-7.5, .8], [-4.6, .74], [-3.6, .48], [.4, .46], [1.4, .54], [2.8, .44], [4, .28], [6, .2]];
  const both = l => l.flatMap(([x, ...r]) => [[-x, ...(r.length === 3 ? [r[0], -r[1], r[2]] : r)], [x, ...r]]); // 4 numbers = a rope, whose end is mirrored too
  const H = CT.hairX = {
    pixie: { f: [[-1.04, .64], [-1.16, .3], [-1.02, -.02], [-.55, -.2], [.1, -.24], [.75, -.14], [1.12, .1], [1.14, .45], [1.02, .74], [.9, .52], [.84, .4], [.45, .42], [-.1, .36], [-.5, .2], [-.74, .26], [-.86, .46], [-.92, .66]], s: [[2, [[-.5, .06], [0, .08], [.62, .3]]], [1, [[-.3, -.1], [.4, 0], [.96, .32]]], [2, [[-.6, .04], [-.95, .34]]]], b: [[-1, .4], [-.98, .92], [-.4, 1.02], [.4, 1.02], [.98, .92], [1, .4]], low: 1,
      sp: [[10.4, .42], [12.8, .12], [9, -.14], [1, -.24], [-8.5, -.12], [-12.8, .2], [-12.2, .6], [-9.4, .94], [-5.8, .9], [-4.6, .62], [-3.4, .44], [.2, .46], [1.6, .72], [3, .62], [3.8, .42], [7, .4]], ss: [[2, [[-6, .02], [2, .08], [9, .3]]], [1, [[-9, .2], [-7, .6]]], [2, [[0, -.12], [7, .02], [10, .18]]]] },
    crop: { fade: 1, sharp: 1, f: [[-1.02, .3], [-1.08, .14], [-.9, -.08], [-.56, -.17], [-.44, -.26], [-.2, -.17], [.02, -.27], [.22, -.18], [.46, -.25], [.6, -.15], [.9, -.08], [1.08, .14], [1.02, .3], [.84, .2], [.66, .33], [.5, .21], [.3, .33], [.1, .22], [-.12, .32], [-.32, .21], [-.52, .32], [-.7, .2], [-.86, .24]], s: [[2, [[-.5, -.1], [-.56, .16]]], [2, [[0, -.12], [-.04, .18]]], [1, [[.5, -.1], [.54, .16]]]],
      sp: [[10.6, .34], [9.4, .22], [11.4, .08], [8.4, -.06], [6.4, -.2], [3, -.15], [.4, -.26], [-3, -.16], [-6, -.23], [-8.6, -.08], [-12.4, .12], [-11, .32], [-6, .26], [0, .24], [4, .2], [8, .3]], ss: [[2, [[-4, -.08], [-5, .16]]], [2, [[2, -.1], [3, .14]]]] },
    undercut: { fade: 1, f: [[-.84, .2], [-1, 0], [-.6, -.2], [.1, -.3], [.8, -.2], [1.24, .06], [1.26, .42], [1.06, .56], [.92, .36], [.5, .32], [0, .2], [-.5, .12]], s: [[2, [[-.62, .02], [0, .02], [.7, .22]]], [1, [[-.4, -.12], [.3, -.1], [1.04, .26]]]],
      sp: [[10.6, .42], [13.6, .1], [11, -.14], [4, -.28], [-5, -.22], [-11.6, -.02], [-12.6, .2], [-6, .22], [0, .18], [5, .26], [8, .34]], ss: [[2, [[-8, .04], [1, -.1], [10, .1]]], [1, [[-5, .16], [3, .06], [9.6, .26]]]] },
    big_curls: { tex: 1, fc: [[-.95, .2, .4], [-.8, -.06, .46], [-.32, -.2, .5], [.2, -.22, .5], [.66, -.1, .46], [1, .12, .42], [-.5, .1, .38], [0, .06, .4], [.5, .1, .38], ...both([[1.24, .44, .38], [1.3, .74, .36], [1.16, 1.02, .34]])], bc: both([[1.2, .3, .56], [1.5, .64, .58], [1.62, 1, .6], [1.46, 1.36, .54], [.94, 1.5, .5], [.4, 1.3, .6]]), low: 1.1,
      sc: [[9.4, .14, 4], [6.4, -.06, 4.8], [1, -.18, 5.2], [-5, -.14, 5.2], [-10, .04, 5], [-13, .3, 5], [4.4, .12, 3.8], [-1, .12, 4.6], [-6, .4, 5], [-3.6, .72, 4.4], [.6, .46, 3], [-3, 1.02, 4]], sbc: w => [[-11, .5, 6], [-14 - w * .5, .8, 6.4], [-13 - w, 1.14, 6.4], [-9.6 - w, 1.44, 5.6], [-5, 1.24, 5.6], [-7, .9, 6]] },
    curly_fade: { fade: 1, tex: 1, fc: [[-.76, .02, .32], [-.4, -.15, .4], [.08, -.2, .44], [.52, -.13, .38], [.82, .04, .3], [-.34, .1, .34], [.14, .12, .36], [.56, .13, .3], [-.7, .15, .24]],
      sc: [[8.6, .1, 3], [6, -.06, 4], [1, -.16, 4.4], [-4.6, -.14, 4.4], [-9, .02, 3.8], [4, .1, 3.4], [-1, .06, 4], [-6, .1, 3.6]] },
    two_block: { fade: 1, f: [[-1.12, .4], [-1.16, .1], [-.9, -.12], [-.4, -.23], [0, -.21], [.4, -.23], [.9, -.12], [1.16, .1], [1.12, .4], [.9, .42], [.7, .33], [.42, .38], [.16, .24], [0, .14], [-.18, .25], [-.46, .38], [-.72, .33], [-.9, .42]], s: [[1, [[0, -.18], [0, .12]]], [2, [[-.12, 0], [-.6, .14], [-.8, .34]]], [1, [[.12, 0], [.6, .14], [.8, .34]]]],
      sp: [[10.2, .42], [12.2, .12], [8.6, -.12], [0, -.22], [-8.6, -.12], [-12.8, .14], [-12.2, .38], [-6, .4], [0, .36], [5, .34], [8, .38]], ss: [[2, [[2, -.1], [7, .08], [8.6, .3]]], [2, [[-2, -.08], [-5, .3]]], [1, [[-7, -.02], [-9.6, .32]]]] },
    slick: { f: [[-1.02, .5], [-1.08, .2], [-.86, -.1], [-.4, -.22], [0, -.25], [.4, -.22], [.86, -.1], [1.08, .2], [1.02, .5], ...BACK], s: [-.62, -.32, 0, .34, .64].map(a => [a > .3 ? 1 : 2, [[a * 1.1, .16], [a * .9, -.04], [a * .7, -.2]]]),
      sp: SLICK, ss: [[2, [[6, .08], [0, -.06], [-9, .08]]], [2, [[4, .24], [-3, .12], [-11, .3]]], [1, [[-3, .4], [-10, .5]]]] },
    quiff: { fade: 1, f: [[-.9, .24], [-1.08, .02], [-.98, -.26], [-.4, -.46], [.3, -.52], [.96, -.46], [1.24, -.28], [1.02, -.1], [1.04, .08], [.86, .24], [.46, .16], [0, .14], [-.46, .16]], s: [[2, [[-.6, .1], [-.5, -.16], [0, -.34]]], [2, [[-.1, .1], [.06, -.14], [.6, -.32]]], [1, [[.44, .12], [.6, -.06], [1.02, -.22]]]],
      sp: [[8.6, .2], [13, -.04], [14.4, -.3], [9, -.48], [2, -.4], [-5, -.24], [-11.6, -.02], [-12.6, .2], [-6, .22], [0, .18], [5, .16]], ss: [[2, [[7, .1], [8, -.14], [4, -.3]]], [1, [[2, .1], [2, -.12], [-4, -.14]]], [2, [[-3, .12], [-9, .06]]]] },
    side_part: { f: [[-1.03, .5], [-1.1, .2], [-.92, -.06], [-.5, -.17], [.1, -.22], [.72, -.14], [1.1, .08], [1.12, .32], [1.03, .5], [.93, .44], [.8, .3], [.3, .22], [-.26, .1], [-.46, .06], [-.72, .2], [-.9, .34], [-.94, .48]], s: [[1, [[-.46, -.14], [-.46, .06]]], [2, [[-.4, -.04], [.2, .04], [.82, .24]]], [2, [[-.54, -.02], [-.9, .24]]], [1, [[-.2, -.14], [.5, -.06], [1, .18]]]],
      sp: [[9.8, .32], [11.8, .1], [8, -.12], [0, -.2], [-8.5, -.1], [-12.6, .2], [-12, .52], [-7.5, .8], [-4.6, .74], [-3.6, .48], [.4, .46], [1.4, .56], [3.2, .5], [4.4, .32], [7, .28]], ss: [[2, [[-6, -.02], [2, .04], [9, .22]]], [1, [[-9, .12], [-2, .24], [3, .34]]]] },
    box_braids: { f: [...CAP, ...PART], s: [[1, [[0, -.14], [0, .06]]], [1, [[-.4, -.1], [-.56, .18]]], [1, [[.4, -.1], [.56, .18]]], [2, [[-.72, -.02], [-.94, .3]]], [1, [[.72, -.02], [.94, .3]]]], rope: { r: 1.15, step: 3, back: [-1.34, -1.1, -.84, -.58, -.3, 0, .3, .58, .84, 1.1, 1.34].map((a, i) => [a * .84, .4, a, 2.3 + (i * 5 % 4) * .08]), front: both([[.98, .42, 1.14, 2], [1.12, .4, 1.38, 1.84]]) },
      sp: SCAP, ss: [[1, [[4, -.1], [5.6, .2]]], [1, [[0, -.13], [-.4, .36]]], [1, [[-4, -.12], [-5, .5]]], [1, [[-8, -.04], [-9, .6]]]], srope: w => [[-12, .4, -14 - w * 2, 2.3], [-10, .5, -11.6 - w * 2, 2.36], [-8, .6, -9 - w * 2, 2.28], [-6, .6, -6.6 - w * 1.6, 2.32]], sropef: w => [[-3.4, .5, -4 - w * 1.4, 2.06], [-1, .5, -1 - w, 1.9]] },
    chignon: { bun: [[.34, -.24, .6, .24]], f: [...CAP, [.95, .48], [.86, .33], [.5, .33], [.05, .27], [-.38, .13], [-.7, .22], [-.88, .34], [-.95, .48]], s: [[2, [[-.4, .02], [.3, .16], [.86, .28]]], [1, [[-.2, -.08], [.5, 0], [1, .24]]], [2, [[-.5, .04], [-.96, .32]]]], wisps: [[-1, .46, -1.1, .98], [1, .46, 1.08, .92]], tie: [[-.06, -.2, 2.6, 1.5]],
      sp: [[9.9, .34], [11, .1], [7.5, -.08], [0, -.15], [-8.5, -.08], [-12.6, .2], [-12, .5], [-7.5, .74], [-4.6, .7], [-3.6, .48], [.4, .46], [1.6, .9], [2.6, .84], [3.4, .46], [5, .34], [7.4, .3]], sbun: [[-13, .22, 5.8, 5.6]], ss: [[2, [[8, .1], [0, .04], [-9, .18]]], [2, [[4, .3], [-3, .26], [-11, .34]]]], stie: [[-9.4, .14, 1.4, 2.6]] },
    man_bun: { bun: [[0, -.28, .38, .17]], f: [...CAP, ...BACK], s: [-.6, -.3, 0, .32, .62].map(a => [a > .3 ? 1 : 2, [[a * 1.1, .16], [a * .8, .02], [a * .3, -.14]]]), tie: [[0, -.17, 3, 1.2]],
      sp: SLICK, sbun: [[-10.6, -.16, 4.2, 4]], ss: [[2, [[6, .08], [0, -.04], [-8, -.04]]], [2, [[4, .24], [-3, .1], [-9.6, .02]]], [1, [[-4, .46], [-10, .16]]]], stie: [[-8.4, -.06, 1.3, 2]] },
    afro_puff: { puff: [0, -.43, 1.26, .38], f: [...CAP, ...BACK], s: [-.6, -.3, 0, .32, .62].map(a => [a > .3 ? 1 : 2, [[a * 1.1, .16], [a * .8, .02], [a * .4, -.14]]]), tie: [[0, -.15, 8, 1.7]],
      sp: SLICK, spuff: [-5, -.4, 13, .37], ss: [[2, [[6, .08], [0, -.04], [-6, -.1]]], [2, [[4, .24], [-3, .1], [-9, 0]]], [1, [[-4, .46], [-10, .16]]]], stie: [[-4.4, -.13, 7, 1.8]] },
    hime: { sharp: 1, f: [[-1.12, .24], [-.96, 0], [-.6, -.1], [0, -.16], [.6, -.1], [.96, 0], [1.12, .24], [1.26, .5], [1.28, 1.04], [.9, 1.04], [.9, .34], [-.9, .34], [-.9, 1.04], [-1.28, 1.04], [-1.26, .5]], s: [[2, [[-.5, .02], [-.54, .34]]], [2, [[0, 0], [0, .34]]], [1, [[.5, .02], [.54, .34]]], [1, [[-.9, .1], [-.9, .34]]], [2, [[-1.08, .4], [-1.1, 1]]], [1, [[1.08, .4], [1.1, 1]]]], b: [[-1, 0], [-1.3, .5], [-1.4, 2.4], [1.4, 2.4], [1.3, .5], [1, 0]], bs: [[1, [[-1.1, 1], [-1.14, 2.4]]], [2, [[-.6, 1.2], [-.6, 2.4]]], [2, [[0, 1.2], [0, 2.4]]], [1, [[.6, 1.2], [.6, 2.4]]], [1, [[1.1, 1], [1.14, 2.4]]]],
      sp: [[10.4, .34], [11.2, .1], [7.5, -.08], [0, -.15], [-8.5, -.08], [-12.6, .2], [-14, .7], [-12.6, 1.1], [-3, 1.1], [-3, 1.06], [4, 1.06], [4.4, .34]], sb: w => [[-2, 0], [-12.6, .2], [-14.4, .8], [-14.6 - w, 1.5], [-14.6 - w * 2, 2.4], [-3.4 - w * 2, 2.4], [-2.6 - w, 1.5], [1, .8]], ss: [[2, [[6, .04], [6.6, .32]]], [2, [[1, .1], [1, 1.04]]], [1, [[-3, .1], [-3, 1.06]]], [2, [[-8, .2], [-8.4, 1.06]]]] },
    emo: { sharp: 1, f: [[-1.12, .24], [-1, -.02], [-.6, -.17], [0, -.23], [.6, -.18], [1, -.02], [1.16, .24], [1.26, .66], [1.14, 1.1], [1, .92], [.92, 1.02], [.9, .7], [.74, .78], [.56, .62], [.4, .7], [.16, .48], [-.3, .22], [-.52, .12], [-.8, .34], [-.92, .7], [-1.02, 1.02], [-1.1, .88], [-1.2, 1.08], [-1.24, .62]], s: [[1, [[-.5, -.12], [-.5, .1]]], [2, [[-.4, 0], [.2, .22], [.66, .68]]], [1, [[-.2, -.1], [.6, .16], [.94, .7]]], [2, [[-.6, .02], [-1.02, .4], [-1.08, .88]]]], b: [[-1, .1], [-1.24, .7], [-1.34, 1.32], [-1.06, 1.16], [-.9, 1.4], [-.5, 1.2], [0, 1.26], [.5, 1.2], [.9, 1.4], [1.08, 1.16], [1.38, 1.32], [1.24, .7], [1, .1]],
      sp: [[10.4, .66], [12, .2], [8.4, -.1], [0, -.22], [-8.6, -.12], [-12.8, .2], [-13.4, .7], [-12, 1], [-8, .84], [-5, 1.1], [-2, .9], [1, 1.04], [2.6, .7], [5, .84], [6.4, .58], [8.6, .74]], sb: w => [[-2, 0], [-12.6, .2], [-13.8, .7], [-15 - w, 1.22], [-12 - w, 1.12], [-10.6 - w, 1.42], [-7 - w, 1.2], [-4.6, 1.3], [0, .8]], ss: [[2, [[-6, -.02], [3, .14], [8, .56]]], [1, [[-7, .1], [-2, .4], [0, .9]]], [2, [[-10, .3], [-10, .8]]]] },
    twin_tails: { f: [...CAP.slice(1, -1), [1.12, .66], [1, .8], [.92, .55], [.84, .33], [.5, .3], [.28, .34], [0, .28], [-.26, .34], [-.5, .3], [-.84, .33], [-.92, .55], [-1, .8], [-1.12, .66]], s: [[2, [[-.45, .06], [-.52, .34]]], [1, [[0, -.14], [0, .02]]], [2, [[0, .06], [0, .32]]], [1, [[.5, .06], [.56, .36]]]], tails: [[.98, .1], [1.5, -.1], [2.02, .2], [2.14, .8], [1.96, 1.4], [1.72, 2.06], [1.6, 1.5], [1.66, .9], [1.46, .4], [1.06, .26]], ts: [[2, [[1.3, .1], [1.82, .5], [1.86, 1.1], [1.74, 1.8]]]], tie: [[-1.14, .12, 1.8, 3], [1.14, .12, 1.8, 3]],
      sp: [[10.8, .36], [11.6, .12], [7.5, -.08], [0, -.15], [-8.5, -.08], [-12.6, .2], [-12, .5], [-7.5, .8], [-4.6, .74], [-3.6, .48], [.4, .46], [1.6, .8], [3.6, .74], [4, .42], [6, .36]], ss: [[2, [[2, .04], [6, .18], [8, .34]]], [1, [[-1, -.14], [-9, .1]]]], stail: w => [[-6, .1], [-10, -.06], [-16 - w, .12], [-18 - w * 1.5, .7], [-16 - w * 2, 1.4], [-13 - w * 2.4, 2.02], [-11.6 - w * 2, 1.5], [-12 - w * 1.4, .9], [-10, .46], [-6, .34]], stie: [[-6.6, .2, 1.6, 3]] },
    mohawk: { fade: 1, crest: 1, sharp: 1, f: [[-.36, .2], [-.44, -.06], [-.62, -.3], [-.4, -.28], [-.42, -.5], [-.18, -.4], [.04, -.62], [.2, -.4], [.46, -.48], [.42, -.28], [.64, -.28], [.46, -.06], [.36, .2], [0, .28]], s: [[2, [[-.14, .14], [-.2, -.2], [-.12, -.4]]], [1, [[.14, .14], [.22, -.2], [.1, -.44]]]],
      ssharp: 1, sp: [[8.4, .26], [12, .04], [13.4, -.24], [9.4, -.2], [9, -.46], [4.6, -.32], [2.6, -.6], [-1.4, -.36], [-5, -.58], [-7.4, -.3], [-12.4, -.42], [-12, -.1], [-17, -.06], [-14.2, .22], [-16.4, .5], [-12, .62], [-9.6, .5], [-9, .24], [-6, .06], [0, 0], [5, .1]], ss: [[2, [[7, .1], [8.6, -.12]]], [2, [[2, 0], [2.4, -.4]]], [1, [[-4, .02], [-5, -.4]]], [2, [[-9, .14], [-12, -.1]]]] },
    locs: { f: [[-1.1, .5], [-1.18, .2], [-.9, -.1], [-.4, -.22], [0, -.2], [.4, -.22], [.9, -.1], [1.18, .2], [1.1, .5], ...PART], s: [[1, [[0, -.18], [0, .06]]], [1, [[-.3, -.14], [-.6, .22]]], [1, [[.3, -.14], [.6, .22]]], [2, [[-.66, -.06], [-.98, .36]]], [1, [[.66, -.06], [.98, .36]]]], rope: { r: 1.9, step: 5, back: [-1.36, -1, -.62, -.2, .2, .62, 1, 1.36].map((a, i) => [a * .84, .3, a * 1.02, 2 + (i * 3 % 4) * .1]), front: both([[1.02, .4, 1.1, 1.66], [1.14, .34, 1.4, 1.86]]) },
      sp: [[9.9, .3], [11.4, .1], [8, -.12], [0, -.21], [-9, -.12], [-13.2, .2], [-12.4, .5], [-7.5, .8], [-4.6, .74], [-3.6, .48], [.4, .46], [1.4, .56], [3.2, .5], [4.2, .34], [7, .29]], ss: [[1, [[4, -.14], [6, .22]]], [1, [[-1, -.18], [-1, .36]]], [1, [[-6, -.14], [-8, .5]]]], srope: w => [[-12, .3, -14 - w * 2, 2], [-9, .5, -10.4 - w * 2, 2.1], [-6, .6, -6.6 - w * 1.6, 2.04]], sropef: w => [[-3, .5, -3.4 - w * 1.4, 1.86], [.4, .46, .2 - w, 1.6]] },
    twists: { f: [[-1.02, .44], [-1.06, .16], [-.84, -.06], [0, -.12], [.84, -.06], [1.06, .16], [1.02, .44], ...BACK], nub: [[-.9, .1, -1.2, -.02], [-.74, -.02, -1, -.18], [-.46, -.08, -.62, -.28], [-.14, -.1, -.2, -.32], [.18, -.1, .24, -.32], [.5, -.08, .64, -.28], [.76, -.02, 1, -.18], [.92, .1, 1.2, -.02], [-.66, .08, -.72, .28], [-.36, .06, -.4, .27], [-.04, .05, -.02, .26], [.28, .06, .34, .28], [.6, .08, .68, .28]],
      sp: [[8.8, .24], [9.4, .06], [5, -.08], [-1, -.13], [-8.5, -.06], [-12.4, .18], [-12, .5], [-7.5, .76], [-4.6, .72], [-3.6, .48], [.4, .46], [1.4, .54], [2.8, .44], [4, .3], [6, .24]], snub: [[8, .06, 11.6, .2], [8, 0, 11.4, -.1], [5, -.06, 7, -.26], [1, -.1, 1.6, -.32], [-3.4, -.1, -4.4, -.32], [-7.4, -.06, -9.8, -.24], [-10.8, .06, -14, -.06], [-12, .24, -15.2, .24]] },
    cornrows: { f: [...CAP, ...BACK], s: [-.78, -.5, -.18, .18, .5, .78].map(a => [1, [[a * 1.14, .18 + a * a * .12], [a, 0], [a * .7, -.14]]]), rope: { r: 1.2, step: 3, back: [-.86, -.56, -.26, .26, .56, .86].map(a => [a, .6, a * 1.1, 1.42]), front: [] }, rows: 1,
      sp: SLICK, ss: [[1, [[7.4, .1], [0, -.08], [-10, .06]]], [1, [[6, .2], [-1, .04], [-12, .2]]], [1, [[3.6, .32], [-3, .2], [-12, .36]]], [1, [[-3, .46], [-10, .54]]]], srope: w => [[-11.6, .5, -13 - w, 1.4], [-9.6, .62, -10.4 - w, 1.44], [-7.6, .7, -8 - w, 1.38]] }
  };

  const K = () => CT.kit, unhex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const fadeHex = c => { const a = unhex(c.hair.color), b = unhex(c.skin); return '#' + a.map((v, i) => Math.round(v * .55 + b[i] * .45).toString(16).padStart(2, '0')).join(''); };
  CT.fadeHex = fadeHex;
  function rope(F, c, N, p, r, step, clip) {
    const L = F.layer(c.hair.color, 'hair'), y0 = Math.round(p[1]), n = Math.round(p[3]); L.limb([[p[0], p[1]], [p[0] + (p[2] - p[0]) * .7, (p[1] + p[3]) / 2], [p[2], p[3]]], [r, r, r * .72], 0, 2);
    K().finishHair(F, 0, c, L, N, { clip }); L.each((x, y, i) => { const q = (y - y0 + 99) % step; L.lv[i] = q === 0 ? 1 : !L.in(x + 1, y) ? 2 : 3; if (y === n - 1 && c.hair.fx !== 'split') L.r[i] = F.ramp(c.hair.color2 || '#ff8fb8'); }); L.commit({ cast: 0 });
  }
  const ties = (F, c, N, l) => { for (const [x, y, rx, ry] of l || []) { const B = F.layer(c.hair.color2 || '#ff8fb8', 'hair'); B.circle(...N.P(x, y), rx, ry); B.shade(1); B.commit({ cast: 0 }); } };
  function knot(F, c, N, b, unit) { const B = F.layer(c.hair.color, 'hair'), p = N.P(b[0], b[1]), rx = b[2] * unit[0], ry = b[3] * unit[1]; B.circle(p[0], p[1], rx, ry); K().finishHair(F, 0, c, B, N); B.shade(3, { hl: 1 }); B.line([[p[0] - rx * .6, p[1] + ry * .3], [p[0], p[1] + ry * .1], [p[0] + rx * .5, p[1] - ry * .5]], 2); B.commit({ cast: 0 }); }
  function puff(F, c, N, b, hw) { const B = F.layer(c.hair.color, 'hair'), p = N.P(b[0], b[1]); K().bumpy(B, p[0], p[1], b[2] * hw, b[3] * N.h, 17, .08); K().finishHair(F, 0, c, B, N); B.shade(6, { hl: 1 }); K().curls(B, N.S); B.commit({ cast: 0 }); }

  // behind the head, in front view and (rear) on top of the head seen from behind
  CT.hairXBack = function (F, c, N, clip, rear) {
    const X = H[c.hair.id], S = N.S, L = F.layer(c.hair.color, 'hair'), free = clip === undefined; let any = 0;
    if (X.b) { L.poly(N.M(X.b), !X.sharp); any = 1; } if (X.bc) { for (const [a, b, r] of X.bc) L.circle(...N.P(a, b), r * N.hw); any = 1; }
    if (any) { if (rear) L.poly(N.M([[-1.14, .5], [-1.12, .18], [-.82, -.06], [0, -.16], [.82, -.06], [1.12, .18], [1.14, .5], [1.1, X.bc ? 1.5 : .9], [-1.1, X.bc ? 1.5 : .9]])); K().finishHair(F, 0, c, L, N, { clip }); L.shade(4, { hl: 1 }); if (X.tex) K().curls(L, S); if (!rear && !X.tex) L.each((x, y, i) => { const a = Math.abs((x + .5 - N.ox) / N.hw), v = (y + .5 - N.oy) / N.h; if (a < 1 && v < 1.35) L.lv[i] = 2; }); (X.bs || []).forEach(([l, p]) => L.line(N.M(p), Math.max(2, l))); L.commit({ cast: 0 }); }
    if (X.tails) for (const s of [-1, 1]) { const T = F.layer(c.hair.color, 'hair'), m = p => [p[0] * s, p[1]]; T.poly(N.M(X.tails.map(m))); K().finishHair(F, 0, c, T, N, { clip }); T.shade(3, { hl: 1 }); X.ts.forEach(([l, p]) => T.line(N.M(p.map(m)), l)); T.commit({ cast: 0 }); }
    if (X.rope) X.rope.back.forEach(p => rope(F, c, N, [...N.P(p[0], p[1]), ...N.P(p[2], p[3])], X.rope.r, X.rope.step, clip));
    if (free) { if (X.puff) puff(F, c, N, X.puff, N.hw); (X.bun || []).forEach(b => knot(F, c, N, b, [N.hw, N.h])); }
    if (rear) { if (X.nub) nubs(F, c, N, X.nub, clip); if (free || X.tails) ties(F, c, N, X.tie); }
  };
  function nubs(F, c, N, l, clip) { l.forEach(p => { const L = F.layer(c.hair.color, 'hair'); L.limb([N.P(p[0], p[1]), N.P(p[2], p[3])], [1.7, 1.5], 0, 2); K().finishHair(F, 0, c, L, N, { clip }); L.shade(1, { hl: 1 }); L.commit({ cast: 0 }); }); }
  function fade(F, c, N, pts, curved, clip) { const L = F.layer(fadeHex(c), 'hair'); L.poly(N.M(pts), curved); K().finishHair(F, 0, { ...c, hair: { ...c.hair, fx: 'none' } }, L, N, { clip }); L.shade(3, { hl: 1 }); L.each((x, y, i) => { if ((x + y * 2) % 4 === 0) L.lv[i] = Math.max(1, L.lv[i] - 1); }); L.commit({ cast: 0 }); }
  CT.hairXFront = function (F, c, N, clip) {
    const X = H[c.hair.id], L = F.layer(c.hair.color, 'hair'); if (X.fade) fade(F, c, N, [[-1.02, .42], [-1.03, .22], [-.82, .02], [0, -.06], [.82, .02], [1.03, .22], [1.02, .42], ...BACK], true, clip);
    if (X.rope) X.rope.front.forEach(p => rope(F, c, N, [...N.P(p[0], p[1]), ...N.P(p[2], p[3])], X.rope.r, X.rope.step, clip));
    if (X.f) L.poly(N.M(X.f), !X.sharp); (X.fc || []).forEach(([a, b, r]) => L.circle(...N.P(a, b), r * N.hw)); for (const w of X.wisps || []) L.limb([N.P(w[0], w[1]), N.P((w[0] + w[2]) / 2 * 1.04, (w[1] + w[3]) / 2), N.P(w[2], w[3])], [1.1, .9, .6], 0, 2);
    K().finishHair(F, 0, c, L, N, { clip }); L.shade(4, { hl: 1 }); if (X.tex) K().curls(L, N.S); (X.s || []).forEach(([l, p]) => L.line(N.M(p), Math.max(X.rows ? 1 : 2, l))); L.commit({ cast: 1 });
    if (X.nub) nubs(F, c, N, X.nub, clip); if (clip === undefined || X.tails) ties(F, c, N, X.tie);
  };
  CT.hairXSideBack = function (F, c, N, sw) {
    const X = H[c.hair.id], clip = K().CLIP[c.hat.id], L = F.layer(c.hair.color, 'hair'); let any = 0; if (X.sb) { L.poly(N.M(X.sb(sw)), !X.sharp); any = 1; } if (X.sbc) { X.sbc(sw).forEach(([a, b, r]) => L.circle(...N.P(a, b), r)); any = 1; }
    if (any) { K().finishHair(F, 0, c, L, N, { clip }); L.shade(3, { hl: 1 }); if (X.tex) K().curls(L, N.S); L.commit({ cast: 1 }); }
    if (X.srope) X.srope(sw).forEach(p => rope(F, c, N, [...N.P(p[0], p[1]), ...N.P(p[2], p[3])], X.rope.r, X.rope.step, clip));
    if (clip === undefined) { if (X.spuff) puff(F, c, N, X.spuff, 1); (X.sbun || []).forEach(b => knot(F, c, N, b, [1, 1])); }
  };
  CT.hairXSideFront = function (F, c, N) {
    const X = H[c.hair.id], clip = K().CLIP[c.hat.id], L = F.layer(c.hair.color, 'hair'); if (X.fade) fade(F, c, N, SCAP, true, clip);
    if (X.sropef) X.sropef(N.sw).forEach(p => rope(F, c, N, [...N.P(p[0], p[1]), ...N.P(p[2], p[3])], X.rope.r, X.rope.step, clip));
    if (X.sp) L.poly(N.M(X.sp), !(X.ssharp || (X.sharp && c.hair.id !== 'hime'))); (X.sc || []).forEach(([a, b, r]) => L.circle(...N.P(a, b), r)); K().finishHair(F, 0, c, L, N, { clip }); L.shade(4, { hl: 1 }); if (X.tex) K().curls(L, N.S); (X.ss || []).forEach(([l, p]) => L.line(N.M(p), Math.max(X.rows ? 1 : 2, l))); L.commit({ cast: 1 });
    if (X.stail) { const T = F.layer(c.hair.color, 'hair'); T.poly(N.M(X.stail(N.sw))); K().finishHair(F, 0, c, T, N, { clip }); T.shade(3, { hl: 1 }); T.line(N.M([[-9, .12], [-14 - N.sw, .5], [-14 - N.sw * 2, 1.4]]), 2); T.commit({ cast: 1 }); }
    if (X.snub) nubs(F, c, N, X.snub, clip); if (clip === undefined || X.stail) ties(F, c, N, X.stie);
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

// CT modular rig - belts, pins, piercings, hair accessories and wings, for the front, back and side views.
(function (root) {
  const CT = root.CTRig, { lerp, clamp } = CT.util, K = () => CT.kit, STEEL = '#e9e6f2', GOLD = '#e8b84a';
  const CLIPS = ['pearls', 'bar', 'butterflies', 'bow']; // small enough to show beside a hat
  const X = CT.extras = {};
  const glyph = (F, rows, x, y, map, slot) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const m = map[r[i]]; if (m) F.put(Math.round(x) - (r.length >> 1) + i, Math.round(y) - (rows.length >> 1) + j, m[0], m[1], slot); } });
  const PIN = { round: ['.XX.', 'XXXX', 'XXXX', '.XX.'], heart: ['X.X', 'XXX', '.X.'], star: ['..X..', 'XXXXX', '.XXX.', '.X.X.'] };
  const CLOTH = ['top', 'outer', 'dress', 'apron'], pin = (F, c, x, y) => { const r = F.ramp(c.pin.color); (PIN[c.pin.id] || PIN.round).forEach((q, j) => { for (let i = 0; i < q.length; i++) if (q[i] === 'X' && CLOTH.includes(F.sl[(y + j) * F.W + x + i])) F.put(x + i, y + j, r, j === 0 ? 4 : j === q.length - 1 ? 2 : 3, 'pin'); }); };

  // ---------- front and back ----------
  X.belt = (F, G, T, c, sp, rear) => {
    const b = c.belt, id = b.id; if (id === 'none') return; const S = G.S, u = G.u, ch = S.id === 'chibi', cor = id === 'corset', chain = id === 'chain' || id === 'wallet_chain', cy = v => T.Y(v) + (v < 1 ? G.chest[1] * (1 - v) : 0);
    const topOut = sp.top && !sp.top.tuck && !sp.low.skirt && sp.top.end > 1.2 && !sp.dress ? sp.top.loose : 0, loose = Math.max(1, topOut) + .25, box = topOut > .9;
    if (!chain) { const L = F.layer(b.color, 'belt'), v0 = cor ? .62 : 1.14, v1 = cor ? 1.34 : 1.14 + (ch ? .5 : 2.6 * u / (S.hip - S.waist)); T.fill(L, v0, v1, cor ? loose * .7 : loose, { flat: 1, box }); L.shade(3, { hl: 1 });
      const X0 = T.cx(T.Y(1.2)), y = T.Y(1.14); if (id === 'studded') L.each((x, q, i) => { if ((x + 300) % 3 === 0 && q > y + .8 && q < y + 2 * u) { L.r[i] = F.ramp(STEEL); L.lv[i] = 4; } });
      if (cor && !ch) { for (const a of [-.62, .62]) L.line([[T.cx(T.Y(.7)) + a * G.chestHw * .8, cy(.66)], [T.cx(T.Y(1.3)) + a * G.waistHw, cy(1.3)]], 2); if (!rear) for (let v = .7; v < 1.3; v += .16) { const x = T.cx(T.Y(v)); L.px(x - 2, cy(v), 3, F.ramp(STEEL)); L.px(x + 1, cy(v), 3, F.ramp(STEEL)); L.px(x - 1, cy(v + .07), 3, F.ramp(STEEL)); L.px(x, cy(v + .07), 3, F.ramp(STEEL)); } }
      L.commit({ cast: 1 }); if (!rear && (id === 'leather' || id === 'studded') && !ch) { const g = F.ramp(id === 'leather' ? GOLD : STEEL); for (let i = -2; i < 3; i++) for (let j = 0; j < 4; j++) if (Math.abs(i) === 2 || j === 0 || j === 3) F.put(X0 + i, y + j, g, j === 0 ? 4 : 3, 'belt'); }
      if (id === 'belt_bag') { const B = F.layer(b.color, 'belt'), x = T.cx(S.hip) + (rear ? -1 : 1) * G.hipHw * .55, q = T.Y(1.55); B.poly([[x - 5 * u, q - 3.4 * u], [x + 5 * u, q - 3.4 * u], [x + 5.4 * u, q + 1 * u], [x + 3.6 * u, q + 3.6 * u], [x - 3.6 * u, q + 3.6 * u], [x - 5.4 * u, q + 1 * u]], false); B.shade(2, { hl: 1 }); B.line([[x - 4.4 * u, q - 1.4 * u], [x + 4.4 * u, q - 1.4 * u]], 1); if (!ch) for (let i = -3; i < 4; i += 2) B.px(x + i * u, q + 1.2 * u, 4, F.ramp(STEEL)); B.commit(); } }
    else { const r = F.ramp(id === 'chain' ? b.color : STEEL), y = T.Y(1.2), xc = T.cx(S.hip), w = G.hipHw + loose * u * .8, low = T.Y(1.6) - y, drape = (a, e, d) => { for (let i = 0; i <= 26; i++) { const t = i / 26; F.put(lerp(a[0], e[0], t), lerp(a[1], e[1], t) + (1 - (2 * t - 1) ** 2) * d, r, i % 3 === 0 ? 2 : i % 3 === 1 ? 4 : 3, 'belt'); } };
      if (id === 'chain') { drape([xc - w, y + 2 * u], [xc + w - 1, y + 2 * u], 3 * u); if (!rear) drape([xc + w * .2, y + 4.4 * u], [xc + w - 1, y + 3 * u], 6 * u); } else if (rear) drape([xc - w, y + low], [xc - 2 * u, y + low + 1], 8 * u); else { drape([xc + 2 * u, y + low], [xc + w, y + low + 2], 13 * u); drape([xc + 3 * u, y + low], [xc + w, y + low + 2], 8 * u); } }
  };
  X.sash = (F, G, T, item) => { const L = F.layer(item.color2 || item.color, 'dress'); T.fill(L, .98, 1.14, 1.2, { flat: 1 }); L.shade(2); L.commit({ cast: 1 }); };
  X.pin = (F, G, T, c) => { if (c.pin.id === 'none' || G.S.id === 'chibi') return; const S = G.S; pin(F, c, Math.round(T.cx(S.sh) + G.chestHw * .5), Math.round(lerp(S.sh, S.waist, .24) + G.chest[1])); };
  X.piercing = (F, G, c) => { const id = c.piercing.id; if (id === 'none') return; const S = G.S, cx = S.cx + G.chest[0] + G.head[0] + (G.look || 0), dy = G.head[1], r = F.ramp(c.piercing.color), p = (x, y, l = 5) => F.put(cx + x, y + dy, r, l, 'piercing'); if (id === 'stud') p(2, S.noseY + (S.id === 'studio' ? 1 : 0)); if (id === 'septum') { p(-1, S.noseY + 1); p(0, S.noseY + 1, 3); if (S.id === 'studio') { p(-2, S.noseY, 3); p(1, S.noseY, 3); } } if (id === 'lip') p(2, S.mouthY + 1); if (id === 'brow') { p(S.eye.x + S.eye.w - 1, S.browY - 1); p(S.eye.x + S.eye.w - 1, S.browY + 1, 3); } };
  const FLOWER = ['.X.', 'XOX', '.X.'], BFLY = ['X.X', 'XXX', 'X.X'];
  // hair accessories. N = head tools; the same drawing serves the front and the back of the head
  X.hair = (F, c, N, rear) => {
    const a = c.hairacc, id = a.id; if (id === 'none' || (c.hat.id !== 'none' && !CLIPS.includes(id))) return; const S = N.S, ch = S.id === 'chibi', u = ch ? .8 : S.u, r = F.ramp(a.color), hat = c.hat.id !== 'none' ? .3 : 0, m = rear ? -1 : 1, big = { afro: .2, curls: .1, big_curls: .14, quiff: .1 }[c.hair.id] || 0, lift = { afro: -.2, curls: -.1, big_curls: -.16 }[c.hair.id] || 0;
    const bow = (x, y, k) => { const L = F.layer(a.color, 'hairacc'); for (const s of [-1, 1]) L.poly([[x, y - .6 * k], [x + s * 3.6 * k, y - 2.6 * k], [x + s * 5 * k, y - 1.2 * k], [x + s * 5 * k, y + 1.4 * k], [x + s * 3.6 * k, y + 2.6 * k], [x, y + .6 * k]], false); L.shade(2, { hl: 1 }); L.line([[x - 3 * k, y], [x - 1, y]], 2); L.line([[x + 1, y], [x + 3 * k, y]], 2); L.commit({ cast: 1 }); for (let i = -1; i < 1; i++) for (let j = -1; j < 2; j++) F.put(x + i, y + j, r, 1, 'hairacc'); };
    const arc = (v0, rp, rad) => { const L = F.layer(a.color, 'hairacc'); L.limb(N.M([[-1.14 - big, v0 + .26], [-.94 - big, v0 - .04 + lift], [-.5, v0 - .18 + lift], [0, v0 - .23 + lift], [.5, v0 - .18 + lift], [.94 + big, v0 - .04 + lift], [1.14 + big, v0 + .26]]), [rad, rad, rad, rad, rad, rad, rad], 0, 2); return L; };
    if (id === 'bow') bow(...N.P(m * -(.74 + big), hat ? .42 : -.02 + lift), 1.1 * u); if (id === 'big_bow') bow(...N.P(0, (rear ? .1 : -.28) + lift), 1.7 * u);
    if (id === 'headband') { const L = arc(.06, r, 1.5 * u); L.shade(1); L.commit({ cast: 1 }); }
    if (id === 'pearls') for (const [x, y] of [[-.86, .1], [-.66, .05], [-.46, .02], [-.82, .2], [-.62, .15]]) { const p = N.P(m * x, y + hat + lift * .4); F.put(p[0], p[1], r, 5, 'hairacc'); F.put(p[0] + 1, p[1], r, 3, 'hairacc'); F.put(p[0], p[1] + 1, r, 2, 'hairacc'); }
    if (id === 'bar') { const p = N.P(m * -.94, .16 + hat), q = N.P(m * -.46, .08 + hat); for (let i = 0; i <= 8; i++) { const x = lerp(p[0], q[0], i / 8), y = lerp(p[1], q[1], i / 8); F.put(x, y, r, i > 2 && i < 5 ? 5 : 4, 'hairacc'); F.put(x, y + 1, r, 2, 'hairacc'); } }
    if (id === 'butterflies') for (const [x, y, k] of [[-.8, .02, 0], [-.46, -.1, 1], [.74, 0, 0], [.94, .18, 1]]) { const p = N.P(x, y + hat + lift); glyph(F, BFLY, p[0], p[1], { X: [k ? F.ramp(a.color2 || '#5fc4e8') : r, 3] }, 'hairacc'); }
    if (id === 'flowers') { const L = arc(.1, r, .9 * u); L.recolor(() => true, F.ramp('#4f9a5b')); L.commit({ cast: 1 }); const g = F.ramp('#ffc94d'), f2 = F.ramp(a.color2 || '#ffffff'); [[-.98, .12], [-.7, -.04], [-.36, -.1], [0, -.13], [.36, -.1], [.7, -.04], [.98, .12]].forEach(([x, y], i) => { const p = N.P(x * (1 + big), y + lift); glyph(F, FLOWER, p[0], p[1], { X: [i & 1 ? f2 : r, 3], O: [g, 3] }, 'hairacc'); }); }
  };
  const ANGEL = [[1, 5], [8, -9], [18, -20], [28, -21], [35, -12], [35, 0], [32, 4], [31, 12], [27, 14], [25, 22], [21, 23], [18, 31], [14, 30], [10, 36], [6, 28], [3, 20]], BAT = [[1, 5], [9, -8], [20, -22], [23, -12], [36, -10], [32, 3], [34, 16], [25, 11], [23, 22], [15, 15], [10, 26], [5, 18]];
  X.wings = (F, G, T, c) => { const id = c.wings.id; if (id === 'none') return; const S = G.S, k = S.id === 'chibi' ? .55 : .92, c0 = T.cx(S.sh), y = S.sh + 5 * S.u + G.chest[1]; for (const s of [-1, 1]) { const L = F.layer(c.wings.color, 'wings'), P = l => l.map(p => [c0 + s * p[0] * k, y + p[1] * k]); L.poly(P(id === 'bat' ? BAT : ANGEL), false); L.shade(4, { hl: 2 }); for (const q of id === 'bat' ? [[[4, 6], [20, -18]], [[4, 8], [32, -6]], [[4, 10], [30, 12]], [[4, 12], [20, 18]]] : [[[12, -6], [30, -4], [33, 2]], [[10, 2], [26, 6], [29, 12]], [[8, 10], [20, 16], [23, 21]], [[6, 18], [14, 24], [16, 29]], [[10, -6], [22, -16], [30, -14]]]) L.line(P(q), 2); L.commit({ cast: 0 }); } };

  // ---------- side view. f(y) gives [front, back] of the body in pixels from CX ----------
  X.sideBelt = (F, c, CX, Y, f, loose, u) => {
    const b = c.belt, id = b.id; if (id === 'none') return; const cor = id === 'corset', chain = id === 'chain' || id === 'wallet_chain', o = loose * u * .9 + .6;
    if (chain) { const r = F.ramp(id === 'chain' ? b.color : STEEL), y = Y(1.24), [a, k] = f(y), line = (x0, x1, d) => { for (let i = 0; i <= 18; i++) { const t = i / 18; F.put(CX + lerp(x0, x1, t), y + (1 - (2 * t - 1) ** 2) * d, r, i % 3 ? 4 : 2, 'belt'); } }; line(a, -k, id === 'chain' ? 4 : 11); if (id === 'chain') line(a, 0, 8); return; }
    const L = F.layer(b.color, 'belt'), y0 = Y(cor ? .62 : 1.14), y1 = cor ? Y(1.34) : y0 + 3; L.fill(0, y0, F.W, y1, (x, y) => { const [a, k] = f(y), d = x - CX; return y > y0 && y < y1 && d < a + o && d > -k - o; }); L.shade(2, { hl: 1 }); if (id === 'studded') L.each((x, y, i) => { if ((x + 300) % 3 === 0 && y > y0 + .8 && y < y1 - .6) { L.r[i] = F.ramp(STEEL); L.lv[i] = 4; } }); if (cor) for (const q of [-3, 2]) L.line([[CX + q, y0], [CX + q * .8, y1]], 2); L.commit({ cast: 1 });
    if (id === 'leather') { const [a] = f(y0 + 1); for (let j = 0; j < 3; j++) F.put(CX + a + o - 1, y0 + j, F.ramp(GOLD), 4, 'belt'); } if (id === 'belt_bag') { const B = F.layer(b.color, 'belt'), x = CX + f(y0)[0] - 2; B.poly([[x - 5, y0 - 1], [x + 4, y0 - 1], [x + 6, y0 + 4], [x + 3, y0 + 8], [x - 5, y0 + 7]], false); B.shade(2, { hl: 1 }); B.line([[x - 5, y0 + 2], [x + 5, y0 + 2]], 1); B.commit(); }
  };
  X.sidePin = (F, c, x, y, near) => { if (c.pin.id !== 'none' && near === 'l') pin(F, c, Math.round(x), Math.round(y)); };
  X.sidePiercing = (F, c, ox, oy) => { const id = c.piercing.id, r = F.ramp(c.piercing.color); if (id === 'none') return; const [x, y] = { stud: [10, 15], septum: [11, 17], lip: [9, 22], brow: [7, 8] }[id] || [10, 15]; F.put(ox + x, oy + y, r, 5, 'piercing'); if (id === 'septum') F.put(ox + x, oy + y + 1, r, 3, 'piercing'); };
  X.sideHair = (F, c, N) => {
    const a = c.hairacc, id = a.id; if (id === 'none' || (c.hat.id !== 'none' && !CLIPS.includes(id))) return; const r = F.ramp(a.color), hat = c.hat.id !== 'none' ? .34 : 0, lift = { afro: -.2, curls: -.1, big_curls: -.16 }[c.hair.id] || 0;
    const bow = (x, y, k) => { const L = F.layer(a.color, 'hairacc'); L.poly([[x, y], [x - 4 * k, y - 2.8 * k], [x - 5.4 * k, y + .4 * k], [x - 4 * k, y + 2.8 * k]], false); L.poly([[x, y], [x + 2.6 * k, y - 2.4 * k], [x + 3.4 * k, y], [x + 2.6 * k, y + 2.4 * k]], false); L.shade(2, { hl: 1 }); L.commit({ cast: 1 }); for (let j = -1; j < 2; j++) F.put(x, y + j, r, 1, 'hairacc'); };
    const band = rad => { const L = F.layer(a.color, 'hairacc'); L.limb(N.M([[-3, .5], [-.6, .2], [1.6, -.02 + lift * .5], [2.6, -.14 + lift]]), [rad, rad, rad, rad], 0, 2); return L; };
    if (id === 'bow') bow(...N.P(-5, hat ? .44 : .04 + lift), 1); if (id === 'big_bow') bow(...N.P(-2, -.26 + lift), 1.9); if (id === 'headband') { const L = band(1.6); L.shade(1); L.commit({ cast: 1 }); }
    if (id === 'pearls') for (const [x, y] of [[6, .12], [3.6, .16], [1.2, .2], [4.6, .22]]) { const p = N.P(x, y + hat); F.put(p[0], p[1], r, 5, 'hairacc'); F.put(p[0] + 1, p[1], r, 3, 'hairacc'); F.put(p[0], p[1] + 1, r, 2, 'hairacc'); } if (id === 'bar') for (let i = 0; i < 7; i++) { const p = N.P(i, .18 + hat); F.put(p[0], p[1], r, i > 2 && i < 5 ? 5 : 4, 'hairacc'); F.put(p[0], p[1] + 1, r, 2, 'hairacc'); }
    if (id === 'butterflies') for (const [x, y, k] of [[5, .06, 0], [-1, .02, 1], [-7, .14, 0]]) { const p = N.P(x, y + hat + lift); glyph(F, BFLY, p[0], p[1], { X: [k ? F.ramp(a.color2 || '#5fc4e8') : r, 3] }, 'hairacc'); }
    if (id === 'flowers') { const L = F.layer('#4f9a5b', 'hairacc'); L.limb(N.M([[9.6, .06], [4, -.02 + lift * .6], [-4, 0 + lift * .6], [-12, .12]]), [1, 1, 1, 1], 0, 2); L.commit({ cast: 1 }); const g = F.ramp('#ffc94d'), f2 = F.ramp(a.color2 || '#ffffff'); [[9, .04], [5, -.04], [0, -.05], [-5, -.01], [-10, .06]].forEach(([x, y], i) => { const p = N.P(x, y + lift * .6); glyph(F, FLOWER, p[0], p[1], { X: [i & 1 ? f2 : r, 3], O: [g, 3] }, 'hairacc'); }); }
  };
  X.sideWings = (F, c, CX, sh) => { const id = c.wings.id; if (id === 'none') return; const L = F.layer(c.wings.color, 'wings'), P = l => l.map(p => [CX - 4 - p[0] * .72, sh + 6 + p[1] * .9]); L.poly(P(id === 'bat' ? BAT : ANGEL), false); L.shade(4, { hl: 2 }); for (const q of id === 'bat' ? [[[4, 6], [20, -18]], [[4, 8], [32, -6]], [[4, 10], [30, 12]]] : [[[12, -6], [30, -4], [33, 2]], [[10, 2], [26, 6], [29, 12]], [[8, 10], [20, 16], [23, 21]], [[6, 18], [14, 24], [16, 29]]]) L.line(P(q), 2); L.commit({ cast: 1 }); };
})(typeof globalThis !== 'undefined' ? globalThis : window);

// CT modular rig - hair, hats, clothes, shoes, accessories, and the draw order.
// Each item is defined once against the skeleton, so it fits every style, build and pose.
(function (root) {
  const CT = root.CTRig, { lerp, clamp, smooth } = CT.util;

  // ---------- catalogue ----------
  const TOPS = {
    tee: { end: 2.0, sleeve: .4, loose: 1, sw: 1.6, neck: 'crew' }, big_tee: { end: 2.7, sleeve: .5, loose: 2.6, sw: 2.6, neck: 'crew' }, crop_tee: { end: .72, sleeve: .3, loose: .6, sw: 1.2, neck: 'crew', crop: 1 },
    tank: { end: 1.9, sleeve: 0, loose: .3, neck: 'scoop', tuck: 1 }, halter: { end: .8, sleeve: 0, loose: .2, neck: 'halter', crop: 1 }, corset: { start: .3, end: 1.5, sleeve: 0, loose: .2, neck: 'heart' },
    turtleneck: { end: 1.9, sleeve: .95, loose: .3, sw: .5, neck: 'turtle', tuck: 1 }, shirt: { end: 2.2, sleeve: .95, loose: 1.1, sw: 1, neck: 'collar' }, hoodie: { end: 2.2, sleeve: .97, loose: 2.1, sw: 1.8, neck: 'hood', cuff: 1 }, sweater: { end: 2.1, sleeve: .97, loose: 1.5, sw: 1.5, neck: 'crew', cuff: 1 },
    long_tee: { end: 2, sleeve: .95, loose: .8, sw: .9, neck: 'crew' }, layered_tee: { end: 2.2, sleeve: .42, loose: 1.4, sw: 2, neck: 'crew', under: 1 }, ringer: { end: 2, sleeve: .38, loose: .8, sw: 1.4, neck: 'crew', trim: 1 }, jersey: { end: 2.6, sleeve: .5, loose: 2.4, sw: 2.6, neck: 'vneck', trim: 1 },
    racer: { end: 1.9, sleeve: 0, loose: .3, neck: 'racer', tuck: 1 }, court_tank: { end: 2.5, sleeve: 0, loose: 1.7, neck: 'scoop', trim: 1 }, sports_bra: { end: .62, sleeve: 0, loose: .1, neck: 'racer', crop: 1, tuck: 1 }, tube: { start: .24, end: .8, sleeve: 0, loose: .2, neck: 'tube', crop: 1, tuck: 1 },
    cami: { start: .14, end: 1.9, sleeve: 0, loose: .3, neck: 'strap', tuck: 1 }, crop_cami: { start: .14, end: .76, sleeve: 0, loose: .2, neck: 'strap', crop: 1, ruffle: 1 }, babydoll: { start: .14, end: 2.3, sleeve: 0, loose: .5, neck: 'strap', flare: 3.4, ruffle: 1 }, laced_tank: { end: 1.8, sleeve: 0, loose: .3, neck: 'square', front: 'laces', tuck: 1 },
    puff_crop: { end: .8, sleeve: .3, loose: .6, sw: 1.2, puff: 1.7, neck: 'square', crop: 1, ruffle: 1 }, peasant: { end: 2, sleeve: .32, loose: .9, sw: 1.2, puff: 1.9, neck: 'square', ruffle: 1 }, blouse: { end: 2, sleeve: .74, loose: .8, sw: 1.1, puff: 1.4, neck: 'peter', front: 'buttons', tuck: 1 }, bow_blouse: { end: 1.9, sleeve: .32, loose: .7, sw: 1.2, puff: 1.8, neck: 'peter', front: 'buttons', bow: 1, tuck: 1 }, victorian: { end: 2, sleeve: .95, loose: .7, sw: .8, puff: 2, neck: 'frill', front: 'buttons', ruffle: 1 },
    wrap_top: { end: 1.9, sleeve: .93, loose: .6, sw: 1, neck: 'vneck', wrap: 1, tuck: 1 }, off_shoulder: { start: .1, end: 1.9, sleeve: .95, loose: .5, sw: 1.1, neck: 'off', cuff: 1, off: 1 }, vneck: { end: 2.1, sleeve: .97, loose: 1.4, sw: 1.4, neck: 'vneck', cuff: 1, trim: 1 },
    cardigan: { end: 2.2, sleeve: .97, loose: 1.2, sw: 1.3, neck: 'vneck', front: 'buttons', cuff: 1 }, crop_cardigan: { end: .9, sleeve: .95, loose: .6, sw: 1, neck: 'vneck', front: 'buttons', crop: 1, cuff: 1 }, sweater_vest: { end: 1.95, sleeve: 0, loose: 1, neck: 'vneck', cuff: 1, trim: 1 }, waistcoat: { end: 1.8, sleeve: 0, loose: .6, neck: 'vneck', front: 'buttons', pockets: 1 },
    polo: { end: 2.1, sleeve: .4, loose: 1, sw: 1.6, neck: 'collar', front: 'placket' }, rugby: { end: 2.2, sleeve: .96, loose: 1.5, sw: 1.4, neck: 'collar', front: 'placket', cuff: 1, collar2: 1 }, camp_shirt: { end: 2.2, sleeve: .46, loose: 1.5, sw: 2.1, neck: 'collar' }, crop_shirt: { end: .95, sleeve: .4, loose: .9, sw: 1.6, neck: 'collar', crop: 1 }, western: { end: 2.2, sleeve: .95, loose: 1, sw: 1, neck: 'collar', yoke: 1, pockets: 1 }, mandarin: { end: 2.2, sleeve: .95, loose: .9, sw: 1, neck: 'mandarin', front: 'buttons' },
    zip_hoodie: { end: 2.2, sleeve: .97, loose: 2, sw: 1.8, neck: 'hood', cuff: 1, front: 'zip' }, crop_hoodie: { end: .95, sleeve: .97, loose: 1.5, sw: 1.7, neck: 'hood', cuff: 1, crop: 1, front: 'zip' },
    // swimwear and revealing tops. cups = bra shape; peek = the undergarment shows through or inside it
    bikini: { end: .66, sleeve: 0, loose: .1, neck: 'cups', cups: { tri: 1, halter: 1, band: 1 }, crop: 1, tuck: 1 }, rash_guard: { end: 1.9, sleeve: .95, loose: .2, sw: .4, neck: 'mandarin', front: 'zip', panel: 1, tuck: 1 },
    plunge: { end: .86, sleeve: 0, loose: .15, neck: 'plunge', crop: 1, tuck: 1 }, tie_crop: { end: .78, sleeve: .34, loose: .5, sw: 1.3, neck: 'vneck', crop: 1, knot: 1, tuck: 1 }, mesh_crop: { end: 1.02, sleeve: .36, loose: .9, sw: 1.4, neck: 'crew', crop: 1, mesh: 1, peek: 1, trim: 1 },
    stringer: { end: 2.1, sleeve: 0, loose: .6, neck: 'stringer' }, open_shirt: { end: 2.2, sleeve: .46, loose: 1.4, sw: 2, neck: 'open', peek: 1 }
  };
  const OUTER = {
    bomber: { end: 1.75, loose: 2.6, sw: 2.2, gap: .34, cuff: 1 }, denim: { end: 1.6, loose: 1.9, sw: 1.5, gap: .36 }, blazer: { end: 2.9, loose: 1.8, sw: 1.3, gap: .3 }, coat: { end: 2.6, loose: 2.2, sw: 1.8, gap: .34, long: .62 },
    puffer: { end: 1.7, loose: 4, sw: 3.2, gap: .26, cuff: 1 }, fur: { end: 1.3, loose: 3.6, sw: 3.2, gap: .4 }, vest: { end: 1.8, loose: 1.7, sw: 0, gap: .36 },
    // kind = which jacket's details to draw
    crop_denim: { kind: 'denim', end: 1.05, loose: 1.8, sw: 1.5, gap: .4 }, sherpa: { kind: 'denim', end: 1.7, loose: 2.4, sw: 2, gap: .36, fleece: 1 }, biker: { kind: 'biker', end: 1.35, loose: 1.7, sw: 1.3, gap: .36 }, varsity: { kind: 'bomber', end: 1.75, loose: 2.4, sw: 2, gap: .34, cuff: 1, slv2: 1, letter: 1 }, windbreaker: { kind: 'wind', end: 2, loose: 3, sw: 2.6, gap: 0, closed: 1, cuff: 1 }, track: { kind: 'track', end: 1.8, loose: 1.6, sw: 1.4, gap: 0, closed: 1, cuff: 1 },
    shacket: { kind: 'shirt', end: 2.8, loose: 2.6, sw: 2.2, gap: .34, pockets: 1 }, overshirt: { kind: 'shirt', end: 2.6, loose: 1.8, sw: 2, gap: .36, pockets: 1, sleeve: .6 }, peacoat: { kind: 'peacoat', end: 3.1, loose: 2, sw: 1.5, gap: .3 }, trench: { kind: 'coat', end: 2.6, loose: 1.9, sw: 1.6, gap: .3, long: .84, sash: 1 }, parka: { kind: 'parka', end: 2.6, loose: 2.8, sw: 2.4, gap: .3, long: .24 }, teddy: { kind: 'fur', end: 2.6, loose: 3, sw: 2.6, gap: .34, long: .34 },
    puffer_vest: { kind: 'puffer', end: 1.7, loose: 2.8, sw: 0, gap: .28 }, knit_cardigan: { kind: 'knit', end: 2.5, loose: 1.6, sw: 1.5, gap: .36, cuff: 1 }, long_cardigan: { kind: 'knit', end: 2.6, loose: 1.5, sw: 1.4, gap: .42, cuff: 1, long: .56 }, shrug: { kind: 'knit', end: .92, loose: 1, sw: 1.1, gap: .44, cuff: 1 }, bolero: { kind: 'knit', end: .55, loose: .8, sw: .9, gap: .62 }, kimono: { kind: 'kimono', end: 2.6, loose: 1.8, sw: 1.4, gap: .34, long: .4, sleeve: .7, bell: 1 }
  };
  const BOTTOMS = {
    skinny: { r: [.7, .6, .5], t: .97 }, straight: { r: [1, 1.5, 2.2], t: .98 }, wide: { r: [1.2, 2.2, 3.6], t: .99, over: 1 }, cargo: { r: [1.5, 2.1, 2.0], t: .97, pockets: 1, over: 1 }, joggers: { r: [1.2, 1.6, .9], t: .92, stripe: 1, cuff: 1 }, shorts: { r: [1.4, 2, 2], t: .34 },
    mini: { skirt: .2, flare: 1.8 }, pleated: { skirt: .25, flare: 5, pleats: 1 }, midi: { skirt: .58, flare: 2.4 }, maxi: { skirt: .9, flare: 6, folds: 1 },
    ripped: { r: [.7, .6, .5], t: .97, rips: 1 }, leggings: { r: [.25, .25, .2], t: .97, plain: 1 }, flare: { r: [.6, .6, 3.8], t: .99, over: 1 }, baggy: { r: [1.9, 2.8, 3.3], t: .99, over: 1 }, parachute: { r: [2.2, 3, 2.4], t: .94, cuff: 1, over: 1, pockets: 1 }, cutoffs: { r: [1, 1.3, 1.3], t: .22, fray: 1 }, bike_shorts: { r: [.3, .3, .3], t: .42, plain: 1 }, gym_shorts: { r: [1.6, 2.6, 2.8], t: .42, stripe: 1 }, long_shorts: { r: [1.5, 2.2, 2.2], t: .5 }, cargo_shorts: { r: [1.6, 2.3, 2.3], t: .48, pockets: 1 },
    cargo_skirt: { skirt: .22, flare: 1.6, flaps: 1 }, tutu: { skirt: .24, flare: 8.5, tulle: 1 }, aline: { skirt: .38, flare: 3.8 }, pleated_midi: { skirt: .58, flare: 4, pleats: 1 }, wrap_skirt: { skirt: .54, flare: 3, slit: .4 }, pencil: { skirt: .6, flare: .1 }, long_denim: { skirt: .86, flare: .8, seam: 1 }, slit: { skirt: .92, flare: 1.4, slit: .55 }, tiered: { skirt: .9, flare: 6, tiers: 3 },
    // brief: top and leg are heights at the hip, dip lowers the middle of the waist, band = waistband, ties = side bows
    bikini_bottom: { brief: { top: 1.46, leg: 1.72, dip: 1.6, ties: 1 } }, swim_briefs: { brief: { top: 1.36, leg: 1.98, dip: 0, cord: 1 } }, trunks: { r: [1.2, 1.9, 2], t: .27, plain: 1, stripe: 1, cord: 1 }, hot_pants: { r: [.6, .6, .6], t: .13 }, micro_skirt: { skirt: .15, flare: 1.3 }
  };
  const ONE = { brief: { top: 1, leg: 1.6, dip: 0 } };
  const DRESSES = { swimsuit: { top: { start: -.12, end: 1.3, sleeve: 0, loose: .05, neck: 'strap', one: 1 }, bottom: ONE }, cutout_suit: { top: { start: -.12, end: 1.4, sleeve: 0, loose: .05, neck: 'strap', one: 1, cutout: 1 }, bottom: { brief: { top: 1.32, leg: 1.6, dip: 0 } } }, spring_suit: { top: { end: 1.4, sleeve: .4, loose: .2, sw: .4, neck: 'mandarin', front: 'zip', panel: 1, one: 1 }, bottom: { r: [.25, .25, .25], t: .3, plain: 1 } },
    bodysuit: { top: { end: 1.3, sleeve: .95, loose: .05, sw: .3, neck: 'square', one: 1 }, bottom: { brief: { top: 1, leg: 1.5, dip: 0 } } }, cutout_dress: { top: { start: -.12, end: 1.4, sleeve: 0, loose: .1, neck: 'strap', one: 1, cutout: 1 }, bottom: { skirt: .22, flare: .2, from: 1.3 } }, plunge_gown: { top: { end: 1.3, sleeve: 0, loose: .15, neck: 'plunge' }, bottom: { skirt: .95, flare: 2.2, slit: .62, folds: 1 } },
    slip: { top: { start: .12, end: 1.3, sleeve: 0, loose: .3, neck: 'strap' }, bottom: { skirt: .34, flare: 1.8 } }, skater: { top: { end: 1.2, sleeve: .3, loose: .4, sw: 1.2, neck: 'crew' }, bottom: { skirt: .3, flare: 6, folds: 1 } }, gown: { top: { start: .3, end: 1.3, sleeve: 0, loose: .2, neck: 'heart' }, bottom: { skirt: .97, flare: 7, folds: 1 } },
    tee_dress: { top: { end: 1.4, sleeve: .5, loose: 1.4, sw: 2.4, neck: 'crew', join: 1 }, bottom: { skirt: .3, flare: .9 } }, polo_dress: { top: { end: 1.4, sleeve: .42, loose: 1, sw: 1.6, neck: 'collar', front: 'placket', join: 1, collar2: 1 }, bottom: { skirt: .3, flare: .9 } }, sweater_dress: { top: { end: 1.5, sleeve: .97, loose: 1.6, sw: 1.8, neck: 'turtle', cuff: 1, join: 1 }, bottom: { skirt: .27, flare: 1 } }, shirt_dress: { top: { end: 1.2, sleeve: .7, loose: .9, sw: 1.2, neck: 'collar' }, bottom: { skirt: .36, flare: 1.8, front: 1, sash: 1 } },
    knit_dress: { top: { end: 1.3, sleeve: .97, loose: .4, sw: .6, neck: 'crew', join: 1 }, bottom: { skirt: .68, flare: .5 } }, wrap_dress: { top: { end: 1.2, sleeve: .8, loose: .5, sw: 1.4, neck: 'vneck', wrap: 1 }, bottom: { skirt: .58, flare: 3, front: 1, sash: 1 } }, lace_dress: { top: { end: 1.2, sleeve: .97, loose: .3, sw: .5, neck: 'frill' }, bottom: { skirt: .93, flare: 2.8 } }, bodycon: { top: { start: .14, end: 1.3, sleeve: 0, loose: .1, neck: 'strap', join: 1 }, bottom: { skirt: .24, flare: .1 } }, cocktail: { top: { start: .12, end: 1.2, sleeve: .26, loose: .2, sw: .9, neck: 'off', off: 1 }, bottom: { skirt: .34, flare: .4 } },
    sundress: { top: { start: .14, end: 1.2, sleeve: 0, loose: .3, neck: 'strap' }, bottom: { skirt: .44, flare: 4.6, folds: 1 } }, tea_dress: { top: { end: 1.2, sleeve: .32, loose: .4, sw: 1.1, puff: 1.6, neck: 'square' }, bottom: { skirt: .52, flare: 4.6, folds: 1 } }, boho: { top: { end: 1.2, sleeve: .32, loose: .4, sw: 1.1, puff: 1.7, neck: 'square' }, bottom: { skirt: .94, flare: 6, tiers: 3 } }, babydoll_dress: { top: { end: .8, sleeve: .3, loose: .4, sw: 1.1, puff: 1.7, neck: 'square' }, bottom: { skirt: .2, flare: 5.4, folds: 1, from: .62 } }, collar_dress: { top: { end: 1.2, sleeve: .32, loose: .4, sw: 1.1, puff: 1.5, neck: 'peter', front: 'buttons' }, bottom: { skirt: .28, flare: 5, pleats: 1 } }, tennis_dress: { top: { end: 1.2, sleeve: 0, loose: .3, neck: 'racer' }, bottom: { skirt: .22, flare: 5, pleats: 1 } }, halter_maxi: { top: { end: 1.2, sleeve: 0, loose: .2, neck: 'halter' }, bottom: { skirt: .94, flare: 3.4, folds: 1 } }, ballgown: { top: { start: .3, end: 1.2, sleeve: 0, loose: .1, neck: 'heart' }, bottom: { skirt: .98, flare: 12, folds: 1 } },
    // over = worn over the top slot; r = trouser legs
    overalls: { over: 1, bib: 1, bottom: { r: [1, 1.6, 2.2], t: .97 } }, pinafore: { over: 1, bib: 1, bottom: { skirt: .32, flare: 3 } }, jumpsuit: { top: { end: 1.5, sleeve: .46, loose: 1, sw: 1.8, neck: 'collar', pockets: 1, join: 1 }, bottom: { r: [1.2, 1.8, 2], t: .96, sash: 1 } }, boiler_suit: { top: { end: 1.5, sleeve: .95, loose: 1, sw: 1.2, neck: 'collar', pockets: 1, join: 1 }, bottom: { r: [1.2, 1.8, 2], t: .96, pockets: 1, sash: 1 } }, wide_jumpsuit: { top: { start: .14, end: 1.4, sleeve: 0, loose: .3, neck: 'strap', join: 1 }, bottom: { r: [1.2, 2.2, 3.4], t: .99, over: 1, sash: 1 } } };
  // ---------- undergarments: what is worn when the top or bottoms are 'none'. top and bottom are given per body; no top = bare chest ----------
  const BRA = { end: .66, sleeve: 0, loose: .1, neck: 'cups', cups: { band: 1.8 }, crop: 1, tuck: 1 }, SNUG = { r: [.2, .2, .25], t: .26, plain: 1, band: 1 }, LONGJ = { r: [.15, .15, .15], t: .95, plain: 1, band: 1 }, VB = { brief: { top: 1.34, leg: 1.72, dip: 3 } }, TRUNK = { brief: { top: 1.26, leg: 1.98, dip: 0, band: 1 } }, BOX = { r: [1, 1.5, 1.6], t: .25, plain: 1, band: 1, stripe: 0 };
  const UNDERS = { basic: { top: { feminine: BRA, neutral: TOPS.tank }, bottom: { feminine: VB, neutral: SNUG, masculine: SNUG } }, tights: { top: {}, bottom: { feminine: LONGJ, neutral: LONGJ, masculine: LONGJ } },
    lace: { top: { feminine: { ...BRA, lace: 1 } }, bottom: { feminine: { brief: { ...VB.brief, lace: 1 } } } }, bralette: { top: { feminine: { ...BRA, cups: { tri: 1, band: 3 } } }, bottom: { feminine: { brief: { top: 1.2, leg: 1.8, dip: 0 } } } }, sporty: { top: { feminine: { ...TOPS.sports_bra, trim: 1 }, neutral: { ...TOPS.sports_bra, trim: 1 } }, bottom: { feminine: TRUNK, neutral: TRUNK } },
    briefs: { top: { neutral: TOPS.tank }, bottom: { masculine: TRUNK, neutral: TRUNK } }, boxers: { top: { neutral: TOPS.tank }, bottom: { masculine: BOX, neutral: BOX } } };
  // which bodies a piece is made for (not listed = all), and what it becomes when the body changes
  const F_ = ['feminine'], M_ = ['masculine'], FN = ['feminine', 'neutral'], MN = ['masculine', 'neutral'];
  CT.fits = { top: { bikini: F_, plunge: F_, tie_crop: FN, stringer: M_, open_shirt: M_ }, bottom: { bikini_bottom: F_, swim_briefs: M_, micro_skirt: FN }, dress: { swimsuit: FN, cutout_suit: F_, bodysuit: FN, cutout_dress: F_, plunge_gown: F_ }, under: { lace: F_, bralette: F_, sporty: FN, briefs: MN, boxers: MN } };
  const SWAP = { top: { bikini: ['none', 'sports_bra'], plunge: ['tank', 'racer'], tie_crop: ['open_shirt'], stringer: [0, 'court_tank', 'racer'], open_shirt: [0, 'tie_crop', 'tie_crop'] }, bottom: { bikini_bottom: ['swim_briefs', 'trunks'], swim_briefs: [0, 'trunks', 'bikini_bottom'], micro_skirt: ['hot_pants'] }, dress: { cutout_suit: [0, 'swimsuit'], cutout_dress: [0, 'bodycon'], plunge_gown: [0, 'halter_maxi'] } }; // for [masculine, neutral, feminine]
  CT.suits = (slot, id, body) => { const f = (CT.fits[slot] || {})[id]; return !f || f.includes(CT.bodies[body] ? body : 'neutral'); };
  CT.optionsFor = (slot, body) => CT.catalog[slot].filter(id => CT.suits(slot, id, body));
  // change pieces that are not made for this body. Call it after changing c.body.
  CT.fitBody = c => { for (const s of ['under', 'top', 'bottom', 'dress']) { const p = c[s]; if (!p || CT.suits(s, p.id, c.body)) continue; const n = ((SWAP[s] || {})[p.id] || [])[['masculine', 'neutral', 'feminine'].indexOf(CT.bodies[c.body] ? c.body : 'neutral')], old = p.id; p.id = n || (s === 'under' ? 'basic' : 'none'); if (s === 'dress' && p.id === 'none' && /suit$/.test(old) && c.body === 'masculine') { c.top = { ...c.top, id: 'none' }; c.bottom = { ...c.bottom, id: 'swim_briefs', color: p.color, color2: p.color2 }; } } return c; };
  CT.groups = { swim: { top: ['bikini', 'rash_guard'], bottom: ['bikini_bottom', 'swim_briefs', 'trunks'], dress: ['swimsuit', 'cutout_suit', 'spring_suit'] }, revealing: { top: ['plunge', 'tie_crop', 'mesh_crop', 'stringer', 'open_shirt'], bottom: ['hot_pants', 'micro_skirt'], dress: ['bodysuit', 'cutout_dress', 'plunge_gown'] } };
  // everyday = fits the body and is neither underwear, swimwear nor a revealing piece. For random outfits.
  CT.everyday = (slot, body) => CT.optionsFor(slot, body).filter(id => !((slot === 'top' || slot === 'bottom') && id === 'none') && !Object.values(CT.groups).some(g => (g[slot] || []).includes(id)));
  // children are always fully dressed, whatever the data says
  const KID_NO = ['none', 'tank', 'racer', 'halter', 'corset', 'sports_bra', 'tube', 'cami', 'crop_cami', 'babydoll', 'laced_tank', 'off_shoulder', 'crop_tee', 'puff_crop', 'crop_shirt', 'crop_cardigan', 'crop_hoodie'];
  CT.dressKid = c => { const g = CT.groups, no = (s, id) => g.swim[s].includes(id) || g.revealing[s].includes(id); c.body = 'neutral'; c.build = 'slim'; c.under = { ...c.under, id: 'basic' }; if (KID_NO.includes(c.top.id) || no('top', c.top.id)) c.top = { ...c.top, id: 'tee' }; if (c.bottom.id === 'none' || ['mini', 'cutoffs'].includes(c.bottom.id) || no('bottom', c.bottom.id)) c.bottom = { ...c.bottom, id: 'shorts' }; if (no('dress', c.dress.id) || ['slip', 'bodycon', 'cocktail', 'gown', 'ballgown', 'lace_dress', 'halter_maxi'].includes(c.dress.id)) c.dress = { ...c.dress, id: 'none' }; for (const s of ['top', 'bottom', 'dress']) if (['mesh', 'lace'].includes(c[s].pattern)) c[s] = { ...c[s], pattern: 'solid' }; if (c.socks.id === 'fishnet') c.socks = { ...c.socks, id: 'none' }; return c; };
  // up = how far down the shin the shaft starts (negative reaches the thigh); low = how far the top sits below the ankle; dk = dark sole unless color2 is set
  const SHOES = { barefoot: { bare: 1 }, sneakers: { sole: 1.9, lace: 1 }, hightops: { up: .72, sole: 1.9, lace: 1 }, boots: { up: .45, sole: 2, dk: 1, eye: .08 }, platforms: { up: .6, sole: 3.4, dk: 1, foot: 1.12, eye: .35 }, heels: { low: 2, foot: .78, heel: 1 }, loafers: { low: 1.5, sole: 1, dk: 1, buckle: 1 },
    chunky: { sole: 3, lace: 1, foot: 1.16 }, slip_ons: { low: .4, sole: 1.9 }, oxfords: { low: 1, sole: 1.2, dk: 1, lace: 1 }, creepers: { low: 1, sole: 4.2, dk: 1, foot: 1.14, strap: 1 }, flats: { low: 3, foot: .92, bow: 1 }, mary_janes: { low: 3, strap: 1, sole: .9, dk: 1 }, platform_janes: { low: 2.4, strap: 1, sole: 4, dk: 1, foot: 1.1 }, chelsea: { up: .74, sole: 1.6, dk: 1, gusset: 1 }, cowboy: { up: .5, w: .2, sole: 1.4, dk: 1, stitch: 1 }, rain: { up: .46, w: .4, sole: 1.8 }, shearling: { up: .66, w: .9, foot: 1.1, sole: 1.4, fluff: 1 }, knee_boots: { up: .06, w: .2, sole: 1.3, dk: 1 }, thigh_boots: { up: -.3, sole: 1.3, dk: 1 },
    sandals: { open: 'cross', sole: 1.2, dk: 1 }, platform_sandals: { open: 'bar', sole: 3.4, dk: 1 }, slides: { open: 'wide', sole: 1.5, dk: 1 }, strappy_heels: { open: 'ankle', heel: 1, foot: .8, sole: .8, dk: 1 }, platform_heels: { low: 2, foot: .88, heel: 1, sole: 2.6 } };
  CT.catalog = {
    hair: ['bald', 'buzz', 'swoop', 'curls', 'bob', 'wolf', 'long', 'wavy', 'ponytail', 'buns', 'braids', 'afro', ...Object.keys(CT.hairX)], hat: ['none', 'cap', 'beanie', 'bucket', 'beret', 'cowboy', 'headphones', 'cat_ears', 'slouch', 'sunhat', 'bandana', 'crown', 'cat_headphones'],
    top: ['none', ...Object.keys(TOPS)], outer: ['none', ...Object.keys(OUTER)], bottom: ['none', ...Object.keys(BOTTOMS)], under: Object.keys(UNDERS), dress: ['none', ...Object.keys(DRESSES)],
    socks: ['none', 'ankle', 'crew', 'knee', 'striped', 'tights', 'fishnet'], shoes: Object.keys(SHOES),
    neck: ['none', 'choker', 'chain', 'pearls', 'pendant', 'scarf', 'tie', 'spiked', 'cross', 'dogtags', 'silk'], ears: ['none', 'studs', 'hoops', 'drops', 'stars', 'crosses'], wrist: ['none', 'watch', 'bangles', 'cuffs', 'studded', 'kandi'], bag: ['none', 'crossbody', 'backpack', 'purse', 'shoulder', 'tote', 'baguette', 'clutch', 'heart'], hand: ['none', 'phone', 'coffee', 'mic', 'boba', 'bottle'],
    belt: ['none', 'leather', 'studded', 'chain', 'corset', 'wallet_chain', 'belt_bag'], gloves: ['none', 'fingerless', 'lace', 'leather'], rings: ['none', 'rings'], hairacc: ['none', 'bow', 'big_bow', 'pearls', 'bar', 'headband', 'butterflies', 'flowers'], piercing: ['none', 'stud', 'septum', 'lip', 'brow'], pin: ['none', 'round', 'heart', 'star'], wings: ['none', 'angel', 'bat'], warmers: ['none', 'legwarmers'],
    pattern: ['solid', 'stripes', 'pinstripe', 'plaid', 'gingham', 'argyle', 'dots', 'checker', 'floral', 'leopard', 'tiedye', 'fairisle', 'block', 'sparkle', 'lace', 'mesh', 'heart', 'star', 'bolt', 'smile', 'skull', 'cherry', 'butterfly', 'daisy', 'moon', 'seven'], hairFx: ['none', 'tips', 'split', 'streaks']
  };

  // ---------- torso ----------
  function torsoTools(G) {
    const S = G.S, sh = S.sh, k = [[sh - 5 * G.u, G.neckHw], [sh - 2.6 * G.u, G.neckHw + .8 * G.u], [sh - .5 * G.u, G.shHw * .74], [sh + 1.6 * G.u, G.shHw - .5], [lerp(sh, S.waist, .42), G.chestHw], [S.waist, G.waistHw], [S.hip, G.hipHw], [S.crotch + 1, G.hipHw * .98], [S.crotch + 40, G.hipHw]];
    if (G.fem && !G.rear) k.splice(4, 1, [lerp(sh, S.waist, .24), lerp(G.shHw - .8, G.chestHw, .55)], [lerp(sh, S.waist, .45), G.chestHw + .85 * G.fem * G.u], [lerp(sh, S.waist, .72), lerp(G.chestHw, G.waistHw, .66)]);
    if (G.fem) k.splice(k.length - 3, 0, [lerp(S.waist, S.hip, .5), lerp(G.waistHw, G.hipHw, .66)]);
    const hw = y => { if (y <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (y <= k[i][0]) { const t = (y - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return lerp(k[i - 1][1], k[i][1], i < 4 ? t : smooth(t)); } return G.hipHw; };
    const cx = y => S.cx + lerp(G.chest[0], G.hip[0], smooth(clamp((y - sh - 4 * G.u) / (S.hip - sh - 4 * G.u), 0, 1)));
    const rest = (x, y) => { const f = clamp((S.waist - y) / (S.waist - sh), 0, 1); return y - G.chest[1] * f + G.tilt * f * (x - S.cx - G.chest[0]) / G.shHw * .7; };
    const Y = v => v < 1 ? lerp(sh, S.waist, v) : v < 2 ? lerp(S.waist, S.hip, v - 1) : lerp(S.hip, S.crotch, v - 2);
    const fill = (L, v0, v1, loose, o = {}) => {
      const y0 = Y(v0) - (v0 < 0 ? 0 : 0), y1 = Y(v1);
      L.fill(0, y0 - 4, S.canvas[0], y1 + 4, (x, y) => { const r = rest(x, y), d = x - cx(y); let w = hw(r) + loose * G.u * clamp((r - sh + 3 * G.u) / (5 * G.u), 0, 1); if (o.box && r > lerp(sh, S.waist, .42)) w = Math.max(w, lerp(G.chestHw, Math.max(G.hipHw, G.chestHw), clamp((r - sh) / (S.hip - sh), 0, 1)) + loose * G.u * .7); const q = d / w; return r >= y0 && r <= y1 + (o.flat ? 0 : (1 - q * q) * 1.1 * G.u) && Math.abs(d) <= w; });
      return L;
    };
    return { hw, cx, rest, Y, fill };
  }
  // the shape of the feminine chest, drawn as shadow on whatever covers it. loose cloth shows less of it
  const chest = (G, T) => ({ dx: G.chestHw * (.46 + .05 * (G.fem || .7)), r: (4.1 + .6 * (G.fem || .7)) * G.u, m: T.Y(.44), c: T.cx(T.Y(.44)) });
  function bustShade(L, G, T, loose) {
    if (!G.fem || G.rear || G.S.id === 'chibi') return; const { dx, r, m, c } = chest(G, T), u = G.u, snug = loose < .75, deep = loose > 2.2;
    L.each((x, y, i) => { if (L.lv[i] < 2 || L.lv[i] > 4) return; const a = x + .5 - c, s = a < 0 ? -1 : 1, b = T.rest(x + .5, y + .5) - m, p = a - s * dx, q = Math.hypot(p, b) / r, w = Math.hypot(p + 1.1 * u, b + (snug ? 1.9 : 1.2) * u) / r;
      if (q < 1 && w > .98 && b > (snug ? -.2 : .45) * r && !(deep && b < .7 * r)) L.lv[i] = snug && b > r * .72 && L.lv[i] === 2 ? 1 : 2;
      else if (!snug && !deep && s > 0 && b > r && b < r * 1.5 && Math.abs(p) < r * .5 && L.lv[i] === 3) L.lv[i] = 2; });
    if (snug) for (let b = -.1; b < .75; b += .12) L.px(c, m + G.chest[1] + b * r, 2);
  }
  // bra and bikini tops
  function drawCups(F, G, T, spec, item, slot) {
    const S = G.S, u = G.u, q = spec.cups, { dx, r, m, c } = chest(G, T), L = F.layer(item.color, slot), yb = m + r * .86, band = q.band * u, ya = m - r * 1.05, r2 = F.ramp(item.color2 || '#f7f1ea'), trim = [];
    const cup = (a, y) => { if (q.tri) { const t = (y - ya) / (yb - ya), X = a - dx; return t > 0 && t <= 1 && X > -(dx - .5 * u) * t && X < r * 1.1 * t; } return Math.hypot((a - dx) / (r * 1.12), (y - m) / r) < 1 && y > m - r * (.22 + .5 * clamp((a - .6 * u) / dx, 0, 1)); };
    L.fill(0, S.sh - 8 * u, F.W, yb + band + 6, (x, y) => { const b = T.rest(x, y), a = Math.abs(x - c); if (a > T.hw(b) + .25 * u) return false; if (b > yb - (q.tri || G.rear ? .4 : r * .45) && b < yb + band && (b > yb - .4 || a < dx)) return true; if (!G.rear && b < yb && cup(a, b)) return true;
      const y1 = G.rear ? yb : m - r * .5, y0 = S.sh - 3.6 * u, t = clamp((b - y0) / (y1 - y0), 0, 1); return b > y0 && b < y1 && Math.abs(a - (q.halter ? (G.rear ? 99 : lerp(G.neckHw + .4 * u, dx, t)) : lerp(6.1 * u, dx + (G.rear ? 1 : .6) * u, t))) < .62; });
    pattern(L, item, G, c, S.sh); L.shade(2, { hl: 1 });
    L.each((x, y, i) => { const b = T.rest(x + .5, y + .5), a = Math.abs(x + .5 - c); if (b > yb - .4 && L.lv[i] === 3 && !q.tri) L.lv[i] = 2; if (spec.lace && !G.rear && b < yb && cup(a, b) && !cup(a, b - 1.5)) trim.push([i, x]); });
    bustShade(L, G, T, 0); trim.forEach(([i, x]) => { L.r[i] = r2; L.lv[i] = x & 1 ? 2 : 3; }); if (spec.lace && !G.rear) { const y = Math.round(yb + G.chest[1]) - 1; for (const x of [-1, 0]) L.px(c + x, y, 3, r2); } L.commit();
  }
  // briefs, bikini bottoms and the lower half of one-piece suits
  function drawBrief(F, G, T, spec, item, slot) {
    const S = G.S, u = G.u, b = spec.brief, L = F.layer(item.color, slot), y0 = T.Y(b.top), yc = S.crotch + 2.6 * u, wc = (G.rear ? 3.8 : 2.7) * u, yl = T.Y(b.leg), r2 = F.ramp(item.color2 || '#f7f1ea');
    const top = (x, y) => y0 + (b.dip || 0) * u * (1 - Math.min(1, Math.abs(x - T.cx(y)) / (T.hw(y) * .95)) ** 1.3);
    L.fill(0, y0 - 2, F.W, yc + 1, (x, y) => { const a = Math.abs(x - T.cx(y)), h = T.hw(y) + .3 * u; if (a > h || y > yc || T.rest(x, y) < top(x, y)) return false; return y < lerp(yc, yl, Math.pow(clamp((a - wc) / (h - wc), 0, 1), G.rear ? 1.7 : .85)); });
    pattern(L, item, G, S.cx + G.hip[0], S.hip); L.shade(3, { hl: 1 }); const X = T.cx(S.hip);
    if (G.rear) L.line([[X, S.hip + 1], [X, yc]], 2); else if (slot !== 'dress' && b.leg > 1.9) L.line([[X, S.hip], [X, yc]], 2);
    if (b.band || b.lace) L.each((x, y, i) => { const d = T.rest(x + .5, y + .5) - top(x + .5, y + .5); if (d < (b.lace ? 1.4 : 2.3 * u)) { L.r[i] = r2; L.lv[i] = b.lace && x & 1 ? 2 : Math.max(2, L.lv[i]); } });
    if (b.cord && !G.rear) for (const [x, y] of [[-1, 0], [0, 0], [-1, 1], [0, 1], [-1, 2], [0, 2], [0, 3]]) L.px(X + x, y0 + 1.4 + y, 3, r2);
    L.commit(); if (b.ties) { const m = F.ramp(item.color); for (const s of [-1, 1]) { const x = Math.round(X + s * (T.hw(yl) + .4)) - (s > 0 ? 0 : 1), y = Math.round(T.Y(b.top + .12)); for (const [a, e] of [[1, -1], [2, -2], [1, 1], [1, 2], [2, 3], [0, 0]]) F.put(x + s * a, y + e, m, s > 0 ? 2 : 3, slot); } }
  }
  const EMBLEM = { heart: ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'], star: ['...X...', '...X...', 'XXXXXXX', '.XXXXX.', '.XX.XX.', 'X.....X'], bolt: ['..XXX', '.XXX.', 'XXXXX', '..XX.', '.XX..', '.X...'], smile: ['.XXXXX.', 'XX.X.XX', 'XXXXXXX', 'X.XXX.X', 'XX...XX', '.XXXXX.'],
    skull: ['.XXXXX.', 'XXXXXXX', 'X..X..X', 'XXX.XXX', '.XXXXX.', '.X.X.X.'], cherry: ['....XX.', '...X.X.', '..X..X.', 'XXX.XXX', 'XXX.XXX', '.X...X.'], butterfly: ['XX...XX', 'XXX.XXX', '.XXXXX.', '..XXX..', '.XX.XX.', '.X...X.'], daisy: ['..X.X..', '.XXXXX.', 'XX...XX', '.XXXXX.', '..X.X..'], moon: ['..XXX', '.XX..', 'XX...', 'XX...', '.XX..', '..XXX'], seven: ['XXXXX', 'XXXXX', '...XX', '..XX.', '..XX.', '.XX..'] };
  const SMALL = { heart: ['XX.XX', 'XXXXX', '.XXX.', '..X..'], star: ['..X..', 'XXXXX', '.XXX.', '.X.X.'], bolt: ['..XX', '.XX.', 'XXXX', '.XX.', '.X..'], smile: ['X..X', '....', 'X..X', '.XX.'] };
  const blend = (a, b, t = .5) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  function pattern(L, item, G, ox, oy, emblem) {
    const p = item.pattern; if (!p || p === 'solid') return; const F = L.F, r2 = F.ramp(item.color2 || '#ffffff'), u = G.S.id === 'chibi' ? .6 : 1; ox = Math.round(ox); oy = Math.round(oy);
    const m = (a, n) => ((a % n) + n) % n, s = n => Math.max(2, Math.round(n * u));
    if (p === 'stripes') L.recolor((x, y) => m(Math.floor(y) - oy, s(5)) < s(2) - (u < 1 ? 1 : 0), r2);
    if (p === 'checker') L.recolor((x, y) => (Math.floor((x - ox) / s(4)) + Math.floor((y - oy) / s(4))) & 1, r2);
    if (p === 'dots') L.recolor((x, y) => { const j = Math.floor((Math.floor(y) - oy) / s(4)); return m(Math.floor(y) - oy, s(4)) < (u < 1 ? 1 : 2) && m(Math.floor(x) - ox + (j & 1) * s(3), s(6)) < (u < 1 ? 1 : 2); }, r2);
    if (p === 'plaid') L.recolor((x, y) => { const a = m(Math.floor(x) - ox, s(7)), b = m(Math.floor(y) - oy, s(7)); return a === 0 || b === 0 || (a < s(3) && b < s(3) && (a + b) % 2 === 0); }, r2);
    const X = x => Math.floor(x) - ox, Y = y => Math.floor(y) - oy, half = () => F.ramp(blend(item.color, item.color2 || '#ffffff'));
    if (p === 'pinstripe') L.recolor(x => m(X(x), s(4)) === 0, r2);
    if (p === 'gingham') { const h = half(), n = s(4) >> 1, w = n * 2; L.recolor((x, y) => (m(X(x), w) < n) !== (m(Y(y), w) < n), h); L.recolor((x, y) => m(X(x), w) < n && m(Y(y), w) < n, r2); }
    if (p === 'argyle') { const h = half(), a = (x, y) => Math.abs(m(X(x), 8) - 4) / 4 + Math.abs(m(Y(y), 12) - 6) / 6; L.recolor((x, y) => a(x, y) < .86, r2); L.recolor((x, y) => Math.abs(a(x + 4, y + 6) - 1) < .14, h); }
    if (p === 'floral') { const g = F.ramp('#ffc94d'); L.recolor((x, y) => { const j = Math.floor(Y(y) / 7), a = m(X(x) + (m(j, 2) ? 4 : 0), 8), b = m(Y(y), 7); return Math.abs(a - 2) + Math.abs(b - 2) === 1; }, r2); L.recolor((x, y) => { const j = Math.floor(Y(y) / 7); return m(X(x) + (m(j, 2) ? 4 : 0), 8) === 2 && m(Y(y), 7) === 2; }, g); }
    if (p === 'leopard') { const k = F.ramp('#3b2430'); L.recolor((x, y) => { const j = Math.floor(Y(y) / 4), a = m(X(x) + m(j, 3) * 2, 6), b = m(Y(y), 4); return (b === 0 && a > 0 && a < 3) || (b === 1 && (a === 0 || a === 3)) || (b === 2 && a === 1 + m(j, 2)); }, k); }
    if (p === 'tiedye') { const h = half(), w = F.ramp('#f7f1ea'), f = (x, y) => Math.hypot(X(x), Y(y) - 9) * .8 + Math.sin(Math.atan2(Y(y) - 9, X(x)) * 3) * 1.4; L.recolor((x, y) => m(f(x, y), 6) < 2, r2); L.recolor((x, y) => m(f(x, y), 6) >= 2 && m(f(x, y), 6) < 3, h); L.recolor((x, y) => m(f(x, y), 6) >= 3 && m(f(x, y), 6) < 4, w); }
    if (p === 'fairisle') { const g = F.ramp('#c43d5a'); L.recolor((x, y) => { const b = Y(y), a = m(X(x), 4); return b > 2 && b < 17 && (b === 3 || b === 16 || (b === 6 && a < 2) || (b === 13 && a < 2) || (b === 9 && a === 0) || (b === 10 && a !== 2 && a !== 0) || (b === 11 && a === 2)); }, r2); L.recolor((x, y) => { const b = Y(y), a = m(X(x), 4); return (b === 7 || b === 12) && a === 2; }, g); }
    if (p === 'block') L.recolor((x, y) => x > ox, r2);
    if (p === 'sparkle') L.recolor((x, y) => m(X(x) * 7 + Y(y) * 13, 11) === 0, r2);
    if ((p === 'lace' || p === 'mesh') && F.skin) L.recolor((x, y) => p === 'mesh' ? m(X(x), 2) === 0 && m(Y(y), 2) === 0 : m(X(x) + Y(y) * 2, 5) === 0 && m(Y(y), 4) < 3, F.skin);
    if (emblem && EMBLEM[p]) { const e = (u < 1 && SMALL[p] ? SMALL : EMBLEM)[p]; e.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === 'X') { const x = emblem[0] - (r.length / 2) + i, y = emblem[1] + j, I = Math.floor(y) * L.W + Math.floor(x); if (L.in(Math.floor(x), Math.floor(y))) L.r[I] = r2; } }); }
  }
  const BASE = { start: .3, end: .62, sleeve: 0, loose: .1, neck: 'band', crop: 1, tuck: 1 }; // base layer when no top is worn
  const items = { TOPS, OUTER, BOTTOMS, DRESSES }; void BASE;

  function drawTop(F, G, T, spec, item, slot) {
    if (spec.cups) return drawCups(F, G, T, spec, item, slot);
    const S = G.S, u = G.u, L = F.layer(item.color, slot), c0 = T.cx(S.sh), ch = S.id === 'chibi', sh = S.sh;
    T.fill(L, spec.start || -.28, spec.end, spec.loose, { box: spec.loose > .9 && !spec.crop });
    if (spec.flare) { const a = T.Y(.62), b = T.Y(spec.end); L.fill(0, a, F.W, b + 2, (x, y) => { const r = T.rest(x, y), t = clamp((r - a) / (b - a), 0, 1), d = Math.abs(x - T.cx(y)); return r > a && r < b + Math.sin(d * .9) * .8 && d < lerp(T.hw(a), Math.max(G.hipHw, T.hw(b)), t) + spec.flare * u * t; }); }
    if (spec.long) { const y0 = S.hip, y1 = lerp(S.hip, S.ankle, spec.long), kx = (G.leg.l[1][0] + G.leg.r[1][0]) / 2, w0 = G.hipHw + spec.loose * u; L.fill(0, y0, F.W, y1, (x, y) => { const t = clamp((y - y0) / (y1 - y0), 0, 1); return Math.abs(x - lerp(T.cx(S.hip), kx, t)) < w0 + 2.6 * u * t && y < y1; }); }
    const nk = spec.neck, e = (w, d) => L.erase((x, y) => { const r = T.rest(x, y) - sh + 2 * u; return r < d * u && (r <= 0 || ((x - c0) / (w * u)) ** 2 + (Math.max(0, r) / (d * u)) ** 2 < 1) && Math.abs(x - c0) < w * u; });
    if (nk === 'crew') e(5.4, 3.2); if (nk === 'scoop') { e(5.8, 8); L.erase((x, y) => T.rest(x, y) < sh + 7 * u && Math.abs(x - c0) > G.shHw - 3.6 * u); }
    if (nk === 'racer') { e(4.4, 6.4); L.erase((x, y) => T.rest(x, y) < sh + 8 * u && Math.abs(x - c0) > G.shHw - (4.8 - Math.max(0, T.rest(x, y) - sh) * .3) * u); } if (nk === 'square') L.erase((x, y) => T.rest(x, y) < sh + 4.4 * u && Math.abs(x - c0) < 5.4 * u);
    if (nk === 'vneck') L.erase((x, y) => { const r = T.rest(x, y) - sh + 3 * u; return r < 13 * u && Math.abs(x - c0) < 4.8 * u * (1 - r / (13 * u)); }); if (nk === 'peter' || nk === 'mandarin' || nk === 'frill') e(4, 1.6);
    if (nk === 'halter') L.erase((x, y) => { const r = T.rest(x, y) - sh; return r < 8 * u && Math.abs(x - c0) > 3 * u + Math.max(0, r) * .9; });
    if (nk === 'heart') { const y0 = T.Y(spec.start); L.erase((x, y) => T.rest(x, y) < y0 + 2.4 * u * (1 - Math.min(1, Math.abs(x - c0) / (4.5 * u))) + .8 * u * Math.max(0, Math.abs(x - c0) / (5 * u) - 1)); }
    if (nk === 'strap') { const y0 = T.Y(.3); L.erase((x, y) => { const r = T.rest(x, y), a = Math.abs(x - c0); return r < y0 + 2 * u * (1 - Math.min(1, a / (5 * u))) && !(a > 5.6 * u && a < 5.6 * u + 1.1); }); }
    if (nk === 'collar') L.erase((x, y) => { const r = T.rest(x, y) - sh + 3 * u; return Math.abs(x - c0) < 3.4 * u * (1 - r / (7 * u)) && r < 7 * u; });
    if (nk === 'plunge') { const yv = T.Y(.64); L.erase((x, y) => { const r = T.rest(x, y), a = Math.abs(x - c0); return r < yv && a < 4.6 * u * Math.sqrt(clamp((yv - r) / (yv - sh), 0, 1)) || r < T.Y(.3) && a > lerp(7.6 * u, G.chestHw, clamp((r - sh) / (T.Y(.3) - sh), 0, 1)); }); }
    if (nk === 'stringer') { e(5.6, 13); L.erase((x, y) => { const r = T.rest(x, y), t = clamp((r - sh) / (T.Y(.86) - sh), 0, 1); return t < 1 && Math.abs(x - c0) > lerp(7.4 * u, T.hw(r) + 1, t ** 1.6); }); }
    const og = y => 2.6 * u + clamp((T.rest(0, y) - sh) / 30, 0, 1) * 1.6 * u; if (nk === 'open') L.erase((x, y) => Math.abs(x - T.cx(y)) < og(y));
    if (spec.cutout && !G.rear) L.erase((x, y) => { const r = T.rest(x, y), p = (r - T.Y(.7)) / (T.Y(1.28) - T.Y(.7)); return p > 0 && p < 1 && Math.abs(x - T.cx(y)) > T.hw(r) - (T.hw(r) - 2.4 * u) * Math.sin(p * Math.PI) ** .6; });
    if (spec.cutout && G.rear) L.erase((x, y) => { const r = T.rest(x, y); return r > T.Y(.62) && r < T.Y(1.24) && Math.abs(x - T.cx(y)) < T.hw(r) + 2; });
    if (spec.mesh) { const y0 = T.Y(.02), y1 = T.Y(spec.end) - 2.6 * u; L.erase((x, y) => { const r = T.rest(x, y); return r > y0 && r < y1 && (Math.floor(x) + Math.floor(y)) & 1; }); }
    pattern(L, item, G, c0, sh, [c0, Math.round(lerp(sh, S.waist, ch ? (item.id === 'hoodie' ? .5 : .32) : item.id === 'hoodie' ? .62 : .34)) + G.chest[1]]);
    if (spec.mesh) L.each((x, y, i) => { L.lv[i] = x > c0 + G.chestHw * .6 ? 2 : 3; }); else L.shade(spec.loose > 2 ? 6 : 5, { hl: ch ? 1 : 2, ky: 1 });
    if (slot !== 'outer' && !spec.mesh) bustShade(L, G, T, spec.loose); if (spec.panel && item.color2) L.recolor((x, y) => { const r = T.rest(x, y), a = Math.abs(x - T.cx(y)); return a > T.hw(r) * (r < T.Y(.3) ? .62 : .72); }, F.ramp(item.color2));
    if (nk === 'open' && !G.rear) for (const s of [-1, 1]) for (let y = sh; y < T.Y(spec.end) + 2; y++) L.px(T.cx(y) + s * (og(y) + 1.2) - (s < 0 ? .5 : 0), y, 2);
    const cy = v => T.Y(v) + G.chest[1], lo = S.lights ? 2 : 2;
    if (!ch && !spec.crop && spec.end > 1.4 && nk !== 'heart') { // folds gather toward the waist
      const w = T.hw(T.Y(1)) + spec.loose * u; L.line([[T.cx(T.Y(.8)) + w * .9, cy(.75)], [T.cx(T.Y(1)) + w * .35, cy(1.02)]], S.deep ? 1 : 2); L.line([[T.cx(T.Y(1)) - w, cy(1.05)], [T.cx(T.Y(1)) - w * .45, cy(1.25)]], lo); if (spec.loose > 1.4) L.line([[T.cx(T.Y(1.3)) - w, cy(1.5)], [T.cx(T.Y(1.3)) - w * .3, cy(1.62)]], lo);
    }
    if (spec.trim && item.color2) { const r2 = F.ramp(item.color2), hit = []; L.each((x, y, i) => { const r = T.rest(x, y), a = Math.abs(x + .5 - c0); if (nk !== 'back' && !spec.mesh && a < 7.4 * u && r < sh + 12 * u && (!L.in(x, y - 1) || (!L.in(x - 1, y) && x > c0) || (!L.in(x + 1, y) && x < c0) || !L.in(x, y - 2))) hit.push(i); if (r > T.Y(spec.end) - 2.2 * u && r < T.Y(spec.end) - .6 * u) hit.push(i); }); hit.forEach(i => { L.r[i] = r2; }); }
    if (spec.yoke && !ch) { L.line([[c0 - G.shHw, cy(.12)], [c0 - 5 * u, cy(.3)], [c0, cy(.14)], [c0 + 5 * u, cy(.3)], [c0 + G.shHw, cy(.12)]], 1, null, false); }
    if (spec.pockets && !ch) for (const s of [-1, 1]) { const px = c0 + s * G.chestHw * .56, py = Math.round(cy(spec.sleeve ? .4 : 1.2)); L.line([[px - 2.6 * u, py], [px + 2.6 * u, py]], 1); if (spec.sleeve) { L.line([[px - 2.6 * u, py], [px - 2.6 * u, py + 5 * u], [px + 2.6 * u, py + 5 * u], [px + 2.6 * u, py]], 2, null, false); L.px(px, py + 1.4 * u, 5); } }
    if (spec.wrap) L.line([[c0 + 4.6 * u, cy(-.06)], [c0 - .5 * u, cy(.36)], [T.cx(T.Y(1)) - G.waistHw, cy(1)]], 1); if (nk === 'off') { const y = cy(spec.start) + 3.4 * u; L.line([[c0 - G.shHw, y - 1], [c0, y + 1], [c0 + G.shHw, y - 1]], 1); }
    const fr = spec.front; if (fr && nk !== 'back') { const v0 = nk === 'vneck' ? .5 : nk === 'square' ? .3 : .08, v1 = fr === 'placket' ? .42 : spec.end - .04; if (fr === 'laces') { for (let v = v0; v < v1; v += .2) { L.px(c0 - 2, cy(v), 5); L.px(c0 + 1, cy(v), 5); L.px(c0 - 1, cy(v + .08), 5); L.px(c0, cy(v + .08), 5); } } else { const z = fr === 'zip' ? F.ramp('#d9d4e0') : undefined; L.line([[c0, cy(v0)], [T.cx(T.Y(v1)), cy(v1)]], z ? 3 : 2, z); if (!z && !ch) for (let v = v0 + .1; v < v1; v += fr === 'placket' ? .14 : .26) { L.px(T.cx(T.Y(v)), cy(v), 5); } } }
    if (spec.ruffle) { const y1 = T.Y(spec.end); L.each((x, y, i) => { const r = T.rest(x, y); if (r > y1 - 1.4 * u) L.lv[i] = x & 1 ? 1 : 3; else if (r > y1 - 2.4 * u) L.lv[i] = 2; }); }
    if (spec.cuff) { const y0 = T.Y(spec.end) - 3 * u; L.each((x, y, i) => { if (T.rest(x, y) > y0) { L.lv[i] = Math.max(1, (x & 1 && !ch ? 2 : L.lv[i]) - (y - y0 < 1 ? 1 : 0)); } }); }
    if (nk === 'hood' && !ch && !spec.crop) { L.line([[c0 - 4 * u, cy(.5)], [c0 - 4 * u, cy(.5)]], 3); const py = cy(1.35), pw = 6 * u, cc = T.cx(py); L.line([[cc - pw * .6, py], [cc + pw * .6, py], [cc + pw, py + 6 * u]], 1, null, false); L.line([[cc - pw * .6, py], [cc - pw, py + 6 * u]], 1, null, false); }
    if (nk === 'collar' && fr !== 'placket') { const wy = cy(.1); L.line([[c0, wy], [T.cx(S.hip), cy(spec.end) + 2]], S.deep ? 1 : 2); if (!ch) for (let v = .25; v < spec.end - .1; v += .33) L.px(T.cx(T.Y(v)) + 1.5, cy(v), 5); }
    if (nk === 'heart' && slot === 'top' && !ch) { for (let v = .5; v < 1.4; v += .2) { L.px(c0 - 1, cy(v), 1); L.px(c0 + 1, cy(v), 1); L.px(c0, cy(v + .1), 1); } L.line([[c0 - 5 * u, cy(.45)], [c0 - 3.5 * u, cy(1.5)]], 2); L.line([[c0 + 5 * u, cy(.45)], [c0 + 3.5 * u, cy(1.5)]], S.deep ? 1 : 2); }
    if (spec.one) { const y1 = Math.floor(T.Y(spec.end)) - 3; L.each((x, y, i) => { if (y > y1 && L.in(x, y1)) L.lv[i] = L.lv[y1 * L.W + x]; }); }
    L.commit(spec.mesh || spec.one ? { cast: 0 } : undefined);
    if (spec.knot && !G.rear) { const K = F.layer(item.color, slot), y = cy(spec.end), X = T.cx(T.Y(spec.end)); for (const s of [-1, 1]) K.limb([[X, y], [X + s * 3.4 * u, y + 3.8 * u]], [1.3 * u, 1 * u], 0, 2); K.circle(X, y, 1.8 * u); K.shade(1); K.px(X, y, 2); K.commit(); }
    if (nk === 'turtle') { const N = F.layer(item.color, slot), ny = S.head.top + S.head.h + G.chest[1]; N.rect(c0 - G.neckHw - .9, ny - 1, 2 * G.neckHw + 1.8, sh - ny + (ch ? 0 : -1)).shade(3); if (!ch) N.line([[c0 - 6, ny + 1], [c0 + 6, ny + 1]], 2); N.commit(); }
    if (nk === 'mandarin' || nk === 'frill') { const fl = nk === 'frill', N = F.layer(item.color, slot), ny = fl ? S.head.top + S.head.h + G.chest[1] + 2 : sh - 5 * u + G.chest[1]; N.rect(c0 - G.neckHw - .9, ny, 2 * G.neckHw + 1.8, sh - ny - .5 + G.chest[1]); if (fl) for (let x = -G.neckHw - 2; x < G.neckHw + 2; x += 2) N.set(Math.round(c0 + x), Math.round(ny), 4); N.shade(2); if (!fl) N.line([[c0, ny], [c0, ny + 4]], 1); N.commit(); if (fl) { const J = F.layer(item.color, slot); J.poly([[c0 - 2 * u, sh - 1], [c0 + 2 * u, sh - 1], [c0 + 3.4 * u, cy(.42)], [c0, cy(.5)], [c0 - 3.4 * u, cy(.42)]], false); J.shade(2); for (let v = .12; v < .44; v += .12) J.line([[c0 - 4 * u, cy(v)], [c0 + 4 * u, cy(v)]], 2); J.commit(); } }
    if (nk === 'peter') { const H = F.layer(item.color2 || '#f7f1ea', slot), y = sh + G.chest[1]; for (const s of [-1, 1]) H.poly([[c0 + s * 3 * u, y - 3.4 * u], [c0 + s * 6.4 * u, y - 1 * u], [c0 + s * 6.4 * u, y + 2.2 * u], [c0 + s * 3 * u, y + 3.4 * u], [c0 + s * .4 * u, y + .6 * u]]); H.shade(1); H.commit(); }
    if (spec.bow) { const H = F.layer(item.color, slot), y = sh + G.chest[1] + 2 * u; for (const s of [-1, 1]) { H.poly([[c0, y], [c0 + s * 5 * u, y - 2.4 * u], [c0 + s * 5 * u, y + 2.4 * u]], false); H.limb([[c0, y], [c0 + s * 2 * u, y + 6 * u]], [.8 * u, 1 * u], 0, 2); } H.shade(1); H.px(c0, y, 1); H.commit(); }
    if (nk === 'hood' && ch) { const w = F.ramp('#f4efe8'), y = sh + G.chest[1]; for (const x of [-2, 1]) for (let k = 0; k < 2; k++) F.put(c0 + x, y + 1 + k, w, 3, slot); }
    else if (nk === 'hood') { const H = F.layer(item.color, slot), y = sh + G.chest[1]; H.poly([[c0 - 6.6 * u, y - 5 * u], [c0 - 8 * u, y - 1 * u], [c0 - 3 * u, y + 3.2 * u], [c0, y + 4.4 * u], [c0 + 3 * u, y + 3.2 * u], [c0 + 8 * u, y - 1 * u], [c0 + 6.6 * u, y - 5 * u], [c0 + 4 * u, y - 1.5 * u], [c0, y + 1 * u], [c0 - 4 * u, y - 1.5 * u]]).shade(2); H.commit(); if (!ch) { const w = F.ramp('#f4efe8'); for (const s of [-1, 1]) for (let k = 0; k < 4 * u; k++) F.put(c0 + s * 2.4 * u + (s < 0 ? -1 : 0), y + 4 * u + k, w, s > 0 ? 2 : 3, slot); } }
    if (nk === 'collar' || (nk === 'open' && !G.rear)) { const H = F.layer(spec.collar2 ? item.color2 || '#f7f1ea' : item.color, slot), y = sh + G.chest[1]; for (const s of [-1, 1]) H.poly([[c0 + s * 3.2 * u, y - 4.4 * u], [c0 + s * 6 * u, y - 2 * u], [c0 + s * 4.4 * u, y + 2.6 * u], [c0 + s * .8 * u, y + 1 * u]], false); H.shade(2); H.commit(); }
  }

  function drawOuter(F, G, T, spec, item) {
    const S = G.S, u = G.u, L = F.layer(item.color, 'outer'), id = spec.kind || item.id, lap = id === 'blazer' || id === 'peacoat', c0 = T.cx(S.sh), sh = S.sh, ch = S.id === 'chibi', cy = v => T.Y(v) + G.chest[1], r2 = F.ramp(item.color2 || '#f7f1ea');
    T.fill(L, -.28, spec.end, spec.loose, { box: 1 });
    if (spec.long) { const y0 = S.hip, y1 = lerp(S.hip, S.ankle, spec.long), kx = (G.leg.l[1][0] + G.leg.r[1][0]) / 2, w0 = G.hipHw + spec.loose * u; L.fill(0, y0, F.W, y1, (x, y) => { const t = clamp((y - y0) / (y1 - y0), 0, 1); return Math.abs(x - lerp(T.cx(S.hip), kx, t)) < w0 + 2.6 * u * t && y < y1; }); }
    const gap = y => { const r = y - sh; return spec.closed ? 0 : lap ? lerp(5 * u, .6, clamp(r / (T.Y(1.15) - sh), 0, 1)) + (r > T.Y(1.4) - sh ? (r - T.Y(1.4) + sh) * .35 : 0) : Math.max(2.6 * u, G.chestHw * spec.gap) + clamp((y - S.hip) / (30 * u), 0, 1) * 2 * u; };
    if (spec.closed) L.erase((x, y) => { const r = T.rest(x, y) - sh + 3 * u; return r < 4 * u && Math.abs(x - c0) < 3.4 * u * (1 - r / (4 * u)); });
    else L.erase((x, y) => Math.abs(x - T.cx(y)) < gap(T.rest(x, y)));
    pattern(L, item, G, c0, sh);
    if (id === 'wind') { L.recolor((x, y) => T.rest(x, y) > T.Y(.42), F.ramp('#f7f1ea')); L.recolor((x, y) => T.rest(x, y) > T.Y(.86), r2); } if (id === 'track') L.recolor((x, y) => { const r = T.rest(x, y) - T.Y(.3); return r > 0 && r < 4.6 * u && !(r > 1.8 * u && r < 2.8 * u); }, r2); if (id === 'kimono') L.recolor((x, y) => Math.abs(x - T.cx(y)) < gap(T.rest(x, y)) + 2.4 * u, r2);
    L.shade(id === 'puffer' ? 4 : 5, { hl: ch ? 1 : 2, ky: 1 }); if (id !== 'puffer' && id !== 'fur') bustShade(L, G, T, Math.max(1, spec.loose));
    const edge = (off, lv, v0, v1) => { for (const s of [-1, 1]) for (let y = cy(v0); y < cy(v1); y++) L.px(T.cx(y) + s * (gap(y) + off) - (s < 0 ? .5 : 0), y, lv); };
    if (spec.closed) { const z = F.ramp('#d9d4e0'); L.line([[c0, cy(.02)], [T.cx(T.Y(spec.end)), cy(spec.end)]], 3, z); L.each((x, y, i) => { if (T.rest(x, y) > T.Y(spec.end) - 2.6 * u) L.lv[i] = x & 1 && !ch ? 1 : 2; }); }
    if (id === 'knit') { edge(.2, 2, .05, spec.long ? 3 : spec.end); edge(1.4, 2, .05, spec.long ? 3 : spec.end); if (!ch && spec.end > 1) for (let v = .5; v < spec.end; v += .4) L.px(T.cx(T.Y(v)) + gap(T.Y(v)) + 1.4, cy(v), 5); L.each((x, y, i) => { if (!spec.long && T.rest(x, y) > T.Y(spec.end) - 2.6 * u) L.lv[i] = x & 1 && !ch ? 1 : 2; }); if (spec.end > 2 && !ch) for (const s of [-1, 1]) { const px = T.cx(S.hip) + s * (G.hipHw * .84); L.line([[px - 2.6 * u, cy(1.75)], [px + 2.6 * u, cy(1.75)]], 1); } }
    if (id === 'biker') { const z = F.ramp('#d9d4e0'); L.each((x, y, i) => { if (T.rest(x, y) > T.Y(spec.end) - 2.8 * u) L.lv[i] = 2; }); edge(.4, 3, .5, spec.end); for (const s of [-1, 1]) for (let y = cy(.5); y < cy(spec.end); y++) L.px(T.cx(y) + s * (gap(y) + .4) - (s < 0 ? .5 : 0), y, 3, z); L.line([[c0 + G.chestHw * .6, cy(.75)], [c0 + G.chestHw * 1.1, cy(.62)]], 3, z); L.line([[c0 - G.chestHw * .6, cy(.85)], [c0 - G.chestHw * 1.1, cy(.72)]], 3, z); }
    if (id === 'shirt') { edge(1, 2, .1, spec.end); if (!ch) for (let v = .3; v < spec.end; v += .5) L.px(T.cx(T.Y(v)) + gap(T.Y(v)) + 1.4, cy(v), 5); }
    if (spec.pockets && !ch) for (const s of [-1, 1]) { const px = c0 + s * (G.chestHw * .84), py = Math.round(cy(.36)); L.line([[px - 2.6 * u, py], [px + 2.6 * u, py]], 1); L.line([[px - 2.6 * u, py], [px - 2.6 * u, py + 5.4 * u], [px + 2.6 * u, py + 5.4 * u], [px + 2.6 * u, py]], 2, null, false); L.px(px, py + 1.4 * u, 5); }
    if (spec.letter && !ch) ['.XXX', 'X...', '.XX.', '...X', 'XXX.'].forEach((r, j) => { for (let i = 0; i < 4; i++) if (r[i] === 'X') L.px(c0 + G.chestHw * .62 + i, cy(.34) + j, 3, r2); });
    if (id === 'peacoat' && !ch) { const g = F.ramp('#ffc94d'); for (const s of [-1, 1]) for (const v of [1.2, 1.6, 2.1]) L.px(T.cx(T.Y(v)) + s * 3.4 * u, cy(v), 4, g); L.line([[T.cx(S.waist) + 1, cy(1.1)], [T.cx(S.hip) + 1, cy(spec.end) + 1]], 1); }
    if (id === 'parka' && !ch) { L.line([[T.cx(S.waist) - 14 * u, cy(1)], [T.cx(S.waist) + 14 * u, cy(1)]], 1); edge(1, 2, .1, 3); for (const s of [-1, 1]) { const px = T.cx(S.hip) + s * G.hipHw; L.line([[px - 3.4 * u, cy(1.8)], [px + 3.4 * u, cy(1.8)]], 1); L.line([[px - 3.4 * u, cy(1.8)], [px - 3.4 * u, cy(2.9)], [px + 3.4 * u, cy(2.9)]], 2, null, false); } }
    if (spec.sash) { L.each((x, y, i) => { const r = T.rest(x, y) - T.Y(.98); if (r > 0 && r < 2.6 * u) L.lv[i] = r < 1 ? 1 : 2; }); }
    if (id === 'bomber' || id === 'puffer') { const y0 = T.Y(spec.end) - 3.2 * u; L.each((x, y, i) => { if (T.rest(x, y) > y0) L.lv[i] = x & 1 && !ch ? 1 : 2; }); if (item.color2) L.recolor((x, y) => T.rest(x, y) > y0, F.ramp(item.color2)); edge(.6, S.lights ? 5 : 2, .1, spec.end); }
    if (id === 'puffer') for (let v = .3; v < spec.end - .25; v += ch ? .5 : .32) L.each((x, y, i) => { const r = T.rest(x, y) - T.Y(v); if (r >= 0 && r < 1) L.lv[i] = S.deep ? 1 : 2; else if (r >= 1 && r < 2 && S.lights && !ch) L.lv[i] = Math.max(L.lv[i], 4); });
    if (id === 'denim' && !ch) { const st = F.ramp('#f0c987'); for (const s of [-1, 1]) { const px = c0 + s * (G.chestHw * .68), py = Math.round(cy(.32)); L.line([[px - 3 * u, py], [px + 3 * u, py]], 1); L.line([[px - 3 * u, py + 2 * u], [px, py + 3 * u], [px + 3 * u, py + 2 * u]], 2, null, false); L.px(px, py + 1, 3, st); L.line([[px + s * 1, py + 4 * u], [T.cx(T.Y(1.4)) + s * gap(S.hip) * 1.5, cy(1.5)]], 2); } edge(1, 2, .1, spec.end); L.each((x, y, i) => { if (T.rest(x, y) > T.Y(spec.end) - 2.4 * u) L.lv[i] = Math.max(1, L.lv[i] - 1); }); }
    if (id === 'denim' && ch) edge(1, 2, .1, spec.end);
    if (id === 'vest' && !ch) for (const s of [-1, 1]) { const px = T.cx(S.waist) + s * G.waistHw * .85; L.line([[px - 2.5 * u, cy(1.15)], [px + 2.5 * u, cy(1.15)]], 1); }
    if ((lap || id === 'coat') && !ch) { for (const s of [-1, 1]) { const px = T.cx(S.hip) + s * (G.hipHw * .8); L.line([[px - 3 * u, cy(1.75)], [px + 3 * u, cy(1.65)]], 1); } const g = F.ramp('#e8b84a'); if (id === 'coat') for (const v of [.9, 1.5]) L.px(T.cx(T.Y(v)) + gap(T.Y(v)) + 1.5, cy(v), 4, g); else if (id === 'blazer') L.px(T.cx(T.Y(1.15)) - 1.5, cy(1.2), 4, g); }
    if (id === 'fur') { let n = 0; const add = []; L.each((x, y) => { if (!L.in(x - 1, y) && (y % 3)) add.push([x - 1, y]); if (!L.in(x + 1, y) && (y % 3 !== 1)) add.push([x + 1, y]); if (!L.in(x, y + 1) && (x % 3)) add.push([x, y + 1]); if ((x * 2 + y * 3) % (ch ? 9 : 11) === 0) { n++; add.push([x, y, 4], [x + 1, y + 1, 2], [x + 2, y + 1, 2]); } }); add.forEach(([a, b, l]) => l ? L.px(a, b, S.lights || l < 3 ? l : 2) : L.set(a, b, 2)); }
    L.commit();
    if (lap || id === 'coat' || id === 'biker') { const H = F.layer(item.color, 'outer'); for (const s of [-1, 1]) { const g0 = gap(sh), yb = cy(lap ? 1.05 : .62), xb = T.cx(yb) + s * gap(T.Y(lap ? 1.05 : .62)); H.poly([[c0 + s * 3.8 * u, sh - 4 * u + G.chest[1]], [c0 + s * 6.4 * u, cy(0)], [c0 + s * 7.6 * u, cy(.26)], [c0 + s * 5.8 * u, cy(.3)], [c0 + s * 6 * u, cy(.42)], [xb, yb], [c0 + s * (g0 - .4), cy(.16)]], false); } H.shade(2, { hl: 1 }); H.commit({ cast: 1 }); }
    if (['bomber', 'puffer', 'denim', 'fur', 'wind', 'track', 'shirt', 'parka'].includes(id)) { const H = F.layer((id === 'bomber' || spec.fleece || id === 'parka' || id === 'track') && item.color2 ? item.color2 : item.color, 'outer'), w = id === 'bomber' ? 1 : id === 'parka' ? 3.2 : spec.fleece ? 2.6 : ['denim', 'shirt', 'track', 'wind'].includes(id) ? 1.6 : 2.6; for (const s of [-1, 1]) H.limb([[c0 + s * (G.neckHw + 1.6 * u), sh - 3.6 * u + G.chest[1]], [c0 + s * (G.neckHw + 2.2 * u), sh + G.chest[1]], [c0 + s * (gap(sh) + 1.2 * u), cy(.17)]], [w * u, w * u * 1.1, w * u * .9], 0, 2); H.shade(2); H.commit(); }
  }

  // ---------- legs ----------
  function drawBottom(F, G, T, spec, item, slot) {
    if (spec.brief) return drawBrief(F, G, T, spec, item, slot);
    const S = G.S, u = G.u, L = F.layer(item.color, slot), ch = S.id === 'chibi', yw = T.Y(1.25);
    const sash = y => { if (spec.sash) L.each((a, b, i) => { const r = T.rest(a, b) - y; if (r >= 0 && r < 2.4 * u) { L.lv[i] = r < 1 ? 2 : 3; if (item.color2) L.r[i] = F.ramp(item.color2); } }); };
    if (spec.skirt) {
      const y0 = T.Y(spec.from || (slot === 'dress' ? 1 : 1.12)), y1 = lerp(S.hip, S.ankle + 3 * u, spec.skirt), kx = (G.leg.l[1][0] + G.leg.r[1][0]) / 2, fx = (G.leg.l[2][0] + G.leg.r[2][0]) / 2, cx = y => { const t = clamp((y - S.hip) / (S.ankle - S.hip), 0, 1); return y < S.hip ? T.cx(y) : t < .5 ? lerp(T.cx(S.hip), kx, t * 2) : lerp(kx, fx, t * 2 - 1); };
      const hw = y => { const b = y < S.hip ? T.hw(y) + .8 * u : G.hipHw + .8 * u; return b + spec.flare * u * Math.pow(clamp((y - y0) / (y1 - y0), 0, 1), spec.flare > 4 ? .8 : 1.1); }, pl = ch ? 3 : 4;
      L.fill(0, y0, F.W, y1 + 3, (x, y) => { const d = x - cx(y), w = hw(y), q = d / w; return y > y0 && Math.abs(d) <= w && y < y1 + (spec.pleats ? (Math.floor((d + 100) / pl) & 1 ? 1 : 0) : (1 - q * q) * 1.6 * u) + (spec.folds ? Math.sin(q * 7) * .8 * u : 0); });
      if (spec.tulle) L.each((x, y, i) => { if (y > y1 && (x & 1)) L.lv[i] = -1; }); if (spec.slit) { const ys = lerp(y0, y1, 1 - spec.slit); L.erase((x, y) => y > ys && Math.abs(x - cx(y) - hw(y) * .42) < .6 + (y - ys) * .11); }
      pattern(L, item, G, S.cx + G.hip[0], S.hip);
      L.shade(6, { hl: ch ? 1 : 2, ky: 1 }); const wh = hw(y1), at = (q, t) => { const y = lerp(y0, y1, t); return [cx(y) + q * hw(y), y]; };
      if (spec.tiers) for (let i = 1; i <= spec.tiers; i++) { const t = i / (spec.tiers + 1), y = Math.round(lerp(y0, y1, t)); L.each((a, b, k) => { if (b === y) L.lv[k] = 1; else if (b === y + 1 || (b === y + 2 && a & 1)) L.lv[k] = 2; }); }
      if (spec.tulle) { for (let i = -4; i <= 4; i++) L.line([at(i / 5, .15), at(i / 4.4, 1)], i & 1 ? 2 : 4); L.each((a, b, i) => { if ((a + b) % 4 === 0 && b > y0 + 4) L.lv[i] = 2; }); }
      if (spec.flaps && !ch) for (const s of [-1, 1]) { const [x, y] = at(s * .62, .42); L.line([[x - 3 * u, y], [x + 3 * u, y]], 1); L.line([[x - 3 * u, y], [x - 3 * u, y + 6 * u], [x + 3 * u, y + 6 * u], [x + 3 * u, y]], 2, null, false); L.px(x, y + 1.6 * u, 5); }
      if (spec.seam && !ch) { const g = F.ramp('#f0c987'); L.line([at(0, 0), at(0, 1)], 2); for (let t = .06; t < .96; t += .11) { const [x, y] = at(0, t); L.px(x + 1, y, 4, g); } } if (spec.front && !ch) { L.line([at(.12, 0), at(.2, 1)], 2); } if (spec.slit && !ch) L.line([at(.42, .3), at(.42, 1 - spec.slit)], 2); sash(y0);
      if (spec.pleats) for (let i = -5; i <= 5; i++) { const q = i / 5; if (ch && i % 2) continue; L.line([[cx(y0) + q * hw(y0), y0 + 3 * u], [cx(y1) + q * wh, y1 + 2]], i > 1 ? (S.deep ? 1 : 2) : 2); if (S.lights && !ch && i < 2) L.line([[cx(y0) + q * hw(y0) + 1, y0 + 5 * u], [cx(y1) + q * wh + 1, y1]], 4); }
      if (spec.folds) for (const [q, l] of ch ? [[.35, 2]] : [[-.55, 2], [-.1, 2], [.3, 2], [.62, 1]]) L.line([[cx(y0) + q * hw(y0) * .8, lerp(y0, y1, .22)], [cx(y1) + q * wh * .9, lerp(y0, y1, .6)], [cx(y1) + q * wh, y1 + 2]], S.deep ? l : 2);
      if (slot !== 'dress') L.each((x, y, i) => { if (y < y0 + 2.2 * u) L.lv[i] = Math.max(1, L.lv[i] - 1); });
      L.commit({ cast: Math.max(2, Math.round(3 * u)) }); return;
    }
    T.fill(L, slot === 'dress' ? 1 : 1.2, 3.1, .9, { flat: 1 }); const R = G.legR.map((r, i) => r + spec.r[i] * (ch ? ({ skinny: .2, wide: .95 }[item.id] || .5) : u));
    for (const s of ['l', 'r']) L.limb(G.leg[s], R, 0, spec.t);
    const inseam = y => { const a = G.leg.l, b = G.leg.r, t = clamp((y - a[0][1]) / (a[2][1] - a[0][1]), 0, 1); return (lerp(a[0][0], a[2][0], t) + lerp(b[0][0], b[2][0], t)) / 2; };
    // keep a readable gap between the legs
    L.erase((x, y) => { const a = G.leg.l, b = G.leg.r, t = clamp((y - a[0][1]) / (a[2][1] - a[0][1]), 0, 1), m = (lerp(a[0][0], a[2][0], t) + lerp(b[0][0], b[2][0], t)) / 2; return y > S.crotch + 3 * u && Math.abs(x - m) < (S.outline ? 1 : .6) && spec.r[2] < 4 && G.leg.l[2][1] === G.leg.r[2][1]; });
    pattern(L, item, G, S.cx + G.hip[0], S.hip); L.shade(3, { hl: 1 });
    if (spec.rips && F.skin) for (const s of ['l', 'r']) { const [h, k] = G.leg[s], r = R[1], w = F.ramp('#f7f1ea'); L.each((x, y, i) => { const a = x + .5 - k[0], b = y - Math.round(k[1]); if (Math.abs(a) < r * .72 && b > -3 && b < 3) { L.r[i] = b === -1 || b === 2 ? w : F.skin; L.lv[i] = 3; } if (s === 'l' && Math.abs(a - .6) < r * .5 && Math.abs(y - Math.round(lerp(h[1], k[1], .6))) < 1) { L.r[i] = F.skin; L.lv[i] = 3; } }); }
    if (spec.fray) { const w = F.ramp('#f7f1ea'), y1 = lerp(G.leg.l[0][1], G.leg.l[2][1], spec.t); L.each((x, y, i) => { if (y > y1 - 2 && (x + y) & 1) { L.r[i] = w; L.lv[i] = 3; } }); }
    if (spec.t > .5) for (let y = Math.round(S.crotch + 2 * u); y < S.ankle + 4; y++) { const x = inseam(y); L.px(x, y, S.outline ? 0 : 1); if (!ch) { L.px(x - 1, y, 2); if (!S.outline) L.px(x - 2, y, 2); } }
    for (const s of ['l', 'r']) {
      const sd = s === 'l' ? -1 : 1, [h, k, a] = G.leg[s], at = t => t < .5 ? [lerp(h[0], k[0], t * 2), lerp(h[1], k[1], t * 2)] : [lerp(k[0], a[0], t * 2 - 1), lerp(k[1], a[1], t * 2 - 1)];
      if (!ch && spec.t > .5) { const r = R[1]; L.line([[k[0] + r * .85, k[1] - 2 * u], [k[0] + r * .15, k[1] + .5 * u]], S.deep ? 1 : 2); if (S.lights) L.line([[k[0] - r * .9, k[1] + 2 * u], [k[0] - r * .1, k[1] + 3 * u]], 2); if (spec.r[2] > .7 && !spec.cuff) { const p = at(.9); L.line([[p[0] + R[2], p[1]], [p[0] - 1, p[1] + 1.5 * u]], 2); } }
      if (spec.pockets) { const p = at(.4), w = ch ? 2 : 3.4 * u, P = F.layer(item.color, slot), x = p[0] + sd * (R[1] - w * (ch ? .5 : .75)); P.rect(x - w, p[1] - 3 * u, w * 2, 8 * u); P.shade(2); P.line([[x - w, p[1] - 1 * u], [x + w, p[1] - 1 * u]], 1); L._pk = (L._pk || []).concat(P); }
      if (spec.stripe) { const st = F.ramp(item.color2 || '#ffffff'); L.recolor((x, y) => { const t = clamp((y - h[1]) / (a[1] - h[1]), 0, 1), p = at(t), r = t < .5 ? lerp(R[0], R[1], t * 2) : lerp(R[1], R[2], t * 2 - 1), d = (x - p[0]) * sd; return y > S.hip - 4 * u && d > r - 2.6 * u - (ch ? .8 : 0) && d < r - (ch ? 0 : .9); }, st); }
      if (spec.cuff) { const p = at(spec.t - .07); L.each((x, y, i) => { if (y > p[1] && Math.abs(x - p[0]) < 8 * u) L.lv[i] = x & 1 ? 1 : 2; }); }
    }
    const cxh = T.cx(S.hip); if (!ch && !spec.plain) { L.line([[cxh, yw + 3 * u], [cxh, S.crotch + 2 * u]], S.deep ? 1 : 2); if (!spec.stripe) for (const s of [-1, 1]) L.line([[cxh + s * 4.5 * u, yw + 2.5 * u], [cxh + s * (G.hipHw - .5), yw + 5 * u]], S.deep ? 1 : 2); }
    L.each((x, y, i) => { if (T.rest(x, y) < yw + 1.6 * u && T.rest(x, y) > yw + .2 * u) L.lv[i] = Math.max(1, L.lv[i] - 1); });
    if (spec.band) L.each((x, y, i) => { const r = T.rest(x, y) - yw; if (r < 2.2 * u) { L.r[i] = F.ramp(item.color2 || '#f7f1ea'); L.lv[i] = r < .6 * u ? 2 : 3; } }); if (spec.cord && !G.rear) { const w = F.ramp('#f7f1ea'); for (const [x, y] of [[-1, 0], [0, 0], [-1, 1], [0, 1], [-1, 2], [0, 2], [-1, 3], [0, 3], [0, 4]]) L.px(cxh + x, yw + 2 + y, 3, w); }
    sash(T.Y(1)); L.commit(); (L._pk || []).forEach(p => p.commit());
    if (['skinny', 'straight', 'ripped', 'baggy', 'flare', 'cutoffs'].includes(item.id)) { const g = F.ramp('#e8b84a'); if (!ch) F.put(cxh, yw + 1 * u, g, 4, slot); }
  }

  function drawLegs(F, G, c, t0leg) {
    const S = G.S, u = G.u, so = c.socks, L = F.layer(c.skin, 'body'), part = Q => { const [p, q] = [G.leg.l, G.leg.r]; if (t0leg > 0 && q[1][0] - p[1][0] > 4 && Math.abs(p[2][1] - q[2][1]) < 1) Q.erase((x, y) => { const t = clamp((y - p[0][1]) / (p[1][1] - p[0][1]), 0, 1); return t < 1 && Math.abs(x + (x % 1 ? 0 : .5) - (lerp(p[0][0], p[1][0], t) + lerp(q[0][0], q[1][0], t)) / 2) < 1.2; }); };
    for (const s of ['l', 'r']) { const [h, k, a] = G.leg[s]; L.limb([h, k, lerpP(k, a, .35), a], [G.legR[0], G.legR[1], G.legR[1] * .98, G.legR[2]], t0leg, 1.6); }
    part(L); L.shade(3, { hl: 1 }); if (S.id !== 'chibi') for (const s of ['l', 'r']) { const k = G.leg[s][1]; L.line([[k[0] - 1.5 * u, k[1] + 1], [k[0] + 1 * u, k[1] + 1.5]], 2); L.px(k[0] - 1, k[1] - 1, S.lights ? 4 : 3); } L.commit();
    if (so.id !== 'none') { const t0 = Math.max(t0leg, { ankle: .9, crew: .8, knee: .56, striped: .34, tights: 0, fishnet: 0 }[so.id]); const K = F.layer(so.color, 'socks'); for (const s of ['l', 'r']) { const [h, k, a] = G.leg[s], g = so.id === 'tights' || so.id === 'fishnet' ? .2 : .6 * u; K.limb([h, k, lerpP(k, a, .35), a], [G.legR[0] + g, G.legR[1] + g, G.legR[1] + g, G.legR[2] + g], t0, 1.6); } part(K);
      if (so.id === 'fishnet') { const n = S.id === 'chibi' ? 3 : 4; K.erase((x, y) => (Math.floor(x) + Math.floor(y)) % n !== 0 && (Math.floor(x) - Math.floor(y) + 400) % n !== 0); K.each((x, y, i) => { K.lv[i] = 3; }); K.commit({ outline: false, cast: 0 }); } else { K.shade(3, { hl: 1 }); if (so.id === 'striped') K.each((x, y, i) => { if (y % 6 < 3) K.r[i] = F.ramp(so.color2 || '#ffffff'); }); else if (so.id !== 'tights') for (const s of ['l', 'r']) { const [h, k, a] = G.leg[s], y = lerp(h[1], a[1], t0); K.each((x, y2, i) => { const d = y2 - y; if (Math.abs(x - k[0]) <= Math.abs(x - G.leg[s === 'l' ? 'r' : 'l'][1][0]) && d > 1.5 * u && d < 3 * u) K.r[i] = F.ramp(so.color2 || '#ffffff'); }); void k; } K.commit(); } }
    if (c.warmers.id !== 'none') { for (const s of ['l', 'r']) { const W = F.layer(c.warmers.color, 'warmers'), [h, k, a] = G.leg[s]; W.limb([h, k, lerpP(k, a, .35), a], [G.legR[0] + 1.2 * u, G.legR[1] + .9 * u, G.legR[1] + 1 * u, G.legR[2] + 2 * u], .6, .94); legGap(W, G, s); let y0 = 1e9, y1 = 0; W.each((x, y) => { y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); W.shade(3, { hl: 1 }); W.each((x, y, i) => { if (y < y0 + 3 || y > y1 - 3) W.lv[i] = x & 1 ? 1 : 3; else if (x % 3 === 0 && W.lv[i] > 2) W.lv[i] = 2; }); W.commit(); } }
  }
  const lerpP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

  // keep a gap between the legs when boots or leg warmers would otherwise touch
  function legGap(L, G, s) { const sd = s === 'l' ? -1 : 1, [, k, a] = G.leg[s], [, k2, a2] = G.leg[s === 'l' ? 'r' : 'l']; if ((k[0] - k2[0]) * sd < 4 || (a[0] - a2[0]) * sd < 4) return; const m = (k[0] + k2[0]) / 2, n = (a[0] + a2[0]) / 2; L.erase((x, y) => (x + (x % 1 ? 0 : .5) - lerp(m, n, clamp((y - k[1]) / (a[1] - k[1] || 1), 0, 1))) * sd < .7); }
  function drawShoes(F, G, c) {
    const S = G.S, u = G.u, it = c.shoes, id = it.id, q = SHOES[id] || SHOES.sneakers, ch = S.id === 'chibi';
    for (const s of ['l', 'r']) {
      const sd = s === 'l' ? -1 : 1, [h, k, a] = G.leg[s], gy = S.ground + (a[1] - S.ankle), open = q.open, bare = q.bare || open, L = F.layer(bare ? c.skin : it.color, q.bare ? 'body' : 'shoes'), f = S.foot * (q.foot || (bare ? .85 : 1)), ay = a[1];
      const up = q.up, uw = (q.w || 0) * u; if (up < 0) L.limb([h, k, lerpP(k, a, .35), [a[0], ay + 2 * u]], [G.legR[0] + .8 * u, G.legR[1] + .9 * u, G.legR[1] + .9 * u, G.legR[2] + 1.3 * u], -up, 1.5); else if (up) L.limb([k, lerpP(k, a, .35), [a[0], ay + 2 * u]], [G.legR[1] + .9 * u + uw, G.legR[1] + 1 * u + uw, G.legR[2] + 1.5 * u + uw], up * .9, 1.5);
      const y0 = bare ? ay - 1 : q.low ? ay + q.low * u : ay - 1 * u, sole = q.sole || 0;
      const row = y => { const t = clamp((y - y0) / (gy - y0), 0, 1); return [a[0] + sd * 1.5 * u * t, lerp(G.legR[2] + (bare ? 0 : .8 * u), f, Math.pow(t, .7))]; };
      L.fill(0, y0, F.W, gy, (x, y) => { const [cx, w] = row(y); return y > y0 && y < gy && Math.abs(x - cx) <= w - (y > gy - 1 && !sole ? .7 : 0); });
      if (up) legGap(L, G, s); pattern(L, it, G, Math.round(a[0]), Math.round(gy)); L.shade(3, { hl: 1 });
      const sl = F.ramp(it.color2 || (q.dk ? '#2b2433' : '#ffffff')), fx = a[0] + sd * 1 * u;
      if (open) { const m = F.ramp(it.color), top = gy - sole * u, strap = t => L.each((x, y, i) => { if (t(x + .5 - fx, y + .5)) { L.r[i] = m; L.lv[i] = L.lv[i] < 3 ? 2 : 3; } }); if (open === 'wide') strap((x, y) => y > top - 5 * u && y < top - 1.4 * u); if (open === 'bar') strap((x, y) => (y > top - 3 * u && y < top - 1 * u) || (y > ay - 1 && y < ay + 1.4 * u)); if (open === 'cross') strap((x, y) => Math.abs(Math.abs(x) - (top - 1 - y) * .7) < .8 || (y > ay - 1 && y < ay + 1)); if (open === 'ankle') strap((x, y) => (y > top - 2.2 * u && y < top - .8 * u) || (y > ay - 1 && y < ay + .6)); }
      if (sole) L.each((x, y, i) => { if (y >= gy - Math.max(1, sole * u)) { L.r[i] = sl; L.lv[i] = y >= gy - 1 && !ch ? 2 : 3; } });
      if (q.lace) { const w = F.ramp('#ffffff'); if (!ch) { L.line([[fx - 3.4 * u, gy - sole - 1.5], [fx + 3.4 * u, gy - sole - 1.5]], 2); for (let y = gy - 6 * u, n = 0; y > (id === 'hightops' ? lerp(k[1], ay, .5) : ay - 1); y -= 2, n++) { L.px(fx - 1, y, 3, w); L.px(fx, y, 3, w); if (n > 5) break; } if (id !== 'oxfords') L.line([[a[0] + sd * 4 * u, gy - 3 * u], [a[0] + sd * 1.8 * u, gy - 5.5 * u]], 3, sl); } else L.px(fx, gy - 3, 3, w); }
      if (q.strap && !ch) { const y = ay + 1.6 * u; L.line([[fx - 4 * u, y + 1], [fx, y + 2], [fx + 4 * u, y + 1]], 1); L.px(fx + sd * 2 * u, y + 1.6, 5); }
      if (q.bow && !ch) { const y = gy - 3.4 * u; L.px(fx - 2, y - 1, 5); L.px(fx + 1, y - 1, 5); L.px(fx - 2, y + 1, 5); L.px(fx + 1, y + 1, 5); L.px(fx - 1, y, 1); L.px(fx, y, 1); }
      if (q.gusset && !ch) L.each((x, y, i) => { if (y < ay + 2 * u && (x - a[0]) * sd > .5 && (x - a[0]) * sd < 3.4) L.lv[i] = y & 1 ? 1 : 2; }); if (q.stitch && !ch) { const y = lerp(k[1], ay, .62), m = F.ramp('#fff0cf'); for (const o of [0, 5]) L.line([[fx - 3.4 * u, y + o - 2], [fx, y + o + 2], [fx + 3.4 * u, y + o - 2]], 3, m, false); } if (q.fluff) { const m = F.ramp('#f7f1ea'); let t = 1e9; L.each((x, y) => t = Math.min(t, y)); L.each((x, y, i) => { if (y < t + 3) { L.r[i] = m; if ((x + y) & 1) L.lv[i] = 2; } }); }
      if (q.eye && !ch) { for (let y = gy - 5 * u; y > lerp(k[1], ay, q.eye); y -= 2.6) { L.px(fx - 1.5, y, 5); L.px(fx + .5, y, 5); L.px(fx - .5, y + 1, 1); } L.line([[fx - 4 * u, gy - sole * u - 2], [fx + 4 * u, gy - sole * u - 2]], 2); }
      if (q.buckle && !ch) { L.line([[fx - 2.5 * u, gy - 4 * u], [fx + 2.5 * u, gy - 4 * u]], 4, F.ramp('#e8b84a')); }
      if (q.heel && !open) { if (!ch) { L.line([[a[0] - 3, ay + 2.5 * u], [a[0] + 3, ay + 2.5 * u]], 2); } const H = F.layer(it.color, 'shoes'); H.limb([[a[0], ay - 1], [a[0], ay]], [G.legR[2] + .5, G.legR[2] + .5], 0, 1); H.shade(2); H.commit({ outline: false, cast: 0 }); }
      if (bare && !ch) for (let i = -1; i < 2; i++) L.px(a[0] + sd * 1.5 * u + i * 2, gy - 1, 2);
      L.commit();
    }
  }

  // ---------- arms ----------
  function drawArm(F, G, c, s, sp) {
    const S = G.S, u = G.u, sd = s === 'l' ? -1 : 1, A = G.arm[s], [sh, el, wr] = A, R = G.armR, ch = S.id === 'chibi', m = [sh[0], sh[1], R[0] * 2.4 + 1], d = Math.hypot(wr[0] - el[0], wr[1] - el[1]) || 1, dir = [(wr[0] - el[0]) / d, (wr[1] - el[1]) / d], nrm = [-dir[1], dir[0]], H = S.hand;
    const at = (f, o = 0) => [wr[0] + dir[0] * f * H + nrm[0] * o * H, wr[1] + dir[1] * f * H + nrm[1] * o * H], thumb = (nrm[0] * -sd + (dir[1] < -.3 ? 0 : 0)) > 0 ? 1 : -1, hand = G.hands[s], arm = sp.arm, gl = c.gloves.id, gone = hand === 'pocket' || hand === 'tuck', osl = sp.outer && sp.outer.sw ? sp.outer.sleeve || .97 : 0, holding = hand === 'hold' ? (G.prop || (c.hand.id !== 'none' && c.hand.id)) : (s === 'r' && c.hand.id !== 'none' && hand === 'relax' && c.hand.id);
    if (holding) drawProp(F, G, c, holding, at(.9), sd, hand === 'hold');
    const L = F.layer(c.skin, 'body'); const cover = arm[0].off && !osl ? 0 : Math.max(0, osl, arm[0].sleeve || 0, arm[0].under ? .95 : 0); L.merge = m; L.limb([sh, el, wr, [wr[0] + dir[0] * .6, wr[1] + dir[1] * .6]], [...R, R[2]], cover ? cover - .12 : 0, gone ? .97 : 2);
    if (gone); else if (hand === 'flat') { L.limb([wr, at(1.1), at(2.5)], [R[2], H * .84, H * .6], 0, 2); if (!ch) L.limb([at(.4, thumb * .5), at(1.2, thumb * 1)], [.8 * u, .65 * u], 0, 2); }
    else if (hand === 'point' || hand === 'gun') { L.circle(...at(.7), H * .92); L.limb([at(.9, thumb * .3), at(ch ? 2.2 : 2.9, thumb * .35)], [.85 * u, .7 * u], 0, 2); if (hand === 'gun') L.limb([at(.5, thumb * .6), at(.7, thumb * 1.8)], [.8 * u, .65 * u], 0, 2); }
    else if (hand === 'open') { L.circle(...at(.75), H * .88); if (!ch) { for (const o of [-.75, -.25, .25, .75]) L.limb([at(.9, o * .75), at(2.15 - Math.abs(o) * .4, o * 1.15)], [.75 * u, .62 * u], 0, 2); L.limb([at(.4, thumb * .6), at(1.1, thumb * 1.5)], [.8 * u, .65 * u], 0, 2); } else { L.circle(...at(1.2), H * .8); L.circle(...at(.8, thumb * .9), 1); } }
    else if (hand === 'peace') { L.circle(...at(.8), H * .85); for (const o of [-.4, .5]) L.limb([at(1, o * .6), at(ch ? 2.3 : 2.6, o * 1.7)], [.8, .7], 0, 2); if (!ch) L.limb([at(.6, thumb * .7), at(1.1, 0)], [.8 * u, .7 * u], 0, 2); }
    else if (hand === 'relax') { L.limb([wr, at(1), at(2)], [R[2], H * .84, H * .55], 0, 2); if (!ch) L.limb([at(.3, thumb * .5), at(1.3, thumb * .95)], [.9 * u, .7 * u], 0, 2); }
    else { L.circle(...at(.7), H * .95); }
    L.shade(2, { hl: 1 }); if (!ch) { if (hand === 'relax') { L.line([at(1.2, .1), at(2.1, .05)], 2); } if (hand === 'fist' || hand === 'hold') { L.line([at(.9, -.5), at(.9, .6)], 2); L.line([at(1.35, -.4), at(1.3, .5)], S.deep ? 1 : 2); } }
    const skinRp = L.rp, glove = []; if (gl !== 'none' && !gone) { const gr = F.ramp(c.gloves.color), hi = gl === 'fingerless' ? 1.3 * H : 99, lo = { fingerless: -3, lace: -6, leather: -7 }[gl] * u; L.each((x, y, i) => { const a = x + .5 - wr[0], b = y + .5 - wr[1], p = a * dir[0] + b * dir[1]; if (p > lo && p < hi && Math.hypot(a, b) < 11 * u) { L.r[i] = gl === 'lace' && (x + y * 2) % 3 === 0 ? skinRp : gr; glove.push(i); } }); }
    L.commit(); glove.forEach(i => { F.sl[i] = 'gloves'; }); if (gone) { if (hand === 'pocket') for (let i = -3; i < 4; i++) { const x = Math.round(wr[0]) + i, y = Math.round(wr[1]) + 2 + (i * sd > 0 ? 1 : 0), j = y * F.W + x; if (F.lv[j] > 1) F.lv[j] = 1; } }
    else if (c.rings.id !== 'none' && !ch && gl !== 'leather') { const m = F.ramp(c.rings.color); for (const o of [-.4, .35]) { const [x, y] = at(1.35, o); if (F.has(Math.floor(x), Math.floor(y))) F.put(x, y, m, 4, 'rings'); } }
    const nl = c.nails; if (nl && nl !== 'none' && !ch && !gone && (gl === 'none' || gl === 'fingerless')) { const n = F.ramp(nl), p = hand === 'open' ? [-.75, -.25, .25, .75].map(o => at(2.2 - Math.abs(o) * .4, o * 1.15)) : hand === 'peace' ? [-.4, .5].map(o => at(2.7, o * 1.75)) : hand === 'relax' ? [at(2.25, -.15), at(2.25, .2)] : []; p.forEach(q => { if (F.has(Math.floor(q[0]), Math.floor(q[1]))) F.put(q[0], q[1], n, 3, 'nails'); }); }
    const w = c.wrist; if (w.id !== 'none' && !gone && (s === 'l' || ['cuffs', 'studded', 'kandi'].includes(w.id))) { const W = F.layer(w.color, 'wrist'), p = lerpP(el, wr, .86), t = { watch: 1.1, bangles: 1.6, cuffs: 2, studded: 1.6, kandi: 1.8 }[w.id] * Math.max(.7, u); W.limb([lerpP(el, wr, .5), [wr[0] + dir[0], wr[1] + dir[1]]], [R[2] + .9, R[2] + .7], .5, .5 + t / (d * .5), undefined); W.shade(2); if (w.id === 'studded') W.each((x, y, i) => { if ((x + y) % 3 === 0) { W.r[i] = F.ramp('#e9e6f2'); W.lv[i] = 4; } }); if (w.id === 'kandi') W.each((x, y, i) => { W.r[i] = F.ramp(['#ff6fa8', '#5fc4e8', '#ffd34d', '#8ad17a'][(x + y * 2 + 400) % 4]); W.lv[i] = 3; }); if (w.id === 'watch') W.each((x, y, i) => { if (Math.hypot(x + .5 - p[0], y + .5 - p[1]) < 1.2) { W.r[i] = F.ramp('#d8f6ff'); W.lv[i] = 3; } }); W.each((x, y, i) => { if (w.id === 'bangles' && (Math.round(x * dir[0] + y * dir[1]) & 1)) W.lv[i] = S.lights ? 5 : 1; }); W.commit({ cast: 0 }); }
    const sleeve = (spec, item, slot, bulk) => {
      if (!spec.sleeve && !spec.sw) return; const kind = spec.kind || item.id, L = F.layer(spec.slv2 && item.color2 ? item.color2 : item.color, slot), t = spec.sleeve || .97, q = spec.sw * u, e = t > .8 ? (spec.cuff ? .6 : 1) : 1.15; if (!spec.off) L.merge = [m[0], m[1], m[2] + bulk]; L.limb(A, [R[0] + q * .8, R[1] + q * (spec.bell ? 1.8 : 1), R[2] + q * (spec.bell ? 3.4 : e)], spec.off ? .13 : 0, t);
      const along = f => { const T = S.arm[0] + S.arm[1], l = f * T; return l < S.arm[0] ? lerpP(sh, el, l / S.arm[0]) : lerpP(el, wr, (l - S.arm[0]) / S.arm[1]); };
      if (spec.puff) { const f = t < .5 ? t * .52 : t < .8 ? t * .8 : .16; L.circle(...along(f), R[0] + (spec.puff + .6) * u, R[0] + (spec.puff + (t < .5 ? .2 : 1.4)) * u); }
      if (kind === 'fur') { const ad = []; L.each((x, y) => { if (!L.in(x - 1, y) && y % 3) ad.push([x - 1, y]); if (!L.in(x + 1, y) && y % 3 !== 1) ad.push([x + 1, y]); }); ad.forEach(p => L.set(p[0], p[1])); }
      pattern(L, item, G, sh[0], S.sh); L.shade(3, { hl: 1 }); if (spec.mesh && F.skin) L.recolor((x, y) => (Math.floor(x) + Math.floor(y)) & 1, F.skin); if (spec.panel && item.color2) L.recolor(() => true, F.ramp(item.color2));
      const pt = f => { const T = S.arm[0] + S.arm[1], l = f * T; return l < S.arm[0] ? lerpP(sh, el, l / S.arm[0]) : lerpP(el, wr, (l - S.arm[0]) / S.arm[1]); };
      if (!ch && t > .8) { const b = R[1] + q; L.line([[el[0] - sd * b, el[1] + 1], [el[0] + sd * .5, el[1] - 1]], S.deep ? 1 : 2); L.line([[el[0] - sd * b, el[1] + 3 * u], [el[0], el[1] + 2.5 * u]], 2); }
      const past = f => { const p = along(f), p2 = along(Math.min(1, f + .04)), dx = p2[0] - p[0], dy = p2[1] - p[1], l = Math.hypot(dx, dy) || 1; return (x, y) => ((x + .5 - p[0]) * dx + (y + .5 - p[1]) * dy) / l; };
      if (spec.trim || spec.bell) { const g = past(t - .05), far = along(t); L.each((x, y, i) => { if (g(x, y) > 0 && Math.hypot(x - far[0], y - far[1]) < 10 * u && item.color2) L.r[i] = F.ramp(item.color2); }); }
      if (spec.puff || (spec.kind === 'shirt' && t < .8)) { const g = past(t - .045), far = along(t); L.each((x, y, i) => { if (g(x, y) > 0 && Math.hypot(x - far[0], y - far[1]) < 10 * u) L.lv[i] = 2; }); }
      if (kind === 'track' || kind === 'wind') { const g = past(.2); L.each((x, y, i) => { const d = g(x, y); if (Math.hypot(x - el[0], y - el[1]) < 22 * u && (kind === 'wind' ? d > 2 * u && d < 12 * u : d > 0 && d < 2 * u)) L.r[i] = F.ramp(kind === 'wind' ? '#f7f1ea' : item.color2 || '#f7f1ea'); if (kind === 'wind' && d >= 12 * u && item.color2) L.r[i] = F.ramp(item.color2); }); }
      if (kind === 'puffer') for (const f of ch ? [.5] : [.25, .42, .6, .78]) { const p = pt(f), p2 = pt(f + .03), dx = p2[0] - p[0], dy = p2[1] - p[1], l = Math.hypot(dx, dy) || 1, b = R[0] + q + 1; L.line([[p[0] - dy / l * b, p[1] + dx / l * b], [p[0] + dy / l * b, p[1] - dx / l * b]], S.deep ? 1 : 2); }
      if (kind === 'fur') L.each((x, y, i) => { if ((x * 2 + y * 3) % 11 === 0) L.lv[i] = 2; });
      if (spec.cuff && !ch) { const p = pt(t - .1); L.each((x, y, i) => { if ((x + .5 - p[0]) * dir[0] + (y + .5 - p[1]) * dir[1] > 0 && Math.hypot(x - p[0], y - p[1]) < 7 * u) { L.lv[i] = (x + y) & 1 ? 2 : 1; if (item.color2 && kind === 'bomber') L.r[i] = F.ramp(spec.slv2 ? item.color : item.color2); } }); }
      L.commit();
    };
    if (osl < .9) { const [sc, it, sl] = arm; if (sc.under) sleeve({ sleeve: .96, sw: .5, cuff: 0 }, { id: 'under', color: it.color2 || '#f7f1ea' }, sl, 1); sleeve(sc, it, sl, sl === 'dress' ? 1 : 1 + sc.loose * u); } if (sp.outer) sleeve(sp.outer, c.outer, 'outer', 2 + sp.outer.loose * u);
  }

  function drawProp(F, G, c, id, p, sd, up) {
    const S = G.S, u = Math.max(.62, G.u), x = Math.round(p[0]), y = Math.round(p[1]), col = c.hand.id === id ? c.hand.color : '#3a3350', L = F.layer(col, 'hand');
    if (id === 'phone') { const w = 3.2 * u, h = 5.6 * u, oy = up ? -3 * u : 2 * u; L.rect(x - w, y + oy - h, w * 2, h * 2); L.shade(2); const n = F.ramp('#16121f'); L.px(x - w + 1.5, y + oy - h + 1.5, 3, n); if (S.id !== 'chibi') { L.px(x - w + 3.2, y + oy - h + 1.5, 3, n); L.px(x - w + 1.5, y + oy - h + 3.2, 3, n); } L.commit(); }
    if (id === 'coffee' || id === 'boba') { const w = 3 * u, h = 8 * u, oy = y - (up ? 5.5 : .5) * u; L.poly([[x - w, oy], [x + w, oy], [x + w * .72, oy + h], [x - w * .72, oy + h]], false); L.shade(2); if (id === 'coffee') L.each((a, b, i) => { if (b > oy + 2.4 * u && b < oy + 5.4 * u) L.r[i] = F.ramp('#b5744b'); if (b < oy + 1.2 * u) L.r[i] = F.ramp('#3a2b33'); }); else L.each((a, b, i) => { if (b > oy + 5 * u && (a + b) % 2 === 0) L.r[i] = F.ramp('#3a1f2b'); if (b < oy + 1) L.r[i] = F.ramp('#ffffff'); }); L.commit(); if (id === 'boba') { const t = F.ramp('#ff6f91'); for (let k = 1; k < 4 * u + 1; k++) F.put(x + 1, oy - k, t, 3, 'hand'); } }
    if (id === 'book' || id === 'clipboard') { const w = 5.6 * u, h = 4.4 * u, X = x - sd * 4 * u, k = id === 'book'; L.rect(X - w, y - h - (k ? 0 : 2), w * 2, h * 2 + (k ? 0 : 3)); if (k) L.recolor(a => Math.abs(a - X) < 1, F.ramp('#f7f1ea')); else L.recolor((a, b) => Math.abs(a - X) < 2 && b < y - h, F.ramp('#b9bdd0')); L.shade(2); L.commit(); }
    if (id === 'tray') { const t = F.layer('#b9bdd0', 'hand'), Y = y - 4 * u; t.poly([[x - 10 * u, Y - 1.4 * u], [x + 10 * u, Y - 1.4 * u], [x + 8 * u, Y + 1 * u], [x - 8 * u, Y + 1 * u]], false); t.shade(1); t.commit(); for (const [a, m, q] of [[-5, '#f7f1ea', 5], [1, '#e8483f', 7], [6, '#f7f1ea', 4]]) { const C = F.layer(m, 'hand'); C.rect(x + a * u - 1.8 * u, Y - 1.4 * u - q, 3.6 * u, q); C.shade(1); C.commit(); } }
    if (id === 'dumbbell') { const B = F.layer('#b9bdd0', 'hand'); B.rect(x - 6 * u, y - .8 * u, 12 * u, 1.8 * u); B.commit(); for (const s of [-1, 1]) { const D = F.layer(col, 'hand'); D.rect(x + s * 5.4 * u - 1.6 * u, y - 3.6 * u, 3.2 * u, 7.2 * u); D.shade(1); D.commit(); } }
    if (id === 'popcorn') { const w = 4.4 * u, h = 8 * u, oy = y - (up ? 6 : 1) * u; L.poly([[x - w, oy], [x + w, oy], [x + w * .7, oy + h], [x - w * .7, oy + h]], false); L.recolor(a => Math.floor((a - x + 40) / 2) & 1, F.ramp('#f7f1ea')); L.shade(2); L.commit(); const M = F.layer('#ffe6a0', 'hand'); for (const a of [-3, 0, 3]) M.circle(x + a * u, oy - 1 - (a ? 0 : 1.6), 2 * u); M.shade(1); M.commit(); }
    if (id === 'bottle') { const oy = y - (up ? 7 : 1) * u; L.rect(x - 2.6 * u, oy, 5.2 * u, 8 * u); L.recolor((a, b) => b > oy + 2.6 * u && b < oy + 5.6 * u, F.ramp('#f7f1ea')); L.shade(2); L.commit(); const K = F.layer('#e8b84a', 'hand'); K.rect(x - 1.5 * u, oy - 3 * u, 3 * u, 3 * u); K.shade(1); K.commit(); }
    if (id === 'mic') { const a = up ? -1 : 1; L.limb([[x, y + a * -2 * u], [x - sd * u, y + a * 5 * u]], [1.3 * u, 1.5 * u], 0, 2); L.shade(2); L.commit(); const M = F.layer('#b9bdd0', 'hand'); M.circle(x - sd * 1.4 * u, y + a * 7.2 * u, 2.7 * u); M.shade(2); M.each((q, w, i) => { if ((q + w) & 1 && S.id !== 'chibi') M.lv[i] = Math.max(1, M.lv[i] - 1); }); M.commit(); }
  }

  // props that sit between the hands or float beside them
  const HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'], heart = (F, x, y, rows = HEART) => { const r = F.ramp('#f2487a'); rows.forEach((q, j) => { for (let i = 0; i < q.length; i++) if (q[i] === 'X') F.put(Math.round(x) - (q.length >> 1) + i, Math.round(y) + j, r, j === 1 && i === 1 ? 5 : 3, 'hand'); }); };
  function centreProp(F, G, T, part) {
    const a = G.arm.l[2], b = G.arm.r[2], u = G.u, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; if (part === 'back' && G.prop === 'parcel') { const L = F.layer('#c99a66', 'hand'), w = Math.max(7, Math.abs(b[0] - a[0]) / 2 - .5), h = 6.4 * u; L.rect(x - w, y - h, w * 2, h * 1.7); L.shade(2, { hl: 1 }); L.recolor(q => Math.abs(q - x) < 1.6 * u, F.ramp('#f0d9a8')); L.line([[x - w, y - h * .45], [x + w, y - h * .45]], 2); L.commit(); }
    if (part === 'front' && G.prop === 'heart') heart(F, x, Math.min(a[1], b[1]) - 9 * u); if (part === 'front' && G.prop === 'kiss') { heart(F, b[0] + 8 * u, b[1] - 8 * u, ['X.X', 'XXX', '.X.']); heart(F, b[0] + 12 * u, b[1] - 15 * u, SMALL.heart); }
  }

  // ---------- head, hair, hats ----------
  const CAP = [[-1.06, .5], [-1.12, .24], [-.86, -.04], [-.4, -.13], [0, -.15], [.4, -.13], [.86, -.04], [1.12, .24], [1.06, .5]];
  const LINE = { part: [[.95, .52], [.84, .34], [.46, .22], [.02, .07], [-.46, .22], [-.84, .34], [-.95, .52]], bangs: [[.94, .5], [.84, .33], [.5, .27], [.28, .3], [0, .26], [-.26, .3], [-.5, .27], [-.84, .33], [-.94, .5]], side: [[.95, .48], [.86, .33], [.5, .33], [.05, .27], [-.38, .13], [-.7, .22], [-.88, .34], [-.95, .48]], back: [[.95, .42], [.84, .26], [.46, .17], [0, .15], [-.46, .17], [-.84, .26], [-.95, .42]] };
  function headTools(F, G, c) { const S = G.S, ox = S.cx + G.chest[0] + G.head[0], oy = S.head.top + G.head[1], hw = S.head.hw, h = S.head.h, P = (a, b) => [ox + a * hw, oy + b * h]; return { S, ox, oy, hw, h, P, M: l => l.map(p => P(p[0], p[1])) }; }
  function finishHair(F, G, c, L, N, o = {}) {
    const fx = c.hair.fx, r2 = F.ramp(c.hair.color2 || '#ff8fb8'), clip = o.clip; if (clip !== undefined) L.erase((x, y) => { const a = Math.abs(x - N.ox) / N.hw; return y < N.oy + (clip + Math.max(0, a - 1.02) ** 2 * 1.1) * N.h; });
    if (fx === 'split') L.recolor(x => x > N.ox, r2); if (fx === 'tips') { let b = -1e9; L.each((x, y) => b = Math.max(b, y)); const t = Math.max(N.oy + N.h * .62, b - N.h * .55); L.recolor((x, y) => y + (Math.floor(x) % 3) > t, r2); }
    if (fx === 'streaks') L.recolor((x, y) => { const a = (x - N.ox) / N.hw, v = (y - N.oy) / N.h; return Math.abs(Math.abs(a) - .82 - Math.max(0, v - .5) * .15) < .13 && v > .12; }, r2);
  }
  function shine(L, N, S, at = .06) { if (!S.lights) return; const ch = S.id === 'chibi'; L.each((x, y, i) => { const a = (x + .5 - N.ox) / N.hw, v = (y + .5 - N.oy) / N.h, z = ((x % 3) === 0 ? .03 : (x % 3) === 1 ? 0 : -.015); if (a < .62 && a > -.86 && Math.abs(v - at - .16 * a * a - z) < (ch ? .04 : .045) && L.lv[i] > 1) L.lv[i] = a > -.6 && a < .25 ? 5 : 4; }); }
  function strands(L, N, list, S) { list.forEach(([l, pts]) => L.line(N.M(pts), S.deep ? l : Math.max(2, l))); }
  const bumpy = (L, cx, cy, rx, ry, n, amp) => L.fill(cx - rx * 1.2, cy - ry * 1.2, cx + rx * 1.2, cy + ry * 1.2, (x, y) => { const a = Math.atan2((y - cy) / ry, (x - cx) / rx); return Math.hypot((x - cx) / rx, (y - cy) / ry) < 1 + amp * Math.abs(Math.sin(a * n / 2)); });
  const curls = (L, S, big) => { const p = S.id === 'chibi' ? 5 : 6; L.each((x, y, i) => { const r = Math.floor(y / 4), a = (x + (r & 1) * (p >> 1)) % p, b = y % 4; if (L.lv[i] > 3 && !S.lights) return; if (b === 0 && a > 0 && a < 4 && S.lights) L.lv[i] = Math.min(5, L.lv[i] + 1); if ((b === 2 && a === 0) || (b === 3 && a > 0 && a < 4)) L.lv[i] = Math.max(1, L.lv[i] - 1); }); void big; };

  function hairBack(F, G, c, clip, rear) {
    if (CT.hairX[c.hair.id]) return CT.hairXBack(F, c, headTools(F, G, c), clip, rear);
    const id = c.hair.id, N = headTools(F, G, c), S = N.S, ch = S.id === 'chibi', L = F.layer(c.hair.color, 'hair'), k = ch ? .62 : 1, st = [];
    if (id === 'bob') { L.poly(N.M([[-1.1, .2], [-1.26, .7], [-1.16, 1.06], [0, 1.08], [1.16, 1.06], [1.26, .7], [1.1, .2], [0, -.1]])); }
    else if (id === 'wolf') { const e = 1 + .48 * k; L.poly(N.M([[-1, .2], [-1.18, .7], [-1.42, e], [-1.02, e - .1], [-.9, e + .16], [-.5, e], [0, e + .05], [.5, e], [.92, e + .18], [1.05, e - .1], [1.46, e], [1.18, .7], [1, .2], [0, -.1]]), false); st.push([1, [[-1.05, .8], [-1.15, e]]], [1, [[1.02, .8], [1.1, e]]]); }
    else if (id === 'long') { const e = 1 + 1.3 * k; L.poly(N.M([[-1.05, .1], [-1.3, .8], [-1.42, e - .1], [-1.1, e + .08], [-.4, e], [.4, e], [1.1, e + .08], [1.42, e - .1], [1.3, .8], [1.05, .1], [0, -.1]])); for (const a of [-1.15, -.8, .8, 1.15]) st.push([a > 0 ? 1 : 2, [[a * .85, .9], [a, e]]]); }
    else if (id === 'wavy') { const e = 1 + 1 * k; L.fill(N.ox - N.hw * 2, N.oy, N.ox + N.hw * 2, N.oy + N.h * (e + .1), (x, y) => { const a = (x - N.ox) / N.hw, v = (y - N.oy) / N.h, w = lerp(1.05, 1.62, smooth(clamp(v / e, 0, 1))) + .12 * Math.sin(v * 11 + (a > 0 ? 1 : 0)); return v > .05 && v < e + .06 * Math.sin(a * 8) && Math.abs(a) < w; }); for (const a of [-1.3, -.95, .95, 1.3]) st.push([a > 0 ? 1 : 2, [[a * .8, .6], [a, .95], [a * .88, 1.3], [a * 1.05, e]]]); }
    else if (id === 'ponytail') { const e = 1 + 1 * k; if (clip === undefined) L.poly(N.M([[.1, -.22], [.8, -.42], [1.75, -.1], [2, .6], [1.75, 1.2], [1.55, e], [1.35, 1.3], [1.4, .7], [1.1, .2], [.5, -.02]])); else L.poly(N.M([[.6, .6], [1.5, .8], [1.8, 1.3], [1.5, e], [1.2, 1.4], [.8, 1]])); st.push([2, [[.8, -.25], [1.5, .1], [1.65, .8], [1.55, e]]], [1, [[1, -.1], [1.75, .4], [1.7, 1.2]]]); }
    else if (id === 'buns' && clip === undefined) { for (const s of [-1, 1]) L.circle(...N.P(s * .86, -.16), N.hw * .46); }
    else if (id === 'afro') { bumpy(L, N.ox, N.oy + N.h * .28, N.hw * (ch ? 1.42 : 1.72), N.h * (ch ? .62 : .74), ch ? 13 : 19, .07); }
    else return;
    if (rear && ['bob', 'wolf', 'long', 'wavy'].includes(id)) L.poly(N.M([[-1.14, .5], [-1.12, .18], [-.82, -.06], [0, -.16], [.82, -.06], [1.12, .18], [1.14, .5]]));
    finishHair(F, G, c, L, N, { clip }); L.shade(id === 'afro' ? 6 : 4, { hl: 1 }); if (id === 'afro') curls(L, S); else if (id === 'buns') { for (const s of [-1, 1]) { const p = N.P(s * .86, -.16); L.line([[p[0] - 2 * G.u, p[1] + 1.5 * G.u], [p[0] + 1 * G.u, p[1] + 1 * G.u], [p[0] + 2 * G.u, p[1] - 2 * G.u]], 2); if (S.lights) L.px(p[0] - 2 * G.u, p[1] - 2 * G.u, 5); } } else if (!rear) L.each((x, y, i) => { const a = Math.abs((x + .5 - N.ox) / N.hw), v = (y + .5 - N.oy) / N.h; if (a < 1 && v < 1.35) L.lv[i] = S.deep ? 1 : 2; });
    strands(L, N, st, S); L.commit({ cast: 0 });
  }

  function drawHead(F, G, c, expr, blink) {
    const N = headTools(F, G, c), S = N.S, ch = S.id === 'chibi', E = F.layer(c.skin, 'body');
    for (const s of [-1, 1]) E.circle(...N.P(s * (ch ? 1.0 : 1.04), .57), ch ? 2.2 : 2 * G.u, ch ? 2.6 : 3 * G.u); E.shade(1, { hl: 1 }); E.commit({ cast: 0 });
    const L = F.layer(c.skin, 'body'); L.poly(CT.headPoly(c.face.shape, N.ox, N.oy, N.hw, N.h)); L.shade(S.rim ? 2 : 3, { hl: ch ? 1 : 2, ky: 1 }); if (S.deep) L.each((x, y, i) => { if (L.lv[i] === 1) L.lv[i] = 2; }); L.commit({ cast: Math.round(3 * G.u) });
    CT.drawFace(F, c, G, expr, blink);
    const e = c.ears; if (e.id !== 'none') { const m = F.ramp(e.color), hi = S.lights ? 5 : 3; for (const s of [-1, 1]) { const [x, y] = N.P(s * (ch ? 1.06 : 1.12), .7), X = Math.round(x) - (s > 0 ? 0 : 1); F.put(X, y, m, hi, 'ears'); if (e.id === 'hoops') { const r = ch ? 2 : 3; for (let a = 0; a < 16; a++) F.put(X + Math.round(Math.cos(a / 8 * Math.PI) * r * .8), y + r + Math.round(Math.sin(a / 8 * Math.PI) * r), m, a > 7 && a < 13 ? hi : 3, 'ears'); } if ((e.id === 'stars' || e.id === 'crosses') && !ch) { F.put(X, y + 1, m, 2, 'ears'); F.put(X, y + 2, m, 2, 'ears'); const l = e.id === 'stars' ? [[0, 3], [-1, 4], [0, 4], [1, 4], [0, 5]] : [[0, 3], [-1, 4], [0, 4], [1, 4], [0, 5], [0, 6]]; l.forEach(([a, b]) => F.put(X + a, y + b, m, a > 0 ? 3 : hi, 'ears')); }
      if (e.id === 'drops') { F.put(X, y + 1, m, 2, 'ears'); F.put(X, y + 2, m, 3, 'ears'); F.put(X, y + 3, m, hi, 'ears'); if (!ch) { F.put(X - 1, y + 3, m, 3, 'ears'); F.put(X + 1, y + 3, m, 2, 'ears'); F.put(X, y + 4, m, 2, 'ears'); } } else if (e.id === 'studs' && !ch) F.put(X, y + 1, m, 3, 'ears'); } }
  }

  function hairFront(F, G, c, clip) {
    if (CT.hairX[c.hair.id]) return CT.hairXFront(F, c, headTools(F, G, c), clip);
    const id = c.hair.id; if (id === 'bald') return; const N = headTools(F, G, c), S = N.S, ch = S.id === 'chibi', L = F.layer(c.hair.color, 'hair'), k = ch ? .62 : 1, cap = (line, extra = CAP) => L.poly(N.M([...extra, ...LINE[line]])), st = []; let sh = .04;
    if (id === 'buzz') { L.poly(N.M([[-1.02, .42], [-1.03, .22], [-.82, .02], [0, -.06], [.82, .02], [1.03, .22], [1.02, .42], ...LINE.back])); sh = null; }
    else if (id === 'swoop') { L.poly(N.M([[-1.04, .5], [-1.14, .2], [-1, -.08], [-.5, -.24], [.2, -.27], [.85, -.14], [1.2, .1], [1.06, .5], [.95, .46], [.88, .3], [.6, .24], [.2, .33], [-.3, .3], [-.7, .16], [-.86, .3], [-.94, .48]])); st.push([2, [[-.6, .1], [-.1, -.08], [.6, -.06], [1, .14]]], [1, [[-.5, .16], [.1, .06], [.7, .1], [.95, .28]]], [2, [[-.85, .1], [-.5, -.1], [0, -.18]]]); sh = -.12; }
    else if (id === 'curls') { for (const [a, b, r] of [[-.95, .22, .34], [-.8, -.02, .4], [-.35, -.14, .44], [.15, -.17, .45], [.6, -.08, .42], [.95, .14, .36], [-.5, .16, .34], [0, .12, .36], [.45, .17, .34], [1.0, .36, .22], [-1.0, .4, .22]]) L.circle(...N.P(a, b), r * N.hw); sh = null; }
    else if (id === 'afro') { L.poly(N.M([[-1.08, .46], [-1.2, .1], [-.7, -.14], [0, -.2], [.7, -.14], [1.2, .1], [1.08, .46], ...LINE.back])); sh = null; }
    else if (id === 'bob') { L.poly(N.M([...CAP.slice(1, -1), [1.24, .62], [1.2, 1], [.9, .98], [.92, .6], ...LINE.bangs.slice(1, -1), [-.92, .6], [-.9, .98], [-1.2, 1], [-1.24, .62]])); st.push([2, [[-.45, .08], [-.5, .34]]], [2, [[.1, .06], [.05, .32]]], [1, [[.55, .08], [.62, .36]]], [2, [[-1.05, .4], [-1.06, .95]]], [1, [[1.08, .4], [1.08, .95]]]); }
    else if (id === 'wolf') { L.poly(N.M([[-1.1, .3], [-1.03, .08], [-.88, -.06], [-.64, -.15], [-.34, -.21], [0, -.23], [.34, -.21], [.64, -.15], [.88, -.06], [1.04, .08], [1.12, .3], [1.24, .84], [1.02, .74], [.96, .9], [.86, .5], [.74, .24], [.6, .33], [.4, .18], [.2, .31], [0, .16], [-.22, .31], [-.4, .18], [-.62, .33], [-.74, .23], [-.86, .5], [-.96, .9], [-1.02, .74], [-1.24, .84]]), false); st.push([2, [[-.3, -.08], [-.6, .12], [-.66, .38]]], [2, [[.05, -.1], [.1, .12], [-.02, .24]]], [1, [[.4, -.08], [.66, .12], [.66, .36]]], [1, [[.9, .2], [1.05, .7]]]); }
    else if (id === 'long') { const e = 1 + .95 * k; L.poly(N.M([...CAP.slice(1, -1), [1.22, .8], [1.24, e - .1], [1.02, e], [.94, 1.1], [.92, .6], ...LINE.part.slice(1, -1), [-.92, .6], [-.94, 1.1], [-1.02, e], [-1.24, e - .1], [-1.22, .8]])); st.push([2, [[-.1, 0], [-.7, .18], [-1.02, .6], [-1.1, e]]], [1, [[.1, 0], [.7, .18], [1.04, .6], [1.12, e]]], [1, [[0, -.14], [0, .06]]]); }
    else if (id === 'wavy') { L.poly(N.M([...CAP.slice(1, -1), [1.32, .62], [1.18, .9], [1.36, 1.2], [1.06, 1.3], [1, .95], [.92, .6], ...LINE.side.slice(1, -1), [-.94, .6], [-1, .95], [-1.06, 1.3], [-1.36, 1.2], [-1.18, .9], [-1.32, .62]])); st.push([2, [[-.4, .02], [-.85, .2], [-1.08, .55], [-1.04, .9], [-1.2, 1.2]]], [2, [[-.3, .04], [.3, .16], [.75, .26]]], [1, [[.2, 0], [.8, .12], [1.12, .55], [1.06, .9], [1.2, 1.2]]]); }
    else if (id === 'ponytail') { cap('back'); st.push([2, [[-.85, .28], [-.4, .02], [.1, -.12]]], [2, [[-.3, .16], [0, 0], [.2, -.12]]], [1, [[.5, .18], [.4, 0], [.3, -.1]]]); }
    else if (id === 'buns') { L.poly(N.M([...CAP.slice(1, -1), [1.12, .7], [1, .82], [.92, .55], ...LINE.bangs.slice(1, -1), [-.92, .55], [-1, .82], [-1.12, .7]])); st.push([2, [[-.45, .06], [-.52, .34]]], [2, [[0, .04], [0, .32]]], [1, [[.5, .06], [.56, .36]]]); }
    else if (id === 'braids') { cap('part'); st.push([1, [[0, -.14], [0, .06]]], [2, [[-.15, .02], [-.7, .16], [-.98, .4]]], [1, [[.15, .02], [.7, .16], [.98, .4]]]); }
    finishHair(F, G, c, L, N, { clip }); if (id === 'afro') L.merge = [N.ox, N.oy + N.h * .1, N.hw * 1.6]; L.shade(4, { hl: 1 }); if (id === 'afro') { L.each((x, y, i) => { const f = y * F.W + x; if (F.lv[f] > 0 && F.rp[f] === L.rp) L.lv[i] = F.lv[f]; }); } if (sh !== null && clip === undefined) shine(L, N, S, sh); if (id === 'curls') curls(L, S); if (id === 'buzz') L.each((x, y, i) => { if ((x + y * 2) % 4 === 0) L.lv[i] = Math.max(1, L.lv[i] - 1); }); strands(L, N, ch ? st.filter((_, i) => i < 3) : st, S); L.commit({ cast: 1 });
    if (id === 'ponytail' && clip === undefined) { const B = F.layer(c.hair.color2 || '#ff8fb8', 'hair'); B.circle(...N.P(.42, -.17), 2.6 * Math.max(.7, G.u), 1.7 * Math.max(.7, G.u)); B.shade(1); B.commit({ cast: 0 }); }
    if (id === 'braids') { const n = ch ? 4 : 8, r = ch ? 2.1 : 2.7 * G.u; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const B = F.layer(c.hair.color, 'hair'), x = N.ox + s * N.hw * (1.04 + i * .015), y = N.oy + N.h * .62 + i * r * 1.45; B.circle(x, y, r * (i === n - 1 ? .7 : 1), r * .92); finishHair(F, G, c, B, N); if (c.hair.fx === 'tips' && i < n * .5) B.r = {}; B.shade(1, { hl: 1 }); if (!ch) B.line([[x - r, y - 1], [x, y + 1], [x + r, y - 1]], 2, null, false); B.commit({ cast: i ? 0 : 1 }); if (i === n - 2) { const t = F.ramp(c.hair.color2 || '#ff8fb8'); for (let q = -1; q < 1; q++) F.put(x + q, y + r, t, 3, 'hair'); } } }
  }

  function drawHat(F, G, c, rear) {
    const t = c.hat, id = t.id === 'slouch' ? 'beanie' : t.id === 'cat_headphones' ? 'headphones' : t.id; if (id === 'none') return; const N = headTools(F, G, c), S = N.S, ch = S.id === 'chibi', L = F.layer(t.color, 'hat'), r2 = t.color2 && F.ramp(t.color2), P = N.M;
    const dome = (w, top, base) => [[-w, base], [-w * 1.01, base - .24], [-w * .74, top + .07], [0, top], [w * .74, top + .07], [w * 1.01, base - .24], [w, base]];
    if (id === 'cap') { L.poly(P([...dome(1.14, -.27, .2), [0, .24]])); L.shade(5, { hl: 2 }); L.line(P([[0, -.27], [0, .2]]), 2); L.line(P([[-.5, -.2], [-.62, .18]]), 2); L.line(P([[.5, -.2], [.62, .18]]), S.deep ? 1 : 2); if (r2) { const m = N.P(0, .02); L.recolor((x, y) => Math.abs(x - m[0]) < 3.2 * Math.max(.7, G.u) && Math.abs(y - m[1]) < 2.2 * Math.max(.7, G.u), r2); } L.commit({ cast: 2 }); if (rear) return; const B = F.layer(t.color2 || t.color, 'hat'); B.poly(P([[-1.02, .16], [-.5, .12], [.5, .12], [1.02, .16], [1.12, .3], [.6, .33], [0, .34], [-.6, .33], [-1.12, .3]])); B.shade(2, { hl: 1 }); B.commit({ cast: 2 }); return; }
    if (id === 'sunhat') { L.poly(P([[-.96, .14], [-.9, -.22], [-.5, -.34], [.5, -.34], [.9, -.22], [.96, .14]])); L.shade(5, { hl: 2 }); L.each((x, y, i) => { if ((x + y) % 4 === 0) L.lv[i] = Math.max(1, L.lv[i] - 1); }); L.recolor((x, y) => y > N.oy - .04 * N.h, r2 || F.ramp('#3b2430')); L.commit(); const B = F.layer(t.color, 'hat'); B.poly(P([[-2.1, .2], [-1.2, .1], [0, .07], [1.2, .1], [2.1, .2], [1.5, .34], [0, .38], [-1.5, .34]])); B.shade(3, { hl: 1 }); B.each((x, y, i) => { if ((x + y) % 4 === 0 && B.lv[i] > 2) B.lv[i] = 2; }); B.commit({ cast: 3 }); return; }
    if (id === 'bandana') { L.poly(P([[-1.12, .2], [-1.04, .0], [-.5, -.1], [0, -.12], [.5, -.1], [1.04, .0], [1.12, .2], [.5, .16], [0, .15], [-.5, .16]])); L.limb([N.P(1.1, .1), N.P(1.34, .24), N.P(1.3, .46)], [2, 1.6, 1], 0, 2); L.limb([N.P(1.1, .1), N.P(1.5, .12), N.P(1.64, .28)], [2, 1.5, .8], 0, 2); if (t.color2) L.recolor((x, y) => Math.floor(x) % 4 === 0 && Math.floor(y) % 3 === 0, r2); L.shade(2, { hl: 1 }); L.commit({ cast: 2 }); return; }
    if (id === 'crown') { L.poly(P([[-.86, -.02], [-.94, -.4], [-.62, -.2], [-.36, -.48], [-.1, -.2], [0, -.52], [.1, -.2], [.36, -.48], [.62, -.2], [.94, -.4], [.86, -.02], [0, .02]]), false); L.shade(3, { hl: 1 }); for (const a of [-.5, 0, .5]) { const [x, y] = N.P(a, -.1); L.px(x, y, 3, r2 || F.ramp('#e8483f')); L.px(x - 1, y, 3, r2 || F.ramp('#e8483f')); } L.commit({ cast: 1 }); return; }
    if (id === 'beanie') { if (t.id === 'slouch') { const B = F.layer(t.color, 'hat'); B.poly(P([[-.9, 0], [-1.2, -.2], [-.8, -.44], [.2, -.5], [1.2, -.42], [1.56, -.16], [1.2, .04]])); B.shade(4, { hl: 1 }); B.line(P([[-.4, -.36], [.5, -.3], [1.2, -.12]]), 2); B.commit(); } L.poly(P([...dome(1.14, -.32, .2)])); L.shade(5, { hl: 2 }); for (const a of ch ? [-.5, 0, .5] : [-.8, -.5, -.2, .1, .4, .7]) L.line(P([[a * .75, -.28], [a * 1.1, .14]]), 2); L.commit(); const B = F.layer(t.color2 || t.color, 'hat'); B.poly(P([[-1.18, .06], [0, .02], [1.18, .06], [1.18, .27], [0, .25], [-1.18, .27]])); B.shade(3); if (!ch) B.each((x, y, i) => { if (x % 3 === 0) B.lv[i] = Math.max(1, B.lv[i] - 1); }); B.commit({ cast: 2 }); return; }
    if (id === 'bucket') { L.poly(P([[-1.06, .16], [-.94, -.2], [-.7, -.28], [.7, -.28], [.94, -.2], [1.06, .16]]), false); L.shade(5, { hl: 2 }); L.commit(); const B = F.layer(t.color, 'hat'); B.poly(P([[-1.06, .1], [1.06, .1], [1.5, .36], [.9, .39], [0, .36], [-.9, .39], [-1.5, .36]]), false); B.shade(4, { hl: 1 }); if (!ch) { B.line(P([[-1.2, .25], [0, .24], [1.2, .25]]), 2); } if (r2) B.recolor((x, y) => y < N.oy + .16 * N.h, r2); B.commit({ cast: 3 }); return; }
    if (id === 'beret') { L.poly(P([[-1.16, .16], [-1.5, -.02], [-1.3, -.24], [-.5, -.36], [.5, -.3], [1.14, -.08], [1.1, .14], [0, .12]])); L.shade(5, { hl: 2 }); L.line(P([[-1.1, .06], [-.4, -.06], [.5, -.02]]), 2); L.commit({ cast: 2 }); const q = N.P(-.2, -.38); for (let k = 0; k < 2; k++) F.put(q[0], q[1] + k, F.ramp(t.color), 2, 'hat'); return; }
    if (id === 'cowboy') { const B = F.layer(t.color, 'hat'); B.poly(P([[-1.9, -.04], [-1.5, .2], [-.6, .27], [0, .28], [.6, .27], [1.5, .2], [1.9, -.04], [1.3, .08], [0, .1], [-1.3, .08]])); B.shade(3, { hl: 1 }); L.poly(P([[-.98, .16], [-.86, -.3], [-.45, -.44], [0, -.34], [.45, -.44], [.86, -.3], [.98, .16]])); L.shade(5, { hl: 2 }); L.line(P([[0, -.32], [.05, -.1]]), 2); L.recolor((x, y) => y > N.oy + .04 * N.h, r2 || F.ramp('#3b2430')); L.commit(); B.commit({ cast: 3 }); return; }
    if (id === 'headphones') { const w = 1.24; L.fill(N.ox - 2 * N.hw, N.oy - N.h, N.ox + 2 * N.hw, N.oy + .5 * N.h, (x, y) => { const a = (x - N.ox) / (N.hw * w), b = (y - N.oy - .5 * N.h) / (N.h * .76), r = Math.hypot(a, b); return b < 0 && r < 1 && r > (ch ? .88 : .85); }); if (t.id === 'cat_headphones') for (const s of [-1, 1]) L.poly(P([[s * .34, -.22], [s * .78, -.56], [s * .98, -.08]]), false); L.shade(2, { hl: 1 }); L.commit({ cast: 1 }); const B = F.layer(t.color2 || t.color, 'hat'); for (const s of [-1, 1]) { const p = N.P(s * w * .96, .55); B.circle(p[0], p[1], (ch ? 2.8 : 3.2 * G.u), (ch ? 4 : 5 * G.u)); } B.shade(2, { hl: 1 }); B.commit({ cast: 1 }); return; }
    if (id === 'peaked') { L.poly(P([[-1.1, .1], [-1.34, -.16], [-.8, -.36], [0, -.4], [.8, -.36], [1.34, -.16], [1.1, .1]])); L.shade(5, { hl: 2 }); if (r2) L.recolor((x, y) => y > N.oy + .0 * N.h, r2); L.commit(); const B = F.layer('#2b2433', 'hat'); B.poly(P([[-1.04, .1], [1.04, .1], [1.1, .22], [.6, .3], [0, .32], [-.6, .3], [-1.1, .22]])); B.shade(2, { hl: 1 }); B.commit({ cast: 2 }); const g = F.ramp('#ffc94d'), q = N.P(0, -.12); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (!a || !b) F.put(q[0] + a, q[1] + b, g, b < 1 ? 4 : 2, 'hat'); return; }
    if (id === 'pillbox') { L.poly(P([[-1.04, .12], [-.98, -.24], [0, -.28], [.98, -.24], [1.04, .12], [0, .16]]), false); L.shade(5, { hl: 2 }); if (r2) L.recolor((x, y) => y > N.oy + .03 * N.h, r2); L.commit({ cast: 2 }); return; }
    if (id === 'chef') { bumpy(L, N.ox, N.oy - N.h * .34, N.hw * 1.3, N.h * .3, 9, .1); L.shade(5, { hl: 2 }); for (const a of [-.5, 0, .5]) L.line(P([[a * 1.3, -.4], [a, -.1]]), 2); L.commit(); const B = F.layer(t.color, 'hat'); B.poly(P([[-1.06, .14], [-1.04, -.14], [1.04, -.14], [1.06, .14], [0, .17]]), false); B.shade(4, { hl: 1 }); B.commit({ cast: 2 }); return; }
    if (id === 'cat_ears') { for (const s of [-1, 1]) { L.poly(P([[s * .35, -.08], [s * .78, -.46], [s * 1.04, .1]]), false); } L.shade(2, { hl: 1 }); for (const s of [-1, 1]) { const I = F.ramp(t.color2 || '#ffb3c7'); L.recolor((x, y) => { const a = (x - N.ox) / N.hw * s, v = (y - N.oy) / N.h; return a > .6 && a < .88 && v > -.26 && v < -.02; }, I); } L.commit({ cast: 1 }); }
  }
  const CLIP = { cap: .16, beanie: .2, bucket: .12, beret: .1, cowboy: .16, peaked: .1, pillbox: .08, chef: .08, slouch: .2, sunhat: .16 };

  // ---------- accessories on the torso ----------
  function drawNeck(F, G, T, c) {
    const n = c.neck, id = n.id; if (id === 'none') return; const S = G.S, u = G.u, ch = S.id === 'chibi', c0 = T.cx(S.sh), y = S.sh + G.chest[1], m = F.ramp(n.color), put = (x, Y, l) => F.put(x, Y, m, l, 'neck'), hi = S.lights ? 5 : 3, w = G.neckHw;
    if (id === 'choker') for (let x = -Math.ceil(w); x < Math.ceil(w); x++) { put(c0 + x, y - 4 * u + (ch ? 1 : 0), x > 1 ? 2 : 3); if (!ch) put(c0 + x, y - 4 * u + 1, 2); }
    if (id === 'spiked') for (let x = -Math.ceil(w); x < Math.ceil(w); x++) { put(c0 + x, y - 4 * u, x > 1 ? 2 : 3); put(c0 + x, y - 4 * u + 1, 2); if (x & 1) F.put(c0 + x, y - 4 * u - (ch ? 0 : 1), F.ramp('#e9e6f2'), 4, 'neck'); }
    if (id === 'silk') { const L = F.layer(n.color, 'neck'); L.limb([[c0 - 4.4 * u, y - 3.4 * u], [c0, y - 2 * u], [c0 + 4.4 * u, y - 3.4 * u]], [1.5 * u, 1.7 * u, 1.5 * u], 0, 2); L.limb([[c0 + 2.6 * u, y - 2 * u], [c0 + 5 * u, y + 3 * u]], [1.2 * u, 1.5 * u], 0, 2); L.limb([[c0 + 2.6 * u, y - 2 * u], [c0 + 1.6 * u, y + 3.6 * u]], [1.1 * u, 1.3 * u], 0, 2); if (n.color2) L.recolor((a, b) => (Math.floor(a) + Math.floor(b)) % 4 === 0, F.ramp(n.color2)); L.shade(1); L.commit(); }
    if (id === 'cross' || id === 'dogtags') { const d = (id === 'cross' ? 8 : 11) * u, W = 5 * u; for (let a = 0; a <= 24; a++) { const q = a / 24 * 2 - 1; put(c0 + q * W, y - 2.5 * u + (1 - Math.abs(q) ** 1.5) * d, a & 1 ? hi : 2); } const Y = Math.round(y - 2.5 * u + d); if (id === 'cross') [[0, 1], [0, 2], [-1, 2], [1, 2], [0, 3], [0, 4]].forEach(([a, b]) => put(c0 + a, Y + b, a > 0 ? 2 : hi)); else for (let a = -1; a < 2; a++) for (let b = 1; b < 5; b++) { put(c0 + a, Y + b, a > 0 ? 2 : hi); if (a < 1 && b < 4) put(c0 + a + 2, Y + b + 2, 3); } }
    if (id === 'chain' || id === 'pearls' || id === 'pendant') { const d = (id === 'chain' ? 7 : id === 'pearls' ? 3 : 8) * u, W = 5 * u; for (let a = 0; a <= 24; a++) { const q = a / 24 * 2 - 1, X = c0 + q * W, Y = y - 2.5 * u + (1 - q * q) * d; if (id === 'pearls' && !ch && Math.floor(X) % 2) continue; put(X, Y, id === 'pearls' ? (q < .3 ? 4 : 3) : Math.floor(X) & 1 ? hi : 2); if (id === 'chain' && !ch) put(X, Y + 1, 2); } if (id === 'pendant') { const Y = y - 2.5 * u + d; put(c0, Y + 1, hi); if (!ch) { put(c0 - 1, Y + 1, 3); put(c0, Y + 2, 3); put(c0 - 1, Y + 2, 2); } } }
    if (id === 'scarf') { const L = F.layer(n.color, 'neck'); L.poly([[c0 + 2 * u, y - 1 * u], [c0 + 7 * u, y - 1 * u], [c0 + 7.4 * u, y + 13 * u], [c0 + 2.4 * u, y + 13 * u]], false); pattern(L, n, G, c0, y); L.shade(2); if (!ch) for (let x = 0; x < 10; x += 2) L.px(c0 + x, y + 12 * u, 1); L.commit(); const K = F.layer(n.color, 'neck'); K.limb([[c0 - 5.6 * u, y - 2.6 * u], [c0, y - .4 * u], [c0 + 5.6 * u, y - 2.6 * u]], [2.6 * u, 2.9 * u, 2.6 * u], 0, 2); pattern(K, n, G, c0, y); K.shade(2); if (!ch) K.line([[c0 - 5 * u, y - 2 * u], [c0, y + 1 * u], [c0 + 4 * u, y - 1 * u]], 2); K.commit(); }
    if (id === 'tie') { const L = F.layer(n.color, 'neck'), b = T.Y(1.1); L.poly([[c0 - 1.6 * u, y - 2 * u], [c0 + 1.6 * u, y - 2 * u], [c0 + .9 * u, y + 1 * u], [c0 + 2.4 * u, b - 3 * u], [T.cx(b), b], [c0 - 2.4 * u, b - 3 * u], [c0 - .9 * u, y + 1 * u]], false); pattern(L, n, G, c0, y); L.shade(1); L.commit(); }
  }
  function drawBag(F, G, T, c, back) {
    const b = c.bag, id = b.id, S = G.S, u = G.u, c0 = T.cx(S.sh), y = S.sh + G.chest[1], ch = S.id === 'chibi', hd = F.ramp('#e8b84a'); if (id === 'none') return;
    if (id === 'backpack') { if (back) { const L = F.layer(b.color, 'bag'); L.poly([[c0 - 11 * u, y - 1 * u], [c0 + 11 * u, y - 1 * u], [c0 + 14 * u, T.Y(1.6)], [c0 - 14 * u, T.Y(1.6)]], false); if (ch) L.circle(c0, y + 5, 9, 7); L.shade(3); L.commit(); } else for (const s of [-1, 1]) { const L = F.layer(b.color, 'bag'), x = c0 + s * G.shHw * .62; L.limb([[x, y - 1.2 * u], [x + s * .6 * u, T.Y(.5)], [x + s * 1.6 * u, T.Y(.95)]], [1.5 * u, 1.4 * u, 1.2 * u], 0, 2); L.shade(1); L.commit({ cast: 1 }); if (!ch) F.put(x, y + 9 * u, hd, 4, 'bag'); } return; }
    if (back) return;
    if (id === 'tote' || id === 'shoulder' || id === 'baguette') { const [w, h, v] = { tote: [6.4, 7.4, 1.5], shoulder: [5.4, 4.4, 1.3], baguette: [6, 2.8, .86] }[id], bx = c0 + G.shHw + (id === 'baguette' ? .5 : 1.4) * u, by = T.Y(v) + h * u, K = F.layer(id === 'shoulder' && b.color2 ? b.color2 : b.color, 'bag'); for (const o of [-1, 1]) K.limb([[c0 + G.shHw - 2.4 * u, y + .6 * u], [bx + o * w * .62 * u, by - h * u]], [.75 * u, .75 * u], 0, 2); K.each((x, Y, i) => { K.lv[i] = 2; }); K.commit({ outline: false, cast: 1 }); const L = F.layer(b.color, 'bag'); L.poly([[bx - w * u, by - h * u], [bx + w * u, by - h * u], [bx + w * .94 * u, by + h * u], [bx - w * .94 * u, by + h * u]], false); L.shade(2); if (id === 'tote') { if (!ch) ['X.X', 'XXX', '.X.'].forEach((r, j) => { for (let i = 0; i < 3; i++) if (r[i] === 'X') L.px(bx - 1 + i, by - 1 + j, 3, F.ramp(b.color2 || '#f2487a')); }); } else { L.line([[bx - w * u, by - 1], [bx + w * u, by - 1]], 2); L.px(bx, by, 4, hd); } L.commit(); }
    if (id === 'heart' || id === 'clutch') { const bx = T.cx(S.hip) + G.hipHw * .7, by = T.Y(1.5), K = F.layer(id === 'clutch' ? '#e8b84a' : b.color, 'bag'); K.limb([[c0 - G.shHw * .55, y - .8 * u], [bx, by]], [.6 * u, .6 * u], 0, 2); K.each((x, Y, i) => { K.lv[i] = 2; }); K.commit({ outline: false }); const L = F.layer(b.color, 'bag'); if (id === 'heart') L.poly([[bx, by - 2.4 * u], [bx + 2.8 * u, by - 4.6 * u], [bx + 5.4 * u, by - 2 * u], [bx + 4 * u, by + 2 * u], [bx, by + 5.6 * u], [bx - 4 * u, by + 2 * u], [bx - 5.4 * u, by - 2 * u], [bx - 2.8 * u, by - 4.6 * u]]); else L.rect(bx - 6 * u, by - 2.8 * u, 12 * u, 6 * u); L.shade(2, { hl: 1 }); if (id === 'clutch' && !ch) L.line([[bx - 6 * u, by - 2.6 * u], [bx, by + .6 * u], [bx + 6 * u, by - 2.6 * u]], 1, null, false); L.px(bx, by + (id === 'clutch' ? 1 : -1) * u, 4, hd); L.commit(); }
    if (id === 'crossbody') { const bx = T.cx(S.hip) + G.hipHw * .62, by = T.Y(1.55), K = F.layer(b.color, 'bag'); K.limb([[c0 - G.shHw * .55, y - .8 * u], [bx, by]], [Math.max(.6, .8 * u), Math.max(.6, .8 * u)], 0, 2); K.each((x, Y, i) => { K.lv[i] = 2; }); K.commit({ outline: false }); const L = F.layer(b.color, 'bag'), w = 5.4 * u, h = 4.2 * u; L.poly([[bx - w, by - h * .6], [bx - w * .8, by - h], [bx + w * .8, by - h], [bx + w, by - h * .6], [bx + w * .9, by + h], [bx - w * .9, by + h]], false); L.shade(2); if (!ch) L.line([[bx - w, by - 1], [bx, by + .8 * u], [bx + w, by - 1]], S.deep ? 1 : 2, null, false); L.px(bx, by + (ch ? 0 : 1.4 * u), 4, hd); L.commit(); }
    if (id === 'purse') { const wr = G.arm.l[2], el = G.arm.l[1], hx = G.hands.l === 'relax' ? wr : lerpP(el, wr, .45), X = Math.round(hx[0]), Y = Math.round(hx[1] + (G.hands.l === 'relax' ? 3 * u : 0)), m = F.ramp(b.color), w = 5.6 * u, h = 4 * u; for (let a = 0; a <= 14; a++) { const t = a / 14 * Math.PI; F.put(X + Math.cos(t) * 3.4 * u, Y + 6 * u - Math.sin(t) * 6 * u, m, 2, 'bag'); } const L = F.layer(b.color, 'bag'), by = Y + 5.5 * u + h; L.poly([[X - w * .8, by - h], [X + w * .8, by - h], [X + w, by + h], [X - w, by + h]], false); L.shade(2); if (!ch) L.line([[X - w, by - 1], [X + w, by - 1]], S.deep ? 1 : 2); L.px(X, by, 4, hd); L.commit(); }
  }

  // ---------- work clothes ----------
  function drawApron(F, G, T, c) {
    const a = c.apron, id = a.id; if (id === 'none') return; const S = G.S, u = G.u, c0 = T.cx(S.sh), cy = v => T.Y(v) + G.chest[1], gold = F.ramp('#ffc94d');
    if (id === 'buttons') { for (const s of [-1, 1]) for (let v = .34; v < 1.9; v += .36) { const x = T.cx(T.Y(v)) + s * 4.4 * u - (s > 0 ? 1 : 0); F.put(x, cy(v), gold, 4, 'apron'); F.put(x, cy(v) + 1, gold, 2, 'apron'); } for (const s of [-1, 1]) for (let k = -3; k < 3; k++) F.put(c0 + s * (G.shHw - 3) + k, S.sh + G.chest[1] + (Math.abs(k) > 2 ? 1 : 0), gold, k < 0 ? 4 : 3, 'apron'); return; }
    if (id === 'badge') { const X = c0 + 4 * u, Y = cy(.42), b = F.ramp(a.color); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) F.put(X + i, Y + j, b, j === 1 && i > 0 && i < 4 ? 1 : 3, 'apron'); return; }
    if (id === 'sash') { const L = F.layer(a.color, 'apron'); L.limb([[c0 - G.shHw * .6, cy(.02)], [T.cx(S.waist) + G.waistHw * .8, cy(1.1)]], [2 * u, 2 * u], 0, 2); L.shade(1); L.commit(); return; }
    const L = F.layer(a.color, 'apron'), y0 = T.Y(1.05), y1 = S.hip + (S.ankle - S.hip) * .42, kx = (G.leg.l[1][0] + G.leg.r[1][0]) / 2;
    L.fill(0, y0, F.W, y1, (x, y) => { const t = clamp((y - S.hip) / (y1 - S.hip), 0, 1), m = y < S.hip ? T.cx(y) : lerp(T.cx(S.hip), kx, t); return y < y1 && Math.abs(x - m) < (y < S.hip ? T.hw(y) : G.hipHw) - .4 * u + t * 1.6 * u; });
    if (id === 'bib') { L.poly([[c0 - 5 * u, cy(.3)], [c0 + 5 * u, cy(.3)], [T.cx(y0) + 7 * u, y0 + 1], [T.cx(y0) - 7 * u, y0 + 1]], false); for (const s of [-1, 1]) L.limb([[c0 + s * 4.4 * u, cy(.3)], [c0 + s * 4 * u, cy(-.06)]], [.9 * u, .9 * u], 0, 2); }
    L.shade(4, { hl: 2, ky: 1 }); const X = T.cx(S.hip); L.line([[X - 5 * u, S.hip + 4], [X + 5 * u, S.hip + 4]], 1); L.line([[X - 5 * u, S.hip + 4], [X - 5 * u, S.hip + 12]], 2); L.line([[X + 5 * u, S.hip + 4], [X + 5 * u, S.hip + 12]], 2); L.line([[X, S.hip + 5], [X, S.hip + 12]], 2); if (a.color2) L.recolor((x, y) => y < y0 + 2 * u && y > y0, F.ramp(a.color2)); L.commit();
  }
  // head seen from behind: the face side of the skull is all hair
  function headBack(F, G, c, clip) {
    const N = headTools(F, G, c), E = F.layer(c.skin, 'body'), bald = c.hair.id === 'bald'; for (const s of [-1, 1]) E.circle(...N.P(s * 1.04, .57), 2 * G.u, 3 * G.u); E.shade(1, { hl: 1 }); E.commit({ cast: 0 });
    const X = CT.hairX[c.hair.id], L = F.layer(bald ? c.skin : c.hair.color, bald ? 'body' : 'hair'), low = c.hair.id === 'buzz' || (X && X.fade) ? .78 : X && X.low ? Math.min(1, X.low) : .9; if (low < .9) { const Q = F.layer(c.skin, 'body'); Q.poly(CT.headPoly('round', N.ox, N.oy, N.hw, N.h, 0)); Q.shade(3, { hl: 1 }); Q.commit({ cast: 1 }); } L.poly(CT.headPoly('round', N.ox, N.oy, N.hw, N.h, bald ? 0 : low < .9 ? .4 : .9)); if (!bald) L.erase((x, y) => y > N.oy + N.h * (low - .12 * ((x - N.ox) / N.hw) ** 2)); if (c.hair.id === 'curls') for (let i = 0; i < 12; i++) L.circle(...N.P(Math.cos(i / 6 * Math.PI) * .9, .32 + Math.sin(i / 6 * Math.PI) * .42), .36 * N.hw);
    if (X && X.tex && !X.fade) for (let i = 0; i < 12; i++) L.circle(...N.P(Math.cos(i / 6 * Math.PI) * 1.05, .34 + Math.sin(i / 6 * Math.PI) * .5), .42 * N.hw); if (X && X.fade && X.tex) for (const a of [-.6, -.2, .2, .6]) L.circle(...N.P(a, -.06), .34 * N.hw); if (X && X.crest) L.poly(N.M([[-.36, .7], [-.44, -.06], [-.62, -.3], [-.4, -.28], [-.42, -.5], [-.18, -.4], [.04, -.62], [.2, -.4], [.46, -.48], [.42, -.28], [.64, -.28], [.46, -.06], [.36, .7]]), false);
    finishHair(F, G, c, L, N, { clip }); if (X && X.fade) L.recolor((x, y) => X.crest ? Math.abs(x - N.ox) > N.hw * .4 : y > N.oy + N.h * (.4 + .04 * Math.sin(x)), F.ramp(CT.fadeHex(c))); L.shade(4, { hl: 1 }); if (X && X.rows) for (let a = -.8; a < .9; a += .27) L.line(N.M([[a * .8, -.04], [a, .4], [a * .8, .84]]), 1); else if (c.hair.id === 'curls' || (X && X.tex)) curls(L, N.S); else if (!bald) strands(L, N, [[2, [[-.5, .1], [-.62, .7]]], [2, [[0, .04], [.04, .76]]], [2, [[.46, .1], [.6, .7]]]], N.S); L.commit(); hairBack(F, G, c, clip, true); CT.extras.hair(F, c, N, true); drawHat(F, G, c, true);
  }

  // bib and straps of overalls and pinafores
  function drawBib(F, G, T, item, rear) {
    const S = G.S, u = G.u, c0 = T.cx(S.sh), cy = v => T.Y(v) + G.chest[1], L = F.layer(item.color, 'dress'), g = F.ramp('#e8b84a'), y1 = T.Y(1.1), b = rear ? .62 : .42; L.poly([[c0 - 5.4 * u, cy(b)], [c0 + 5.4 * u, cy(b)], [T.cx(y1) + 7.6 * u, y1 + 1], [T.cx(y1) - 7.6 * u, y1 + 1]], false);
    for (const s of [-1, 1]) L.limb([[c0 + s * 4.6 * u, cy(b) + 1], [c0 + s * 5.4 * u, cy(-.02)]], [1.2 * u, 1.2 * u], 0, 2); pattern(L, item, G, c0, S.sh); L.shade(3, { hl: 1 }); if (!rear && S.id !== 'chibi') { L.line([[c0 - 3 * u, cy(.62)], [c0 + 3 * u, cy(.62)]], 1); L.line([[c0 - 3 * u, cy(.62)], [c0 - 3 * u, cy(.86)], [c0 + 3 * u, cy(.86)], [c0 + 3 * u, cy(.62)]], 2, null, false); for (const s of [-1, 1]) { L.px(c0 + s * 4.6 * u, cy(b) + 1.6, 4, g); L.px(c0 + s * 4.6 * u - 1, cy(b) + 1.6, 3, g); } } L.commit();
  }

  CT.kit = { TOPS, OUTER, BOTTOMS, DRESSES, UNDERS, SHOES, CLIP, HEART, pattern, finishHair, curls, bumpy, drawArm, drawLegs }; // shared with side.js and extras.js
  // what is worn, worked out once for every view. arm = [spec, item, slot] that gives the sleeves.
  // under = the undergarment set for this body: utop is missing for a bare chest
  const NOTOP = { end: 1, sleeve: 0, loose: 0, tuck: 1 };
  CT.worn = c => { const d = DRESSES[c.dress.id], B = CT.bodies[c.body] ? c.body : 'neutral', set = UNDERS[c.under.id] || UNDERS.basic, uit = { ...c.under, id: 'under' }, utop = set.top[B] || UNDERS.basic.top[B], ulow = set.bottom[B] || UNDERS.basic.bottom[B], base = !TOPS[c.top.id], top = TOPS[c.top.id] || utop || NOTOP, it = base ? uit : c.top, noLow = c.bottom.id === 'none', bot = noLow ? ulow : BOTTOMS[c.bottom.id] || BOTTOMS.straight;
    return { dress: d, top, topItem: it, topSlot: base ? 'under' : 'top', bare: base && !utop, peek: !base && top.peek && utop ? [utop, uit] : null, outer: OUTER[c.outer.id], bottom: bot, low: d ? d.bottom : bot, lowItem: d ? c.dress : noLow ? uit : c.bottom, lowSlot: d ? 'dress' : noLow ? 'under' : 'bottom', belt: !!d || !(noLow || bot.brief), arm: d && !d.over ? [d.top, c.dress, 'dress'] : [top, it, base ? 'under' : 'top'] }; };

  // ---------- render ----------
  const none = color => ({ id: 'none', color });
  const DEF = { body: 'neutral', build: 'slim', under: { id: 'basic', color: '#6b6880', color2: '#f7f1ea', pattern: 'solid' }, belt: none('#7a4a35'), gloves: none('#2d2438'), rings: none('#e8b84a'), hairacc: none('#e8483f'), piercing: none('#e9e6f2'), pin: none('#ff6fa8'), wings: none('#f7f1ea'), warmers: none('#ff9ac2'), apron: { id: 'none', color: '#3f7d78' }, skin: '#e8a87c', face: { shape: 'oval', eyes: 'round', iris: '#6b4226', brows: 'soft', nose: 'button', lips: 'natural', lipColor: null, beard: 'none', marks: 'none', liner: 'none', shadow: null }, hair: { id: 'bob', color: '#4a2f2a', color2: '#ff8fb8', fx: 'none' }, hat: { id: 'none', color: '#333' }, glasses: { id: 'none', color: '#2b2433' }, ears: { id: 'none', color: '#e8b84a' }, neck: { id: 'none', color: '#e8b84a' }, top: { id: 'tee', color: '#f4efe8', color2: '#e4572e', pattern: 'solid' }, outer: { id: 'none', color: '#333a5e', pattern: 'solid' }, dress: { id: 'none', color: '#c43d5a', color2: '#ffffff', pattern: 'solid' }, bottom: { id: 'straight', color: '#4b6ea8', color2: '#ffffff', pattern: 'solid' }, socks: { id: 'none', color: '#ffffff' }, shoes: { id: 'sneakers', color: '#f4efe8' }, wrist: { id: 'none', color: '#e8b84a' }, bag: { id: 'none', color: '#a5673f' }, hand: { id: 'none', color: '#3a3350' }, nails: 'none' };
  CT.defaults = DEF;
  CT.normalize = c => { const o = {}; for (const k in DEF) o[k] = DEF[k] && typeof DEF[k] === 'object' ? Object.assign({}, DEF[k], c[k] || {}) : c[k] === undefined ? DEF[k] : c[k]; return o; };

  CT.normalize2 = c => Object.assign(CT.normalize(c), { name: c.name, role: c.role, style: c.style || 'studio', pose: c.pose || 'stand', expression: c.expression || 'calm' });

  // render(character, { style, pose, expression, t, blink, skeleton }) -> { width, height, data, slots }
  CT.render = function (char, o = {}) {
    const S = CT.styles[o.style || char.style || 'studio'], c = S === CT.styles.neonKid ? CT.dressKid(CT.normalize(char)) : CT.normalize(char), F = new CT.Frame(S), G = Object.assign(o.skeleton || CT.solve(S, c, o.pose || char.pose || 'stand', o.t || 0), { rear: !!o.back }), T = torsoTools(G), clip = CLIP[c.hat.id]; F.skin = F.ramp(c.skin);
    const sp = CT.worn(c, G.flat), low = sp.low, X = CT.extras, plainBack = q => ({ ...q, neck: 'back', front: 0, pockets: q.sleeve ? 0 : q.pockets, wrap: 0, bow: 0, neck: q.cups || q.neck === 'stringer' || q.neck === 'strap' || q.cutout ? q.neck : 'back', peek: 0 });
    const rear = o.back; if (rear) { const em = p => EMBLEM[p] ? 'solid' : p; sp.top = plainBack(sp.top); if (sp.dress && sp.dress.top) { sp.dress = { ...sp.dress, top: sp.dress.top.start ? { ...sp.dress.top, front: 0 } : plainBack(sp.dress.top) }; c.dress.pattern = em(c.dress.pattern); } c.top.pattern = em(c.top.pattern); c.outer.pattern = em(c.outer.pattern); c.neck.id = 'none'; c.ears.id = 'none'; }
    const turned = !rear && (o.turn === 'head' || (!o.turn && !!G.turn)), head = { dir: o.dir || 1, expression: o.expression || char.expression || 'calm', blink: o.blink }; G.look = o.turn === 'look' ? 2 * head.dir : 0;
    if (G.behind && !rear) for (const s of G.behind) drawArm(F, G, c, s, sp); if (!rear) X.wings(F, G, T, c); if (turned) CT.sideHeadOn(F, c, G, 'back', head); else if (!rear) hairBack(F, G, c, clip); if (!rear) drawBag(F, G, T, c, true); const trousers = !low.skirt && !low.brief; drawLegs(F, G, c, trousers ? Math.min(.22, low.t - .06) : 0);
    const tall = !!(SHOES[c.shoes.id] || {}).up, shoesOver = trousers && tall && !low.over && low.r[2] < 1.5;
    if (!shoesOver) drawShoes(F, G, c);
    const B = F.layer(c.skin, 'body'), c0 = T.cx(S.sh), ny = S.head.top + S.head.h * .8; T.fill(B, -.28, trousers ? 1.8 : 2.6, 0, { flat: 1 }); B.fill(c0 - G.neckHw, ny, c0 + G.neckHw, S.sh, (x, y) => Math.abs(x - c0) < G.neckHw && y > ny && y < S.sh + G.chest[1]); B.shade(5, { hl: 2, ky: 0 });
    if (S.id !== 'chibi') { const cy = S.sh + G.chest[1], u = G.u; B.line([[c0 - 6 * u, cy + 1], [c0 - 2 * u, cy + 2 * u]], 2); B.line([[c0 + 6 * u, cy + 1], [c0 + 2 * u, cy + 2 * u]], 2); const nv = T.Y(1.35); B.px(T.cx(nv), nv, S.deep ? 1 : 2); B.line([[T.cx(T.Y(.9)), T.Y(.75)], [T.cx(T.Y(1)), T.Y(1.1)]], 2); if (G.flat && !rear) { const q = G.chest[1]; for (const s of [-1, 1]) { B.line([[c0 + s * 9 * u, T.Y(.36) + q], [c0 + s * 5 * u, T.Y(.47) + q], [c0 + s * 1 * u, T.Y(.43) + q]], 2); B.px(c0 + s * 5.4 * u - (s < 0 ? 1 : 0), T.Y(.36) + q, 2); } B.line([[c0, T.Y(.28) + q], [c0, T.Y(.42) + q]], 2); for (const v of [.72, .92, 1.12]) { const x = T.cx(T.Y(v)), y = T.Y(v) + q * Math.max(0, 1 - v); B.px(x - 2 * u, y, 2); B.px(x - 1 * u, y, 2); B.px(x + 1 * u, y, 2); B.px(x + 2 * u, y, 2); } for (const s of [-1, 1]) B.line([[T.cx(T.Y(1.4)) + s * 6 * u, T.Y(1.4)], [T.cx(T.Y(1.8)) + s * 4 * u, T.Y(1.8)]], 2); }
      if (G.fem && !rear) { const { m, r } = chest(G, T), q = G.chest[1]; B.line([[c0, m - r * .6 + q], [c0, m + r * .6 + q]], 2); bustShade(B, G, T, 1); } if (rear) B.line([[c0, T.Y(.3)], [T.cx(S.waist), T.Y(1.1)]], 2); } B.commit(low.brief ? { cast: 0 } : undefined);
    if (low.brief && !G.sit) { const [a, b] = [G.leg.l, G.leg.r]; for (let y = Math.round(S.crotch + 3 * G.u); y < S.crotch + 26 * G.u; y++) { const t = clamp((y - a[0][1]) / (a[1][1] - a[0][1]), 0, 1), x = Math.floor((lerp(a[0][0], a[1][0], t) + lerp(b[0][0], b[1][0], t)) / 2), i = y * F.W + x; if (F.lv[i] > 0 && F.lv[i + 1] > 0) { if (F.lv[i] > 2) F.lv[i] = 2; if (F.lv[i - 1] > 2) F.lv[i - 1] = 2; } } }
    const t = () => { if (sp.peek) drawTop(F, G, T, sp.peek[0], sp.peek[1], 'under'); if (!sp.bare) drawTop(F, G, T, sp.top, sp.topItem, sp.topSlot); }, b = () => drawBottom(F, G, T, low, sp.lowItem, sp.lowSlot);
    if (sp.dress && sp.dress.over) { t(); b(); drawBib(F, G, T, c.dress, rear); }
    else if (sp.dress) { b(); drawTop(F, G, T, sp.dress.top, c.dress, 'dress'); if (low.sash) X.sash(F, G, T, c.dress); }
    else { if (sp.top && (sp.top.tuck || (sp.bottom.skirt && sp.top.loose < 1.2))) { t(); b(); } else { b(); t(); } }
    if (shoesOver) drawShoes(F, G, c); if (sp.belt) X.belt(F, G, T, c, sp, rear);
    if (c.neck.id !== 'scarf') drawNeck(F, G, T, c); if (sp.outer) { if (rear) drawTop(F, G, T, { end: sp.outer.end, sleeve: 0, loose: sp.outer.loose, neck: 'back', cuff: sp.outer.long ? 0 : sp.outer.cuff, long: sp.outer.long }, c.outer, 'outer'); else drawOuter(F, G, T, sp.outer, c.outer); } if (!rear) drawApron(F, G, T, c); if (c.neck.id === 'scarf') drawNeck(F, G, T, c);
    const late = ['purse', 'tote', 'shoulder', 'baguette'].includes(c.bag.id), skip = s => !rear && G.behind && G.behind.includes(s); if (!late) drawBag(F, G, T, c, !!rear); centreProp(F, G, T, 'back');
    const raised = s => G.arm[s][2][1] < S.sh + 2 * G.u; for (const s of ['l', 'r']) if (!raised(s) && !skip(s)) drawArm(F, G, c, s, sp); if (late) drawBag(F, G, T, c, false); if (rear) X.wings(F, G, T, c); else X.pin(F, G, T, c);
    if (turned) CT.sideHeadOn(F, c, G, 'front', head); else if (rear) headBack(F, G, c, clip); else { drawHead(F, G, c, o.expression || char.expression || 'calm', o.blink); X.piercing(F, G, c); hairFront(F, G, c, clip); CT.drawGlasses(F, c, G); X.hair(F, c, headTools(F, G, c), false); drawHat(F, G, c); }
    for (const s of ['l', 'r']) if (raised(s) && !skip(s)) drawArm(F, G, c, s, sp); if (!rear) centreProp(F, G, T, 'front');
    F.tidy(['top', 'outer', 'dress', 'under']); return F.toRGBA();
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

// CT modular rig - profile view and walk cycle (Neon Editorial). Everything is drawn facing right, then mirrored.
// CT.render(c, { turn: 'look' | 'head', dir }) gives the two turning steps; CT.renderSide(c, { dir, phase, gait }) the walk.
(function (root) {
  const CT = root.CTRig, { lerp, clamp, smooth } = CT.util, K = CT.kit, NEON = CT.styles.neon, X = CT.extras, u = NEON.u, H = NEON.head.h, CX = NEON.cx; let S = NEON;
  const tools = (ox, oy) => { const P = (a, b) => [ox + a, oy + b * H]; return { S, ox, oy, hw: S.head.hw + 1, h: H, P, M: l => l.map(p => P(p[0], p[1])) }; };
  const hairOf = (c, near) => c.hair.fx === 'split' ? { ...c, hair: { ...c.hair, fx: 'none', color: near === 'r' ? c.hair.color2 || '#ff8fb8' : c.hair.color } } : c;

  // ---------- head ----------
  const CAP = [[9.9, .27], [11, .1], [7.5, -.08], [0, -.15], [-8.5, -.08], [-12.6, .2], [-12.2, .5], [-7.5, .8], [-4.6, .74], [-3.6, .48], [.4, .46], [1.4, .56], [3.2, .5], [4.2, .34], [7, .27]];
  const FRINGE = [[10.8, .36], [11.6, .12], [7.5, -.08], [0, -.15], [-8.5, -.08], [-12.6, .2]];
  function hairBack(F, c, N, sw) {
    if (CT.hairX[c.hair.id]) return CT.hairXSideBack(F, c, N, sw);
    const id = c.hair.id, clip = K.CLIP[c.hat.id], L = F.layer(c.hair.color, 'hair'), M = N.M, st = [];
    if (id === 'bob') L.poly(M([[-2, 0], [-12.6, .2], [-14, .7], [-13, 1.04], [-4, 1.06], [2, .9]]));
    else if (id === 'wolf') { L.poly(M([[-2, 0], [-12.6, .2], [-13.6, .7], [-16 - sw, 1.12], [-12.5 - sw, 1.12], [-13 - sw, 1.42], [-9 - sw, 1.26], [-7.5 - sw, 1.46], [-4, 1.16], [0, .8]]), false); st.push([1, [[-10, .7], [-11.5 - sw, 1.3]]]); }
    else if (id === 'long') { L.poly(M([[-2, 0], [-12.6, .2], [-14, .8], [-14.5 - sw, 1.5], [-14 - sw * 2, 2.25], [-9.5 - sw * 2, 2.34], [-4.5 - sw, 2.1], [-3, 1.3], [1, .8]])); st.push([2, [[-10.5, .7], [-11 - sw, 1.5], [-11.5 - sw * 2, 2.2]]], [1, [[-6, .9], [-6.5 - sw, 1.5], [-7.5 - sw * 2, 2.2]]]); }
    else if (id === 'wavy') { L.poly(M([[-2, 0], [-12.6, .2], [-15.5, .75], [-13.5 - sw, 1.05], [-16.5 - sw, 1.4], [-14 - sw * 2, 1.75], [-14.5 - sw * 2, 2.02], [-8 - sw * 2, 2.05], [-5 - sw, 1.75], [-6, 1.35], [-2, 1], [1, .7]])); st.push([2, [[-11, .7], [-9.5 - sw, 1.05], [-12 - sw, 1.45], [-10.5 - sw * 2, 1.95]]]); }
    else if (id === 'ponytail') { L.poly(M([[-8, -.02], [-14, -.16], [-20 - sw, .16], [-21.5 - sw * 1.5, .7], [-19 - sw * 2, 1.25], [-16.5 - sw * 2, 1.75], [-15 - sw * 2, 1.25], [-16 - sw, .7], [-14, .34], [-9, .2]])); st.push([2, [[-12, .02], [-17.5 - sw, .3], [-18 - sw * 1.5, .9], [-17 - sw * 2, 1.5]]]); }
    else if (id === 'afro') K.bumpy(L, N.ox - 2, N.oy + H * .27, 16.5, H * .73, 19, .07);
    else return;
    K.finishHair(F, 0, c, L, N, { clip }); L.shade(id === 'afro' ? 6 : 3, { hl: 1 }); if (id === 'afro') K.curls(L, S); st.forEach(([l, p]) => L.line(M(p), Math.max(2, l))); L.commit({ cast: 1 });
  }
  function head(F, c, N, o) {
    const { ox, oy, P, M } = N, f = c.face, E = CT.expressions[o.expression] || CT.expressions.calm, skin = F.ramp(c.skin), put = (x, y, r, l, s) => F.put(ox + x, y, r, l, s);
    const tip = { button: [12, .635], straight: [12.8, .65], wide: [12.4, .66], snub: [12.2, .6] }[f.nose] || [12, .635], chin = { oval: [9.4, .97], round: [8.8, .95], square: [10, 1], heart: [9.2, .97] }[f.shape] || [9.4, .97], jaw = { square: [-3.2, .88], heart: [-2.6, .76] }[f.shape] || [-3, .82];
    const L = F.layer(c.skin, 'body'); L.poly(M([[0, -.03], [6, .03], [9.4, .16], [10.4, .34], [10.5, .43], [9.6, .5], [11.2, .58], tip, [10.6, .7], [11.4, .76], [10.2, .795], [11, .84], [9.6, .885], chin, [7, 1.01], [1, .95], jaw, [-6, .72], [-10.4, .52], [-10.8, .26], [-7, .05]]), false); L.shade(2, { hl: 2, ky: 1 }); L.commit({ cast: 3 });
    const ink = F.ramp('#2a1830'), white = F.ramp('#fbf6f2'), iris = F.ramp(f.iris), lip = f.lipColor ? F.ramp(f.lipColor) : skin, brow = F.ramp(f.browColor || c.hair.color), pink = F.ramp('#ef7285'), ey = oy + 12, my = oy + 20;
    const mk = id => CT.hasMark(f, id); if (mk('blush') || E.blush) for (let i = 2; i < 6; i++) put(i, ey + 4, pink, 3, 'marks');
    if (mk('freckles')) [[3, 4], [5, 5], [7, 4]].forEach(([x, y]) => put(x, ey + y, skin, 1, 'marks'));
    if (mk('mole')) put(5, my - 1, skin, 0, 'marks');
    if (mk('stars')) [3, 5].forEach(x => put(x, ey + 4, F.ramp('#ffd34d'), 3, 'marks'));
    if (mk('bandage')) for (let i = 7; i < 11; i++) put(i, ey + 2, white, i === 9 ? 2 : 3, 'marks');
    put(tip[0] - 3, oy + 17, skin, 1, 'nose');
    if (f.beard !== 'none') { const hd = F.ramp(c.hair.color), b = f.beard; for (let y = Math.round(oy + H * .5); y < oy + H + 1; y++) for (let x = -5; x < 12; x++) { const i = y * F.W + ox + x; if (F.rp[i] !== skin || F.sl[i] !== 'body' || F.lv[i] < 0) continue; const v = (y - oy) / H, mu = v > .7 && v < .77 && x > 6, gt = v > .87 && x > 5, full = (x < 3 && x > -4 && v > .55) || (v > .86) || mu || (v > .72 && x < 7 && x > -4); if (b === 'stubble' ? full && (x + y) % 2 === 0 : b === 'beard' ? full : b === 'goatee' ? gt || mu : b === 'soul_patch' ? v > .87 && v < .95 && x > 7 : mu) F.put(ox + x, y, b === 'stubble' ? skin : hd, b === 'stubble' ? 1 : x < 0 ? 2 : 3, 'beard'); } }
    // mouth sits on the profile edge
    if (E.mouth === 'kiss') { put(11, my - 1, lip, f.lipColor ? 3 : 1, 'lips'); put(11, my, lip, f.lipColor ? 3 : 2, 'lips'); }
    const op = ['open', 'o', 'grin', 'tongue'].includes(E.mouth); if (f.lips === 'full' || f.lipColor) { put(9, my - 1, lip, f.lipColor ? 3 : 1, 'lips'); put(10, my - 1, lip, f.lipColor ? 3 : 1, 'lips'); }
    for (let i = 7; i < 11; i++) put(i, my, lip, 1, 'lips'); if (E.mouth === 'smile' || E.mouth === 'smirk' || E.mouth === 'grin') put(6, my - 1, skin, 1, 'lips'); if (E.mouth === 'frown') put(6, my + 1, skin, 1, 'lips'); if (op) for (let i = 8; i < 11; i++) put(i, my + 1, E.mouth === 'grin' ? white : pink, E.mouth === 'grin' ? 3 : 2, 'lips'); for (let i = 8; i < 11; i++) put(i, my + (op ? 2 : 1), lip, f.lipColor ? 3 : 2, 'lips');
    // eye and brow
    const sh = o.blink || ['closed'].includes(E.eyes) ? ['....', 'KKKK', '....'] : E.eyes === 'happy' || E.eyes === 'wink' ? ['.KK.', 'K..K', '....'] : E.eyes === 'wide' || f.eyes === 'doe' || f.eyes === 'round' ? ['KKKK', '.WPP', '.WPP'] : E.eyes === 'half' || f.eyes === 'sleepy' || f.eyes === 'monolid' ? ['....', 'KKKK', '.WPP'] : f.eyes === 'cat' ? ['KK..', '.KKK', '.WPP'] : ['KKKK', '.WPP', '....'];
    if (f.shadow) { const q = F.ramp(f.shadow); for (let i = 4; i < 9; i++) { put(i, ey - 1, q, 3, 'makeup'); put(i, ey, q, 3, 'makeup'); } }
    if (f.liner && f.liner !== 'none') { put(4, ey + 1, ink, 1, 'makeup'); if (f.liner === 'wing') put(3, ey, ink, 1, 'makeup'); }
    F.grid(sh, ox + 5, ey, { K: [ink, 1], W: [white, 3], P: [iris, 1] }, 'eyes'); const th = ['thick', 'bold', 'sharp'].includes(f.brows) ? 2 : 1; for (let i = 0; i < 5; i++) for (let k = 0; k < th; k++) put(4 + i, oy + 9 + k + (i ? 0 : 1) + (E.brow[0] < 0 ? -1 : E.brow[0]) - (f.brows === 'arched' && i > 1 && i < 4 ? 1 : 0) - (f.brows === 'sharp' && i < 3 ? 1 : 0), brow, 2, 'brows');
    const R = F.layer(c.skin, 'body'); R.circle(...P(-1.4, .57), 2.3, 3.4); R.shade(1, { hl: 1 }); R.px(ox - 1, oy + .57 * H, 1); R.commit({ cast: 0 });
  }
  function hairFront(F, c, N) {
    if (CT.hairX[c.hair.id]) return CT.hairXSideFront(F, c, N);
    const id = c.hair.id; if (id === 'bald') return; const clip = K.CLIP[c.hat.id], L = F.layer(c.hair.color, 'hair'), M = N.M, st = [];
    if (id === 'curls') for (const [a, b, r] of [[9.5, .18, 3.4], [7, -.02, 4.2], [2, -.1, 4.6], [-4, -.08, 4.6], [-9, .08, 4.4], [-11, .3, 4], [-9.5, .52, 3.8], [4.5, .16, 3.8], [-1, .14, 4.4], [-5.5, .36, 4], [-6.5, .66, 3], [2.6, .34, 2.4]]) L.circle(...N.P(a, b), r);
    else if (id === 'swoop') { L.poly(M([[10.4, .36], [14, .06], [12, -.16], [5, -.27], [-4, -.2], [-11, 0], [-12.2, .34], [-8, .74], [-4.8, .72], [-3.6, .48], [.4, .46], [1.6, .56], [3.4, .46], [5, .3], [8, .32]])); st.push([2, [[-8, .06], [0, -.12], [9, -.04], [12, .1]]], [1, [[-5, .24], [2, .06], [9, .16]]]); }
    else if (id === 'bob') { L.poly(M([...FRINGE, [-14, .62], [-13, 1.04], [-4, 1.07], [3.6, 1.04], [4.6, .8], [4, .46], [6, .34]])); st.push([2, [[-4, .1], [-3.5, .95]]], [2, [[-9, .2], [-9, .95]]], [1, [[1.4, .34], [1.8, .98]]]); }
    else if (id === 'wolf') { L.poly(M([[10.6, .38], [9, .28], [7.6, .4], [6, .3], [4.8, .62], [3, .5], [2.4, .86], [-.4, .64], [-2.4, .98], [-5, .74], [-9, .96], [-13, .7], [-12.6, .2], [-8.5, -.1], [0, -.2], [7.5, -.12], [11.6, .1]]), false); st.push([2, [[-3, -.06], [2, .2], [4, .5]]], [1, [[-7, .1], [-4, .5], [-2.6, .9]]]); }
    else if (id === 'long' || id === 'wavy') { L.poly(M([...CAP.slice(0, 6), [-14, .7], [-12, 1.1], [-3, 1.12], [1.6, .9], [2.8, .56], [4.2, .34], [7, .27]])); st.push([2, [[6, .1], [0, .24], [-2.5, .6], [-3.5, 1.1]]], [1, [[1, -.02], [-6, .3], [-8, 1.1]]]); }
    else if (id === 'buns') { L.poly(M([...FRINGE, [-12, .5], [-7.5, .8], [-4.6, .74], [-3.6, .48], [.4, .46], [1.6, .8], [3.6, .74], [4, .42], [6, .36]])); st.push([2, [[2, .04], [6, .18], [8, .34]]], [2, [[-9, .2], [-4, .06], [0, -.02]]]); }
    else if (id === 'afro') L.poly(M([[10, .3], [13.5, .08], [8, -.1], [0, -.16], [-9, -.04], [-13, .3], [-10, .7], [-5, .78], [-3.8, .46], [.4, .44], [1.4, .56], [3.4, .5], [4.4, .32], [7, .25]]));
    else { L.poly(M(CAP)); if (id === 'ponytail' || id === 'braids') st.push([2, [[8, .12], [0, .06], [-9, .06]]], [2, [[5, .26], [-2, .24], [-10, .16]]]); }
    K.finishHair(F, 0, c, L, N, { clip }); if (id === 'afro') L.merge = [N.ox - 2, N.oy + H * .1, 17]; L.shade(4, { hl: 1 });
    if (id === 'afro') L.each((x, y, i) => { if (F.lv[i] > 0 && F.rp[i] === L.rp) L.lv[i] = F.lv[i]; }); if (id === 'curls') K.curls(L, S); if (id === 'buzz') L.each((x, y, i) => { if ((x + y * 2) % 4 === 0) L.lv[i] = Math.max(1, L.lv[i] - 1); });
    st.forEach(([l, p]) => L.line(M(p), Math.max(2, l))); L.commit({ cast: 1 });
    if (id === 'buns' && clip === undefined) { const B = F.layer(c.hair.color, 'hair'); B.circle(...N.P(-4, -.18), 5); B.shade(3); B.line(M([[-6, -.12], [-3, -.1], [-1.5, -.22]]), 2); B.commit({ cast: 1 }); }
    if (id === 'ponytail' && clip === undefined) { const B = F.layer(c.hair.color2 || '#ff8fb8', 'hair'); B.circle(...N.P(-10, .04), 2.1, 3); B.shade(1); B.commit({ cast: 0 }); }
    if (id === 'braids') for (let i = 0; i < 8; i++) { const r = 3.1, x = N.ox - 5 - i * .25 - N.sw * i / 8, y = N.oy + H * .68 + i * 4.4, B = F.layer(c.hair.color, 'hair'); B.circle(x, y, i === 7 ? r * .7 : r, r * .92); K.finishHair(F, 0, c, B, N); if (c.hair.fx === 'tips' && i < 4) B.r = {}; B.shade(1, { hl: 1 }); B.line([[x - r, y - 1], [x, y + 1], [x + r, y - 1]], 2, null, false); B.commit({ cast: i ? 0 : 1 }); if (i === 6) for (let q = -1; q < 1; q++) F.put(x + q, y + r, F.ramp(c.hair.color2 || '#ff8fb8'), 3, 'hair'); }
  }
  function extras(F, c, N) {
    const { ox, oy, P, M } = N, e = c.ears, g = c.glasses; if (e.id !== 'none') { const m = F.ramp(e.color), X = ox - 1, y = Math.round(oy + H * .72), p = (a, b, l) => F.put(X + a, y + b, m, l, 'ears'); p(0, 0, 4); if (e.id === 'hoops') for (let a = 0; a < 16; a++) p(Math.round(Math.cos(a / 8 * Math.PI) * 2.4), 3 + Math.round(Math.sin(a / 8 * Math.PI) * 3), a > 7 && a < 13 ? 4 : 3); else if (e.id === 'drops') { p(0, 1, 2); p(0, 2, 3); for (let a = -1; a < 2; a++) p(a, 3, a > 0 ? 2 : 4); p(0, 4, 2); } else if (e.id === 'stars' || e.id === 'crosses') { p(0, 1, 2); p(0, 2, 2); p(0, 3, 4); p(-1, 4, 4); p(0, 4, 4); p(1, 4, 3); p(0, 5, 3); if (e.id === 'crosses') p(0, 6, 3); } else p(0, 1, 3); }
    X.sideHair(F, c, N);
    if (g.id !== 'none') { const m = F.ramp(g.color), y0 = oy + 11, tint = ['shades', 'visor', 'heart', 'cateye', 'aviator', 'tiny'].includes(g.id), vis = g.id === 'visor', p = (x, y, l) => F.put(ox + x, y, m, l, 'glasses'); for (let x = -1; x < 5; x++) p(x, y0 + 1, 2); if (g.id === 'cateye') { p(4, y0, 2); p(3, y0 - 1, 2); p(4, y0 - 1, 2); } for (let y = g.id === 'tiny' ? 1 : 0; y < (g.id === 'tiny' ? 4 : 5); y++) for (let x = vis ? 1 : 5; x < (vis ? 12 : 11); x++) { if (g.id === 'aviator' && y === 4 && (x < 7 || x > 9)) continue; const ed = x === (vis ? 1 : 5) || x === (vis ? 11 : 10) || !y || y === 4; if ((g.id === 'round' || g.id === 'heart') && (x === 5 || x === 10) && (!y || y === 4)) continue; if (ed) p(x, y0 + y, y ? 2 : 3); else if (tint) p(x, y0 + y, x - y === 6 ? 5 : 3); } }
    const t = c.hat, id = { slouch: 'beanie', cat_headphones: 'headphones' }[t.id] || t.id; if (id === 'none') return; const L = F.layer(t.color, 'hat'), r2 = t.color2 && F.ramp(t.color2), c2 = t.color2 || t.color, B = F.layer(id === 'cap' || id === 'beanie' || id === 'headphones' ? c2 : t.color, 'hat'), dome = (top, base) => [[12, base], [12, base - .24], [8, top + .07], [-.5, top], [-9, top + .07], [-13.2, base - .24], [-13.2, base]];
    if (t.id === 'slouch') { const Q = F.layer(t.color, 'hat'); Q.poly(M([[4, -.2], [-2, -.46], [-11, -.44], [-18, -.2], [-18.5, .06], [-12, .14]])); Q.shade(4, { hl: 1 }); Q.line(M([[-2, -.36], [-10, -.3], [-15, -.06]]), 2); Q.commit(); }
    if (id === 'sunhat') { L.poly(M([[10.4, .14], [9.4, -.22], [5, -.34], [-6, -.34], [-10.6, -.22], [-11.8, .14]])); L.shade(5, { hl: 2 }); L.each((x, y, i) => { if ((x + y) % 4 === 0) L.lv[i] = Math.max(1, L.lv[i] - 1); }); L.recolor((x, y) => y > oy - .04 * H, r2 || F.ramp('#3b2430')); L.commit(); B.poly(M([[24, .24], [12, .1], [0, .07], [-13, .1], [-24, .26], [-14, .36], [0, .34], [13, .34]])); B.shade(3, { hl: 1 }); B.commit({ cast: 3 }); }
    else if (id === 'bandana') { L.poly(M([[11, .18], [10.4, .0], [5, -.1], [-4, -.1], [-12, .04], [-13.4, .2], [-12, .34], [-3, .2], [6, .16]])); L.limb([P(-12.6, .2), P(-17 - N.sw, .34), P(-18 - N.sw * 2, .56)], [2, 1.6, 1], 0, 2); L.limb([P(-12.6, .2), P(-15 - N.sw, .46), P(-14.6 - N.sw * 2, .7)], [2, 1.5, .8], 0, 2); if (r2) L.recolor((x, y) => Math.floor(x) % 4 === 0 && Math.floor(y) % 3 === 0, r2); L.shade(2, { hl: 1 }); L.commit({ cast: 2 }); }
    else if (id === 'crown') { L.poly(M([[8.6, -.02], [9.6, -.4], [6, -.2], [3.4, -.5], [.6, -.2], [-2.4, -.5], [-5, -.2], [-9.6, -.38], [-8.8, .0], [0, .04]]), false); L.shade(3, { hl: 1 }); for (const a of [-4, 1, 6]) { const [x, y] = P(a, -.08); L.px(x, y, 3, r2 || F.ramp('#e8483f')); } L.commit({ cast: 1 }); }
    else if (id === 'cap') { B.poly(M([[8, .12], [15, .16], [21, .27], [20, .31], [9, .29]])); B.shade(2, { hl: 1 }); B.commit({ cast: 2 }); L.poly(M([...dome(-.27, .22), [0, .26]])); L.shade(5, { hl: 2 }); L.line(M([[-.5, -.26], [1, .22]]), 2); L.commit({ cast: 2 }); }
    else if (id === 'beanie') { L.poly(M(dome(-.32, .2))); L.shade(5, { hl: 2 }); for (const a of [-9, -5, -1, 3, 7]) L.line(M([[a * .8, -.28], [a, .14]]), 2); L.commit(); B.poly(M([[12.6, .06], [0, .02], [-13.8, .08], [-13.6, .32], [0, .27], [12.6, .28]])); B.shade(3); B.each((x, y, i) => { if (x % 3 === 0) B.lv[i] = Math.max(1, B.lv[i] - 1); }); B.commit({ cast: 2 }); }
    else if (id === 'bucket') { L.poly(M([[11, .16], [9.5, -.2], [7, -.28], [-8, -.28], [-11, -.2], [-12.5, .16]]), false); L.shade(5, { hl: 2 }); L.commit(); B.poly(M([[11, .1], [16, .36], [9, .39], [-10, .39], [-17, .36], [-12.4, .1]]), false); B.shade(4, { hl: 1 }); if (r2) B.recolor((x, y) => y < oy + .16 * H, r2); B.commit({ cast: 3 }); }
    else if (id === 'beret') { L.poly(M([[11, .14], [12.5, -.06], [4, -.26], [-8, -.36], [-17, -.18], [-17, .04], [-12, .16], [0, .12]])); L.shade(5, { hl: 2 }); L.commit({ cast: 2 }); }
    else if (id === 'cowboy') { L.poly(M([[10.5, .16], [9, -.3], [4, -.42], [-2, -.34], [-8, -.44], [-11, -.28], [-12, .16]])); L.shade(5, { hl: 2 }); L.recolor((x, y) => y > oy + .04 * H, r2 || F.ramp('#3b2430')); L.commit(); B.poly(M([[21, .06], [14, .22], [0, .27], [-14, .22], [-22, .02], [-13, .09], [0, .12], [13, .11]])); B.shade(3, { hl: 1 }); B.commit({ cast: 3 }); }
    else if (id === 'headphones') { L.poly(M([[.8, .4], [1.4, -.1], [1, -.24], [-3, -.24], [-3.6, -.1], [-3.4, .4]]), false); if (t.id === 'cat_headphones') L.poly(M([[3.5, -.2], [.4, -.56], [-4, -.2]]), false); L.shade(2, { hl: 1 }); L.commit({ cast: 1 }); B.circle(...P(-1.2, .55), 5.2, 6.4); B.shade(3, { hl: 1 }); B.commit({ cast: 1 }); const I = F.layer(t.color, 'hat'); I.circle(...P(-1.2, .55), 2.4, 3.2); I.shade(1); I.commit({ cast: 0 }); }
    else if (id === 'peaked') { B.poly(M([[7, .08], [13, .14], [18, .26], [16, .3], [8, .26]])); B.recolor(() => true, F.ramp('#2b2433')); B.shade(2, { hl: 1 }); B.commit({ cast: 2 }); L.poly(M([[11.5, .14], [14.5, -.14], [9, -.38], [-1, -.4], [-10, -.32], [-15, -.14], [-12.6, .14]])); L.shade(5, { hl: 2 }); if (r2) L.recolor((x, y) => y > oy, r2); L.commit({ cast: 2 }); }
    else if (id === 'pillbox') { L.poly(M([[10.6, .12], [10, -.24], [0, -.28], [-11, -.24], [-12, .12], [0, .16]]), false); L.shade(5, { hl: 2 }); if (r2) L.recolor((x, y) => y > oy + .03 * H, r2); L.commit({ cast: 2 }); }
    else if (id === 'chef') { K.bumpy(L, ox - .6, oy - H * .34, 13, H * .3, 9, .1); L.shade(5, { hl: 2 }); L.commit(); B.poly(M([[10.8, .14], [10.6, -.14], [-11.8, -.14], [-12.2, .14], [0, .17]]), false); B.shade(4, { hl: 1 }); B.commit({ cast: 2 }); }
    else if (id === 'cat_ears') { L.poly(M([[3.5, .02], [0, -.42], [-5, .02]]), false); L.shade(2, { hl: 1 }); L.recolor((x, y) => Math.abs(x - ox + .6) < (y - oy + 8) * .28 && y < oy - 1, F.ramp(c2 === t.color ? '#ffb3c7' : c2)); L.commit({ cast: 1 }); }
  }
  const mirror = F => { const { W, H: h } = F; for (const k of ['rp', 'lv', 'sl']) { const a = F[k], b = a.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) a[y * W + x] = b[y * W + W - 1 - x]; } };
  // one half of the profile head placed on a front-facing body (the turning step)
  CT.sideHeadOn = function (F, c, G, part, o) {
    const A = new CT.Frame(S), N = tools(CX, S.head.top + G.head[1]), near = o.dir > 0 ? 'l' : 'r', d = hairOf(c, near); N.sw = 0; A.sg = o.dir; A.skin = F.skin;
    if (part === 'back') hairBack(A, d, N, 0); else { head(A, d, N, o); hairFront(A, d, N); extras(A, d, N); } if (o.dir < 0) mirror(A);
    const dx = Math.round(G.chest[0] + G.head[0]); for (let i = 0; i < A.lv.length; i++) if (A.lv[i] >= 0) F.put(i % A.W + dx, i / A.W | 0, A.rp[i], A.lv[i], A.sl[i]);
  };

  // ---------- walk ----------
  const STANCE = .55, rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  CT.stride = 56; // pixels travelled in one full cycle; keeps planted feet still on the floor
  function foot(p, g) { // ankle position and pitch; heel strike at p = 0, toes leave at STANCE
    p -= Math.floor(p); const a = (S.stride || CT.stride) * STANCE / 2 * g, G = S.ground, dn = G - S.ankle;
    const plant = q => { const x = CX + a - 2 * a * q / STANCE, t = q < .08 ? -.3 * (1 - q / .08) * g : q > .34 ? .8 * ((q - .34) / .21) ** 1.3 * g : 0, v = t < 0 ? [-4, dn] : [7, dn], r = rot(-v[0], -v[1], t); return [x + v[0] + r[0], G + r[1], t]; };
    if (p <= STANCE) return plant(p); const q = (p - STANCE) / (1 - STANCE), A = plant(STANCE), B = plant(0), e = smooth(q); return [lerp(A[0], B[0], e), lerp(A[1], B[1], e) - Math.sin(q * Math.PI) * 4 * g, lerp(A[2], B[2], smooth(Math.min(1, q * 1.25)))];
  }
  function knee(h, a, l1, l2) { let dx = a[0] - h[0], dy = a[1] - h[1]; const d = Math.hypot(dx, dy), D = Math.min(d, (l1 + l2) * .999), A = (l1 * l1 - l2 * l2 + D * D) / (2 * D), b = Math.sqrt(Math.max(0, l1 * l1 - A * A)); return [h[0] + dx / d * A + dy / d * b, h[1] + dy / d * A - dx / d * b]; }
  const SHOE = { low: [[-3.8, 0], [3.4, -1], [5.4, 3], [10, 4.8], [11.6, 7], [11.6, 9], [-4.8, 9], [-4.8, 4]], loafers: [[-3.8, 2.4], [2.6, 2.6], [5.4, 4], [10.4, 5.6], [11.8, 7.4], [11.8, 9], [-4.8, 9], [-4.8, 4]], heels: [[-3.4, -1], [2.6, -1], [6.4, 4], [10.6, 6.6], [12, 9], [6, 9], [1, 5.2], [-2, 5.4], [-2.6, 9], [-4, 9], [-4.4, 3]], barefoot: [[-3, 0], [2.6, 0], [5, 4], [9.4, 6], [10.4, 7.6], [10, 9], [-3.6, 9], [-4, 6]], flats: [[-4, 3.6], [-1, 4.6], [4.4, 6], [8, 5.6], [11, 7], [11.4, 9], [-4.6, 9], [-4.8, 5]] };
  function shoe(F, G, c, l) {
    const id = c.shoes.id, q = K.SHOES[id] || K.SHOES.sneakers, open = q.open, bare = q.bare || open, it = c.shoes, a = l.ankle, t = l.pitch, [h, k, an] = l.j, L = F.layer(bare ? c.skin : it.color, q.bare ? 'body' : 'shoes'), up = q.up, w = (q.w || 0) * u, mid = [lerp(k[0], an[0], .35), lerp(k[1], an[1], .35)], end = rot(0, 2, t).map((v, i) => v + an[i]); if (up < 0) L.limb([h, k, mid, end], [G.legR[0] + .9, G.legR[1] + 1, G.legR[1] + 1, G.legR[2] + 1.5], -up, 1.5); else if (up) L.limb([k, mid, end], [G.legR[1] + 1 + w, G.legR[1] + 1.1 + w, G.legR[2] + 1.7 + w], up * .9, 1.5);
    L.poly(SHOE[q.heel ? 'heels' : bare ? 'barefoot' : q.low >= 2 ? 'flats' : q.low ? 'loafers' : 'low'].map(p => { const r = rot(p[0], p[1], t); return [a[0] + r[0], a[1] + r[1]]; }), false); const loc = (x, y) => rot(x - a[0], y - a[1], -t);
    K.pattern(L, it, G, Math.round(a[0]), Math.round(a[1] + 9)); L.shade(2, { hl: 1 }); const sole = q.sole, sl = F.ramp(it.color2 || (q.dk ? '#2b2433' : '#ffffff')), band = (test, r, lv) => L.each((x, y, i) => { const p = loc(x + .5, y + .5); if (test(p[0], p[1])) { if (r) L.r[i] = r; L.lv[i] = lv || (L.lv[i] < 3 ? 2 : 3); } });
    if (open) { const m = F.ramp(it.color); if (open === 'wide') band((x, y) => x > 2 && x < 8 && y > 2, m); if (open === 'bar') band((x, y) => (x > 5 && x < 8.6 && y > 3) || (y > -1 && y < 1.6 && x < 4), m); if (open === 'cross') band((x, y) => Math.abs(x - 3 - y * .5) < .9 || Math.abs(x - 8 + (y - 5) * .6) < 1 || (y > -1 && y < .8 && x < 4), m); if (open === 'ankle') band((x, y) => (x > 6.6 && x < 9 && y > 4) || (y > -1 && y < .8 && x < 4), m); if (q.heel) band((x, y) => y > 6.6 || x < -2.4 && y > 4, m); }
    if (sole) band((x, y) => y > 9 - sole * u, sl, 3); if (q.strap) band((x, y) => x > 1.6 && x < 4 && y > 1, null, 2); if (q.gusset) band((x, y) => x > -2 && x < 1.6 && y < 1.6, null, 2); if (q.stitch) { const m = F.ramp('#fff0cf'); L.line([[mid[0] - 3, mid[1] + 5], [mid[0], mid[1] + 8], [mid[0] + 3, mid[1] + 5]], 3, m, false); } if (q.fluff) { let y0 = 1e9; L.each((x, y) => y0 = Math.min(y0, y)); L.each((x, y, i) => { if (y < y0 + 4) { L.r[i] = F.ramp('#f7f1ea'); if ((x + y) & 1) L.lv[i] = 2; } }); }
    if (q.lace) { const w = F.ramp('#ffffff'); for (const [x, y] of [[3.6, .8], [4.8, 2.6], [6.4, 4]]) { const r = rot(x, y, t); L.px(a[0] + r[0], a[1] + r[1], 3, w); } } if (q.buckle) { const r = rot(5, 5, t); L.px(a[0] + r[0], a[1] + r[1], 4, F.ramp('#e8b84a')); } L.commit();
  }

  CT.renderSide = (char, o = {}) => { S = CT.styles[o.style] || NEON; try { return profile(char, o); } finally { S = NEON; } };
  function profile(char, o) {
    const c = S === CT.styles.neonKid ? CT.dressKid(CT.normalize(char)) : CT.normalize(char), F = new CT.Frame(S), dir = o.dir < 0 ? -1 : 1, near = dir > 0 ? 'l' : 'r', far = dir > 0 ? 'r' : 'l', g = o.gait === undefined ? 1 : o.gait, p = o.phase || 0, fig = CT.figure(c), B = [fig.sh, fig.waist, fig.hip, fig.limb], NK = S.neckHw * fig.neck, b = Math.round((1 + Math.cos(p * Math.PI * 4)) * g * .9); F.sg = dir;
    const sh = S.sh + b, waist = S.waist + b, hip = S.hip + b, crotch = S.crotch + b, Y = v => v < 1 ? lerp(sh, waist, v) : v < 2 ? lerp(waist, hip, v - 1) : lerp(hip, crotch, v - 2), bust = fig.bust; F.skin = F.ramp(c.skin);
    const G = { S, u, cx: CX, chest: [0, b], hip: [0, 0], head: [0, b], tilt: 0, hands: { l: 'relax', r: 'relax' }, arm: {}, leg: {}, armR: S.armR.map(r => r * (fig.arm || lerp(1, B[3], .7))), legR: fig.arm ? [S.legR[0] * fig.thigh, S.legR[1] * fig.calf, S.legR[2] * .97] : S.legR.map(r => r * lerp(1, B[3], .7)), shHw: 6, chestHw: 7, waistHw: 5, hipHw: 7 };
    // torso outline: [y, front, back]
    const T = [[sh - 4, 3.2, 3.6], [sh - 1.5, 4, 5.6], [sh + 3, 6 * B[0], 6.8 * B[0]], [lerp(sh, waist, .42), 7.6 * B[0] + bust, 6.4 * B[0]], [waist, 5.6 * B[1], 4.6 * B[1]], [hip - 1, 6.4 * B[2], 8.8 * B[2]], [crotch + 2, 6 * B[2], 7.4 * B[2]], [crotch + 60, 6 * B[2], 7.4 * B[2]]];
    const fem = fig.fem, bm = lerp(sh, waist, .45), br = 4.3 + .6 * fem, peak = 7.6 * Math.min(1, B[0]) + 3 + 2 * (fem - 1); if (fem) T.splice(3, 1, [lerp(sh, waist, .2), 6.7 * B[0] + .4, 6.6 * B[0]], [lerp(sh, waist, .4), peak, 6.4 * B[0]], [lerp(sh, waist, .53), peak - .3, 6.2 * B[0]], [lerp(sh, waist, .74), 6.2 * B[0] + .3 * fem, 5.6 * B[0]]);
    // the underside of the chest, as shadow on whatever covers it
    const bustShade = (L, loose) => { if (!fem) return; const x0 = CX + peak - br * .9 + loose * .7; L.each((x, y, i) => { const a = x + .5 - x0, b = y + .5 - bm, q = Math.hypot(a, b) / br; if (q < 1 && b > (loose > 2.2 ? .7 : .05) * br && Math.hypot(a, b + (loose < .75 ? 2 : 1.3)) / br > .97 && L.lv[i] > 2) L.lv[i] = 2; }); };
    const edge = y => { if (y <= T[0][0]) return [T[0][1], T[0][2]]; for (let i = 1; i < T.length; i++) if (y <= T[i][0]) { const t = smooth((y - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return [lerp(T[i - 1][1], T[i][1], t), lerp(T[i - 1][2], T[i][2], t)]; } return [6, 7.4]; };
    const body = (L, y0, y1, loose = 0, box) => L.fill(0, y0, F.W, y1, (x, y) => { let [f, k] = edge(y); if (box && y > lerp(sh, waist, .42)) { f = Math.max(f, 7.2 * B[0]); k = Math.max(k, lerp(6.4, 8.4, clamp((y - waist) / (hip - waist), 0, 1))); } const l = loose * u * clamp((y - sh + 4) / 6, 0, 1), d = x - CX; return y > y0 && y < y1 && d < f + l * .8 && d > -k - l; });
    // legs and arms
    const legs = {}, LL = (S.ankle - S.hip - 1) / 2 + .3; for (const [s, q] of [[near, p], [far, p + .5]]) { const ft = foot(q, g), h = [CX - .6, hip + 1], st = g < .05 ? 0 : 0, a = [ft[0] + st, ft[1]], k = knee(h, a, LL, LL); legs[s] = { j: [h, k, a], ankle: a, pitch: ft[2] }; const sw = -Math.cos(q * Math.PI * 2) * .44 * g + .02, hold = s === 'r' && c.hand.id !== 'none', t1 = hold ? .1 + sw * .2 : sw, t2 = hold ? 1.5 + sw * .15 : sw + .22 + Math.max(0, sw) * .8, A = [CX - .8, sh + 4], E = [A[0] + Math.sin(t1) * S.arm[0], A[1] + Math.cos(t1) * S.arm[0]]; G.arm[s] = [A, E, [E[0] + Math.sin(t2) * S.arm[1], E[1] + Math.cos(t2) * S.arm[1]]]; if (hold) G.hands[s] = 'hold'; }
    const sp = CT.worn(c), bot = sp.low, bi = sp.lowItem, bs = sp.lowSlot, trousers = !bot.skirt && !bot.brief, over = trousers && !!(K.SHOES[c.shoes.id] || {}).up && !bot.over && bot.r[2] < 1.5, wt = sp.dress ? 1 : 1.2;
    const at = (l, t) => { const [h, k, a] = l.j; return t < .5 ? [lerp(h[0], k[0], t * 2), lerp(h[1], k[1], t * 2)] : [lerp(k[0], a[0], t * 2 - 1), lerp(k[1], a[1], t * 2 - 1)]; };
    const leg = (s, front) => {
      const l = legs[s]; K.drawLegs(F, { ...G, leg: { l: l.j, r: l.j } }, c, trousers ? Math.min(.22, bot.t - .06) : 0); if (!over) shoe(F, G, c, l);
      if (trousers) { const R = G.legR.map((r, i) => r + bot.r[i] * u), L = F.layer(bi.color, bs); if (front) body(L, Y(wt), crotch + 2, .9); L.limb(l.j, R, 0, bot.t); K.pattern(L, bi, G, Math.round(l.j[0][0]), Math.round(hip)); L.shade(3, { hl: 1 }); const k = l.j[1];
        if (bot.rips) L.each((x, y, i) => { const q = y - Math.round(k[1]); if (x > k[0] - 1 && q > -3 && q < 3) { L.r[i] = q === -1 || q === 2 ? F.ramp('#f7f1ea') : F.skin; L.lv[i] = 3; } }); if (bot.fray) { const y1 = at(l, bot.t)[1]; L.each((x, y, i) => { if (y > y1 - 2 && (x + y) & 1) { L.r[i] = F.ramp('#f7f1ea'); L.lv[i] = 3; } }); }
        if (bot.t > .5) { L.line([[k[0] - R[1], k[1] + 2], [k[0] - R[1] * .1, k[1]]], 2); L.line([[k[0] + R[1] * .9, k[1] - 3], [k[0] + R[1] * .2, k[1] - 1]], 2); } if (front && !bot.plain) L.line([[CX + 5.4, Y(1.5)], [CX + 2.4, Y(1.95)]], 2);
        if (bot.stripe) { const r2 = F.ramp(bi.color2 || '#ffffff'); L.recolor((x, y) => { if (y < Y(1.5)) return false; const h = l.j[0], a = l.j[2], q = at(l, clamp((y - h[1]) / (a[1] - h[1]), 0, 1)); return Math.abs(x - q[0]) < 1.5; }, r2); }
        if (bot.cuff) { const q = at(l, bot.t - .07); L.each((x, y, i) => { if (y > q[1] && Math.abs(x - q[0]) < 9) L.lv[i] = x & 1 ? 1 : 2; }); } if (front) L.each((x, y, i) => { if (y < Y(wt) + 2) { L.lv[i] = Math.max(1, L.lv[i] - 1); if (bot.sash && bi.color2) { L.r[i] = F.ramp(bi.color2); L.lv[i] = 3; } if (bot.band) { L.r[i] = F.ramp(bi.color2 || '#f7f1ea'); L.lv[i] = 3; } } }); L.commit();
        if (bot.pockets) { const q = at(l, .4), P = F.layer(bi.color, bs); P.rect(q[0] - 4, q[1] - 3, 8, 9); P.shade(2); P.line([[q[0] - 4, q[1] - 1], [q[0] + 4, q[1] - 1]], 1); P.commit(); } }
      if (over) shoe(F, G, c, l);
    };
    // far side first, then darken it
    const bagAt = () => { const id = c.bag.id; if (id === 'heart') { const L = F.layer(c.bag.color, 'bag'), y = Y(1.5); L.poly([[CX, y - 2], [CX + 3, y - 5], [CX + 6, y - 2], [CX + 4.6, y + 3], [CX, y + 7], [CX - 4.6, y + 3], [CX - 6, y - 2], [CX - 3, y - 5]]); L.shade(2, { hl: 1 }); L.px(CX, y, 4, F.ramp('#e8b84a')); L.commit(); return; } if (id === 'clutch') { const L = F.layer(c.bag.color, 'bag'), y = Y(1.5); L.rect(CX - 6, y - 3, 12, 7); L.shade(2); L.line([[CX - 6, y - 3], [CX, y + 1], [CX + 6, y - 3]], 1, null, false); L.commit(); return; } const L = F.layer(c.bag.color, 'bag'), y = Y(1.6); L.rect(CX - 6, y - 4, 11, 9); L.shade(2); L.line([[CX - 6, y], [CX - .5, y + 2], [CX + 5, y]], 2, null, false); L.px(CX, y + 2, 4, F.ramp('#e8b84a')); L.commit(); };
    X.sideWings(F, c, CX, sh); K.drawArm(F, G, c, far, sp); leg(far, false); for (let i = 0; i < F.lv.length; i++) if (F.lv[i] > 1) F.lv[i] = F.lv[i] > 3 ? 3 : F.lv[i] - 1;
    const bag = c.bag; if (bag.id === 'backpack') { const L = F.layer(bag.color, 'bag'), k = -6; L.poly([[CX + k, sh + 1], [CX + k - 8, sh + 1], [CX + k - 12, sh + 8], [CX + k - 12.5, Y(1.5)], [CX + k - 9, Y(1.75)], [CX + k + 2, Y(1.75)]]); L.shade(3); L.line([[CX + k - 12, Y(.8)], [CX + k, Y(.8)]], 1); L.commit(); }
    leg(near, true);
    { const L = F.layer(c.skin, 'body'); body(L, sh - 3, trousers ? Y(sp.dress && !sp.dress.over ? .9 : 1.8) : crotch + 2); L.limb([[CX + 1.6, S.head.top + b + H * .82], [CX - 1, sh + 1]], [NK + .6, NK + 1.2], 0, 2); L.shade(4, { hl: 2, ky: 0 }); bustShade(L, 0); if (fig.flat) { L.line([[CX + 7.4 * B[0], Y(.46)], [CX + 3, Y(.5)]], 2); for (const v of [.74, .94, 1.14]) L.line([[CX + 6 * B[1], Y(v)], [CX + 3.6, Y(v)]], 2); } L.commit(bot.brief ? { cast: 0 } : undefined); }
    const brief = () => { const b = bot.brief, L = F.layer(bi.color, bs), y0 = Y(b.top), yl = Y(b.leg), r2 = F.ramp(bi.color2 || '#f7f1ea'), top = x => y0 + (b.dip || 0) * .8 * clamp((x - CX + 1) / 7, 0, 1);
      L.fill(0, y0, F.W, crotch + 4, (x, y) => { const [f, k] = edge(y), d = x - CX; if (d > f + .4 || d < -k - .4 || y < top(x)) return false; return y < (d > -1 ? lerp(yl, hip + 1.5, clamp((d + 1) / f, 0, 1) ** 1.6) : lerp(yl, crotch + 1.5, clamp((-d - 1) / (k - 1.5), 0, 1) ** 1.2)); });
      K.pattern(L, bi, G, CX, Math.round(hip)); L.shade(3, { hl: 1 }); if (b.band || b.lace) L.each((x, y, i) => { const d = y + .5 - top(x + .5); if (d < (b.lace ? 1.4 : 2.5)) { L.r[i] = r2; L.lv[i] = b.lace && x & 1 ? 2 : 3; } }); L.commit(); if (b.ties) { const m = F.ramp(bi.color), y = Math.round(Y(b.top + .12)); for (const [a, e] of [[0, 0], [1, 0], [-1, -1], [2, -1], [-1, 1], [2, 1], [-1, 2], [2, 3]]) F.put(CX - 1 + a, y + e, m, a > 0 ? 2 : 3, bs); } };
    const skirt = () => { const y0 = Y(bot.from || (sp.dress ? 1 : 1.12)), y1 = lerp(hip, S.ankle + 3, bot.skirt), lx = (l, y) => { const [h, k, a] = l.j; return y < k[1] ? lerp(h[0], k[0], clamp((y - h[1]) / (k[1] - h[1]), 0, 1)) : lerp(k[0], a[0], clamp((y - k[1]) / (a[1] - k[1]), 0, 1)); }, L = F.layer(bi.color, bs);
      const ed = y => { const t = clamp((y - y0) / (y1 - y0), 0, 1), [f, k] = edge(Math.min(y, hip + 3)), a = lx(legs[near], y) - CX, z = lx(legs[far], y) - CX, w = bot.flare * u * t ** (bot.flare > 4 ? .8 : 1.1), r = y > hip ? 5 * smooth(clamp((y - hip) / 12, 0, 1)) : 0; return [Math.max(f + .9 + w * .8, Math.max(a, z) + r), Math.max(k + .9 + w, -Math.min(a, z) + r)]; };
      L.fill(0, y0, F.W, y1 + 2, (x, y) => { const [f, k] = ed(y), d = x - CX; return y > y0 && d < f && d > -k && y < y1 + (bot.pleats ? Math.floor((d + 100) / 4) & 1 : bot.folds ? Math.sin(d * .5) * .9 : bot.tulle ? Math.floor(d + 100) & 1 : 0); }); if (bot.slit && near === 'r') { const ys = lerp(y0, y1, 1 - bot.slit); L.erase((x, y) => y > ys && Math.abs(x - CX - 2) < .6 + (y - ys) * .12); } K.pattern(L, bi, G, CX, Math.round(hip)); L.shade(5, { hl: 2, ky: 1 });
      if (bot.tiers) for (let i = 1; i <= bot.tiers; i++) { const r = Math.round(lerp(y0, y1, i / (bot.tiers + 1))); L.each((x, y, j) => { if (y === r) L.lv[j] = 1; else if (y === r + 1 || (y === r + 2 && x & 1)) L.lv[j] = 2; }); } if (bot.tulle) L.each((x, y, i) => { if ((x + y) % 4 === 0 && y > y0 + 4) L.lv[i] = 2; }); if (bot.sash && bi.color2) L.each((x, y, i) => { if (y < y0 + 3) L.r[i] = F.ramp(bi.color2); }); if (bot.flaps) { const y = Math.round(lerp(y0, y1, .42)); L.line([[CX - 5, y], [CX + 2, y]], 1); L.line([[CX - 5, y], [CX - 5, y + 7], [CX + 2, y + 7], [CX + 2, y]], 2, null, false); }
      const [f0, k0] = ed(y0 + 3), [f1, k1] = ed(y1); for (const q of bot.pleats || bot.tulle ? [.1, .3, .5, .7, .9] : bot.folds ? [.25, .55, .8] : []) L.line([[CX - k0 + (k0 + f0) * q, y0 + 4], [CX - k1 + (k1 + f1) * q, y1 + 1]], 2); if (!sp.dress) L.each((x, y, i) => { if (y < y0 + 2.4) L.lv[i] = Math.max(1, L.lv[i] - 1); }); L.commit({ cast: 3 }); };
    const cups = (spec, it, slot) => { const q = spec.cups, L = F.layer(it.color, slot), yb = bm + br * .86, r2 = F.ramp(it.color2 || '#f7f1ea'), ya = bm - br * (q.tri ? 1.05 : .72), hit = [];
      L.fill(0, sh - 4, F.W, yb + q.band + 1, (x, y) => { const [f, k] = edge(y), d = x - CX; if (d > f + .4 || d < -k - .3) return false; if (y > yb - .4 && y < yb + q.band) return true; if (y > ya && y < yb && d > f - (q.tri ? 9 * (y - ya) / (yb - ya) : 8.6) && d < f + .4) return true; const t = clamp((y - sh + 3) / (ya - sh + 3), 0, 1); return (y > sh - 3 && y <= ya + 1 && Math.abs(d - lerp(q.halter ? 2 : 1, f - 3.4, t)) < .8) || (!q.halter && y > sh - 2 && y < yb && Math.abs(d + lerp(1, k - 1.6, (y - sh + 2) / (yb - sh + 2))) < .7); });
      K.pattern(L, it, G, CX, sh); L.shade(2, { hl: 1 }); bustShade(L, 0); if (spec.lace) L.each((x, y, i) => { if (x > CX + 2 && y > ya && y < ya + 2) hit.push([i, x]); }); hit.forEach(([i, x]) => { L.r[i] = r2; L.lv[i] = x & 1 ? 2 : 3; }); L.commit({ castFrom: yb }); };
    const top = (spec, it, slot) => { if (spec.cups) return cups(spec, it, slot); const L = F.layer(it.color, slot), nk = spec.neck, y0 = spec.start ? Y(spec.one ? .14 : spec.start) : sh - 3, y1 = Y(spec.end), m = Y(.42); body(L, y0, y1, spec.loose, spec.loose > .9 && !spec.crop); if (spec.flare) { const a = Y(.62); L.fill(0, a, F.W, y1, (x, y) => { const q = clamp((y - a) / (y1 - a), 0, 1), [f, k] = edge(y), d = x - CX; return y > a && y < y1 && d < f + 1 + spec.flare * q && d > -k - 1 - spec.flare * q; }); }
      if (nk === 'racer') { L.erase((x, y) => x - CX > 2 && y < sh + 7 - (CX + 8 - x) * .6); L.erase((x, y) => x - CX < -3 && y < sh + 9 + (x - CX + 3) * .9); } if (nk === 'vneck') L.erase((x, y) => x - CX > 2.4 && y < sh + 9 - (CX + 8 - x) * 1.1); if (nk === 'square') L.erase((x, y) => x - CX > 2 && y < sh + 5);
      if (nk === 'strap') { const a = CX + 1.5; L.fill(a - 3, sh - 2, a + 4, y0, (x, y) => Math.abs(x - a - (y - sh) * .25) < .9); } if (nk === 'scoop') L.erase((x, y) => x - CX > 1 && y < sh + 8 - (CX + 8 - x) * .7); if (nk === 'halter') L.erase((x, y) => y < sh + 9 && x - CX < (sh + 9 - y) * .7 - 4);
      if (nk === 'plunge') { L.erase((x, y) => x - CX > 2 && y < Y(.56) - (CX + edge(y)[0] - x) * 2.2); L.erase((x, y) => x - CX < -2 && y < sh + 10 + (x - CX + 3)); } if (nk === 'stringer') { L.erase((x, y) => x - CX > 3 && y < Y(.46) - (CX + 8 - x) * 1.2); L.erase((x, y) => Math.abs(x - CX + 1) < 4.6 * Math.sqrt(clamp((Y(.9) - y) / (Y(.9) - sh), 0, 1)) && y > sh + 1); L.erase((x, y) => x - CX < -5 && y < sh + 6); } if (nk === 'open') L.erase((x, y) => x - CX > edge(y)[0] + spec.loose * .8 - 3.4);
      if (spec.cutout) L.erase((x, y) => { const q = (y - Y(.7)) / (Y(1.28) - Y(.7)); return q > 0 && q < 1 && x - CX < edge(y)[0] - 3.2 + 3 * (1 - Math.sin(q * Math.PI)) ** 2 - (q < .12 || q > .9 ? 4 : 0); }); if (spec.mesh) L.erase((x, y) => y > sh + 1 && y < y1 - 3 && (Math.floor(x) + Math.floor(y)) & 1);
      K.pattern(L, it, G, CX, sh, [CX + edge(m)[0] + spec.loose - 2, Math.round(lerp(sh, waist, it.id === 'hoodie' ? .62 : .34))]); if (spec.mesh) L.each((x, y, i) => { L.lv[i] = 3; }); else { L.shade(spec.loose > 2 ? 5 : 4, { hl: 2, ky: 1 }); bustShade(L, spec.loose); } if (spec.panel && it.color2) L.recolor(x => Math.abs(x - CX + 1) < 3.4, F.ramp(it.color2));
      if (spec.trim && it.color2) { const r2 = F.ramp(it.color2), hit = []; L.each((x, y, i) => { if (y > y1 - 3.4 && y < y1 - 1.4) hit.push(i); if (!spec.mesh && y < sh + 10 && x > CX - 2 && (!L.in(x, y - 1) || !L.in(x, y - 2) || !L.in(x + 1, y)) && nk !== 'scoop') hit.push(i); }); hit.forEach(i => { L.r[i] = r2; }); }
      if (spec.front && spec.front !== 'placket') L.each((x, y, i) => { if (!L.in(x + 2, y) && L.in(x + 1, y) && y > sh + 4) { L.lv[i] = 2; if (spec.front === 'zip') { L.r[i] = F.ramp('#d9d4e0'); L.lv[i] = 3; } else if ((y | 0) % 6 === 0) L.lv[i] = 5; } }); if (spec.wrap) L.line([[CX + 5, sh + 4], [CX + 1, Y(.6)], [CX - 6, Y(1)]], 1); if (nk === 'off') L.line([[CX - 9, y0 + 4], [CX + 9, y0 + 5]], 1); if (spec.ruffle) L.each((x, y, i) => { if (y > y1 - 2) L.lv[i] = x & 1 ? 1 : 3; else if (y > y1 - 3) L.lv[i] = 2; }); if (spec.yoke) L.line([[CX - 8, Y(.2)], [CX, Y(.28)], [CX + 8, Y(.2)]], 1, null, false); if (!spec.crop && spec.end > 1.4) { L.line([[CX + 7, Y(.72)], [CX + 1, Y(1.02)]], 2); L.line([[CX - 8, Y(1.1)], [CX - 2, Y(1.3)]], 2); } if (spec.cuff) L.each((x, y, i) => { if (y > y1 - 3.4) L.lv[i] = x & 1 ? 2 : 1; }); if (spec.one) { const r = Math.floor(y1) - 3; L.each((x, y, i) => { if (y > r && L.in(x, r)) L.lv[i] = L.lv[r * L.W + x]; }); } L.commit(spec.mesh || spec.one ? { cast: 0 } : undefined); if (spec.knot) { const N = F.layer(it.color, slot), X = CX + edge(y1)[0]; N.limb([[X - 1, y1 - 1], [X + 1, y1 + 5]], [1.8, 1.2], 0, 2); N.shade(1); N.commit(); }
      if (nk === 'mandarin' || nk === 'frill') { const fl = nk === 'frill', N = F.layer(it.color, slot); N.limb([[CX + (fl ? 1.2 : .6), sh - (fl ? 8 : 5)], [CX - .6, sh]], [NK + 1.2, NK + 1.8], 0, 2); N.shade(2); N.commit(); } if (nk === 'peter') { const N = F.layer(it.color2 || '#f7f1ea', slot); N.poly([[CX - 5, sh - 4], [CX + 3, sh - 4.6], [CX + 7, sh + 1], [CX + 4, sh + 4], [CX - 2, sh + 2], [CX - 6, sh + 1]]); N.shade(1); N.commit(); } if (spec.bow) { const N = F.layer(it.color, slot); N.poly([[CX + 5, sh + 1], [CX + 10, sh - 1.6], [CX + 10, sh + 4]], false); N.limb([[CX + 6, sh + 2], [CX + 8, sh + 8]], [1, 1.2], 0, 2); N.shade(1); N.commit(); }
      if (nk === 'turtle') { const N = F.layer(it.color, slot); N.limb([[CX + 1.4, S.head.top + b + H + 1], [CX - .6, sh]], [NK + 1.4, NK + 2], 0, 2); N.shade(3); N.commit(); } if (nk === 'hood') { const N = F.layer(it.color, slot); N.poly([[CX + 5, sh - 1], [CX - 1, sh - 5], [CX - 8, sh - 6], [CX - 12, sh + 1], [CX - 8, sh + 7], [CX - 1, sh + 4], [CX + 4, sh + 3]]); N.shade(3); N.commit(); const w = F.ramp('#f4efe8'); for (let k = 0; k < 5; k++) F.put(CX + 5, sh + 3 + k, w, 3, slot); } if (nk === 'collar' || nk === 'open') { const N = F.layer(spec.collar2 ? it.color2 || '#f7f1ea' : it.color, slot); N.poly([[CX - 5, sh - 4], [CX + 3, sh - 5], [CX + 6, sh + 2], [CX + 2, sh + 1], [CX - 5, sh]], false); N.shade(2); N.commit(); } };
    const low = bot.skirt ? skirt : bot.brief ? brief : null, shirt = (a, b, s) => { if (sp.peek) top(sp.peek[0], sp.peek[1], 'under'); top(a, b, s === 'top' ? sp.topSlot : s); }; { const bare = sp.bare; if (sp.dress && sp.dress.over) { if (!bare) shirt({ ...sp.top, end: Math.min(1.6, sp.top.end) }, sp.topItem, 'top'); if (bot.skirt) skirt(); const L = F.layer(bi.color, 'dress'), y2 = bot.skirt ? Y(1.1) : Y(1.9), y1 = Y(.42); L.fill(0, y1, F.W, y2, (x, y) => { const [f, k] = edge(y), d = x - CX; return y > y1 && y < y2 && d < f + 1.2 && d > (y > Y(.94) ? -k - 1 : f - 7 - (y - y1) * .35); }); L.limb([[CX + 5, y1 + 1], [CX + 1, sh - 1.5], [CX - 5, sh + 5], [CX - 5.4, Y(1)]], [1.2, 1.3, 1.3, 1.2], 0, 2); K.pattern(L, bi, G, CX, sh); L.shade(3, { hl: 1 }); L.px(CX + 4.4, y1 + 1, 4, F.ramp('#e8b84a')); L.commit({ cast: 0 }); } }
    if (sp.dress && sp.dress.over); else if (sp.dress) { if (low) low(); top(sp.dress.top, c.dress, 'dress'); if (bot.sash) { const L = F.layer(c.dress.color2 || c.dress.color, 'dress'); body(L, Y(.98), Y(1.16), 1.2); L.shade(2); L.commit(); } } else { const it = sp.topItem, top = (...a) => { if (!sp.bare) shirt(...a); }; if (low) { if (sp.top.tuck || (bot.skirt && sp.top.loose < 1.2)) { top(sp.top, it, 'top'); low(); } else { low(); top(sp.top, it, 'top'); } } else { top(sp.top, it, 'top'); if (sp.top.tuck) { const L = F.layer(bi.color, bs); body(L, Y(1.2), Y(1.9), .9); K.pattern(L, bi, G, legs[near].j[0][0], hip); L.shade(3, { hl: 1 }); L.each((x, y, i) => { if (bot.band && y < Y(1.2) + 2.6) { L.r[i] = F.ramp(bi.color2 || '#f7f1ea'); L.lv[i] = 3; } else if (y < Y(1.2) + 2) L.lv[i] = Math.max(1, L.lv[i] - 1); }); L.commit({ cast: 0 }); } } }
    const n = c.neck, nm = F.ramp(n.color), np = (x, y, l) => F.put(CX + x, y, nm, l, 'neck'), neck = () => {
      if (n.id === 'choker') for (let x = -3; x < 5; x++) { np(x, sh - 5, x > 2 ? 2 : 3); np(x, sh - 4, 2); } if (['chain', 'pearls', 'pendant'].includes(n.id)) { const d = n.id === 'pearls' ? 4 : 9; for (let i = 0; i <= 10; i++) { const t = i / 10; np(Math.round(-3 + 9 * t), Math.round(sh - 3 + d * t * t), i & 1 ? 4 : 2); } if (n.id === 'pendant') { np(6, sh + 7, 4); np(7, sh + 7, 3); np(6, sh + 8, 2); } }
      if (n.id === 'scarf') { const L = F.layer(n.color, 'neck'), w = 2 * g * Math.sin(p * Math.PI * 4); L.poly([[CX - 5, sh - 2], [CX - 8, sh + 1], [CX - 17 - g * 3, sh + 8 + w], [CX - 15 - g * 2, sh + 13 + w], [CX - 4, sh + 5]], false); L.limb([[CX - 4, sh - 2.5], [CX + 4, sh - 1]], [3.2, 3.4], 0, 2); K.pattern(L, n, G, CX, sh); L.shade(2); L.commit(); } if (n.id === 'tie') { const L = F.layer(n.color, 'neck'); L.fill(CX, sh - 2, CX + 14, Y(1.1), (x, y) => { const f = CX + edge(y)[0]; return x > f - 2 && x < f + 1.6 && y > sh - 2 && y < Y(1.1); }); L.shade(1); L.commit(); } };
    if (n.id === 'spiked') for (let x = -3; x < 5; x++) { np(x, sh - 5, x > 2 ? 2 : 3); np(x, sh - 4, 2); if (x & 1) F.put(CX + x, sh - 6, F.ramp('#e9e6f2'), 4, 'neck'); } if (n.id === 'silk') { const L = F.layer(n.color, 'neck'); L.limb([[CX - 3.4, sh - 4], [CX + 4, sh - 3]], [1.8, 1.9], 0, 2); L.limb([[CX + 4, sh - 2], [CX + 7, sh + 4]], [1.3, 1.6], 0, 2); if (n.color2) L.recolor((a, b) => (Math.floor(a) + Math.floor(b)) % 4 === 0, F.ramp(n.color2)); L.shade(1); L.commit(); } if (n.id === 'cross' || n.id === 'dogtags') { for (let i = 0; i <= 10; i++) { const t = i / 10; np(Math.round(-3 + 9 * t), Math.round(sh - 3 + 10 * t * t), i & 1 ? 4 : 2); } for (const [x, y] of n.id === 'cross' ? [[7, 8], [7, 9], [6, 9], [8, 9], [7, 10], [7, 11]] : [[7, 8], [8, 8], [7, 9], [8, 9], [7, 10], [8, 10], [8, 11]]) np(x, sh + y, 4); }
    if (sp.belt) X.sideBelt(F, c, CX, Y, edge, Math.max(1, !sp.dress && !bot.skirt && !sp.top.tuck && sp.top.end > 1.2 ? sp.top.loose : 0), u); if (n.id !== 'scarf') neck();
    if (sp.outer) { const q = sp.outer, it = c.outer, id = q.kind || it.id, lap = id === 'blazer' || id === 'peacoat', r2 = F.ramp(it.color2 || '#f7f1ea'), L = F.layer(it.color, 'outer'), y1 = Y(q.end), gap = y => q.closed ? 0 : id === 'peacoat' ? (y > Y(.8) ? 0 : 2.6) : id === 'blazer' ? (y > Y(1.1) && y < Y(1.5) ? 1 : 2.6) : 3; body(L, sh - 3.5, y1, q.loose, 1);
      if (q.long) { const y2 = lerp(hip, S.ankle, q.long), s = Math.sin(p * Math.PI * 2) * 2 * g; L.fill(0, y1 - 2, F.W, y2, (x, y) => { const t = clamp((y - y1) / (y2 - y1), 0, 1), d = x - CX; return y > y1 - 2 && y < y2 && d < 7.5 + t * (2 + s) && d > -10.5 - t * (5 * g + 2 - s); }); } L.erase((x, y) => { const [f] = edge(y); return x - CX > Math.max(f, y > lerp(sh, waist, .42) ? 7.2 * B[0] : 0) + q.loose * u * .8 - gap(y) - (q.long && y > hip ? 2 : 0); });
      K.pattern(L, it, G, CX, sh); if (id === 'wind') { L.recolor((x, y) => y > Y(.42), F.ramp('#f7f1ea')); L.recolor((x, y) => y > Y(.86), r2); } if (id === 'track') L.recolor((x, y) => y > Y(.3) && y < Y(.3) + 5 && !(y > Y(.3) + 2 && y < Y(.3) + 3), r2); L.shade(id === 'puffer' ? 3 : 4, { hl: 2, ky: 1 }); if (id === 'kimono' || id === 'knit') L.each((x, y, i) => { if (!L.in(x + 2, y)) { if (id === 'kimono') L.r[i] = r2; else L.lv[i] = 2; } }); if (q.closed) L.each((x, y, i) => { if (!L.in(x + 1, y)) { L.r[i] = F.ramp('#d9d4e0'); L.lv[i] = 3; } }); if ((q.closed || (id === 'knit' && !q.long) || id === 'biker')) L.each((x, y, i) => { if (y > y1 - 3) L.lv[i] = x & 1 ? 1 : 2; }); if (q.sash || id === 'parka') L.each((x, y, i) => { if (y > Y(.98) && y < Y(.98) + (q.sash ? 3 : 1)) L.lv[i] = 1; }); if (q.pockets) { const y = Y(.4); L.line([[CX + 1, y], [CX + 6, y]], 1); } if (id === 'peacoat') for (const v of [1.2, 1.7]) L.px(CX + 4, Y(v), 4, F.ramp('#ffc94d')); if (id === 'bomber' || id === 'puffer') { L.each((x, y, i) => { if (y > y1 - 3.6) L.lv[i] = x & 1 ? 1 : 2; }); if (it.color2) L.recolor((x, y) => y > y1 - 3.6, F.ramp(it.color2)); } if (id === 'puffer') for (let v = .3; v < q.end - .25; v += .32) { const r = Math.round(Y(v)); L.each((x, y, i) => { if (y === r) L.lv[i] = 2; }); }
      if (id === 'denim') L.each((x, y, i) => { if (y > y1 - 2.8) L.lv[i] = Math.max(1, L.lv[i] - 1); }); if (id === 'fur') { const ad = []; L.each((x, y) => { if (!L.in(x - 1, y) && y % 3) ad.push([x - 1, y, 3]); if (!L.in(x + 1, y) && y % 3 !== 1) ad.push([x + 1, y, 2]); if ((x * 2 + y * 3) % 11 === 0) ad.push([x, y, 2]); }); ad.forEach(a => L.set(...a)); } if (lap || id === 'coat' || id === 'vest' || id === 'parka') L.line([[CX + 1, Y(1.55)], [CX - 6, Y(1.6)]], 1); L.commit();
      const N = F.layer((id === 'bomber' || id === 'track' || id === 'parka' || q.fleece) && it.color2 ? it.color2 : it.color, 'outer'); if (lap || id === 'coat' || id === 'biker') N.poly([[CX - 6, sh - 4], [CX + 1, sh - 5], [CX + 7, sh + 5], [CX + 8, Y(.6)], [CX + 3, sh + 6], [CX - 5, sh]], false); else if (!['vest', 'knit', 'kimono'].includes(id)) { const r = id === 'bomber' ? 1.4 : id === 'parka' ? 3.6 : !q.fleece && ['denim', 'shirt', 'track', 'wind'].includes(id) ? 1.8 : 2.8; N.limb([[CX - 5, sh - 3.5], [CX + 1, sh - 1.5], [CX + 4.5, sh + 2]], [r, r * 1.1, r * .9], 0, 2); } N.shade(2); N.commit(); }
    { const a = c.apron, id = a.id; if (id === 'bib' || id === 'waist') { const L = F.layer(a.color, 'apron'), y0 = Y(id === 'bib' ? .3 : 1.05), y1 = hip + (S.ankle - S.hip) * .42, l = legs[near], m = legs[far], lead = y => { const q = j => y < j[1][1] ? lerp(j[0][0], j[1][0], clamp((y - j[0][1]) / (j[1][1] - j[0][1]), 0, 1)) : j[1][0]; return Math.max(q(l.j), q(m.j)) - CX + 6; }; L.fill(0, y0, F.W, y1, (x, y) => { const d = x - CX, f = Math.max(edge(y)[0] + 1.6, y > hip ? lead(y) : 0); return y > y0 && y < y1 && d < f && d > (y > Y(1.05) ? -3.5 : f - 6); }); L.shade(3, { hl: 1 }); L.commit(); for (let x = -9; x < 8; x++) if (F.has(CX + x, Math.round(Y(1.08)))) F.put(CX + x, Y(1.08), F.ramp(a.color), 2, 'apron'); } }
    X.sidePin(F, c, CX + 3, Y(.26), near); if (n.id === 'scarf') neck();
    if (bag.id === 'backpack') { const L = F.layer(bag.color, 'bag'); L.limb([[CX - 4, sh - 1], [CX + 4.4, sh + 5], [CX + 3, Y(.75)], [CX - 6, Y(1)]], [1.5, 1.5, 1.4, 1.2], 0, 2); L.shade(1); L.commit({ cast: 1 }); } if (['crossbody', 'heart', 'clutch'].includes(bag.id)) { const L = F.layer(bag.color, 'bag'), nr = near === 'r'; L.limb(nr ? [[CX - 1, sh - 2], [CX + 5, Y(.6)], [CX, Y(1.5)]] : [[CX, sh - 2], [CX - 3, Y(.5)], [CX - 8, Y(1.3)]], [.9, .9, .9], 0, 2); L.each((x, y, i) => { L.lv[i] = 2; }); L.commit(); if (nr) bagAt(); }
    const N = tools(CX + 1, S.head.top + b), d = hairOf(c, near); N.sw = g * (1.6 + Math.sin(p * Math.PI * 4) * 1.4); hairBack(F, d, N, N.sw); K.drawArm(F, G, c, near, sp);
    if (['tote', 'shoulder', 'baguette'].includes(bag.id) && near === 'r') { const id = bag.id, [w, h, v] = { tote: [7, 8.4, 1.4], shoulder: [6, 5, 1.2], baguette: [7, 3.2, .7] }[id], y = Y(v) + h, Q = F.layer(bag.color, 'bag'); for (const s of [-1, 1]) Q.limb([[CX - 1 + s * 1.4, sh], [CX - 1 + s * w * .6, y - h]], [.8, .8], 0, 2); Q.each((x, q, i) => { Q.lv[i] = 2; }); Q.commit(); const L = F.layer(bag.color, 'bag'); L.rect(CX - 1 - w, y - h, w * 2, h * 2); L.shade(2); if (id !== 'tote') L.line([[CX - 1 - w, y - 1], [CX - 1 + w, y - 1]], 2); L.px(CX - 1, y, 4, F.ramp('#e8b84a')); L.commit(); }
    if (bag.id === 'purse') { const wr = G.arm.l[2], m = F.ramp(bag.color); if (near === 'l') { for (let a = 0; a <= 14; a++) { const t = a / 14 * Math.PI; F.put(wr[0] + Math.cos(t) * 4, wr[1] + 10 - Math.sin(t) * 7, m, 2, 'bag'); } const L = F.layer(bag.color, 'bag'); L.rect(wr[0] - 6, wr[1] + 9, 12, 9); L.shade(2); L.line([[wr[0] - 6, wr[1] + 12], [wr[0] + 6, wr[1] + 12]], 2); L.px(wr[0], wr[1] + 13, 4, F.ramp('#e8b84a')); L.commit(); } }
    head(F, d, N, { expression: o.expression || 'calm', blink: o.blink }); X.sidePiercing(F, c, N.ox, N.oy); hairFront(F, d, N); extras(F, d, N);
    F.tidy(['top', 'outer', 'dress', 'under']); if (dir < 0) mirror(F); return F.toRGBA();
  }
})(typeof globalThis !== 'undefined' ? globalThis : window);

// The three showcase characters. A character is plain data: save it, edit it, or generate it.
(function (root) {
  root.CTRig.characters = {
    remi: { name: 'Remi', role: 'Streetwear streamer', style: 'studio', pose: 'model', expression: 'smile', body: 'feminine', build: 'slim', skin: '#e9a981', nails: '#e0457b',
      face: { shape: 'heart', eyes: 'cat', iris: '#4f9a6b', brows: 'arched', nose: 'button', lips: 'full', lipColor: '#c9505f', marks: 'mole' }, hair: { id: 'wolf', color: '#6b3550', color2: '#ff7aa8', fx: 'streaks' },
      ears: { id: 'hoops', color: '#f0bd4f' }, neck: { id: 'choker', color: '#2d2438' }, top: { id: 'crop_tee', color: '#f7f1ea', color2: '#e0457b', pattern: 'heart' }, outer: { id: 'bomber', color: '#3f7d78', color2: '#f2c265' },
      bottom: { id: 'pleated', color: '#3b3550', color2: '#8a7bb5', pattern: 'plaid' }, socks: { id: 'knee', color: '#f7f1ea', color2: '#e0457b' }, shoes: { id: 'platforms', color: '#3a3145' }, wrist: { id: 'watch', color: '#e0457b' } },
    pip: { name: 'Pip', role: 'Cozy gamer', style: 'chibi', pose: 'peace', expression: 'hyped', build: 'slim', skin: '#f6c9a0',
      face: { shape: 'round', eyes: 'round', iris: '#4a86d8', brows: 'thick', nose: 'button', lips: 'natural', marks: 'bandage' }, hair: { id: 'swoop', color: '#3fb5b0', color2: '#f7e27a', fx: 'none' }, hat: { id: 'headphones', color: '#f7f1ea', color2: '#ff6f61' },
      top: { id: 'hoodie', color: '#ffb84d', color2: '#7a3b2e', pattern: 'bolt' }, bottom: { id: 'cargo', color: '#5b6b9e' }, shoes: { id: 'hightops', color: '#e8483f', color2: '#ffffff' } },
    soleil: { name: 'Soleil', role: 'Nightlife mogul', style: 'neon', pose: 'sass', expression: 'smug', body: 'feminine', build: 'curvy', skin: '#8a4b35', nails: '#ffd34d',
      face: { shape: 'oval', eyes: 'almond', iris: '#3a1f1a', brows: 'arched', nose: 'straight', lips: 'full', lipColor: '#e23d6d' }, hair: { id: 'afro', color: '#3b2147' }, glasses: { id: 'round', color: '#ffc94d' },
      ears: { id: 'drops', color: '#ffd34d' }, neck: { id: 'pendant', color: '#ffd34d' }, top: { id: 'corset', color: '#35206b' }, outer: { id: 'blazer', color: '#f2487a' }, bottom: { id: 'wide', color: '#e93f72' }, shoes: { id: 'heels', color: '#ffc94d' } }
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);

// CT modular rig - studio pets in the Neon Editorial style, at the same pixel scale as the characters.
// A pet is data: { species, coat, accessories: [up to 2] }. Each species exposes four anchors
// (head, eyes, neck, back), so every accessory fits every pet.
(function (root) {
  const CT = root.CTRig, { lerp, clamp } = CT.util;
  const STYLE = Object.assign({}, CT.styles.neon, { name: 'Neon Editorial pets', canvas: [88, 92], cx: 44, ground: 86, shadeK: 1.4, castX: 1, cast: 2 });
  const MAX = 2, g = s => s.trim().split(/\s+/), INK = '#2a1538';
  const coat = (main, second, belly, mark, iris, nose) => ({ main, second, belly, mark, iris, nose });

  // Coordinates: ground line y = 86, centre x = 44.
  const EYE = {
    cat: g('.KKK. KHPPK KIPPK .III.'), fox: g('.KKKK KIHPI KIPPI .III.'), big: g('.KKK. KHHPK KHPPK KPPIK .KKK.'), dot: g('.KK. KHKK KKKK .KK.'), bead: g('KKK HKK KKK'), lazy: g('KKKK .HKK'), star: g('..KKK.. .KHHPK. KHHHPPK KHHPPIK KPPPIIK KPIIHIK .KIIIK. ..KKK..'), owl: g('.KKKK. KIIIIK IIPPHI IIPPPI KIIIIK .KKKK.'), drake: g('.IIIII. IIPPPII IPHHPPI IPHHPPI IPPPPPI .IPPPI.'), meowl: g('..KKK.. .KIIIK. KIPPPIK KPHHPPK KPHHPPK KIPPPIK .KKKKK.')
  };
  const SHUT = { calm: g('K...K .KKK.'), happy: g('.KKK. K...K') };

  function ctx(F, pet, c, o) {
    const walk = o.anim === 'walk', ph = walk ? (((o.t || 0) / WALK) % 1 + 1) % 1 : 0, t = walk ? ph * Math.PI * 2 / 2.1 : o.t || 0, A = { t, walk, ph, st: q => walk ? Math.sin((ph + q) * 2 * Math.PI) : 0, lf: q => walk ? Math.max(0, -Math.cos((ph + q) * 2 * Math.PI)) : 0, br: Math.sin(t * 2.1) > .3 ? 1 : 0, wag: Math.round(Math.sin(t * 4.2) * 1.4), ear: t % 5.3 > 5.1 ? 1 : 0, shut: o.blink || o.mood === 'happy' || o.mood === 'asleep', happy: o.mood === 'happy' };
    if (walk) { A.br = Math.sin(ph * 4 * Math.PI) > .1 ? 1 : 0; A.wag = Math.round(Math.sin(ph * 2 * Math.PI) * 1.6); A.ear = 0; }
    const X = { F, c, A, part(hex, build, k = 2, after, opt = {}) { const L = F.layer(hex, opt.slot || 'pet'); build(L); if (k) L.shade(k, { ky: opt.ky }); if (after) after(L); if (hex === c.main && !opt.slot && c.pattern && c.pattern !== 'solid') pattern(X, L); L.commit({ cast: opt.cast }); return L; },
      // one walking leg seen from the side; q is its place in the stride (0..1)
      leg(hex, x, w, top, q, op = {}) { const dx = Math.round(A.st(q) * (op.reach || 3.4)), up = Math.round(A.lf(q) * 3), y = 86 - up, f = op.foot === undefined ? 1 : op.foot;
        X.part(hex, L => { L.poly([[x, top], [x + w, top], [x + w + dx, y], [x + dx, y]], false); L.rect(x + dx - f, y - 2.6, w + f, 2.6); }, 1, L => { if (op.toe) X.tint(L, op.toe, (p, r) => r > y - (op.toeH || 3)); if (op.far) L.each((p, r, i) => { if (L.lv[i] > 2) L.lv[i] = 2; }); }, { cast: op.far ? 0 : undefined }); },
      tint(L, hex, test) { L.recolor(test, F.ramp(hex)); }, oval: (x, y, rx, ry = rx) => (a, b) => ((a - x) / rx) ** 2 + ((b - y) / ry) ** 2 < 1,
      put(x, y, hex, l = 3, slot = 'pet') { F.put(x, y, F.ramp(hex), l, slot); },
      eye(type, x, y, mirror, iris, lid) { let gr = EYE[type]; const r = F.ramp(iris || c.iris || '#ffc94d'), k = F.ramp(lid || INK), w = F.ramp('#ffffff'), n = gr[0].length; let yy = y; { const x0 = Math.round(mirror ? 88 - x - n : x), y0 = Math.round(y); (A.eyeBox = A.eyeBox || []).push({ x0, x1: x0 + n, y0, y1: y0 + gr.length, px: gr.flatMap((q, j) => [...q].flatMap((k, i) => k === '.' ? [] : [[mirror ? x0 + n - 1 - i : x0 + i, y0 + j]])) }); } if (A.shut) { yy = y + (gr.length >> 1) - (A.happy ? 1 : 0); const s = A.happy ? SHUT.happy : SHUT.calm; gr = n >= 5 ? s : n === 4 ? (A.happy ? g('.KK. K..K') : g('K..K .KK.')) : (A.happy ? g('.K. K.K') : g('KKK')); }
        F.grid(gr, x, yy, { K: [k, 3], P: [F.ramp(INK), 3], H: [w, 3], I: [r, 3] }, 'pet', mirror ? 44 : undefined); },
      eyes(type, dx, y, iris) { X.eye(type, 44 + dx, y, false, iris); X.eye(type, 44 + dx, y, true, iris); },
      muzzle(y, nose = '#e8748c', wide) { const n = F.ramp(nose), k = F.ramp(INK); F.grid(wide ? g('.NNNN. ..NN.. M.MM.M .M..M.') : g('..NN.. M.MM.M .M..M.'), 41, y, { N: [n, 3], M: [k, 3] }, 'pet'); },
      sym(fn) { fn(-1); fn(1); } };
    return X;
  }
  // Skin patterns. They key off each drawn part, so every pattern works on every pet, view and pose.
  const WALK = .8, PATTERNS = { solid: 'Solid', stripes: 'Tabby stripes', spots: 'Spots', rosettes: 'Rosettes', freckles: 'Freckles', patches: 'Calico patches', points: 'Points', socks: 'Socks', tuxedo: 'Tuxedo', saddle: 'Saddle', mask: 'Mask' };
  function pattern(X, L) {
    const { c, A, F } = X, [x0, y0, x1, y1] = L.b, w = x1 - x0 + 1, h = y1 - y0 + 1, cx = (x0 + x1 + 1) / 2, cnt = (() => { let q = 0; L.each(() => q++); return q; })(), big = w > 15 && h > 11 && cnt > w * h * .55, head = A.head, side = A.side, p = c.pattern, n = A.n = (A.n || 0) + 1;
    const pc = F.ramp(c.pat || c.second), bc = F.ramp(c.belly), tc = F.ramp(c.pat2 || '#4a3560'), set = (rp, test, over) => L.each((x, y, i) => { if ((over || !L.r[i]) && test(x - x0, y - y0, x, y)) L.r[i] = rp; });
    const cell = (u, v, s) => { const a = Math.floor(u / s), b = Math.floor(v / s), q = Math.abs(Math.sin(a * 12.9 + b * 78.2 + (head ? 3 : 1)) * 43758.5) % 1, r = (q * 7) % 1; return [u - (a + .35 + q * .3) * s, v - (b + .35 + r * .3) * s, q]; };
    if (p === 'stripes') {
      if (!big) { if (h > 8 || w > 10) set(pc, h > 8 ? (u, v) => !head && v % 5 < 2 && v > 1 : u => !head && u % 5 < 2); }
      else if (head) set(pc, side ? (u, v) => (v < h * .24 && u > w * .3 && (u - Math.floor(w * .3)) % 4 < 1.5) || (u > w * .74 && Math.abs(v - h * .55) % 5 < 1.5 && u > w * .78) : (u, v, x) => (v < h * .2 && [0, 4].includes(Math.abs(Math.round(x + .5 - cx)))) || (Math.abs(x + .5 - cx) > w * .36 && v > h * .45 && v < h * .8 && v % 4 < 1.5));
      else set(pc, side ? (u, v) => (u + Math.floor(v / 4)) % 7 < 2 && v < h * (.45 + .15 * (Math.floor(u / 7) % 2)) : (u, v, x) => v % 5 < 2 && Math.abs(x + .5 - cx) > w * .27 && v > h * .12 && v < h * .85);
    }
    if (p === 'spots') set(pc, (u, v) => { const [a, b, q] = cell(u, v, big ? 7 : 5); return q > .12 && Math.hypot(a, b) < (big ? 1.5 + q : 1.3); });
    if (p === 'rosettes') { set(pc, (u, v) => { const [a, b, q] = cell(u, v, big ? 7.5 : 5), d = Math.hypot(a, b); return big ? d < 2.9 && d > 1.2 && (a + b * q > -1.8) : d < 1.2; }); }
    if (p === 'freckles') set(pc, (u, v) => { const [a, b, q] = cell(u, v, 4.5); return q > .25 && Math.hypot(a, b) < .75; });
    if (p === 'patches') { if (!big) { if (head) set(n % 2 ? tc : pc, () => 1); else if (h > 12 && w > 6) set(tc, (u, v) => v < h * .45); } else { set(pc, (u, v) => ((u - w * .82) / (w * .3)) ** 2 + ((v - h * (head ? .16 : .42)) / (h * .42)) ** 2 < 1); set(tc, (u, v) => ((u - w * (head ? .12 : .3)) / (w * .22)) ** 2 + ((v - h * (head ? .14 : .12)) / (h * .36)) ** 2 < 1); } }
    if (p === 'points') { const E = A.eyes, px = side ? E.one - 3 : E.cx || 44, py = E.y + A.br + 7; if (!big) set(pc, () => 1); else if (head) set(pc, (u, v, x, y) => ((x + .5 - px) / 7.5) ** 2 + ((y + .5 - py) / 5.5) ** 2 < 1, true); else set(pc, (u, v, x, y) => y > 81); }
    if ((p === 'socks' || p === 'tuxedo') && !head) set(bc, (u, v, x, y) => y > (big ? 81 : y1 - 5) && y1 > 78);
    if (p === 'tuxedo') { if (big && head) set(bc, side ? (u, v) => u < w * .22 + v * .12 && v > h * .3 : (u, v, x) => Math.abs(x + .5 - cx) < 1 + v * .24); if (big && !head) set(bc, side ? (u, v) => u < w * .2 : (u, v, x) => Math.abs(x + .5 - cx) < w * .2 && v < h * .5); if (!big && !head && y1 < 80) set(bc, (u, v) => v < 4); }
    if (p === 'saddle') { if (big) set(pc, head ? (u, v, x) => v < h * .34 + (side ? 0 : Math.abs(x + .5 - cx) * .18) : side ? (u, v) => v < h * .42 && u > w * .16 : (u, v, x) => Math.abs(x + .5 - cx) > w * .3 && v < h * .8); else if (head || y1 < 80) set(pc, () => 1); }
    if (p === 'mask' && head && big) { const E = A.eyes, ey = E.y + A.br + 2, ex = side ? [E.one + 2] : [(E.cx || 44) - E.dx - E.s, (E.cx || 44) + E.dx + E.s]; set(pc, (u, v, x, y) => ex.some(q => ((x + .5 - q) / (side ? 8 : 6)) ** 2 + ((y + .5 - ey) / 4.2) ** 2 < 1)); }
  }
  const hexOf = v => '#' + v.map(x => Math.round(x).toString(16).padStart(2, '0')).join(''), mix = (a, b, k) => { a = rgb(a); b = rgb(b); return hexOf(a.map((v, i) => lerp(v, b[i], k))); };
  const at = (s, pts) => pts.map(p => [44 + s * p[0], p[1]]);
  function ears(X, pts, main, inner, tip) { X.sym(s => X.part(main, L => L.poly(at(s, [pts[0], [pts[1][0] - 1.8, pts[1][1] + 1], [pts[1][0] + .2, pts[1][1] + .6], pts[2]]), false), 1, L => { const [a, b, d] = pts, m = [(a[0] + b[0] * 1.2 + d[0]) / 3.2, (a[1] + b[1] + d[1]) / 3 + 1.6]; if (inner) X.tint(L, inner, (x, y) => Math.abs(x - 44 - s * m[0]) < 2.3 - Math.abs(y - m[1]) * .28 && Math.abs(y - m[1]) < 4.5); if (tip) X.tint(L, tip, (x, y) => y < b[1] + 5); })); }
  // seated front-facing body shared by several species
  // the same pets on their feet, walking toward the camera
  function stand(X, o) {
    const { top, sh, hip, belly, main, sock, bw = 5, bh = 9 } = o, { A } = X, w = o.w || 6, foot = (s, dx, t, q) => X.part(o.legs || main, L => { const u = Math.round(A.lf(q) * 4), x = 44 + s * dx; L.rect(x - w / 2, t, w, 86 - t - u); L.rect(x - w / 2 - 1, 83 - u, w + 2, 3); }, 1, L => { if (sock) X.tint(L, sock, (x, y) => y > 82 - A.lf(q) * 4); });
    X.sym(s => foot(s, hip - 5, 70, s > 0 ? 0 : .5));
    X.part(main, L => L.poly([[44 - sh, top], [44 - hip + 2, top + 9], [44 - hip + 2, 75], [44 - 6, 80], [44 + 6, 80], [44 + hip - 2, 75], [44 + hip - 2, top + 9], [44 + sh, top]]), 4, L => { if (belly) X.tint(L, belly, X.oval(43.5, top + bh * .8, bw, bh)); if (o.after) o.after(L); });
    X.sym(s => foot(s, 4.6, 71, s > 0 ? .5 : 0));
  }
  function sit(X, o) {
    if (X.A.walk) return stand(X, o);
    const { top, sh, hip, belly, main, sock, bw = 5, bh = 9 } = o;
    X.part(main, L => L.poly([[44 - sh, top], [44 - sh - 1, top + (86 - top) * .4], [44 - hip, 76], [44 - hip + 1, 85.9], [44 + hip - 1, 85.9], [44 + hip, 76], [44 + sh + 1, top + (86 - top) * .4], [44 + sh, top]]), 4, L => {
      if (belly) X.tint(L, belly, X.oval(43.5, top + bh * .8, bw, bh)); X.sym(s => { L.line(at(s, [[hip - 5, 73], [hip - 7, 79], [hip - 5, 85]]), 2); }); L.line([[43.5, 77], [43.5, 85]], 1);
      if (sock) X.tint(L, sock, (x, y) => y > 81.5 && Math.abs(x - 44) < 7); X.sym(s => L.line(at(s, [[4.5, 74], [5, 85]]), 2)); if (o.after) o.after(L);
    });
  }
  const front = (hy, hw, eyeY, dx, s, o = {}) => Object.assign({ head: { x: 44, y: hy, w: Math.min(8, hw * .62) }, band: { x: 44, y: hy, hw, cy: eyeY + 2 }, eyes: { y: eyeY, dx, s }, neck: { p: [[44 - 8, eyeY + 12], [44, eyeY + 16], [44 + 8, eyeY + 12]], d: [44, eyeY + 17] }, back: { x: 44, y: eyeY + 15, w: 12, b: 80 } }, o);

  const PETS = {
    cat: { name: 'Cat', rarity: 'common', coats: { tabby: coat('#f0893e', '#b8502c', '#ffe9cf', 'stripe', '#8fd14f'), tuxedo: coat('#3a2c58', '#3a2c58', '#fff4ea', 'sock', '#ffd34d'), calico: coat('#fff1e2', '#e8793a', '#fff1e2', 'calico', '#5fc4e8'), siamese: coat('#f3dcc0', '#6b4048', '#fff1e2', 'points', '#5fb8ff'), smoke: coat('#8f8bb5', '#625c90', '#d9d4ee', 'stripe', '#ffc94d') },
      anchors: front(38, 13, 45, 4, 3), draw(X) {
        const { c, A } = X, m = '', b = A.br, stripe = false;
        X.part(m === 'points' ? c.second : c.main, L => L.limb([[54, 82], [63, 81], [66 + A.wag, 71], [62 + A.wag * 2, 61]], [3.2, 3, 2.6, 2.3], 0, 2), 1, L => { if (stripe) X.tint(L, c.second, (x, y) => (Math.floor(y) % 6) < 2); if (m === 'sock') X.tint(L, c.belly, (x, y) => y < 65); if (m === 'calico') X.tint(L, '#4a3560', (x, y) => y < 70); });
        sit(X, { top: 56, sh: 8, hip: 14, belly: c.belly, main: c.main, sock: m === 'points' ? c.second : m === 'sock' || stripe ? c.belly : null, after: L => { if (stripe) for (const s of [-1, 1]) for (const y of [62, 67, 72]) L.line(at(s, [[13, y], [8.5, y + 1]]), 3, X.F.ramp(c.second)); if (m === 'calico') X.tint(L, c.second, X.oval(55, 72, 7, 9)); } });
        return () => { const ec = m === 'points' ? c.second : c.main; ears(X, [[3, 40 + b], [12, 29.5 + b + A.ear], [13.2, 46 + b]], ec, '#f58fa5');
          X.part(c.main, L => L.poly([[31, 48 + b], [33, 41 + b], [39, 37.5 + b], [49, 37.5 + b], [55, 41 + b], [57, 48 + b], [53, 55 + b], [44, 58 + b], [35, 55 + b]]), 3, L => {
            if (m === 'points') X.tint(L, c.second, X.oval(44, 51 + b, 8, 6)); else X.tint(L, c.belly, X.oval(44, 54 + b, 6.5, 4.2)); if (m === 'sock') X.tint(L, c.belly, (x, y) => Math.abs(x - 44) < (y - 41 - b) * .28); if (m === 'calico') { X.tint(L, c.second, X.oval(54, 41 + b, 8, 7)); X.tint(L, '#4a3560', X.oval(33, 40 + b, 6, 6)); }
            if (stripe) { for (const x of [40, 43.5, 47]) L.line([[x, 37 + b], [x, 41 + b - (x === 43.5 ? -1 : 0)]], 3, X.F.ramp(c.second)); X.sym(s => { L.line(at(s, [[13, 50 + b], [9.5, 50 + b]]), 3, X.F.ramp(c.second)); }); } });
          X.eyes('cat', 4, 46 + b); X.muzzle(51 + b); X.sym(s => { for (let i = 0; i < 4; i++) { X.put(44 + s * (13.5 + i), 51 + b, '#fff4ea', 2); if (i < 3) X.put(44 + s * (13.5 + i), 54 + b, '#fff4ea', 2); } }); };
      } },
    dog: { name: 'Shiba', rarity: 'common', coats: { red: coat('#ee8f3f', '#c8642f', '#fff0dc'), black: coat('#3f3058', '#e09a5a', '#fff0dc'), cream: coat('#fbe0bd', '#e6b98c', '#fffaf2') },
      anchors: front(38, 14, 46, 5, 3), draw(X) {
        const { c, A } = X, b = A.br;
        X.part(c.main, L => { L.circle(59 + A.wag, 64, 7, 6.5); L.circle(63 + A.wag, 61, 4); }, 2, L => { X.tint(L, c.belly, X.oval(58 + A.wag, 65, 3.6, 3.2)); });
        sit(X, { top: 56, sh: 10, hip: 15, belly: c.belly, bw: 7, bh: 11, main: c.main, sock: c.belly });
        return () => { ears(X, [[4.5, 41 + b], [12, 29 + b + A.ear], [14, 44 + b]], c.main, c.belly);
          X.part(c.main, L => L.poly([[30, 49 + b], [32, 41 + b], [38, 37.5 + b], [50, 37.5 + b], [56, 41 + b], [58, 49 + b], [53, 56.5 + b], [44, 59.5 + b], [35, 56.5 + b]]), 3, L => { X.tint(L, c.belly, X.oval(44, 55.5 + b, 10.5, 6)); X.sym(s => { X.tint(L, c.belly, X.oval(44 + s * 11, 52 + b, 5, 5)); X.tint(L, c.belly, X.oval(44 + s * 6.5, 43 + b, 2.2, 1.3)); }); });
          X.eyes('dot', 5, 46 + b); X.muzzle(51 + b, INK, 1); if (!A.shut || A.happy) { X.put(43, 56 + b, '#ff7f96'); X.put(44, 56 + b, '#ff7f96'); X.put(43, 55 + b, '#ff7f96'); X.put(44, 55 + b, '#ff7f96'); } X.sym(s => { for (let i = 0; i < 3; i++) X.put(44 + s * (9 + i) - (s < 0 ? 1 : 0), 52 + b, '#ff9d8a'); }); };
      } },
    corgi: { name: 'Corgi', rarity: 'rare', coats: { pembroke: coat('#e8863b', '#c45f2c', '#fff3e2'), tricolor: coat('#46315a', '#d9814a', '#fff3e2'), merle: coat('#8a93b8', '#4d4b78', '#fff3e2') },
      anchors: { head: { x: 28, y: 46, w: 7 }, band: { x: 28, y: 46, hw: 12.5, cy: 55 }, eyes: { y: 53, dx: 4, s: 3, cx: 28 }, neck: { p: [[22, 66], [30, 70], [40, 62]], d: [29, 71] }, back: { side: 1, x: 52, y: 58, w: 12, b: 72 } }, draw(X) {
        const { c, A } = X, b = A.br;
        X.part(c.main, L => { L.circle(68 + A.wag * .5, 61 - Math.abs(A.wag), 3.6); }, 1); X.leg(c.belly, 39, 5, 74, .5, { far: 1 }); X.leg(c.belly, 63, 5, 74, 0, { far: 1 });
        X.part(c.main, L => L.poly([[25, 62], [34, 58], [50, 58], [64, 59], [70, 64], [70, 74], [62, 78], [40, 79], [28, 78], [23, 70]]), 4, L => { X.tint(L, c.belly, (x, y) => y > 74.5 || (x < 34 + (y - 60) * .2)); X.tint(L, c.belly, X.oval(70, 71, 4, 6)); });
        X.leg(c.belly, 28, 6, 75, 0); X.leg(c.belly, 57, 6, 75, .5);
        return () => { X.sym(s => X.part(c.main, L => L.poly([[28 + s * 4, 49 + b], [28 + s * 9, 37 + b + A.ear], [28 + s * 12.5, 36 + b + A.ear], [28 + s * 13.8, 52 + b]]), 1, L => X.tint(L, '#f58fa5', X.oval(28 + s * 10.4, 44 + b, 1.8, 5)))); X.part(c.main, L => L.poly([[15, 55 + b], [18, 48 + b], [24, 45.5 + b], [32, 45.5 + b], [38, 48 + b], [41, 55 + b], [36, 62 + b], [28, 66 + b], [20, 62 + b]]), 3, L => { X.tint(L, c.belly, X.oval(28, 62 + b, 8, 6)); X.tint(L, c.belly, (x, y) => Math.abs(x - 28) < 1.2 + (y - 47 - b) * .12); if (c.mark === 'tri') X.sym(s => X.tint(L, c.second, X.oval(28 + s * 9, 59 + b, 4, 4))); });
          X.eye('dot', 32, 53 + b); X.eye('dot', 20, 53 + b); X.F.grid(g('.NNNN. ..NN.. M.MM.M .M..M.'), 25, 58 + b, { N: [X.F.ramp(INK), 3], M: [X.F.ramp(INK), 3] }, 'pet'); X.put(27, 62 + b, '#ff7f96'); X.put(28, 62 + b, '#ff7f96'); };
      } },
    capybara: { name: 'Capybara', rarity: 'rare', coats: { classic: coat('#b8733f', '#8a4a34', '#d99a5e'), golden: coat('#e8b04d', '#b87a35', '#ffd98c'), cocoa: coat('#7a4a4a', '#563040', '#a3685c') },
      anchors: { head: { x: 31, y: 38, w: 7 }, band: { side: 1, x: 36, y: 38, cy: 46 }, eyes: { y: 45, one: 27, s: 3 }, neck: { p: [[43, 46], [42, 58], [34, 68]], d: [36, 68] }, back: { side: 1, x: 58, y: 47, w: 13, b: 66 } }, draw(X) {
        const { c, A } = X, b = A.br;
        X.leg(c.second, 43, 5, 74, .5, { far: 1 }); X.leg(c.second, 66, 5, 74, 0, { far: 1 });
        X.part(c.main, L => L.poly([[32, 52], [42, 46], [58, 46], [70, 50], [76, 60], [75, 72], [68, 78], [46, 79], [34, 76], [30, 64]]), 5, L => { X.tint(L, c.belly, (x, y) => y > 75 && x < 62); for (const [x, y] of [[52, 53], [58, 57], [64, 54], [50, 62], [68, 63], [60, 66]]) L.line([[x, y], [x + 2, y + 1]], 2); L.line([[62, 64], [60, 71], [63, 77]], 2); });
        X.leg(c.main, 35, 7, 74, 0, { toe: c.second, toeH: 4 }); X.leg(c.main, 59, 7, 74, .5, { toe: c.second, toeH: 4 });
        return () => { X.part(c.second, L => L.circle(39, 39 + b + A.ear, 3, 3.2), 1, null, { cast: 0 });
          X.part(c.main, L => L.poly([[13, 48 + b], [15, 43 + b], [22, 40 + b], [31, 37.5 + b], [39, 39 + b], [43, 47 + b], [42, 58 + b], [34, 63 + b], [20, 63 + b], [14, 60 + b]]), 4, L => { X.tint(L, c.second, (x, y) => x < 18.5 - Math.abs(y - 49 - b) * .25 && y < 55 + b); X.tint(L, c.belly, (x, y) => y > 57 + b && x < 34); L.line([[15, 56 + b], [20, 57.5 + b], [24, 56 + b]], 1); for (const [x, y] of [[22, 52], [24, 54], [21, 55]]) L.px(x, y + b, 2); });
          X.put(15, 48 + b, INK); X.put(16, 48 + b, INK); X.put(15, 49 + b, INK); X.eye('lazy', 25, 46 + b); X.part(c.second, L => L.circle(35.5, 40 + b, 2.6, 3), 1, L => X.tint(L, '#e8907a', X.oval(35.5, 40.5 + b, 1.2, 1.6))); for (let i = 0; i < 3; i++) X.put(28 + i, 51 + b, '#ff9d8a'); };
      } },
    bunny: { name: 'Bunny', rarity: 'common', coats: { snow: coat('#fff3f0', '#f3c6d0', '#ffffff', '', '#e2476f'), dutch: coat('#5b4468', '#5b4468', '#fff4ea', 'dutch', '#ffc94d'), honey: coat('#e0a468', '#b87648', '#ffe9cf', '', '#7a4a35') },
      anchors: front(49, 11, 56, 4, 3, { neck: { p: [[37, 66], [44, 70], [51, 66]], d: [44, 71] }, back: { x: 44, y: 69, w: 11, b: 83 } }), draw(X) {
        const { c, A } = X, b = A.br; X.part(c.belly, L => L.circle(58, 78 - Math.abs(A.wag) * .5, 4.2), 1);
        X.part(c.main, L => { L.poly([[36, 66], [31, 76], [31, 85.9], [57, 85.9], [57, 76], [52, 66]]); }, 4, L => { X.tint(L, c.belly, X.oval(43.5, 74, 6, 7)); X.sym(s => L.line(at(s, [[7, 76], [9, 80], [6, 84]]), 2)); });
        X.sym(s => X.part(c.mark ? c.belly : c.main, L => L.circle(44 + s * 6.5, 84, 5, 2.4), 1));
        return () => { X.sym(s => X.part(c.main, L => L.poly(at(s, [[2, 53 + b], [3, 38 + b], [5.5 + (s > 0 ? A.ear * 2 : 0), 29 + b], [9, 31 + b], [10, 42 + b], [8, 53 + b]])), 1, L => X.tint(L, '#f58fa5', X.oval(44 + s * 6.3, 42 + b, 1.7, 8))));
          X.part(c.main, L => L.poly([[32.5, 58 + b], [35, 51 + b], [40, 48 + b], [48, 48 + b], [53, 51 + b], [55.5, 58 + b], [52, 65 + b], [44, 68 + b], [36, 65 + b]]), 3, L => { if (c.mark) X.tint(L, c.belly, (x, y) => Math.abs(x - 44) < 1.5 + (y - 48 - b) * .28); else X.tint(L, c.belly, X.oval(44, 64 + b, 5, 3.4)); });
          X.eyes('big', 4, 55 + b, c.iris); X.muzzle(61 + b, '#f2648a'); X.sym(s => { for (let i = 0; i < 2; i++) X.put(44 + s * (8.5 + i) - (s < 0 ? 1 : 0), 62 + b, '#ff9d8a'); }); };
      } },
    hamster: { name: 'Hamster', rarity: 'common', coats: { golden: coat('#eda04e', '#c06a35', '#fff3e0'), pearl: coat('#cfc9e6', '#8d86b8', '#ffffff'), cream: coat('#ffe1b3', '#e0a468', '#fffaf2') },
      anchors: front(56, 13, 62, 4, 2, { neck: { p: [[34, 71], [44, 74], [54, 71]], d: [44, 75] }, back: { x: 44, y: 73, w: 13, b: 84 } }), draw(X) {
        const { c, A } = X, b = A.br;
        X.sym(s => X.part(c.main, L => L.circle(44 + s * 10, 57 + b, 4), 1, L => X.tint(L, '#f58fa5', X.oval(44 + s * 10, 57 + b, 2.1))));
        X.sym(s => X.part('#f58fa5', L => L.circle(44 + s * 7, 85 - Math.round(A.lf(s > 0 ? .5 : 0) * 3), 4, 1.8), 1));
        return () => { X.part(c.main, L => L.poly([[30, 69 + b], [32, 61 + b], [38, 56 + b], [50, 56 + b], [56, 61 + b], [58, 69 + b], [60, 77], [56, 84.5], [32, 84.5], [28, 77]]), 4, L => { X.tint(L, c.belly, X.oval(44, 79, 11, 9)); X.sym(s => X.tint(L, c.belly, X.oval(44 + s * 9.5, 69 + b, 5, 4.2))); X.tint(L, c.belly, X.oval(44, 69 + b, 10, 5)); L.line([[43.5, 56 + b], [43.5, 60 + b]], 3, X.F.ramp(c.second)); L.line([[42.5, 56 + b], [42.5, 59 + b]], 3, X.F.ramp(c.second)); });
          X.eyes('bead', 5, 62 + b); X.muzzle(65 + b, '#f2648a'); X.sym(s => { for (let i = 0; i < 3; i++) X.put(44 + s * (9 + i) - (s < 0 ? 1 : 0), 67 + b, '#ff9d8a'); }); };
      }, over(X) { const b = X.A.br; X.part('#7a5566', L => L.poly([[43.5, 72.5 + b], [46.5, 77 + b], [46, 81 + b], [41, 81 + b], [40.5, 77 + b]]), 0, L => X.tint(L, '#fff0dc', (x, y) => Math.abs(x - 43.5) < .8 && y > 74 + b), { cast: 1 }); X.sym(s => X.part('#ffa3b5', L => L.circle(43.5 + s * 4.4, 79 + b, 2, 1.8), 0, null, { cast: 0 })); } },
    parrot: { name: 'Macaw', rarity: 'rare', coats: { scarlet: coat('#ef3b4f', '#ffc32e', '#2f7fe0'), lagoon: coat('#2aa6d8', '#ffc32e', '#3d4fc0'), lime: coat('#7ccb4a', '#ffd34d', '#ef4d7a') },
      anchors: { head: { x: 39, y: 36, w: 6.5 }, band: { side: 1, x: 43, y: 36, cy: 45 }, eyes: { y: 42, one: 36, s: 3 }, neck: { p: [[31, 54], [38, 58], [49, 54]], d: [37, 59] }, back: { side: 1, x: 54, y: 57, w: 8, b: 74 } }, draw(X) {
        const { c, A } = X, b = A.br;
        X.part(c.belly, L => L.poly([[48, 72], [56, 70], [66 + A.wag, 85], [60 + A.wag, 86]]), 1, L => X.tint(L, c.main, (x, y) => x - 44 < (y - 60) * .62)); for (const [x0, q] of [[40, 0], [47, .5]]) { const x = x0 + Math.round(A.st(q) * 3), u = Math.round(A.lf(q) * 3); X.part('#6b5b7a', L => { L.poly([[x0, 79], [x0 + 2, 79], [x + 2, 85 - u], [x, 85 - u]], false); L.rect(x - 2, 84 - u, 5, 2); }, 0, null, { cast: 0 }); }
        X.part(c.main, L => L.poly([[32, 50], [31, 62], [35, 75], [42, 81], [50, 80], [56, 70], [55, 58], [49, 49]]), 4);
        X.part(c.main, L => L.poly([[46, 55], [54, 54], [59, 62], [60, 73], [56, 80], [50, 73], [46, 64]]), 2, L => { X.tint(L, c.second, (x, y) => y > 62 && y < 69); X.tint(L, c.belly, (x, y) => y >= 69); for (const x of [50, 54]) L.line([[x, 70], [x + 2, 78]], 1); });
        return () => { X.part(c.main, L => { L.circle(40, 45 + b, 10, 9.5); }, 3, L => { X.tint(L, '#fff3e8', X.oval(35, 46 + b, 5, 5)); for (const y of [46, 48]) L.line([[36, y + b], [39, y + b]], 3, X.F.ramp(c.main)); }); X.part('#3a2348', L => L.poly([[32, 44 + b], [26, 45 + b], [24, 51 + b], [26, 55 + b], [29, 51 + b], [33, 51 + b]]), 1, L => X.tint(L, '#fff0dc', (x, y) => y < 49 + b && x > 25.5)); X.eye('bead', 35, 42 + b); };
      } },
    duck: { name: 'Duck', rarity: 'common', coats: { pekin: coat('#fffaf0', '#e6ddf0', '#ffffff'), mallard: coat('#9c7a68', '#1f8f6b', '#c9b5a8', 'mallard'), duckling: coat('#ffd84d', '#f0a832', '#ffe98c') },
      anchors: { head: { x: 32, y: 44, w: 6 }, band: { side: 1, x: 35, y: 44, cy: 51 }, eyes: { y: 49, one: 28, s: 3 }, neck: { p: [[25, 61], [32, 65], [40, 61]], d: [30, 66] }, back: { side: 1, x: 52, y: 64, w: 10, b: 76 } }, draw(X) {
        const { c, A } = X, b = A.br; for (const [x0, q] of [[41, 0], [50, .5]]) { const x = x0 + Math.round(A.st(q) * 3), u = Math.round(A.lf(q) * 2); X.part('#ff8a2b', L => { L.rect(x, 79, 2, 5 - u); L.poly([[x - 4, 86 - u], [x - 1, 83 - u], [x + 3, 83 - u], [x + 4, 86 - u]], false); }, 0, null, { cast: 0 }); }
        X.part(c.main, L => L.poly([[26, 64], [32, 60], [42, 64], [56, 63], [66, 60 - A.wag * .7], [69, 58 - A.wag], [68, 68], [61, 78], [48, 82], [34, 80], [26, 73]]), 4, L => { if (c.mark) { X.tint(L, '#7a3f3a', (x, y) => x < 36 && y > 63); X.tint(L, '#fff4ea', (x, y) => x > 63); } else X.tint(L, c.belly, (x, y) => y > 75.5); });
        X.part(c.second, L => L.poly([[42, 66], [52, 65], [63, 68], [58, 75], [47, 75], [41, 71]]), 2, L => { if (c.mark) { X.tint(L, c.belly, () => 1); X.tint(L, '#4a5fd8', (x, y) => x > 54 && y > 69 && y < 73); } L.line([[47, 70], [57, 71]], 1); });
        return () => { const hc = c.mark ? c.second : c.main; X.part(hc, L => { L.poly([[23, 52 + b], [25, 45 + b], [32, 43 + b], [39, 46 + b], [41, 53 + b], [40, 63], [33, 66], [26, 63], [26, 57 + b]]); }, 3, L => { if (c.mark) X.tint(L, '#fff4ea', (x, y) => y > 60 && y < 62.5); if (c.mark) X.tint(L, '#7a3f3a', (x, y) => y >= 62.5); }); X.part('#ff8a2b', L => L.poly([[26, 51 + b], [19, 53 + b], [14, 55 + b], [17, 58 + b], [26, 57 + b]]), 1, L => L.line([[16, 56 + b], [25, 55 + b]], 1)); X.eye('bead', 27, 49 + b); for (let i = 0; i < 2; i++) X.put(30 + i, 54 + b, '#ff9d8a'); };
      } },
    turtle: { name: 'Turtle', rarity: 'common', coats: { moss: coat('#8ccf5a', '#3f8f6a', '#e8e08a', '#2b6658'), sunset: coat('#ffc27a', '#e8583f', '#ffe9a8', '#a83250'), ocean: coat('#7fdcd0', '#3d63c8', '#d8f3ff', '#2c3f96') },
      anchors: { head: { x: 21, y: 54, w: 5.5 }, band: { side: 1, x: 25, y: 54, cy: 61 }, eyes: { y: 60, one: 18, s: 3 }, neck: { p: [[25, 72], [30, 73], [33, 66]], d: [29, 74] }, back: { side: 1, x: 50, y: 47, w: 12, b: 64 } }, draw(X) {
        const { c, A } = X; X.part(c.main, L => L.poly([[66, 76], [75, 77 + A.wag * .5], [67, 81]], false), 1, null, { cast: 0 }); X.leg(c.main, 42, 5, 76, .5, { far: 1, reach: 2.4 }); X.leg(c.main, 64, 5, 76, 0, { far: 1, reach: 2.4 });
        X.part(c.main, L => L.limb([[36, 74], [28, 72], [24, 66]], [5, 4.6, 4.2], 0, 2), 2);
        X.leg(c.main, 34, 7, 76, 0, { reach: 2.4 }); X.leg(c.main, 56, 7, 76, .5, { reach: 2.4 });
        X.part(c.second, L => L.poly([[30, 76], [31, 62], [38, 51], [50, 46], [62, 51], [69, 62], [70, 76]]), 5, L => { const r = X.F.ramp(c.line); L.line([[44, 49], [42, 58], [47, 66], [57, 66], [61, 58], [57, 49]], 3, r, false); L.line([[42, 58], [33, 62]], 3, r); L.line([[61, 58], [68, 62]], 3, r); L.line([[47, 66], [44, 75]], 3, r); L.line([[57, 66], [59, 75]], 3, r); });
        X.part(c.belly, L => L.poly([[28, 75], [50, 73.5], [72, 75], [71, 79], [50, 80], [29, 79]]), 2);
        return () => { const b = A.br; X.part(c.main, L => L.poly([[12, 62 + b], [14, 56 + b], [21, 53 + b], [28, 56 + b], [30, 63 + b], [26, 69 + b], [17, 69 + b]]), 2, L => { L.line([[13, 65 + b], [18, 66.5 + b], [22, 65 + b]], 1); X.tint(L, c.belly, (x, y) => y > 67 + b); }); X.eye('bead', 17, 59 + b); X.put(21, 64 + b, '#ff9d8a'); X.put(22, 64 + b, '#ff9d8a'); };
      } },
    frog: { name: 'Frog', rarity: 'common', coats: { leaf: coat('#6fc84a', '#3f9a4b', '#f3f0a8', '', '#ffc94d'), berry: coat('#f0446a', '#b02a5a', '#ffd0c2', '', '#ffe98c'), dart: coat('#3f7cf0', '#2a2a68', '#a8dcff', 'spots', '#ffe98c') },
      anchors: front(60, 15, 56, 6, 3, { head: { x: 44, y: 59, w: 5.5 }, band: { x: 44, y: 55, hw: 16, cy: 66 }, neck: { p: [[33, 75], [44, 78.5], [55, 75]], d: [44, 78] }, back: { x: 44, y: 70, w: 17, b: 83 } }), over() {}, draw(X) {
        const { c, A } = X, b = A.br, sp = L => { if (c.mark) for (const [x, y, r] of [[34, 64, 2], [53, 66, 2.4], [30, 80, 2.2], [58, 79, 2.2], [46, 62, 1.4]]) X.tint(L, c.second, X.oval(x, y + (y < 70 ? b : 0), r)); };
        X.sym(s => X.part(c.main, L => { L.circle(44 + s * 13, 79, 6.5, 6); L.rect(44 + s * 15 - 6, 83, 12, 3); }, 2, sp)); X.part(c.main, L => L.poly([[34, 68], [31, 78], [35, 85], [53, 85], [57, 78], [54, 68]]), 3, L => X.tint(L, c.belly, X.oval(44, 78, 8, 8)));
        X.sym(s => X.part(c.main, L => { L.limb([[44 + s * 8, 75], [44 + s * 7, 84]], [2.6, 2.2], 0, 2); L.circle(44 + s * 7.5, 85, 4, 1.6); }, 1));
        return () => { X.part(c.main, L => { L.poly([[26, 68 + b], [30, 61 + b], [38, 59 + b], [50, 59 + b], [58, 61 + b], [62, 68 + b], [56, 75 + b], [44, 77 + b], [32, 75 + b]]); L.circle(35, 59 + b, 5.2); L.circle(53, 59 + b, 5.2); }, 3, L => { X.tint(L, c.belly, (x, y) => y > 70.5 + b + Math.abs(x - 44) * -.08); sp(L); L.line([[30, 68 + b], [37, 70.5 + b], [44, 71 + b], [51, 70.5 + b], [57, 68 + b]], 1); }); X.eyes('big', 6, 56 + b, c.iris); X.put(42, 65 + b, c.second); X.put(45, 65 + b, c.second); X.sym(s => { for (let i = 0; i < 3; i++) X.put(44 + s * (11 + i) - (s < 0 ? 1 : 0), 66 + b, '#ff9d8a'); }); };
      } },
    axolotl: { name: 'Axolotl', rarity: 'epic', coats: { blush: coat('#ffb3c4', '#ef3f78', '#ffe3e6'), midnight: coat('#4a4690', '#b23fd0', '#8a86d0'), gold: coat('#ffd873', '#ff7a4d', '#fff3c4') },
      anchors: front(52, 14, 58, 7, 2, { neck: { p: [[36, 70], [44, 73], [52, 70]], d: [44, 74] }, back: { x: 44, y: 72, w: 11, b: 83 } }), draw(X) {
        const { c, A } = X, b = A.br; X.part(c.main, L => L.poly([[50, 80], [60, 80], [68, 72 + A.wag], [72, 64 + A.wag], [74, 74 + A.wag], [68, 84], [54, 86]]), 2, L => X.tint(L, c.second, (x, y) => x > 68)); X.part(c.main, L => L.poly([[37, 68], [34, 78], [36, 85.5], [52, 85.5], [54, 78], [51, 68]]), 3, L => X.tint(L, c.belly, X.oval(44, 78, 6, 7))); X.sym(s => X.part(c.main, L => L.limb([[44 + s * 7, 73], [44 + s * 11, 78 + (s > 0 ? 0 : 0)]], [2.2, 2], 0, 2), 1));
        X.sym(s => X.part(c.main, L => L.circle(44 + s * 6, 85 - Math.round(A.lf(s > 0 ? .5 : 0) * 3), 4, 1.8), 1));
        return () => { X.sym(s => { for (const [x, y, i] of [[21, 48, 0], [24.5, 58, 1], [21, 68, 2]]) X.part(c.second, L => { const w = (i - 1) * A.wag * .5; L.limb([[44 + s * 12, 60 + b + (i - 1) * 3], [44 + s * (x - 3), y + 1 + b], [44 + s * x, y - 1 + b + w]], [2.2, 2, 1], 0, 2); for (let k = 0; k < 3; k++) { const q = .45 + k * .22, px = lerp(12, x, q), py = lerp(60 + (i - 1) * 3, y, q) + b; L.circle(44 + s * px, py - 2.4, 1.1, 1.9); } }, 1, null, { cast: 0 }); });
          X.part(c.main, L => L.poly([[29, 62 + b], [31, 55 + b], [37, 51.5 + b], [51, 51.5 + b], [57, 55 + b], [59, 62 + b], [54, 69.5 + b], [44, 71.5 + b], [34, 69.5 + b]]), 3, L => { X.tint(L, c.belly, X.oval(44, 67.5 + b, 9, 3.6)); L.line([[38, 64 + b], [41, 66 + b], [44, 66.5 + b], [47, 66 + b], [50, 64 + b]], 1); }); X.eyes('bead', 8, 59 + b); X.sym(s => { for (let i = 0; i < 3; i++) X.put(44 + s * (9 + i) - (s < 0 ? 1 : 0), 64 + b, '#ff6f8f'); }); };
      } },
    redpanda: { name: 'Red panda', rarity: 'epic', coats: { russet: coat('#d9542f', '#4a2340', '#fff0dc'), ash: coat('#8f86b0', '#34284f', '#fdf3ff'), rose: coat('#f0718a', '#6b2850', '#fff0f0') },
      anchors: front(39, 14, 47, 4, 3), draw(X) {
        const { c, A } = X, b = A.br; X.part(c.main, L => L.limb([[54, 82], [66, 81], [72 + A.wag, 70], [69 + A.wag * 2, 57]], [4.5, 5.4, 5.4, 3.6], 0, 2), 2, L => X.tint(L, c.belly, (x, y) => Math.floor((y + x * .35) / 4.5) % 2 === 0));
        sit(X, { top: 56, sh: 9, hip: 14, main: c.main, belly: c.second, bw: 8, bh: 14, sock: c.second });
        return () => { X.sym(s => X.part(c.belly, L => L.poly(at(s, [[6, 43 + b], [10, 33 + b + A.ear], [16, 35 + b], [15, 46 + b]])), 1, L => X.tint(L, c.second, X.oval(44 + s * 11.6, 40 + b, 2.6, 4)))); X.part(c.main, L => L.poly([[29, 50 + b], [32, 42 + b], [38, 38.5 + b], [50, 38.5 + b], [56, 42 + b], [59, 50 + b], [53, 57 + b], [44, 59.5 + b], [35, 57 + b]]), 3, L => { X.sym(s => { X.tint(L, c.belly, X.oval(44 + s * 11.5, 51 + b, 4, 5)); X.tint(L, c.belly, X.oval(44 + s * 5.5, 44 + b, 2.6, 1.8)); X.tint(L, c.second, (x, y) => { const a = (x - 44) * s; return y > 51 + b && y < 57 + b && Math.abs(a - 7.5 - (y - 51 - b) * .25) < 1.1; }); }); X.tint(L, c.belly, X.oval(44, 54.5 + b, 5.2, 4)); }); X.eyes('dot', 5, 47 + b); X.muzzle(51 + b, INK, 1); };
      } },
    hedgehog: { name: 'Hedgehog', rarity: 'rare', coats: { chestnut: coat('#f6cfa0', '#7a4a50', '#fff0dc'), snow: coat('#fff0ea', '#b5a8d8', '#ffffff'), cinder: coat('#e8a878', '#3f2c58', '#ffe3c4') },
      anchors: { head: { x: 30, y: 59, w: 5.5 }, band: { side: 1, x: 36, y: 57, cy: 68 }, eyes: { y: 66, one: 27, s: 3 }, neck: { p: [[40, 66], [39, 74], [33, 80]], d: [36, 77] }, back: { side: 1, x: 52, y: 55, w: 11, b: 72 } }, over() {}, draw(X) {
        const { c, A } = X, b = A.br; for (const [x, q] of [[46, .5], [64, 0], [40, 0], [58, .5]]) if (A.walk || x === 40 || x === 58) X.part(c.main, L => L.circle(x + A.st(q) * 3, 84.5 - A.lf(q) * 2, 3.4, 2), 1);
        X.part(c.second, L => { const n = 17; for (let i = 0; i <= n; i++) { const a = Math.PI * (1.02 + i / n * 1.08), x = 50 + Math.cos(a) * 19, y = 74 + Math.sin(a) * 18, p = 3.4, t = [-Math.sin(a), Math.cos(a)]; L.poly([[x + t[0] * 2.6, y + t[1] * 2.6], [x + Math.cos(a) * p, y + Math.sin(a) * p], [x - t[0] * 2.6, y - t[1] * 2.6], [50, 72]], false); } L.poly([[32, 78], [33, 66], [42, 57], [56, 56], [67, 64], [70, 76], [66, 83], [36, 83]]); }, 5, L => { for (let y = 60; y < 82; y += 5) for (let x = 36 + (y % 2) * 3; x < 70; x += 6) { L.line([[x, y], [x + 1, y - 3]], 2); } });
        X.part(c.main, L => L.poly([[28, 76], [36, 78], [58, 79], [66, 82], [60, 85], [34, 85], [27, 81]]), 2);
        return () => { X.part(c.main, L => L.poly([[14, 74 + b], [20, 69 + b], [24, 62 + b], [31, 59 + b], [37, 62 + b], [39, 71 + b], [35, 79 + b], [24, 79 + b], [17, 77 + b]]), 3, L => X.tint(L, c.belly, (x, y) => y > 74.5 + b)); X.part(c.main, L => L.circle(36, 62 + b + A.ear, 3.2), 1, L => X.tint(L, '#f58fa5', X.oval(36, 62.5 + b, 1.6))); X.part(INK, L => L.circle(14.5, 73.5 + b, 1.9), 0); X.eye('dot', 24, 66 + b); L2(X, b); };
        function L2(X, b) { for (let i = 0; i < 3; i++) X.put(27 + i, 72 + b, '#ff9d8a'); X.put(20, 76 + b, INK); X.put(21, 76 + b, INK); X.put(19, 75 + b, INK); }
      } },

    // ---------- legendary ----------
    meowl: { name: 'Meowl', rarity: 'legendary', aura: '#ffd34d', coats: { barn: coat('#c9854a', '#7a4660', '#fff0dc', '', '#ffc21f'), snowy: coat('#f4eeff', '#9a8fd0', '#ffffff', '', '#5fd0ff'), midnight: coat('#4b3a8a', '#2b1f5c', '#b9a6f0', '', '#ff5fa0') },
      anchors: front(30, 16, 41, 5, 3.5, { neck: { p: [[32, 57], [44, 62], [56, 57]], d: [44, 63] }, back: { x: 44, y: 58, w: 15, b: 80 } }), draw(X) {
        const { c, A } = X, b = A.br, r2 = X.F.ramp(c.second);
        X.part(c.main, L => L.limb([[54, 78], [66, 80], [73 + A.wag, 71], [70 + A.wag * 2, 60]], [3.4, 3.2, 2.8, 2.4], 0, 2), 1, L => X.tint(L, c.second, (x, y) => Math.floor((y + x * .3)) % 7 < 3));
        X.sym(s => X.part('#ffb02e', L => { for (const d of [-3, 0, 3]) { const u = Math.round(A.lf(s > 0 ? .5 : 0) * 3); L.limb([[44 + s * 7 + d * .6, 81 - u], [44 + s * 7 + d, 85 - u]], [1.5, 1.3], 0, 2); } }, 0, null, { cast: 0 }));
        X.part(c.main, L => L.poly([[30, 54], [27, 66], [30, 78], [38, 83], [50, 83], [58, 78], [61, 66], [58, 54]]), 4, L => { X.tint(L, c.belly, X.oval(44, 68, 11, 15)); for (let y = 62, n = 0; y < 81; y += 4, n++) for (let x = 36 + (n & 1) * 3; x < 53; x += 6) { L.px(x, y, 3, r2); L.px(x + 1, y + 1, 3, r2); L.px(x + 2, y, 3, r2); } });
        X.sym(s => X.part(c.main, L => L.poly(at(s, [[13, 54], [18, 60], [19.5 + (s > 0 ? Math.abs(A.wag) * .6 : 0), 70], [15, 81], [11, 74], [10, 62]])), 2, L => { X.tint(L, c.second, (x, y) => y > 70 || (Math.floor(y) % 5 === 0 && y > 59)); L.line(at(s, [[13, 72], [14.5, 79]]), 1); }));
        return () => { ears(X, [[4, 33 + b], [14, 17 + b + A.ear], [16, 39 + b]], c.main, '#f58fa5', c.second);
          // a cat's face inside an owl's head: wide and low, cheek tufts, round eyes set apart, small nose high between them
          X.part(c.main, L => { L.poly([[26, 45 + b], [28, 37 + b], [35, 31 + b], [44, 30 + b], [53, 31 + b], [60, 37 + b], [62, 45 + b], [56, 54 + b], [44, 57 + b], [32, 54 + b]]); X.sym(s => L.poly(at(s, [[14, 44 + b], [20.5, 48 + b], [15, 49 + b], [18, 53 + b], [9, 54 + b]]), false)); }, 3, L => {
            const lit = mix(c.main, c.belly, .42); X.sym(s => X.tint(L, lit, (x, y) => { const u = (x - 44) * s; return u > 1.5 && ((u - 8.5) / 8) ** 2 + ((y - 44 - b + (u - 8) * .25) / 7) ** 2 < 1; }));
            X.sym(s => X.tint(L, c.belly, X.oval(44 + s * 3.4, 51 + b, 4.8, 3.6))); for (const x of [39.5, 43.5, 47.5]) for (const i of [0, 1]) L.line([[x + i - .5, 30 + b], [x + i - .5, (x === 43.5 ? 37 : 35) + b]], 3, r2); X.sym(s => { for (const y of [49, 52]) L.line(at(s, [[18, y + b], [15, y + b]]), 3, r2); }); });
          X.eyes('meowl', 5, 40 + b); X.F.grid(g('NNNN .NN.'), 42, 47 + b, { N: [X.F.ramp('#f2648a'), 3] }, 'pet'); X.F.grid(g('M..MM..M .MM..MM.'), 40, 50 + b, { M: [X.F.ramp(INK), 3] }, 'pet'); X.sym(s => { for (let i = 0; i < 4; i++) { X.put(44 + s * (9 + i) - (s < 0 ? 1 : 0), 50 + b - (i >> 1), '#fff4ea', 3); if (i < 3) X.put(44 + s * (9 + i) - (s < 0 ? 1 : 0), 52 + b, '#fff4ea', 3); } }); };      } },
    kitsune: { name: 'Yin-Yang Kitsune', rarity: 'legendary', aura: '#c79bff', coats: { taiji: coat('#fff6f0', '#34254f', '#ff5f8f', '', '#ff5f8f'), sunmoon: coat('#ffcf5c', '#3d3f9c', '#fff6f0', '', '#5fd0ff') },
      anchors: front(41, 13, 49, 4, 3, { neck: { p: [[36, 60], [44, 64], [52, 60]], d: [44, 65] }, back: { x: 44, y: 63, w: 12, b: 81 } }), pre(X) {
        const { c, A } = X, tw = mix(c.main, '#b49ae6', .4), td = mix(c.second, '#9a7ae0', .5);
        const T = [[-72, 39], [-48, 49], [-25, 57], [72, 39], [48, 49], [25, 57], [0, 61], [-61, 44], [61, 44]].sort((p, q) => Math.abs(q[0]) - Math.abs(p[0])); T.forEach(([a, r], i) => { const w = Math.sin(A.t * 2.1 + i) * 2.4, q = (a + w) * Math.PI / 180, dx = Math.sin(q), dy = -Math.cos(q), k = r, side = a > 0; X.part(side ? td : tw, L => L.limb([[44, 78], [44 + dx * k * .4, 78 + dy * k * .36], [44 + dx * k * .78, 78 + dy * k * .74], [44 + dx * k * .98, 78 + dy * k * 1.02]], [2, 4, 5.6, .8], 0, 2), 2, L => { X.tint(L, side ? c.main : c.second, (x, y) => Math.hypot(x - 44, y - 78) > k * .9 + (Math.floor(x + y) % 3) * .7); L.line([[44 + dx * k * .5, 78 + dy * k * .46], [44 + dx * k * .76, 78 + dy * k * .72]], 2); }); });
      }, draw(X) {
        const { c, A } = X, b = A.br, dark = x => x > 44;
        if (A.walk) stand(X, { top: 60, sh: 8, hip: 12, main: c.main, w: 5, after: L => X.tint(L, c.second, dark) });
        else X.part(c.main, L => L.poly([[36, 60], [34, 70], [31, 78], [32, 85.9], [56, 85.9], [57, 78], [54, 70], [52, 60]]), 4, L => { X.tint(L, c.second, (x, y) => x > 44 - Math.sin((y - 60) / 26 * Math.PI * 2) * 4); X.tint(L, c.second, X.oval(47.5, 79.5, 1.7)); X.tint(L, c.main, X.oval(41.5, 66.5, 1.7)); });
        return () => { X.sym(s => X.part(s < 0 ? c.main : c.second, L => L.poly(at(s, [[4, 44 + b], [12, 27 + b + A.ear], [14, 48 + b]]), false), 1, L => X.tint(L, c.belly, X.oval(44 + s * 10.2, 39 + b, 1.7, 4.5)))); X.part(c.main, L => L.poly([[30.5, 49 + b], [34, 43 + b], [40, 40.5 + b], [48, 40.5 + b], [54, 43 + b], [57.5, 49 + b], [52, 56 + b], [44, 62 + b], [36, 56 + b]]), 3, L => { X.tint(L, c.second, dark); X.tint(L, c.second, X.oval(41, 44 + b, 1.3, 1.3)); X.tint(L, c.main, X.oval(47, 44 + b, 1.3, 1.3)); X.sym(s => L.line(at(s, [[13, 52 + b], [9, 53 + b]]), 3, X.F.ramp('#ff5f8f'))); }); X.eye('fox', 48, 47 + b, false, c.iris, c.main); X.eye('fox', 48, 47 + b, true, c.iris); X.F.grid(g('.NN. .NN.'), 42, 57 + b, { N: [X.F.ramp(c.belly), 3] }, 'pet'); };
      }, fx(X) { const { c, A } = X; for (const s of [-1, 1]) { const a = A.t * 2.1 + (s > 0 ? 0 : Math.PI), x = 44 + s * 35 + Math.cos(a) * 2, y = 27 + Math.sin(a) * 3; X.part(s < 0 ? c.second : c.main, L => L.circle(x, y, 3.2), 1, L => X.tint(L, s < 0 ? c.main : c.second, X.oval(x, y, 1.1)), { cast: 0 }); } } },
  };

  // ---------- accessories (Yin and Yang Van stock) ----------
  const acc = (name, slot, color, color2) => ({ name, slot, color, color2, source: 'yin_yang_van' });
  const ACC = {
    party_hat: acc('Party hat', 'head', '#f2487a', '#ffe14d'), beret: acc('Beret', 'head', '#c9285f'), crown: acc('Crown', 'head', '#ffc94d', '#f2487a'), cowboy: acc('Cowboy hat', 'head', '#a5573f', '#ffe9a8'), bow: acc('Bow', 'head', '#ff6fa5'), yuzu: acc('Yuzu', 'head', '#ffb02e', '#5fae4a'), sprout: acc('Sprout', 'head', '#6fc84a'), flower_crown: acc('Flower crown', 'head', '#ff8fb8', '#fff0dc'), headphones: acc('Headphones', 'head', '#f7f1ea', '#f2487a'), halo: acc('Yang halo', 'head', '#ffe98c'), horns: acc('Yin horns', 'head', '#34254f', '#b23fd0'),
    round: acc('Round glasses', 'eyes', '#2fc0a8'), shades: acc('Shades', 'eyes', '#34254f'), hearts: acc('Heart glasses', 'eyes', '#f2487a'), visor: acc('Visor', 'eyes', '#3fd0e0'),
    bell: acc('Bell collar', 'neck', '#e8384f', '#ffc94d'), bandana: acc('Bandana', 'neck', '#3d7bf0', '#ffffff'), bowtie: acc('Bow tie', 'neck', '#7a4fe0'), scarf: acc('Scarf', 'neck', '#3f9f8a', '#fff0dc'), chain: acc('Gold chain', 'neck', '#ffc94d'), lei: acc('Flower lei', 'neck', '#ff8fb8', '#ffe14d'), taiji: acc('Yin-yang pendant', 'neck', '#fff6f0', '#34254f'),
    cape: acc('Cape', 'back', '#c9285f', '#ffc94d'), backpack: acc('Backpack', 'back', '#ff9a3d', '#fff0dc'), wings: acc('Angel wings', 'back', '#fff6ff', '#c9b5ee'), balloon: acc('Balloon', 'back', '#f2487a')
  };
  const OFF = { slot: 'acc' };
  function wear(X, a, A0, phase) {
    const { F, A } = X, d = ACC[a.id]; if (!d) return; const col = a.color || (far(d.color, X.c.main) < 70 ? mix(d.color, '#ffffff', .5) : d.color), /* stock colour is lightened when it would vanish on the pet */ c2 = a.color2 || d.color2 || '#ffffff', id = a.id, b = A.br, P = (h, f, k, aft, o) => X.part(h, f, k, aft, Object.assign({ slot: 'acc:' + d.slot }, o)), put = (x, y, h, l = 3) => F.put(Math.round(x), Math.round(y), F.ramp(h), l, 'acc:' + d.slot);
    const flower = (x, y, h, m) => { for (const [i, j] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) put(x + i, y + j, h, j > 0 || i > 0 ? 2 : 3); put(x, y, m); }, bloom = (x, y, h, m) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) < 4 && (i || j)) put(x + i, y + j, h, j > 1 || i > 1 ? 2 : j < -1 && i < 1 ? 4 : 3); for (const [i, j] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) put(x + i + .5, y + j + .5, m); };
    if (d.slot === 'head' && phase === 'front') {
      const { x, w } = A0.head, y = A0.head.y + b + 1;
      if (id === 'party_hat') { P(col, L => L.poly([[x - w * .8, y + 1], [x + .5, y - 15], [x + w * .8, y + 1]], false), 2, L => X.tint(L, c2, (p, q) => Math.floor((q + p * .5) / 3) % 2 === 0)); P(c2, L => L.circle(x + .5, y - 15, 2.4), 1, null, { cast: 0 }); }
      if (id === 'beret') { P(col, L => L.poly([[x - w * 1.1, y + 1], [x - w * 1.5, y - 3], [x - w, y - 7], [x + w * .4, y - 7], [x + w * 1.2, y - 3], [x + w * 1.05, y + 1]]), 3); put(x - 1, y - 8, col, 2); put(x - 1, y - 9, col, 2); }
      if (id === 'crown') P(col, L => L.poly([[x - w * .9, y + 1], [x - w * 1.05, y - 8], [x - w * .45, y - 4], [x, y - 10], [x + w * .45, y - 4], [x + w * 1.05, y - 8], [x + w * .9, y + 1]], false), 2, L => { X.tint(L, c2, X.oval(x, y - 2, 1.4)); for (const s of [-1, 1]) X.tint(L, '#5fe0ff', X.oval(x + s * w * .6, y - 2, 1.1)); });
      if (id === 'cowboy') { P(col, L => L.poly([[x - w * .85, y], [x - w * .75, y - 8], [x - w * .3, y - 10], [x, y - 8], [x + w * .3, y - 10], [x + w * .75, y - 8], [x + w * .85, y]]), 3, L => X.tint(L, c2, (p, q) => q > y - 3)); P(col, L => L.poly([[x - w * 1.9, y - 4], [x - w * 1.4, y + 1], [x, y + 2], [x + w * 1.4, y + 1], [x + w * 1.9, y - 4], [x + w, y - 1], [x - w, y - 1]]), 2); }
      if (id === 'bow') { const bx = x + w * .75, by = y - 1; for (const s of [-1, 1]) P(col, L => L.poly([[bx, by], [bx + s * 6.5, by - 4.5], [bx + s * 6.5, by + 4]], false), 1, null, { cast: 1 }); P(col, L => L.circle(bx, by, 1.9), 1); }
      if (id === 'yuzu') { P(col, L => L.circle(x, y - 4, 5.4, 4.8), 2); P(c2, L => L.poly([[x, y - 9], [x + 5, y - 12], [x + 6, y - 9]]), 1, null, { cast: 0 }); put(x - .5, y - 9, '#6b4a3c'); }
      if (id === 'sprout') { for (let i = 0; i < 6; i++) put(x - .5, y - i, '#3f8f4a', 3); for (const s of [-1, 1]) P(col, L => L.poly([[x - .5, y - 5], [x - .5 + s * 3, y - 10 + A.wag * s * .4], [x - .5 + s * 8, y - 9 + A.wag * s * .4], [x - .5 + s * 5, y - 5]]), 1, null, { cast: 0 }); }
      if (id === 'flower_crown') { for (let q = -1; q <= 1.01; q += .1) { put(x + q * w * 1.25, y + 2 - (1 - q * q) * 3, '#5fae4a', q > .2 ? 2 : 3); put(x + q * w * 1.25, y + 3 - (1 - q * q) * 3, '#3f8f4a', 3); } for (const q of [-.5, .5]) flower(x + q * w * 1.2, y + 1 - (1 - q * q) * 3, c2, '#ffb02e'); for (const q of [-1, 0, 1]) bloom(x + q * w * 1.2, y + 1 - (1 - q * q) * 3, col, '#ffe14d'); }
      if (id === 'headphones') { const B = A0.band, y0 = B.y + b - 2, cy = B.cy + b; if (B.side) { P(col, L => L.limb([[B.x + 1, cy], [B.x, (cy + y0) / 2], [B.x - 3, y0]], [1.5, 1.5, 1.5], 0, 2), 1); P(c2, L => L.circle(B.x + 1, cy, 4, 5), 2); } else { P(col, L => L.fill(0, y0 - 2, F.W, cy, (p, q) => { const r = Math.hypot((p - B.x) / (B.hw + 2), (q - cy) / (cy - y0)); return q < cy && r < 1.04 && r > .86; }), 1, null, { cast: 1 }); for (const s of [-1, 1]) P(c2, L => L.circle(B.x + s * (B.hw + 1), cy, 3.4, 5), 1); } }
      if (id === 'halo') { const yy = y - 9 + Math.round(Math.sin(A.t * 2.1)); P(col, L => L.fill(x - w * 1.5, yy - 4, x + w * 1.5, yy + 4, (p, q) => { const r = ((p - x) / (w * 1.15)) ** 2 + ((q - yy) / 2.8) ** 2; return r < 1 && r > .34; }), 0, L => L.each((p, q, i) => { if (q > yy) L.lv[i] = 4; }), { cast: 0 }); }
      if (id === 'horns') for (const s of [-1, 1]) P(col, L => L.poly([[x + s * w * .35, y + 2], [x + s * w * .8, y - 6], [x + s * w * 1.5, y - 10], [x + s * w * 1.35, y - 3], [x + s * w * 1.05, y + 2]]), 1, L => X.tint(L, c2, (p, q) => q < y - 5));
    }
    if (d.slot === 'eyes' && phase === 'front') {
      // lenses are fitted to the eyes the pet has just drawn, so they always sit over them
      const E = (A.eyeBox || []).slice().sort((p, q) => p.x0 - q.x0), one = E.length === 1, gap = one ? 99 : (E[1].x0 + E[1].x1 - E[0].x0 - E[0].x1) / 2; if (!E.length) return;
      const lens = E.map(e => ({ x: (e.x0 + e.x1) / 2, y: (e.y0 + e.y1) / 2, rx: Math.min(Math.max(3.5, (e.x1 - e.x0) / 2 + 1), gap / 2), ry: Math.max(2.5, (e.y1 - e.y0) / 2 + .6) })), l0 = lens[0], l1 = lens[lens.length - 1], bar = Math.floor(l0.y - .5);
      if (id === 'visor') { const x0 = Math.floor(l0.x - l0.rx - 1), x1 = Math.ceil(one ? l0.x + l0.rx + 4 : l1.x + l1.rx + 1), y0 = Math.floor(l0.y - l0.ry - .5), y1 = Math.ceil(l0.y + l0.ry + .5); P(col, L => L.rect(x0, y0, x1 - x0, y1 - y0), 0, L => { L.each((p, q, i) => { const k = p - x0 + q - y0; L.lv[i] = (k > 4 && k < 7) || (k > 8 && k < 10) ? 5 : q >= y1 - 2 ? 1 : 3; }); }, { cast: 1 }); return; }
      for (const { x: lx, y: ly, rx, ry } of lens) {
        if (id === 'hearts') { const h = Math.max(rx, ry) + .6; P(col, L => { L.circle(lx - h * .48, ly - h * .3, h * .66); L.circle(lx + h * .48, ly - h * .3, h * .66); L.poly([[lx - h * 1.1, ly - .2], [lx + h * 1.1, ly - .2], [lx + h * .55, ly + h * .72], [lx, ly + h * 1.25], [lx - h * .55, ly + h * .72]], false); }, 1, L => { L.px(lx - 2, ly - 2, 5); L.px(lx - 1, ly - 2, 5); L.px(lx - 2, ly - 1, 5); }, { cast: 1 }); }
        else if (id === 'round') { const h = Math.max(rx, ry); P(col, L => L.fill(lx - h - 2, ly - h - 2, lx + h + 2, ly + h + 2, (p, q) => { const k = Math.hypot(p - lx, q - ly); return k < h + .7 && k > h - .45; }), 0, null, { cast: 0 }); }
        else P(col, L => L.poly([[lx - rx - .3, ly - ry], [lx + rx + .3, ly - ry], [lx + rx + .1, ly + ry - .6], [lx + rx - 1.2, ly + ry + .4], [lx - rx + 1.2, ly + ry + .4], [lx - rx - .1, ly + ry - .6]], false), 1, L => { L.px(lx - 1, ly - ry + 1, 5); L.px(lx - 2, ly - ry + 2, 5); L.px(lx, ly - ry + 1, 5); }, { cast: 0 });
      }
      if (one) for (let i = 0; i < 7; i++) put(l0.x + l0.rx + i, bar, col, 2); else for (let p = Math.ceil(l0.x + l0.rx); p < l1.x - l1.rx; p++) put(p, bar, col, 2);
    }
    if (d.slot === 'neck' && phase === 'neck') {
      const { p, d: q } = A0.neck, band = (h, r, aft) => P(h, L => L.limb(p, [r, r * 1.05, r], 0, 2), 1, aft, { cast: 2 });
      if (id === 'bell') { band(col, 1.5); P(c2, L => L.circle(q[0], q[1] + 1.6, 2.6), 1, L => { L.px(q[0] - .5, q[1] + 2.4, 1); L.px(q[0] - .5, q[1] + 3.4, 1); }); }
      if (id === 'chain') { band(col, 1.1, L => L.each((x, y, i) => { if ((x + y) % 3 === 0) L.lv[i] = 2; })); P(col, L => L.circle(q[0], q[1] + 2.5, 3.6), 1, null, { cast: 1 }); for (const [i, j] of [[0, -2], [-1, -2], [-2, -1], [-2, 0], [-1, 1], [0, 1]]) put(q[0] + i + .5, q[1] + 3 + j, '#7a3a2c'); }
      if (id === 'taiji') { band('#b23f5f', 1); P('#ffc94d', L => L.circle(q[0], q[1] + 3, 5), 0); P(col, L => L.circle(q[0], q[1] + 3, 4), 0, L => { X.tint(L, c2, (x, y) => { const X0 = x - q[0], Y0 = y - q[1] - 3; return Math.hypot(X0, Y0 + 2) < 2 ? false : Math.hypot(X0, Y0 - 2) < 2 ? true : X0 > 0; }); }); put(q[0] - .5, q[1] + 1, c2); put(q[0] - .5, q[1] + 5, col); }
      if (id === 'bandana') { band(col, 1.8); P(col, L => L.poly([[p[0][0] + 1, p[0][1]], [p[1][0], p[1][1] - 2], [p[2][0] - 1, p[2][1]], [q[0], q[1] + 8]], false), 3, L => X.tint(L, c2, (x, y) => Math.floor(x) % 4 === 0 && Math.floor(y) % 4 === 1)); }
      if (id === 'scarf') { P(col, L => L.poly([[q[0] + 2, q[1] - 2], [q[0] + 7, q[1] - 2], [q[0] + 8, q[1] + 9], [q[0] + 3, q[1] + 9]], false), 1, L => X.tint(L, c2, (x, y) => Math.floor(y - q[1] + 40) % 4 === 3)); band(col, 2.9, L => X.tint(L, c2, x => Math.floor(x) % 6 < 2)); }
      if (id === 'lei') { band('#5fae4a', .8); for (let i = 0; i <= 6; i++) { const t = i / 6, k = t < .5 ? 0 : 1, u = t < .5 ? t * 2 : t * 2 - 1, bow = k ? (1 - u) * u : u * (1 - u); (i & 1 ? flower : bloom)(lerp(p[k][0], p[k + 1][0], u), lerp(p[k][1], p[k + 1][1], u) + bow * 3, i & 1 ? c2 : col, i & 1 ? '#ff7a4d' : '#fff0dc'); } }
      if (id === 'bowtie') { band(col, .9); for (const s of [-1, 1]) P(col, L => L.poly([[q[0], q[1]], [q[0] + s * 7, q[1] - 4.4], [q[0] + s * 7, q[1] + 4.4]], false), 1, null, { cast: 1 }); P(col, L => L.circle(q[0], q[1], 2.1), 1, null, { cast: 0 }); }
    }
    if (d.slot === 'back') {
      const K = A0.back, side = K.side, { x, y, w, b: yb } = K;
      if (phase === 'behind' && !side) {
        if (id === 'cape') P(col, L => L.poly([[x - w * .6, y - 4], [x - w * 1.35, yb - 8], [x - w * 1.75 - A.wag * .5, yb + 3], [x, yb + 2], [x + w * 1.75 + A.wag * .5, yb + 3], [x + w * 1.35, yb - 8], [x + w * .6, y - 4]]), 5);
        if (id === 'wings') for (const s of [-1, 1]) { const f = A.wag * .8; P(col, L => L.poly([[x + s * w * .5, y + 8], [x + s * w, y - 4], [x + s * (w + 10), y - 12 - f], [x + s * (w + 17), y - 8 - f], [x + s * (w + 15), y - 1 - f], [x + s * (w + 12), y + 1], [x + s * (w + 10), y + 7], [x + s * (w + 5), y + 8], [x + s * (w + 1), y + 13]]), 3, L => { L.line([[x + s * (w + 3), y + 4], [x + s * (w + 14), y - 3 - f]], 2); L.line([[x + s * (w + 2), y + 8], [x + s * (w + 9), y + 4]], 2); X.tint(L, c2, (p, q) => Math.abs(p - x) > w + 13); }); }
        if (id === 'backpack') P(col, L => L.poly([[x - w * 1.2, y - 2], [x - w * 1.45, y + 8], [x - w * 1.3, yb - 4], [x + w * 1.3, yb - 4], [x + w * 1.45, y + 8], [x + w * 1.2, y - 2]]), 4);
      }
      if (phase === 'neck' && !side) {
        if (id === 'cape') { const p = A0.neck.p; P(col, L => L.limb(p, [1.6, 1.8, 1.6], 0, 2), 1); P(c2, L => L.circle(...A0.neck.d, 1.9), 1); }
        if (id === 'backpack') for (const s of [-1, 1]) P(col, L => L.limb([[x + s * w * .62, y - 3], [x + s * w * .7, y + 5], [x + s * w * .95, y + 12]], [1.4, 1.4, 1.3], 0, 2), 1, L => X.tint(L, c2, (p, q) => q > y + 5 && q < y + 7));
      }
      if (phase === 'neck' && side) {
        if (id === 'cape') { P(col, L => L.poly([[x - w, y - 1], [x + w * .8, y - 1], [x + w * 1.25, yb + 4], [x - w * .9, yb + 1]]), 4, L => X.tint(L, c2, (p, q) => q > yb - .5)); }
        if (id === 'backpack') { for (const k of [-5, 6]) P(col, L => L.limb([[x + k, y + 4], [x + k, yb + 3]], [1.3, 1.3], 0, 2), 1, L => X.tint(L, '#7a3a4a', () => 1)); P(col, L => L.poly([[x - 9, y + 8], [x - 9, y - 3], [x - 5, y - 7], [x + 6, y - 7], [x + 10, y - 3], [x + 10, y + 8]]), 3, L => { X.tint(L, c2, (p, q) => Math.abs(q - y) < 1); X.tint(L, '#7a3a4a', (p, q) => Math.abs(p - x - .5) < 1.1 && q > y - 1.5 && q < y + 3); L.line([[x - 6, y + 5], [x + 7, y + 5]], 1); }); }
        if (id === 'wings') { const f = A.wag * .8; P(col, L => L.poly([[x - 6, y + 6], [x - 5, y - 4], [x + 3, y - 14 - f], [x + 14, y - 17 - f], [x + 14, y - 10 - f], [x + 11, y - 7], [x + 10, y - 2], [x + 6, y + 1], [x + 2, y + 7]]), 3, L => { L.line([[x - 2, y], [x + 11, y - 11 - f]], 2); L.line([[x, y + 3], [x + 8, y - 4]], 2); X.tint(L, c2, (p) => p > x + 11); }); }
      }
      if (id === 'balloon' && phase === 'behind') { const bx = (side ? Math.min(74, x + 14) : 74) + A.wag * .6, by = side ? y - 27 : y - 32, yy = Math.max(12, by) + (A.hop || 0); for (let i = 0; i <= 30; i++) { const t = i / 30; put(lerp(side ? x : x + w * .6, bx, t) + Math.sin(t * 5) * 1.2, lerp(y + 8, yy + 8, t), '#fff0dc', 2); } P(col, L => { L.circle(bx, yy, 6.6, 7.8); L.poly([[bx - 2, yy + 9.5], [bx, yy + 7], [bx + 2, yy + 9.5]], false); }, 3, L => { L.px(bx - 3, yy - 4, 5); L.px(bx - 4, yy - 3, 5); L.px(bx - 4, yy - 2, 5); }, { cast: 0 }); }
    }
  }

  // At most two accessories, and only one per anchor. Later picks replace earlier ones.
  CT.equipPet = function (pet, id, opts = {}) {
    const d = ACC[id]; if (!d) return pet.accessories || []; let l = (pet.accessories || []).filter(a => ACC[a.id] && ACC[a.id].slot !== d.slot); if (l.length >= MAX) l = l.slice(l.length - MAX + 1);
    return pet.accessories = [...l, Object.assign({ id }, opts)];
  };
  CT.petAccessories = list => { const used = {}, out = []; for (const a of list || []) { const d = ACC[a.id]; if (d && !used[d.slot] && out.length < MAX) { used[d.slot] = 1; out.push(a); } } return out; };

  // Colours = coat preset, or shiny palette, with any per-part overrides from pet.colors on top.
  function petColors(sp, pet, sh, t) {
    const c = Object.assign({}, sp.coats[pet.coat] || Object.values(sp.coats)[0], sh && sh.colors);
    if (sh && sh.cycle) { const n = sh.cycle.length, k = Math.floor((t * 2.1 / Math.PI / 2 * n) % n + n) % n; c.second = c.pat = sh.cycle[k]; }
    if (PATTERNS[pet.pattern]) c.pattern = pet.pattern;
    for (const k in pet.colors || {}) if (k in c && /^#[0-9a-f]{6}$/i.test(pet.colors[k])) { if (k === 'second' && c.pat === c.second) c.pat = pet.colors[k]; c[k] = pet.colors[k]; }
    return c;
  }
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, far = (a, b) => { a = rgb(a); b = rgb(b); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); };
  // Rarity tiers: weight is the chance in percent when rollPet() picks the species itself. fx: 1 twinkles, 2 thin glow, 3 full aura.
  const TIERS = { common: { name: 'Common', weight: 60, color: '#77708c', fx: 0 }, rare: { name: 'Rare', weight: 27, color: '#2f80ed', fx: 1 }, epic: { name: 'Epic', weight: 10, color: '#a445e0', fx: 2 }, legendary: { name: 'Legendary', weight: 3, color: '#e08a00', fx: 3 } };
  CT.SHINY_CHANCE = 1 / 50;
  CT.rollTier = function (rng = Math.random) { const l = Object.keys(TIERS).filter(k => TIERS[k].weight > 0 && Object.values(PETS).some(p => p.rarity === k)); let q = rng() * l.reduce((a, k) => a + TIERS[k].weight, 0); return l.find(k => (q -= TIERS[k].weight) < 0) || l[0]; };
  // Rolls a new pet. Leave species out to roll the tier and species too. Returns plain data to save. Pass rng for server-side or seeded rolls.
  CT.rollPet = function (species, o = {}) {
    const rng = o.rng || Math.random, any = l => l[Math.floor(rng() * l.length)];
    if (!species) { const tier = CT.rollTier(rng); species = any(Object.keys(PETS).filter(k => PETS[k].rarity === tier)); }
    const sp = PETS[species], pet = { species, coat: any(Object.keys(sp.coats)), accessories: [] };
    if (rng() < (o.shinyChance === undefined ? CT.SHINY_CHANCE : o.shinyChance)) { pet.shiny = any(Object.keys(sp.shiny)); return pet; }
    if (!sp.genes) return pet; // most pets roll one of their own skins
    const G = sp.genes, c = pet.colors = {}; c.main = any(G.main);
    for (const k of Object.keys(sp.parts)) if (k !== 'main') c[k] = any(G[k].filter(h => far(h, c.main) > (k === 'iris' ? 120 : 50)));
    return pet;
  };  function glint(r, t) { // a band of light that sweeps across shiny pets once per idle loop
    const { width: W, height: H, data: D } = r, x0 = ((t * 2.1 / Math.PI / 2) % 1) * 190 - 30;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = x + y * .6 - x0; if (r.slots[i] !== 'pet' || !D[i * 4 + 3] || !(d > 0 && d < 5 || d > 7 && d < 9)) continue; for (let k = 0; k < 3; k++) D[i * 4 + k] += (255 - D[i * 4 + k]) * .5; }
  }

  // o: view 'front' | 'side', anim 'idle' | 'walk', t seconds, flip (side view faces right), mood, blink, aura
  CT.renderPet = function (pet, o = {}) {
    const sp = PETS[pet.species] || PETS.cat, V = o.view && sp.views && sp.views[o.view] || sp, side = (o.view || sp.native) === 'side', ft = o.fxT === undefined ? o.t || 0 : o.fxT;
    const sh = sp.shiny && sp.shiny[pet.shiny], c = petColors(sp, pet, sh, ft), F = new CT.Frame(STYLE), X = ctx(F, pet, c, o), A = X.A, list = CT.petAccessories(pet.accessories);
    A.side = side; A.eyes = V.anchors.eyes; const u = A.walk && sp.hop ? (A.ph - .2) / .65 : 0; A.hop = u > 0 && u < 1 ? Math.round(Math.sin(u * Math.PI) * 6) : 0; if (A.hop) A.br = 0;
    const each = ph => list.forEach(a => wear(X, a, V.anchors, ph)), top = fn => { A.head = 1; A.n = 0; fn(); A.head = 0; };
    if (V.pre) V.pre(X); if (V.fx) V.fx(X); each('behind'); const head = V.draw(X);
    // species whose head and body are one shape wear neck items on top of it
    if (V.over) { top(head); each('neck'); V.over(X); } else { each('neck'); top(head); }
    // eyes sit under hats
    list.slice().sort((a, b) => (ACC[a.id].slot === 'head') - (ACC[b.id].slot === 'head')).forEach(a => wear(X, a, V.anchors, 'front'));
    const r = F.toRGBA(); r.eyes = A.eyeBox || []; if (A.hop) shift(r, A.hop); else if (A.walk && !side) sway(r, Math.round(A.st(0))); if (sh && o.aura !== false) glint(r, ft); const fx = sh ? 3 : (TIERS[sp.rarity] || TIERS.common).fx; if (fx && o.aura !== false) aura(r, sh ? sh.aura : sp.aura || (fx === 2 ? '#c58bff' : '#7fc4ff'), ft, !!sh, fx); if (o.flip && side) mirror(r); return r;
  };
  // the patterns that visibly change a given pet (a duck has no legs to put socks on)
  const fits = {};
  CT.petPatternsFor = species => fits[species] || (fits[species] = Object.keys(PATTERNS).filter(p => { if (p === 'solid') return true; const q = { species, colors: { main: '#e0a060', second: '#402060', belly: '#ffffff' } }; return ['front', 'side'].every(view => { const a = CT.renderPet({ ...q, pattern: 'solid' }, { view, aura: false }).data, b = CT.renderPet({ ...q, pattern: p }, { view, aura: false }).data; let n = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 2] !== b[i + 2]) n++; return n > 14; }); }));
  function shift(r, n) { const { width: W, height: H, data: D, slots: S } = r, m = n * W; D.copyWithin(0, m * 4); D.fill(0, (H - n) * W * 4); for (let i = 0; i < W * H; i++) S[i] = i + m < W * H ? S[i + m] : null; }
  function sway(r, n) { if (!n) return; const { width: W, height: H, slots: S } = r, P = new Uint32Array(r.data.buffer), p = P.slice(), s = S.slice(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = x - n, ok = q >= 0 && q < W; P[y * W + x] = ok ? p[y * W + q] : 0; S[y * W + x] = ok ? s[y * W + q] : null; } }
  function mirror(r) { const { width: W, height: H, slots: S } = r, P = new Uint32Array(r.data.buffer); for (let y = 0; y < H; y++) { P.subarray(y * W, y * W + W).reverse(); const s = S.slice(y * W, y * W + W).reverse(); for (let x = 0; x < W; x++) S[y * W + x] = s[x]; } }
  function aura(r, hex, t, shiny, fx) { // rare: a few twinkles; epic: a thin glow; legendary and shiny: soft halo and drifting sparkles
    const { width: W, height: H, data: D } = r, n = parseInt(hex.slice(1), 16), col = [n >> 16, n >> 8 & 255, n & 255], on = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) on[i] = D[i * 4 + 3] ? 1 : 0; const pulse = .5 + .5 * Math.sin(t * 2.1);
    if (fx > 1) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (on[i] || y > STYLE.ground - 1) continue; let d = 9; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < H && on[Y * W + X]) d = Math.min(d, Math.hypot(a, b)); } if (d <= 1.01) D.set([...col, fx === 2 ? 70 + Math.round(pulse * 60) : 190], i * 4); else if (d <= 2.01 && fx > 2) D.set([...col, 55 + Math.round(pulse * 45)], i * 4); }
    [[10, 30, 0], [78, 26, 1.1], ...(fx < 2 ? [] : [[6, 56, 2.3]]), ...(fx < 3 ? [] : [ [82, 50, 3.1], [20, 14, 4.2], [67, 12, 5.2]]), ...(shiny ? [[34, 18, .6], [84, 38, 1.8], [4, 42, 3.6], [52, 34, 2.8], [3, 72, 5]] : [])].forEach(([x, y, p]) => { const s = Math.sin(t * 2.1 + p), yy = y - Math.round(((t * 2.1 / Math.PI / 2 * 3 + p) % 3)); if (s < -.2) return; const pts = s > .5 ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0, 2], [0, -2], [2, 0], [-2, 0]] : [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]; for (const [a, b] of pts) { const X = x + a, Y = yy + b, i = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || on[i]) continue; D.set(a || b ? [...col, 255] : [255, 255, 255, 255], i * 4); } });
  }
  CT.petPatterns = PATTERNS; CT.petTiers = TIERS; CT.PET_WALK_SECONDS = WALK; CT.PET_IDLE_SECONDS = Math.PI * 2 / 2.1;
  CT._petKit = { at, ears, sit, stand, front, mix, coat, g };
  CT.pets = PETS; CT.petCatalog = ACC; CT.petStyle = STYLE; CT.PET_MAX_ACCESSORIES = MAX; void OFF; void clamp;
})(typeof globalThis !== 'undefined' ? globalThis : window);

// CT modular rig - the second view of every pet, plus skins and shinies.
// pets.js holds each pet's first view. This file adds the other one, so every pet has front and side.
(function (root) {
  const CT = root.CTRig, P = CT.pets, { at, ears, sit, stand, front, mix, g } = CT._petKit;
  const INK = '#2a1538', BLUSH = '#ff9d8a', NOSE = '#e8748c';
  const side = (hx, hy, w, one, ey, nk, bx, by, bw, bb, o = {}) => Object.assign({ head: { x: hx, y: hy, w }, band: { side: 1, x: hx + 7, y: hy, cy: ey + 5 }, eyes: { y: ey, one, s: 3 }, neck: nk, back: { side: 1, x: bx, y: by, w: bw, b: bb } }, o);
  const up = (pts, b) => pts.map(p => [p[0], p[1] + b]);
  const blush = (X, x, y, n = 3) => { for (let i = 0; i < n; i++) X.put(x + i, y, BLUSH); };
  const feet = (X, hex, dx, r, ry, y = 85) => X.sym(s => X.part(hex, L => L.circle(44 + s * dx, y - Math.round(X.A.lf(s > 0 ? .5 : 0) * 3), r, ry), 1));
  // four legs and a body, seen from the side
  function quad(X, o) {
    const { f, h, w = 6, top = 70, legs, sock } = o, hex = legs || o.main, leg = { toe: sock };
    X.leg(hex, f + 5, w - 1, top, .5, { ...leg, far: 1 }); X.leg(hex, h + 5, w - 1, top, 0, { ...leg, far: 1 });
    X.leg(hex, h, w, top, .5, leg);
    X.part(o.main, L => L.poly(o.body), 4, L => { if (o.belly) X.tint(L, o.belly, o.chest || ((x, y) => x < o.body[0][0] + 6 + (74 - y) * .15 && y > 60)); if (o.after) o.after(L); L.line([[h + 1, 66], [h - 2, 71], [h, 77]], 2); });
    X.leg(hex, f, w, top, 0, leg);
  }
  const catBody = [[30, 64], [36, 59], [48, 60.5], [61, 59.5], [68, 63], [69, 71], [63, 76.5], [48, 75.5], [37, 77], [31, 72]];
  const NK = { p: [[27, 62], [34, 66], [43, 58]], d: [32, 67] };
  // side ear: near one in front, far one behind and a little ahead
  function earsSide(X, pts, main, inner, gap = -8) { const b = X.A.br, e = X.A.ear; X.part(main, L => L.poly(up(pts, b).map(p => [p[0] + gap, p[1] + .5]), false), 1, L => L.each((x, y, i) => { if (L.lv[i] > 2) L.lv[i] = 2; }), { cast: 0 }); return () => X.part(main, L => L.poly(up(pts, b).map((p, i) => [p[0], p[1] + (i === 1 ? e : 0)]), false), 1, L => { const yb = Math.min(pts[0][1], pts[2][1]) + b - 3; L.each((x, y, i) => { if (y > yb && L.lv[i] < 3) L.lv[i] = 3; }); if (inner) { const mx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, my = (pts[0][1] + pts[1][1] + pts[2][1]) / 3 + 1 + b; X.tint(L, inner, (x, y) => Math.abs(x - mx) < 2 - Math.abs(y - my) * .25 && Math.abs(y - my) < 4); } }, { cast: 0 }); }

  const V = {
    cat: { anchors: side(31, 39, 6.5, 23.5, 46, NK, 54, 60, 11, 73), draw(X) {
      const { c, A } = X, b = A.br, w = A.wag;
      X.part(c.main, L => L.limb([[65, 66], [73, 61], [76 + w * .6, 51], [72 + w * 1.4, 42]], [3, 2.8, 2.5, 2.2], 0, 2), 1);
      quad(X, { main: c.main, belly: c.belly, body: catBody, f: 33, h: 60 });
      return () => { const near = earsSide(X, [[29, 43], [31, 29], [41, 41]], c.main, '#f58fa5');
        X.part(c.main, L => L.poly(up([[17.5, 53.5], [18.5, 50], [19.5, 45], [23, 40], [29, 37.5], [37, 38], [42.5, 43], [43.5, 52], [39.5, 59], [31, 62], [22, 61], [18, 58]], b)), 3, L => X.tint(L, c.belly, X.oval(22, 57 + b, 6.5, 4.6))); near();
        X.eye('cat', 23, 46 + b, false); X.put(17, 53 + b, NOSE); X.put(18, 53 + b, NOSE); X.put(18, 54 + b, NOSE); X.F.grid(g('M..M .MM.'), 19, 56 + b, { M: [X.F.ramp(INK), 3] }, 'pet'); for (let i = 0; i < 5; i++) { X.put(29 + i, 55 + b - (i >> 2), '#fff4ea', 2); if (i < 4) X.put(29 + i, 58 + b, '#fff4ea', 2); } }; } },
    dog: { anchors: side(32, 40, 7, 24, 47, NK, 54, 60, 11, 73), draw(X) {
      const { c, A } = X, b = A.br, w = A.wag;
      X.part(c.main, L => { L.circle(68 + w * .6, 56, 7, 6.4); L.circle(63 + w * .6, 54, 4); }, 2, L => X.tint(L, c.belly, X.oval(66 + w * .6, 57, 3.6, 3)));
      quad(X, { main: c.main, belly: c.belly, body: [[29, 64], [36, 58], [49, 59.5], [62, 58.5], [69, 63], [69, 71], [63, 77], [49, 75.5], [37, 78], [30, 73]], f: 33, h: 60, w: 7, sock: c.belly });
      return () => { const near = earsSide(X, [[30, 44], [33, 30], [42, 43]], c.main, c.belly);
        X.part(c.main, L => L.poly(up([[15, 54.5], [16, 52], [20, 49], [21.5, 43], [28, 38.5], [38, 39], [43.5, 45], [44.5, 54], [40, 61], [30, 63.5], [20, 62], [15.5, 59]], b)), 3, L => { X.tint(L, c.belly, (x, y) => y > 55 + b - (x > 28 ? (x - 28) * .5 : 0) && x < 39); X.tint(L, c.belly, X.oval(25.5, 44 + b, 2, 1.1)); }); near();
        X.eye('dot', 24, 47 + b); for (const [x, y] of [[15, 52], [16, 52], [17, 52], [15, 53], [16, 53]]) X.put(x, y + b, INK); for (const [x, y] of [[17, 57], [18, 58], [19, 58], [20, 58], [21, 57]]) X.put(x, y + b, INK); if (!A.shut || A.happy) for (const [x, y] of [[18, 59], [19, 59], [18, 60], [19, 60]]) X.put(x, y + b, '#ff7f96'); blush(X, 25, 54 + b); }; } },
    corgi: { anchors: side(31, 43, 7, 23, 50, { p: [[26, 65], [33, 69], [42, 61]], d: [31, 70] }, 55, 60, 12, 73), draw(X) {
      const { c, A } = X, b = A.br;
      X.part(c.main, L => L.circle(70 + A.wag * .5, 62 - Math.abs(A.wag), 3.6), 1); X.leg(c.belly, 39, 5, 74, .5, { far: 1 }); X.leg(c.belly, 63, 5, 74, 0, { far: 1 });
      X.part(c.main, L => L.poly([[27, 66], [34, 60], [50, 59], [64, 60], [71, 65], [71, 74], [63, 78.5], [40, 79.5], [30, 78], [26, 72]]), 4, L => { X.tint(L, c.belly, (x, y) => y > 75 || x < 36 + (y - 62) * .2); X.tint(L, c.belly, X.oval(71, 72, 4, 6)); });
      X.leg(c.belly, 29, 6, 75, 0); X.leg(c.belly, 57, 6, 75, .5);
      return () => { const near = earsSide(X, [[28, 46], [35, 29], [42, 46]], c.main, '#f58fa5');
        X.part(c.main, L => L.poly(up([[14, 57.5], [15, 55], [19.5, 52], [21, 46], [27, 42], [37, 42], [42.5, 48], [43.5, 56], [39, 63], [29, 66], [19, 64.5], [14.5, 62]], b)), 3, L => { X.tint(L, c.belly, (x, y) => y > 58 + b - (x < 20 ? 8 : 0) || (x < 24 && y < 52 + b && x > 19.5 && y > 47 + b)); X.tint(L, c.belly, X.oval(37, 61 + b, 6, 5)); if (c.mark === 'tri') X.tint(L, c.mark3 || '#d9814a', X.oval(32, 57 + b, 3.6, 2.6)); }); near();
        X.eye('dot', 24, 50 + b); for (const [x, y] of [[14, 55], [15, 55], [16, 55], [14, 56], [15, 56]]) X.put(x, y + b, INK); for (const [x, y] of [[16, 60], [17, 61], [18, 61], [19, 61], [20, 60]]) X.put(x, y + b, INK); X.put(17, 62 + b, '#ff7f96'); X.put(18, 62 + b, '#ff7f96'); blush(X, 26, 57 + b); }; } },
    bunny: { anchors: side(27, 52, 6, 26, 57, { p: [[28, 69], [34, 72], [41, 66]], d: [32, 73] }, 55, 65, 10, 77), draw(X) {
      const { c, A } = X, b = A.br, air = A.hop > 1;
      X.part(c.belly, L => L.circle(70, 75 - Math.abs(A.wag) * .5, 4.2), 1);
      X.part(c.main, L => L.poly([[33, 70], [39, 63.5], [52, 62], [63, 65], [69, 73], [68, 81], [61, 85.9], [38, 85.9], [32, 79]]), 4, L => { X.tint(L, c.belly, (x, y) => x < 39 && y > 68); L.line([[55, 70], [50, 76], [52, 83]], 2); L.line([[55, 70], [61, 70]], 2); });
      X.part(c.main, L => air ? L.limb([[56, 81], [64, 84]], [2.6, 1.8], 0, 2) : L.circle(56, 84, 7.5, 2.1), 1); X.part(c.main, L => air ? L.limb([[37, 80], [31, 82]], [2.4, 1.8], 0, 2) : L.circle(35, 84, 4.2, 2.1), 1);
      return () => { const ear = (d, far) => X.part(c.main, L => L.poly(up([[29 + d, 54], [31 + d, 43], [36 + d, 33 + (far ? 1 : A.ear * 2)], [41 + d, 32], [42 + d, 40], [37 + d, 55]], b)), 1, L => far ? L.each((x, y, i) => { if (L.lv[i] > 2) L.lv[i] = 2; }) : X.tint(L, '#f58fa5', (x, y) => Math.abs(x - 36.2 - (46 + b - y) * .28) < 1.5 && y > 37 + b && y < 51 + b), { cast: 0 }); ear(-6, 1);
        X.part(c.main, L => L.poly(up([[17, 62], [19, 57], [24, 52.5], [32, 51], [39, 54], [42, 61], [38, 68], [29, 70.5], [20, 68]], b)), 3, L => X.tint(L, c.belly, X.oval(22, 66 + b, 6.5, 3.4))); ear(0, 0);
        X.eye('big', 24, 56 + b, false, c.iris); X.put(17, 61 + b, '#f2648a'); X.put(18, 61 + b, '#f2648a'); X.put(17, 62 + b, '#f2648a'); X.put(19, 65 + b, INK); X.put(20, 65 + b, INK); X.put(18, 64 + b, INK); blush(X, 27, 63 + b); }; } },
    hamster: { anchors: side(36, 58, 6, 30, 63, { p: [[33, 82], [42, 78], [46, 66]], d: [38, 80] }, 56, 63, 9, 76), over() {}, draw(X) {
      const { c, A } = X, b = A.br; X.part('#f58fa5', L => L.circle(69, 79, 2.6, 1.6), 1);
      for (const [x, q] of [[43, .5], [61, 0], [36, 0], [56, .5]]) X.part('#f58fa5', L => L.circle(x + A.st(q) * 2.4, 85 - Math.round(A.lf(q) * 2), 3.6, 1.8), 1);
      return () => { X.part(c.main, L => L.circle(36, 58 + b, 3.4), 1, L => L.each((x, y, i) => { if (L.lv[i] > 2) L.lv[i] = 2; }), { cast: 0 });
        X.part(c.main, L => L.poly([[23, 72 + b], [26, 65 + b], [33, 59.5 + b], [44, 57 + b], [57, 59 + b], [66, 67], [69, 77], [64, 84.5], [33, 84.5], [25, 78 + b]]), 4, L => { X.tint(L, c.belly, (x, y) => y > 76 + Math.max(0, x - 40) * .12 || ((x - 32) / 8) ** 2 + ((y - 73 - b) / 5) ** 2 < 1); L.line([[44, 58 + b], [52, 59 + b], [60, 63]], 3, X.F.ramp(c.second)); L.line([[44, 59 + b], [52, 60 + b], [60, 64]], 3, X.F.ramp(c.second)); });
        X.part(c.main, L => L.circle(42, 60 + b, 4.2), 1, L => X.tint(L, '#f58fa5', X.oval(42, 60.5 + b, 2.2))); X.eye('bead', 29, 64 + b); X.put(23, 70 + b, '#f2648a'); X.put(24, 70 + b, '#f2648a'); X.put(26, 73 + b, INK); X.put(27, 73 + b, INK); X.put(25, 72 + b, INK); blush(X, 31, 70 + b); if (!A.walk) X.part('#ffa3b5', L => L.circle(31, 79 + b, 2.2, 1.7), 0, null, { cast: 1 }); }; } },
    frog: { anchors: side(43, 61, 5, 33, 56, { p: [[30, 79], [38, 80], [45, 72]], d: [36, 81] }, 56, 66, 9, 76, { band: { side: 1, x: 42, y: 59, cy: 68 } }), over() {}, draw(X) {
      const { c, A } = X, b = A.br, air = A.hop > 1;
      X.part(c.main, L => L.poly([[34, 66], [46, 62], [58, 68], [67, 77], [67, 83], [58, 85.5], [38, 85], [31, 77]]), 3, L => X.tint(L, c.belly, (x, y) => x < 46 && y > 74));
      return () => { X.part(c.main, L => L.circle(27, 60 + b, 4), 1, null, { cast: 0 });
        X.part(c.main, L => { L.poly(up([[21, 69], [23, 64], [29, 60], [42, 60], [49, 65], [47, 73], [38, 77], [27, 76], [22, 73]], b)); L.circle(34, 59 + b, 5.4); }, 3, L => { X.tint(L, c.belly, (x, y) => y > 71 + b && x < 45); L.line([[22, 70 + b], [30, 71.5 + b], [38, 71 + b], [43, 68 + b]], 1); }); X.eye('big', 31, 57 + b, false, c.iris); X.put(23, 65 + b, c.second); blush(X, 37, 68 + b);
        X.part(c.main, L => L.circle(58, 77, 8, 6.4), 2); X.part(c.main, L => air ? L.limb([[58, 81], [70, 85]], [2.8, 1.6], 0, 2) : L.poly([[47, 85.9], [49, 83], [58, 82], [67, 84], [67, 85.9]], false), 1); X.part(c.main, L => { L.limb([[37, 77], air ? [31, 82] : [35, 84]], [2.6, 2], 0, 2); if (!air) L.rect(30, 84, 8, 2); }, 1); }; } },
    axolotl: { anchors: side(27, 57, 6, 23, 60, { p: [[31, 77], [38, 78], [41, 69]], d: [35, 79] }, 54, 67, 9, 77), draw(X) {
      const { c, A } = X, b = A.br, w = A.wag;
      X.part(c.second, L => L.poly([[46, 66], [58, 62], [70, 60 + w], [80, 58 + w], [85, 63 + w], [80, 73 + w], [68, 80], [54, 80]]), 2); X.leg(c.main, 43, 4, 77, .5, { far: 1 }); X.leg(c.main, 61, 4, 77, 0, { far: 1 });
      X.part(c.main, L => L.poly([[34, 66], [48, 66], [62, 68], [74, 65 + w], [80, 64 + w], [74, 72 + w], [64, 80], [48, 82], [36, 80]]), 3, L => X.tint(L, c.belly, (x, y) => y > 78 && x < 62)); X.leg(c.main, 36, 5, 77, 0); X.leg(c.main, 55, 5, 77, .5);
      return () => { for (const [x, y, i] of [[44, 48, 0], [52, 54, 1], [53, 63, 2]]) X.part(c.second, L => { const v = y + b + (i - 1) * w * .5; L.limb([[37, 62 + b + i * 2], [x - 4, v + 3], [x, v]], [2.2, 2, 1], 0, 2); for (let k = 0; k < 3; k++) { const q = .45 + k * .22; L.circle(37 + (x - 37) * q, 62 + (v - b - 62) * q + b - 2.2, 1.1, 1.9); } }, 1, null, { cast: 0 });
        X.part(c.main, L => L.poly(up([[14, 69], [16, 62], [23, 57], [33, 57], [40, 63], [40, 71], [34, 77], [22, 77], [15.5, 74]], b)), 3, L => { X.tint(L, c.belly, (x, y) => y > 73 + b); L.line([[16, 70 + b], [21, 72.5 + b], [27, 71 + b], [29, 69 + b]], 1); }); X.eye('bead', 22, 63 + b); X.put(15, 67 + b, c.second); blush(X, 26, 67 + b); }; } },
    redpanda: { anchors: side(32, 40, 7, 23.5, 47, NK, 53, 60, 11, 73), draw(X) {
      const { c, A } = X, b = A.br, w = A.wag;
      X.part(c.main, L => L.limb([[65, 67], [74, 70], [81 + w * .5, 64], [81 + w, 52]], [4, 5.2, 5.2, 3.4], 0, 2), 2, L => X.tint(L, c.belly, (x, y) => Math.floor((x * .7 - y * .7 + 60) / 4.5) % 2 === 0));
      quad(X, { main: c.main, belly: c.second, legs: c.second, body: catBody, f: 33, h: 60, chest: (x, y) => y > 71 || (x < 37 && y > 62) });
      return () => { const near = earsSide(X, [[30, 45], [35, 31], [43, 42]], c.belly, c.second);
        X.part(c.main, L => L.poly(up([[16, 55], [17, 52], [20, 49], [21, 44], [27, 39], [38, 39], [43.5, 45], [44.5, 54], [40, 61], [30, 63], [20, 61.5], [16.5, 59]], b)), 3, L => { X.tint(L, c.belly, (x, y) => x < 22.5 && y > 50 + b); X.tint(L, c.belly, X.oval(37, 54 + b, 4.6, 5)); X.tint(L, c.belly, X.oval(26, 43.5 + b, 2.6, 1.5)); X.tint(L, c.second, (x, y) => y > 52 + b && y < 59 + b && Math.abs(x - 26.5 - (y - 51 - b) * .4) < 1.1); X.tint(L, c.second, (x, y) => y > 59.5 + b && x < 36); }); near();
        X.eye('dot', 23, 47 + b); for (const [x, y] of [[16, 52], [17, 52], [16, 53], [17, 53], [18, 52]]) X.put(x, y + b, INK); for (const [x, y] of [[18, 57], [19, 58], [20, 58], [21, 57]]) X.put(x, y + b, INK); }; } },
    meowl: { anchors: side(38, 31, 8, 31, 41, { p: [[30, 56], [38, 61], [53, 55]], d: [35, 62] }, 57, 60, 9, 78), draw(X) {
      const { c, A } = X, b = A.br, r2 = X.F.ramp(c.second), w = A.wag;
      X.part(c.main, L => L.limb([[57, 78], [68, 80], [76 + w, 71], [73 + w * 2, 60]], [3.4, 3.2, 2.8, 2.4], 0, 2), 1, L => X.tint(L, c.second, (x, y) => Math.floor(y + x * .3) % 7 < 3));
      for (const [x0, q] of [[47, .5], [39, 0]]) X.part('#ffb02e', L => { const x = x0 + Math.round(A.st(q) * 5), u = Math.round(A.lf(q) * 3); for (const d of [-4, -1, 2]) L.limb([[x0, 80 - u], [x + d, 85 - u]], [1.5, 1.3], 0, 2); }, 0, null, { cast: 0 });
      X.part(c.main, L => L.poly([[31, 54], [27, 65], [29, 76], [37, 83], [49, 83], [60, 78], [62, 66], [57, 54]]), 4, L => { X.tint(L, c.belly, X.oval(32, 69, 9, 14)); for (let y = 62, n = 0; y < 81; y += 4, n++) for (let x = 29 + (n & 1) * 3; x < 39; x += 6) { L.px(x, y, 3, r2); L.px(x + 1, y + 1, 3, r2); L.px(x + 2, y, 3, r2); } });
      X.part(c.main, L => L.poly([[42, 57], [51, 56], [59, 63], [64 + Math.abs(w) * .6, 80], [55, 77], [46, 70]]), 2, L => { X.tint(L, c.second, (x, y) => y > 71 || (Math.floor(y) % 5 === 0 && y > 59)); L.line([[53, 72], [58, 78]], 1); });
      return () => { const near = earsSide(X, [[36, 34], [45, 16], [53, 35]], c.main, '#f58fa5', -12);
        X.part(c.main, L => { L.poly(up([[20.5, 50], [22, 46.5], [23, 38], [27, 31], [36, 27.5], [50, 27.5], [58, 35], [59, 47], [53, 55], [42, 58], [29, 57], [21.5, 54.5]], b)); L.poly(up([[42, 47], [49, 53], [44, 53], [45, 58], [36, 57]], b), false); }, 3, L => {
          const lit = mix(c.main, c.belly, .42); X.tint(L, lit, (x, y) => x < 41 && ((x - 31) / 9) ** 2 + ((y - 44 - b + (x - 31) * .25) / 7) ** 2 < 1); X.tint(L, c.belly, X.oval(25, 52.5 + b, 6, 4)); for (const x of [27, 31, 35]) for (const i of [0, 1]) L.line([[x + i, 27 + b], [x + i, (x === 31 ? 36 : 34) + b]], 3, r2); for (const y of [44, 48]) L.line([[51, y + b], [58, y + b]], 3, r2); }); near();
        X.eye('meowl', 28, 40 + b); X.put(20, 49 + b, '#f2648a'); X.put(21, 49 + b, '#f2648a'); X.put(21, 50 + b, '#f2648a'); X.F.grid(g('M..M .MM.'), 22, 53 + b, { M: [X.F.ramp(INK), 3] }, 'pet'); for (let i = 0; i < 5; i++) { X.put(31 + i, 52 + b - (i >> 2), '#fff4ea', 3); if (i < 4) X.put(31 + i, 54 + b, '#fff4ea', 3); } }; } },
    kitsune: { anchors: side(32, 41, 6.5, 24, 48, NK, 52, 60, 10, 73), pre(X) {
      const { c, A } = X, T = [[-30, 47], [82, 17], [-8, 48], [62, 22], [15, 46], [37, 36]], tw = mix(c.main, '#b49ae6', .4), td = mix(c.second, '#9a7ae0', .5);
      T.forEach(([a, r], i) => { const w = Math.sin(A.t * 2.1 + i) * 2.4, q = (a + w) * Math.PI / 180, dx = Math.sin(q), dy = -Math.cos(q), dk = a > 5; X.part(dk ? td : tw, L => L.limb([[62, 70], [62 + dx * r * .4, 70 + dy * r * .36], [62 + dx * r * .78, 70 + dy * r * .74], [62 + dx * r * .98, 70 + dy * r * 1.02]], [2, 3.8, 5.2, .8], 0, 2), 2, L => { X.tint(L, dk ? c.main : c.second, (x, y) => Math.hypot(x - 62, y - 70) > r * .86 + (Math.floor(x + y) % 3) * .7); L.line([[62 + dx * r * .5, 70 + dy * r * .46], [62 + dx * r * .76, 70 + dy * r * .72]], 2); }); });
    }, draw(X) {
      const { c, A } = X, b = A.br, S = (x, y) => x > 49 + Math.sin((y - 58) / 20 * Math.PI * 2) * 4;
      X.leg(c.main, 38, 4, 70, .5, { far: 1 }); X.leg(c.second, 64, 4, 70, 0, { far: 1 }); X.leg(c.second, 60, 5, 70, .5);
      X.part(c.main, L => L.poly([[30, 63], [36, 58.5], [48, 60], [60, 59.5], [67, 63], [68, 70], [62, 75], [48, 74], [37, 76], [31, 71]]), 4, L => { X.tint(L, c.second, S); X.tint(L, c.second, X.oval(40, 67, 1.7)); X.tint(L, c.main, X.oval(59, 67, 1.7)); }); X.leg(c.main, 33, 5, 70, 0);
      return () => { const near = earsSide(X, [[30, 45], [35, 27], [42, 45]], c.second, c.belly);
        X.part(c.main, L => L.poly(up([[13, 57.5], [17, 53.5], [20, 50], [22, 44], [28, 40], [37, 40.5], [42.5, 46], [43.5, 54], [39, 60], [30, 63], [20, 61.5], [14, 59.5]], b)), 3, L => { X.tint(L, c.second, (x, y) => x > 33 + Math.sin((y - 41 - b) / 20 * Math.PI * 2) * 2.5); X.tint(L, c.second, X.oval(28, 45 + b, 1.4)); L.line([[25, 56 + b], [31, 55 + b]], 3, X.F.ramp('#ff5f8f')); L.line([[26, 58 + b], [31, 57.5 + b]], 3, X.F.ramp('#ff5f8f')); L.line([[16, 59 + b], [20, 60 + b], [22, 59 + b]], 1); }); near();
        X.eye('fox', 22, 48 + b, false, c.iris); X.put(13, 56 + b, c.belly); X.put(14, 56 + b, c.belly); X.put(13, 57 + b, c.belly); }; },
      fx(X) { const { c, A } = X; for (const s of [-1, 1]) { const a = A.t * 2.1 + (s > 0 ? 0 : Math.PI), x = s < 0 ? 12 + Math.cos(a) * 2 : 66 + Math.cos(a) * 2, y = (s < 0 ? 30 : 13) + Math.sin(a) * 3; X.part(s < 0 ? c.second : c.main, L => L.circle(x, y, 3.2), 1, L => X.tint(L, s < 0 ? c.main : c.second, X.oval(x, y, 1.1)), { cast: 0 }); } } }
  };

  const F = {
    corgi: { anchors: front(46, 13, 53, 4, 3, { neck: { p: [[36, 65], [44, 69], [52, 65]], d: [44, 70] }, back: { x: 44, y: 66, w: 13, b: 80 } }), draw(X) {
      const { c, A } = X, b = A.br, foot = (dx, t, q, w) => X.sym(s => X.part(c.belly, L => { const u = Math.round(A.lf(q + (s > 0 ? .5 : 0)) * 3); L.rect(44 + s * dx - w / 2, t, w, 86 - t - u); L.rect(44 + s * dx - w / 2 - 1, 83 - u, w + 2, 3); }, 1));
      foot(10.5, 74, .5, 5); X.part(c.main, L => L.poly([[33, 61], [29, 69], [31, 78], [38, 81], [50, 81], [57, 78], [59, 69], [55, 61]]), 4, L => X.tint(L, c.belly, X.oval(44, 71, 9, 12))); foot(5.5, 74, 0, 6);
      return () => { X.sym(s => X.part(c.main, L => L.poly([[44 + s * 4, 49 + b], [44 + s * 9, 37 + b + A.ear], [44 + s * 12.5, 36 + b + A.ear], [44 + s * 13.8, 52 + b]]), 1, L => X.tint(L, '#f58fa5', X.oval(44 + s * 10.4, 44 + b, 1.8, 5)))); X.part(c.main, L => L.poly(up([[31, 55], [34, 48], [40, 45.5], [48, 45.5], [54, 48], [57, 55], [52, 62], [44, 66], [36, 62]], b)), 3, L => { X.tint(L, c.belly, X.oval(44, 62 + b, 8, 6)); X.tint(L, c.belly, (x, y) => Math.abs(x - 44) < 1.2 + (y - 47 - b) * .12); if (c.mark === 'tri') X.sym(s => X.tint(L, c.mark3 || '#d9814a', X.oval(44 + s * 9, 59 + b, 4, 4))); });
        X.eyes('dot', 4, 53 + b); X.muzzle(58 + b, INK, 1); X.put(43, 62 + b, '#ff7f96'); X.put(44, 62 + b, '#ff7f96'); }; } },
    capybara: { anchors: front(37, 11, 44, 7, 3, { neck: { p: [[32, 63], [44, 68], [56, 63]], d: [44, 69] }, back: { x: 44, y: 60, w: 16, b: 80 } }), draw(X) {
      const { c, A } = X, b = A.br, foot = (dx, t, q, w, far) => X.sym(s => X.part(far ? c.second : c.main, L => { const u = Math.round(A.lf(q + (s > 0 ? .5 : 0)) * 3); L.rect(44 + s * dx - w / 2, t, w, 86 - t - u); L.rect(44 + s * dx - w / 2 - .5, 83 - u, w + 1, 3); }, 1, L => X.tint(L, c.second, (x, y) => y > 82 - A.lf(q + (s > 0 ? .5 : 0)) * 3)));
      foot(15, 74, .5, 6, 1); X.part(c.main, L => L.poly([[30, 56], [25, 64], [24, 74], [30, 80], [58, 80], [64, 74], [63, 64], [58, 56]]), 5, L => { X.tint(L, c.belly, X.oval(44, 79, 12, 4)); for (const [x, y] of [[29, 66], [32, 72], [57, 64], [54, 71], [60, 70]]) L.line([[x, y], [x + 1, y + 2]], 2); }); foot(8, 73, 0, 8);
      return () => { X.sym(s => X.part(c.second, L => L.circle(44 + s * 10, 39 + b + A.ear, 3.2), 1, L => X.tint(L, '#e8907a', X.oval(44 + s * 10, 39.5 + b, 1.5)), { cast: 0 })); X.part(c.main, L => L.poly(up([[33, 42], [37, 37], [51, 37], [55, 42], [57, 52], [56, 61], [50, 65], [38, 65], [32, 61], [31, 52]], b)), 4, L => { X.tint(L, c.second, X.oval(44, 52 + b, 8, 5)); X.tint(L, c.belly, (x, y) => y > 60 + b); L.line([[36, 59 + b], [40, 60.5 + b], [44, 59.5 + b], [48, 60.5 + b], [52, 59 + b]], 1); L.line([[43.5, 55 + b], [43.5, 59 + b]], 1); });
        X.sym(s => { for (const [x, y] of [[4, 51], [5, 51], [4, 52]]) X.put(44 + s * x - (s < 0 ? 1 : 0), y + b, INK); }); X.eyes('lazy', 8, 45 + b); X.sym(s => { for (let i = 0; i < 3; i++) X.put(44 + s * (9 + i) - (s < 0 ? 1 : 0), 49 + b, BLUSH); }); }; } },
    parrot: { anchors: front(36, 11, 42, 6, 2, { neck: { p: [[35, 55], [44, 58], [53, 55]], d: [44, 59] }, back: { x: 44, y: 57, w: 13, b: 78 } }), draw(X) {
      const { c, A } = X, b = A.br, f = Math.abs(A.wag);
      X.part(c.belly, L => L.poly([[40, 76], [48, 76], [49, 86], [44, 87], [39, 86]]), 1, L => X.tint(L, c.main, (x, y) => Math.abs(x - 44) < 1.5), { cast: 0 });
      X.sym(s => { const u = Math.round(A.lf(s > 0 ? .5 : 0) * 3); X.part('#6b5b7a', L => { L.rect(44 + s * 6 - 1, 78, 2, 7 - u); L.rect(44 + s * 6 - 3, 84 - u, 6, 2); }, 0, null, { cast: 0 }); });
      X.part(c.main, L => L.poly([[35, 50], [31, 60], [33, 73], [39, 81], [49, 81], [55, 73], [57, 60], [53, 50]]), 4);
      X.sym(s => X.part(c.main, L => L.poly(at(s, [[9, 53], [14 + f * .5, 60], [15 + f, 70], [11 + f * .5, 80], [8, 72], [7.5, 62]])), 1, L => { X.tint(L, c.second, (x, y) => y > 62 && y < 69); X.tint(L, c.belly, (x, y) => y >= 69); L.line(at(s, [[11, 70], [11.5, 78]]), 1); }));
      return () => { X.part(c.main, L => L.circle(44, 45 + b, 11, 9.8), 3, L => X.sym(s => { X.tint(L, '#fff3e8', X.oval(44 + s * 7.6, 45 + b, 3, 4.4)); for (const y of [46, 48]) L.line(at(s, [[6, y + b], [8.5, y + b]]), 3, X.F.ramp(c.main)); })); X.part('#3a2348', L => L.poly(up([[39.5, 43], [44, 40.5], [48.5, 43], [48, 49], [44, 54], [40, 49]], b)), 1, L => X.tint(L, '#fff0dc', (x, y) => y < 48.5 + b)); X.eyes('bead', 5.5, 42 + b); }; } },
    duck: { anchors: front(43, 9, 48, 4, 2, { neck: { p: [[36, 65], [44, 69], [52, 65]], d: [44, 70] }, back: { x: 44, y: 63, w: 15, b: 79 } }), draw(X) {
      const { c, A } = X, b = A.br; X.sym(s => { const u = Math.round(A.lf(s > 0 ? .5 : 0) * 3), x = 44 + s * 6; X.part('#ff8a2b', L => { L.rect(x - 1, 79, 2, 5 - u); L.poly([[x - 4.5, 86 - u], [x - 1, 82 - u], [x + 1, 82 - u], [x + 4.5, 86 - u]], false); }, 0, null, { cast: 0 }); });
      X.part(c.main, L => L.poly([[36, 60], [30, 66], [28, 74], [34, 82], [54, 82], [60, 74], [58, 66], [52, 60]]), 4, L => { if (c.mark) X.tint(L, '#7a3f3a', (x, y) => y < 74 && Math.abs(x - 44) < 10); else X.tint(L, c.belly, X.oval(44, 77, 8, 6.5)); });
      X.sym(s => X.part(c.second, L => L.poly(at(s, [[11, 64], [16 + Math.abs(A.wag) * .5, 68], [17 + Math.abs(A.wag) * .5, 75], [12, 80], [10, 72]])), 1, L => { if (c.mark) { X.tint(L, c.belly, () => 1); X.tint(L, '#4a5fd8', (x, y) => y > 72 && y < 76); } }));
      return () => { const hc = c.mark ? c.second : c.main; X.part(hc, L => L.poly(up([[35.5, 51], [38, 45], [44, 42.5], [50, 45], [52.5, 51], [51, 57], [50, 64], [38, 64], [37, 57]], b)), 3, L => { if (c.mark) X.tint(L, '#fff4ea', (x, y) => y > 61 + b); }); X.part('#ff8a2b', L => L.poly(up([[38, 54.5], [41, 52], [47, 52], [50, 54.5], [47, 58], [41, 58]], b)), 1, L => { L.line([[39, 55.5 + b], [44, 56.5 + b], [49, 55.5 + b]], 1); }); X.eyes('bead', 3.5, 48 + b); X.sym(s => { for (let i = 0; i < 2; i++) X.put(44 + s * (6 + i) - (s < 0 ? 1 : 0), 53 + b, BLUSH); }); }; } },
    turtle: { anchors: front(57, 9, 60, 3.5, 2, { head: { x: 44, y: 57, w: 6 }, neck: { p: [[36, 73], [44, 76], [52, 73]], d: [44, 77] }, back: { x: 44, y: 58, w: 17, b: 76 } }), draw(X) {
      const { c, A } = X, b = A.br; X.sym(s => X.part(c.main, L => { const u = Math.round(A.lf(s > 0 ? .5 : 0) * 3); L.rect(44 + s * 14 - 4, 75, 8, 11 - u); L.rect(44 + s * 14 - 5, 83 - u, 10, 3); }, 1));
      X.part(c.second, L => L.poly([[23, 76], [25, 63], [33, 51], [44, 46.5], [55, 51], [63, 63], [65, 76]]), 5, L => { const r = X.F.ramp(c.line); L.line([[36, 50], [38, 58], [50, 58], [52, 50]], 3, r, false); X.sym(s => { L.line(at(s, [[6, 58], [12, 66], [20, 64]]), 3, r, false); L.line(at(s, [[12, 66], [12, 76]]), 3, r, false); }); });
      X.part(c.belly, L => L.poly([[21, 75], [44, 73.5], [67, 75], [64, 80], [44, 81.5], [24, 80]]), 2);
      return () => { X.part(c.main, L => L.poly(up([[34, 65], [37, 58.5], [44, 56], [51, 58.5], [54, 65], [51, 72], [44, 74.5], [37, 72]], b)), 2, L => { X.tint(L, c.belly, (x, y) => y > 71.5 + b); L.line([[39, 67 + b], [41.5, 69 + b], [44, 69.5 + b], [46.5, 69 + b], [49, 67 + b]], 1); }); X.eyes('dot', 3, 61 + b); X.sym(s => { for (let i = 0; i < 2; i++) X.put(44 + s * (6.5 + i) - (s < 0 ? 1 : 0), 66 + b, BLUSH); }); }; } },
    hedgehog: { anchors: front(58, 13, 67, 4, 3, { head: { x: 44, y: 60, w: 7 }, neck: { p: [[35, 79], [44, 81], [53, 79]], d: [44, 80] }, back: { x: 44, y: 63, w: 17, b: 82 } }), over() {}, draw(X) {
      const { c, A } = X, b = A.br; feet(X, c.main, 7, 4, 2, 84.5);
      X.part(c.second, L => { for (let i = 0; i <= 18; i++) { const a = Math.PI * (.9 + i / 18 * 1.2), x = 44 + Math.cos(a) * 18, y = 71 + Math.sin(a) * 16, t = [-Math.sin(a), Math.cos(a)]; L.poly([[x + t[0] * 2.6, y + t[1] * 2.6], [x + Math.cos(a) * 3.6, y + Math.sin(a) * 3.6], [x - t[0] * 2.6, y - t[1] * 2.6], [44, 71]], false); } L.circle(44, 70, 18.4, 15); }, 5, L => { for (let y = 58; y < 82; y += 5) for (let x = 27 + (y % 2) * 3; x < 62; x += 6) L.line([[x, y], [x + (x < 44 ? -1 : 1), y - 3]], 2); });
      return () => { X.sym(s => X.part(c.main, L => L.circle(44 + s * 10.5, 65 + b + A.ear, 3.4), 1, L => X.tint(L, '#f58fa5', X.oval(44 + s * 10.5, 65.5 + b, 1.7)))); X.part(c.main, L => L.poly(up([[31, 74], [34, 67], [40, 65.5], [44, 67.5], [48, 65.5], [54, 67], [57, 74], [53, 81], [44, 84], [35, 81]], b * .6)), 3, L => X.tint(L, c.belly, X.oval(44, 79 + b, 8, 4))); X.eyes('dot', 4, 69 + b); X.part(INK, L => L.circle(44, 75 + b, 1.9, 1.5), 0, null, { cast: 0 }); X.F.grid(g('M.MM.M .M..M.'), 41, 77 + b, { M: [X.F.ramp(INK), 3] }, 'pet'); X.sym(s => { for (let i = 0; i < 2; i++) X.put(44 + s * (8 + i) - (s < 0 ? 1 : 0), 75 + b, BLUSH); }); }; } },
  };
  for (const id in P) { const self = P[id], nat = V[id] && !F[id] ? 'front' : 'side', other = nat === 'front' ? V[id] : F[id]; self.native = nat; self.views = { front: nat === 'front' ? self : other, side: nat === 'front' ? other : self }; }
  P.corgi.views.side = V.corgi; P.bunny.hop = P.frog.hop = true;

  // ---------- skins: colours plus a pattern. Add a line here to add a skin. ----------
  // [main, second (pattern colour), belly, pattern, extra]
  const sk = ([main, second, belly, pattern = 'solid', x]) => Object.assign({ main, second, belly, pattern, pat: second }, x);
  const SKINS = {
    cat: { tabby: ['#f0893e', '#b8502c', '#ffe9cf', 'stripes', { iris: '#8fd14f', name: 'Orange tabby' }], tuxedo: ['#3a2c58', '#6a5a8f', '#fff4ea', 'tuxedo', { iris: '#ffd34d' }], calico: ['#fff1e2', '#e8793a', '#fff1e2', 'patches', { iris: '#5fc4e8' }], siamese: ['#f3dcc0', '#6b4048', '#fff1e2', 'points', { iris: '#5fb8ff' }], smoke: ['#8f8bb5', '#625c90', '#d9d4ee', 'stripes', { iris: '#ffc94d', name: 'Grey tabby' }], brown: ['#a3744f', '#5f3d3a', '#f3d9b8', 'stripes', { iris: '#a8d957', name: 'Brown tabby' }], midnight: ['#33264f', '#5a4a80', '#46366a', 'solid', { iris: '#ffd34d', name: 'Black' }], snow: ['#fff6f0', '#e6d9ee', '#ffffff', 'solid', { iris: '#5fb8ff', name: 'White' }], bengal: ['#e8a85a', '#7a4030', '#fff0d4', 'rosettes', { iris: '#5fd08f' }], tortie: ['#5a3a48', '#d9763a', '#8a5a50', 'patches', { iris: '#ffc94d', pat2: '#e8a860', name: 'Tortoiseshell' }] },
    dog: { red: ['#ee8f3f', '#c8642f', '#fff0dc', 'solid', { name: 'Red shiba' }], black: ['#3f3058', '#e09a5a', '#fff0dc', 'solid', { name: 'Black and tan' }], cream: ['#fbe0bd', '#e6b98c', '#fffaf2'], sesame: ['#c98a58', '#5a4048', '#fff0dc', 'saddle'], husky: ['#a9b0cf', '#5a5f8a', '#ffffff', 'saddle'], dalmatian: ['#fff8f2', '#3a2c50', '#ffffff', 'spots'], brindle: ['#a3683f', '#5a3438', '#f3d9b8', 'stripes'], cocoa: ['#7a4a40', '#4f2f38', '#d9a982', 'socks'] },
    corgi: { pembroke: ['#e8863b', '#c45f2c', '#fff3e2'], tricolor: ['#46315a', '#d9814a', '#fff3e2', 'solid', { mark: 'tri' }], merle: ['#8a93b8', '#4d4b78', '#fff3e2', 'spots', { name: 'Blue merle' }], sable: ['#c9803f', '#6b4040', '#fff3e2', 'saddle'], fawn: ['#f0c48a', '#cf935a', '#fffaf0'], brindle: ['#8f5a40', '#4f3038', '#fff3e2', 'stripes'] },
    capybara: { classic: ['#b8733f', '#8a4a34', '#d99a5e'], golden: ['#e8b04d', '#b87a35', '#ffd98c'], cocoa: ['#7a4a4a', '#563040', '#a3685c'], ash: ['#9a8fa8', '#665a7a', '#c9bfd6'], piebald: ['#c98a58', '#fff0dc', '#f0c894', 'patches', { pat2: '#fff0dc', nosey: 1 }], watermelon: ['#5fae4a', '#2f7a48', '#ff7f86', 'stripes'] },
    bunny: { snow: ['#fff3f0', '#f3c6d0', '#ffffff', 'solid', { iris: '#e2476f', name: 'White' }], dutch: ['#5b4468', '#3f2c50', '#fff4ea', 'tuxedo', { iris: '#ffc94d' }], honey: ['#e0a468', '#b87648', '#ffe9cf', 'solid', { iris: '#7a4a35' }], himalayan: ['#fff3ec', '#5f4458', '#ffffff', 'points', { iris: '#e2476f' }], harlequin: ['#f0a860', '#4a3560', '#ffe9cf', 'patches', { iris: '#7a4a35' }], rex: ['#fff6f0', '#6b4a5c', '#ffffff', 'spots', { iris: '#7a4a35', name: 'Spotted rex' }], blue: ['#8f9bc4', '#626c9c', '#d9def3', 'solid', { iris: '#ffc94d' }] },
    hamster: { golden: ['#eda04e', '#c06a35', '#fff3e0'], pearl: ['#cfc9e6', '#8d86b8', '#ffffff'], cream: ['#ffe1b3', '#e0a468', '#fffaf2'], panda: ['#fffaf4', '#3f3058', '#ffffff', 'saddle'], cinnamon: ['#c97a4a', '#8a4838', '#ffe9cf', 'mask'], sable: ['#6b5068', '#45304a', '#e6d0d8', 'socks'], dappled: ['#fff3e6', '#c9803f', '#ffffff', 'patches', { pat2: '#8a5a48' }] },
    parrot: { scarlet: ['#ef3b4f', '#ffc32e', '#2f7fe0'], lagoon: ['#2aa6d8', '#ffc32e', '#3d4fc0'], lime: ['#7ccb4a', '#ffd34d', '#ef4d7a'], hyacinth: ['#4455d0', '#ffd34d', '#2f3a9c'], sunset: ['#ffa93d', '#ff6f5a', '#c9407f'], cockatoo: ['#fff6ee', '#ffe07a', '#e6dcf0'], galah: ['#f28fa8', '#e6dcf0', '#8f8bb5', 'freckles'] },
    duck: { pekin: ['#fffaf0', '#e6ddf0', '#ffffff'], mallard: ['#9c7a68', '#1f8f6b', '#c9b5a8', 'solid', { mark: 'mallard' }], duckling: ['#ffd84d', '#f0a832', '#ffe98c'], rouen: ['#a8744f', '#6b4440', '#d9b08a', 'freckles', { name: 'Brown hen' }], cayuga: ['#2f4a58', '#1f6b62', '#4a6b70'], magpie: ['#fffaf2', '#3f3058', '#ffffff', 'patches', { pat2: '#3f3058' }] },
    turtle: { moss: ['#8ccf5a', '#3f8f6a', '#e8e08a', 'solid', { line: '#2b6658' }], sunset: ['#ffc27a', '#e8583f', '#ffe9a8', 'solid', { line: '#a83250' }], ocean: ['#7fdcd0', '#3d63c8', '#d8f3ff', 'solid', { line: '#2c3f96' }], sakura: ['#ffd0d8', '#f07fa0', '#fff0f0', 'freckles', { line: '#b8487a', pat: '#f07fa0' }], desert: ['#e8c88a', '#a8734a', '#fff0c8', 'spots', { line: '#6b4040' }], box: ['#7a6048', '#4f3f3a', '#ffc94d', 'stripes', { line: '#ffb03d', pat: '#ffc94d', name: 'Box turtle' }] },
    frog: { leaf: ['#6fc84a', '#3f9a4b', '#f3f0a8', 'solid', { iris: '#ffc94d' }], berry: ['#f0446a', '#b02a5a', '#ffd0c2', 'solid', { iris: '#ffe98c' }], dart: ['#3f7cf0', '#2a2a68', '#a8dcff', 'spots', { iris: '#ffe98c', name: 'Blue dart' }], bumblebee: ['#ffd23d', '#33264f', '#fff0a8', 'stripes', { iris: '#e2476f' }], tree: ['#4fc06a', '#ffd34d', '#fff6d8', 'freckles', { iris: '#ef3b4f', name: 'Red-eyed tree' }], toad: ['#a8805a', '#6b4a40', '#e6cfa8', 'spots', { iris: '#ffc94d' }] },
    axolotl: { blush: ['#ffb3c4', '#ef3f78', '#ffe3e6'], midnight: ['#4a4690', '#b23fd0', '#8a86d0'], gold: ['#ffd873', '#ff7a4d', '#fff3c4'], wild: ['#7a7a58', '#b0506a', '#b8b088', 'spots', { pat: '#4f4a48' }], lagoon: ['#7fd8d8', '#3f7fd8', '#d8fff8', 'freckles'], piebald: ['#fff0f0', '#f0608a', '#ffffff', 'patches', { pat: '#5a4f78', pat2: '#5a4f78' }] },
    redpanda: { russet: ['#d9542f', '#4a2340', '#fff0dc'], ash: ['#8f86b0', '#34284f', '#fdf3ff'], rose: ['#f0718a', '#6b2850', '#fff0f0'], honey: ['#f0a848', '#7a4030', '#fff6dc'], panda: ['#fff6f0', '#33264f', '#ffffff', 'solid', { name: 'Giant panda' }], tiger: ['#f08a3a', '#3f2848', '#fff0dc', 'stripes'] },
    hedgehog: { chestnut: ['#f6cfa0', '#7a4a50', '#fff0dc'], snow: ['#fff0ea', '#b5a8d8', '#ffffff'], cinder: ['#e8a878', '#3f2c58', '#ffe3c4'], blueberry: ['#f3d8e0', '#4f63c0', '#fff4f6'], rose: ['#ffe0d0', '#e8708f', '#fff4ea'], masked: ['#f3dcc0', '#5f4a58', '#fff6ea', 'mask'] },
    meowl: { barn: ['#c9854a', '#7a4660', '#fff0dc', 'solid', { iris: '#ffc21f' }], snowy: ['#f4eeff', '#9a8fd0', '#ffffff', 'solid', { iris: '#5fd0ff' }], midnight: ['#4b3a8a', '#2b1f5c', '#b9a6f0', 'solid', { iris: '#ff5fa0' }], tawny: ['#b5643f', '#5f3038', '#ffd9a8', 'spots', { iris: '#ff9a3d' }], tuxedo: ['#3f3058', '#6a5a8f', '#fff4ea', 'tuxedo', { iris: '#8fe06a' }], calico: ['#fff1e2', '#e8793a', '#fffaf2', 'patches', { iris: '#5fc4e8' }] },
    kitsune: { taiji: ['#fff6f0', '#34254f', '#ff5f8f', 'solid', { iris: '#ff5f8f' }], sunmoon: ['#ffcf5c', '#3d3f9c', '#fff6f0', 'solid', { iris: '#5fd0ff', name: 'Sun and moon' }], firewater: ['#ff7f4a', '#2f7fc0', '#fff0c8', 'solid', { iris: '#ffe14d', name: 'Fire and water' }], sakura: ['#ffd0dc', '#8f3f6b', '#fff6f0', 'solid', { iris: '#e2476f' }], jade: ['#d8f3d0', '#1f7a6b', '#ffd75e', 'solid', { iris: '#ffc94d' }] }
  };
  const PARTS = { main: 'Main', second: 'Markings', belly: 'Belly' }, IRIS = ['cat', 'bunny', 'frog', 'meowl', 'kitsune'];
  const SH = (m, s, b, i, l) => ({ main: m, second: s, belly: b, iris: i, line: l, pat: s, pat2: b, mark: '' });
  const CYCLE = ['#5ff0c8', '#5fd0ff', '#8f9bff', '#d98aff', '#ff8fd0', '#ffb09a', '#ffe08a', '#a8f09a'];
  function dress(id, skins, iris) { const p = P[id]; p.coats = {}; for (const k in skins) p.coats[k] = sk(skins[k]); p.parts = Object.assign({}, PARTS, iris ? { iris: 'Eyes' } : {}, p.parts);
    p.shiny = { solar: { name: 'Solar', aura: '#ffd34d', colors: SH('#f2b233', '#d9502f', '#fff3c4', '#e8384f', '#8f2f3a') }, eclipse: { name: 'Eclipse', aura: '#ff5f7a', colors: SH('#2f2446', '#ff4f6d', '#a394c8', '#ffe14d', '#8f1f4a') }, aurora: { name: 'Aurora', aura: '#7dffd0', cycle: CYCLE, colors: SH('#3a5fa8', '#5ff0c8', '#d8fff2', '#ffe14d', '#2f4f8f') } }; }
  P.kitsune.parts = { belly: 'Accent' }; P.parrot.parts = { second: 'Wing band', belly: 'Wing tips' }; P.axolotl.parts = { second: 'Gills' }; P.turtle.parts = { second: 'Shell' }; P.hedgehog.parts = { second: 'Quills' };
  for (const id in SKINS) dress(id, SKINS[id], IRIS.includes(id));
  // a whole new pet: { name, rarity, front, side, skins, [parts, iris, aura, hop, genes] }
  function addPet(id, { front: f, side: s, skins, iris, ...info }) { P[id] = Object.assign({}, f, info, { native: 'front', views: { front: f, side: s } }); dress(id, skins, iris); }
  Object.assign(CT._petKit, { side, up, quad, earsSide, blush, addPet });
  void stand; void ears;
})(typeof globalThis !== 'undefined' ? globalThis : window);

// CT modular rig - the Drake, Raccoon, Penguin, Alpaca, Octopus and Phoenix.
// Each pet holds its front view, side view and skins in one block, so this file is the template for new pets.
(function (root) {
  const CT = root.CTRig, { at, sit, front, side, up, quad, earsSide, blush, mix, g, addPet } = CT._petKit;
  const INK = '#2a1538', BLUSH = '#ff9d8a';
  const cheeks = (X, dx, y, n = 3) => X.sym(s => { for (let i = 0; i < n; i++) X.put(44 + s * (dx + i) - (s < 0 ? 1 : 0), y, BLUSH); });
  const smile = (X, x, y, gr = 'M..M .MM.') => X.F.grid(g(gr), x, y, { M: [X.F.ramp(INK), 3] }, 'pet');
  const lift = (X, q, n = 3) => Math.round(X.A.lf(q) * n);
  const dim = (X, L) => L.each((x, y, i) => { if (L.lv[i] > 2) L.lv[i] = 2; });

  // ---------- Drake: one smooth dark shape, wide flat head, big eyes, swept ear fins, twin tail fins ----------
  const finTail = (X, x, y, s = 1) => { for (const k of [-1, 1]) X.part(X.c.second, L => L.poly([[x - .6, y + 2], [x + k * 5 * s, y - 2], [x + k * 7.4 * s, y - 10], [x + k * 3 * s, y - 7.5], [x, y - 3]]), 1, null, { cast: 0 }); };
  addPet('drake', {
    name: 'Drake', rarity: 'legendary', aura: '#7fe0ff', iris: 1, parts: { main: 'Body', second: 'Wings and fins', belly: 'Belly', iris: 'Eyes' },
    skins: {
      midnight: ['#37325e', '#544c8f', '#4b4580', 'solid', { iris: '#b9ee5a' }], pearl: ['#f3effa', '#cfc6ea', '#ffffff', 'solid', { iris: '#4fb4f5' }], ember: ['#8f2f45', '#d9503f', '#b5484f', 'solid', { iris: '#ffd34d' }],
      tide: ['#23688f', '#39a8c0', '#4a95b5', 'solid', { iris: '#ffe07a' }], jade: ['#24735f', '#4fb57a', '#4c9a7c', 'solid', { iris: '#ffc94d' }], orchid: ['#8a4fa8', '#e07fc0', '#ad78c4', 'solid', { iris: '#8ff0d8' }], storm: ['#4d5570', '#7c88a8', '#b5bfd6', 'freckles', { iris: '#ff9a4d' }]
    },
    genes: {
      main: ['#37325e', '#f3effa', '#8f2f45', '#23688f', '#24735f', '#8a4fa8', '#4d5570', '#c9743a', '#2f4fa8', '#5a3a3f'], second: ['#544c8f', '#d9503f', '#39a8c0', '#4fb57a', '#e07fc0', '#ffb84d', '#cfc6ea', '#2f2a50', '#ff7f6a'],
      belly: ['#4b4580', '#ffffff', '#ffd9b0', '#bfe6f0', '#d9c6f5', '#c9e8b0'], iris: ['#b9ee5a', '#4fb4f5', '#ffd34d', '#8ff0d8', '#ff7fa0', '#ff9a4d']
    },
    front: {
      anchors: front(39, 15, 47, 4, 3.4, { head: { x: 44, y: 40, w: 7 }, neck: { p: [[35, 62], [44, 66], [53, 62]], d: [44, 67] }, back: { x: 44, y: 65, w: 12, b: 82 } }),
      pre(X) { const { c, A } = X, f = Math.abs(A.wag) * 1.5; X.sym(s => X.part(c.second, L => L.poly(at(s, [[7, 68], [12, 57], [20, 48 - f], [35, 45 - f], [32, 52 - f * .6], [34, 59 - f * .4], [27, 60], [25, 67], [17, 68], [11, 73]])), 3, L => { L.line(at(s, [[9, 65], [13, 57], [21, 49 - f], [33, 46 - f]]), 3, X.F.ramp(c.main)); L.line(at(s, [[15, 57], [27, 59]]), 2); L.line(at(s, [[14, 60], [18, 67]]), 2); })); },
      draw(X) {
        const { c, A } = X, b = A.br, w = A.wag;
        X.part(c.main, L => L.limb([[53, 81], [64, 83.5], [73, 80 + w * .5]], [4.4, 3, 1.8], 0, 2), 1); finTail(X, 74, 79 + w * .5, .9);
        sit(X, { top: 60, sh: 9, hip: 13, w: 7, main: c.main, belly: c.belly, bw: 6, bh: 14 });
        return () => {
          X.sym(s => { X.part(c.main, L => L.poly(up(at(s, [[7, 44], [12, 35 + A.ear], [21, 28 + A.ear], [24.5, 29 + A.ear], [23, 36 + A.ear], [15.5, 47]]), b)), 1, L => L.line(at(s, [[13, 42 + b], [21, 33 + b]]), 3, X.F.ramp(c.second))); X.part(c.main, L => L.poly(up(at(s, [[2, 42], [3.5, 35.5], [6.5, 35], [8, 42]]), b)), 1, null, { cast: 0 }); });
          X.part(c.main, L => L.poly(up([[27.5, 53], [29.5, 45], [36, 40], [44, 39], [52, 40], [58.5, 45], [60.5, 53], [56, 60], [48, 63.5], [40, 63.5], [32, 60]], b)), 4, L => X.tint(L, c.belly, (x, y) => y > 59.5 + b));
          X.eyes('drake', 4, 47 + b); X.sym(s => X.put(44 + s * 1.5 - (s < 0 ? 1 : 0), 55 + b, c.second)); X.F.grid(g('M......M .MMMMMM.'), 40, 57 + b, { M: [X.F.ramp(c.second), 3] }, 'pet');
        };
      }
    },
    side: {
      anchors: side(30, 45, 7, 25, 51, { p: [[33, 69], [41, 70], [47, 61]], d: [38, 71] }, 55, 60, 11, 74), draw(X) {
        const { c, A } = X, b = A.br, w = A.wag, f = Math.abs(w) * 1.5;
        X.leg(c.main, 42, 6, 74, .5, { far: 1 }); X.leg(c.main, 61, 6, 74, 0, { far: 1 });
        X.part(c.main, L => L.limb([[62, 71], [71, 76], [78, 72 + w * .5], [78, 63 + w]], [5.6, 3.8, 2.4, 1.5], 0, 2), 2); finTail(X, 78, 62 + w, .9);
        X.leg(c.main, 56, 7, 74, .5);
        X.part(c.main, L => L.poly([[31, 66], [39, 59.5], [51, 59], [62, 62.5], [69, 69], [66, 77], [52, 80], [38, 79], [31, 74]]), 4, L => { X.tint(L, c.belly, (x, y) => y > 77 - Math.max(0, 40 - x) * .5 && x < 58); L.line([[59, 68], [56, 73], [58, 79]], 2); });
        X.leg(c.main, 34, 7, 74, 0);
        X.part(c.second, L => L.poly([[47, 66], [52, 55 - f], [61, 46 - f * 1.5], [79, 41 - f * 1.5], [74, 48 - f], [77, 55 - f * .6], [68, 57], [66, 64], [57, 68]]), 3, L => { L.line([[49, 63], [53, 56 - f], [62, 47 - f * 1.5], [77, 42 - f * 1.5]], 3, X.F.ramp(c.main)); L.line([[55, 57], [71, 55 - f * .6]], 2); L.line([[54, 60], [64, 63]], 2); });
        return () => {
          X.part(c.main, L => L.poly(up([[31, 48], [36, 40], [45, 34], [47, 36], [44, 42], [39, 49]], b)), 1, L => dim(X, L), { cast: 0 });
          X.part(c.main, L => L.poly(up([[15, 60], [16, 54], [20, 48], [28, 43.5], [38, 44], [45, 50], [46, 58], [40, 65], [30, 68], [19, 67], [15.5, 64]], b)), 4, L => { X.tint(L, c.belly, (x, y) => y > 63.5 + b && x < 36); L.line([[16, 62 + b], [21, 63.5 + b], [27, 61 + b]], 3, X.F.ramp(c.second)); });
          X.part(c.main, L => L.poly(up([[25, 46], [27, 39.5], [30, 39], [32, 46]], b)), 1, null, { cast: 0 });
          X.part(c.main, L => L.poly(up([[35, 50], [42, 43 + A.ear], [53, 38 + A.ear], [57, 39 + A.ear], [54, 45 + A.ear], [44, 53]], b)), 1, L => L.line([[41, 49 + b], [52, 42 + b]], 3, X.F.ramp(c.second)), { cast: 0 });
          X.eye('drake', 21, 50 + b); X.put(16, 58 + b, c.second); X.put(17, 57 + b, c.second);
        };
      }
    }
  });

  // ---------- Raccoon ----------
  addPet('raccoon', {
    name: 'Raccoon', rarity: 'rare', iris: 1, skins: { alley: ['#a39bb8', '#40345c', '#f3ebf5', 'solid', { iris: '#ffc94d' }], cinnamon: ['#d98f5a', '#6b3a3f', '#fff0dc', 'solid', { iris: '#8fe06a' }], snow: ['#fff6f2', '#a9a0c4', '#ffffff', 'solid', { iris: '#5fb8ff' }], cocoa: ['#8a6252', '#3f2838', '#e8cdb0', 'solid', { iris: '#ffd34d' }], blossom: ['#f5aabb', '#8f3f6b', '#fff3f0', 'solid', { iris: '#ffe98c' }], ninja: ['#4a4270', '#221a38', '#8f86b8', 'socks', { iris: '#ff6f7f' }] },
    front: {
      anchors: front(39, 14, 47, 4, 3), draw(X) {
        const { c, A } = X, b = A.br;
        X.part(c.main, L => L.limb([[54, 82], [66, 81], [72 + A.wag, 71], [69 + A.wag * 2, 59]], [4.5, 5.6, 5.4, 3.4], 0, 2), 2, L => X.tint(L, c.second, (x, y) => Math.floor((y + x * .35) / 4) % 2 === 0));
        sit(X, { top: 56, sh: 9, hip: 14, main: c.main, belly: c.belly, bw: 6, bh: 11, sock: c.second });
        return () => {
          X.sym(s => X.part(c.main, L => L.circle(44 + s * 10, 39 + b + A.ear, 4.6, 5), 1, L => X.tint(L, c.second, X.oval(44 + s * 10, 40 + b + A.ear, 2.4, 3))));
          X.part(c.main, L => L.poly(up([[28, 52], [32, 43], [38, 39], [50, 39], [56, 43], [60, 52], [53, 57.5], [44, 60], [35, 57.5]], b)), 3, L => {
            X.sym(s => { X.tint(L, c.belly, (x, y) => Math.abs((x - 44) * s - 8) < 6 && Math.abs(y - 44.5 - b - ((x - 44) * s - 5) * .25) < 1.3); X.tint(L, c.second, (x, y) => { const u = (x - 44) * s; return u > 1.5 && u < 15 && Math.abs(y - 49 - b - (u - 4) * .3) < 3.6 - Math.max(0, u - 9) * .3; }); });
            X.tint(L, c.belly, X.oval(44, 55.5 + b, 6, 4)); X.tint(L, c.second, (x, y) => Math.abs(x - 44) < 1 && y < 46 + b);
          });
          X.eyes('big', 4, 47 + b); X.muzzle(53 + b, INK, 1);
        };
      }
    },
    side: {
      anchors: side(32, 40, 7, 24, 47, { p: [[27, 62], [34, 66], [43, 58]], d: [32, 67] }, 53, 60, 11, 73), draw(X) {
        const { c, A } = X, b = A.br, w = A.wag;
        X.part(c.main, L => L.limb([[64, 66], [73, 69], [80 + w * .5, 62], [80 + w, 50]], [4, 5.4, 5.4, 3.2], 0, 2), 2, L => X.tint(L, c.second, (x, y) => Math.floor((x * .7 - y * .7 + 60) / 4) % 2 === 0));
        quad(X, { main: c.main, belly: c.belly, body: [[30, 64], [36, 58.5], [48, 57.5], [61, 58.5], [68, 63], [69, 71], [63, 77], [48, 76.5], [37, 78], [31, 73]], f: 33, h: 60, sock: c.second });
        return () => {
          X.part(c.main, L => L.circle(30, 41 + b, 4), 1, L => dim(X, L), { cast: 0 });
          X.part(c.main, L => L.poly(up([[14.5, 56.5], [16, 53.5], [20, 50], [22, 44], [28, 39.5], [37, 39.5], [43, 44.5], [44.5, 54], [40, 60.5], [30, 62.5], [20, 61], [15, 59]], b)), 3, L => {
            X.tint(L, c.belly, (x, y) => y > 56 + b && x < 34 || x < 22 && y > 52 + b); X.tint(L, c.belly, (x, y) => x > 22 && x < 35 && Math.abs(y - 44.5 - b - (x - 24) * .2) < 1.2); X.tint(L, c.second, (x, y) => x > 19 && x < 39 && Math.abs(y - 50 - b - (x - 24) * .25) < 3.6 - Math.max(0, x - 32) * .3);
          });
          X.part(c.main, L => L.circle(38.5, 40.5 + b + A.ear, 4.6, 5), 1, L => X.tint(L, c.second, X.oval(38, 41.5 + b + A.ear, 2.4, 3)), { cast: 0 });
          X.eye('big', 23, 47 + b); for (const [x, y] of [[14, 54], [15, 54], [16, 54], [14, 55], [15, 55]]) X.put(x, y + b, INK); smile(X, 18, 58 + b);
        };
      }
    }
  });

  // ---------- Penguin ----------
  addPet('penguin', {
    name: 'Penguin', rarity: 'rare', parts: { main: 'Coat', second: 'Beak and feet', belly: 'Belly' },
    skins: { classic: ['#3a4378', '#ff9f2e', '#fff8f0'], emperor: ['#2f2848', '#ffb83d', '#fff0c8', 'solid', { neckband: '#ffc94d' }], chick: ['#a9aecb', '#5a5478', '#f3f0fa', 'solid', { name: 'Grey chick' }], fairy: ['#4f9fd8', '#ff9fb0', '#f0fbff', 'solid', { name: 'Fairy blue' }], cocoa: ['#7a4f48', '#ffb04d', '#fff0dc'], rose: ['#e87f9c', '#ffc94d', '#fff3f0'] },
    front: {
      anchors: front(37, 12, 45, 3, 2, { neck: { p: [[35, 57], [44, 61], [53, 57]], d: [44, 62] }, back: { x: 44, y: 61, w: 14, b: 80 } }), draw(X) {
        const { c, A } = X, b = A.br, f = Math.abs(A.wag);
        X.sym(s => { const u = lift(X, s > 0 ? .5 : 0); X.part(c.second, L => L.poly(at(s, [[2, 86 - u], [3, 82 - u], [10, 82 - u], [13, 86 - u]]), false), 1, null, { cast: 0 }); });
        X.part(c.main, L => L.poly([[35, 51], [30, 60], [28.5, 71], [33, 81], [38, 83.5], [50, 83.5], [55, 81], [59.5, 71], [58, 60], [53, 51]]), 4, L => { X.tint(L, c.belly, X.oval(44, 70, 11, 14.5)); if (c.neckband) X.tint(L, c.neckband, (x, y) => y < 61 && Math.abs(x - 44) < 9 && y > 56); });
        X.sym(s => X.part(c.main, L => L.poly(at(s, [[11, 55], [16 + f, 62], [19 + f * 1.6, 73 - f], [15 + f, 75 - f], [12, 68]])), 2, null, { cast: 1 }));
        return () => {
          X.part(c.main, L => L.poly(up([[31.5, 48], [34, 40], [44, 35.5], [54, 40], [56.5, 48], [53, 55], [44, 58.5], [35, 55]], b)), 3, L => X.sym(s => X.tint(L, c.belly, X.oval(44 + s * 4.6, 49 + b, 5.6, 6))));
          X.eyes('dot', 4, 45 + b); X.part(c.second, L => L.poly(up([[40, 49.5], [44, 48], [48, 49.5], [44, 53.5]], b)), 1, L => L.line([[41, 50.5 + b], [47, 50.5 + b]], 1), { cast: 0 }); cheeks(X, 6.5, 51 + b, 2);
        };
      }
    },
    side: {
      anchors: side(37, 38, 7, 31, 45, { p: [[29, 57], [37, 61], [50, 56]], d: [34, 62] }, 52, 60, 10, 79), draw(X) {
        const { c, A } = X, b = A.br, f = Math.abs(A.wag);
        X.part(c.main, L => L.poly([[54, 75], [66, 82], [64, 84], [52, 84]]), 1, null, { cast: 0 });
        for (const [x0, q] of [[46, .5], [37, 0]]) { const x = x0 + Math.round(A.st(q) * 5), u = lift(X, q); X.part(c.second, L => L.poly([[x - 6, 86 - u], [x - 1, 82 - u], [x + 5, 82 - u], [x + 6, 86 - u]], false), 0, q ? L => dim(X, L) : null, { cast: 0 }); }
        X.part(c.main, L => L.poly([[32, 52], [28, 62], [28, 73], [34, 82], [42, 84], [54, 83], [61, 75], [60, 62], [54, 51]]), 4, L => { X.tint(L, c.belly, X.oval(32, 70, 10, 15)); if (c.neckband) X.tint(L, c.neckband, (x, y) => y < 62 && x < 42 && y > 57); });
        X.part(c.main, L => L.poly([[41, 58], [46, 57], [50, 66], [51 + f * 1.5, 77 - f], [46 + f, 77 - f], [41, 68]]), 1, L => L.line([[41, 60], [41, 68], [46 + f, 77 - f]], 1), { cast: 1 });
        return () => {
          X.part(c.main, L => L.poly(up([[25, 49], [27, 42], [33, 37.5], [43, 37], [51, 42], [53, 50], [49, 57], [38, 59], [28, 56]], b)), 3, L => X.tint(L, c.belly, X.oval(31.5, 50 + b, 7, 6.4)));
          X.part(c.second, L => L.poly(up([[27, 48], [21, 50], [16.5, 53.5], [21, 54], [27, 53.5]], b)), 1, L => L.line([[19, 52.6 + b], [26, 51.6 + b]], 1), { cast: 0 }); X.eye('dot', 31, 45 + b); blush(X, 33, 52 + b);
        };
      }
    }
  });

  // ---------- Alpaca ----------
  addPet('alpaca', {
    name: 'Alpaca', rarity: 'epic', parts: { main: 'Wool', second: 'Hooves and ears', belly: 'Face' },
    skins: { cream: ['#fff0dc', '#b87f68', '#ffe0c4'], caramel: ['#d9975a', '#7a4440', '#f5cfa0'], cocoa: ['#7d5248', '#452c3c', '#c99a80'], silver: ['#b5b0cc', '#5f5880', '#e8e4f3'], candyfloss: ['#ffb5cf', '#a85fb0', '#fff0f3', 'solid', { name: 'Candy floss' }], piebald: ['#fff4e8', '#8a5648', '#ffe6d0', 'patches', { pat2: '#8a5648' }], mint: ['#b5ecd0', '#4f8f8f', '#f3fff3'] },
    front: {
      anchors: front(35, 11, 43, 3, 2, { head: { x: 44, y: 35, w: 6.5 }, neck: { p: [[36, 59], [44, 63], [52, 59]], d: [44, 64] }, back: { x: 44, y: 64, w: 15, b: 79 } }), draw(X) {
        const { c, A } = X, b = A.br, foot = (dx, q, far) => X.sym(s => { const u = lift(X, q + (s > 0 ? .5 : 0)); X.part(c.main, L => L.rect(44 + s * dx - 3, 74, 6, 12 - u), 1, L => { X.tint(L, c.second, (x, y) => y > 82 - u); if (far) dim(X, L); }); });
        foot(10.5, .5, 1); X.part(c.main, L => { for (const [x, y, r] of [[33, 64, 7], [55, 64, 7], [31, 71, 6.5], [57, 71, 6.5], [38, 75, 6.5], [50, 75, 6.5], [44, 66, 12]]) L.circle(x, y, r); }, 4, L => { for (const [x, y] of [[34, 68], [51, 72], [41, 74], [55, 66]]) L.line([[x, y], [x + 1, y + 1], [x + 3, y]], 2); }); foot(5.5, 0);
        X.part(c.main, L => L.limb([[44, 64], [44, 48 + b]], [8.5, 7.5], 0, 2), 3);
        return () => {
          X.sym(s => X.part(c.main, L => L.poly(up(at(s, [[6, 41], [9, 32 + A.ear], [13, 29 + A.ear], [14, 34 + A.ear], [11, 43]]), b)), 1, L => X.tint(L, c.second, X.oval(44 + s * 11, 36 + b, 1.3, 4))));
          X.part(c.main, L => { for (const [x, y, r] of [[36.5, 43, 4.5], [51.5, 43, 4.5], [37.5, 49, 4.5], [50.5, 49, 4.5], [44, 46, 9]]) L.circle(x, y + b, r); }, 3, L => X.tint(L, c.belly, X.oval(44, 48 + b, 7.6, 7)));
          X.part(c.main, L => { for (const [x, y, r] of [[39.5, 38.5, 3.8], [48.5, 38.5, 3.8], [44, 36.5, 4.8]]) L.circle(x, y + b, r); }, 2, null, { cast: 1 });
          X.eyes('dot', 3, 45 + b); X.muzzle(49 + b, c.second); cheeks(X, 6, 50 + b, 2);
        };
      }
    },
    side: {
      anchors: side(31, 37, 6.5, 25, 43, { p: [[26, 57], [33, 60], [41, 55]], d: [30, 61] }, 55, 58, 11, 73), draw(X) {
        const { c, A } = X, b = A.br; X.part(c.main, L => L.circle(72 + A.wag * .5, 61, 4.4), 2);
        X.leg(c.main, 41, 5, 72, .5, { far: 1, toe: c.second }); X.leg(c.main, 64, 5, 72, 0, { far: 1, toe: c.second }); X.leg(c.main, 35, 5, 72, 0, { toe: c.second }); X.leg(c.main, 59, 5, 72, .5, { toe: c.second });
        X.part(c.main, L => { for (const [x, y, r] of [[39, 65, 8], [48, 61, 8], [58, 60.5, 8], [65, 65, 7.5], [63, 71, 6.5], [53, 72, 7], [43, 72, 7], [52, 66, 11]]) L.circle(x, y, r); }, 4, L => { for (const [x, y] of [[46, 64], [56, 68], [61, 62], [50, 73]]) L.line([[x, y], [x + 1, y + 1], [x + 3, y]], 2); });
        X.part(c.main, L => L.limb([[38, 66], [34, 55], [33, 46 + b]], [8.5, 7.4, 7], 0, 2), 3);
        return () => {
          X.part(c.main, L => L.poly(up([[33, 40], [33, 31], [36, 28], [39, 32], [38, 41]], b)), 1, L => dim(X, L), { cast: 0 });
          X.part(c.main, L => { for (const [x, y, r] of [[34, 44, 6.5], [30, 45, 7]]) L.circle(x, y + b, r); L.poly(up([[15.5, 50], [16.5, 46], [22, 43], [32, 42], [34, 52], [27, 54.5], [18, 54]], b)); }, 3, L => X.tint(L, c.belly, (x, y) => x < 30.5 - Math.max(0, 43 + b - y)));
          X.part(c.main, L => { for (const [x, y, r] of [[27, 39, 3.8], [31, 37, 4.4], [35.5, 39, 4]]) L.circle(x, y + b, r); }, 2, null, { cast: 1 });
          X.part(c.main, L => L.poly(up([[37, 43], [38.5, 34 + A.ear], [42, 30 + A.ear], [45, 34 + A.ear], [42, 44]], b)), 1, L => X.tint(L, c.second, X.oval(41.4, 37 + b, 1.3, 4)), { cast: 0 });
          X.eye('dot', 25, 44 + b); X.put(16, 48 + b, c.second); X.put(17, 48 + b, c.second); X.put(16, 49 + b, c.second); smile(X, 17, 51 + b); blush(X, 26, 50 + b);
        };
      }
    }
  });

  // ---------- Octopus ----------
  const arm = (X, x0, dx, i, far) => { const { A, c } = X, q = i * .37, sw = A.walk ? A.st(q) * 3 : Math.sin(A.t * 2.1 + i * 1.3) * 1.2, u = A.walk ? A.lf(q) * 2.4 : 0, s = dx < 0 ? -1 : 1; X.part(c.main, L => L.limb([[x0, 69], [x0 + dx * .6, 78], [x0 + dx + sw, 83.4 - u], [x0 + dx + s * 3.6 + sw, 82.6 - u], [x0 + dx + s * 4.6 + sw, 79.6 - u]], [4.6, 3.8, 2.9, 2.4, 1.9], 0, 2), 1, L => { if (far) dim(X, L); else for (const [x, y] of [[x0 + dx * .75, 80], [x0 + dx * .95 + sw, 83 - u]]) X.tint(L, c.belly, X.oval(x, y, 1.2)); }, { cast: far ? 0 : 1 }); };
  addPet('octopus', {
    name: 'Octopus', rarity: 'epic', iris: 1, skins: { grape: ['#a866e0', '#6f3fb0', '#f0c9ff', 'solid', { iris: '#ffe14d' }], coral: ['#ff7f6a', '#d9455f', '#ffe0cf', 'solid', { iris: '#ffe98c' }], bluering: ['#ffc95a', '#2f7fe0', '#fff3cf', 'rosettes', { iris: '#5fd0ff', name: 'Blue-ringed' }], mimic: ['#7a4a58', '#fff0dc', '#d9a090', 'stripes', { iris: '#ffc94d' }], lagoon: ['#3fb8c0', '#2470a0', '#d0fff3', 'solid', { iris: '#ffd34d' }], ink: ['#3a3060', '#6f5fb0', '#8f84c9', 'freckles', { iris: '#ff7fa0' }] },
    front: {
      anchors: front(37, 15, 53, 5, 3, { head: { x: 44, y: 37, w: 8 }, band: { x: 44, y: 37, hw: 16, cy: 55 }, neck: { p: [[32, 69], [44, 73], [56, 69]], d: [44, 74] }, back: { x: 44, y: 62, w: 15, b: 79 } }), over() {}, draw(X) {
        const { c, A } = X, b = A.br; for (const [x, d, i] of [[36, -20, 1], [52, 20, 2]]) arm(X, x, d, i, 1); for (const [x, d, i] of [[36, -13, 3], [52, 13, 4], [40, -5, 5], [48, 5, 6]]) arm(X, x, d, i);
        return () => {
          X.part(c.main, L => L.poly(up([[28, 58], [27.5, 48], [33, 39], [44, 35], [55, 39], [60.5, 48], [60, 58], [57, 68], [44, 73], [31, 68]], b)), 5, L => { for (const [x, y, r] of [[38, 42, 2.6], [45, 39.5, 1.6], [52, 44, 2.2], [32, 49, 1.5]]) X.tint(L, c.second, X.oval(x, y + b, r)); X.tint(L, c.belly, X.oval(44, 70 + b, 10, 4)); });
          X.eyes('big', 5, 53 + b); smile(X, 42, 61 + b); cheeks(X, 9, 60 + b);
        };
      }
    },
    side: {
      anchors: side(46, 37, 7.5, 29, 53, { p: [[26, 69], [37, 73], [51, 67]], d: [35, 74] }, 59, 55, 9, 73, { band: { side: 1, x: 41, y: 38, cy: 56 } }), over() {}, draw(X) {
        const { c, A } = X, b = A.br; for (const [x, d, i] of [[34, -15, 1], [46, 22, 2]]) arm(X, x, d, i, 1); for (const [x, d, i] of [[33, -8, 3], [38, 3, 4], [45, 14, 5]]) arm(X, x, d, i);
        return () => {
          X.part(c.main, L => L.poly(up([[22, 62], [22, 53], [27, 45], [36, 39], [48, 35.5], [60, 37], [67, 44], [67, 53], [60, 61], [52, 69], [38, 73], [26, 69]], b)), 5, L => { for (const [x, y, r] of [[44, 42, 2.6], [53, 41, 1.7], [58, 48, 2.4], [49, 50, 1.6]]) X.tint(L, c.second, X.oval(x, y + b, r)); X.tint(L, c.belly, X.oval(34, 70 + b, 10, 4)); });
          X.eye('big', 27, 53 + b); smile(X, 24, 62 + b); blush(X, 32, 61 + b);
        };
      }
    }
  });

  // ---------- Phoenix ----------
  const plume = (X, pts, tip) => { const { c } = X, e = pts[pts.length - 1]; X.part(c.main, L => L.limb(pts, [2.4, 3.4, 3.8, 1], 0, 2), 2, L => { X.tint(L, c.second, (x, y) => Math.hypot(x - e[0], y - e[1]) < tip); X.tint(L, c.belly, (x, y) => Math.hypot(x - e[0], y - e[1] - 3.5) < 1.7); }, { cast: 0 }); };
  const crest = (X, x, y, dirs) => dirs.forEach(([dx, dy], i) => X.part(i & 1 ? X.c.main : X.c.second, L => L.limb([[x, y], [x + dx * .6, y + dy * .55], [x + dx + X.A.wag * .5, y + dy]], [2.6, 2.4, .7], 0, 2), 1, null, { cast: 0 }));
  addPet('phoenix', {
    name: 'Phoenix', rarity: 'legendary', aura: '#ff9a3d', iris: 1, parts: { main: 'Feathers', second: 'Flame tips', belly: 'Glow', iris: 'Eyes' },
    skins: { flame: ['#f04a3a', '#ffb52e', '#ffe9a0', 'solid', { iris: '#ffd34d' }], frost: ['#3f8ff0', '#8fe8ff', '#f0fdff', 'solid', { iris: '#ffe98c' }], violet: ['#7a3fc0', '#ff7fc0', '#ffd9f3', 'solid', { iris: '#8ff0e0' }], jade: ['#1f9a7a', '#b5ec5a', '#f3ffc9', 'solid', { iris: '#ffc94d' }], ash: ['#5a5068', '#ff7a3d', '#ffd08f', 'solid', { iris: '#ff9a4d' }], dawn: ['#ff9fa0', '#ffe07a', '#fff8e0', 'solid', { iris: '#b06fe0' }] },
    front: {
      anchors: front(36, 11, 43, 3, 3, { head: { x: 44, y: 37, w: 6.5 }, neck: { p: [[36, 55], [44, 59], [52, 55]], d: [44, 60] }, back: { x: 44, y: 60, w: 11, b: 78 } }),
      pre(X) {
        const { c, A } = X, f = A.wag * 1.2; X.sym(s => plume(X, at(s, [[2, 74], [13, 81], [24, 78], [28 + A.wag * .5, 68]]), 6));
        X.sym(s => X.part(c.main, L => L.poly(at(s, [[7, 64], [10, 55], [17, 46 - f], [29, 33 - f * 1.4], [28.5, 41 - f], [35, 41 - f], [31, 49 - f * .6], [35.5, 52 - f * .4], [28, 57], [29, 63], [20, 64], [12, 69]]), false), 3, L => { X.tint(L, c.second, (x, y) => { const u = Math.abs(x - 44); return u + (60 - y) * .45 > 31; }); L.line(at(s, [[11, 60], [26, 42 - f]]), 2); L.line(at(s, [[12, 62], [28, 51 - f * .5]]), 2); }));
      },
      draw(X) {
        const { c, A } = X, b = A.br;
        X.sym(s => { const u = lift(X, s > 0 ? .5 : 0); X.part(c.second, L => { L.rect(44 + s * 5 - 1, 77, 2, 8 - u); L.rect(44 + s * 5 - 3, 84 - u, 6, 2); }, 0, null, { cast: 0 }); });
        X.part(c.main, L => L.poly([[36, 51], [32, 60], [32.5, 70], [38, 79], [44, 81], [50, 79], [55.5, 70], [56, 60], [52, 51]]), 4, L => { X.tint(L, c.belly, X.oval(44, 66, 7, 9)); X.tint(L, c.second, (x, y) => ((x - 44) / 7) ** 2 + ((y - 66) / 9) ** 2 >= 1 && ((x - 44) / 8.6) ** 2 + ((y - 66) / 10.8) ** 2 < 1); });
        return () => {
          crest(X, 44, 38 + b, [[-9, -11], [9, -11], [0, -15]]);
          X.part(c.main, L => L.poly(up([[32, 47], [35, 39.5], [44, 36], [53, 39.5], [56, 47], [52.5, 54.5], [44, 57.5], [35.5, 54.5]], b)), 3, L => X.sym(s => X.tint(L, c.second, X.oval(44 + s * 9.5, 51 + b, 3, 2.4))));
          X.eyes('big', 3, 43 + b); X.part('#ffc94d', L => L.poly(up([[41, 49], [44, 47.5], [47, 49], [44, 53.5]], b)), 1, null, { cast: 0 });
        };
      }
    },
    side: {
      anchors: side(36, 39, 6.5, 30, 44, { p: [[30, 57], [37, 61], [46, 55]], d: [35, 62] }, 52, 60, 9, 74), draw(X) {
        const { c, A } = X, b = A.br, w = A.wag, f = Math.abs(w);
        plume(X, [[55, 68], [64, 64], [70, 54], [69 + w * .6, 41]], 7); plume(X, [[55, 70], [68, 71], [77, 63], [79 + w * .6, 51]], 7); plume(X, [[54, 73], [66, 78], [77, 76], [82 + w * .4, 67]], 6);
        for (const [x0, q] of [[47, .5], [41, 0]]) { const x = x0 + Math.round(A.st(q) * 3), u = lift(X, q); X.part('#ffb52e', L => { L.poly([[x0, 76], [x0 + 2, 76], [x + 2, 85 - u], [x, 85 - u]], false); L.rect(x - 3, 84 - u, 6, 2); }, 0, null, { cast: 0 }); }
        X.part(c.main, L => L.poly([[32, 53], [30, 62], [33, 71], [41, 78], [50, 78], [58, 72], [59, 65], [53, 58], [46, 52]]), 4, L => X.tint(L, c.belly, X.oval(34, 66, 6, 9)));
        X.part(c.main, L => L.poly([[41, 59], [50, 57], [59, 61], [70, 68 - f], [63, 69 - f], [66, 74 - f], [57, 72], [56, 76], [47, 71]], false), 2, L => { X.tint(L, c.second, (x, y) => x + (y - 60) * .5 > 63); L.line([[49, 66], [60, 67 - f]], 2); }, { cast: 1 });
        return () => {
          crest(X, 40, 41 + b, [[14, -4], [13, -10], [8, -14]]);
          X.part(c.main, L => L.poly(up([[25.5, 47], [28, 41], [34, 38], [42, 38.5], [47.5, 44], [47.5, 51], [43, 56.5], [34, 57.5], [27, 54]], b)), 3, L => X.tint(L, c.second, X.oval(37, 52 + b, 3.4, 2.4)));
          X.part('#ffc94d', L => L.poly(up([[27, 46], [21, 48], [18, 52], [22, 52.5], [27, 52]], b)), 1, L => L.line([[20, 50.6 + b], [26, 49.6 + b]], 1), { cast: 0 }); X.eye('big', 29, 44 + b);
        };
      }
    }
  });
  void mix; void earsSide;
})(typeof globalThis !== 'undefined' ? globalThis : window);
