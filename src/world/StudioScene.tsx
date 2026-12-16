// ─────────────────────────────────────────────────────────────
// STUDIO (v0.6, ADR-027): the Studio window, character only.
//
// The room picture that stood in for every home is gone: until each
// home has its own art, the window is a plain stage in the theme's
// stage colour with the character standing on it. M10: the character
// is the player's own, assembled by the rig (character/CharacterView). Without room art
// the window has no fixed width, so it takes all the space the side
// column leaves.
//
// - The character sprite keeps a whole-number scale, chosen from the
//   window's height (styles/e2-build.css, container "set").
// - M10 expansion: the character idles, uses the phone while Action is
//   open, and while the post composer is open the window becomes the
//   post's preview (location backdrop, the chosen pose and face).
// - Clicking the character opens Style. Home and Equipment, which were
//   objects in the room, are labelled shortcuts in the corner.
// - The scene doesn't open panels itself: it reports what was clicked
//   and App decides (Bible 4.7).
// ─────────────────────────────────────────────────────────────

import { EQUIPMENT_LINES } from '../data/equipment';
import type { AnchorId, HomeDef } from '../data/homes';
import { activeStudioSet } from '../game/performance';
import type { GameState } from '../game/types';
import { CharacterView, type Activity } from '../character/CharacterView';
import type { StudioPreview } from '../app/studioPreview';
import { LocationBackdrop } from './LocationBackdrop';
import { kitWardrobe } from '../data/character';

export type StudioTarget = { kind: 'character' } | { kind: 'equipment' } | { kind: 'anchor'; anchor: AnchorId } | { kind: 'pet' };

type StudioSceneProps = {
  state: GameState;
  home: HomeDef;
  onSelect: (target: StudioTarget) => void;
  /** What the character is doing: idle by default, on the phone while Action is open (M10 expansion). */
  activity?: Activity;
  /** While the post composer is open: the post's location and the character's pose and face (M10 expansion). */
  preview?: StudioPreview | null;
};


export function StudioScene({ state, home, onSelect, activity = { kind: 'idle' }, preview = null }: StudioSceneProps) {
  const { owned } = state;
  const set = activeStudioSet(state);
  const firstSlot = home.slots[0];
  const gear = `${EQUIPMENT_LINES.map((line) => `${line.name}: ${line.tiers[owned.equipment[line.id]]?.name}`).join('\n')}${set ? `\nStudio set: ${set.name}` : ''}`;

  return (
    <main className="stage win" aria-label={preview ? `Post preview · ${preview.label}` : `Studio · ${home.name}`}>
      <div className={`wb set ${preview ? 'set--preview' : ''}`}>
        {preview && <LocationBackdrop location={preview.location} label={preview.label} />}
        {!preview && <span className="set__where">{home.name}</span>}
        <span className="set__floor" aria-hidden="true" />
        <button type="button" className="set__ch" onClick={() => onSelect({ kind: 'character' })} title="Your character: open Style" aria-label="Your character. Open Style">
          <CharacterView look={state.look} wardrobe={kitWardrobe(state.wardrobe.equipped)} activity={preview ? { kind: 'pose', pose: preview.pose, expression: preview.expression } : activity} label="" />
        </button>
        <div className="set__links" hidden={Boolean(preview)}>
          <button type="button" className="slink" onClick={() => onSelect({ kind: 'character' })}>Style</button>
          {firstSlot && <button type="button" className="slink" onClick={() => onSelect({ kind: 'anchor', anchor: firstSlot.anchor })}>Home</button>}
          <button type="button" className="slink" title={gear} onClick={() => onSelect({ kind: 'equipment' })}>Equipment</button>
        </div>
      </div>
    </main>
  );
}
