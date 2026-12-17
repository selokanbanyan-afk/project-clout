// ─────────────────────────────────────────────────────────────
// UI LAB · THE DECK: a design mockup, not part of the game.
//
// Open http://localhost:5173/ui-lab/index.html while `npm run dev` runs.
// It uses the real scene engine, character, icons and theme tokens, with
// the Day 6 demo state. It never starts saving, so it can't touch a save.
// Post results and fan numbers in here are samples. `npm run build`
// ignores this folder; delete it any time.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/styles/tokens.css';
import { useGameState } from '../src/app/useGameState';
import type { RigCharacter } from '../src/character/characterAssets';
import { Avatar } from '../src/components/Avatar';
import { Icon, type IconName } from '../src/components/Icon';
import { DAY_SLOTS, HEAT_MAX } from '../src/config/gameConfig';
import { kitWardrobe, rigCharacter } from '../src/data/character';
import { findHome } from '../src/data/homes';
import { getFollowers, getHeat, getHeatBand, getTier, tierProgress } from '../src/game/selectors';
import { dueTonight } from '../src/shell/cashLedger';
import { formatMoney, formatNumber } from '../src/utils/format';
import { SceneView, type ActorSpec } from '../src/world/SceneView';
import { usePlace } from '../src/world/StudioScene';
import './deck.css';

// ── Skins: today's themes as hardware. `row` = the theme's row in the icon sheets; `y` = which band of the
//    960 × 540 scene picture the keys show. Colours are in deck.css ([data-theme]). ──
const SKINS = [
  { id: 'nebula', name: 'Nebula', row: 8, x: -215, y: -310 },
  { id: 'nostalgic', name: 'Nostalgic', row: 4, x: -90, y: -265 },
  { id: 'aero', name: 'Aero', row: 5, x: -130, y: -250 },
  { id: 'sugar-gloss', name: 'Sugar Gloss', row: 2, x: -130, y: -220 },
  { id: 'crimson', name: 'Crimson', row: 7, x: -130, y: -270 },
  { id: 'metro', name: 'Metro', row: 6, x: -130, y: -260 },
  { id: 'night-terminal', name: 'Night Terminal', row: 3, x: -130, y: -200 },
  { id: 'cyber-sigil', name: 'Cyber Sigil', row: 1, x: -130, y: -200 },
] as const;
type Skin = (typeof SKINS)[number];
const skinVars = (s: Skin) => ({ '--row': s.row, '--icon-row': Math.min(s.row, 3), '--wall': `url('/assets/ui/backgrounds/bg_${s.id}_preview.png')`, '--wx': `${s.x}px`, '--wy': `${s.y}px` }) as CSSProperties;

const KEYS: { id: string; label: string; icon: IconName }[] = [
  { id: 'studio', label: 'Studio', icon: 'studio' },
  { id: 'action', label: 'Action', icon: 'actions' },
  { id: 'flaunt', label: 'Flaunt', icon: 'social' },
  { id: 'map', label: 'Map', icon: 'map' },
  { id: 'team', label: 'Team', icon: 'team' },
];
const SLOT_ICON: IconName[] = ['morning', 'afternoon', 'evening', 'night'];

type Post = { id: string; name: string; icon: IconName; fans: [number, number]; likes: [number, number] };
const POSTS: Post[] = [
  { id: 'photo', name: 'Photo', icon: 'views', fans: [16, 24], likes: [108, 162] },
  { id: 'video', name: 'Short video', icon: 'play', fans: [17, 26], likes: [111, 167] },
  { id: 'outfit', name: 'Outfit transition', icon: 'style', fans: [15, 24], likes: [116, 175] },
];
const LOCKED = [['Livestream', 'Rising'], ['Collab', 'Rising'], ['Brand deal', 'Influencer']];

type Clip = { name: string; icon: IconName; gain: string } | null;
type Panel = 'action' | 'skins' | null;

/** A number that rolls to its new value. */
function Roll({ value, money }: { value: number; money?: boolean }) {
  const [shown, setShown] = useState(value);
  const at = useRef(value);
  useEffect(() => {
    const from = at.current, t0 = performance.now();
    if (from === value) return;
    let raf = 0;
    const step = (t: number) => {
      const k = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1, (t - t0) / 700);
      at.current = Math.round(from + (value - from) * (1 - (1 - k) ** 3));
      setShown(at.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{money ? formatMoney(shown) : formatNumber(shown)}</>;
}

function Note({ icon, children, onClick }: { icon: IconName; children: ReactNode; onClick: () => void }) {
  return <button type="button" className="note px-box" onClick={onClick}><Icon name={icon} size={16} /><span>{children}</span></button>;
}

function Deck() {
  const demo = useGameState();
  const [skin, setSkin] = useState<Skin>(() => SKINS.find((s) => s.id === new URLSearchParams(location.search).get('skin')) ?? SKINS[0]);
  const [panel, setPanel] = useState<Panel>(null);
  const [slot, setSlot] = useState(0);
  const [day, setDay] = useState(demo.player.day);
  const [clips, setClips] = useState<Clip[]>([null, null, null, null]);
  const [extra, setExtra] = useState(0);
  const [gain, setGain] = useState<{ text: string; at: number } | null>(null);
  const [say, setSay] = useState('');

  useEffect(() => { document.documentElement.setAttribute('data-theme', skin.id); }, [skin]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPanel(null); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => { if (!say) return; const t = setTimeout(() => setSay(''), 2200); return () => clearTimeout(t); }, [say]);

  const { player } = demo;
  const home = findHome(demo.owned.homeId);
  const state = useMemo(() => ({ ...demo, day: { ...demo.day, slotIndex: Math.min(slot, 3) } }), [demo, slot]);
  const place = usePlace(state, home);
  const character = useMemo(() => rigCharacter(demo.look, kitWardrobe(demo.wardrobe.equipped)) as RigCharacter, [demo.look, demo.wardrobe.equipped]);
  const actors: ActorSpec[] = useMemo(() => [{ key: 'me', character, mode: panel === 'action' ? { kind: 'phone' } : { kind: 'wander' } }], [character, panel]);

  const tier = tierProgress(player);
  const heat = getHeat(player);
  const lit = Math.max(1, Math.round((heat / HEAT_MAX) * 12));
  const done = slot > 3;
  const night = slot === 3;

  const fill = (clip: NonNullable<Clip>, fans: number) => {
    setClips((c) => c.map((x, i) => (i === slot ? clip : x)));
    setSlot(slot + 1);
    setPanel(null);
    if (fans) { setExtra((n) => n + fans); setGain({ text: `+${fans}`, at: Date.now() }); }
  };
  const post = (p: Post, auto: boolean) => { const fans = auto ? p.fans[0] : p.fans[1]; fill({ name: p.name, icon: p.icon, gain: `+${fans} fans` }, fans); };
  const main = done ? { label: 'Sleep', sub: `End day ${day}` } : night ? { label: 'Moderate', sub: 'Night slot' } : { label: 'Next action', sub: `${DAY_SLOTS[slot]} slot` };
  const press = () => {
    if (done) { setClips([null, null, null, null]); setSlot(0); setDay(day + 1); setGain(null); }
    else if (night) fill({ name: 'Moderated', icon: 'comment', gain: 'Heat cooled' }, 0);
    else setPanel(panel === 'action' ? null : 'action');
  };
  const later = (what: string) => setSay(`${what} isn’t in this mockup`);
  const onKeyPress = (id: string) => { if (id === 'studio') setPanel(null); else if (id === 'action') { if (night || done) setSay(done ? 'Every slot is used' : 'Moderation comes first tonight'); else setPanel('action'); } else later(KEYS.find((k) => k.id === id)!.label); };
  const active = panel === 'action' ? 'action' : 'studio';

  return (
    <div className="lab" style={skinVars(skin)}>
      <main className="room">
        <SceneView place={place} actors={actors} motion fit="cover" walkOnClick label={`${home.name}: your character walking around`} onActorClick={() => later('Style')} />

        <section className="score" aria-label="You">
          <button type="button" className="me" onClick={() => later('Profile')} aria-label={`Open profile: ${player.handle}`}>
            <span className="me__pic px-box"><Avatar avatar={player.avatar} size={56} /></span>
            <span className="me__who"><b>{player.handle}</b><span>{getTier(player)} · {player.niche}</span></span>
          </button>
          <div className="big" aria-label="Followers"><Icon name="followers" size={32} /><span className="digits"><Roll value={getFollowers(player) + extra} /></span>
            {gain && <span key={gain.at} className="gain digits">{gain.text}</span>}</div>
          <div className="climb"><span className="bar"><i style={{ width: `${Math.max(3, tier.fraction * 100)}%` }} /></span><span>{formatNumber(Math.max(0, (tier.needed ?? 0) - extra))} to {tier.next}</span></div>
          <div className="cash" aria-label="Cash"><Icon name="money" size={32} /><span className="digits"><Roll value={player.money} money /></span><span className="due">{formatMoney(dueTonight(demo).total)} due tonight</span></div>
        </section>

        <div className="tools">
          <button type="button" className="tool px-box" aria-pressed={panel === 'skins'} onClick={() => setPanel(panel === 'skins' ? null : 'skins')}><span className="chip" />Skins</button>
          <button type="button" className="tool px-box" onClick={() => later('Settings')}><Icon name="settings" size={16} />Settings</button>
        </div>

        {!panel && (
          <>
            <div className="spots">
              {['Style', 'Home', 'Equipment'].map((s) => <button key={s} type="button" className="spot px-box" onClick={() => later(s)}>{s}</button>)}
            </div>
            <div className="notes" aria-label="Notifications">
              <Note icon="trend" onClick={() => onKeyPress('action')}><b>#{demo.trend.tag || 'Y2K'}</b> is trending</Note>
              <Note icon="trophy" onClick={() => later('Goals')}><b>Next goal</b> Publish your first post</Note>
              <Note icon="mail" onClick={() => later('Brand offers')}><b>2 brand offers</b> open to you</Note>
            </div>
          </>
        )}

        {panel === 'action' && (
          <section className="sheet px-box" aria-label="Choose an action">
            <header><h2>{DAY_SLOTS[slot]} post</h2><button type="button" className="x" aria-label="Close" onClick={() => setPanel(null)}><Icon name="close" size={16} /></button></header>
            <div className="sheet__body">
              {POSTS.map((p) => (
                <article key={p.id} className="post">
                  <span className="post__ic"><Icon name={p.icon} size={32} /></span>
                  <div className="post__tx">
                    <h3>{p.name}</h3>
                    <p><span title="Estimated new fans"><Icon name="fan" size={16} />+{p.fans[0]}–{p.fans[1]}</span><span title="Estimated likes"><Icon name="heart" size={16} />{p.likes[0]}–{p.likes[1]}</span></p>
                    <p className="fit"><Icon name="trend" size={16} />Fits #{demo.trend.tag || 'Y2K'}</p>
                  </div>
                  <div className="post__go">
                    <button type="button" className="go" onClick={() => post(p, false)}>Play</button>
                    <button type="button" className="auto" onClick={() => post(p, true)} title="Reduced rewards">Auto-post</button>
                  </div>
                </article>
              ))}
              <ul className="locked">{LOCKED.map(([n, t]) => <li key={n}><Icon name="lock" size={16} /><b>{n}</b><span>{t}</span></li>)}</ul>
            </div>
          </section>
        )}

        {panel === 'skins' && (
          <section className="sheet px-box" aria-label="Skins">
            <header><h2>Skins</h2><button type="button" className="x" aria-label="Close" onClick={() => setPanel(null)}><Icon name="close" size={16} /></button></header>
            <div className="sheet__body skins" role="radiogroup" aria-label="Deck skin">
              {SKINS.map((s) => (
                <button key={s.id} type="button" role="radio" aria-checked={s.id === skin.id} className="skin" onClick={() => setSkin(s)}>
                  <span className="mini px-box" data-theme={s.id} style={skinVars(s)}><i /><i /><i /><u /></span>
                  <span>{s.name}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {say && <div className="say px-box" role="status">{say}</div>}
      </main>

      <footer className="deck">
        <section className="reel" aria-label={`Day ${day}`}>
          <header><b className="digits">Day {day}</b>{!done && <button type="button" onClick={() => later('Sleep early')}>Sleep early</button>}</header>
          <ol>
            {DAY_SLOTS.map((s, i) => (
              <li key={s} className={i === slot ? 'now' : clips[i] ? 'cut' : ''} aria-current={i === slot ? 'step' : undefined}>
                <span className="frame"><Icon name={clips[i]?.icon ?? SLOT_ICON[i]} size={32} /></span>
                <b>{s}</b>
                <span>{clips[i]?.gain ?? (i === slot ? 'Now' : i === 3 ? 'Moderate' : 'Free')}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="level" role="meter" aria-label={`Heat: ${getHeatBand(player)}`} aria-valuemin={0} aria-valuemax={HEAT_MAX} aria-valuenow={heat}>
          <span className="leds">{Array.from({ length: 12 }, (_, i) => <i key={i} className={i < lit ? 'on' : ''} data-band={Math.floor(i / 3)} />)}</span>
          <span><b>Heat</b>{getHeatBand(player)}</span>
        </section>

        <nav className="keys" aria-label="Main navigation">
          {KEYS.map((k, i) => (
            <button key={k.id} type="button" className="key" aria-current={active === k.id ? 'page' : undefined} style={{ '--i': i } as CSSProperties} onClick={() => onKeyPress(k.id)}>
              <span className="key__lcd"><Icon name={k.icon} size={64} className="i64" /><Icon name={k.icon} size={32} className="i32" /></span>
              <span className="key__nm">{k.label}</span>
              {k.id === 'flaunt' && <em>1</em>}
            </button>
          ))}
        </nav>

        <button type="button" className="rec" onClick={press}><b>{main.label}</b><span>{main.sub}</span></button>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<Deck />);
