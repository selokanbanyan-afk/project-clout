// TOAST: a short message near the top of the screen that fades
// after a few seconds (e.g. "In your wardrobe"). Never blocks the room.
// v0.9: it rises in and fades out (--motion-sheet-close) instead of
// popping; a new message starts again from the top.

import { useEffect, useRef, useState } from 'react';
import { useGameState } from '../app/useGameState';
import MOTION from '../assets/ui/motion.json';
import { clearToast } from '../game/shopping';
import './Toast.css';

export function Toast() {
  const { toast } = useGameState();
  // What is on screen: the message, a key per message (so a new one plays its entrance again), and whether it is leaving.
  const [shown, setShown] = useState<{ text: string; key: number; leaving: boolean } | null>(null);
  const count = useRef(0);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(clearToast, 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (toast) { setShown({ text: toast, key: ++count.current, leaving: false }); return; }
    const off = document.documentElement.getAttribute('data-motion') === 'off';
    if (off) { setShown(null); return; }
    setShown((s) => (s ? { ...s, leaving: true } : s));
    const timer = window.setTimeout(() => setShown((s) => (s?.leaving ? null : s)), MOTION.transitions_v09.sheet_close_ms);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!shown) return null;
  return (
    <div key={shown.key} className={`toast ${shown.leaving ? 'is-leaving' : ''}`} role="status" onClick={clearToast}>
      {shown.text}
    </div>
  );
}
