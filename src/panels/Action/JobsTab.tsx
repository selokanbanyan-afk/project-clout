// ─────────────────────────────────────────────────────────────
// JOBS (SD 1.5): fixed, guaranteed pay. A grid of cards to scan:
// name, pay (big), slots, and a fan bonus if there is one.
// Locked jobs are greyed with a lock; the reason shows on hover
// and when the job is opened.
// ─────────────────────────────────────────────────────────────

import { nicheLabel } from '../../data/niches';
import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { ActionButtons } from '../../components/ActionButtons';
import { Chip, LockOverlay, Stat } from '../../components/Bits';
import { JOBS, type JobDef } from '../../data/actions';
import { startAction } from '../../game/commands';
import { describeRequirements, jobPay, meetsRequirements, slotsLeft } from '../../game/selectors';
import { formatMoney } from '../../utils/format';
import { tx } from '../../text/language';

export function JobsTab({ onCommitted }: { onCommitted: () => void }) {
  const state = useGameState();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = JOBS.find((j) => j.id === selectedId);
  const jobs = JOBS.filter((j) => !j.niche || j.niche === state.player.niche || j.niche === state.player.niche2);

  if (selected) return <JobDetail job={selected} onBack={() => setSelectedId(null)} onCommitted={onCommitted} />;

  return (
    <div className="job-grid">
      {jobs.map((job, i) => {
        const locked = !meetsRequirements(state.player, job.requires);
        return (
          <button
            key={job.id}
            type="button"
            className="job-card lockable"
            data-tut={i === 0 ? 'action.job.first' : undefined}
            onClick={() => setSelectedId(job.id)}
            title={locked ? `${tx('Needs', 'Butuh')} ${describeRequirements(job.requires)}` : job.description}
          >
            <strong>{job.name}</strong>
            <span className="job-card__pay">{formatMoney(jobPay(state, job))}</span>
            <span className="job-card__meta">
              <Stat icon="slot" value={job.slots} label={tx('Slots', 'Slot')} tone="muted" />
              {job.fans ? <Stat icon="fan" value={`+${job.fans}`} label={tx('Fans', 'Fans')} tone="good" /> : null}
            </span>
            {locked && <LockOverlay why={describeRequirements(job.requires)} />}
          </button>
        );
      })}
    </div>
  );
}

function JobDetail({ job, onBack, onCommitted }: { job: JobDef; onBack: () => void; onCommitted: () => void }) {
  const state = useGameState();
  const locked = !meetsRequirements(state.player, job.requires);
  const noSlots = job.slots > slotsLeft(state);

  function commit(mode: 'manual' | 'auto') {
    onCommitted();
    startAction(job.id, mode);
  }

  return (
    <>
      <button type="button" className="text-button" onClick={onBack}>{tx('← Jobs', '← Kerja')}</button>
      <div className="job-detail">
        <h3>{job.name}</h3>
        <span className="job-card__pay">{formatMoney(jobPay(state, job))}</span>
        <span className="job-card__meta">
          <Stat icon="slot" value={job.slots} label={tx('Slots', 'Slot')} />
          {job.fans ? <Stat icon="fan" value={`+${job.fans}`} label={tx('Fans', 'Fans')} tone="good" /> : null}
          {job.niche && <Chip>{nicheLabel(job.niche)}</Chip>}
          {job.postsWork && <Chip>{tx('Makes a #work post', 'Jadi post #work')}</Chip>}
        </span>
        <p className="small muted">{job.description}</p>
        {locked && (
          <p className="action-notice small">
            <strong>{tx('Locked.', 'Terkunci.')}</strong> {tx('Needs', 'Butuh')} {describeRequirements(job.requires)}
          </p>
        )}
        {noSlots && !locked && <p className="action-notice small">{tx('Not enough slots left today.', 'Slot hari ini tidak cukup.')}</p>}
      </div>
      <ActionButtons miniGame={job.miniGame} disabled={locked || noSlots} onManual={() => commit('manual')} onAuto={() => commit('auto')} />
    </>
  );
}
