// ─────────────────────────────────────────────────────────────
// CINEMA PICTURE (lead, Dec 18): one moment of the cold open as a
// still, for the story's posts on Flaunt (Sasha's clip, Royale's
// "Content!"). The cutscene is deterministic (fixed steps), so the same
// moment always draws the same picture: nothing is stored in the save.
// Drawn once per page and kept as an image.
// ─────────────────────────────────────────────────────────────

import { useEffect, useState } from 'react';
import { Stage } from './engine';
import { allSets, makeCards } from './cards';
import { CONTENT_AT } from './card4';

/** Which card and moment each still is (card 4 is index 3). */
export const CINEMA_STILLS = {
  /** Sasha's clip: the stumble, champagne in the air. */
  yeet: { card: 3, at: 2150 },
  /** Royale's post: the close-up, "Content!". */
  content: { card: 3, at: CONTENT_AT + 700 },
  /** Royale on their own live (Chapter 2). */
  live: { card: 2, at: 1400 },
} as const;
export type CinemaStill = keyof typeof CINEMA_STILLS;

const cache = new Map<CinemaStill, Promise<string>>();

function draw(which: CinemaStill): Promise<string> {
  const hit = cache.get(which);
  if (hit) return hit;
  const job = (async () => {
    const { cards } = makeCards();
    const { card, at } = CINEMA_STILLS[which];
    const canvas = document.createElement('canvas');
    const stage = new Stage(canvas);
    stage.fit(360, 270, 1); // one pixel each, 360 × 270
    await stage.load(...allSets(cards));
    stage.play(cards[card], at);
    stage.stop();
    return stage.grab();
  })();
  cache.set(which, job);
  return job;
}

export function CinemaPic({ which, className = '' }: { which: CinemaStill; className?: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let alive = true;
    draw(which).then((u) => alive && setUrl(u)).catch(() => {});
    return () => { alive = false; };
  }, [which]);
  return <span className={`shot shot--scene ${className}`}>{url && <img src={url} alt="" />}</span>;
}
