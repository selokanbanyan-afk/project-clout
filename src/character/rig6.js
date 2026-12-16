/* Selokan character rig v0.6 - JavaScript runtime (Node and browser). Same maths as rig6.py: the two produce identical pixels.

   Node:     const { Rig } = require('./rig6.js'); const rig = Rig.loadSync('/path/to/Character_v0.6');
             const img = rig.render(character, 'stand', 'neutral', { scale: 4, mode: 'native' });   // { width, height, data: RGBA bytes }
   Browser:  const rig = Rig.fromData({ rig, assets, palettes, face, props, poses, atlases });      // atlases: { 'atlas/x.png': ImageData }

   Art is one palette-indexed rest-pose sprite per body part. A pose is data only: per-bone rotation (degrees) and offset (frame px),
   hand shapes, props, gaze and an optional draw order. Colour is data too: every atlas texel names a palette channel and a ramp step;
   the character supplies the ramps (skin tone, hair colour, ...). */
'use strict';
(function (root) {
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const inv = (m) => {
    const det = m[0] * m[3] - m[1] * m[2];
    const a = m[3] / det, b = -m[1] / det, c = -m[2] / det, d = m[0] / det;
    return [a, b, c, d, -(a * m[4] + c * m[5]), -(b * m[4] + d * m[5])];
  };
  const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const T = (x, y) => [1.0, 0.0, 0.0, 1.0, x, y];
  const R = (deg) => { const r = deg * Math.PI / 180.0, c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, 0.0, 0.0]; };
  const norm180 = (a) => { a = a % 360.0; if (a > 180.0) a -= 360.0; if (a <= -180.0) a += 360.0; return a; };
  const hex3 = (h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  const has = (o, k) => (Array.isArray(o) ? o.includes(k) : (o != null && Object.prototype.hasOwnProperty.call(o, k)));
  const num = (v, d) => (v === undefined || v === null ? d : Number(v));
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

  // ---------------------------------------------------------------- PNG (8-bit RGBA, as written by the packer)
  function decodePNG(buf, zlib) {
    let p = 8, w = 0, h = 0, ct = 6; const idat = [];
    while (p < buf.length) {
      const len = buf.readUInt32BE(p), type = buf.toString('latin1', p + 4, p + 8);
      if (type === 'IHDR') { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); ct = buf[p + 17]; if (buf[p + 16] !== 8 || (ct !== 6 && ct !== 2) || buf[p + 20] !== 0) throw new Error('unsupported PNG'); }
      else if (type === 'IDAT') idat.push(buf.subarray(p + 8, p + 8 + len));
      p += 12 + len;
    }
    const raw = zlib.inflateSync(Buffer.concat(idat)), bpp = ct === 6 ? 4 : 3, stride = w * bpp;
    const px = new Uint8Array(h * stride);
    for (let y = 0; y < h; y++) {
      const f = raw[y * (stride + 1)], o = y * stride, s = y * (stride + 1) + 1;
      for (let i = 0; i < stride; i++) {
        const a = i >= bpp ? px[o + i - bpp] : 0, b = y ? px[o - stride + i] : 0, c = (y && i >= bpp) ? px[o - stride + i - bpp] : 0;
        let v = raw[s + i];
        if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
        else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); v += (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c); }
        px[o + i] = v & 255;
      }
    }
    if (bpp === 4) return { width: w, height: h, data: px };
    const out = new Uint8Array(w * h * 4);
    for (let i = 0; i < w * h; i++) { out[i * 4] = px[i * 3]; out[i * 4 + 1] = px[i * 3 + 1]; out[i * 4 + 2] = px[i * 3 + 2]; out[i * 4 + 3] = 255; }
    return { width: w, height: h, data: out };
  }
  function encodePNG(img, zlib) {
    const { width: w, height: h, data } = img, raw = Buffer.alloc(h * (w * 4 + 1));
    for (let y = 0; y < h; y++) { raw[y * (w * 4 + 1)] = 0; Buffer.from(data.buffer, data.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); }
    const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); return c; });
    const crc = (b) => { let c = -1; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
    const chunk = (type, body) => { const o = Buffer.alloc(12 + body.length); o.writeUInt32BE(body.length, 0); o.write(type, 4, 'latin1'); body.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + body.length)), 8 + body.length); return o; };
    const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
  }

  // ---------------------------------------------------------------- Scale2x on indexed texels
  function scale2x(a, w, h) {
    const s = new Uint32Array(a.buffer, a.byteOffset, w * h), o = new Uint32Array(w * 2 * h * 2), W2 = w * 2;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const E = s[y * w + x], A = s[(y > 0 ? y - 1 : 0) * w + x], B = s[y * w + (x < w - 1 ? x + 1 : x)], C = s[y * w + (x > 0 ? x - 1 : 0)], D = s[(y < h - 1 ? y + 1 : y) * w + x];
        o[2 * y * W2 + 2 * x] = (C === A && C !== D && A !== B) ? A : E;
        o[2 * y * W2 + 2 * x + 1] = (A === B && A !== C && B !== D) ? B : E;
        o[(2 * y + 1) * W2 + 2 * x] = (D === C && D !== B && C !== A) ? C : E;
        o[(2 * y + 1) * W2 + 2 * x + 1] = (B === D && B !== A && D !== C) ? D : E;
      }
    }
    return new Uint8Array(o.buffer);
  }
  const NB9 = [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  const EASE = { linear: (u) => u, in: (u) => u * u, out: (u) => 1 - (1 - u) * (1 - u), inout: (u) => (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)), step: () => 0 };

  class Rig {
    /** data: { rig, assets (assets.json), palettes, face, props, poses: {id: pose}, atlases: {path: {width, height, data}} } */
    constructor(data) {
      this.rig = data.rig; this.assets = data.assets.assets; this.aliases = data.assets.aliases || {};
      this.pal = data.palettes; this.ramps = {};
      for (const k of Object.keys(this.pal.ramps)) this.ramps[k] = this.pal.ramps[k].map(hex3);
      this.face = data.face || {}; this.props = data.props || {};
      this.poses = Object.assign({}, data.poses || {}); if (!this.poses.stand) this.poses.stand = { id: 'stand' };
      this.bones = {}; this.order = [];
      for (const b of this.rig.bones) { this.bones[b.name] = b; this.order.push(b.name); }
      this.groups = this.rig.groups; this.boneGroup = {};
      for (const b of this.rig.bones) for (const g of Object.keys(this.groups)) if (this.groups[g].includes(b.name) && g !== 'hair_back' && !(b.name in this.boneGroup)) this.boneGroup[b.name] = g;
      this.boneGroup.hair_back = 'hair_back';
      this.CH = this.rig.channels; this._src = data.atlases || {}; this._atlas = {}; this._frames = {}; this._up = {};
    }
    static fromData(data) { return new Rig(data); }
    static loadSync(rootDir) {
      const fs = require('fs'), path = require('path'), zlib = require('zlib');
      const J = (p) => JSON.parse(fs.readFileSync(path.join(rootDir, p), 'utf8')), ex = (p) => fs.existsSync(path.join(rootDir, p));
      const poses = {};
      if (ex('Poses')) for (const f of fs.readdirSync(path.join(rootDir, 'Poses')).sort()) if (f.endsWith('.json') && !f.startsWith('_')) { const p = J('Poses/' + f); poses[p.id || f.slice(0, -5)] = p; }
      const assets = J('Runtime/assets.json'), atlases = {};
      for (const k of Object.keys(assets.assets)) { const a = assets.assets[k].atlas; if (!(a in atlases)) atlases[a] = decodePNG(fs.readFileSync(path.join(rootDir, 'Runtime', a)), zlib); }
      return new Rig({ rig: J('Rig/rig.json'), assets, palettes: J('Runtime/palettes.json'), face: ex('Rig/face.json') ? J('Rig/face.json') : {}, props: ex('Rig/props.json') ? J('Rig/props.json') : {}, poses, atlases });
    }

    // ------------------------------------------------------------ pose
    resolvePose(pose) {
      const p = typeof pose === 'string' ? this.poses[pose] : pose;
      if (!p) throw new Error('unknown pose ' + pose);
      if (p._resolved) return p;
      const base = p.extends ? this.resolvePose(p.extends) : {};
      const out = { _resolved: true, bones: {}, draw_order: p.draw_order || base.draw_order || this.rig.default_draw_order, props: p.props || base.props || [],
        face: Object.assign({}, base.face || {}, p.face || {}), hands: Object.assign({}, base.hands || {}, p.hands || {}), clamp: p.clamp === undefined ? true : p.clamp };
      for (const src of [base.bones || {}, p.bones || {}]) for (const k of Object.keys(src)) out.bones[k] = Object.assign({}, out.bones[k] || {}, src[k]);
      return out;
    }
    effectiveRot(P, name) {
      const b = this.bones[name]; let r = num((P.bones[name] || {}).rot, 0.0);
      if (b.limit && P.clamp !== false) {
        if (b.limit[0] >= -180) r = norm180(r);
        r = Math.max(Number(b.limit[0]), Math.min(Number(b.limit[1]), r));
      }
      for (const f of (b.follow || [])) {
        const s = norm180(num((P.bones[f.bone] || {}).rot, 0.0)), d = num(f.dead, 0.0);
        let v = Math.abs(s) <= d ? 0.0 : (Math.abs(s) - d) * (s > 0 ? 1.0 : -1.0);
        v *= Number(f.k);
        if (f.max !== undefined) v = Math.max(-Number(f.max), Math.min(Number(f.max), v));
        r += v;
      }
      return r;
    }
    worldTransforms(pose) {
      const P = this.resolvePose(pose), W = {}, ANG = {};
      for (const name of this.order) {
        const b = this.bones[name], ctl = P.bones[name] || {};
        let rot = this.effectiveRot(P, name);
        const pa = b.parent ? ANG[b.parent] : 0.0;
        if (b.hang !== undefined) rot -= Number(b.hang) * pa;
        const px = b.pivot[0], py = b.pivot[1];
        const local = mul(T(px + num(ctl.x, 0.0), py + num(ctl.y, 0.0)), mul(R(rot), T(-px, -py)));
        W[name] = b.parent ? mul(W[b.parent], local) : local;
        ANG[name] = pa + rot;
      }
      W.world = T(0.0, 0.0);
      return W;
    }
    socketWorld(pose, name) { const s = this.rig.sockets[name], W = this.worldTransforms(pose); return apply(W[s.bone], s.at[0], s.at[1]); }
    /** chain = [upper, lower, end]; returns a pose whose upper/lower rotations put the end bone's pivot on target. */
    twoBoneIK(pose, chain, target, bend = 1) {
      let P = Object.assign({}, this.resolvePose(pose), { clamp: false });
      const [up, lo, end] = chain, B = this.bones, W = this.worldTransforms(P);
      const S = apply(W[up], B[up].pivot[0], B[up].pivot[1]), E0 = B[lo].pivot, W0 = B[end].pivot, S0 = B[up].pivot;
      const L1 = dist(S0, E0), L2 = dist(E0, W0), dx = target[0] - S[0], dy = target[1] - S[1];
      const d = Math.max(Math.abs(L1 - L2) + 1e-6, Math.min(L1 + L2 - 1e-6, Math.hypot(dx, dy)));
      const th = Math.atan2(dy, dx), a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)))), e = th + a * bend;
      const E = [S[0] + L1 * Math.cos(e), S[1] + L1 * Math.sin(e)], Tg = [S[0] + d * Math.cos(th), S[1] + d * Math.sin(th)];
      const pw = W[B[up].parent], parentAngle = Math.atan2(pw[1], pw[0]) * 180 / Math.PI;
      const a1 = (e - Math.atan2(E0[1] - S0[1], E0[0] - S0[0])) * 180 / Math.PI;
      const a2 = (Math.atan2(Tg[1] - E[1], Tg[0] - E[0]) - Math.atan2(W0[1] - E0[1], W0[0] - E0[0])) * 180 / Math.PI;
      const bones = {}; for (const k of Object.keys(P.bones)) bones[k] = Object.assign({}, P.bones[k]);
      const r3 = (v) => Math.round(v * 1000) / 1000;
      (bones[up] = bones[up] || {}).rot = r3(norm180(a1 - parentAngle)); (bones[lo] = bones[lo] || {}).rot = r3(norm180(a2 - a1));
      return Object.assign({}, P, { bones, clamp: true });
    }
    /** Number of distinct frames in a frame-stepped clip (duration x fps). */
    clipFrames(clip) { return Math.max(1, Math.round(Number(clip.duration) * Number(clip.fps))); }
    /** Frame index shown at time t (seconds). */
    clipFrame(clip, t) { const n = this.clipFrames(clip), i = Math.floor(t * Number(clip.fps) + 1e-6); return clip.loop ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i)); }
    /** Render frame i of a frame-stepped clip. A looping clip has clipFrames(clip) frames, so a game can render each once and keep it. */
    renderClipFrame(c, clip, i, opts) { const s = this.sampleClip(clip, i / Number(clip.fps)); return this.render(c, s.pose, s.expression || 'calm', opts); }
    /** Sample an animation clip at time t (seconds) -> { pose, expression }. See Clips/README.md. Nothing in the runtime plays clips. */
    sampleClip(clip, t) {
      const base = this.resolvePose(clip.base || 'stand'), bones = {};
      for (const k of Object.keys(base.bones)) bones[k] = Object.assign({}, base.bones[k]);
      const dur = Number(clip.duration);
      if (clip.loop && dur > 0) t = ((t % dur) + dur) % dur; else t = Math.max(0, Math.min(dur, t));
      const fps = clip.fps ? Number(clip.fps) : null, K = fps ? (x) => Math.round(x * fps) : (x) => x;   // frame-stepped clips are sampled in whole frames:
      if (fps) t = this.clipFrame(clip, t);                                // time snaps to the clip's frames and key times snap to the nearest frame
      for (const bone of Object.keys(clip.tracks || {})) {
        const keys = clip.tracks[bone];
        for (const prop of ['rot', 'x', 'y']) {
          const ks = keys.filter((k) => k[prop] !== undefined);
          if (!ks.length) continue;
          let v;
          if (t <= K(ks[0].t)) v = ks[0][prop]; else if (t >= K(ks[ks.length - 1].t)) v = ks[ks.length - 1][prop];
          else {
            let i = 0; while (K(ks[i + 1].t) <= t) i++;                    // the last key at or before t starts the segment
            const a = ks[i], b = ks[i + 1], u = (t - K(a.t)) / (K(b.t) - K(a.t)), e = (EASE[b.ease || 'linear'] || EASE.linear)(u);
            v = a[prop] + (b[prop] - a[prop]) * e;
          }
          (bones[bone] = bones[bone] || {})[prop] = v;
        }
      }
      const out = { bones, draw_order: base.draw_order, props: base.props, face: Object.assign({}, base.face), hands: Object.assign({}, base.hands), clamp: true };
      let expression = clip.expression || null;
      for (const s of (clip.swaps || [])) {
        if (K(s.t) > t) continue;
        if (s.hands) Object.assign(out.hands, s.hands);
        if (s.face) Object.assign(out.face, s.face);
        if (s.props) out.props = s.props;
        if (s.draw_order) out.draw_order = s.draw_order;
        if (s.expression) expression = s.expression;
      }
      return { pose: out, expression };
    }

    // ------------------------------------------------------------ assets
    atlas(path) {
      if (!this._atlas[path]) {
        const im = this._src[path]; if (!im) throw new Error('atlas not loaded: ' + path);
        const t = im.data, a = new Uint8Array(t.length);
        for (let i = 0; i < t.length; i += 4) { a[i] = t[i]; a[i + 1] = t[i + 1] & 7; a[i + 2] = t[i + 1] >> 3; a[i + 3] = t[i + 3] > 0 ? t[i + 2] : 0; }
        this._atlas[path] = { a, w: im.width, h: im.height };
      }
      return this._atlas[path];
    }
    /** -> { a, w, h, ox, oy }. 'aid|clip:<hat aid>' gives a hair frame tucked under that hat. */
    frame(aid, key) {
      const k = aid + '\n' + key;
      if (!this._frames[k]) {
        const cut = aid.indexOf('|clip:'), base = cut < 0 ? aid : aid.slice(0, cut), hat = cut < 0 ? '' : aid.slice(cut + 6);
        const e = this.assets[base], [x, y, w, h, ox, oy] = e.frames[key], at = this.atlas(e.atlas), a = new Uint8Array(w * h * 4);
        for (let yy = 0; yy < h; yy++) a.set(at.a.subarray(((y + yy) * at.w + x) * 4, ((y + yy) * at.w + x + w) * 4), yy * w * 4);
        if (hat && key.split('@')[0] === 'head' && this.assets[hat].frames.head) {
          const H = this.frame(hat, 'head'), brim = this.assets[hat].meta.brim_y;
          for (let yy = 0; yy < h; yy++) {
            const fy = oy + yy; if (fy >= brim) break;
            for (let xx = 0; xx < w; xx++) {
              const i = (yy * w + xx) * 4;
              if (a[i + 3]) {
                const u = ox + xx - H.ox, v = fy - H.oy;
                if (!(u >= 0 && u < H.w && v >= 0 && v < H.h && H.a[(v * H.w + u) * 4 + 3] > 0)) { a[i] = 0; a[i + 1] = 0; a[i + 2] = 0; a[i + 3] = 0; }
              }
            }
          }
        }
        this._frames[k] = { a, w, h, ox, oy };
      }
      return this._frames[k];
    }
    upscaled(aid, key) {
      const k = aid + '\n' + key;
      if (!this._up[k]) {
        const f = this.frame(aid, key), w = f.w + 2, h = f.h + 2; let a = new Uint8Array(w * h * 4);
        for (let y = 0; y < f.h; y++) a.set(f.a.subarray(y * f.w * 4, (y + 1) * f.w * 4), ((y + 1) * w + 1) * 4);
        a = scale2x(a, w, h); a = scale2x(a, w * 2, h * 2); a = scale2x(a, w * 4, h * 4);
        this._up[k] = { a, w: w * 8, h: h * 8 };
      }
      return this._up[k];
    }
    /** global channels for a character -> { channel id: ramp name } (insertion order matters) */
    charPalette(c) {
      const CH = this.CH, f = c.face || {}, h = c.hair || {}, t = c.tone === undefined ? 3 : c.tone, P = this.pal;
      const hc = h.color || 'black', bc = f.brow_color || hc, lips = f.lips || (c.body === 'female' ? 'f' : 'm'), mk = f.makeup || {};
      return [[CH.skin, `skin_t${t}`], [CH.hair, 'h_' + hc], [CH.hair2, 'h_' + (h.color2 || hc)], [CH.brow, 'h_' + bc], [CH.iris, 'iris_' + (f.iris || 'brown')],
        [CH.lip, P.lips_by_tone.includes(lips) ? `lip_${lips}_t${t}` : `lip_${lips}`], [CH.ol, 'ol'], [CH.shade, 'shade'], [CH.eye, 'eye'], [CH.liner, 'liner_' + (mk.liner || 'black')],
        [CH.eyeshadow, 'shadow_' + (mk.shadow || 'rose')], [CH.blush, `blush_t${t}`], [CH.nail, `skin_t${t}`]];
    }
    lut(aid, gpal, colorway) {
      const cut = aid.indexOf('|clip:'); if (cut >= 0) aid = aid.slice(0, cut);
      const e = this.assets[aid], lut = new Float64Array(64 * 8 * 3);
      let hairc = ''; for (const [ch, rn] of gpal) if (ch === this.CH.hair) hairc = rn.slice(2);
      const put = (ch, cols) => { for (let i = 0; i < Math.min(7, cols.length); i++) { lut[(ch * 8 + i) * 3] = cols[i][0]; lut[(ch * 8 + i) * 3 + 1] = cols[i][1]; lut[(ch * 8 + i) * 3 + 2] = cols[i][2]; } };
      for (const [ch, rn] of gpal) { const rp = this.ramps[rn]; if (rp) put(Number(ch), rp); }
      const cw = (colorway && e.meta && e.meta.colorways && e.meta.colorways[colorway]) || {};
      for (const ch of Object.keys(e.channels || {})) {
        const d = e.channels[ch]; let rn = cw[d.ramp] || cw[ch];
        if (!rn && d.if_hair && d.if_hair[hairc]) rn = d.if_hair[hairc];
        put(Number(ch), rn ? this.ramps[rn] : (d.ramp !== undefined ? this.ramps[d.ramp] : d.colors.map(hex3)));
      }
      for (let i = 0; i < lut.length; i++) lut[i] = lut[i] / 255.0;
      return lut;
    }
    /** -> [[aid, colourway, only frames | null, z override | null, two-tone mode]] */
    characterAssets(c, P, expression) {
      const bt = c.body, out = [[`${bt}/body`, null, null, null, 0]];
      const hands = Object.assign({ l: 'relaxed', r: 'relaxed' }, c.hands || {}, P.hands || {});
      for (const s of ['l', 'r']) {
        out.push([`${bt}/hand_${hands[s]}`, null, [`hand_${s}`], null, 0]);
        if (hands[s] === 'grip') out.push([`${bt}/hand_grip_over`, null, [`hand_${s}`], null, 0]);
      }
      const ward = (c.wardrobe || []).map((w) => (typeof w === 'string' ? { id: w } : Object.assign({}, w)));
      for (const w of ward) { const al = this.aliases[`${bt}/${w.id}`]; if (al) { w.id = al.id.slice(al.id.indexOf('/') + 1); if (w.colorway === undefined) w.colorway = al.colorway; } }
      const slots = new Set(ward.map((w) => this.assets[`${bt}/${w.id}`].slot));
      const top = slots.has('tops') || slots.has('onepiece'), bot = slots.has('bottoms') || slots.has('onepiece');
      if (c.underwear === undefined ? !(top && bot) : c.underwear) out.push([`${bt}/underwear`, null, null, null, 0]);
      if (Object.keys(this.face).length) for (const x of this.faceAssets(c, P, expression)) out.push(x);
      const h = c.hair, hats = ward.map((w) => `${bt}/${w.id}`).filter((a) => ((this.assets[a].meta || {}).hair) === 'under');
      if (h && h.style) {
        const mode = { split: 1, tips: 2, streak: 4 }[h.two_tone] || 0;
        for (const layer of ['back', 'front']) { const aid = `hair/${h.style}__${layer}`; if (aid in this.assets) out.push([aid + (hats.length ? '|clip:' + hats[0] : ''), null, null, null, mode]); }
      }
      for (const w of ward) {
        const aid = `${bt}/${w.id}`, e = this.assets[aid], cw = w.colorway === undefined ? null : w.colorway;
        if (e.kind === 'handwear') {
          for (const s of ['l', 'r']) {
            const hv = `${aid}__${hands[s]}`;
            if (hv in this.assets) out.push([hv, cw, [`hand_${s}`], null, 0]);
            if (hands[s] === 'grip' && (`${aid}__grip_over` in this.assets)) out.push([`${aid}__grip_over`, cw, [`hand_${s}`], null, 0]);
          }
          if (e.frames && Object.keys(e.frames).length) out.push([aid, cw, null, null, 0]);
        } else out.push([aid, cw, null, null, 0]);
      }
      return out;
    }
    faceAssets(c, P, expression) {
      const F = this.face, f = c.face || {}, bt = c.body;
      const ex = Object.assign({}, F.expressions[(F.aliases || {})[expression] || expression]);
      const gaze = (P.face || {}).gaze || ex.gaze, shape = f.eyes || 'round', lash = f.lash || 'flick';
      let ev = ex.eyes;
      if (gaze && has(F.eye_variants, `${ev}_${gaze}`)) ev = `${ev}_${gaze}`;
      else if (gaze && has(F.gaze_base || [], ev) && has(F.eye_variants, gaze)) ev = gaze;
      const pf = P.face || {};                   // a pose or clip may override single face parts (a blink keeps the mouth and brows)
      if (pf.eyes) ev = pf.eyes;
      if (pf.brows) ex.brows = pf.brows;
      if (pf.mouth) ex.mouth = pf.mouth;
      const ids = ['face/nose'];
      if (f.blush || ex.blush) ids.push('face/blush');
      if (f.freckles) ids.push('face/freckles');
      if (f.mole) ids.push(`face/mole_${f.mole}`);
      const mk = f.makeup || {};
      if (mk.shadow) ids.push(`face/makeup_shadow_${shape}`);
      if (f.beard) ids.push(`${bt}/beard_${f.beard}`);
      ids.push(`face/mouth_${ex.mouth}`);
      ids.push(`face/eyes_${shape}_${ev}_${lash}`);
      if (mk.liner && (mk.wing === undefined ? true : mk.wing) && (`face/makeup_wing_${shape}` in this.assets) && ['open', 'wide', 'half', 'up', 'left', 'right', 'down'].includes(ev)) ids.push(`face/makeup_wing_${shape}`);
      ids.push(`face/brows_${f.brow || 'arched'}_${ex.brows}`);
      for (const p of (f.piercings || [])) ids.push(`face/piercing_${p}`);
      return ids.filter((i) => i in this.assets).map((i) => [i, null, null, null, 0]);
    }
    /** -> draw entries back to front: { z, bi, seq, aid, key, M, lut, mode } */
    drawList(c, pose, expression = 'neutral') {
      const P = this.resolvePose(pose), W = this.worldTransforms(P), gpal = this.charPalette(c), order = P.draw_order.slice();
      const solo = order.filter((s) => !(s in this.groups)), slots = {}; for (const s of order) slots[s] = [];
      let seq = 0;
      const put = (aid, key, z, M, lut, mode) => {
        const at = key.indexOf('@'), bone = at < 0 ? key : key.slice(0, at), g = at < 0 ? '' : key.slice(at + 1);
        let slot, bi;
        if (solo.includes(bone) && !g) { slot = bone; bi = 0; }
        else { slot = g || this.boneGroup[bone] || 'torso'; bi = this.groups[slot].includes(bone) ? this.groups[slot].indexOf(bone) : 0; }
        if (!(slot in slots)) return;
        slots[slot].push({ z, bi, seq, aid, key, M, lut, mode }); seq++;
      };
      for (const [aid, cw, only, zo, mode] of this.characterAssets(c, P, expression)) {
        const cut = aid.indexOf('|clip:'), e = this.assets[cut < 0 ? aid : aid.slice(0, cut)], lut = this.lut(aid, gpal, cw);
        for (const key of Object.keys(e.frames)) {
          const bone = key.split('@')[0];
          if (only && !only.includes(bone)) continue;
          put(aid, key, zo === null ? e.z : zo, W[bone], lut, mode);
        }
      }
      for (const pr of P.props) {
        const d = this.props[pr.id], aid = `prop/${pr.id}`, lut = this.lut(aid, gpal, null);
        if (d.static || pr.socket === 'world') {
          const M = T(num(pr.x, 0.0) - d.anchor[0], num(pr.y, 0.0) - d.anchor[1]), g = pr.group || d.group || 'back';
          (slots[g] = slots[g] || []).push({ z: pr.z !== undefined ? pr.z : (d.z !== undefined ? d.z : 0), bi: 0, seq, aid, key: 'world', M, lut, mode: 0 }); seq++;
        } else if (pr.bone) {
          const bone = pr.bone, at = pr.at || this.bones[bone].pivot, w = apply(W[bone], Number(at[0]), Number(at[1]));
          const M = mul(T(w[0], w[1]), mul(R(num(pr.rot, 0.0)), T(-d.anchor[0], -d.anchor[1])));
          const slot = pr.group || (solo.includes(bone) ? bone : (this.boneGroup[bone] || 'torso'));
          (slots[slot] = slots[slot] || []).push({ z: pr.z !== undefined ? pr.z : 20, bi: 99, seq, aid, key: 'world', M, lut, mode: 0 }); seq++;
        } else {
          const s = this.rig.sockets[pr.socket || d.socket], ax = d.anchor[0], ay = d.anchor[1]; let M;
          if (d.upright) { const w = apply(W[s.bone], s.at[0], s.at[1]); M = mul(T(w[0], w[1]), mul(R(num(pr.rot, 0.0)), T(-ax, -ay))); }
          else M = mul(W[s.bone], mul(T(s.at[0], s.at[1]), mul(R(num(pr.rot !== undefined ? pr.rot : d.rot, 0.0)), T(-ax, -ay))));
          const bone = s.bone, slot = solo.includes(bone) ? bone : (this.boneGroup[bone] || 'torso');
          (slots[slot] = slots[slot] || []).push({ z: pr.z !== undefined ? pr.z : (d.z !== undefined ? d.z : 2), bi: 0, seq, aid, key: 'world', M, lut, mode: 0 }); seq++;
        }
      }
      const out = [];
      for (const s of order) for (const e of (slots[s] || []).slice().sort((a, b) => (a.z - b.z) || (a.bi - b.bi) || (a.seq - b.seq))) out.push(e);
      return out;
    }

    // ------------------------------------------------------------ raster
    /** Re-ink the silhouette of a rotated part drawn at 1x (same rule as the Python runtime; see rig6.py). */
    _repair(t, tw, th, F, fx, fy) {
      const a = F.a, w = F.w, h = F.h, OLC = this.CH.ol, n = tw * th;
      const opA = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 0;
      const edge = new Uint8Array(w * h), outl = new Uint8Array(w * h), inner = new Uint8Array(w * h); let hasOl = false;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (!(a[i * 4 + 3] > 0)) continue;
        if (!(opA(x, y - 1) && opA(x, y + 1) && opA(x - 1, y) && opA(x + 1, y))) {
          edge[i] = 1;
          if (a[i * 4 + 3] === 255 && (a[i * 4] === OLC || a[i * 4 + 1] <= 1)) { outl[i] = 1; if (a[i * 4] === OLC) hasOl = true; }
        } else inner[i] = 1;
      }
      const cov = new Uint8Array(n), C = (x, y) => (x >= 0 && y >= 0 && x < tw && y < th && cov[y * tw + x] === 1);
      const recov = () => { for (let i = 0; i < n; i++) cov[i] = t[i * 4 + 3] > 0 ? 1 : 0; };
      recov();
      const bump = [];
      for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
        if (!cov[y * tw + x]) continue;
        const U = C(x, y - 1), D = C(x, y + 1), L = C(x - 1, y), Rr = C(x + 1, y);
        if ((U + D + L + Rr) !== 1) continue;
        const UL = C(x - 1, y - 1), UR = C(x + 1, y - 1), DL = C(x - 1, y + 1), DR = C(x + 1, y + 1);
        if ((L && UL && DL) || (Rr && UR && DR) || (U && UL && UR) || (D && DL && DR)) bump.push(y * tw + x);
      }
      for (const i of bump) { t[i * 4] = 0; t[i * 4 + 1] = 0; t[i * 4 + 2] = 0; t[i * 4 + 3] = 0; }
      recov();
      const tp = t.slice(), notch = [];
      for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
        if (cov[y * tw + x]) continue;
        const U = C(x, y - 1), D = C(x, y + 1), L = C(x - 1, y), Rr = C(x + 1, y);
        if ((U + D + L + Rr) >= 3) notch.push([x, y, L ? -1 : (Rr ? 1 : 0), L || Rr ? 0 : (U ? -1 : 1)]);
      }
      for (const [x, y, dx, dy] of notch) { const i = (y * tw + x) * 4, j = ((y + dy) * tw + x + dx) * 4; t[i] = tp[j]; t[i + 1] = tp[j + 1]; t[i + 2] = tp[j + 2]; t[i + 3] = tp[j + 3]; }
      recov();
      for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
        const p = y * tw + x; if (!cov[p]) continue;
        const up = C(x, y - 1), dn = C(x, y + 1), lf = C(x - 1, y), rt = C(x + 1, y), oedge = !(up && dn && lf && rt), lit = oedge && dn && rt;
        const tx = Math.floor(fx[p]), ty = Math.floor(fy[p]);
        let be = 1e18, ex = -1, ey = -1, bi = 1e18, ix = -1, iy = -1;
        for (const [dx, dy] of NB9) {
          const nx = tx + dx, ny = ty + dy;
          if (!(nx >= 0 && ny >= 0 && nx < w && ny < h)) continue;
          const ddx = fx[p] - (nx + 0.5), ddy = fy[p] - (ny + 0.5), d = ddx * ddx + ddy * ddy;
          if (edge[ny * w + nx] && d < be) { be = d; ex = nx; ey = ny; }
          if (inner[ny * w + nx] && d < bi) { bi = d; ix = nx; iy = ny; }
        }
        const q = p * 4;
        if (oedge) {
          if (ex >= 0 && outl[ey * w + ex]) {
            const e4 = (ey * w + ex) * 4;
            if (hasOl) {
              const own = a[e4] !== OLC ? a[e4] : (ix >= 0 ? a[(iy * w + ix) * 4] : OLC);
              if (lit && own !== OLC) { t[q] = own; t[q + 1] = 1; t[q + 2] = 0; t[q + 3] = 255; }
              else { t[q] = OLC; t[q + 1] = 0; t[q + 2] = 0; t[q + 3] = 255; }
            } else { t[q] = a[e4]; t[q + 1] = a[e4 + 1]; t[q + 2] = a[e4 + 2]; t[q + 3] = a[e4 + 3]; }
          }
        } else if (tx >= 0 && ty >= 0 && tx < w && ty < h && outl[ty * w + tx] && ix >= 0) {
          const i4 = (iy * w + ix) * 4; t[q] = a[i4]; t[q + 1] = a[i4 + 1]; t[q + 2] = a[i4 + 2]; t[q + 3] = a[i4 + 3];
        }
      }
      return t;
    }
    /** opts: { scale (whole number, default 4), mode ('native' | 'auto' | 'rotsprite' | 'nearest'), view [x0, y0, w, h] in frame px, bg [r, g, b], repair }
        -> { width, height, data: Uint8ClampedArray (RGBA) } */
    render(c, pose = 'stand', expression = 'neutral', opts = {}) {
      const scale = opts.scale === undefined ? 4 : Math.trunc(opts.scale), mode = opts.mode || 'native', repair = opts.repair === undefined ? true : opts.repair;
      const [vx, vy, vw, vh] = opts.view || [0, 0, this.rig.frame.w, this.rig.frame.h];
      const k = mode === 'native' ? 1 : scale, W_ = Math.trunc(vw * k), H_ = Math.trunc(vh * k);
      const out = new Float64Array(W_ * H_ * 4), V = mul([k, 0.0, 0.0, k, 0.0, 0.0], T(-vx, -vy));
      const hairc = this.CH.hair, hair2c = this.CH.hair2, OLC = this.CH.ol, ink = !!repair && k === 1 && mode !== 'nearest';
      const kind = new Uint8Array(W_ * H_), softc = new Float64Array(W_ * H_ * 3);
      for (const E of this.drawList(c, pose, expression)) {
        const F = this.frame(E.aid, E.key), M = E.M, lut = E.lut, fmode = E.mode, S = mul(V, M), Si = inv(S);
        const cs = [apply(S, F.ox, F.oy), apply(S, F.ox, F.oy + F.h), apply(S, F.ox + F.w, F.oy), apply(S, F.ox + F.w, F.oy + F.h)];
        const x0 = Math.max(0, Math.floor(Math.min(cs[0][0], cs[1][0], cs[2][0], cs[3][0]) + 1e-6)), x1 = Math.min(W_, Math.ceil(Math.max(cs[0][0], cs[1][0], cs[2][0], cs[3][0]) - 1e-6));
        const y0 = Math.max(0, Math.floor(Math.min(cs[0][1], cs[1][1], cs[2][1], cs[3][1]) + 1e-6)), y1 = Math.min(H_, Math.ceil(Math.max(cs[0][1], cs[1][1], cs[2][1], cs[3][1]) - 1e-6));
        if (x0 >= x1 || y0 >= y1) continue;
        const tw = x1 - x0, th = y1 - y0, n = tw * th;
        const unrot = Math.abs(M[1]) < 1e-9 && Math.abs(M[2]) < 1e-9 && M[0] > 0;
        const m = (mode === 'nearest' || (unrot && mode !== 'rotsprite')) ? 'nearest' : 'rotsprite';
        const src = m === 'nearest' ? F : this.upscaled(E.aid, E.key);
        let t = new Uint8Array(n * 4); const fxA = new Float64Array(n), fyA = new Float64Array(n);
        for (let gy = y0; gy < y1; gy++) for (let gx = x0; gx < x1; gx++) {
          const px = gx + 0.5, py = gy + 0.5, sx = Si[0] * px + Si[2] * py + Si[4], sy = Si[1] * px + Si[3] * py + Si[5], p = (gy - y0) * tw + (gx - x0);
          fxA[p] = sx - F.ox; fyA[p] = sy - F.oy;
          let u, v;
          if (m === 'nearest') { u = Math.floor(sx + 1e-7) - F.ox; v = Math.floor(sy + 1e-7) - F.oy; }
          else { u = Math.floor((sx - F.ox + 1.0) * 8.0); v = Math.floor((sy - F.oy + 1.0) * 8.0); }
          if (u >= 0 && v >= 0 && u < src.w && v < src.h) { const i = (v * src.w + u) * 4; t[p * 4] = src.a[i]; t[p * 4 + 1] = src.a[i + 1]; t[p * 4 + 2] = src.a[i + 2]; t[p * 4 + 3] = src.a[i + 3]; }
        }
        if (m === 'rotsprite' && k === 1 && repair) t = this._repair(t, tw, th, F, fxA, fyA);
        for (let yy = 0; yy < th; yy++) for (let xx = 0; xx < tw; xx++) {
          const p = (yy * tw + xx) * 4, o = (y0 + yy) * W_ + x0 + xx;
          let ch = t[p]; const st = t[p + 1], al = t[p + 3];
          if (fmode && ch === hairc && (t[p + 2] & fmode) !== 0) ch = hair2c;
          const li = (ch * 8 + st) * 3;
          if (ink && al === 255) {
            kind[o] = (ch === OLC || st <= 1) ? 1 : (m === 'rotsprite' ? 2 : 0);
            const l1 = (ch * 8 + 1) * 3; softc[o * 3] = lut[l1]; softc[o * 3 + 1] = lut[l1 + 1]; softc[o * 3 + 2] = lut[l1 + 2];
          }
          const sa = al / 255.0, da = out[o * 4 + 3], oa = sa + da * (1.0 - sa);
          for (let j = 0; j < 3; j++) out[o * 4 + j] = oa > 0 ? (lut[li + j] * sa + out[o * 4 + j] * da * (1.0 - sa)) / oa : 0;
          out[o * 4 + 3] = oa;
        }
      }
      if (ink) {
        const olc = this.ramps.ol[0], S_ = (x, y) => x >= 0 && y >= 0 && x < W_ && y < H_ && out[(y * W_ + x) * 4 + 3] >= 1.0, mark = [];
        for (let y = 0; y < H_; y++) for (let x = 0; x < W_; x++) {
          const o = y * W_ + x; if (!(out[o * 4 + 3] >= 1.0) || kind[o] !== 2) continue;
          const U = S_(x, y - 1), D = S_(x, y + 1), L = S_(x - 1, y), Rr = S_(x + 1, y);
          if (U && D && L && Rr) continue;
          mark.push([o, D && Rr]);
        }
        for (const [o, lit] of mark) for (let j = 0; j < 3; j++) out[o * 4 + j] = lit ? softc[o * 3 + j] : olc[j] / 255.0;
      }
      if (k === 1 && mode !== 'nearest' && repair) {
        const A_ = (x, y) => x >= 0 && y >= 0 && x < W_ && y < H_ && out[(y * W_ + x) * 4 + 3] > 0, drop = [];
        for (let y = 0; y < H_; y++) for (let x = 0; x < W_; x++) {
          if (!(out[(y * W_ + x) * 4 + 3] > 0)) continue;
          if (!(A_(x - 1, y - 1) || A_(x, y - 1) || A_(x + 1, y - 1) || A_(x - 1, y) || A_(x + 1, y) || A_(x - 1, y + 1) || A_(x, y + 1) || A_(x + 1, y + 1))) drop.push(y * W_ + x);
        }
        for (const o of drop) { out[o * 4] = 0; out[o * 4 + 1] = 0; out[o * 4 + 2] = 0; out[o * 4 + 3] = 0; }
      }
      let w = W_, h = H_, img = new Uint8ClampedArray(W_ * H_ * 4);
      for (let i = 0; i < img.length; i++) img[i] = Math.floor(out[i] * 255.0 + 0.5);
      if (mode === 'native' && scale !== 1) {
        const big = new Uint8ClampedArray(W_ * scale * H_ * scale * 4);
        for (let y = 0; y < H_ * scale; y++) for (let x = 0; x < W_ * scale; x++) {
          const s = (Math.floor(y / scale) * W_ + Math.floor(x / scale)) * 4, d = (y * W_ * scale + x) * 4;
          big[d] = img[s]; big[d + 1] = img[s + 1]; big[d + 2] = img[s + 2]; big[d + 3] = img[s + 3];
        }
        img = big; w = W_ * scale; h = H_ * scale;
      }
      if (opts.bg) {
        for (let i = 0; i < img.length; i += 4) {
          const al = img[i + 3] / 255.0;
          for (let j = 0; j < 3; j++) img[i + j] = Math.floor(img[i + j] * al + opts.bg[j] * (1 - al) + 0.5);
          img[i + 3] = 255;
        }
      }
      return { width: w, height: h, data: img };
    }
  }
  /** Plays a frame-stepped clip for one character. It renders each distinct frame once and keeps it, so a looping clip costs nothing
      after its first pass. The game owns the clock:  const f = player.at(secondsSinceStart); if (f.changed) draw(f.image); */
  class ClipPlayer {
    constructor(rig, character, clip, opts = {}) { this.rig = rig; this.clip = clip; this.opts = Object.assign({ scale: 1, mode: 'native' }, opts); this.setCharacter(character); }
    get frames() { return this.rig.clipFrames(this.clip); }
    /** call when the look changes (outfit, hair, colours): the kept frames are thrown away */
    setCharacter(character) { this.character = character; this.cache = new Map(); this.last = -1; return this; }
    frame(i) {
      const s = this.rig.sampleClip(this.clip, i / Number(this.clip.fps)), ex = s.expression || 'calm';
      const key = JSON.stringify([s.pose.bones, s.pose.face, s.pose.hands, s.pose.props, s.pose.draw_order, ex]);   // held frames share one picture
      if (!this.cache.has(key)) this.cache.set(key, this.rig.render(this.character, s.pose, ex, this.opts));
      return this.cache.get(key);
    }
    at(seconds) { const index = this.rig.clipFrame(this.clip, seconds), changed = index !== this.last; this.last = index; return { index, changed, image: this.frame(index) }; }
  }
  const api = { Rig, ClipPlayer, decodePNG, encodePNG, mul, inv, apply, T, R, norm180 };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
    if (require.main === module) {            // node rig6.js <package> <character id> <pose> <expression> <out.png> [--scale n] [--mode m]
      const fs = require('fs'), zlib = require('zlib'), a = process.argv.slice(2), rig = Rig.loadSync(a[0]);
      const chars = {}; for (const c of JSON.parse(fs.readFileSync(a[0] + '/Rig/characters.json', 'utf8'))) chars[c.id] = c;
      const opt = (n, d) => (a.includes(n) ? a[a.indexOf(n) + 1] : d);
      fs.writeFileSync(a[4], encodePNG(rig.render(chars[a[1]], a[2], a[3], { scale: Number(opt('--scale', 4)), mode: opt('--mode', 'native') }), zlib));
    }
  } else root.SelokanRig6 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
