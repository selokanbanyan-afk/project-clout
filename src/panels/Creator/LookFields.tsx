// ─────────────────────────────────────────────────────────────
// LOOK FIELDS (M10 expansion, Character v0.6): the face, makeup and
// hair choices, shared by the creator and Style → Looks so both offer
// the same options. Every option list comes from data/character.ts.
// ─────────────────────────────────────────────────────────────

import { CharacterView } from '../../character/CharacterView';
import { HEAD_VIEW } from '../../character/characterAssets';
import { EYES_VIEW, FACE_VIEW, LookThumb, MOUTH_VIEW, type View } from '../../character/LookThumb';
import {
  BROW_SHAPES, EYELINERS, EYESHADOWS, EYE_SHAPES, FACE_SHAPES, FACIAL_HAIR, HAIRSTYLES, HAIR_COLOURS, HAIR_FX, IRIS_COLOURS, LIP_COLOURS, LIP_SHAPES, MARKS, NOSES,
  type CharacterFace, type CharacterHair, type CharacterLook,
} from '../../data/character';
import { Choices, Row, Swatches } from './CharacterCreator';
import { tx } from '../../text/language';

// What each field's pictures show, and how large (screen pixels per art pixel).
type Part = { view: View; scale: number };
const HEAD_PART: Part = { view: HEAD_VIEW, scale: 2 };
const FACE_PART: Part = { view: FACE_VIEW, scale: 2 };
const EYES_PART: Part = { view: EYES_VIEW, scale: 3 };
const MOUTH_PART: Part = { view: MOUTH_VIEW, scale: 3 };

/** One choice as a picture: the character with it. */
function PartThumb({ look, view, on, name, onPick }: { look: CharacterLook; view: Part; on: boolean; name: string; onPick: () => void }) {
  return (
    <button type="button" className={`creator__thumb creator__thumb--part ${on ? 'on' : ''}`} aria-pressed={on} title={name} onClick={onPick}>
      <LookThumb character={{ look, wardrobe: [] }} view={view.view} scale={view.scale} />
      <span>{name}</span>
    </button>
  );
}

/** v0.9: a face field as pictures of the player's own face with each choice, zoomed in on that part. */
function FacePicks({ look, view, options, value, change, onFace }: { look: CharacterLook; view: Part; options: { id: string; name: string }[]; value: string; change: (id: string) => Partial<CharacterFace>; onFace: (c: Partial<CharacterFace>) => void }) {
  return (
    <div className="creator__thumbs creator__thumbs--parts">
      {options.map((o) => <PartThumb key={o.id} on={o.id === value} name={o.name} view={view} look={{ ...look, face: { ...look.face, ...change(o.id) } }} onPick={() => onFace(change(o.id))} />)}
    </div>
  );
}

/** Face shape, eyes, brows, nose, lips, makeup, details and facial hair (the Neon rig's options, M12-4). */
export function FaceFields({ look, onFace }: { look: CharacterLook; onFace: (change: Partial<CharacterFace>) => void }) {
  const f = look.face;
  const toggle = (m: string) => onFace({ marks: f.marks.includes(m) ? f.marks.filter((x) => x !== m) : [...f.marks, m] });
  return (
    <>
      <Row label={tx('Face shape', 'Bentuk wajah')}><FacePicks look={look} view={HEAD_PART} options={FACE_SHAPES} value={f.shape} change={(shape) => ({ shape })} onFace={onFace} /></Row>
      <Row label={tx('Eye shape', 'Bentuk mata')}><FacePicks look={look} view={EYES_PART} options={EYE_SHAPES} value={f.eyes} change={(eyes) => ({ eyes })} onFace={onFace} /></Row>
      <Row label={tx('Eye color', 'Warna mata')} note={IRIS_COLOURS.find((c) => c.id === f.iris)?.name}><Swatches options={IRIS_COLOURS} value={f.iris} onPick={(iris) => onFace({ iris })} /></Row>
      <Row label={tx('Brows', 'Alis')}><FacePicks look={look} view={EYES_PART} options={BROW_SHAPES} value={f.brows} change={(brows) => ({ brows })} onFace={onFace} /></Row>
      <Row label={tx('Nose', 'Hidung')}><FacePicks look={look} view={MOUTH_PART} options={NOSES} value={f.nose} change={(nose) => ({ nose })} onFace={onFace} /></Row>
      <Row label={tx('Lips', 'Bibir')}><FacePicks look={look} view={MOUTH_PART} options={LIP_SHAPES} value={f.lips} change={(lips) => ({ lips })} onFace={onFace} /></Row>
      <Row label={tx('Lip color', 'Warna bibir')} note={LIP_COLOURS.find((c) => c.id === (f.lipColor ?? 'none'))?.name}><FacePicks look={look} view={MOUTH_PART} options={LIP_COLOURS} value={f.lipColor ?? 'none'} change={(lipColor) => ({ lipColor: lipColor === 'none' ? null : lipColor })} onFace={onFace} /></Row>
      <Row label="Eyeliner"><FacePicks look={look} view={EYES_PART} options={EYELINERS} value={f.liner} change={(liner) => ({ liner })} onFace={onFace} /></Row>
      <Row label="Eyeshadow"><FacePicks look={look} view={EYES_PART} options={EYESHADOWS} value={f.shadow ?? 'none'} change={(shadow) => ({ shadow: shadow === 'none' ? null : shadow })} onFace={onFace} /></Row>
      <Row label={tx('Facial hair', 'Kumis dan janggut')}><FacePicks look={look} view={FACE_PART} options={FACIAL_HAIR} value={f.beard} change={(beard) => ({ beard })} onFace={onFace} /></Row>
      <Row label={tx('Details', 'Detail')}>
        <div className="creator__thumbs">
          {MARKS.map((m) => {
            const on = f.marks.includes(m.id);
            return <PartThumb key={m.id} on={on} name={m.name} view={FACE_PART} look={{ ...look, face: { ...f, marks: [m.id] } }} onPick={() => toggle(m.id)} />;
          })}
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

