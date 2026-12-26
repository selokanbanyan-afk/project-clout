// ─────────────────────────────────────────────────────────────
// AVATAR: the player's profile picture, at any size.
//   character → a still of the character's face (M10), taken at creation
//   preset    → a placeholder tile
//   upload    → the picture the player chose
//
// size="fill" (lead, Dec 18): the picture takes the size of the frame it
// sits in, so a restyle that changes the frame can never push it off
// centre again. Use it whenever the Avatar sits inside a sized frame
// (the status row, the phone header, Flaunt); a number is for a picture
// that stands alone.
// ─────────────────────────────────────────────────────────────

import { findAvatarPreset } from '../data/avatars';
import type { Avatar as AvatarValue } from '../game/types';
import { useGameState } from '../app/useGameState';
import { CharacterView } from '../character/CharacterView';
import { kitWardrobe } from '../data/character';
import './Avatar.css';
import { tx } from '../text/language';

type AvatarProps = {
  avatar: AvatarValue;
  /** Pixels, or 'fill' to take the size of the frame it sits in. */
  size?: number | 'fill';
};

/** The live drawing's scale when filling a frame (CSS then fits it to the frame). */
const FILL_SCALE = 2;

export function Avatar({ avatar, size = 40 }: AvatarProps) {
  const fill = size === 'fill';
  const style = fill ? { width: '100%', height: '100%' } : { width: size, height: size };
  const fillClass = fill ? ' avatar--fill' : '';

  if (avatar.kind === 'upload') {
    return <img className={`avatar${fillClass}`} style={style} src={avatar.src} alt={tx('Profile picture', 'Foto profil')} />;
  }

  if (avatar.kind === 'preset') {
    return (
      <span className={`avatar avatar--preset${fillClass}`} style={{ ...style, fontSize: fill ? undefined : size * 0.4 }} role="img" aria-label={tx('Profile picture', 'Foto profil')}>
        {findAvatarPreset(avatar.id)?.label ?? '?'}
      </span>
    );
  }

  // The character (M10): the still taken at creation or when the player last re-picked it.
  if (avatar.src) {
    return <img className={`avatar avatar--character${fillClass}`} style={style} src={avatar.src} alt={tx('Profile picture: your character', 'Foto profil: karaktermu')} />;
  }
  // No still yet (it is taken a moment after a new game or an older save loads): draw the character live meanwhile.
  return <CharacterAvatar size={size} />;
}
function CharacterAvatar({ size }: { size: number | 'fill' }) {
  const { look, wardrobe } = useGameState();
  const fill = size === 'fill';
  const scale = fill ? FILL_SCALE : Math.max(1, Math.round(size / 40));
  const box = fill ? '100%' : size;
  return (
    <span className={`avatar avatar--character${fill ? ' avatar--fill' : ''}`} style={{ width: box, height: box, display: 'inline-grid', placeItems: 'center', overflow: 'hidden' }} role="img" aria-label={tx('Profile picture: your character', 'Foto profil: karaktermu')}>
      <CharacterView look={look} wardrobe={kitWardrobe(wardrobe.equipped)} view="head" scale={scale} label="" />
    </span>
  );
}
