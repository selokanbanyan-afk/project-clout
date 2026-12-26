// ─────────────────────────────────────────────────────────────
// HEAT METER (SD 3.6, Bible 6.7): four segments (Calm, Buzzing,
// Hot, Danger). The fill moves inside its segment, so a rise is
// visible even when the band holds. No number unless `showNumber`
// (only Flaunt → Stats shows the exact value).
// ─────────────────────────────────────────────────────────────

import { HEAT_BANDS, HEAT_MAX } from '../config/gameConfig';
import { heatBandFor } from '../game/selectors';
import './HeatMeter.css';
import { term } from '../text/terms';

type HeatMeterProps = {
  heat: number;
  width?: number;
  showNumber?: boolean;
};

export function HeatMeter({ heat, width = 72, showNumber = false }: HeatMeterProps) {
  const band = heatBandFor(heat);
  return (
    <span className="heat-meter" title={`Heat: ${term(band)}`}>
      <span className="heat-meter__track" style={{ width }} role="meter" aria-valuemin={0} aria-valuemax={HEAT_MAX} aria-valuenow={heat} aria-label={`Heat: ${term(band)}`}>
        {HEAT_BANDS.map((b) => (
          <span key={b.name} className={`heat-meter__segment heat-meter__segment--${b.name.toLowerCase()}`} />
        ))}
        <span className="heat-meter__fill" style={{ width: `${(Math.min(heat, HEAT_MAX) / HEAT_MAX) * 100}%` }} />
      </span>
      {showNumber && <strong className="heat-meter__number">{heat}</strong>}
    </span>
  );
}
