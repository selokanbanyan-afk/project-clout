// Random handles for the creator's die (M13 C1): adjective + noun + 2 digits, lower case, e.g. "soggy.waiter42".
// SAFE TO EDIT: PLACEHOLDER word lists. Keep words short (a handle is at most 20 characters).

export const HANDLE_ADJECTIVES = ['soggy', 'lucky', 'sleepy', 'shiny', 'salty', 'spicy', 'cosy', 'loud', 'tiny', 'brave', 'fizzy', 'sunny', 'witty', 'zesty', 'chill'];
export const HANDLE_NOUNS = ['waiter', 'muffin', 'comet', 'pigeon', 'noodle', 'pixel', 'otter', 'bagel', 'sprout', 'yacht', 'echo', 'mango', 'gremlin', 'teacup', 'wave'];

/** One random handle (without the @). Interface-only: never uses the game's random stream. */
export function randomHandle(rng: () => number = Math.random): string {
  const pick = (list: string[]) => list[Math.floor(rng() * list.length)];
  return `${pick(HANDLE_ADJECTIVES)}.${pick(HANDLE_NOUNS)}${10 + Math.floor(rng() * 90)}`;
}
