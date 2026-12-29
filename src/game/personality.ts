// ─────────────────────────────────────────────────────────────
// PERSONALITY (v0.9, ADR-090): the two questions the rest of the game
// asks. `lean`: how much likelier than others is this person to do that?
// (it multiplies a chance, never an amount). `voice`: how would they put
// it? The pool is data/personalities.ts, the words are data/voices.ts.
// ─────────────────────────────────────────────────────────────

import { LEANS, PERSONALITIES, PERSONALITY_OF, SAYS_GUE, type LeanId, type Personality, type PersonalityId } from '../data/personalities';
import { OWN_VOICE, SIGNATURE, VOICES, type VoiceKey } from '../data/voices';
import { LANGUAGE } from '../text/language';

export function personalityOf(id: string): (Personality & { id: PersonalityId }) | undefined {
  const p = PERSONALITY_OF[id];
  return p && { id: p, ...PERSONALITIES[p] };
}

/** 1 = like everybody else. */
export function lean(id: string, what: LeanId): number {
  return personalityOf(id)?.leans[what] ?? 1;
}

/** Their lines for this: their own and their personality's, or the shared ones. */
export function voice(id: string, key: VoiceKey, shared: string[]): string[] {
  const own = OWN_VOICE[id]?.[key];
  if (own) return own;
  const p = PERSONALITY_OF[id];
  return p ? [...(SIGNATURE[id]?.[key] ?? []), ...VOICES[p][key]] : shared;
}

const AKU: Record<string, string> = { gue: 'aku', lo: 'kamu', Gue: 'Aku', Lo: 'Kamu', GUE: 'AKU', LO: 'KAMU', nggak: 'enggak', Nggak: 'Enggak' };

/** A line several people share, as this person says it: "gue / lo" becomes "aku / kamu" for everyone who talks that way (SAYS_GUE lists the others). */
export function spoken(id: string, line: string): string {
  return LANGUAGE === 'id' && !SAYS_GUE.has(id) ? line.replace(/\b(gue|lo|nggak)\b/gi, (word) => AKU[word] ?? word) : line;
}

const GUE: Record<string, string> = { aku: 'gue', kamu: 'lo', Aku: 'Gue', Kamu: 'Lo', AKU: 'GUE', KAMU: 'LO' };

/** A caption written with "aku / kamu" (the player's own words), as this person would post it: "gue / lo" for the few who talk that way. */
export function captioned(id: string, line: string): string {
  return LANGUAGE === 'id' && SAYS_GUE.has(id) ? line.replace(/\b(aku|kamu)\b/gi, (word) => GUE[word] ?? word) : line;
}

/** What stands out about someone, the strongest first: two or three chips for a profile. */
export function standsOut(id: string): { id: LeanId; up: boolean; good: boolean }[] {
  const leans = personalityOf(id)?.leans;
  if (!leans) return [];
  return (Object.keys(leans) as LeanId[])
    .map((k) => ({ id: k, far: Math.abs(Math.log(leans[k])), up: leans[k] > 1, good: (leans[k] > 1) !== Boolean(LEANS[k].bad) }))
    .filter((x) => x.far > 0.25).sort((a, b) => b.far - a.far).slice(0, 3);
}
