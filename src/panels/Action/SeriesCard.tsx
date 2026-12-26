// ─────────────────────────────────────────────────────────────
// SERIES CARD (ADR-089), at the top of the Content list: a story told in
// three posts. No series: start one of three ideas. One running: its next
// part, what it needs and how much further it reaches. Locked parts stay,
// darkened, with the reason. There is no deadline.
// ─────────────────────────────────────────────────────────────

import { useState } from 'react';
import { useGameState } from '../../app/useGameState';
import { LockOverlay } from '../../components/Bits';
import { useFirstTime } from '../../components/FirstTime';
import { CliffPicks } from '../../components/CliffPicks';
import { askConfirm } from '../../components/ConfirmDialog';
import { Icon } from '../../components/Icon';
import { PlacePic } from '../../components/PlacePic';
import type { LocationId } from '../../data/locations';
import { locationScene } from '../../data/sceneMap';
import { SERIES } from '../../config/outingConfig';
import { DEFAULT_OPTIONS } from '../../game/commands';
import { slotsLeft } from '../../game/selectors';
import { cliffsOpen, endSeries, needWords, newSeriesLock, seriesContent, seriesIdeas, seriesLock, seriesOpening, seriesPart, seriesReach, seriesTitle, type SeriesPart } from '../../game/series';
import type { ComposerOptions } from '../../game/types';
import { HomePic } from './ShootTools';
import './SeriesCard.css';

function Pic({ at }: { at: LocationId }) {
  const state = useGameState();
  return at === 'home' ? <HomePic state={state} /> : <PlacePic scene={locationScene(at)} />;
}

export function SeriesCard({ onStart }: { onStart: (contentId: string, options: ComposerOptions) => void }) {
  const state = useGameState();
  const [picking, setPicking] = useState(false);
  useFirstTime((picking || Boolean(state.series?.now)) && 'series');
  const noSlot = slotsLeft(state) < 1 ? 'No slots left' : null;
  const film = (p: SeriesPart) => onStart(seriesContent(state), {
    ...DEFAULT_OPTIONS, series: p.def.id, location: p.need.place ?? p.def.scene, tone: p.need.tone ?? DEFAULT_OPTIONS.tone,
  });
  const running = seriesPart(state);

  if (cliffsOpen(state)) return <section className="series"><CliffPicks /></section>;

  if (running) {
    const why = noSlot ?? seriesLock(state, running);
    const title = seriesTitle(state, running.def);
    const reach = Math.round((seriesReach(state, running.part) - 1) * 100);
    return (
      <section className="series series--on" aria-label="Your series">
        <button type="button" className="series__card lockable" disabled={Boolean(why)} onClick={() => film(running)} title={why ?? `Film part ${running.part}`}>
          <span className="series__pic"><Pic at={running.need.place ?? running.def.scene} /></span>
          <span className="series__text">
            <span className="series__dots" aria-label={`Part ${running.part} of 3`}>{[1, 2, 3].map((n) => <i key={n} className={n < running.part ? 'is-done' : n === running.part ? 'is-next' : ''} />)}</span>
            <strong>{title}</strong>
            <span className="series__need"><span><Icon name="pin" size={16} />{needWords(running.need)}</span><span className="up"><Icon name="views" size={16} />+{reach}%</span></span>
          </span>
          {why ? <LockOverlay why={why} /> : <span className="series__go">Part {running.part}</span>}
        </button>
        <button type="button" className="series__drop" onClick={() => askConfirm({ title: `Drop "${title}"?`, body: 'The story ends here. Nothing else is lost.', confirm: 'Drop it', keep: 'Keep it', onConfirm: endSeries })} aria-label="Drop the series" title="Drop the series"><Icon name="close" size={16} /></button>
      </section>
    );
  }

  const why = newSeriesLock(state) ?? noSlot;
  return (
    <section className="series" aria-label="Series">
      <button type="button" className="series__card lockable" disabled={Boolean(why)} aria-expanded={picking} onClick={() => setPicking(!picking)} title={why ?? 'Tell a story in three posts. Each part reaches further.'}>
        <span className="series__icon"><Icon name="clip" size={32} /></span>
        <span className="series__text"><strong>Start a series</strong><span className="series__need"><span>One story in 3 posts. Each part reaches more people.</span></span></span>
        {why ? <LockOverlay why={why} /> : <span className="series__go">{picking ? 'Close' : 'Ideas'}</span>}
      </button>
      {picking && !why && (
        <>
        <ol className="series__steps" aria-label="How a series works">
          {SERIES.reach.map((r, i) => <li key={i}><b>Part {i + 1}</b><span>{r > 1 ? `+${Math.round((r - 1) * 100)}% reach` : 'Normal reach'}</span></li>)}
        </ol>
        <strong className="series__ask">What is your series about?</strong>
        <div className="series__ideas">
          {seriesIdeas(state).map((def) => (
            <button key={def.id} type="button" className="series__idea" onClick={() => film(seriesOpening(def))}>
              <Pic at={def.scene} />
              <strong>{seriesTitle(state, def)}</strong>
            </button>
          ))}
        </div>
        </>
      )}
    </section>
  );
}
