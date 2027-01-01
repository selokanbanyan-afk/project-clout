// A CHAPTER'S CLOSING CARD (ADR-120): its picture, one line about a choice the
// player made, and the last line. After the Chapter's last event card.

import { useMemo } from 'react';
import { useGameState } from '../../app/useGameState';
import { findChapter } from '../../data/story/chapters';
import { continueAfterCelebration } from '../../game/commands';
import { closingWords } from '../../game/mainStory';
import { castText } from '../../game/social';
import { closingMoment } from '../../story/moments';
import { StoryCard } from '../../story/StoryCard';

export function ChapterScreen({ id }: { id: number }) {
  const state = useGameState();
  const chapter = findChapter(id);
  const scene = useMemo(() => closingMoment(state, id), [id]); // eslint-disable-line react-hooks/exhaustive-deps -- one picture for as long as the card is open
  if (!chapter || !scene) return null;
  return (
    <StoryCard
      scene={scene}
      card={{ id: `chapter-${id}`, backdrop: 'dark', text: '', button: chapter.close.button }}
      step={castText(state, chapter.title)}
      text={closingWords(state, chapter)}
      onNext={continueAfterCelebration}
    />
  );
}
