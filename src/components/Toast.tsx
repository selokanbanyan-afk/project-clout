// TOAST: a short message near the top of the screen that fades
// after a few seconds (e.g. "In your wardrobe"). Never blocks the room.

import { useEffect } from 'react';
import { useGameState } from '../app/useGameState';
import { clearToast } from '../game/shopping';
import './Toast.css';

export function Toast() {
  const { toast } = useGameState();

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(clearToast, 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  return (
    <div className="toast" role="status" onClick={clearToast}>
      {toast}
    </div>
  );
}
