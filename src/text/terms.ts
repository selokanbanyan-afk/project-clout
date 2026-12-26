// ─────────────────────────────────────────────────────────────
// TERMS: words the code uses as ids and the screen shows as labels
// ('Morning', 'Rising', 'Outrage'…). Never translate the id itself:
// saves and rules compare it. Show it with term('Morning').
//
// SAFE TO EDIT: the Indonesian side. A word that isn't listed is shown
// as it is, which is right for words Indonesians use in English too.
// ─────────────────────────────────────────────────────────────

import { LANGUAGE } from './language';

const ID: Record<string, string> = {
  // Slots and seasons
  Morning: 'Pagi', Afternoon: 'Siang', Evening: 'Sore', Night: 'Malam',
  Spring: 'Musim Semi', Summer: 'Musim Panas', Autumn: 'Musim Gugur', Winter: 'Musim Dingin',
  // Heat bands and trouble types
  Calm: 'Adem', Buzzing: 'Ramai', Hot: 'Panas', Danger: 'Bahaya',
  Outrage: 'Hujatan', Legal: 'Hukum', Obsession: 'Obsesi', Burnout: 'Burnout',
  // Reputation
  Beloved: 'Disayang', Relatable: 'Relate', Controversial: 'Kontroversial', Infamous: 'Tercela', Notorious: 'Dibenci',
  // Follower tiers
  Nobody: 'Bukan Siapa-siapa', Micro: 'Mikro', Rising: 'Naik Daun', Influencer: 'Influencer', Celebrity: 'Selebriti', Icon: 'Ikon',
  // Bonds
  Enemy: 'Musuh', Disliked: 'Nggak Suka', Stranger: 'Orang Asing', Acquainted: 'Kenal', Friend: 'Teman', 'Close friend': 'Teman Dekat',
  // Grades and rarities
  Basic: 'Basic', Trendy: 'Trendy', Designer: 'Desainer',
  Common: 'Umum', Uncommon: 'Lumayan', Rare: 'Langka', Epic: 'Epik', Legendary: 'Legendaris',
};

/** What to show for a word the code uses as an id. */
export function term(word: string): string {
  return LANGUAGE === 'id' ? ID[word] ?? word : word;
}
