// ─────────────────────────────────────────────────────────────
// GOALS (Milestone 6, v0.5; stages ADR-103): the career goals of this
// stage (three open at a time, no timers), what the money is for (the next
// home and equipment), the creator request, this week's briefs, mastery by
// mini-game, achievements and the next milestone.
// Opened from the button beside the HUD.
// ─────────────────────────────────────────────────────────────

import type { PanelProps } from '../../app/panelTypes';
import { useGameState } from '../../app/useGameState';
import { Chip } from '../../components/Bits';
import { GoalBar } from '../../components/GoalBar';
import { goalReward } from '../../components/GoalPop';
import { Icon } from '../../components/Icon';
import { findCreator } from '../../data/creators';
import { ACHIEVEMENTS, BRIEFS, GOALS, GOAL_STAGES, MILESTONES, REQUESTS } from '../../data/goals';
import { GAMES, type GameId } from '../../data/minigames';
import { findTrait } from '../../data/traits';
import { hybridTag, nicheLabel } from '../../data/niches';
import { rankOf } from '../../game/minigames';
import { openGoals } from '../../game/progress';
import { savingFor } from '../../game/saving';
import { formatMoney, formatNumber } from '../../utils/format';
import './Goals.css';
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

  const open = openGoals(state);
  // The stage is that of the first goal still open.
  const stageAt = Math.max(0, GOAL_STAGES.findIndex((x) => x.id === (open[0]?.stage ?? 'career')));
  const stage = GOAL_STAGES[stageAt];
  const stageGoals = GOALS.filter((g) => g.stage === stage.id);

  return (
    <div className="stack" style={{ gap: 'var(--space-4)' }}>
      {/* The career goals, a stage at a time (ADR-103): what this stage is for, how far it is, and the three goals open now. */}
      <section className="stack goals-board" aria-label={tx('Career goals', 'Target karier')}>
        <header className="goals__stage">
          <span className="goals__cap">{tx('Stage', 'Tahap')} {stageAt + 1}/{GOAL_STAGES.length}</span>
          <h3>{stage.name}</h3>
          <span className="small">{stage.about}</span>
          <span className="goals__steps" role="img" aria-label={`${stageGoals.filter((g) => p.goalsDone[g.id]).length}/${stageGoals.length}`}>
            {stageGoals.map((g) => <i key={g.id} className={p.goalsDone[g.id] ? 'is-on' : ''}>{p.goalsDone[g.id] && <Icon name="check" size={12} />}</i>)}
          </span>
        </header>
        {/* Reached today: all green, with a check, until the next morning (ADR-097). */}
        {GOALS.filter((g) => p.goalsDone[g.id] === state.player.day).map((g) => (
          <div key={g.id} className="goal is-goal-done">
            <span className="goal__check"><Icon name="check" size={16} /></span>
            <strong>{g.text}</strong><b className="goal__pay">+{goalReward(g)}</b>
          </div>
        ))}
        {open.map((g) => {
          const v = Math.min(g.target, g.value(state));
          const to = g.goesTo;
          const card = (
            <>
              <strong>{g.text}</strong><b className="goal__pay">{goalReward(g)}</b>
              {g.why && <span className="goal__why">{g.why}</span>}
              {g.target > 1 && <span className="goal__bar"><GoalBar value={v} target={g.target} /><b>{formatNumber(v)}/{formatNumber(g.target)}</b></span>}
              <span className="goal__how"><Icon name={to ? 'pin' : 'info'} size={16} />{g.hint}{to && <i aria-hidden="true">›</i>}</span>
            </>
          );
          // A goal that names a place opens it.
          return to ? <button key={g.id} type="button" className="goal goal--goes" onClick={() => onOpen(to)}>{card}</button> : <div key={g.id} className="goal">{card}</div>;
        })}
        {GOAL_STAGES[stageAt + 1] && <span className="goals__next small muted"><Icon name="lock" size={16} />{tx('Then', 'Lalu')}: {GOAL_STAGES[stageAt + 1].name}</span>}
      </section>

      {/* What the money is for: always here, whatever the board says. */}
      <section className="stack goals-board" aria-label={tx('Saving up for', 'Menabung untuk')}>
        <h3 className="section-title">{tx('Saving up for', 'Menabung untuk')}</h3>
        {savingFor(state).map((x) => (
          <button key={x.kind} type="button" className={`goal goal--goes ${x.ready ? 'is-ready' : ''}`} onClick={() => onOpen(x.goesTo)}>
            <strong>{x.kind === 'home' ? x.goal?.text ?? tx('A bigger home', 'Rumah yang lebih besar') : tx('Better equipment', 'Peralatan yang lebih bagus')}</strong>
            <b className="goal__pay">{x.goal ? goalReward(x.goal) : ''}</b>
            <span className="goal__why">{x.kind === 'home' ? `${x.name}. ${x.goal?.why ?? tx('More room for furniture, so your posts do better.', 'Lebih banyak tempat untuk furnitur, jadi hasil post-mu lebih bagus.')}` : `${x.name} (${x.helps}). ${tx('It helps every post you make.', 'Membantu semua post-mu.')}`}</span>
            <span className="goal__bar"><GoalBar value={x.have} target={x.price} done={x.ready} /><b>{formatMoney(x.have)}/{formatMoney(x.price)}</b></span>
            <span className="goal__how"><Icon name={x.kind === 'home' ? 'home' : 'camera'} size={16} />{x.ready ? tx('You can afford it now', 'Uangmu sudah cukup') : x.kind === 'home' ? tx('Map → Real-Estate Office', 'Map → Kantor Properti') : tx('Map → Equipment', 'Map → Peralatan')}<i aria-hidden="true">›</i></span>
          </button>
        ))}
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

      <section className="stack" style={{ gap: 'var(--space-1)' }}>
        <h3 className="section-title">{tx('You', 'Kamu')}</h3>
        <span className="small">
          {nicheLabel(state.player.niche)}{state.player.niche2 ? ` + ${nicheLabel(state.player.niche2)}` : ''}{hybrid ? ` · ${hybrid}` : ''}
          {trait ? ` · ${trait.name}: ${trait.note}` : ''}
        </span>
        <span className="small muted">{tx('Tokens', 'Token')}: {state.van.tokens}{nextMilestone ? ` · ${tx(`next milestone: ${nextMilestone.name}, at ${formatNumber(nextMilestone.at)} followers`, `pencapaian berikutnya: ${nextMilestone.name}, di ${formatNumber(nextMilestone.at)} followers`)}` : ''}</span>
      </section>
    </div>
  );
}
