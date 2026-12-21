// AUDIO (v0.10, ADR-068): Sound on/off and the Effects volume.
// Step 2 adds the Music slider (the setting is already stored).
// Changes one store (audio/audioSettings), outside the save.

import { playCue } from '../../audio/engine';
import { setAudioSettings, useAudioSettings } from '../../audio/audioSettings';
import './AudioControl.css';

export function AudioControl() {
  const { sfx, muted } = useAudioSettings();
  return (
    <div className="audio-control">
      <div className="setrow">
        <span className="mu">{muted ? 'The game is silent' : 'Sound effects for taps, results, purchases and the day'}.</span>
        <span className="seg" role="radiogroup" aria-label="Sound">
          {([['On', false], ['Off', true]] as const).map(([name, value]) => (
            <button key={name} type="button" role="radio" aria-checked={muted === value} className={`segb ${muted === value ? 'on' : ''}`} onClick={() => setAudioSettings({ muted: value })}>{name}</button>
          ))}
        </span>
      </div>
      <label className={`audio-control__slider ${muted ? 'is-off' : ''}`}>
        <span>Effects</span>
        <input
          type="range" min={0} max={100} step={5}
          value={Math.round(sfx * 100)}
          disabled={muted}
          aria-label="Effects volume"
          aria-valuetext={`${Math.round(sfx * 100)}%`}
          data-sfx="none"
          onChange={(e) => setAudioSettings({ sfx: Number(e.target.value) / 100 })}
          // Let go of the slider: hear the new level.
          onPointerUp={() => playCue('coin')}
          onKeyUp={(e) => { if (/^(Arrow|Home|End|Page)/.test(e.key)) playCue('tap'); }}
        />
        <span className="audio-control__value">{Math.round(sfx * 100)}%</span>
      </label>
    </div>
  );
}
