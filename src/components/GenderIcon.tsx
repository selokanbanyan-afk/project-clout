// ─────────────────────────────────────────────────────────────
// GENDER ICON (Dec 17): the body type as a small pixel symbol,
// ♀ Feminine, ♂ Masculine, ⚲ Neutral, in the text colour
// (currentColor). Drawn as square pixels in an SVG, so it stays
// crisp at any whole-number size. `Gender` adds the word under it.
// ─────────────────────────────────────────────────────────────

import { BODIES, type BodyId } from '../data/character';

// Each row is one line of pixels; '#' is filled. 11 wide.
const CIRCLE = ['...#####...', '..#.....#..', '.#.......#.', '.#.......#.', '.#.......#.', '..#.....#..', '...#####...'];
const GLYPHS: Record<BodyId, string[]> = {
  feminine: [...CIRCLE, '.....#.....', '...#####...', '.....#.....', '.....#.....'],
  neutral: [...CIRCLE, '.....#.....', '.....#.....', '.....#.....', '.....#.....'],
  masculine: [
    '.......####',
    '........#.#',
    '.......#..#',
    '..###.#...#',
    '.#...#.....',
    '#.....#....',
    '#.....#....',
    '#.....#....',
    '.#...#.....',
    '..###......',
  ],
};

export function GenderIcon({ body, px = 2 }: { body: BodyId; px?: number }) {
  const rows = GLYPHS[body];
  const w = rows[0].length;
  const h = rows.length;
  const name = BODIES.find((b) => b.id === body)?.name ?? body;
  return (
    <svg className="gender-icon" width={w * px} height={h * px} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" role="img" aria-label={name}>
      <title>{name}</title>
      {rows.flatMap((row, y) => [...row].map((c, x) => (c === '#' ? <rect key={`${x}.${y}`} x={x} y={y} width={1} height={1} fill="currentColor" /> : null)))}
    </svg>
  );
}

/** The icon with the body type's name under it (profile stats, relationship panel). */
export function Gender({ body }: { body: BodyId }) {
  const name = BODIES.find((b) => b.id === body)?.name ?? body;
  return (
    <span className={`gender gender--${body}`}>
      <GenderIcon body={body} />
      <span>{name}</span>
    </span>
  );
}
