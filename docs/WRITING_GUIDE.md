# Writing guide (v0.9, from the lead's 10-day test)

Every line the player reads follows this page. It replaces the old "witty" style.

## What was wrong
The old lines tried to be funny first and clear second. Testers could not tell what happened, who was speaking, or why it mattered. Real examples and the note they got:

- "Most people picked a side. Mostly yours" – says nothing, hints at a "sides" system the game doesn't have.
- "He laughed. Then denied it" / "He smiled at a dog" – who? why does the player care?
- "Teaching Hugo to smile" – a name the player has never met.
- "No need to reply" – the player can see there is no reply button.

## The five rules
1. **Clear first.** A stranger reading only this line knows what happened. Who did what, to whom, about what. Read it once and it makes sense.
2. **It is about the player.** Their post, their money, their name, their friend. If a line would be the same without the player, cut it or bring them in. Each event answers: what do they want from me, and what could I win or lose?
3. **People talk like people.** Say it out loud. If nobody would text it or say it to a friend, rewrite it. Natural, a little informal, contractions. One thought per sentence.
4. **Never promise what the game doesn't do.** The words match the effect on the same entry. Fans up = say people followed or liked it. Money down = say what it cost. Don't mention sides, rankings, streaks, deadlines, items, mascots or later consequences unless the data on that entry really does it (`change`, `size`, `flag`, `followUp`, `gives`, `bond`…).
5. **Introduce people.** First mention in a card says who they are: "June, the plant creator you follow", "Hugo, a food critic with 80K followers". Never a bare name the player may not know.

## Humour
Allowed when it comes from a situation people recognise: a bad manager, a brand email, a friend who overshares, an awkward comment. Not allowed: random objects with feelings, non-sequiturs, absurd facts ("I once ate a candle"), a twist at the end of every line, two jokes in one line. Most lines have no joke at all. That is fine.

## Shape
- **Event title:** what is happening, 2 to 5 words. "A brand wants a refund", not "The Bottle of Doom".
- **Event story:** 1 to 3 short sentences. Situation → who wants what → the question for the player.
- **Choice label:** a plain verb phrase that says what the player DOES, 2 to 5 words. "Pay for the repair", "Post the video", "Say no".
- **Outcome:** 1 or 2 sentences. What happened because of the choice, matching the effect. A comment from a follower can be quoted if it is a comment someone would really write.
- **Message (inbox, DMs):** one or two natural texts. Lower case and light slang are fine for casual people, full sentences for formal ones. The personality shows in what they care about, not in odd facts.
- **Comments on posts:** short, like real comments. They react to what is in the post.
- **Captions:** like a real creator's caption for that place or video.
- Don't explain the interface in dialogue. Don't state what the player can already see.
- No em dashes. No "Not X. Just Y." No strings of three fragments. British spelling, as in the rest of the game.

## Before and after
| Before | After |
|---|---|
| Fans: "{n} people picked a side. Mostly yours" | "{n} people argued in your comments. Most of them defended you" |
| "I waited at {spot}!! i made friends with a chair!!" | "hey, i waited at {spot} for half an hour. everything ok?" |
| Story: "A designer jacket, mislabelled, $4. The cashier shrugs: 'it was in the costume bin'. You can hear your rent getting paid." | "You find a designer jacket in a thrift shop, priced at $4 by mistake. You could post about it or resell it." |
| Outcome: "Someone digs up your post: 'no bc they were EARLY'." | "People found your old post and noticed you did this trend first. New followers came to see what you do next." |
| Choice: "Eat like champions" | "Eat the pastries with him" |
| Hype friend: "EMERGENCY: i want to go to {spot} tomorrow and you're coming" | "are you free tomorrow? i really want to go to {spot} with you" |

## Personalities (how they differ without being weird)
- **Hype:** warm, excited, quick to say yes. **Proud:** polished, cares about image and quality. **Chaotic:** impulsive, last-minute plans, honest. **Shy or gentle ones:** careful, check that you are ok. Others: see `data/personalities.ts`; show what they value.
- **Brian / Beth (Best Friend):** the supportive friend who lets you stay at theirs. Teases kindly, always practical.
- **The rival:** confident, competitive, passive-aggressive. Never cartoon-evil.
