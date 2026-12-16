// ─────────────────────────────────────────────────────────────
// LOOK FIELDS (M10 expansion, Character v0.6): the face, makeup and
// hair choices, shared by the creator and Style → Looks so both offer
// the same options. Every option list comes from data/character.ts.
// ─────────────────────────────────────────────────────────────

import { CharacterView } from '../../character/CharacterView';
import {
  BROW_COLOURS, BROW_SHAPES, EYELINERS, EYESHADOWS, EYE_SHAPES, FACIAL_HAIR, HAIRSTYLES, HAIR_COLOURS, IRIS_COLOURS, LASHES, LIP_SETS, MOLES, TWO_TONE,
  browColourFor, type CharacterFace, type CharacterHair, type CharacterLook, type TwoTone,
} from '../../data/character';
import { Choices, Row, Swatches } from './CharacterCreator';

/** Eyes, brows, lips, makeup, details and facial hair. */
export function FaceFields({ look, onFace }: { look: CharacterLook; onFace: (change: Partial<CharacterFace>) => void }) {
  const f = look.face;
  const makeup = (change: Partial<CharacterFace['makeup']>) => onFace({ makeup: { ...f.makeup, ...change } });
  return (
    <>
      <Row label="Eye shape"><Choices options={EYE_SHAPES} value={f.eyes} onPick={(eyes) => onFace({ eyes })} /></Row>
      <Row label="Eye colour" note={IRIS_COLOURS.find((c) => c.id === f.iris)?.name}><Swatches options={IRIS_COLOURS} value={f.iris} onPick={(iris) => onFace({ iris })} /></Row>
      <Row label="Lashes"><Choices options={LASHES} value={f.lash} onPick={(lash) => onFace({ lash })} /></Row>
      <Row label="Brows"><Choices options={BROW_SHAPES} value={f.brow} onPick={(brow) => onFace({ brow })} /></Row>
      <Row label="Brow and facial hair colour" note={BROW_COLOURS.find((c) => c.id === f.brow_color)?.name}><Swatches options={BROW_COLOURS} value={f.brow_color} onPick={(brow_color) => onFace({ brow_color })} /></Row>
      <Row label="Lips" note={LIP_SETS.find((c) => c.id === f.lips)?.name}><Swatches options={LIP_SETS} value={f.lips} onPick={(lips) => onFace({ lips })} /></Row>
      <Row label="Eyeliner"><Pick options={EYELINERS} value={f.makeup.liner} onPick={(liner) => makeup({ liner })} /></Row>
      <Row label="Eyeshadow"><Pick options={EYESHADOWS} value={f.makeup.shadow} onPick={(shadow) => makeup({ shadow })} /></Row>
      <Row label="Mole"><Choices options={MOLES} value={f.mole ?? 'none'} onPick={(m) => onFace({ mole: m === 'none' ? null : (m as CharacterFace['mole']) })} /></Row>
      <Row label="Facial hair"><Choices options={FACIAL_HAIR} value={f.beard ?? 'none'} onPick={(b) => onFace({ beard: b === 'none' ? null : (b as CharacterFace['beard']) })} /></Row>
      <Row label="Details">
        <div className="seg">
          <button type="button" className={`segb ${f.blush ? 'on' : ''}`} aria-pressed={f.blush} onClick={() => onFace({ blush: !f.blush })}>Blush</button>
          <button type="button" className={`segb ${f.freckles ? 'on' : ''}`} aria-pressed={f.freckles} onClick={() => onFace({ freckles: !f.freckles })}>Freckles</button>
        </div>
      </Row>
    </>
  );
}

/** Hair colour, a second colour (two-tone) and the 34 styles. */
export function HairFields({ look, onLook }: { look: CharacterLook; onLook: (next: CharacterLook) => void }) {
  const h = look.hair;
  const hair = (change: Partial<CharacterHair>) => onLook({ ...look, hair: { ...h, ...change } });
  const colour = (color: string) => {
    // Brows follow a natural hair colour until the player picks a brow colour themselves.
    const followed = look.face.brow_color === browColourFor(h.color, () => 0);
    onLook({ ...look, hair: { ...h, color }, face: followed ? { ...look.face, brow_color: browColourFor(color, () => 0) } : look.face });
  };
  const twoTone = (t: TwoTone | 'none') => {
    if (t === 'none') { const { color2: _c, two_tone: _t, ...one } = h; onLook({ ...look, hair: one }); return; }
    hair({ two_tone: t, color2: h.color2 ?? (h.color === 'pink' ? 'cobalt' : 'pink') });
  };
  return (
    <>
      <Row label="Hair colour" note={HAIR_COLOURS.find((c) => c.id === h.color)?.name}>
        <Swatches options={HAIR_COLOURS} value={h.color} onPick={colour} />
      </Row>
      <Row label="Two-tone"><Choices options={TWO_TONE} value={h.two_tone ?? 'none'} onPick={twoTone} /></Row>
      {h.two_tone && (
        <Row label="Second colour" note={HAIR_COLOURS.find((c) => c.id === h.color2)?.name}>
          <Swatches options={HAIR_COLOURS} value={h.color2 ?? h.color} onPick={(color2) => hair({ color2 })} />
        </Row>
      )}
      <Row label="Hairstyle" note={HAIRSTYLES.find((s) => s.id === h.style)?.name}>
        <div className="creator__thumbs">
          {HAIRSTYLES.map((s) => {
            const on = h.style === s.id;
            return (
              <button key={s.id} type="button" className={`creator__thumb ${on ? 'on' : ''}`} aria-pressed={on} title={s.name} onClick={() => hair({ style: s.id })}>
                <CharacterView look={{ ...look, hair: { ...h, style: s.id } }} wardrobe={[]} activity={{ kind: 'still' }} view="head" scale={2} label={s.name} />
                <span>{s.name}</span>
              </button>
            );
          })}
        </div>
      </Row>
    </>
  );
}

/** Choices where "None" means no value (makeup). */
function Pick({ options, value, onPick }: { options: { id: string; name: string; swatch?: string }[]; value: string | null; onPick: (v: string | null) => void }) {
  return <Choices options={options} value={value ?? 'none'} onPick={(v) => onPick(v === 'none' ? null : v)} />;
}
