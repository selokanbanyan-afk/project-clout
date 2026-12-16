// BACKGROUND MOTION (M9, S6): Full · Reduced · Off. Shown in Settings; Appearance
// has the same control. Both change the one setting (app/uiSettings).

import { MOTION_OPTIONS, setMotion, useUiSettings } from '../../app/uiSettings';

export function MotionControl() {
  const { motion, motionChoice } = useUiSettings();
  const note = MOTION_OPTIONS.find((m) => m.id === motion)?.note;
  return (
    <div className="setrow">
      <span className="mu">{note}.{motionChoice ? '' : ' Starts from your device’s motion setting.'}</span>
      <span className="seg" role="radiogroup" aria-label="Background motion">
        {MOTION_OPTIONS.map((m) => (
          <button key={m.id} type="button" role="radio" aria-checked={motion === m.id} className={`segb ${motion === m.id ? 'on' : ''}`} onClick={() => setMotion(m.id)}>{m.name}</button>
        ))}
      </span>
    </div>
  );
}
