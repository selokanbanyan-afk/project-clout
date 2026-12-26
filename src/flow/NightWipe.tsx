// ─────────────────────────────────────────────────────────────
// NIGHT WIPE (v0.9): Sleep on the tally → the screen goes dark, the moon
// turns into the sun over the new day's number, then the morning shows.
// About a second and a half (--motion-night), so a day ends with a breath.
// A click, a tap or any key skips it (not in the first moment, so a double
// click on Sleep doesn't), and it goes away on a timer, so it can never
// stay up. FlowLayer shows it; motion Off never does.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from 'react';
import { Icon } from '../components/Icon';
import MOTION from '../assets/ui/motion.json';
import { tx } from '../text/language';

/** How long the whole night lasts (dark in, moon → sun, dark out). The token --motion-night. */
export const NIGHT_WIPE_MS = MOTION.transitions_v09.night_ms;
/** Clicks and keys this soon belong to the Sleep button: they don't skip. */
const SKIP_AFTER_MS = 450;

export function NightWipe({ day, onDone }: { day: number; onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  const since = useRef(0);
  const skip = () => { if (performance.now() - since.current > SKIP_AFTER_MS) done.current(); };
  useEffect(() => {
    since.current = performance.now();
    const timer = window.setTimeout(() => done.current(), NIGHT_WIPE_MS);
    // Keys never reach what is behind the dark.
    const onKey = (e: KeyboardEvent) => { e.preventDefault(); e.stopPropagation(); if (!e.repeat) skip(); };
    window.addEventListener('keydown', onKey, true);
    return () => { window.clearTimeout(timer); window.removeEventListener('keydown', onKey, true); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="night-wipe" aria-hidden="true" onClick={skip}>
      <span className="night-wipe__glyph night-wipe__moon"><Icon name="night" size={64} /></span>
      <span className="night-wipe__glyph night-wipe__sun"><Icon name="morning" size={64} /></span>
      <span className="night-wipe__day">{tx('Day', 'Hari')} {day}</span>
    </div>
  );
}
