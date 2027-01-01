// What every calendar card is made with (ADR-118). Text rules: docs/WRITING_GUIDE.md, "Event cards".
import type { TroubleType } from '../../config/gameConfig';
import type { EventChoice, GameEvent } from '../events';

export const ch = (label: string, outcome: string, o: Partial<EventChoice> = {}): EventChoice => ({ label, outcome, change: {}, ...o });
/** Heat of a type; heat with a minus cools all of it: `change: { heat: -5 }`. */
export const heat = (points: number, trouble: TroubleType) => ({ heat: points, trouble });

type Card = Omit<GameEvent, 'category'>;
/** A card on a date. */
export const dated = (e: Card): GameEvent => ({ category: 'scheduled', ...e });
/** A card that follows from a choice in the card before it. */
export const next = (e: Card & { because: string }): GameEvent => ({ category: 'stat', ...e });

/**
 * A season story: the card that opens it, then the cards its choices lead to (`followUp`). Every card's id starts with the
 * story's id. Somebody who returns gets the same `stage.who` on each card. Days between them come from STORY_GAPS, never from the card.
 */
export type SeasonStory = { id: string; minTier?: GameEvent['minTier']; maxTier?: GameEvent['maxTier']; cards: GameEvent[] };
