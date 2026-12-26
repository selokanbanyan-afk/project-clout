// ─────────────────────────────────────────────────────────────
// LOOK FIELDS (M10 expansion, Character v0.6): the face, makeup and
// hair choices, shared by the creator and Style → Looks so both offer
// the same options. Every option list comes from data/character.ts.
// ─────────────────────────────────────────────────────────────

import { CharacterView } from '../../character/CharacterView';
import {
  BROW_SHAPES, EYELINERS, EYESHADOWS, EYE_SHAPES, FACE_SHAPES, FACIAL_HAIR, HAIRSTYLES, HAIR_COLOURS, HAIR_FX, IRIS_COLOURS, LIP_COLOURS, LIP_SHAPES, MARKS, NOSES,
  type CharacterFace, type CharacterHair, type CharacterLook,
} from '../../data/character';
import { Choices, Row, Swatches } from './CharacterCreator';
import { tx } from '../../text/language';

/** Face shape, eyes, brows, nose, lips, makeup, details and facial hair (the Neon rig's options, M12-4). */
export function FaceFields({ look, onFace }: { look: CharacterLook; onFace: (change: Partial<CharacterFace>) => void }) {
  const f = look.face;
  const toggle = (m: string) => onFace({ marks: f.marks.includes(m) ? f.marks.filter((x) => x !== m) : [...f.marks, m] });
  return (
    <>
      <Row label={tx('Face shape', 'Bentuk wajah')}><Choices options={FACE_SHAPES} value={f.shape} onPick={(shape) => onFace({ shape })} /></Row>
      <Row label={tx('Eye shape', 'Bentuk mata')}><Choices options={EYE_SHAPES} value={f.eyes} onPick={(eyes) => onFace({ eyes })} /></Row>
      <Row label={tx('Eye color', 'Warna mata')} note={IRIS_COLOURS.find((c) => c.id === f.iris)?.name}><Swatches options={IRIS_COLOURS} value={f.iris} onPick={(iris) => onFace({ iris })} /></Row>
      <Row label={tx('Brows', 'Alis')}><Choices options={BROW_SHAPES} value={f.brows} onPick={(brows) => onFace({ brows })} /></Row>
      <Row label={tx('Nose', 'Hidung')}><Choices options={NOSES} value={f.nose} onPick={(nose) => onFace({ nose })} /></Row>
      <Row label={tx('Lips', 'Bibir')}><Choices options={LIP_SHAPES} value={f.lips} onPick={(lips) => onFace({ lips })} /></Row>
      <Row label={tx('Lip color', 'Warna bibir')} note={LIP_COLOURS.find((c) => c.id === (f.lipColor ?? 'none'))?.name}><Pick options={LIP_COLOURS} value={f.lipColor} onPick={(lipColor) => onFace({ lipColor })} /></Row>
      <Row label={tx('Eyeliner', 'Eyeliner')}><Choices options={EYELINERS} value={f.liner} onPick={(liner) => onFace({ liner })} /></Row>
      <Row label={tx('Eyeshadow', 'Eyeshadow')}><Pick options={EYESHADOWS} value={f.shadow} onPick={(shadow) => onFace({ shadow })} /></Row>
      <Row label={tx('Facial hair', 'Kumis dan janggut')}><Choices options={FACIAL_HAIR} value={f.beard} onPick={(beard) => onFace({ beard })} /></Row>
      <Row label={tx('Details', 'Detail')}>
        <div className="seg">
          {MARKS.map((m) => (
            <button key={m.id} type="button" className={`segb ${f.marks.includes(m.id) ? 'on' : ''}`} aria-pressed={f.marks.includes(m.id)} onClick={() => toggle(m.id)}>{m.name}</button>
          ))}
        </div>
      </Row>
    </>
  );
}

/** Hair colour, a second colour (dyed tips, split, streaks) and the 32 styles. */
export function HairFields({ look, onLook }: { look: CharacterLook; onLook: (next: CharacterLook) => void }) {
  const h = look.hair;
  const hair = (change: Partial<CharacterHair>) => onLook({ ...look, hair: { ...h, ...change } });
  return (
    <>
      <Row label={tx('Hair color', 'Warna rambut')} note={HAIR_COLOURS.find((c) => c.id === h.color)?.name}>
        <Swatches options={HAIR_COLOURS} value={h.color} onPick={(color) => hair({ color })} />
      </Row>
      <Row label={tx('Two-tone', 'Dua warna')}><Choices options={HAIR_FX} value={h.fx} onPick={(fx) => hair({ fx })} /></Row>
      {h.fx !== 'none' && (
        <Row label={tx('Second color', 'Warna kedua')} note={HAIR_COLOURS.find((c) => c.id === h.color2)?.name}>
          <Swatches options={HAIR_COLOURS} value={h.color2} onPick={(color2) => hair({ color2 })} />
        </Row>
      )}
      <Row label={tx('Hairstyle', 'Gaya rambut')} note={HAIRSTYLES.find((s) => s.id === h.id)?.name}>
        <div className="creator__thumbs">
          {HAIRSTYLES.map((s) => {
            const on = h.id === s.id;
            return (
              <button key={s.id} type="button" className={`creator__thumb ${on ? 'on' : ''}`} aria-pressed={on} title={s.name} onClick={() => hair({ id: s.id })}>
                <CharacterView look={{ ...look, hair: { ...h, id: s.id } }} wardrobe={[]} activity={{ kind: 'still' }} view="head" scale={2} label={s.name} />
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
