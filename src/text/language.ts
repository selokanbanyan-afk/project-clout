// ─────────────────────────────────────────────────────────────
// LANGUAGE (ADR-102): English or Bahasa Indonesia.
//
//   tx('Save', 'Simpan')   the text in the player's language. Both
//                          languages sit side by side, so whoever edits
//                          one sees the other.
//   term('Morning')        a word the CODE also uses as an id (slots,
//                          bands, tiers…): the id stays English, only
//                          what is shown changes (src/text/terms.ts).
//
// The language is read once, when the game opens. Changing it reloads
// the page, so every list and label is built in the new language and
// nothing has to update while it is on screen. It has its own browser
// key, outside the save: a save opens in the player's language.
// Posts and messages already in a save are put in the player's language
// when it opens (game/savedLanguage.ts, ADR-110).
//
// No interface code here: game/, data/ and config/ may import this.
// ─────────────────────────────────────────────────────────────

export const LANGUAGES = [
  { id: 'en', name: 'English' },
  { id: 'id', name: 'Bahasa Indonesia' },
] as const;
export type LanguageId = (typeof LANGUAGES)[number]['id'];

export const LANGUAGE_KEY = 'clout-tycoon/language';

function readLanguage(): LanguageId {
  try {
    return globalThis.localStorage?.getItem(LANGUAGE_KEY) === 'id' ? 'id' : 'en';
  } catch {
    return 'en';
  }
}

/** The language the game is showing (fixed until the page reloads). */
export const LANGUAGE: LanguageId = readLanguage();

/** The text in the player's language: English first, then Indonesian. */
export function tx(en: string, id: string): string {
  const [shown, other] = LANGUAGE === 'id' ? [id, en] : [en, id];
  otherSide.set(shown, other);
  if (!shownSide.has(other)) shownSide.set(other, shown);
  return shown;
}

/** Each text from tx() so far, both ways: shown → the other language, and the other language → shown. */
const otherSide = new Map<string, string>();
const shownSide = new Map<string, string>();

/** The English side of a text from tx(), for the few rules that read words (who is in an event's scene: data/eventStaging.ts). */
export const englishOf = (text: string): string => (LANGUAGE === 'id' ? otherSide.get(text) : undefined) ?? text;

/** A text from tx() in both languages, for a sentence built around it. */
export function bothSides(text: string): { en: string; id: string } {
  const other = otherSide.get(text) ?? text;
  return LANGUAGE === 'id' ? { en: other, id: text } : { en: text, id: other };
}

/** For texts stored in a save (game/savedLanguage.ts): is this one of the shown texts, and every pair written in the other language. */
export const isShown = (text: string): boolean => otherSide.has(text);
export const shownTexts = (): Iterable<string> => otherSide.keys();
export const otherTexts = (): ReadonlyMap<string, string> => shownSide;

/** Fills the {words} of a text: fill('{name} wins', { name: '@maya' }). */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));
}

/** The same for anything that isn't one string (a list of lines, a table). */
export function pickLanguage<T>(en: T, id: T): T {
  return LANGUAGE === 'id' ? id : en;
}

/** Remember the player's language and reopen the game in it (the save is already stored after every change). */
export function changeLanguage(next: LanguageId): void {
  if (next === LANGUAGE) return;
  try { globalThis.localStorage?.setItem(LANGUAGE_KEY, next); } catch { return; /* private mode: a reload would forget it */ }
  globalThis.location?.reload();
}
