// ─────────────────────────────────────────────────────────────
// GOALS (Milestone 6, v0.5): the creator request, the career goal
// board (three at a time, no timers), this week's briefs, mastery
// by mini-game, achievements and the next milestone.
// Wireframe only. Opened from the button beside the HUD.
// ─────────────────────────────────────────────────────────────

import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip } from '../../components/Bits';
import { goalReward } from '../../components/GoalPop';
import { Icon } from '../../components/Icon';
import { findCreator } from '../../data/creators';
import { ACHIEVEMENTS, BRIEFS, GOALS, MILESTONES, REQUESTS } from '../../data/goals';
import { GAMES, type GameId } from '../../data/minigames';
import { findTrait } from '../../data/traits';
import { hybridTag, nicheLabel } from '../../data/niches';
import { rankOf } from '../../game/minigames';
import { openGoals } from '../../game/progress';
import { formatMoney, formatNumber } from '../../utils/format';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

export function GoalsPanel({ onOpen }: PanelProps) {
  const state = useGameState();
  const p = state.progress;
  const request = p.request && REQUESTS.find((r) => r.id === p.request!.id);
  const week = p.week;
  const nextMilestone = MILESTONES[p.milestones];
  const trait = findTrait(state.player.trait);
  const hybrid = hybridTag(state.player.niche, state.player.niche2);

  return (
    <div className="stack" style={{ gap: 'var(--space-4)' }}>
      <section className="stack" style={{ gap: 'var(--space-1)' }}>
        <h3 className="section-title">{tx('You', 'Kamu')}</h3>
        <span className="small">
          {nicheLabel(state.player.niche)}{state.player.niche2 ? ` + ${nicheLabel(state.player.niche2)}` : ''}{hybrid ? ` · ${hybrid}` : ''}
          {trait ? ` · ${trait.name}: ${trait.note}` : ''}
        </span>
        <span className="small muted">{tx('Tokens', 'Token')}: {state.van.tokens}{nextMilestone ? ` · ${tx(`next milestone: ${nextMilestone.name}, at ${formatNumber(nextMilestone.at)} followers`, `pencapaian berikutnya: ${nextMilestone.name}, di ${formatNumber(nextMilestone.at)} followers`)}` : ''}</span>
      </section>

      <section className="stack" style={{ gap: 'var(--space-2)' }}>
        <h3 className="section-title">{tx('Message for you', 'Pesan untukmu')}</h3>
        {request && p.request ? (
          <div className="reward">
            <strong>{findCreator(request.who)?.handle ?? request.who}</strong>
            <p className="small" style={{ margin: 0 }}>“{request.text}”</p>
            <span className="small muted">{tx(`By day ${p.request.until} · ${formatMoney(p.request.pay)}, a closer bond and a few fans`, `Paling lambat hari ${p.request.until} · ${formatMoney(p.request.pay)}, makin dekat, dan beberapa fans`)}</span>
          </div>
        ) : <span className="small muted">{tx('No requests right now. A new one comes every few days.', 'Belum ada permintaan. Yang baru datang tiap beberapa hari.')}</span>}
      </section>

      <section className="stack" style={{ gap: 'var(--space-2)' }}>
        <h3 className="section-title">{tx('Career goals', 'Target karier')}</h3>
        {/* Reached today: all green, with a check, until the next morning (ADR-097). */}
        {GOALS.filter((g) => p.goalsDone[g.id] === state.player.day).map((g) => (
          <div key={g.id} className="reward is-goal-done">
            <span className="row" style={{ justifyContent: 'space-between' }}><strong><span className="goal-card__check"><Icon name="check" size={16} /></span>{g.text}</strong><span className="small">+{goalReward(g)}</span></span>
            <span className="meter goal-card__bar"><i style={{ width: '100%' }} /></span>
            <span className="small">{tx('Done today', 'Selesai hari ini')}</span>
          </div>
        ))}
        {openGoals(state).map((g) => {
          const v = Math.min(g.target, g.value(state));
          const card = (
            <>
              <span className="row" style={{ justifyContent: 'space-between' }}><strong>{g.text}</strong><span className="small">{goalReward(g)}</span></span>
              <span className="meter goal-card__bar"><i style={{ width: `${Math.round((v / g.target) * 100)}%` }} /></span>
              <span className="small">{g.hint}</span>
              <span className="small muted">{formatNumber(v)} of {formatNumber(g.target)}</span>
            </>
          );
          const to = g.goesTo;
          // A goal that names a place opens it.
          return to ? <button key={g.id} type="button" className="reward goes" onClick={() => onOpen(to)}>{card}</button> : <div key={g.id} className="reward">{card}</div>;
        })}
        <span className="small muted">{tx(`${Object.keys(p.goalsDone).length} of ${GOALS.length} goals reached. Take as long as you like.`, `${Object.keys(p.goalsDone).length} dari ${GOALS.length} target tercapai. Santai, tidak ada batas waktunya.`)}</span>
      </section>

      <section className="stack" style={{ gap: 'var(--space-2)' }}>
        <h3 className="section-title">{tx('This week\'s briefs', 'Brief minggu ini')} <Chip>{tx('Optional', 'Opsional')}</Chip></h3>
        {week.ids.length ? week.ids.map((id) => {
          const b = BRIEFS.find((x) => x.id === id);
          if (!b) return null;
          const v = Math.min(b.target, (p.stats[b.stat] ?? 0) - (week.base[b.stat] ?? 0));
          return <div key={id} className="row small" style={{ justifyContent: 'space-between' }}><span>{week.done.includes(id) ? '✓ ' : ''}{b.text}</span><span>{v} / {b.target}</span></div>;
        }) : <span className="small muted">{tx('Weekly briefs start at 100 followers.', 'Brief mingguan mulai di 100 followers.')}</span>}
      </section>

      <section className="stack" style={{ gap: 'var(--space-2)' }}>
        <h3 className="section-title">{tx('Mini-game mastery', 'Penguasaan mini-game')}</h3>
        {Object.entries(p.mastery).length ? Object.entries(p.mastery).map(([id, m]) => (
          <div key={id} className="row small" style={{ justifyContent: 'space-between' }}>
            <span>{GAMES[id as GameId]?.name ?? id}</span>
            <span>{term(rankOf(m.threes))} · {tx(`${m.threes} of ${m.plays} with three stars`, `${m.threes} dari ${m.plays} bintang tiga`)}</span>
          </div>
        )) : <span className="small muted">{tx('Win three stars to level up: Bronze at 3, Silver at 10, Gold at 25, Platinum at 60.', 'Dapat tiga bintang untuk naik level: Perunggu 3 kali, Perak 10, Emas 25, Platinum 60.')}</span>}
      </section>

      <section className="stack" style={{ gap: 'var(--space-2)' }}>
        <h3 className="section-title">{tx('Achievements', 'Pencapaian')} · {p.achievements.length}/{ACHIEVEMENTS.length}</h3>
        <ul className="small" style={{ margin: 0, paddingLeft: '1.2em' }}>
          {ACHIEVEMENTS.map((a) => <li key={a.id} className={p.achievements.includes(a.id) ? '' : 'muted'}>{p.achievements.includes(a.id) ? '✓' : '·'} {a.name}: {a.text}</li>)}
        </ul>
      </section>
    </div>
  );
}
