// ─────────────────────────────────────────────────────────────
// REPUTATION SIGN (v0.9, ADR-082): what people think of you, always
// in sight in the Studio: the band's picture, its name and five lamps
// from Beloved (left) to Notorious (right). When the band changes the
// sign pops. A click opens the Stats, where the score is.
// ─────────────────────────────────────────────────────────────

import { REPUTATION_BANDS, type ReputationBand } from '../config/gameConfig';
import { Icon, type IconName } from './Icon';
import './ReputationSign.css';
import { tx } from '../text/language';
import { term } from '../text/terms';

const PICTURE: Record<ReputationBand, IconName> = { Beloved: 'heart', Relatable: 'fan', Controversial: 'comment', Infamous: 'hater', Notorious: 'warning' };

export function ReputationSign({ band, onClick }: { band: ReputationBand; onClick: () => void }) {
  const at = REPUTATION_BANDS.indexOf(band);
  return (
    <button key={band} type="button" className="rep-sign" data-band={band.toLowerCase()} onClick={onClick}
      aria-label={tx(`Reputation: ${band}. Open your stats`, `Reputasi: ${term(band)}. Buka statistikmu`)} title={`${tx('Reputation', 'Reputasi')}: ${term(band)} (${REPUTATION_BANDS.map(term).join(' → ')})`}>
      <Icon name={PICTURE[band]} size={16} />
      <span className="rep-sign__text">
        <b>{term(band)}</b>
        <span className="rep-sign__lamps" aria-hidden="true">{REPUTATION_BANDS.map((b, i) => <i key={b} className={i === at ? 'on' : ''} />)}</span>
      </span>
    </button>
  );
}
