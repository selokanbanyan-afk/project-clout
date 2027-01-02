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
import { Button } from '../../components/Button';
import { GoalBar } from '../../components/GoalBar';
import { goalReward } from '../../components/GoalPop';
import { Icon } from '../../components/Icon';
import { findCreator } from '../../data/creators';
import { ACHIEVEMENTS, BRIEFS, GOALS, GOAL_STAGES, MILESTONES } from '../../data/goals';
import { GAMES, type GameId } from '../../data/minigames';
import { findTrait } from '../../data/traits';
import { hybridTag, nicheLabel } from '../../data/niches';
import { rankOf } from '../../game/minigames';
import { openGoals } from '../../game/progress';
import { openQuest, questTask } from '../../game/quests';
import { savingFor } from '../../game/saving';
import { formatMoney, formatNumber } from '../../utils/format';
import './Goals.css';
import { showPart, useHelpTopic } from '../../components/partTopic';
import { findPart } from '../../data/features';
import { chapterGoal, questViews } from '../../game/mainStory';
import { QuestCard } from './QuestCard';
import { goalClosedBy, lockLine, nextParts, opensStepwise, partLock, partOpen } from '../../game/features';
import { tx } from '../../text/language';
import { term } from '../../text/terms';

export function GoalsPanel({ onOpen }: PanelProps) {
  const state = useGameState();
  const p = state.progress;
  const quest = openQuest(state);
  const chapter = chapterGoal(state), quests = questViews(state);
  const week = p.week;
  const nextMilestone = MILESTONES[p.milestones];
  const trait = findTrait(state.player.trait);
  const hybrid = hybridTag(state.player.niche, state.player.niche2);

  const open = openGoals(state);
  // The stage is that of the first goal still open.
  const stageAt = open.length ? Math.min(...open.map((g) => GOAL_STAGES.findIndex((x) => x.id === g.stage))) : GOAL_STAGES.length - 1;
  // ADR-106: what opens next in the game, and only the sections the player has something in.
  useHelpTopic('goals');
  const stepwise = opensStepwise(state);
  const coming = nextParts(state).slice(0, 2);
  const requests = partOpen(state, 'requests');
  const saving = savingFor(state);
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
          const part = goalClosedBy(state, g), lock = part && partLock(state, part);
          const to = lock ? undefined : g.goesTo;
          const card = (
            <>
              <strong>{g.text}</strong><b className="goal__pay">{goalReward(g)}</b>
              {g.why && <span className="goal__why">{g.why}</span>}
              {g.target > 1 && <span className="goal__bar"><GoalBar value={v} target={g.target} /><b>{formatNumber(v)}/{formatNumber(g.target)}</b></span>}
              <span className="goal__how"><Icon name={to ? 'pin' : 'info'} size={16} />{g.hint}{to && <i aria-hidden="true">›</i>}</span>
            </>
          );
          if (lock) return (
            <button key={g.id} type="button" className="goal goal--goes is-shut" onClick={() => showPart(part)}>
              <strong><Icon name="lock" size={16} /> {g.text}</strong><b className="goal__pay">{goalReward(g)}</b>
              <span className="goal__how">{findPart(part)!.name}: {lockLine(lock)}<i aria-hidden="true">›</i></span>
            </button>
          );
          // A goal that names a place opens it.
          return to ? <button key={g.id} type="button" className="goal goal--goes" onClick={() => onOpen(to)}>{card}</button> : <div key={g.id} className="goal">{card}</div>;
        })}
        {GOAL_STAGES[stageAt + 1] && <span className="goals__next small muted"><Icon name="lock" size={16} />{tx('Then', 'Lalu')}: {GOAL_STAGES[stageAt + 1].name}</span>}
      </section>

      {/* ADR-120: the Chapter going on, and how far it is. */}
      {chapter && (
        <section className="stack goals-board" aria-label={tx('Your story', 'Ceritamu')}>
          <h3 className="section-title">{chapter.title}</h3>
          <span className="goals__cap">{tx('Part', 'Bagian')} {chapter.part}/{chapter.parts}</span>
          <span className="small">{chapter.aim}</span>
          {quests.filter((q) => !q.side && !q.done).map((q) => <QuestCard key={q.id} quest={q} onOpen={onOpen} />)}
          {chapter.waiting && <div className="goal"><span className="goal__why">{chapter.soon}</span></div>}
        </section>
      )}

      {/* ADR-121: people the player can help, whenever they like. */}
      {quests.some((q) => q.side) && (
        <section className="stack goals-board" aria-label={tx('Side quests', 'Quest sampingan')}>
          <h3 className="section-title">{tx('Side quests', 'Quest sampingan')}</h3>
          {quests.filter((q) => q.side).map((q) => <QuestCard key={q.id} quest={q} onOpen={onOpen} />)}
        </section>
      )}

      {/* v0.9 (ADR-104): a request the player said yes to is a quest, right under the goals. */}
      {quest?.accepted && (
        <section className="stack goals-board" aria-label={tx('Quest', 'Quest')}>
          <h3 className="section-title">{tx('Quest', 'Quest')}</h3>
          <button type="button" className="goal goal--goes goal--quest" onClick={() => onOpen({ id: 'action', tab: quest.request.need.job ? 'jobs' : 'content' })}>
            <strong>{questTask(quest.request)}</strong><b className="goal__pay">{formatMoney(quest.pay)}</b>
            <span className="goal__why">{tx(`For ${findCreator(quest.request.who)?.handle ?? quest.request.who}. You also get closer and gain a few fans.`, `Untuk ${findCreator(quest.request.who)?.handle ?? quest.request.who}. Kalian juga makin dekat dan kamu dapat beberapa fans.`)}</span>
            <span className="goal__how"><Icon name="calendar" size={16} />{tx(`Do it by day ${quest.until}`, `Paling lambat hari ${quest.until}`)} · {quest.request.need.job ? tx('Action → Jobs', 'Action → Kerja') : tx('Action → Content', 'Action → Konten')}<i aria-hidden="true">›</i></span>
          </button>
        </section>
      )}

      {coming.length > 0 && (
        <section className="stack goals-board" aria-label={tx('Opening next', 'Berikutnya terbuka')}>
          <h3 className="section-title">{tx('Opening next', 'Berikutnya terbuka')}</h3>
          {coming.map((id) => {
            const lock = partLock(state, id)!;
            return (
              <button key={id} type="button" className="goal goal--goes" onClick={() => showPart(id)}>
                <strong>{findPart(id)!.name}</strong>
                {lock.target !== undefined && lock.target > 1 && <span className="goal__bar"><GoalBar value={lock.value!} target={lock.target} /><b>{formatNumber(lock.value!)}/{formatNumber(lock.target)}</b></span>}
                <span className="goal__how"><Icon name="lock" size={16} />{lock.value === lock.target && lock.target !== undefined ? lockLine(lock) : lock.why}<i aria-hidden="true">›</i></span>
              </button>
            );
          })}
          <Button variant="secondary" onClick={() => onOpen({ id: 'guide' })}>{tx('See everything in the Guide', 'Lihat semuanya di Panduan')}</Button>
        </section>
      )}

      {/* What the money is for: always here, whatever the board says. */}
      {saving.length > 0 && <section className="stack goals-board" aria-label={tx('Saving up for', 'Menabung untuk')}>
        <h3 className="section-title">{tx('Saving up for', 'Menabung untuk')}</h3>
        {saving.map((x) => (
          <button key={x.kind} type="button" className={`goal goal--goes ${x.ready ? 'is-ready' : ''}`} onClick={() => onOpen(x.goesTo)}>
            <strong>{x.kind === 'home' ? x.goal?.text ?? tx('A bigger home', 'Rumah yang lebih besar') : tx('Better equipment', 'Peralatan yang lebih bagus')}</strong>
            <b className="goal__pay">{x.goal ? goalReward(x.goal) : ''}</b>
            <span className="goal__why">{x.kind === 'home' ? `${x.name}. ${x.goal?.why ?? tx('More room for furniture, so your posts do better.', 'Lebih banyak tempat untuk furnitur, jadi hasil post-mu lebih bagus.')}` : `${x.name} (${x.helps}). ${tx('It helps every post you make.', 'Membantu semua post-mu.')}`}</span>
            <span className="goal__bar"><GoalBar value={x.have} target={x.price} done={x.ready} /><b>{formatMoney(x.have)}/{formatMoney(x.price)}</b></span>
            <span className="goal__how"><Icon name={x.kind === 'home' ? 'home' : 'camera'} size={16} />{x.ready ? tx('You can afford it now', 'Uangmu sudah cukup') : x.kind === 'home' ? tx('Map → Real-Estate Office', 'Map → Kantor properti') : tx('Map → Equipment store', 'Map → Toko peralatan')}<i aria-hidden="true">›</i></span>
          </button>
        ))}
      </section>}

      {requests && <section className="stack" style={{ gap: 'var(--space-2)' }}>
        <h3 className="section-title">{tx('Requests from creators', 'Permintaan kreator')}</h3>
        {quest && !quest.accepted ? (
          <div className="reward">
            <strong>{findCreator(quest.request.who)?.handle ?? quest.request.who}</strong>
            <p className="small" style={{ margin: 0 }}>“{quest.request.text}”</p>
            <span className="small muted">{tx(`They want: ${questTask(quest.request)}. It pays ${formatMoney(quest.pay)}.`, `Dia minta: ${questTask(quest.request)}. Bayarannya ${formatMoney(quest.pay)}.`)}</span>
            <Button variant="secondary" onClick={() => onOpen({ id: 'flaunt', tab: 'inbox', person: quest.request.who })}>{tx('Answer in your Inbox', 'Jawab di Inbox')}</Button>
          </div>
        ) : <span className="small muted">{quest?.accepted ? tx('You have one quest now. The next request comes after it.', 'Kamu masih punya satu quest. Permintaan berikutnya datang setelah ini.') : tx('No requests right now. A new one comes every few days.', 'Belum ada permintaan. Yang baru datang tiap beberapa hari.')}</span>}
      </section>}

      {requests && <section className="stack" style={{ gap: 'var(--space-2)' }}>
        <h3 className="section-title">{tx('This week\'s briefs', 'Brief minggu ini')} <Chip>{tx('Optional', 'Opsional')}</Chip></h3>
        {week.ids.length ? week.ids.map((id) => {
          const b = BRIEFS.find((x) => x.id === id);
          if (!b) return null;
          const v = Math.min(b.target, (p.stats[b.stat] ?? 0) - (week.base[b.stat] ?? 0));
          return <div key={id} className="row small" style={{ justifyContent: 'space-between' }}><span>{week.done.includes(id) ? '✓ ' : ''}{b.text}</span><span>{v} / {b.target}</span></div>;
        }) : <span className="small muted">{tx('Weekly briefs start at 100 followers.', 'Brief mingguan mulai di 100 followers.')}</span>}
      </section>}

      {(!stepwise || Object.keys(p.mastery).length > 0) && <section className="stack" style={{ gap: 'var(--space-2)' }}>
        <h3 className="section-title">{tx('Mini-game mastery', 'Penguasaan mini-game')}</h3>
        {Object.entries(p.mastery).length ? Object.entries(p.mastery).map(([id, m]) => (
          <div key={id} className="row small" style={{ justifyContent: 'space-between' }}>
            <span>{GAMES[id as GameId]?.name ?? id}</span>
            <span>{term(rankOf(m.threes))} · {tx(`${m.threes} of ${m.plays} with three stars`, `bintang tiga ${m.threes} dari ${m.plays} kali main`)}</span>
          </div>
        )) : <span className="small muted">{tx('Win three stars to level up: Bronze at 3, Silver at 10, Gold at 25, Platinum at 60.', 'Raih tiga bintang untuk naik level: Perunggu 3 kali, Perak 10, Emas 25, Platinum 60.')}</span>}
      </section>}

      {(!stepwise || p.achievements.length > 0) && <section className="stack" style={{ gap: 'var(--space-2)' }}>
        <h3 className="section-title">{tx('Achievements', 'Pencapaian')} · {p.achievements.length}/{ACHIEVEMENTS.length}</h3>
        <ul className="small" style={{ margin: 0, paddingLeft: '1.2em' }}>
          {ACHIEVEMENTS.map((a) => <li key={a.id} className={p.achievements.includes(a.id) ? '' : 'muted'}>{p.achievements.includes(a.id) ? '✓' : '·'} {a.name}: {a.text}</li>)}
        </ul>
      </section>}

      <section className="stack" style={{ gap: 'var(--space-1)' }}>
        <h3 className="section-title">{tx('You', 'Kamu')}</h3>
        <span className="small">
          {nicheLabel(state.player.niche)}{state.player.niche2 ? ` + ${nicheLabel(state.player.niche2)}` : ''}{hybrid ? ` · ${hybrid}` : ''}
          {trait ? ` · ${trait.name}: ${trait.note}` : ''}
        </span>
        <Button variant="secondary" onClick={() => onOpen({ id: 'tiers' })}>{tx('See all tiers', 'Lihat semua tier')}</Button>
        <span className="small muted">{tx('Tokens', 'Token')}: {state.van.tokens}{nextMilestone ? ` · ${tx(`next milestone: ${nextMilestone.name}, at ${formatNumber(nextMilestone.at)} followers`, `milestone berikutnya: ${nextMilestone.name}, di ${formatNumber(nextMilestone.at)} followers`)}` : ''}</span>
      </section>
    </div>
  );
}
