// STATS (SD 2.6, 3.6): the audience detail behind the HUD. Read only.
// Fans and haters, engagement, tier progress, reputation band and
// archetype, Heat with its four trouble sub-totals, and the EXACT
// Heat number (shown only here).

import { useGameState } from '../../app/useGameState';
import { Stat } from '../../components/Bits';
import { HeatMeter } from '../../components/HeatMeter';
import { ENGAGEMENT } from '../../config/contentConfig';
import { TROUBLE_TYPES } from '../../config/gameConfig';
import { REPUTATION_LINES } from '../../config/eventsConfig';
import { playerPosts } from '../../game/performance';
import { getArchetype, getFollowers, getHeat, getHeatBand, getTier, haterShare, mainTrouble, tierProgress } from '../../game/selectors';
import { formatCompact, formatNumber, formatPercent } from '../../utils/format';
import '../../components/ChangeList.css';

export function Stats() {
  const state = useGameState();
  const { player } = state;
  const recent = playerPosts(state).filter((p) => p.engagementSample !== undefined && player.day - p.day < ENGAGEMENT.windowDays).length;
  const share = haterShare(player);
  const progress = tierProgress(player);
  const heat = getHeat(player);
  const main = mainTrouble(player);

  return (
    <div className="flaunt__detail">
      <section className="stat-block">
        <h3 className="section-title">Audience</h3>
        <strong className="stat-big">{formatNumber(getFollowers(player))} followers</strong>
        <div className="split-bar" aria-label={`${formatPercent(1 - share)} fans, ${formatPercent(share)} haters`}>
          <span className="split-bar__fans" style={{ width: `${(1 - share) * 100}%` }} />
          <span className="split-bar__haters" style={{ width: `${share * 100}%` }} />
        </div>
        <span className="small">
          <Stat icon="fan" value={formatNumber(player.fans)} label="Fans" tone="good" /> <Stat icon="hater" value={`${formatNumber(player.haters)} (${formatPercent(share)})`} label="Haters" tone="bad" />
        </span>
        <span className="small" title="×0.7 to ×1.5, measured from your last 7 days of posts: likes and comments against an ordinary post. Drama raises it; three posts of the same type in a row, or a repeated outfit, lower it.">
          Engagement ×{player.engagement.toFixed(2)} <span className="muted">· {recent} post{recent === 1 ? '' : 's'} in the last 7 days</span>
        </span>
      </section>

      <section className="stat-block">
        <h3 className="section-title">Tier</h3>
        <span>
          <strong>{getTier(player)}</strong>
          {progress.next && <span className="small muted"> · {formatCompact(progress.needed)} to {progress.next}</span>}
        </span>
        <div className="meter" aria-hidden="true">
          <span style={{ width: `${progress.fraction * 100}%` }} />
        </div>
      </section>

      <section className="stat-block">
        <h3 className="section-title">Reputation</h3>
        <strong>{player.reputationBand} · {getArchetype(player)}</strong>
        {/* The score follows the hater share slowly; the band moves only once the score is past a line (Milestone 4). */}
        <div className="rep-bar" aria-label={`Reputation score ${formatPercent(player.reputationScore)}`}>
          {REPUTATION_LINES.map((l, i) => {
            const from = i === 0 ? 0 : REPUTATION_LINES[i - 1].below;
            const to = Math.min(1, l.below);
            return <span key={l.band} className={`rep-bar__band ${l.band === player.reputationBand ? 'is-current' : ''}`} style={{ width: `${(to - from) * 100}%` }} title={`${l.band}: ${Math.round(from * 100)}–${Math.round(to * 100)}% haters`}>{l.band}</span>;
          })}
          <i className="rep-bar__marker" style={{ left: `${Math.min(1, player.reputationScore) * 100}%` }} title="Your reputation score" />
        </div>
        <span className="small muted">Score {formatPercent(player.reputationScore)} · hater share today {formatPercent(share)}</span>
      </section>

      <section className="stat-block">
        <h3 className="section-title">Heat</h3>
        <span>
          <strong>{getHeatBand(player)}</strong> <span title="Calm 0–24 · Buzzing 25–49 · Hot 50–74 · Danger 75–99 · Meltdown at 100"><HeatMeter heat={heat} width={160} showNumber /></span> <span className="small muted">/ 100</span>
        </span>
        <ul className="change-list">
          {TROUBLE_TYPES.map((t) => (
            <li key={t}>
              <span className="muted">{t}{t === main ? ' (main)' : ''}</span>
              <strong>{player.trouble[t]}</strong>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
