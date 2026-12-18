// UI LAB CHECK: open /ui-lab/game.html and paste `await (await import('/ui-lab/check.js')).run()` in the browser console.
// For every theme and main screen it lists text that is hard to read (contrast under 4:1),
// anything wider than the screen, and lists whose items differ in size. Nothing is changed or saved.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const cols = (s) => [...s.matchAll(/rgba?\(([^)]+)\)|color\(srgb ([^)]+)\)/g)].map((m) => { const v = (m[1] ?? m[2]).split(/[\s,/]+/).filter(Boolean).map(Number); const k = m[1] ? 1 : 255; return [v[0] * k, v[1] * k, v[2] * k, v[3] ?? 1]; });
const lum = (c) => { const f = c.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
function behind(el) {
  for (let e = el; e; e = e.parentElement) {
    const s = getComputedStyle(e);
    if (s.backgroundImage.includes('url(')) return null;
    const solid = cols(s.backgroundImage).filter((c) => c[3] > 0.6); if (solid.length) return solid;
    const c = cols(s.backgroundColor)[0]; if (c && c[3] > 0.6) return [c];
  }
  return null;
}
function read() {
  const bad = {};
  for (const el of document.querySelectorAll('.game *')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || !el.getClientRects().length || el.closest('.scene, .tprev, .town, .set .wb canvas, :disabled, .lockable.is-locked')) continue;
    const bg = behind(el), fg = cols(getComputedStyle(el).color)[0]; if (!bg || !fg) continue;
    const r = Math.min(...bg.map((b) => ratio(fg, b))); if (r < 4) bad[`${el.className || el.parentElement.className || el.tagName}: "${el.textContent.trim().slice(0, 18)}"`] = +r.toFixed(1);
  }
  return bad;
}
function uneven() {
  const out = [];
  for (const p of document.querySelectorAll('.fz *')) { const h = [...p.children].filter((c) => /fz-(row|post|btn)\b/.test(c.className)).map((c) => c.offsetHeight); if (new Set(h).size > 1) out.push(`${p.className}: ${h}`); }
  return out;
}
const nav = (t) => [...document.querySelectorAll('.navi')].find((b) => b.textContent.includes(t))?.click();
const tap = (t) => [...document.querySelectorAll('.panel button')].find((b) => b.textContent.trim().startsWith(t))?.click();
const SCREENS = { studio: () => nav('Studio'), content: () => nav('Action'), jobs: () => tap('Jobs'), hangouts: () => tap('Hangouts'), feed: () => nav('Flaunt'), discover: () => tap('Discover'), offers: async () => { tap('Inbox'); await wait(150); tap('Offers'); }, insights: async () => { tap('Profile'); await wait(150); tap('Insights'); }, team: () => nav('Team'), goals: async () => { nav('Studio'); await wait(150); document.querySelector('.goals')?.click(); }, appearance: () => [...document.querySelectorAll('.tool')][0]?.click() };
export async function run(themes = ['nostalgic', 'aero', 'sugar-gloss', 'netspace-classic', 'nebula', 'cyber-sigil', 'night-terminal', 'metro', 'crimson']) {
  const out = {}, root = document.documentElement, still = document.createElement('style');
  still.textContent = '* { transition: none !important; }'; document.head.append(still);
  for (const [screen, go] of Object.entries(SCREENS)) {
    await go(); await wait(450);
    for (const t of themes) {
      if (t === 'netspace-classic') { delete root.dataset.theme; root.dataset.variant = 'classic'; } else { root.dataset.theme = t; delete root.dataset.variant; }
      await wait(60);
      for (const [k, v] of Object.entries(read())) ((out[k] ??= {})[v] ??= new Set()).add(t);
    }
    const u = uneven(); if (u.length) out[`uneven on ${screen}`] = u;
    if (document.documentElement.scrollWidth > innerWidth) out[`too wide on ${screen}`] = document.documentElement.scrollWidth;
  }
  still.remove();
  for (const k in out) if (!Array.isArray(out[k])) for (const r in out[k]) if (out[k][r] instanceof Set) out[k][r] = [...out[k][r]].join(' ');
  return out;
}
