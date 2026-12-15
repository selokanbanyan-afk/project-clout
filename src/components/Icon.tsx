// ─────────────────────────────────────────────────────────────
// ICONS: simple placeholder line icons, drawn with SVG.
//
// SAFE TO EXPERIMENT. Every icon in the game comes from here,
// so replacing these with pixel-art icons later means changing
// only this file. Usage: <Icon name="home" />
// ─────────────────────────────────────────────────────────────

export type IconName =
  | 'fan'
  | 'hater'
  | 'viral'
  | 'slot'
  | 'info'
  | 'star'
  | 'check'
  | 'views'
  | 'flaunt'
  | 'map'
  | 'heart'
  | 'comment'
  | 'pin'
  | 'lock'
  | 'box'
  | 'calendar'
  | 'play'
  | 'studio'
  | 'actions'
  | 'social'
  | 'style'
  | 'upgrades'
  | 'more'
  | 'equipment'
  | 'home'
  | 'team'
  | 'profile'
  | 'settings'
  | 'sleep'
  | 'followers'
  | 'money'
  | 'heat'
  | 'close'
  | 'back';

// Each icon is a list of SVG path outlines on a 24×24 grid.
const PATHS: Record<IconName, string[]> = {
  // Stat language (placeholders): fans 🙂, haters 🙁, viral ⚡, slot ◷
  fan: ['M12 21 A9 9 0 1 0 12 3 A9 9 0 1 0 12 21 Z', 'M8 14 C9.5 16.5 14.5 16.5 16 14', 'M9 9.5 V10', 'M15 9.5 V10'],
  hater: ['M12 21 A9 9 0 1 0 12 3 A9 9 0 1 0 12 21 Z', 'M8 16.5 C9.5 14 14.5 14 16 16.5', 'M8 8.5 L10 10', 'M16 8.5 L14 10'],
  viral: ['M13 3 L5 13 H11 L10 21 L19 10 H13 Z'],
  slot: ['M12 21 A9 9 0 1 0 12 3 A9 9 0 1 0 12 21 Z', 'M12 7 V12 L15 14'],
  info: ['M12 21 A9 9 0 1 0 12 3 A9 9 0 1 0 12 21 Z', 'M12 11 V16', 'M12 8 H12.01'],
  star: ['M12 3 L14.7 9 L21 9.6 L16.2 13.8 L17.6 20 L12 16.8 L6.4 20 L7.8 13.8 L3 9.6 L9.3 9 Z'],
  check: ['M5 12 L10 17 L19 7'],
  views: ['M2 12 C5 6 19 6 22 12 C19 18 5 18 2 12 Z', 'M12 15 A3 3 0 1 0 12 9 A3 3 0 1 0 12 15 Z'],
  flaunt: ['M7 3 H17 A2 2 0 0 1 19 5 V19 A2 2 0 0 1 17 21 H7 A2 2 0 0 1 5 19 V5 A2 2 0 0 1 7 3 Z', 'M12 16 C9 14 8.5 12.5 9.5 11.5 C10.5 10.5 11.5 11 12 12 C12.5 11 13.5 10.5 14.5 11.5 C15.5 12.5 15 14 12 16 Z'],
  map: ['M3 6 L9 4 L15 6 L21 4 V18 L15 20 L9 18 L3 20 Z', 'M9 4 V18', 'M15 6 V20'],
  heart: ['M12 20 C5 15 3 11.5 4.5 8.5 C6 5.5 10 5.5 12 8.5 C14 5.5 18 5.5 19.5 8.5 C21 11.5 19 15 12 20 Z'],
  comment: ['M4 5 H20 V16 H10 L6 20 V16 H4 Z'],
  pin: ['M12 21 C12 21 5 14 5 9.5 A7 7 0 0 1 19 9.5 C19 14 12 21 12 21 Z', 'M12 12 A2.5 2.5 0 1 0 12 7 A2.5 2.5 0 1 0 12 12 Z'],
  lock: ['M6 11 H18 V20 H6 Z', 'M8.5 11 V8 A3.5 3.5 0 0 1 15.5 8 V11'],
  box: ['M4 8 L12 4 L20 8 V17 L12 21 L4 17 Z', 'M4 8 L12 12 L20 8', 'M12 12 V21'],
  calendar: ['M4 6 H20 V20 H4 Z', 'M4 10 H20', 'M8 3 V7', 'M16 3 V7'],
  play: ['M8 5 L19 12 L8 19 Z'],
  studio: ['M4 11 L12 4 L20 11', 'M6 10 V20 H18 V10'],
  actions: ['M8 5 L19 12 L8 19 Z'],
  social: ['M4 5 H20 V16 H10 L6 20 V16 H4 Z'],
  style: ['M9 4 L4 7 L6 11 L8 10 V20 H16 V10 L18 11 L20 7 L15 4 C14 6 10 6 9 4 Z'],
  more: ['M6 12 H6.01', 'M12 12 H12.01', 'M18 12 H18.01'],
  upgrades: ['M12 19 V6', 'M6 12 L12 6 L18 12'],
  equipment: ['M4 8 H8 L10 5 H14 L16 8 H20 V19 H4 Z', 'M12 16 A3 3 0 1 0 12 10 A3 3 0 1 0 12 16 Z'],
  home: ['M5 12 V10 A2 2 0 0 1 7 8 H17 A2 2 0 0 1 19 10 V12', 'M3 12 H21 V17 H3 Z', 'M5 17 V19', 'M19 17 V19'],
  team: ['M8 11 A3 3 0 1 0 8 5 A3 3 0 1 0 8 11 Z', 'M16 11 A3 3 0 1 0 16 5 A3 3 0 1 0 16 11 Z', 'M2 19 C3 14 13 14 14 19', 'M10 19 C11 14 21 14 22 19'],
  profile: ['M12 12 A4 4 0 1 0 12 4 A4 4 0 1 0 12 12 Z', 'M4 20 C5 15 19 15 20 20'],
  settings: ['M12 15 A3 3 0 1 0 12 9 A3 3 0 1 0 12 15 Z', 'M12 3 V6', 'M12 18 V21', 'M3 12 H6', 'M18 12 H21'],
  sleep: ['M20 14 A8 8 0 1 1 10 4 A6 6 0 0 0 20 14 Z'],
  followers: ['M9 11 A3 3 0 1 0 9 5 A3 3 0 1 0 9 11 Z', 'M3 19 C4 14 14 14 15 19', 'M16 5 A3 3 0 0 1 16 11', 'M18 14 C20 15 21 17 21 19'],
  money: ['M12 21 A9 9 0 1 0 12 3 A9 9 0 1 0 12 21 Z', 'M12 7 V17', 'M15 9 H10.5 A1.5 1.5 0 0 0 10.5 12 H13.5 A1.5 1.5 0 0 1 13.5 15 H9'],
  heat: ['M12 21 C7 21 5 17 6 14 C7 11 10 10 9 5 C13 7 16 10 16 14 C17 13 17 12 17 11 C19 14 18 21 12 21 Z'],
  close: ['M6 6 L18 18', 'M18 6 L6 18'],
  back: ['M15 5 L8 12 L15 19'],
};

type IconProps = {
  name: IconName;
  size?: number;
  /** Fill the shape, e.g. a liked heart. */
  filled?: boolean;
};

export function Icon({ name, size = 20, filled = false }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
