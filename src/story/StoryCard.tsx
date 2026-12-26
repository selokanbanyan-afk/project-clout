// ─────────────────────────────────────────────────────────────
// STORY CARD (M13): one card of the cold open, the bridge card or a
// chapter card. Full screen: a backdrop, at most one drawn person, the
// text in a panel at the bottom third, Next on the right, Skip story at
// the top right.
//
// `scene` is a cutscene picture that plays behind the text (Chapter 1's
// card, ADR-084). It is required: with only a colour behind the text the
// card looked broken.
// ─────────────────────────────────────────────────────────────

import { useEffect, useMemo, useRef, useState } from 'react';
import { CharacterView } from '../character/CharacterView';
import { Button } from '../components/Button';
import { kitWardrobe } from '../data/character';
import { findClothing, wearKey } from '../data/clothing';
import { STORY_CAST, findPerson, personCharacter } from '../data/people';
import type { StoryCardDef } from '../data/story/coldOpen';
import { allSets } from './cinema/cards';
import { Stage } from './cinema/engine';
import type { ReadyMoment } from './moments';
import './story.css';
import { tx } from '../text/language';

/** Next is ready after this long, so a double-tap never skips a card unread (plan: 0.4 s). */
const NEXT_DELAY_MS = 400;

function useDrawn(id?: string) {
  return useMemo(() => {
    if (!id) return null;
    const story = STORY_CAST.find((p) => p.id === id);
    if (story) {
      const worn: Record<string, string> = {};
      for (const itemId of story.wear) { const item = findClothing(itemId); if (item) worn[wearKey(item)] = itemId; }
      return { look: story.look, wardrobe: kitWardrobe(worn) };
    }
    const person = findPerson(id);
    return person ? personCharacter(person) : null;
  }, [id]);
}

type Props = {
  card: StoryCardDef;
  /** Text with tokens already filled (the chapter card's memory line, say); defaults to the card's own. */
  text?: string;
  onNext: () => void;
  onSkip?: () => void;
  onBack?: () => void;
  /** Over the Studio (the bridge card) instead of a full screen. */
  overlay?: boolean;
  step?: string;
  /** The picture that plays behind the card. Required, so a card can never be a bare colour. Keep it the same object while the card is open. */
  scene: ReadyMoment;
};

/** The moving picture behind a card. It fades in once it is drawn; the text never waits for it. */
function Scene({ scene }: { scene: ReadyMoment }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const st = new Stage(canvas.current!), el = box.current!;
    const fit = () => st.fit(el.clientWidth, el.clientHeight);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    let alive = true;
    void st.load(...allSets([scene.tl])).then(() => { if (alive) { st.play(scene.tl); setDrawn(true); } });
    return () => { alive = false; ro.disconnect(); st.stop(); };
  }, [scene]);
  return (
    <div className={`story-card__scene ${drawn ? 'is-drawn' : ''}`} ref={box}>
      <canvas ref={canvas} role="img" aria-label={scene.about} />
    </div>
  );
}

export function StoryCard({ card, text, onNext, onSkip, onBack, overlay = false, step, scene }: Props) {
  const [ready, setReady] = useState(false);
  const drawn = useDrawn(card.person?.id);
  const backdrop = card.backdrop === 'post' ? 'post' : card.backdrop === 'dark' ? 'dark' : card.backdrop.night ? 'night' : 'day';
  const flash = typeof card.backdrop === 'object' && card.backdrop.flash;

  useEffect(() => {
    setReady(false);
    const t = window.setTimeout(() => setReady(true), NEXT_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [card.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && ready) { e.preventDefault(); e.stopImmediatePropagation(); onNext(); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [ready, onNext]);

  return (
    <div className={`story-card story-card--${backdrop} ${overlay ? 'story-card--overlay' : ''} ${flash ? 'story-card--flash' : ''}`} role="dialog" aria-label={tx('Story', 'Cerita')}>
      <Scene scene={scene} />
      <div className="story-card__stage" aria-hidden="true">
        {card.post && (
          <div className="story-card__post">
            <span className="story-card__handle">{card.post.handle}</span>
            <span className="story-card__shot" />
            <span className="story-card__caption">{card.post.caption}</span>
            <span className="story-card__views">▶ {card.post.views} {tx('views', 'tayangan')}</span>
          </div>
        )}
        {drawn && (
          <CharacterView look={drawn.look} wardrobe={drawn.wardrobe} className="story-card__person"
            activity={{ kind: 'pose', pose: card.person?.pose ?? 'stand', expression: card.person?.expression ?? 'calm' }} label={card.person?.id ?? ''} />
        )}
      </div>
      {onSkip && <button type="button" className="story-card__skip" onClick={onSkip}>{tx('Skip story', 'Lewati cerita')}</button>}
      <div className="story-card__panel" aria-live="polite">
        {step && <span className="story-card__step">{step}</span>}
        <p className="story-card__text">{text ?? card.text}</p>
        <div className="story-card__actions">
          {onBack && <Button variant="tertiary" onClick={onBack}>{tx('Back to title', 'Ke layar judul')}</Button>}
          <span className="grow" />
          <Button onClick={() => ready && onNext()}>{card.button ?? tx('Next', 'Lanjut')}</Button>
        </div>
      </div>
    </div>
  );
}
