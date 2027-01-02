// ─────────────────────────────────────────────────────────────
// SETTINGS (M9 scope, decided Dec 15): exactly these rows, in order:
//   Save and load · New game · Language · Appearance · Background motion · Sound (v0.9)
// then, below a divider, PROTOTYPE TOOLS: shortcuts
// to moments that are slow to reach by playing (events, tier-ups,
// Summer 1 for pets, debt, Heat bands). Not game features: players
// never see them (app/devTools.ts says when they show).
// ─────────────────────────────────────────────────────────────

import type { PanelProps } from '../../app/panelTypes';
import { Chip } from '../../components/Bits';
import { Button } from '../../components/Button';
import { REPUTATION_BANDS } from '../../config/gameConfig';
import { EVENTS } from '../../data/events';
import { CHARACTER_STORIES_LIST } from '../../data/characters';
import { CHAPTERS } from '../../data/story/chapters';
import { castText } from '../../game/social';
import { addMoney, jumpToDay, setHeat, setReputation, sparkWithJune, befriendAll, freshSeries, teaseRival, giveNextPet, befriendPet, playStory, playChapter, playSide, triggerEvent, triggerNextTier } from '../../game/tools';
import { openAllParts } from '../../game/commands';
import { DEV_TOOLS } from '../../app/devTools';
import { useGameState } from '../../app/useGameState';
import { SavesSection } from './SavesSection';
import { LanguageControl } from './LanguageControl';
import { MotionControl } from './MotionControl';
import { AudioControl } from './AudioControl';
import { THEMES, useUiSettings } from '../../app/uiSettings';
import { tx } from '../../text/language';

export function SettingsPanel({ onOpen }: PanelProps) {
  const state = useGameState();
  const close = () => onOpen(null);
  const ui = useUiSettings();

  return (
    <>
      <SavesSection close={close} onOpen={onOpen} />

      <section className="settings-row" aria-label="Language / Bahasa">
        <h3 className="settings-row__title">Language / Bahasa</h3>
        <LanguageControl />
      </section>

      <section className="settings-row" aria-label={tx('Appearance', 'Tampilan')}>
        <h3 className="settings-row__title">{tx('Appearance', 'Tampilan')}</h3>
        <p className="settings-row__note">{tx('Theme', 'Tema')}: {THEMES.find((t) => t.id === ui.theme)?.name}</p>
        <div><Button variant="secondary" onClick={() => onOpen({ id: 'appearance' })}>{tx('Open Appearance', 'Buka Tampilan')}</Button></div>
      </section>

      <section className="settings-row" aria-label={tx('Background motion', 'Gerakan latar')}>
        <h3 className="settings-row__title">{tx('Background motion', 'Gerakan latar')}</h3>
        <MotionControl />
      </section>

      <section className="settings-row" aria-label={tx('Sound', 'Suara')}>
        <h3 className="settings-row__title">{tx('Sound', 'Suara')}</h3>
        <AudioControl />
      </section>

      <section className="settings-row" aria-label={tx('Guide', 'Panduan')}>
        <h3 className="settings-row__title">{tx('Guide', 'Panduan')}</h3>
        <p className="settings-row__note">{tx('What everything is, how to use it, and what opens next.', 'Semua bagian game, cara memakainya, dan apa yang terbuka berikutnya.')}</p>
        <div><Button variant="secondary" onClick={() => onOpen({ id: 'guide' })}>{tx('Open the Guide', 'Buka Panduan')}</Button></div>
      </section>

      {DEV_TOOLS && <>
      <div className="settings-divider" role="separator">Prototype tools · not part of the game</div>
      <div className="stack" style={{ gap: 'var(--space-3)' }}>
        <p className="small muted">
          Development shortcuts for testing <Chip tone="warn">Prototype only</Chip>
        </p>

        <div className="stack" style={{ gap: 'var(--space-1)' }}>
          <span className="small muted">Show an event card now</span>
          <select className="text-input" defaultValue="" onChange={(e) => { if (e.target.value) { triggerEvent(e.target.value); close(); } }}>
            <option value="" disabled>Pick an event…</option>
            {EVENTS.map((ev) => <option key={ev.id} value={ev.id}>{ev.title} ({ev.category})</option>)}
          </select>
        </div>

        <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          {CHAPTERS.map((c) => <Button key={c.id} variant="secondary" onClick={() => { playChapter(c.id); close(); }}>{castText(state, c.title)}: next part ({state.story.chapters?.[c.id]?.part ?? 0}/{c.parts.length})</Button>)}
          {CHAPTERS.map((c) => <Button key={`side-${c.id}`} variant="secondary" onClick={() => { playSide(c.id); close(); }}>Chapter {c.id}: next side quest card</Button>)}
        </div>

        <div className="stack" style={{ gap: 'var(--space-1)' }}>
          <span className="small muted">Character Stories: play the next part now (pick it again for the one after)</span>
          <select className="text-input" value="" onChange={(e) => { if (e.target.value) { playStory(e.target.value); close(); } }}>
            <option value="" disabled>Pick a story…</option>
            {CHARACTER_STORIES_LIST.map((s) => <option key={s.id} value={s.id}>{s.title} ({s.id}, {state.social.stories?.[s.id]?.part ?? 0}/{s.parts.length})</option>)}
          </select>
        </div>

        <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={() => { triggerNextTier(); close(); }}>Reach the next tier</Button>
          <Button variant="secondary" onClick={() => { jumpToDay(29); close(); }}>Jump to Summer 1</Button>
          <Button variant="secondary" onClick={() => { giveNextPet(); close(); }}>Pets: get the next pet</Button>
          <Button variant="secondary" onClick={befriendPet}>Pets: next friendship level</Button>
          <Button variant="secondary" onClick={() => jumpToDay(state.player.day + 7 - ((state.player.day - 1) % 7) - 1)}>Jump to payday</Button>
          <Button variant="secondary" onClick={() => addMoney(1000)}>+ $1,000</Button>
          <Button variant="secondary" onClick={openAllParts}>Open every part of the game</Button>
          <Button variant="secondary" onClick={befriendAll}>Favours: befriend everyone</Button>
          <Button variant="secondary" onClick={teaseRival}>Rival: tease a plan</Button>
          <Button variant="secondary" onClick={freshSeries}>Series: start fresh</Button>
          <Button variant="secondary" onClick={sparkWithJune}>Romance: spark with June</Button>
          <Button variant="secondary" onClick={() => addMoney(-(state.player.money + 50))}>Go into debt</Button>
        </div>

        <div className="stack" style={{ gap: 'var(--space-1)' }}>
          <span className="small muted">Heat</span>
          <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {[['Calm', 10], ['Buzzing', 35], ['Hot', 60], ['Danger', 85]].map(([label, value]) => (
              <Button key={label} variant="secondary" onClick={() => setHeat(value as number)}>{label}</Button>
            ))}
          </div>
        </div>

        <div className="stack" style={{ gap: 'var(--space-1)' }}>
          <span className="small muted">Reputation band (now {state.player.reputationBand})</span>
          <div className="row" style={{ gap: 'var(--space-2)', flexWrap: 'wrap' }}>
            {REPUTATION_BANDS.map((b) => (
              <Button key={b} variant="secondary" onClick={() => setReputation(b)}>{b}</Button>
            ))}
          </div>
        </div>

      </div>
      </>}
    </>
  );
}
