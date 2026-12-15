// ─────────────────────────────────────────────────────────────
// HUD: the compact strip of what matters every moment (Bible 6.7):
//   Day + calendar progress · Followers · Money · Heat band + meter
// The fan/hater split and the exact Heat number live in
// Flaunt → Stats, not here.
// ─────────────────────────────────────────────────────────────

import { useGameState } from '../app/useGameState';
import { HeatMeter } from '../components/HeatMeter';
import { Icon } from '../components/Icon';
import { calendar, getFollowers, getHeat, getHeatBand } from '../game/selectors';
import { formatCompact, formatMoney } from '../utils/format';
import './Hud.css';

export function Hud() {
  const { player } = useGameState();
  const date = calendar(player.day);
  const inDebt = player.money < 0;

  return (
    <div className="hud" role="status">
      <div className="hud__item" title={`${date.label} · week day ${date.dayOfWeek} of 7`}>
        <span className="hud__label">Day</span>
        <strong>{player.day}</strong>
        <span className="hud__date">
          <span className="hud__small">{date.season} {date.dayOfSeason} · Y{date.year}</span>
          <span className="hud__season" aria-hidden="true">
            <span style={{ width: `${date.seasonFraction * 100}%` }} />
          </span>
        </span>
      </div>

      <div className="hud__item" title="Followers (fans + haters)">
        <Icon name="followers" size={16} />
        <strong className="hud__big">{formatCompact(getFollowers(player))}</strong>
      </div>

      <div className={`hud__item ${inDebt ? 'hud__item--warning' : ''}`} title="Money">
        <Icon name="money" size={16} />
        <strong>{formatMoney(player.money)}</strong>
        {inDebt && <span className="hud__small">in debt</span>}
      </div>

      <div className="hud__item" title="Heat">
        <Icon name="heat" size={16} />
        <span>{getHeatBand(player)}</span>
        <HeatMeter heat={getHeat(player)} />
      </div>
    </div>
  );
}
