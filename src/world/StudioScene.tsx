// ─────────────────────────────────────────────────────────────
// WORLD: the Studio, the room the player films in, always on
// screen (SD "Terminology"). Phaser will draw it later; today it's
// a wireframe of WHERE things stand (Bible 7.1, 7.3):
//   - the character, front centre, never covered
//   - the filming spot beside it, showing each equipment line's tier
//   - the current home's furniture, niche and signature slots on
//     their fixed anchors (at most 8 objects)
//   - up to two pet spots
//
// Everything is clickable. The scene doesn't open panels itself:
// it reports what was clicked, and App decides (Bible 4.7).
// ─────────────────────────────────────────────────────────────

import { Icon } from '../components/Icon';
import { EQUIPMENT_LINES } from '../data/equipment';
import { findClothing } from '../data/clothing';
import { findFurniture } from '../data/furniture';
import { STUDIO_SPOTS, findAnchor, type AnchorId, type HomeDef } from '../data/homes';
import { findPet } from '../data/pets';
import { outfitStyle, petsUnlocked, wearsTrend } from '../game/selectors';
import { activeStudioSet } from '../game/performance';
import type { GameState } from '../game/types';
import './StudioScene.css';

export type StudioTarget = { kind: 'character' } | { kind: 'equipment' } | { kind: 'anchor'; anchor: AnchorId } | { kind: 'pet' };

type StudioSceneProps = {
  state: GameState;
  home: HomeDef;
  onSelect: (target: StudioTarget) => void;
};

type Box = { left: number; top: number; width: number; height: number };
const place = (b: Box) => ({ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%` });

const KIND_LABEL = { furniture: 'Furniture', niche: 'Niche slot', signature: 'Signature slot' };

export function StudioScene({ state, home, onSelect }: StudioSceneProps) {
  const { owned, look, wardrobe } = state;
  const pieces = Object.values(wardrobe.equipped).map((id) => (id ? findClothing(id)?.name : null)).filter(Boolean);
  const style = outfitStyle(state);
  const unlocked = petsUnlocked(state);
  const set = activeStudioSet(state);

  return (
    <div className="world" aria-label="Studio">
      <div className="world__room" data-tier={home.tier}>
        <span className="world__caption">
          {home.name}
        </span>
        {home.customisation.includes('Window view') && <span className="world__window" aria-hidden="true">window view</span>}
        <span className="world__floor-line" aria-hidden="true" />
        {/* Milestone 7: the Studio set behind the filming spot (placeholder: a labelled panel) */}
        {set && <span className="world__set" style={place({ left: 23, top: 38, width: 18, height: 48 })}>{set.name}</span>}

        {/* Furniture, niche and signature slots on their fixed anchors */}
        {home.slots.map((slot) => {
          const itemId = owned.placed[slot.anchor];
          const item = itemId ? findFurniture(itemId) : undefined;
          return (
            <button
              key={slot.anchor}
              type="button"
              className={`world__spot world__spot--${slot.kind} ${item ? 'is-filled' : ''} ${slot.size === 'large' ? 'is-large' : ''}`}
              style={place(findAnchor(slot.anchor).box)}
              onClick={() => onSelect({ kind: 'anchor', anchor: slot.anchor })}
              title={`${KIND_LABEL[slot.kind]}${slot.size === 'large' ? ' (large)' : ''}: ${item ? item.name : 'empty'}`}
            >
              <span>{item ? item.name : '+'}</span>
            </button>
          );
        })}

        {/* Filming spot: every equipment tier shows on screen (SD 8.3, Pillar 4) */}
        <button
          type="button"
          className="world__spot world__spot--equipment"
          style={place(STUDIO_SPOTS.filming)}
          onClick={() => onSelect({ kind: 'equipment' })}
          title={EQUIPMENT_LINES.map((line) => `${line.name}: ${line.tiers[owned.equipment[line.id]]?.name}`).join('\n')}
        >
          <Icon name="equipment" size={22} />
          <span className="world__gear-bars" aria-label="Equipment tiers">
            {EQUIPMENT_LINES.map((line) => (
              <span key={line.id} className="world__gear-bar" style={{ height: `${((owned.equipment[line.id] + 1) / 8) * 100}%` }} />
            ))}
          </span>
        </button>

        {/* The character, front centre (Bible 5.1). Click → Style. */}
        <button type="button" className="world__character" style={place(STUDIO_SPOTS.character)} onClick={() => onSelect({ kind: 'character' })} title="Your character: open Style">
          <span className="world__expression">{look.expression}</span>
          <svg viewBox="0 0 40 80" className="world__figure" aria-hidden="true">
            <circle cx="20" cy="13" r="8" />
            <path d="M8 76 L10 34 Q20 26 30 34 L32 76" />
          </svg>
          {style && <span className="world__style" title={pieces.join(' · ')}>#{style}{wearsTrend(state) ? ' ★' : ''}</span>}
        </button>

        {/* Pet spots: unlock on Summer 1; at most two (SD 7.5) */}
        {[STUDIO_SPOTS.pet1, STUDIO_SPOTS.pet2].slice(0, home.petSlots).map((box, i) => {
          const petId = owned.pets[i];
          return (
            <button key={i} type="button" className={`world__spot world__spot--pet ${unlocked ? '' : 'is-locked'}`} style={place(box)} onClick={() => onSelect({ kind: 'pet' })} title={unlocked ? 'Pet spot' : 'Pets unlock on Summer 1'}>
              {!unlocked ? <Icon name="lock" size={14} /> : petId ? findPet(petId)?.name : '+'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
