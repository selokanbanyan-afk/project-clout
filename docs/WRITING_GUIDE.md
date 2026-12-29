# Writing guide

How Clout Tycoon sounds, in English and Indonesian. Read this before changing any text.

## How text works

- `tx('English', 'Indonesian')` from `src/text/language.ts`: both languages side by side, wherever text is written. Change one, check the other.
- `term('Morning')` from `src/text/terms.ts`: words the code also uses as ids. **Never translate the id**, only show it through `term()`.
- `{tokens}` (`{rival}`, `{name}`, `{player.handle}`…) must survive in both languages. English may use `{rival.she}` / `{rival.his}`; Indonesian doesn't need them: write *dia* or *-nya*.
- Mini-game package files are never edited; their text is swapped as they load (`src/data/minigameText.ts`).

## Voices

| Where | English | Indonesian |
|---|---|---|
| **Cutscenes, chapter cards** | Second person, present tense. Full sentences that say what happens and who everybody is (ADR-104). | *Kamu*, standard but warm. No slang in the narration. |
| **Event cards** (narration) | Plain, second person. Say what happens in one or two full sentences; the joke is in what happens. | *Kamu*, everyday spoken Indonesian. |
| **Brian** | Kind, practical, a bit silly. Says the useful thing first, then maybe one joke. | **aku / kamu**, *nggak, udah, sama*. Never gue/lo. |
| **Flaunt** (comments, captions, messages) | Real people typing: lowercase, uneven, specific, about *this* post. | **gue / lo**, real Indonesian internet: *wkwk, spill, gemes, kak, bestie, ngakak*. Localize the joke, don't translate it. Gentle people say *aku / kamu* everywhere (see "Who says aku"). |
| **Royale** | Always performing. | Mixes English in, Jaksel style. |
| **Characters in dialogue** | Each their own way of talking. A cashier isn't a fan. | Match age and role: *Mbak, Mas, Kak, Bu, Pak*. |
| **Mini-games** | Quick and useful: the rule in one breath, feedback in a few words. | *Kamu*, short. |
| **Guide, "?" and first-time explanations** | For someone who has never played: "Here's the equipment store: buy and upgrade equipment to make better posts." What it is, what you do, what you get. Short, no jokes. | "Ini toko peralatan: beli dan upgrade…" Same order, *kamu*. |
| **Buttons, menus, tooltips, toasts** | Plain. Say what happens. No jokes where the player needs an answer. | *Kamu*, short verbs: *Simpan, Beli, Tutup*. |

## Rules

1. **Clear first.** If the player must act on it, the instruction comes before the joke. Explain before being witty, and join chopped-up one-liners into one sentence. Not "A shrimp falls out. It has been two weeks." but "A stinky, two-week-old shrimp falls out of your pocket."
2. **One joke per line**, and only if it's specific. Watch for these worn shapes: "X. Probably.", "X. Allegedly.", "Not X. Y.", "Technically.", "You will know.", three-item lists that end on a twist.
3. **Comments must make sense under any post** unless they are picked for that post. Never mention a colour, garment or place the post may not have.
4. **Comments aren't all jokes.** Real sections have short ones, typos, questions, people talking to each other, and someone who missed the point.
5. **Funny, not cruel.** No jokes about bodies, race, religion or gender. No real people, brands or apps.
6. **American spelling** in English (*favorite, color, mom, cozy*). A character may have their own slang.
7. **No em dashes** in dialogue or posts. No semicolons on Flaunt.
8. Keep each line about as long as the one it replaces. Indonesian runs longer: cut words, not meaning.

9. **End an outcome on something you can see**, not on "people love it" or "it goes well". Not "You sell stickers of the fall and make a bit of money." but "You make a bit of money from the stickers, and someone puts one on an ATM."
10. **Clear still beats specific.** The outcome must say who gained or lost what. If a nice detail hides that, keep the plain line.
11. **In Indonesian narration write *nggak*,** not *tidak*. Cutscenes and chapter cards stay standard. Read each line aloud: if it sounds like English with Indonesian words, write it again from the meaning.
12. **Choice buttons** in hangouts have at most four words (a test checks).

## Who says aku

Brian, Beth, June, Priya, Noor, Wren, Otto, Ash, Sam and Raven say *aku / kamu*. Everybody else says *gue / lo*. The list is `SAYS_AKU` in `src/data/personalities.ts`.

Lines several people share (favours, talks at a hangout) are written once with *gue / lo*; the game changes the words for the people on the list. Brian never borrows the lines of his personality: his are `BRIAN` in `src/data/voices.ts`.

## Glossary

Kept in English in both languages: Studio, Action, Flaunt, Map, Team, Heat, Followers, Fans, Haters, Bot, Burnout, Feed, Inbox, Post, Livestream, Collab, Brand deal, Mini-game, Slot, Tier (and the tier names), Heat, reach and rarity words (Calm, Popular, Viral, Legendary…), Trend, Manual, Auto-post, the Van.

| English | Indonesian | English | Indonesian |
|---|---|---|---|
| Automatic | Otomatis | Create | Buat |
| Content | Konten | Jobs | Kerja |
| Hangouts | Nongkrong | Specials | Spesial |
| Goals | Target | Cash / Money | Uang |
| Settings | Pengaturan | Profile | Profil |
| Discover | Jelajahi | Offers | Tawaran |
| Reduced rewards | Hasil berkurang | Moderate | Moderasi |
| Next / Continue | Lanjut | Close / Cancel | Tutup / Batal |
| Buy / Sell | Beli / Jual | Wear / Equip | Pakai |
| Home | Rumah | Equipment | Peralatan |
| Wholesome / Neutral / Spicy | Wholesome / Netral / Spicy | Reputation | Reputasi |
| Bond | Kedekatan | Upkeep / living costs | Biaya rawat / biaya hidup |
| Offline, rest, sleep | Istirahat, tidur | Tokens | Token |
