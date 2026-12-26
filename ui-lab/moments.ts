// TIER AND MILESTONE CUTSCENES, STUDY PAGE (Dec 21): the real game (the Day 6 demo) with a toolbar that plays
// every cutscene. Storage is switched off, so your save and theme are never read or changed.
// ?play=Micro or ?play=100 opens one; ?theme=<id> picks a theme.
// ?sheet=<id> shows a contact sheet instead (every shot at several moments); &w=&h= sets the frame's size, &from=&to= the time in ms.
import { createElement as h, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { THEMES, applyTheme, type ThemeId } from '../src/app/uiSettings';

Storage.prototype.getItem = () => null;
Storage.prototype.setItem = () => {};
Storage.prototype.removeItem = () => {};
Storage.prototype.clear = () => {};

await import('../src/main');
const { resetGame } = await import('../src/game/commands');
const { hideTitle } = await import('../src/app/front');
const { getState } = await import('../src/game/store');
const { MILESTONES } = await import('../src/data/goals');
const { FOLLOWER_TIERS } = await import('../src/config/gameConfig');
const { TierMoment, MilestoneMoment } = await import('../src/flow/screens/MomentScreens');
const { tierMoment, milestoneMoment } = await import('../src/story/moments');
const { Stage } = await import('../src/story/cinema/engine');
const { allSets } = await import('../src/story/cinema/cards');
resetGame('demo');
hideTitle();

const params = new URLSearchParams(location.search);
const asked = params.get('theme');
if (THEMES.some((t) => t.id === asked)) applyTheme(asked as ThemeId);

/** Every cutscene in the order a player meets them. */
const ALL = [
  ...FOLLOWER_TIERS.filter((t) => t.minFollowers > 0).map((t) => ({ id: t.name as string, at: t.minFollowers as number, label: `${t.name} (tier)`, index: -1 })),
  ...MILESTONES.map((m, index) => ({ id: String(m.at), at: m.at, label: m.name, index })),
].sort((a, b) => a.at - b.at);
const made = (id: string) => (/^\d+$/.test(id) ? milestoneMoment(getState(), Number(id)) : tierMoment(getState(), id));

/** A contact sheet: the frames the cutscene shows at even steps, drawn by the same renderer. */
async function sheet(id: string) {
  const m = made(id);
  if (!m) return;
  const W = Number(params.get('w') ?? 480), H = Number(params.get('h') ?? 270), n = Number(params.get('n') ?? 16), cols = Number(params.get('cols') ?? 4);
  const st = new Stage(document.createElement('canvas'));
  st.fit(W, H, 1);
  await st.load(...allSets([m.tl]));
  const out = document.createElement('canvas');
  out.width = W * cols; out.height = (H + 12) * Math.ceil(n / cols);
  const x = out.getContext('2d')!;
  x.fillStyle = '#000'; x.fillRect(0, 0, out.width, out.height); x.font = '11px monospace';
  for (let i = 0; i < n; i++) {
    const from = Number(params.get('from') ?? 200), to = Number(params.get('to') ?? m.tl.end! + 2000), at = Math.round(from + (i * (to - from)) / n), cx = (i % cols) * W, cy = Math.floor(i / cols) * (H + 12);
    x.drawImage(st.snapshot(m.tl, at), cx, cy); x.fillStyle = '#fff'; x.fillText(`${at} ms · part ${m.beats.filter((b) => b <= at).length}`, cx + 4, cy + H + 10);
  }
  out.id = 'sheet'; out.style.cssText = 'position:fixed;left:0;top:0;z-index:9999;width:100%;image-rendering:auto;background:#000';
  document.body.append(out);
}

function Page() {
  const [now, setNow] = useState<{ id: string; run: number } | null>(params.get('play') ? { id: params.get('play')!, run: 0 } : null);
  useEffect(() => { document.documentElement.toggleAttribute('data-playing', !!now); }, [now]);
  const i = ALL.findIndex((a) => a.id === now?.id), play = (k: number) => setNow((v) => ({ id: ALL[(k + ALL.length) % ALL.length].id, run: (v?.run ?? 0) + 1 }));
  const item = ALL[i], done = () => setNow(null);
  return h('div', { className: 'app', style: { display: 'contents' } },
    h('div', { className: 'mol-bar' },
      h('button', { type: 'button', onClick: () => play(i < 0 ? 0 : i - 1), 'aria-label': 'Previous' }, '‹'),
      h('select', { value: now?.id ?? '', onChange: (e: { target: { value: string } }) => play(ALL.findIndex((a) => a.id === e.target.value)) },
        h('option', { value: '', disabled: true }, 'Choose a cutscene'),
        ALL.map((a) => h('option', { key: a.id, value: a.id }, `${a.at.toLocaleString('en-US')} · ${a.label}${made(a.id) ? '' : ' (missing)'}`))),
      h('button', { type: 'button', onClick: () => play(i + 1), 'aria-label': 'Next' }, '›'),
      h('button', { type: 'button', onClick: () => play(Math.max(0, i)) }, 'Replay')),
    item && (item.index < 0 ? h(TierMoment, { key: now!.run, tier: item.id, onDone: done }) : h(MilestoneMoment, { key: now!.run, index: item.index, onDone: done })));
}
const style = document.createElement('style');
style.textContent = `
  .mol-bar { position: fixed; z-index: 90; top: 6px; left: 50%; transform: translateX(-50%); display: flex; gap: 6px; padding: 6px 8px; border-radius: 12px; background: #1b1630; color: #fff; font: 600 13px system-ui; box-shadow: 0 6px 18px #0006; }
  .mol-bar button, .mol-bar select { font: inherit; padding: 4px 10px; border-radius: 8px; border: 0; background: #3a3160; color: #fff; }
  .mol-bar select { max-width: 46vw; }
  html[data-playing] .mol-bar { opacity: .35; } html[data-playing] .mol-bar:hover { opacity: 1; }
`;
document.head.append(style);
const mount = () => {
  const host = document.querySelector('.e2');
  if (!host) return requestAnimationFrame(mount);
  const el = document.createElement('div');
  el.style.display = 'contents';
  host.append(el);
  if (params.get('sheet')) void sheet(params.get('sheet')!); else createRoot(el).render(h(Page));
};
mount();
