// ─────────────────────────────────────────────────────────────
// NIGHT WIPE (v0.9): Sleep on the tally → a short dark pass over the
// screen with the moon turning into the sun, then the morning shows.
// Never blocks input (clicks go through) and goes away on a timer,
// so it can never stay up. FlowLayer shows it; Off never does.
// ─────────────────────────────────────────────────────────────

import { useEffect, useRef } from 'react';
import { Icon } from '../components/Icon';
import MOTION from '../assets/ui/motion.json';

/** How long the whole wipe lasts (dark in, moon → sun, dark out). */
export const NIGHT_WIPE_MS = MOTION.transitions_v09.flow_ms * 2 + 160;

export function NightWipe({ onDone }: { onDone: () => void }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const timer = window.setTimeout(() => done.current(), NIGHT_WIPE_MS);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <div className="night-wipe" aria-hidden="true">
      <span className="night-wipe__glyph night-wipe__moon"><Icon name="night" size={64} /></span>
      <span className="night-wipe__glyph night-wipe__sun"><Icon name="morning" size={64} /></span>
    </div>
  );
}
