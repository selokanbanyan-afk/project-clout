// PROFILE PICTURE PRESETS: ready-made pictures the player can pick
// instead of their character. Placeholders until real art exists.
// SAFE TO EXPERIMENT.

export type AvatarPreset = {
  id: string;
  label: string;
};

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'preset-a', label: 'A' },
  { id: 'preset-b', label: 'B' },
  { id: 'preset-c', label: 'C' },
  { id: 'preset-d', label: 'D' },
];

export function findAvatarPreset(id: string): AvatarPreset | undefined {
  return AVATAR_PRESETS.find((p) => p.id === id);
}
