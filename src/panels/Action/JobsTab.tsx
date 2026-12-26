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
import { Icon } from '../../components/Icon';
import { PlacePic } from '../../components/PlacePic';
import { jobGrade, jobPlace, jobTitle } from '../../data/jobGrades';
import './shoot.css';
import { JOBS, type JobDef } from '../../data/actions';
import { startAction } from '../../game/commands';
import { actionBlockedReason, getTier, jobPay, slotsLeft } from '../../game/selectors';
import { jobPayFactor } from '../../game/slots';
import { formatMoney } from '../../utils/format';
import { BackButton, useBackKey } from '../../components/BackButton';
import { tx } from '../../text/language';

export function JobsTab({ onCommitted }: { onCommitted: () => void }) {
  const state = useGameState();
  const tier = getTier(state.player);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = JOBS.find((j) => j.id === selectedId);
  // v0.9: Escape goes back to the jobs, like "‹ Jobs".
  useBackKey(Boolean(selected), () => setSelectedId(null));
  // The jobs of the player's own niches and the ones for everybody; what can be done now comes first, locked ones after (ADR-096).
  const mine = (j: JobDef) => !j.niche || j.niche === state.player.niche || j.niche === state.player.niche2;
  const stuck = (j: JobDef) => Number(Boolean(actionBlockedReason(state, j.id)) || j.slots > slotsLeft(state));
  const jobs = JOBS.filter(mine).sort((a, b) => stuck(a) - stuck(b));

  if (selected) return <JobDetail job={selected} onBack={() => setSelectedId(null)} onCommitted={onCommitted} />;

  return (
    <div className="job-grid">
      {jobs.map((job, i) => {
        const locked = actionBlockedReason(state, job.id);
        return (
          <button
            key={job.id}
            type="button"
            className="job-card lockable"
            data-tut={i === 0 ? 'action.job.first' : undefined}
            onClick={() => setSelectedId(job.id)}
            title={locked ? `${tx('Locked', 'Terkunci')} · ${locked}` : jobGrade(job.id, tier)?.description ?? job.description}
          >
            <JobPic job={job} pay={formatMoney(Math.round(jobPay(state, job) * jobPayFactor(state)))} />
            <strong>{jobTitle(job.id, tier)}</strong>
            <span className="job-card__meta">
              <Stat icon="slot" value={job.slots} label={tx('Slots', 'Slot')} tone="muted" />
              {job.fans ? <Stat icon="fan" value={`+${job.fans}`} label={tx('Fans', 'Fans')} tone="good" /> : null}
            </span>
            {locked && <LockOverlay why={locked} />}
          </button>
        );
      })}
    </div>
  );
}

/** Where the job happens, with its pay on the picture. */
function JobPic({ job, pay }: { job: JobDef; pay: string }) {
  const scene = jobPlace(job.id, getTier(useGameState().player));
  return <span className="card-pic">{scene ? <PlacePic scene={scene} /> : <Icon name="job" size={48} />}<span className="card-pic__tag">{pay}</span></span>;
}

function JobDetail({ job, onBack, onCommitted }: { job: JobDef; onBack: () => void; onCommitted: () => void }) {
  const state = useGameState();
  const tier = getTier(state.player);
  const locked = actionBlockedReason(state, job.id);
  const noSlots = job.slots > slotsLeft(state);

  function commit(mode: 'manual' | 'auto') {
    onCommitted();
    startAction(job.id, mode);
  }

  return (
    <>
      <BackButton to={tx('Jobs', 'Kerja')} onBack={onBack} />
      <div className="job-detail">
        <JobPic job={job} pay={formatMoney(Math.round(jobPay(state, job) * jobPayFactor(state)))} />
        <h3>{jobTitle(job.id, tier)}</h3>
        <span className="job-card__meta">
          <Stat icon="slot" value={job.slots} label={tx('Slots', 'Slot')} />
          {job.fans ? <Stat icon="fan" value={`+${job.fans}`} label={tx('Fans', 'Fans')} tone="good" /> : null}
          {job.niche && <Chip>{nicheLabel(job.niche)}</Chip>}
          {job.postsWork && <Chip>{tx('Makes a #work post', 'Jadi post #work')}</Chip>}
        </span>
        <p className="small muted">{jobGrade(job.id, tier)?.description ?? job.description}</p>
        {locked && (
          <p className="action-notice small">
            <strong>{tx('Locked.', 'Terkunci.')}</strong> {locked}
          </p>
        )}
        {noSlots && !locked && <p className="action-notice small">{tx('Not enough slots left today.', 'Slot hari ini tidak cukup.')}</p>}
      </div>
      <div data-tut="action.job.go"><ActionButtons miniGame={job.miniGame} disabled={Boolean(locked) || noSlots} onManual={() => commit('manual')} onAuto={() => commit('auto')} /></div>
    </>
  );
}
