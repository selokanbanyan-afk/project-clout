// ─────────────────────────────────────────────────────────────
// CHARACTER CREATOR (M10, ADR-028): opened by Settings → New game.
// The character stays on screen on the left; six tabs on the right:
//   Body · Face · Hair · Outfit · Identity · Review
// Every tab can be opened in any order and every choice is kept while
// moving between them. Start Day 1 builds the new game from what was
// chosen (game/commands.ts resetGame); Cancel leaves the game as it is.
//
// Every option comes from data/character.ts (the kit's real assets),
// data/niches.ts and data/traits.ts. Nothing here changes game rules.
// ─────────────────────────────────────────────────────────────

import { useMemo, useRef, useState, type ReactNode } from 'react';
import { useScrollTopOn } from '../../utils/scrollTop';
import type { PanelProps } from '../../app/panelTypes';
import { Button } from '../../components/Button';
import { CharacterView } from '../../character/CharacterView';
import {
  BODIES, BUILDS, DEFAULT_LOOK, DEFAULT_STARTER, HAIRSTYLES, HAIR_COLOURS, PREVIEW_EXPRESSIONS, SKIN_TONES,
  kitWardrobe, randomLook, randomStarter, starterChoices, starterFor, type CharacterLook, type Option, type StarterOutfit,
} from '../../data/character';
import { FaceFields, HairFields } from './LookFields';
import { CreatorFigure, type Focus } from './CreatorFigure';
import { LookThumb } from '../../character/LookThumb';
import { OUTFIT_VIEWS } from '../../character/characterAssets';
import { findClothing } from '../../data/clothing';
import { NICHES, nicheLabel } from '../../data/niches';
import { TRAITS } from '../../data/traits';
import { resetGame } from '../../game/commands';
import { beginSaving } from '../../game/save';
import { confirmLeaveCreator } from '../../app/newGame';
import { coldOpenResult, showBridge } from '../../app/front';
import { Icon } from '../../components/Icon';
import { randomHandle } from '../../data/handleWords';
import { checkHandle } from '../../game/selectors';
import './CharacterCreator.css';
import { tx } from '../../text/language';

type Tab = 'body' | 'face' | 'hair' | 'outfit' | 'identity' | 'review';
const TABS: { key: Tab; label: string }[] = [
  { key: 'body', label: tx('Body', 'Badan') }, { key: 'face', label: tx('Face', 'Wajah') }, { key: 'hair', label: tx('Hair', 'Rambut') },
  { key: 'outfit', label: tx('Outfit', 'Outfit') }, { key: 'identity', label: tx('Identity', 'Identitas') }, { key: 'review', label: tx('Review', 'Cek lagi') },
];

export function CharacterCreator({ onOpen }: PanelProps) {
  const [tab, setTab] = useState<Tab>('body');
  // Each step starts at the top, so the first choices (hair style, say) are never missed.
  const body = useRef<HTMLDivElement>(null);
  useScrollTopOn(body, tab);
  // Step by step: a step opens once the player reaches it with Next; reached steps stay open to go back to.
  const [reached, setReached] = useState(0);
  const [look, setLook] = useState<CharacterLook>(DEFAULT_LOOK);
  const [outfit, setOutfit] = useState<StarterOutfit>(DEFAULT_STARTER);
  const [handle, setHandle] = useState('');
  const [niche, setNiche] = useState(NICHES[0].id);
  const [trait, setTrait] = useState('random');
  const [tips, setTips] = useState(true);
  const [expr, setExpr] = useState('calm');

  const wardrobe = useMemo(() => kitWardrobe(outfit), [outfit]);
  // ADR-105: the camera looks at what is being chosen: the last piece picked, or the row in the middle of the list.
  const [part, setPart] = useState<Focus>('full');
  const focus: Focus = tab === 'face' ? 'face' : tab === 'hair' ? 'hair' : tab === 'outfit' ? part : 'full';
  const lookAtRow = () => {
    const box = body.current?.getBoundingClientRect();
    if (!box) return;
    const middle = box.top + box.height / 2;
    const rows = [...body.current!.querySelectorAll<HTMLElement>('[data-focus]')];
    const off = (r: HTMLElement) => { const b = r.getBoundingClientRect(); return Math.max(b.top - middle, middle - b.bottom, 0); };
    // The end of the list is its last row, even where that one can't reach the middle.
    const el = body.current!;
    if (rows.length && el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 4) setPart(rows.at(-1)!.dataset.focus as Focus);
    else if (rows.length) setPart(rows.reduce((a, b) => (off(b) < off(a) ? b : a)).dataset.focus as Focus);
  };
  const handleCheck = checkHandle(handle);
  const handleOk = handle.trim() !== '' && !handleCheck.error;
  const index = TABS.findIndex((t) => t.key === tab);
  const canNext = tab !== 'identity' || handleOk;
  const next = () => { if (!canNext) return; const i = index + 1; setReached((r) => Math.max(r, i)); setTab(TABS[i].key); };

  const face = (change: Partial<CharacterLook['face']>) => setLook((l) => ({ ...l, face: { ...l.face, ...change } }));
  const randomise = () => { const next = randomLook(); setLook(next); setOutfit(randomStarter(Math.random, next.body)); };
  const start = () => {
    resetGame('new', { niche, trait: trait === 'random' ? undefined : trait, handle: handleCheck.handle, look, outfit, tutorial: { tips, coldOpen: coldOpenResult() } });
    beginSaving();
    // v0.9: the creator closes at the fade's switch, so the Studio never shows through (app/front.ts).
    showBridge(() => onOpen(null));
  };
  // M13 C4: leaving the creator goes back to the title (it asks first).
  const backToTitle = () => confirmLeaveCreator(() => onOpen(null));

  return (
    <div className="creator">
      <section className="creator__stage" aria-label={tx('Your character', 'Karaktermu')}>
        {/* Lead, Dec 17: on the Body step the character is shown in their undergarments. */}
        <CreatorFigure look={look} wardrobe={tab === 'body' ? [] : wardrobe} expression={expr} focus={focus} />
        <div className="creator__tools">
          <div className="seg" role="radiogroup" aria-label={tx('Preview expression', 'Ekspresi pratinjau')}>
            {PREVIEW_EXPRESSIONS.map((e) => (
              <button key={e.id} type="button" role="radio" aria-checked={expr === e.id} className={`segb ${expr === e.id ? 'on' : ''}`} onClick={() => setExpr(e.id)}>{e.name}</button>
            ))}
          </div>
          <Button variant="secondary" onClick={randomise} title={tx('A random body, face, hair and outfit. Your name, niche and trait stay.', 'Badan, wajah, rambut, dan outfit acak. Nama, niche, dan sifatmu tetap.')}>{tx('Randomize', 'Acak')}<span className="creator__look-word">{tx(' look', ' tampilan')}</span></Button>
        </div>
      </section>

      <section className="creator__panel" aria-label={tx('Choices', 'Pilihan')}>
        <ol className="csteps" role="tablist" aria-label={tx('Steps', 'Langkah')}>
          {TABS.map((t, i) => {
            const state = i === index ? 'now' : i <= reached ? 'done' : 'next';
            return (
              <li key={t.key} className={`cstep cstep--${state}`}>
                <button type="button" role="tab" aria-selected={i === index} disabled={i > reached} onClick={() => setTab(t.key)} title={i > reached ? tx('Finish the earlier steps first', 'Selesaikan langkah sebelumnya dulu') : undefined}>
                  <span className="cstep__n" aria-hidden="true">{state === 'done' && i < reached ? '✓' : i + 1}</span>
                  <span className="cstep__l">{t.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
        <div ref={body} className="creator__body" onScroll={tab === 'outfit' ? lookAtRow : undefined}>
          {tab === 'body' && (
            <>
              <p className="creator__lead mu">{tx('These three can\'t be changed once you start.', 'Tiga hal ini tidak bisa diubah setelah mulai.')}</p>
              <Row label={tx('Body type', 'Tipe badan')} note={tx('Also sets your pronouns', 'Juga menentukan kata gantimu dalam bahasa Inggris')}>
                <BodyThumbs options={BODIES} value={look.body} look={(body) => ({ ...look, body })} onPick={(body) => { setLook((l) => ({ ...l, body })); setOutfit((o) => starterFor(o, body)); }} />
              </Row>
              <Row label={tx('Build', 'Postur')}>
                <BodyThumbs options={BUILDS} value={look.build} look={(build) => ({ ...look, build })} onPick={(build) => setLook((l) => ({ ...l, build }))} />
              </Row>
              <Row label={tx('Skin tone', 'Warna kulit')}>
                <Swatches options={SKIN_TONES} value={look.skin} onPick={(skin) => setLook((l) => ({ ...l, skin }))} />
              </Row>
            </>
          )}

          {tab === 'face' && <FaceFields look={look} onFace={face} />}

          {tab === 'hair' && <HairFields look={look} onLook={setLook} />}

          {tab === 'outfit' && <p className="creator__lead mu">{tx('You can buy more clothes at the shops.', 'Baju lainnya bisa dibeli di toko.')}</p>}
          {tab === 'outfit' && starterChoices(look.body).map((c) => (
            <Row key={c.slot} label={c.label} focus={c.slot}>
              <div className="creator__thumbs creator__thumbs--wide">
                {c.items.map((id) => {
                  const item = findClothing(id)!;
                  const on = outfit[c.slot] === id;
                  return (
                    <button key={id} type="button" className={`creator__thumb ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => { setOutfit((o) => ({ ...o, [c.slot]: id })); setPart(c.slot as Focus); }}>
                      <LookThumb character={{ look, wardrobe: kitWardrobe({ ...outfit, [c.slot]: id }) }} view={OUTFIT_VIEWS[c.slot]} scale={2} />
                      <span>{item.name}</span>
                      <span className="mu">#{item.style}</span>
                    </button>
                  );
                })}
              </div>
            </Row>
          ))}

          {tab === 'identity' && (
            <>
              <Row label={tx('Handle', 'Handle')}>
                <label className="creator__handle">
                  <span aria-hidden="true">@</span>
                  <input className="text-input" value={handle} onChange={(e) => setHandle(e.target.value)} placeholder={tx('your.name', 'nama.kamu')} maxLength={21} aria-label={tx('Handle', 'Handle')} />
                  {/* M13 C1: a die fills a valid handle, so the first post can come without typing. */}
                  <button type="button" className="creator__die" onClick={() => setHandle(randomHandle())} aria-label={tx('Roll a random handle', 'Pilihkan handle acak')} title={tx('Roll a random handle', 'Pilihkan handle acak')}><Icon name="dice" size={32} /></button>
                </label>
                {!handle && <span className="small creator__die-hint">{tx('Tap the die for a random one.', 'Ketuk dadu untuk nama acak.')}</span>}
                <span className={handleCheck.error && handle ? 'inline-error' : 'small muted'}>{handle ? (handleCheck.error ?? tx(`You'll be ${handleCheck.handle}`, `Kamu jadi ${handleCheck.handle}`)) : tx('3 to 20 letters, numbers, "." or "_".', '3 sampai 20 huruf, angka, "." atau "_".')}</span>
              </Row>
              <Row label={tx('Niche', 'Niche')}>
                <div className="tgrid creator__cards">
                  {NICHES.map((n) => (
                    <button key={n.id} type="button" className={`tcard ${niche === n.id ? 'sel' : ''}`} aria-pressed={niche === n.id} onClick={() => setNiche(n.id)}>
                      <span className="nm">{nicheLabel(n.id)}<span className="pick">{tx(tx('PICKED', 'DIPILIH'), 'DIPILIH')}</span></span>
                      <span className="ds">{n.fantasy}</span>
                      <span className="ds">+ {n.strength}</span>
                      <span className="ds">− {n.weakness}</span>
                    </button>
                  ))}
                </div>
              </Row>
              <Row label={tx('Trait', 'Sifat')}>
                <div className="tgrid creator__cards">
                  <button type="button" className={`tcard ${trait === 'random' ? 'sel' : ''}`} aria-pressed={trait === 'random'} onClick={() => setTrait('random')}>
                    <span className="nm">{tx(tx('Surprise me', 'Acak saja'), 'Terserah nasib')}<span className="pick">{tx(tx('PICKED', 'DIPILIH'), 'DIPILIH')}</span></span>
                    <span className="ds">{tx('You find out when you start', 'Ketahuan setelah mulai')}</span>
                  </button>
                  {TRAITS.map((t) => (
                    <button key={t.id} type="button" className={`tcard ${trait === t.id ? 'sel' : ''}`} aria-pressed={trait === t.id} onClick={() => setTrait(t.id)}>
                      <span className="nm">{t.name}<span className="pick">{tx(tx('PICKED', 'DIPILIH'), 'DIPILIH')}</span></span>
                      <span className="ds">{t.note}</span>
                    </button>
                  ))}
                </div>
              </Row>
            </>
          )}

          {tab === 'review' && (
            <div className="creator__review">
              <div className="creator__portrait"><CharacterView look={look} wardrobe={wardrobe} activity={{ kind: 'still', expression: 'happy' }} view="head" scale={3} label={tx('Profile picture', 'Foto profil')} /></div>
              <dl className="creator__facts">
                <Fact label={tx('Handle', 'Handle')} to={() => setTab('identity')}>{handleOk ? handleCheck.handle : <span className="inline-error">{tx('Choose a handle', 'Pilih handle')}</span>}</Fact>
                <Fact label={tx('Niche', 'Niche')} to={() => setTab('identity')}>{nicheLabel(niche)}</Fact>
                <Fact label={tx('Trait', 'Sifat')} to={() => setTab('identity')}>{trait === 'random' ? tx('Surprise me', 'Acak saja') : TRAITS.find((t) => t.id === trait)?.name}</Fact>
                <Fact label={tx('Body', 'Badan')} to={() => setTab('body')}>{BODIES.find((b) => b.id === look.body)?.name}, {BUILDS.find((b) => b.id === look.build)?.name}, {SKIN_TONES.find((t) => t.id === look.skin)?.name}</Fact>
                <Fact label={tx('Hair', 'Rambut')} to={() => setTab('hair')}>{HAIRSTYLES.find((h) => h.id === look.hair.id)?.name}, {HAIR_COLOURS.find((c) => c.id === look.hair.color)?.name}</Fact>
                <Fact label={tx('Outfit', 'Outfit')} to={() => setTab('outfit')}>{Object.values(outfit).map((id) => findClothing(id!)?.name).join(', ')}</Fact>
              </dl>
              <p className="small muted">{tx('You can\'t change body and skin tone later. Hair, face and makeup can change in Style.', 'Badan dan warna kulit tidak bisa diubah nanti. Rambut, wajah, dan makeup bisa diganti di Gaya.')}</p>
              {/* M13 C3: off = no pop-ups, pointers or lock; the story still plays. */}
              <label className="creator__tips"><input type="checkbox" checked={tips} onChange={(e) => setTips(e.target.checked)} /> {tx('Show Brian\'s tips', 'Tampilkan tips Brian')}</label>
            </div>
          )}
        </div>

        <footer className="creator__foot">
          <Button variant="tertiary" onClick={backToTitle}>{tx('Back to title', 'Ke layar judul')}</Button>
          <span className="creator__steps">{index + 1} / {TABS.length}</span>
          {index > 0 && <Button variant="secondary" onClick={() => setTab(TABS[index - 1].key)}>{tx('Back', 'Kembali')}</Button>}
          {tab !== 'review'
            ? <Button onClick={next} disabled={!canNext} sub={canNext ? undefined : tx('Choose a handle first', 'Pilih handle dulu')}>{tx('Next', 'Lanjut')}: {TABS[index + 1].label}</Button>
            : <Button onClick={start} disabled={!handleOk} sub={handleOk ? undefined : tx('Choose a handle first', 'Pilih handle dulu')}>{tx('Start Day 1', 'Mulai Hari 1')}</Button>}
        </footer>
      </section>
    </div>
  );
}

/** Body and build choices as pictures of the character in their undergarments (lead, Dec 17). */
function BodyThumbs<T extends string>({ options, value, look, onPick }: { options: Option<T>[]; value: T; look: (id: T) => CharacterLook; onPick: (id: T) => void }) {
  return (
    <div className="creator__thumbs creator__thumbs--body" role="radiogroup">
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} className={`creator__thumb ${o.id === value ? 'on' : ''}`} title={o.name} onClick={() => onPick(o.id)}>
          <CharacterView look={look(o.id)} wardrobe={[]} activity={{ kind: 'still' }} className="creator__mini" label={o.name} />
          <span>{o.name}</span>
        </button>
      ))}
    </div>
  );
}

export function Row({ label, note, focus, children }: { label: string; note?: ReactNode; /** What the big picture looks at while this row is in the middle of the list. */ focus?: string; children: ReactNode }) {
  return (
    <div className="creator__row" data-focus={focus}>
      <div className="creator__rowh"><b>{label}</b>{note && <span className="mu">{note}</span>}</div>
      {children}
    </div>
  );
}

export function Choices<T extends string>({ options, value, onPick, big }: { options: Option<T>[]; value: T; onPick: (v: T) => void; big?: boolean }) {
  return (
    <div className={`seg ${big ? 'seg--big' : ''}`} role="radiogroup">
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} className={`segb ${o.id === value ? 'on' : ''}`} onClick={() => onPick(o.id)}>{o.name}</button>
      ))}
    </div>
  );
}

export function Swatches<T extends string | number>({ options, value, onPick }: { options: Option<T>[]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="creator__swatches" role="radiogroup">
      {options.map((o) => (
        <button key={String(o.id)} type="button" role="radio" aria-checked={o.id === value} aria-label={o.name} title={o.name} className={`creator__swatch ${o.id === value ? 'on' : ''}`} style={{ background: o.swatch }} onClick={() => onPick(o.id)} />
      ))}
    </div>
  );
}

function Fact({ label, children, to }: { label: string; children: ReactNode; to: () => void }) {
  return (
    <div className="creator__fact">
      <dt>{label}</dt>
      <dd>{children}</dd>
      <button type="button" className="link" onClick={to}>{tx('Change', 'Ubah')}</button>
    </div>
  );
}
