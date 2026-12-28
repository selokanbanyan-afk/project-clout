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
import { placeLock } from '../../game/places';
import { slotsLeft } from '../../game/selectors';
import { cliffsOpen, endSeries, needWords, newSeriesLock, seriesContent, seriesIdeas, seriesLock, seriesOpening, seriesPart, seriesReach, seriesTitle, type SeriesPart } from '../../game/series';
import type { ComposerOptions } from '../../game/types';
import { HomePic } from './ShootTools';
import './SeriesCard.css';
import { tx } from '../../text/language';

function Pic({ at }: { at: LocationId }) {
  const state = useGameState();
  return at === 'home' ? <HomePic state={state} /> : <PlacePic scene={locationScene(at)} />;
}

export function SeriesCard({ onStart }: { onStart: (contentId: string, options: ComposerOptions) => void }) {
  const state = useGameState();
  const [picking, setPicking] = useState(false);
  useFirstTime((picking || Boolean(state.series?.now)) && 'series');
  const noSlot = slotsLeft(state) < 1 ? tx('No slots left', 'Slot habis') : null;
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
      <section className="series series--on" data-tut="series.card" aria-label={tx('Your series', 'Serialmu')}>
        <button type="button" className="series__card lockable" disabled={Boolean(why)} onClick={() => film(running)} title={why ?? tx(`Film part ${running.part}`, `Rekam bagian ${running.part}`)}>
          <span className="series__pic"><Pic at={running.need.place ?? running.def.scene} /></span>
          <span className="series__text">
            <span className="series__dots" aria-label={tx(`Part ${running.part} of 3`, `Bagian ${running.part} dari 3`)}>{[1, 2, 3].map((n) => <i key={n} className={n < running.part ? 'is-done' : n === running.part ? 'is-next' : ''} />)}</span>
            <strong>{title}</strong>
            <span className="series__need"><span><Icon name="pin" size={16} />{needWords(running.need)}</span><span className="up"><Icon name="views" size={16} />+{reach}%</span></span>
          </span>
          {why ? <LockOverlay why={why} /> : <span className="series__go">{tx('Part', 'Bagian')} {running.part}</span>}
        </button>
        <button type="button" className="series__drop" onClick={() => askConfirm({ title: tx(`Drop "${title}"?`, `Hentikan "${title}"?`), body: tx('The story ends here. You keep everything else.', 'Ceritanya berhenti di sini. Yang lain tetap aman.'), confirm: tx('Drop it', 'Hentikan'), keep: tx('Keep it', 'Lanjutkan'), onConfirm: endSeries })} aria-label={tx('Drop the series', 'Hentikan serial')} title={tx('Drop the series', 'Hentikan serial')}><Icon name="close" size={16} /></button>
      </section>
    );
  }

  const why = newSeriesLock(state) ?? noSlot;
  return (
    <section className="series" data-tut="series.card" aria-label={tx('Series', 'Serial')}>
      <button type="button" className="series__card lockable" disabled={Boolean(why)} aria-expanded={picking} onClick={() => setPicking(!picking)} title={why ?? tx('Tell a story in three posts. Each part reaches more people.', 'Ceritakan sesuatu dalam tiga post. Tiap bagian menjangkau lebih banyak orang.')}>
        <span className="series__icon"><Icon name="clip" size={32} /></span>
        <span className="series__text"><strong>{tx('Start a series', 'Mulai serial')}</strong><span className="series__need"><span>{tx('One story in 3 posts. Each part reaches more people.', 'Satu cerita dalam 3 post. Tiap bagian menjangkau lebih banyak orang.')}</span></span></span>
        {why ? <LockOverlay why={why} /> : <span className="series__go">{picking ? tx('Close', 'Tutup') : tx('Ideas', 'Ide')}</span>}
      </button>
      {picking && !why && (
        <>
        <ol className="series__steps" data-tut="series.steps" aria-label={tx('How a series works', 'Cara kerja serial')}>
          {SERIES.reach.map((r, i) => <li key={i}><b>{tx('Part', 'Bagian')} {i + 1}</b><span>{r > 1 ? `+${Math.round((r - 1) * 100)}% ${tx('reach', 'jangkauan')}` : tx('Normal reach', 'Jangkauan biasa')}</span></li>)}
        </ol>
        <strong className="series__ask">{tx('What is your series about?', 'Serialmu tentang apa?')}</strong>
        <div className="series__ideas" data-tut="series.ideas">
          {seriesIdeas(state).map((def) => {
            const shut = placeLock(state, def.scene);
            return (
            <button key={def.id} type="button" className="series__idea lockable" disabled={Boolean(shut)} title={shut?.why} onClick={() => film(seriesOpening(state, def))}>
              <Pic at={def.scene} />
              <strong>{seriesTitle(state, def)}</strong>
              {shut && <LockOverlay why={shut.why} />}
            </button>
            );
          })}
        </div>
        </>
      )}
    </section>
  );
}
