# Writing guide

How Clout Tycoon sounds, in English and Indonesian. Read this before changing any text.

**Simple comes first (lead, Dec 30; ADR-109).** One plain sentence that says what happens. No joke stacked on top, no extra detail, no clever turn. "A collector drives all night to buy it from you." is finished; "On the way home, the statue wears a seat belt." is too much. If a rule below and this one disagree, this one wins.

**Tone (ADR-108):** English event cards tell odd situations straight, as **BitLife** does. Indonesian outside Flaunt is neat and warm, *aku / kamu*, like the Indonesian version of **Genshin Impact**, but with everyday words. We never copy their lines.

## How text works

- `tx('English', 'Indonesian')` from `src/text/language.ts`: both languages side by side, wherever text is written. Change one, check the other.
- `term('Morning')` from `src/text/terms.ts`: words the code also uses as ids. **Never translate the id**, only show it through `term()`.
- `{tokens}` (`{rival}`, `{name}`, `{player.handle}`…) must survive in both languages. English may use `{rival.she}` / `{rival.his}`; Indonesian doesn't need them: write *dia* or *-nya*.
- Mini-game package files are never edited; their text is swapped as they load (`src/data/minigameText.ts`).

## Voices

| Where | English | Indonesian |
|---|---|---|
| **Cutscenes, chapter cards** | Second person, present tense. Full sentences that say what happens and who everybody is (ADR-104). | *Kamu*, like a Genshin quest description: full sentences, epic but warm. |
| **Event cards** (narration) | One plain sentence: see "Event cards" below. | *Kamu*, neat and plain: *tidak, sudah, saja, untuk*. Everyday words, never bookish ones (*mengunggah, menyembul*). |
| **Brian** | Kind and practical, a normal best friend. Says the useful thing and stops. | **aku / kamu**, *enggak, sudah*, and lots of *ya, kan, kok, deh, loh*. The playful helper. Never gue/lo. |
| **Flaunt** (comments, captions, messages) | Real people typing: mostly one plain reaction or question of 1 to 8 words ("so pretty omg", "part 2 pls"). At most 1 in 10 is a joke. See "Flaunt" below. | Real Indonesian internet: *kak, bgt, dong, sih, wkwk*. "spill bajunya dong kak". Written fresh, never translated. **Some** say *gue / lo* (see "Who says gue"). |
| **Royale** | Always performing. | Mixes English in, Jaksel style. |
| **People at hangouts and outings** | Normal friends talking: "Thanks for asking, really." Personality shows lightly, never as a running gag. | Everyday speech: *nggak, udah, aja, banget, kok, sih* are right here. |
| **Mini-games** | Quick and useful: the rule in one breath, feedback in a few words. | *Kamu*, short. |
| **Guide, "?" and first-time explanations** | For someone who has never played: "Here's the equipment store: buy and upgrade equipment to make better posts." What it is, what you do, what you get. Short, no jokes. | "Ini toko peralatan: beli dan upgrade…" Same order, *kamu*. |
| **Buttons, menus, tooltips, toasts** | Plain. Say what happens. No jokes where the player needs an answer. | *Kamu*, short verbs: *Simpan, Beli, Tutup*. Goals start with a verb: *Kumpulkan 3…*. Effects: *Meningkatkan … sebesar 5%*. |

## Rules

1. **Clear first.** If the player must act on it, the instruction comes before the joke. Explain before being witty, and join chopped-up one-liners into one sentence. Not "A shrimp falls out. It has been two weeks." but "A stinky, two-week-old shrimp falls out of your pocket."
2. **One joke per line**, and only if it's specific. Watch for these worn shapes: "X. Probably.", "X. Allegedly.", "Not X. Y.", "Technically.", "You will know.", three-item lists that end on a twist.
3. **Comments must make sense under any post** unless they are picked for that post. Never mention a colour, garment or place the post may not have.
4. **Comments aren't all jokes.** Real sections have short ones, typos, questions, people talking to each other, and someone who missed the point.
5. **Funny, not cruel.** No jokes about bodies, race, religion or gender. No real people, brands or apps.
6. **American spelling** in English (*favorite, color, mom, cozy*). A character may have their own slang.
7. **No em dashes** in dialogue or posts. No semicolons on Flaunt.
8. Keep each line about as long as the one it replaces. Indonesian runs longer: cut words, not meaning.

9. **Say what happened**, not "people love it" or "it goes well". "You sell stickers of the fall and make a bit of money." is enough.
10. **Clear beats specific.** The outcome must say who gained or lost what. Leave nice details out.
11. **Outside Flaunt, Indonesian is neat:** *tidak, sudah, saja, untuk, seperti, sangat*, not *nggak, udah, aja, buat, kayak, banget*. Never stiff: no *Anda, merupakan, dikarenakan*. Read each line aloud: if it sounds like English with Indonesian words, write it again from the meaning.
12. **Choice buttons** in hangouts have at most four words (a test checks).

## Event cards

1. **Story:** what happens, in one sentence (two if there are really two things). At most about 20 words.
2. **Result:** what you got or lost, at most about 15 words. Don't repeat the button.
3. **Tell it straight and stop.** The situation may be funny; don't add a punchline, a quote or a detail to it.
4. *And, but, because* are good when they make the meaning clear. Don't chop a sentence into tiny ones.
5. **Not empty either:** say what happened, not "people love it".
6. **Buttons:** a plain verb, at most four English words: "Mop it up quietly", "Refuse help".
7. **The code reads the English `cast` line and the buttons** to draw the picture (`src/data/eventStaging.ts`): who walks in, and your pose. When you change one, look at the card in the game.

## Tutorial, pointers and descriptions

One instruction per bubble, the verb first: "Tap Action to make your first post." Use the exact name on the button. Descriptions say what a thing is or does, in one short phrase. No jokes in either.

## Flaunt

- Could a tired 17-year-old type it in four seconds? If not, cut it.
- Neighbouring comments differ: a reaction, a question, one emoji, someone tagging a friend.
- Haters are lazy ("mid", "b aja") and only talk about the content.
- Captions name the thing or say almost nothing: "new jacket".
- A DM says what it needs: "hey are you free saturday?"
- Signs of a copywriter: a set-up with a punchline, odd exact numbers, pets and grandmothers in every line, perfect grammar.

## Who says gue

Rio, Kiki, Bea, Jax, Zed (chaotic), Nova, Dae, Theo, Sol (cocky), Hugo, Ivy, Hana, Marcus (blunt) and Royale say *gue / lo*. Everybody else says *aku / kamu*, and so does the player. The same person talks the same way everywhere. The list is `SAYS_GUE` in `src/data/personalities.ts`. Under a post, commenters nobody knows are a mix. Never mix *gue* with *kamu* in one line.

Lines several people share (favours, talks at a hangout) are written once with *gue / lo* as whole words, never *-ku* or *-mu*; the game swaps them for everyone who isn't on the list. Brian never borrows the lines of his personality: his are `BRIAN` in `src/data/voices.ts`.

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
