// AUDIO (v0.9, ADR-068): Sound on/off, then the Music and Effects volumes.
// Changes one store (audio/audioSettings), outside the save.

import { playCue } from '../../audio/engine';
import { setAudioSettings, useAudioSettings, type AudioSettings } from '../../audio/audioSettings';
import './AudioControl.css';
import { tx } from '../../text/language';

function Volume({ label, which, muted, onRelease }: { label: string; which: 'music' | 'sfx'; muted: boolean; onRelease?: () => void }) {
  const value = Math.round(useAudioSettings()[which] * 100);
  return (
    <label className={`audio-control__slider ${muted ? 'is-off' : ''}`}>
      <span>{label}</span>
      <input
        type="range" min={0} max={100} step={5}
        value={value}
        disabled={muted}
        aria-label={tx(`${label} volume`, `Volume ${label}`)}
        aria-valuetext={`${value}%`}
        data-sfx="none"
        onChange={(e) => setAudioSettings({ [which]: Number(e.target.value) / 100 } as Partial<AudioSettings>)}
        // Let go of the slider: hear the new level (the music is already playing).
        onPointerUp={onRelease}
        onKeyUp={(e) => { if (/^(Arrow|Home|End|Page)/.test(e.key)) onRelease?.(); }}
      />
      <span className="audio-control__value" aria-hidden="true">{value}%</span>
    </label>
  );
}

export function AudioControl() {
  const { muted } = useAudioSettings();
  return (
    <div className="audio-control">
      <div className="setrow">
        <span className="mu">{muted ? tx('The game is silent.', 'Game tanpa suara.') : tx('Music, and sounds for taps, results and purchases.', 'Musik, dan suara untuk ketukan, hasil, dan belanja.')}</span>
        <span className="seg" role="radiogroup" aria-label={tx('Sound', 'Suara')}>
          {([[tx('On', 'Nyala'), false], [tx('Off', 'Mati'), true]] as const).map(([name, value]) => (
            <button key={name} type="button" role="radio" aria-checked={muted === value} className={`segb ${muted === value ? 'on' : ''}`} onClick={() => setAudioSettings({ muted: value })}>{name}</button>
          ))}
        </span>
      </div>
      <Volume label={tx('Music', 'Musik')} which="music" muted={muted} />
      <Volume label={tx('Effects', 'Efek')} which="sfx" muted={muted} onRelease={() => playCue('coin')} />
    </div>
  );
}
