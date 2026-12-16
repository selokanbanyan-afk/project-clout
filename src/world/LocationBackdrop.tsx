// ─────────────────────────────────────────────────────────────
// LOCATION BACKDROP (M10 expansion, decision B11): a wireframe
// stand-in for each shooting location until location art arrives in
// the next version, drawn in line strokes like the old post preview.
// ─────────────────────────────────────────────────────────────

import type { LocationId } from '../data/locations';

const LINES: Record<LocationId, string> = {
  home: 'M0 64 H160 M108 14 H140 V40 H108 Z M124 14 V40 M108 27 H140 M14 64 V44 H46 V64 M18 44 V36 H42 V44',
  park: 'M0 66 H160 M20 66 V46 M20 38 m-11 0 a11 9 0 1 0 22 0 a11 9 0 1 0 -22 0 M138 66 V50 M138 44 m-9 0 a9 8 0 1 0 18 0 a9 8 0 1 0 -18 0 M44 66 V58 H74 V66 M42 58 H76',
  thrift: 'M0 62 H160 M8 18 H52 M14 18 V46 M23 18 V42 M32 18 V48 M41 18 V44 M108 18 H152 M114 18 V44 M124 18 V48 M134 18 V42 M144 18 V46 M66 62 V40 H94 V62',
  street: 'M0 68 H160 M6 68 V24 H30 V68 M34 68 V10 H58 V68 M110 68 V18 H134 V68 M138 68 V34 H160 M12 32 H24 M12 42 H24 M40 18 H52 M40 28 H52 M116 26 H128 M116 36 H128',
  landmark: 'M0 70 H160 M126 70 L134 8 L142 70 M129 46 H139 M131 30 H137 M10 70 V48 H38 V70 M16 48 L24 40 L32 48',
};

export function LocationBackdrop({ location, label }: { location: LocationId; label: string }) {
  return (
    <div className="lbd" aria-hidden="true">
      <svg className="lbd__lines" viewBox="0 0 160 90" preserveAspectRatio="xMidYMax slice">
        <path d={LINES[location] ?? LINES.home} />
      </svg>
      <span className="lbd__name">{label}</span>
      <span className="lbd__note">Location art coming in the next version</span>
    </div>
  );
}
