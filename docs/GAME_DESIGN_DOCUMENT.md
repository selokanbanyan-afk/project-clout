# Clout Tycoon

## Game Concept and Design Proposal

*Working title*

**Vision Document · Version 0.5 · Revised December 15, 2026**
**First issued December 10, 2026 · Selokan**

---

## About this document

This is **version 0.5** of the vision document for *Clout Tycoon*. It describes what the game is, what it should feel like to play, and how its systems work together to create that feeling. Version 0.1 (December 10, 2026) was the first formal version, version 0.2 (December 11) reworked the core of the game around time slots, actions and money, version 0.3 (December 12) brought in the two master documents that sit beside it, and version 0.4 (December 15) followed the prototype's first five milestones. This revision, also dated **December 15, 2026**, follows **Systems Design v0.5** (Milestones 6 and 7 of the prototype and the passes after them) and the **Visual & Interface Design Bible v0.5**. Appendix F summarises every change.

The document stays at **vision level**. It explains each mechanic well enough to be understood and discussed, but leaves exact numbers, balancing and technical implementation to prototyping and to the supporting documents. Where numbers or names appear, they are illustrations, not commitments, unless the text says the team has decided them.

### Where this document sits

*Clout Tycoon* is described by three master documents. This one is the vision; the other two hold the detail and are referred to throughout.

| Document | Purpose |
|---|---|
| **Game Design Document v0.5** (this document) | The overall vision: concept, pillars, core loop, major systems and the experience they create |
| **Systems Design v0.5** | Full gameplay mechanics: rules, progression, economy, events and how the systems interact. The source of truth for gameplay: where the two differ, Systems Design wins and this document is updated to match |
| **Visual & Interface Design Bible v0.5** | Art direction, character design and rigging, environments, assets, interface direction and visual standards |

Three kinds of content appear throughout:

- **Plain text** describes the game's current direction: decisions the team has made, and ideas from the December blueprint that the team has carried forward. These can still be refined.
- **Proposal** boxes contain suggestions from our design support that the team has not yet adopted.
- **Open question** boxes mark decisions that are still to be made, including places where the design is not yet clear.

**A note on names.** The **Studio** is the main game screen and the room the player films in, always on screen. **Home** is the housing progression that decides which room that is. The **Map** has a store also called Home, which sells furniture; homes themselves are bought at the Map's **Real-Estate Office**. A **contract** is a brand agreement with a nightly fee and a posting goal. A **Studio set** is a backdrop behind the filming spot, and a **niche post** is the content type of the player's own niche. **Flaunt** is the game's own, fictional social media app. **Style** is character customisation, opened by clicking the character. Money is written **$**, and it is always in-game money.

> **Note ·** A vision document is a compass, not a contract. When prototyping shows that an idea doesn't work, the idea changes and this document changes with it.

---

## 1. The working title

*Clout Tycoon* is a **working title**. The final name is still open for discussion, but this document uses it to refer to the game until a decision is made.

**Clout** is internet slang for influence: the kind of attention that can be spent like money. Clout gets you sponsors, collabs, invitations and forgiveness. It can also be lost overnight.

**Tycoon** is the classic genre of building an empire from nothing: a theme park, a railway, a hotel chain. You start small, reinvest everything, and watch your empire grow.

Put together, *Clout Tycoon* is a tycoon game about **the business of attention**. The player isn't building a theme park. They're building themselves: a brand made of followers, favours and feuds, and the room they film it in.

> **Open question ·** What will the game finally be called? Any final name should capture the same idea: building a career out of attention.

---

## 2. The concept

*Clout Tycoon* is a browser-based, 2D pixel-art life sim about growing from a nobody with a cracked phone into an internet star. Each in-game day is a handful of time slots. One decision at a time, the player chooses how to spend them: creating content, working a shift to pay the bills, keeping their comments under control. Then they open **Flaunt**, the game's own social media app, and watch the internet answer.

The game's central idea fits in one line:

> **Attention is currency.**

Most games about fame treat negative attention as a penalty to avoid. In *Clout Tycoon*, haters are part of your audience. They comment, they share, they keep watching, and they make your numbers grow faster. Drama works. The question is never just "how do I grow?" but **"what kind of creator am I willing to become to grow?"**

<!-- fig:concept -->
**Fame is made of attention**
↓
**Love and hate are both attention**
↓
**Every post is a choice: be liked, or be talked about**
↓
**Those choices decide who you become**
↓
**A life sim about the price, and the fun, of internet fame**
<!-- /fig -->

### The player fantasy

Go from a bedroom corner to a penthouse, and decide what kind of creator you become: one the internet loves, one it loves to hate, or one it simply can't stop watching.

### What makes it different

- **Haters are fuel and identity.** Negative attention grows you faster, and over time your hater share becomes your *reputation*, which changes the game you're playing.
- **A life sim with a tycoon's growth curve.** Day-to-day decisions sit on top of a long, satisfying climb from hundreds of followers to billions: a career that spans years of in-game time and at least 50 hours of play to reach Icon.
- **A social feed of its own.** Every post lands in Flaunt, where likes climb through the day, some posts go viral, rivals post back and brands come looking for talent.
- **Fame doesn't pay the rent, at first.** Early on, the player works ordinary jobs to cover their living costs while their audience grows. Every step up in lifestyle raises the cost of living, so growth is always a balancing act.
- **Your look is content.** Deep outfit customisation is one of the game's main features. What you wear shows up in every post, and the internet reacts to it: fans copy your look, haters roast it, and the right outfit at the right moment can start a trend.
- **Your story is visible.** Your equipment, your home, its furniture and your pets appear in the Studio and change as you grow.
- **Consequences are funny.** When things go wrong, they go wrong in comic, slapstick ways, never cruel ones.

### Where it sits

Clout Tycoon sits between two familiar kinds of game. Incremental "numbers go up" games are satisfying but rarely ask the player to make meaningful choices. Life sims are full of choices but rarely give the player a sense of dramatic growth. Clout Tycoon combines the two: every growth spurt is the result of a decision, and every decision leaves a mark on who the player is.

---

## 3. Design philosophy

Every system in the game should strengthen at least one of four pillars. When we're unsure whether a feature belongs, these are the test.

### Pillar 1: Numbers go up, satisfyingly

Growth is the heartbeat of the game. Followers, money and reach should climb in ways the player can *feel*: likes piling up on a post that lands, counters rolling up on the end-of-day tally, a new follower tier unlocking with fanfare. Setbacks exist, and bills arrive every day, but the overall line goes up, and it goes up because of what the player did. That growth should be earned at a satisfying pace, not rushed through.

### Pillar 2: Your reputation shapes your path

Every choice trades safe, slow growth against risky, fast growth. Over time, those choices define the creator the player has become. A beloved creator and an infamous one are offered different opportunities, jobs, events and dangers. There is no single right way to play, only different paths with different rewards and different prices.

### Pillar 3: Bite-sized days

One in-game day is a complete session of a few minutes: a handful of decisions, their consequences, and the results at the end. The player can stop after any day and feel they've accomplished something, or keep going "just one more day". This pillar adapts the blueprint's "short daily sessions" to the day-based design.

### Pillar 4: Your look and your setup tell your story

Progress is something you *see*, not just read. Your character's wardrobe grows from a few basics into a closet full of statement pieces, and every outfit is a choice the audience notices. The cracked phone becomes a cinema rig, the bedroom corner becomes a penthouse full of furniture you chose, and a pet curls up on the bed. A glance at the Studio, with the character and the room around them, should tell the player's story.

### What we will and will not pursue

These statements summarise the direction set out in this document:

> We will not build a realistic social-media simulator.
> → We will build a playful caricature of internet fame.

> We will not treat drama only as a punishment.
> → We will make drama a path, with its own rewards and its own dangers.

> We will not demand the player's attention in real time.
> → We will make every day a complete, self-contained session.

> We will not make growth free.
> → We will make every upgrade a commitment, because a bigger life costs more to run.

> We will not measure progress only in numbers.
> → We will make progress visible in the outfits, the home and the cast around them.

---

## 4. The player's experience

### 4.1 A day in the life

*The example below is illustrative. Slot costs, numbers and names are placeholders.*

It's Day 6, early in the spring of Maya's first year online. **Maya** is a fashion creator who has just reached the Micro tier, with about fourteen hundred followers. A quarter of them are haters. She still films in her bedroom corner on a cracked phone, and her savings only just cover the week's living costs. Her Heat is in the *Buzzing* band. People are talking, but nobody is angry yet.

The day doesn't start with a plan. It starts with a question: *what does Maya do next?* The day has a handful of time slots (**Morning, Afternoon, Evening and Night**), and the player spends them one decision at a time.

**Morning.** Flaunt shows that today's Fashion trend is **#Y2K**, which happens to be Maya's whole look. The player chooses a photo shoot: an outfit-of-the-day post that takes one slot. They could post it automatically straight from the content list, with default settings. Instead they open the composer, where the outfit shows a ✓ against today's trend, so the post rides it. They create it themselves and play *Perfect Shot*, a quick timing mini-game: tap when the frame lines up with the pose. Three stars, a better result than the automatic version would have given. The post lands in Flaunt and the reactions roll in: fans asking where the skirt is from, a hater sighing "pink AGAIN?", a spam bot offering "10K followers, check bio". The outfit itself is part of the reaction. Likes keep climbing through the day, and followers tick up.

**Afternoon and Evening.** Followers don't pay rent, and Maya's living costs have been ticking away all day. The player takes a **factory shift**, a job that fills two slots and pays well but earns no followers. Every job has its own mini-game, but the player skips it and lets the shift resolve automatically, for slightly less pay.

**Between actions, the internet happens.** As the shift ends, a new post appears in Maya's feed: *@sasha.slays*, the rival who always seems to wear the same skirt a day later, says Maya copied her outfit. An event card follows, with two choices, each with a hint of its risk:

- **Apologise publicly:** a few followers lost, Heat goes down, the drama fizzles.
- **Clap back online:** a big burst of attention, a wave of new haters, and Heat climbs towards the *Hot* band, tagged as *Outrage*.

The player claps back, and the clap-back goes up on Flaunt for everyone to see.

**Night.** As every night, a **moderation** session is waiting in the last slot. Its comments come from the day's own posts, and after the clap-back they are on fire. The player could let it run automatically, or remove it to free the slot for something else, at the risk of trouble later. They moderate by hand: *Block* the bots, *Reply* to the loudest haters, *Like* the fans defending Maya. It cools Heat a little.

**End of the day.** Maya goes to sleep and the **tally screen** plays: today's likes, followers rolling up, the fan/hater split shifting, the day's pay from the factory against the living costs that came out during the day, Heat settling into *Hot*. Maya's reputation drifts towards *Controversial*, which means some opportunities may open and family-friendly brands may start to look elsewhere. The game saves. The player can stop here, or start Day 7.

### 4.2 The core loop

<!-- fig:loop -->
```mermaid
flowchart LR
  A[Choose the next action] --> B[Perform it: automatic or manual]
  B --> C[See it land on Flaunt]
  C --> D[Resolve events]
  D -->|slots remain| A
  D --> E[End the day: expenses, tally, save]
  E --> F[Grow: stores, Home, Team]
  F --> A
```
<!-- /fig -->

1. **Choose the next action.** With the slots that remain, the player decides what to do next in the **Action** tab: create content, work a job, moderate, or take on a special action that an event has opened up. There is no up-front plan for the whole day. Each decision is made knowing how the last one turned out.
2. **Perform it.** Most actions can resolve **automatically**, with reduced rewards, or be done **manually** through a mini-game that decides how well it goes.
3. **See it land on Flaunt.** Content appears in Flaunt as a post, with likes, comments and new followers. Followers (fans and haters), money, engagement and Heat change.
4. **Resolve events.** The internet responds: feuds, opportunities, mishaps and temptations, each with a safe and a risky way through. The options on offer depend on who the player has become. Then the next action is chosen.
5. **End the day.** Once the slots are spent, the night's moderation is resolved, the day's expenses and household tax are settled and the tally shows what changed. The game saves.
6. **Grow.** Money buys better equipment, clothes and furniture at the Map's stores, a better home at its Real-Estate Office, and a team. Each of these makes the player stronger or more expressive, and growth raises their running costs. Higher follower tiers unlock new content, jobs, events and opportunities.

### 4.3 Rhythms of play

The game is designed to be satisfying at five time scales:

| Rhythm | Length | What happens |
|---|---|---|
| **The moment** | Seconds to a couple of minutes | Perform an action, play a mini-game, answer an event, watch a post's likes climb |
| **The day** | A session of a few minutes | Spend the slots one decision at a time, cover the day's costs, watch the end-of-day tally |
| **The tier** | Days to weeks of in-game time | Reach the next follower tier; unlock better jobs, new content and opportunities |
| **The year** | Four seasons of in-game time | Seasons and their peak events, weekly bills, and an anniversary that opens a new chapter of the career |
| **The long run** | Open-ended | Shape a reputation, build a home and a team, reinvent the brand, and reach for the impossible: eight billion fans and beyond |

### 4.4 The first minutes

A new player should be posting their first content within about **90 seconds** of opening the game. Every game starts on the first day of spring. They pick a handle, put together their creator from a small starting wardrobe, choose a personality trait and a niche, and are guided through their first day: a first post, a first job, a first event and a first night of moderation. Everything else is introduced as the player grows into it, and a **Goals** panel always offers a few things to aim for (6.9).

> **Note ·** The guided tutorial is planned for after the prototype's mid-testing period.

### 4.5 Getting around: Studio, Action, Flaunt, Map, Team

The game is played on one screen. The **Studio** (the room the player films in, with the character at the front) is always there. Everything else opens over it, briefly, and closes back to it. The main navigation has five items:

<!-- fig:nav -->
| Studio | Action | Flaunt | Map | Team |
|---|---|---|---|---|
| the room | the day's slots | social app | stores | staff |
<!-- /fig -->

| Item | What it is | What the player does there |
|---|---|---|
| **Studio** | The main screen: the room, the character, equipment, furniture and pets | Watches their progress; clicks the character to open **Style** and change their look |
| **Action** | Where the day's time slots are spent | Chooses the next action: content, a job, moderation or a special action (6.3) |
| **Flaunt** | The in-game social media app, opened over the Studio | Scrolls the feed, sees their own posts, likes others' posts, answers brand offers (6.4) |
| **Map** | A visual in-game map, opened over the Studio | Visits its five places: the Home furniture store, the Equipment electronics store, the Yin and Yang Van, the Clothing Stores and the Real-Estate Office (6.12) |
| **Team** | The recruitment and management screen | Hires and manages staff (6.13) |

The Map is a way **in**, not a new economy: it gives the stores a place in the world, while what they sell and how buying works are set out in Systems Design. Style is no longer a tab of its own: buying clothes happens at the Map's Clothing Stores, and wearing them happens by clicking the character.

> **Open question ·** The exact order of the five items is still open (Team sits next to Map). Moving home is answered: it happens at the Map's Real-Estate Office.

---

## 5. World and tone

### 5.1 The setting

The world of *Clout Tycoon* is **the internet, seen through one creator's room and phone.** Jobs and some events take the character out into the world for a while (a shift at the convenience store, a paid shoot on location), but the heart of the game is at home. The world comes to the player through **Flaunt**: their feed, their comments, the rivals and brands who post there, and the events that pop up between actions. When the player wants to spend their success, the **Map** shows them where to go.

The Studio is the stage. It starts as a bedroom corner with a cracked phone propped on a stack of books and a single bed. As the player's money allows, **Home** moves them through better and better places to live, each with more room to furnish and decorate, up to a penthouse. The player's character stands at the front of the room, surrounded by everything they've earned.

Flaunt, its creators and its brands are all **fictional**. No real person, platform or company appears in the game.

### 5.2 The cast

The player is the star, but the internet is full of characters:

- **Fans** cheer, defend and copy. Their love is real, if sometimes a little intense.
- **Haters** mock, nitpick and pile on, and they never stop watching.
- **Bots** spam the comments with promises of instant followers.
- **Rivals** are other creators in the same niche, always one post away from a feud. Each niche has its own recurring rival, such as *@sasha.slays*, Fashion's copy accuser.
- **Other creators** fill the feed with their own posts. Liking their work builds rapport, and the right relationship turns into a collab.
- **Sponsors and brands** post in Flaunt looking for talent, offer money and free pieces, and are picky about who they work with.
- **Employers and customers** fill the player's working life, from convenience-store regulars to the occasional very strange customer.
- **The team** the player eventually hires: managers, moderators, editors and more, each with their own job to do.
- **Superfans** love a little too much, a little too closely.
- **Yin and Yang**, a pair of mysterious twin cats, one black and one white, run the van that sells mystery boxes. They turn up in events with a careful offer from Yang and a tempting one from Yin.
- **Pets** are the player's co-stars, and sometimes the bigger star.

### 5.3 Tone

The tone is **comedic caricature**. Clout Tycoon exaggerates influencer culture the way a cartoon exaggerates a face: recognisable, affectionate and a little ridiculous. When things go badly, the consequences are slapstick and absurd, never graphic, cruel or scary. The game laughs at situations and internet culture, never at groups of people, and it can poke fun at the attention economy without lecturing the player about it.

> **Proposal ·** Give the game a light thematic backbone: *what is attention worth, and what would you trade for it?* The game never answers this directly. It lets the player's choices answer it, and the tally screen, the reputation band and the Studio quietly reflect the answer back. Yin and Yang already embody the question: every offer they make sets the careful path against the tempting one.

---

## 6. Systems

Each system below is described by what it is and, more importantly, **why it exists**: which part of the experience it serves. The full rules, numbers and interactions are in **Systems Design v0.5**. The diagram shows how the systems feed one another.

<!-- fig:systems -->
```mermaid
flowchart TD
  T[Time slots] --> AC[Actions: content, jobs, moderation, special]
  M[Mini-games] --> AC
  O[Outfits and style] --> AC
  U[Equipment, Home and Team] --> AC
  AC -->|posts| F[Flaunt: posts, likes, feed]
  F -->|trends, offers, partners| AC
  F --> A[Audience: fans, haters, engagement]
  AC -->|jobs| MO[Money: income minus expenses]
  MO --> U
  U -.raise running costs.-> MO
  A --> R[Reputation]
  A --> H[Heat]
  R --> E[Events]
  H --> E
  E --> H
  E --> A
  A --> P[Progression: tiers and milestones]
  P --> AC
```
<!-- /fig -->

### 6.1 Time: days, slots and the calendar

The game is **day-based** and built on **scheduling**. It is not an idle game: time moves only when the player acts, and nothing happens while the game is closed, so the player never comes back to a disaster they couldn't respond to.

Each day has a limited number of **time slots**: Morning, Afternoon, Evening and Night. Every action uses one or more slots, depending on how long it takes: a quick photo might take one, a long factory shift two or three. Browsing Flaunt and liking posts take no time at all.

The player **doesn't plan the whole day in the morning**. They choose one action, see how it goes, resolve any events it causes, and only then choose the next. A day unfolds as a series of decisions, each made with fresh information. Every night, a moderation session is already scheduled in the last slot by default (see 6.3); once the player hires a Moderator, it runs without them and the Night slot is free for another action. When the slots are spent, the character goes to sleep, the day's expenses are settled and the end-of-day tally plays.

<!-- fig:day -->
| Morning | Afternoon | Evening | Night |
|---|---|---|---|
| Photo shoot | Factory shift (2 slots) | ← | Moderation |
<!-- /fig -->

Time slots are the game's only daily limit. The Energy meter from earlier drafts has been **removed**: with a fixed number of slots, a second limit added complexity without adding interesting decisions. The pressure that Energy used to provide now comes from **money** (see 6.2).

**The calendar.** Days add up to an in-game **year of 112 days**: four seasons of 28 days, each made of 7-day weeks. Every game starts on the first day of spring. The calendar is entirely in-game, with no real-world tie-ins. It gives the game its longer rhythms: weekly bills, seasonal occasions, each niche's peak season, and an **anniversary** at the end of every year that opens something new (see 6.15). The current calendar holds eight occasions (see 6.8).

**Why it exists.** Slots turn every day into a series of small trade-offs: *film something for the audience, or work a shift for the rent?* Choosing one action at a time keeps the player reacting to what just happened instead of following a plan, which is what makes a life sim feel alive. Because each day is self-contained, slots also deliver Pillar 3: bite-sized sessions with a clear end. The calendar adds what a single day can't: something to look forward to.

### 6.2 Money and daily expenses

With Energy gone, **money** is the second great pressure in the player's life, alongside time.

Money comes in from **jobs** (the main income early on), and later from brand offers, contracts, ad revenue and other sources. It goes out in two ways: the player's own purchases, and **daily expenses**.

**Income follows fame.** Every source of income is tied to the player's situation. Everyday jobs pay a fixed amount, so the early game is about getting by. From **5,000 followers**, fame jobs (a paid photoshoot, a lookbook shoot) and paid shout-outs start to pay more as the following grows. From Influencer, brand deals become **contracts**: a nightly fee for a set number of days, with a goal of a few sponsored posts to meet. Ad revenue comes from video views. Income grows by several hundred times between a nobody and an icon, and from the middle of the game it swings from day to day.

**Daily expenses** are deducted automatically as the day goes on. They grow as the player's life grows:

- **Living costs**, charged slot by slot. They rise steeply with each follower tier: a famous creator's life simply costs more.
- **What the player owns:** each home has a daily cost, and every piece of equipment an **upkeep**.
- **Household tax**, charged every night on the home and every piece of furniture the player owns, placed or in storage. The first home is tax-free; better homes charge a higher rate.

Some costs come round less often: the team's wages are paid **weekly**, on payday (see 6.13), and pet food will need restocking every week once pets arrive (see 6.14). Every upgrade and every hire is therefore a commitment as well as a reward. The player must balance growth and investment against their ability to **sustain their lifestyle**.

Each kind of purchase has its own pricing rule: equipment by line and tier, using real-world gear as a reference; homes by listing; everything else at its listed price, so everyday things like basic clothes become cheap as the player gets rich. Equipment and homes require no follower count: their price, upkeep and tax are what make an upgrade arrive at the right time. Buying ahead is possible, and painful: upgrading without a stable income leads to debt.

#### Running out of money

Falling into a negative balance is one of the situations that triggers events of its own (see 6.8). If the player stays **in debt**, things get worse day by day, in a fixed order:

1. On the first night below zero, a single **Bills overdue** warning arrives.
2. From the third day, the player **loses fans and haters** every night.
3. On the fifth day, a **lifeline** may arrive (see below).
4. From the seventh day, the player loses an asset every two days, in turn: equipment drops a tier, a team member leaves, a pet runs away, the home drops a tier.

Losses like these are not permanent: what was lost can be **recovered through later events**.

The **lifeline** is a last-ditch rescue event, available at most once every four seasons. Help from **friends and family** or a **fan fundraiser** is offered to every creator. Darker ways out depend on **reputation and Heat**: a shady deal with Yin or a loan shark for a controversial creator, selling their story to the tabloids for an infamous one in trouble. The player can always **refuse**, but a refused lifeline still counts as used. Every rescue clears the debt to zero, and each has a price that comes back later.

**Why it exists.** Daily expenses give jobs a purpose, make every purchase a real decision, and create a steady tension between growing the audience and keeping the lights on. They also make lifestyle progression meaningful: moving into a better home feels like an achievement precisely because it costs more to keep. The lifeline's darker options make even a financial crisis an expression of who the player has become.

### 6.3 Actions

**Actions** are the central way the player spends their day. Everything that uses time slots is an action, chosen in the **Action** tab. Actions bring together what earlier drafts called *Create* and *Activities* into a single system with four kinds of action:

<!-- fig:actions -->
| Content creation | Jobs | Moderation | Special actions |
|---|---|---|---|
| followers | money | comments and Heat | from events |
<!-- /fig -->

Almost everything else in the game either **feeds** an action (equipment, outfits, today's trend, a collab partner, a brand offer) or **reacts** to one (likes, followers, Heat, events).

#### Automatic or manual

Most actions can be completed in one of two ways:

- **Automatic:** the action resolves on its own, with reduced performance and rewards. It's quick, and useful when the player would rather not play a mini-game.
- **Manual:** the player takes part in a **mini-game**, and their performance (shown as a star rating) decides the result. Doing well earns more than the automatic version.

**Content works in two steps.** The content list offers **Automatic** on each content type: it skips the composer and posts with default settings (a neutral caption, a standing pose, at home, in the player's current outfit). Choosing a type instead opens the **composer**, which ends in a single **Create** button: the manual path. Jobs and moderation keep the usual Manual / Automatic pair; special actions are manual only.

Before committing to a piece of content, the player sees an **estimate** for the way they'll make it, automatic or manual; the result is rolled within it. Mini-games are no longer a separate activity. They are **how an action is done by hand**, and **every manual action has one**: twenty in all. A game's score gives **zero to three stars**, and the stars set the reward; automatic sits between one and two stars.

| Mini-game | Used for |
|---|---|
| **Perfect Shot** | Photos, gifted posts, the paid photoshoot |
| **Edit Bay** | Short videos, and the secondary-niche and rebrand videos |
| **Going Live** | Livestreams |
| **Duet** | Collabs, the open-mic night, the festival dance-off |
| **The Brief** | Brand deals |
| **Slow Reveal** | Filmed unboxings |
| **Comment Duty** | Manual night moderation: **Block**, **Reply** or **Like** |
| **Word Clash**, **Freeze!**, **Re-cut** | Special actions: damage control, hiding from haters and sneaking in, a copyright appeal |
| **Style Match**, **Table Service**, **Pack the Crate** | The lookbook shoot and the runway, the pop-up stall, the merch drop |
| **Job games** | Every other job has a game of its own |

From the second week, a game may carry a **daily twist** (rush hour, mirror day, director's cut) that raises the stakes and the reward. Games get harder with tier and practice, and a **mastery** rank (Bronze to Platinum) counts three-star runs. Each mini-game can take its flavour from the player's niche: Perfect Shot is a fashion pose for one creator and a plated dish for another.

#### A. Content creation

Content creation remains a primary way to attract followers, and everything it produces is posted to **Flaunt** (6.4). Content types use different numbers of slots, and each has its own costs and rewards:

| Content type | Character |
|---|---|
| **Photo** | Quick and cheap; the everyday staple |
| **Short video** | More effort, more reach; counts views as well as likes |
| **Livestream** | Takes more of the day; huge engagement, and drama spreads fastest here |
| **Collab** | Borrow another creator's audience, along with their baggage |
| **Brand deal** | A sponsored post for a running brand contract (6.4); money first, credibility at stake |
| **Unboxing** | Film a mystery box being opened (6.12); the rarer the pull, the bigger the reaction |
| **Niche post** | Each niche's own kind of post, about the topic its trends name: a Fashion *outfit transition*, a Gaming *funny game clip*, a Comedy *prank video*, a Travel *taste test*, a Sport *workout challenge* |

How well a post does depends on how well it **fits the player's niche**, whether it **matches today's trend**, their **equipment**, their **outfit** (see 7.2), the **furniture** in their home and an **editor** on their team, how well they did if they created it **manually**, their current **engagement**, and a little **luck**. Very occasionally, a post goes viral and everything explodes. In Flaunt, each post shows a breakdown of what helped it and what held it back. Posting can't be spammed: each post after the first of the day reaches fewer new people.

**The composer.** One screen where the player sets a few options and watches the estimate move before creating: a wholesome, neutral or spicy **caption**, a **pose**, a **shooting location** (home, park, thrift shop, city street or landmark), popular music as **Sound**, a collab partner and, for a brand deal, the contract it counts towards. The caption tone puts the game's central choice, safe or spicy, into every single post. A niche post also picks its **topic**, and some topics carry Heat of their own: a harsh prank is a big Outrage risk.

**Today's trend is not chosen.** Every trend names a **main tag** (an outfit style, or a niche post's topic), the **places** that suit it and the **poses** that suit it. The game scores the match (main tag 60%, place 20%, pose 20%), shows it before posting and applies the trend bonus automatically. Each location has its own reach, trend fit and risk: safer places give smaller rewards, riskier ones more reach for more Heat, each with its own trouble type and a tag that chance events can follow up. Popular **Sound** adds Legal Heat. A **Studio set** lets a shoot at home count as another place for the trend (6.11).

**Bandwagoning.** From Influencer, riding a trend hard starts to look like copying: a post with a strong trend match adds Outrage, more at each tier, and may draw an accusation from fans or from the trend's creator.

<!-- -->

> **Note ·** Each location's numbers, and the bandwagoning amounts, are still tuning values to be settled through prototyping.

**Niches** define what kind of creator the player is. Each niche has a strength, a weakness and its own flavour of events:

| Niche | Strength | Weakness |
|---|---|---|
| **Fashion** | Photos grow followers fast | Outfits are an ongoing cost: repeating one too soon sours reactions |
| **Travel** (food included) | Brands pay more, and brand deals open a tier early | Every post has a production cost, paid up front |
| **Gaming** | Stream donations | Collabs can turn sour: a partner may be cancelled, run a scam or melt down live, and drag the player in |
| **Sport** | Moderation converts haters to fans faster | Posting straight after another post adds Burnout |
| **Comedy** | Higher viral chance | Heat rises faster |
| **Product Reviewer** | Steady income | Brands get angry at bad reviews |

A niche should feel like a different way to play the same game. It changes which content is strongest, how money flows, which jobs and opportunities appear, and which events and trouble keep arriving. Each niche also has its own **niche post**, its own recurring rival, its own trends and its own **peak season** in the calendar, such as Spring Fashion Week. Five niches are playable in the prototype; Product Reviewer is designed but not yet built. Fashion is the starting niche, and the one the team has already explored visually. Trends mostly come from the player's own niche and secondary niche; other niches' trends turn up now and then. Later in a career, a creator can add a **secondary niche** or **rebrand** entirely (see 6.10).

#### B. Jobs

Not everything revolves around content. **Jobs** are actions focused mainly on **earning money** rather than attracting followers. They are how a creator with a small audience pays their daily expenses.

| Stage | Examples |
|---|---|
| **Early game** | Convenience-store part-time shift (1 slot); factory shift (2–3 slots, better pay); other everyday work, such as waiting tables |
| **Mid to late game** | Paid photoshoots, professional collaborations, and other opportunities unlocked through follower milestones and reputation |

Jobs **evolve with the player's progression**. Advanced jobs can bring followers as well as money, and many have requirements. For example, a paid photoshoot might require at least 10,000 followers and a Relatable reputation. From 5,000 followers, **fame jobs** pay more as the following grows. Unlocks follow the **current** follower count: if followers fall below a tier, its jobs lock again until it is regained. Each niche adds **niche jobs** beside the generic ones, such as a boutique shift for Fashion or an open-mic night for Comedy.

**Reputation jobs** are open only to certain kinds of creator, in every niche:

| Job | Open to | Notes |
|---|---|---|
| **Charity drive volunteer** | Beloved | Everyday pay |
| **Music festival crew** | Beloved or Relatable, Micro and above | Pay grows with followers |
| **Sketchy flyer promo** | Controversial and worse | A little Legal Heat |
| **Casino app promo** | Controversial and worse, Rising and above | Pay grows with followers; more Legal Heat |

Professional collaborations are paid work and count as jobs. The *Collab* content type is a creator-to-creator post made mainly for audience, and a *Brand deal* is content made for a sponsor.

Jobs are played **manually**: where possible, **each job has a mini-game of its own**, so a convenience-store shift plays differently from a factory shift. The player can always **skip** the mini-game and let the job resolve automatically, with reduced rewards. Every job also has its own small collection of events (see 6.8): a waiting-tables shift is where the strange customer turns up.

#### C. Moderation

**Moderation** is a recurring action that keeps the player's comment section, and their Heat, under control.

- By default, a moderation session is **automatically scheduled at night, every day**.
- The player can **remove or skip** it, freeing that slot. Doing so carries a chance, checked at the end of the day, of an event that threatens their finances or other resources.
- Moderation can resolve **automatically**, or be done **manually** through the moderation mini-game: **Block**, **Reply** or **Like**, comment by comment.

The comments come from the **day's own posts** in Flaunt, so the night reflects the day's choices: a spicy day brings a hard night, a wholesome one an easy night. A day without posts leaves nothing to moderate by hand, though the automatic session still cools Heat. In the feed, comments show only the commenter's handle; whether each comes from a fan, a hater or a bot is revealed here, where it affects the choice. Good moderation, played as the **Comment Duty** mini-game, cools Heat and wins over a share of haters as fans. From Rising, a **Moderator** on the player's team can run the session instead, which frees the Night slot for another action (see 6.13).

#### D. Special actions

Some events open up **special actions**: situational actions that use time slots and **always require a mini-game**. They create moments of gameplay that ordinary content and jobs can't.

For example, a player with high Heat and a poor reputation might face an event in which they have to **hide from persistent haters**. Others include a damage-control livestream after a scandal, appealing a copyright strike, searching the neighbourhood for a runaway pet, **walking the runway** at Spring Fashion Week, and the announcement and reveal videos that come with adding a secondary niche or rebranding.

**Weekly specials** arrive with fame: a **Flaunt Duel** against the niche's rival from 25,000 followers, a **pop-up stall** from 35,000 and a **merch drop** from Celebrity. Each takes a slot and plays its own mini-game.

#### Daily tasks

Earlier drafts gave each day three tasks to complete, with a streak bonus for consecutive days. With Activities folded into Actions, **daily tasks and streaks are dropped**. Other features may be added once the core loop is finalised.

**Why it exists.** Actions give the player one clear question every time: *what do I do next?* Content builds the audience, jobs pay for the life that supports it, moderation keeps the fallout in check, and special actions turn events into play. The choice between automatic and manual lets the player decide where to spend effort, and makes skill pay off without making mini-games compulsory.

### 6.4 Flaunt: the social media app

**Flaunt** is the game's social media world: an in-game app, opened from the main navigation over the Studio, where the player's posts land, the audience reacts, and rivals, other creators and brands live. It replaces the earlier *Social* screen. The Action tab is where the player **makes** things; Flaunt is where the internet **shows what happened** to them.

In Flaunt, the player:

- **scrolls a feed** of posts from rival creators, other creators and brands, plus the day's trend and posts about public events; every post in it comes from what is happening in the game;
- **sees their own posts**, each with its likes, comments, what it earned and why, with their three best posts pinned to the top;
- **likes other creators' posts**, which builds rapport over time;
- watches **engagement and viral moments** play out: likes climb through the day, and some posts go viral and collect more likes than the player has followers;
- meets **brand offers** from brands looking for talent, applies to them, and follows their running **contracts**;
- checks the **audience detail** behind the main screen: fans and haters, engagement, reputation and Heat.

The two halves form one loop. Everything posted in the Action tab lands in Flaunt, and much of what appears in Flaunt comes back as a new option: **today's trend** to match, a creator friendly enough to **collab** with, an accepted **brand offer** to fulfil, and the comments that fill tonight's **moderation**. Public events post to the feed too: the rival's accusation, the player's clap-back or apology, a headline about a meltdown or a tier celebration.

Likes come from the player's following, **the trend of the day** and luck. Each niche has its own trend of the day, so what's hot today may be old news tomorrow. Large numbers roll up as they grow, and a viral post brings fanfare. Players **can't write comments**: the game writes every comment, and players answer them only through moderation.

**The rival and other creators.** Every niche has its own rival, such as Fashion's *@sasha.slays*, and the rival keeps pace with the player: her following grows with theirs, she often copies the trend the player just rode, and she posts about any feud. Overtaking her is a moment of its own, and with the best play it comes late, between Celebrity and Icon. Liking other creators' posts builds **rapport** (Stranger, Mutual, Friend). Mutual creators sometimes like the player's posts back, and can be asked for a **collab**, though they may decline, more often when the player's Heat or hater share is high. Posting a collab together makes them a Friend.

**Brands.** Offers grow with the player: gifted pieces from Micro, paid shout-outs from Rising, brand deal **contracts** from Influencer and an Ambassador contract from Celebrity. A contract pays a nightly fee for a set length of time and asks for a few sponsored posts; meeting the goal earns a bonus. Missing a due day or a goal costs fans and puts that brand on pause for a season, and the rival may take the deal. Offers come back: about a season after an offer closes, the brand is looking for creators again. Each brand also has a signature accessory, and wearing it in that brand's posts pays a little more.

<!-- -->

> **Note ·** How likes, reach and going viral are calculated, including the cap on the followers a viral post can bring, is set out in Systems Design. Replying to comments, and following a brand by liking its posts, are ideas for later.

**Why it exists.** Flaunt makes the core idea visible. Attention is no longer an abstract number: it's a post with hearts piling up, a rival's sly reply and a brand sliding into the player's offers. It turns Pillar 1 into something the player watches happen, gives reputation a public face, and connects actions, audience and events into one place the player wants to check.

### 6.5 Audience: fans, haters and engagement

A creator's **followers** are made of two groups: **fans**, who like them, and **haters**, who follow in order to hate. Both count towards the follower total, which is the game's main score.

Haters aren't dead weight. They don't like posts; they **comment**, argue and share, and that activity raises **engagement**, a multiplier that boosts every post. A spicy account grows faster. Boring or repetitive content lowers engagement, whoever the audience is. Engagement is measured from the player's own posts over the last seven days, so the player can see it rise and fall in Flaunt; posting the same kind of content three times in a row, or wearing the same outfit again, lowers it.

**Why it exists.** This is the core of the game's idea. Because haters help the player grow, risky choices are genuinely tempting, and the tension between safe and spicy is present in almost every decision.

### 6.6 Reputation: who you become

Reputation is the heart of the game's identity. **A creator's share of haters is their reputation**, and like karma in other games, it changes which doors are open. Some actions, jobs, brands, events and opportunities appear only for certain kinds of creator. Others quietly disappear.

<!-- fig:reputation -->
| Beloved | Relatable | Controversial | Infamous | Notorious |
|---|---|---|---|---|
| few haters | ← → | | | mostly haters |
<!-- /fig -->

The reputation spectrum is divided into **five bands**, set by the share of haters. Each one is a different way to play:

| Band | The creator the internet sees | Doors that open | Doors that close |
|---|---|---|---|
| **Beloved** (under 15%) | Wholesome, trusted, a little safe | Charity streams, family-friendly sponsors, fan meetups, wholesome collabs | Growth can stall |
| **Relatable** (15–35%) | Real, balanced, likeable | A broad mix of mainstream opportunities and jobs | Nothing in particular, but nothing exclusive either |
| **Controversial** (35–55%) | Opinionated, talked about | Roast streams, reaction content, drama collabs, high engagement | Family-friendly sponsors; trouble builds every day |
| **Infamous** (55–80%) | The villain everyone watches | Rage-bait content, villain-only events, the biggest engagement boosts | Most mainstream sponsors, jobs and collabs; constant trouble |
| **Notorious** (80% and over) | Beyond the villain | Everything Infamous opens | As Infamous, with the heaviest daily trouble |

The band names are used throughout the design: in job requirements, brand offers, event choices and the debt lifeline. Wherever a requirement names Infamous, Notorious meets it too. The boundaries are tuning values, fixed for now.

**Reputation moves slowly.** The band doesn't follow the hater share from moment to moment. Each night, a stored score moves part of the way towards it, and the band changes only once the score is clearly past a line, so it can't flicker back and forth. A change plays its own event, *Fall from grace* or *Redemption*, and makes headlines in Flaunt.

**Reputation puts pressure on Heat.** A Controversial creator gathers a little Outrage every night, an Infamous one more and a Notorious one the most, and any creator gathers some when most of the day's new followers were haters.

**Archetypes.** Niche and reputation combine into an **archetype**, a title shown on the player's profile, such as *Style Sweetheart* for a beloved Fashion creator or *Trend Villain* for an infamous one. Each archetype unlocks one exclusive opportunity of its own. The Notorious archetypes are still being named; Fashion's is provisionally *Fashion Menace*.

**Reputation is not Heat.** The two are deliberately separate:

- **Reputation is who you are.** It changes slowly and reflects the player's long-term choices. It is a playstyle.
- **Heat is how much trouble you're in right now.** It changes quickly and reflects recent risky choices. It is the danger (see 6.7).

An infamous creator can play carefully and keep Heat low. A beloved creator can still stumble into a scandal. Events never set reputation directly; they move fans and haters, and reputation follows.

Three design rules keep reputation healthy:

1. **Every band has something exclusive and good**, so there is no single "correct" place to be.
2. **Being locked out should sting less than unlocking feels good.** Closed doors are a consequence, not a punishment.
3. **Changing band is possible but takes effort:** redemption arcs going one way, falls from grace going the other.

> **Note ·** Two starting traits set where a new creator begins: a Wholesome creator starts with fewer haters, an Edgy one with more (7.1).

**Why it exists.** Reputation delivers Pillar 2. It makes the player's history matter, makes two playthroughs feel genuinely different, and turns "should I clap back?" from a numbers question into a question about who the player wants to be.

### 6.7 Heat: the trouble meter

**Heat** measures how much trouble is building around the player. It is a number from **0 to 100**, shown to the player as four **bands**, so an event can raise Heat without changing the band. It rises with risky choices, with a bad reputation, and when the audience tilts heavily towards haters. It falls with time, apologies, careful moderation, a Moderator on the team and, in some homes, a calmer place to live.

<!-- fig:heat -->
| Calm | Buzzing | Hot | Danger |
|---|---|---|---|
| quiet | talked about | under fire | about to blow |
<!-- /fig -->

Heat runs through four bands: **Calm, Buzzing, Hot and Danger**. Higher bands make wilder events possible, and the band shifts the mix of chance events from opportunities towards trouble. A creator in the Danger band lives an exciting, precarious life.

Every bit of Heat comes from somewhere, and each risky choice tags it with one of four **trouble types**:

| Trouble type | Where it comes from |
|---|---|
| **Outrage** | Feuds, clap-backs, exposing rivals, harsh pranks, riding every trend from Influencer |
| **Legal** | Sneaking into or filming at landmarks, shady sponsor deals, copyrighted music, exotic pets without permits |
| **Obsession** | Feeding superfans' attention, sharing too much about where you are |
| **Burnout** | Saying yes to everything, filling every slot day after day, daily livestreams, a Sport creator posting back to back |

The trouble types shape which events appear: a creator full of Legal Heat meets lawyers, not superfans. Each source of Heat keeps its own trouble type, even when one action has several (a spicy caption shot at a risky location adds both Outrage and Legal).

The events that warn of rising Heat fire once when it crosses 25, 50 and 75, and only return after Heat has fallen well below the line.

**Meltdowns.** When Heat reaches 100, a **Meltdown** plays: a short comic scandal whose story comes from the player's main trouble type. There are two for each type, eight in all, and one is picked at random. A Meltdown does **not** reset Heat. It lowers it, and the player loses something according to the Meltdown's type: most cost followers, some add haters, and one takes a share of the player's money. For a week afterwards, Heat can't reach 100 again, so two Meltdowns can't come back to back. The blueprint's old ending stories live on as Meltdowns: *Pixel Jail*, a night in a tiny cell with a pigeon as the only viewer; *Ratio'd to the Moon*, where the drama trends so hard the player is launched into space; *The Superfan Squad*; and *The Nap of the Century*.

> **Open question ·** In simulation, reckless play reaches a Meltdown about every eight days. Is that the deterrent we want, and should a manager or moderator soften Meltdown losses?

**Why it exists.** Heat is the price of drama. Without it, risky play would always win. With it, the player is always weighing how close to the edge they dare to go.

### 6.8 Events

Events are the internet, and life, talking back. An event card appears with a short story and two or three choices: always a careful way through and a tempting one. Each choice shows a hint of its risk, so the player decides knowingly, not blindly. Events are resolved before the player chooses their next action. Some of them open up **special actions** (see 6.3), and public ones post to Flaunt (see 6.4).

Events come in **three categories**, and a **priority system** decides between them:

<!-- fig:events -->
| Priority | Category | Triggered by |
|---|---|---|
| 1 (highest) | Scheduled events | Dates and recurring occasions |
| 2 | Stat-triggered events | Thresholds and combinations of stats |
| 3 (lowest) | Chance events | Every two days, shaped by the player's actions |
<!-- /fig -->

**1. Scheduled events (highest priority).** Events tied to dates in the in-game calendar or to recurring occasions. The current calendar has eight: a **Welcome** on the very first day, the **New Year** from year 2, **Valentine's Day**, **Spring Fashion Week**, **Halloween**, the **Mega Sale**, **Gift season** and **New Year's Eve**. Each niche's peak season, the yearly **anniversary** events and other occasions are planned for a later version; some of the bigger ones will only begin in the second year, once the player has an audience that makes them matter. The date is the same for everyone, but the choices change with reputation: on Halloween, a beloved creator is invited to a charity costume parade, while an infamous one is tempted by a costume that will definitely offend someone.

**2. Stat-triggered events (second priority).** Events triggered when the player's statistics reach particular thresholds or combinations. The relevant statistics are **Followers**, **Heat**, **Reputation** and **Money**. For example:

- reaching a new follower tier, or overtaking the niche rival;
- reaching an Infamous reputation while Heat is high;
- running out of money and falling into a negative balance (see 6.2);
- other combinations of statistics leading to different consequences.

The aim is a growing collection of these events, so that different circumstances produce different outcomes.

**3. Chance events (lowest priority).** Events that occur **every two days**, influenced by what the player is doing now or has done before. A chance day can also come up empty. For example:

- a customer behaving disturbingly while the player works a waiter job;
- a copyright strike after the player used copyrighted music during a livestream.

Chance events make actions feel less predictable and bring extra risks and opportunities. The Heat band sets their mood: a calm creator mostly meets opportunities and comedy, a creator in Danger mostly trouble.

**Job and content events.** On top of these three categories, every job and every kind of content has its own small collection of events, which can play after that action: a strange customer during a waiting-tables shift, a blooper after a livestream. Gaming collabs that turn sour and bandwagoning accusations arrive the same way. They are separate from the general chance events, and take their place at that moment.

**Priority, queues and limits.** When more than one event could happen at the same moment, the higher-priority category goes first: a scheduled event beats a stat-triggered one, and a stat-triggered event beats a chance event. A scheduled or stat-triggered event that loses out is **delayed**, by one time slot, or to the next morning if it takes more than two slots. A chance event that loses out simply **expires**. To keep days bite-sized, **no more than three events** happen in a day, and at most one at the end of the day. The first three days are quiet, apart from the welcome, so a new player can learn the basics first.

Which events are possible also depends on the player's **niche**, **follower tier**, **Heat band**, **reputation band**, their current **jobs** and what they **own**: owning a pet unlocks pet events, for example.

**Chains and memory.** Some events **chain**: a choice made today books a follow-up a few days later, and a chain ends by leaving a lasting mark that later events remember. Two short side stories run the same way, such as *The Cursed Thrift Jacket*. The feud with *@sasha.slays* can end with her as an ally, a frenemy or a nemesis, and months later, at Fashion Week, an ally brings the player in while a nemesis keeps them out.

**Choices.** Gains and losses are sized to the player's audience, so a "small" loss means about the same at a thousand followers as at ten million, and no single gain can skip a tier. Some choices are a gamble, marked **?**: they roll a good, a bad or, now and then, an unexpected outcome. Event money can also be rolled within a range.

Examples, most of them chance events:

| Event | The careful choice | The tempting choice |
|---|---|---|
| A rival accuses you of copying | Apologise publicly | Clap back (Outrage) |
| A fan keeps showing up at your filming spots | Change your routine | Post your location anyway; it's good content (Obsession) |
| You could film in a closed-off landmark | Film outside, legally | Sneak in for the viral shot (Legal) |
| A sponsor wants a fake five-star review | Refuse and expose them | Take the money (Legal) |
| Followers want daily livestreams | Set boundaries | Agree (Burnout) |
| Yin offers followers for sale | Wave her off | Buy them (they don't fool anyone for long) |

**Why it exists.** Events are where the drama-versus-safety choice is made explicit, and where reputation, Heat and money make themselves felt. The three categories give events a clear structure: scheduled events give the calendar texture, stat-triggered events make the player's situation matter, and chance events keep everyday actions unpredictable. Events also carry most of the game's humour and storytelling, so the event library is expected to grow throughout the game's life. The prototype's library has already doubled, and all of its text is still placeholder.

### 6.9 Progression: tiers and pacing

Progress is measured in **follower tiers**. Each tier unlocks new content, jobs, events and opportunities:

<!-- fig:tiers -->
| Nobody | Micro | Rising | Influencer | Celebrity | Icon | … |
|---|---|---|---|---|---|---|
| 0 | 1K | 10K | 100K | 1M | 10M | 8 billion and beyond |
<!-- /fig -->

At the start the player is a **Nobody** with a phone, a part-time job and a dream. **Micro** creators unlock short videos and their first gifted brand offers. **Rising** creators unlock livestreams, collabs and paid shout-outs, and start to feel the Heat. **Influencers** get their first brand contracts and, after the first anniversary, a secondary niche; **Celebrities** get merchandise and an Ambassador contract; **Icons** are among the most famous people online. Each tier from Micro also brings a better tier of staff to hire (6.13), and from Rising the weekly specials begin (6.3).

**Goals between the tiers.** A **Goals** panel keeps something to aim for in every session: career goals (three open at a time, no timers), three **weekly briefs**, one **creator request** at a time, twelve **follower milestones** between the tiers, each with a gift, and **achievements**. Rewards are spread across money, box tokens, fans and rapport, and tier celebrations still mark the big steps.

Unlocks follow the **current** follower count: a creator who falls back below a tier line loses its content and jobs until they climb back.

Tiers no longer gate purchases. Equipment, homes and other upgrades have no follower requirement: they are priced against the income each tier brings, so they arrive when the money does (see 6.2).

**Pacing.** Progression should feel **satisfying without being rushed**. The team has set a clear target: reaching **Icon should take at least 50 hours of play**. The early game should feel generous and each tier after it should take longer, so the numbers still go up every day, just by more followers and a smaller percentage.

> **Proposal ·** Systems Design plans the climb in in-game days rather than hours: Micro in the first session, Rising within the first season or two, and Icon for a strong player around the eighth or ninth in-game year, which lines up with the late-game anniversaries (6.15). It holds the pace with a few levers: bigger audiences don't grow themselves for free, no single gain (a viral post, an event, a reward) can skip a tier, each extra post in a day reaches fewer new people, content quality depends on equipment and homes that cost money, and Meltdowns and reputation slow reckless play. How many real minutes a day takes is the biggest unknown, and the first playtests should measure it.

<!-- -->

> **Note ·** The prototype's simulations of the full economy reward engaged play: a balanced player who plays the mini-games, upgrades steadily and hires a team reaches Celebrity close to the target, and players who decorate their home and follow trends get there sooner. Passive or one-track play (only working, only buying gear, buying a big home too early) doesn't reach Celebrity in four years. A Moderator turns out to be the hire that matters most. Buying upgrades ahead of income leads to debt, as intended, and the team accepts that real play may run slower than the targets. One question is open: engaged players end their fourth year very rich, because late income grows with followers while costs grow by tier.

**Why it exists.** Tiers give the climb its shape and pace the introduction of new systems. A slower, steadier climb gives each new tier time to feel like an achievement, and gives the long game room to breathe.

### 6.10 Creator development: secondary niche and rebrand

A long career is not one straight line. Over the years, a creator can grow beyond the niche they started with.

- **Secondary niche.** At the end of the first year (day 113), a creator who has reached the Influencer tier can add a **secondary niche**. They choose it once, through a special action: an announcement video. From then on, the jobs, trends, rivals and events of both niches appear, and posts that suit both earn a small bonus. Some pairings earn a hybrid identity, such as *Athleisure* for Fashion and Sport.
- **Rebrand.** At the end of the second year (day 225), rebranding unlocks, and after that it is limited to **once a year**. A full rebrand to a new niche costs a lot of followers, adds haters, raises Heat and slows progress for a while, and the old niche's items in the home stop giving bonuses. Rebranding to the secondary niche costs much less.

Until the first rebrand, the niche chosen at the start is the player's identity. Both the secondary niche and rebranding are built in the prototype, each played through its own video mini-game; a well-made rebrand reveal softens the loss.

**Why it exists.** Creator development keeps long saves fresh without throwing away what the player has built. It gives the mid-game a goal (reach Influencer by the first anniversary) and makes reinvention a real, costly decision instead of a menu option.

### 6.11 Upgrades: equipment and home

Money is invested in two major **upgrade categories**, Equipment and Home. Both make the player stronger, and both **raise daily expenses** through their upkeep and tax, so every step up is also a new cost to carry. The player's **team** is a system of its own (see 6.13).

<!-- fig:upgrades -->
| Equipment | Home |
|---|---|
| eight tiers | eight tiers |
<!-- /fig -->

#### Equipment

Creator gear in **four lines**: **camera**, **lighting**, **audio** and **editing**, each with **eight tiers**. Each line upgrades separately, and all four count: every kind of content draws on the lines in its own mix, so a camera matters most for photos and audio for streams. Prices follow real-world gear, from a $35 desk lamp to a sound stage costing hundreds of thousands, and every item has a small daily upkeep. Every tier shows in the Studio at the filming spot: the cracked phone on a stack of books becomes a cinema rig. Equipment is bought at the Map's **Electronics store**.

#### Home

A **real-estate** progression of **eight tiers**, from a bedroom corner to a penthouse. Homes are bought at the Map's **Real-Estate Office**, which lists 22 homes: the eight standard ones and a couple of alternatives for most tiers, each with its own price, running costs and a **perk**, such as better photos, better videos or a calmer life with less Heat. Moving sells the current home back for half its price, and moving down is how a player downsizes. Home decides which room the Studio shows and what can fill it. Homes are not just for show. Better homes provide:

- **more and better slots** for furniture;
- **better pet options**;
- **more freedom to customise**: wall colour, floor, window view, background, lighting mood and finally the room layout, unlocking tier by tier;
- **more opportunities for niche-specific bonuses**.

**Furniture** gives bonuses depending on its type and how relevant it is to the player's niche: placed furniture, niche items and signature pieces all raise the quality of the player's posts, with the home's perk on top. Pieces have a grade (a grander piece gives more), and the most a full room can add rises with each home, from a modest boost in the bedroom corner to a large one in the penthouse, so every move up raises what a well-furnished room is worth. Home customisation is **modular**: lamps go in lamp slots, tables in table slots, beds in bed slots. A new player starts with very little, perhaps only a bed. Every home also has dedicated **signature slots** and **niche slots**, separate from ordinary furniture. A signature slot holds the niche's centrepiece, which grows through four steps (for Fashion, a clothes rail that becomes an atelier wall); the last two steps need a big enough home. A niche slot holds a smaller niche item. Better homes offer more of both. Every home except the first carries the nightly **household tax** (6.2), so a better home, and every piece of furniture in it, costs more to keep.

Rooms must stay **easy on the eye on a phone**, never cramped. Systems Design therefore proposes capping the number of objects in a room, so that a better home brings larger, more impressive slots instead of many more of them. Furniture, niche items and signature pieces are bought at the Map's **Home furniture store**.

**Studio sets.** The Studio has an upgrade of its own: a backdrop behind the filming spot (a garden wall, a graffiti wall, a skyline mural, a green screen) that lets a shoot at home count as another place for today's trend. A set adds no reach and no Heat, so real locations stay better for reach. Sets need the space of a city apartment or bigger, which gives one more reason to move, and are bought at the Electronics store.

Earlier drafts had a separate *Editing* upgrade line (free app → laptop and pro software → a hired editor). It is now split across systems: editing software and laptops are **Equipment**, and the hired editor is a member of the **Team**.

**Why it exists.** Upgrades are where Pillar 1 and Pillar 4 meet: they make the numbers grow, and the player can see their progress in their gear and their home. Because every upgrade raises daily expenses, they also turn growth into a strategy: expand too fast and the bills catch up.

### 6.12 Stores, mystery boxes and the Yin and Yang Van

When the player wants to spend their success, they open the **Map** and choose a destination. There are five, for now:

| Destination | What it sells |
|---|---|
| **Home** (furniture store) | Furniture for the home's slots, and for now the niche items and signature pieces |
| **Equipment** (electronics store) | The four equipment lines, eight tiers each, and Studio sets |
| **Clothing Stores** | Clothing and wardrobe items, from everyday basics and a weekly *New in* rail of trendy pieces to couture, plus each brand's signature accessory |
| **The Yin and Yang Van** | Mystery boxes and the twins' weekly oddities |
| **Real-Estate Office** | Homes to buy, sell and move between (6.11) |

Purchases go where they belong: clothes to the wardrobe, furniture to the home, equipment to the filming spot, a new home to the Studio. The Map is an access system: what each store sells and how buying works are set out in Systems Design. Once a year, on **Mega Sale Day**, clothing, furniture, equipment and Studio sets are 30% off.

**No hand-holding.** The stores never warn that a purchase is too expensive or too early, and homes and equipment are never locked: deciding what the player can afford is part of the game. Only the top clothing grades wait for a follower tier.

**Mystery boxes.** Mystery boxes exist so that players spend money on **aesthetics** as well as upgrades. There is one mystery box, holding **outfits**, **furniture** and **pets**, including exclusive pets that only boxes can give. The top pulls are fixed for each tier: in the four cheapest tiers every Epic pull is that tier's exclusive pet, and in every tier the Legendary pull is the tier's headline item. Every pull is a real item, graded by rarity: clothing goes to the wardrobe and furniture to the home's storage. Any duplicate becomes box tokens, and a long run of bad luck always ends in a guaranteed Epic or Legendary. It comes in several price tiers that keep pace with the player's growing income. Every tier has **the same odds**, but higher tiers hold different and grander items, so a legendary pull stays precious from the first box to the last. Exclusive outfits and furniture come in themed sets, making the van the game's main source of **collectible and cosmetic** items.

**Yin and Yang.** The boxes are sold from a battered van, painted half black and half white, run by **Yin and Yang**: a pair of mysterious twin cats, one black and one white, and clearly more than cats. They also turn up in events, such as shady deals, where Yang offers the careful path and Yin the tempting one.

Each week the twins also sell three **Van Specials**: odd items with real effects and a catch, such as a suspiciously cheap designer bag that counts as designer, until a fan spots the fake.

> **Note ·** Systems Design sets the details: the box tiers and their prices, rarity odds, token values and bad-luck guarantees, and the guardrails: in-game money only, odds always visible, and no countdowns or pressure tactics.

**Why it exists.** The stores give money somewhere visible to go, and the split between growth (equipment, homes, staff) and self-expression (clothes, furniture, pets, boxes) is itself a choice. Mystery boxes add the thrill of the pull and a reason to keep collecting, and Yin and Yang turn temptation into two characters the player will remember.

### 6.13 Team: recruiting

The **team** is its own system with its own place in the main navigation: a dedicated **Team** screen for recruiting and managing staff, separate from the Map's stores. Instead of buying the next level of an upgrade, the player recruits people, and team progression is **not linear**: who to hire, and when, is the player's choice. There are three roles, with one person in each:

| Role | What they do |
|---|---|
| **Moderator** | Runs the night's moderation without the player, freeing the Night slot for another action; cools Heat and wins over a share of haters while doing it. The only team member who affects Heat. Hired from Rising, when the first candidates are moderation bots that sometimes botch a night |
| **Editor** | Raises the quality of every post |
| **Manager** | Lets the player run one more brand contract at a time, and raises what contracts and shout-outs pay |

**Hiring.** Candidates change every week, and hiring costs a fee of two weeks' wages. Four tiers of staff open as the player grows, at Micro, Rising, Influencer and Celebrity; better tiers start with more skill and more potential. Staff improve each payday up to their potential, and their wage grows with them. Every team member is an ongoing **expense**, paid **weekly**: a team makes the player more capable, but it has to be paid for every week, whether the content lands or not. Staff never quit on their own, but a player deep in debt can lose their latest hire (see 6.2), and letting someone go costs nothing and refunds nothing.

In the prototype's simulations, the Moderator is the hire that matters most: the extra slot every day is worth more than anything else a team brings. An Editor adds a steady boost, and a Manager pays off once there are contracts to run.

> **Open question ·** More roles, a fuller design for the Editor and Manager, what managing staff involves beyond hiring and letting go, whether staff appear as characters, and whether staff can soften a Meltdown are still open.

**Why it exists.** Recruiting adds a different kind of growth: people with their own roles instead of better objects. Weekly wages make every hire a lasting commitment, and they give the player's money a second rhythm alongside daily expenses. A Moderator also changes the shape of the day, by giving back a slot.

### 6.14 Pets

> **Note ·** Pets are planned for a later version. Their design below stands, but in the current prototype pets have no price or effect yet. Homes already have pet slots (none in the first home).

Pets are a second engine of growth and a source of warmth. They arrive **after the first season**, in the summer of the player's first year, and a home holds **at most two**; any extras wait at a pet daycare and can be swapped in at any time. **Better homes allow better pet options**, with exotic pets arriving only in the grandest homes. Each pet has **Happiness**, kept up through care such as keeping food stocked, and **Fame**, which grows as the pet appears in posts. A happy pet boosts the content it appears in. A famous pet eventually gets an account of its own, and its followers count towards the player's total. A neglected pet causes trouble: fans notice.

| Pet | Character |
|---|---|
| **Hamster** | The cheap starter pet; small, steady growth |
| **Cat** | Boosts photos; prone to random viral moments |
| **Dog** | Boosts videos; unlocks outdoor content |
| **Parrot** | Boosts engagement; might say a catchphrase that becomes a trend |
| **Exotic** (fox, axolotl) | A big boost, with Legal trouble attached |

Beyond these, the mystery boxes hold **exclusive pets**, from a calm capybara to a mini pig, whose quirks also wait for pets to arrive. The legendary pets of the top three tiers (a pixel dragon, a robot dog and an alien cat) are not in the drop table for now. Systems Design proposes keeping them mostly about charm, so luck never outweighs good play. Each niche also has a pet that suits it best.

Pets will need their **food restocked every week**, which makes them another regular cost. The details are set during balancing. A player who stays in debt too long may see a pet run away, though it can come back through later events (see 6.2).

> **Open question ·** Where are ordinary pets bought, now that stores are places on the Map?

**Why it exists.** Pets give the player something to care for beyond their numbers. They make the home feel alive (Pillar 4) and add events with a softer, funnier tone.

### 6.15 The long game: anniversaries and milestones

Long saves need new pressure and new rewards. By the third year, a player has usually found a routine that works, and the late game is designed to break it.

**Anniversaries.** Every year of the channel ends with an anniversary. The first two open new chapters of the career (the secondary niche, then rebranding), and the later ones are celebrations with a twist. Five-year and ten-year events are the big ones. The unlocks already work as rules; the anniversary events themselves, and the late-game events below, are planned for a later version.

<!-- fig:longgame -->
| Year 1 | Year 2 | Year 3 | Year 5 | Year 10 |
|---|---|---|---|---|
| secondary niche | rebrand | throwback | gala | decade |
<!-- /fig -->

> **Proposal ·** Systems Design proposes how the late game uses **memory**, **generational change** and **legacy**:
>
> - an anniversary ladder: a Throwback Week in year 3, a Five-Year Gala, and a Decade of Clout in year 10, with the Gala returning every five years after that;
> - a **time capsule**, quietly recorded on day 1 (the player's handle, first outfit and first post), that opens at the Five-Year Gala, bringing the starting outfit back as a throwback look and reposting the first post for laughs;
> - a **veteran** set of events from year 3 that remember choices made years before: an old post resurfaces, an old rival returns, a younger generation of creators arrives, a pet reaches its golden years.

**Milestones.** **The game has no endings.** Instead, extreme achievements trigger **milestone events**: special, memorable moments that reward the player for pushing the game to its limits. Two examples from the team:

- **Total hate.** If the player's audience becomes almost entirely haters, a dramatic special event plays. The team has floated the idea that the character might even "die".
- **Eight billion fans.** When the player has, in effect, everyone on Earth as a fan, aliens start tuning in and the limit breaks. The late game already hints at it: a strange signal, and an alien cat that the twins seem to know.

> **Open question ·** The details of milestones are deliberately parked until the main design is settled: which milestones exist, exactly what triggers them, whether any of them ends a run, and how they connect to long-term rewards. The blueprint's *Ending Gallery* and *Legacy Points* (permanent perks earned from milestones) are candidates.

**Why it exists.** The long game gives a career that spans years of in-game time something to look forward to, and lets old choices come back to matter. Milestones give the very end of the climb a sense of humour about how far it can go.

---

## 7. Character, customisation and art

The visual side of the game is described in full in the **Visual & Interface Design Bible v0.5**. This chapter sets out what matters for the vision: how the player expresses themselves, how characters are built, and the direction of the art and interface.

### 7.1 Creating your creator

Customisation is one of the game's main features, and it starts here. Character creation is the player's first act of self-expression. They choose:

- **A handle:** their online name, with a random-name button for the indecisive.
- **Their look:** body type, skin tone, hairstyle, face, outfit and an accessory, from a small starting set. The wardrobe then grows throughout the game (see 7.2).
- **A personality trait**, one of eight, that gives a small, permanent leaning:

| Trait | Leaning |
|---|---|
| **Wholesome** | Cools down faster after trouble; starts with fewer haters |
| **Edgy** | Spicy posts reach further; starts with more haters |
| **Hustler** | Jobs pay more |
| **Charming** | Builds rapport with other creators faster |
| **Thrifty** | Lower living costs |
| **Night owl** | Night actions do better |
| **Steady hands** | Mini-games are a little easier |
| **Thick skin** | Outrage builds more slowly |

- **A niche** (see 6.3).

### 7.2 Outfits and how the internet reacts

Customisation doesn't stop at character creation. For **every** creator, whatever their niche, what they wear is part of the content, and **outfit customisation is one of the game's main features.**

**Buying and wearing are two different things.** Clothes are bought at the **Clothing Stores** on the Map, in grades from everyday basics and a weekly *New in* rail of trendy pieces up to designer and couture items for the biggest creators. Everything bought goes into the player's **wardrobe**. To change their look, the player simply **clicks their character in the Studio**, which opens **Style**: the wardrobe and appearance customisation. Style is no longer a navigation tab of its own.

**Dressing up.** The player can change outfits freely from their wardrobe: tops, bottoms, dresses, outerwear, shoes, bags, jewellery, eyewear, headwear and more. Every piece shows on the character in the Studio and in their posts. The wardrobe grows through play: pieces are bought, earned, gifted by brands and pulled from mystery boxes. Each brand has a signature accessory, and wearing it in that brand's posts pays a little more.

**The internet reacts.** Outfits get reactions, like any other content:

- **Fans** compliment a look, ask where it's from, and sometimes copy it.
- **Haters** roast it, or complain when the player wears the same thing again.
- **Rivals** accuse the player of copying their style, or get copied in turn.
- **The right look at the right moment** can go viral and start a trend.

Some of these reactions are moments in the feed; others become full events, such as *a fan recreates your look perfectly* or *a rival accuses you of copying her outfit*.

**What an outfit does for a post.** Clothing carries **style tags** drawn from the looks the kit supports: cottagecore, minimalist, grunge, sporty, Y2K, artsy, edgy, formal, vintage, casual, preppy, streetwear. The outfit counts in three ways:

- **Style:** for Fashion, today's trend is a style, so **wearing the trending style matches the trend** (along with the place and pose), and dressing well becomes a skill.
- **Repetition:** repeating an outfit too soon gets noticed, which is the Fashion niche's weakness.
- **Grade:** from basics to couture, and mystery-box pieces by rarity. A fresh, on-trend outfit always matters more than an expensive one.

> **Proposal ·** Two further ideas: a look that **suits the content** (formal for a gala collab, sporty for a fitness post) does better than one that clashes, and **bold or divisive looks** attract more haters as well as more attention, so style ties into reputation.

**Why it exists.** Outfits are the most personal way the player expresses who their creator is, and they turn the game's largest finished asset, the modular character kit (see 7.4), into gameplay. Style delivers Pillar 4, and through the audience's reactions it feeds Pillars 1 and 2.

### 7.3 Home customisation

The player's home is the second great canvas for self-expression. Furniture, niche items and signature pieces are placed in the room's slots, and higher-tier homes open up grander slots and the freedom to change wall colour, floor, window view, background, lighting mood and layout. Home is described as a progression system in 6.11. Here it matters because the Studio is always on screen, with the room behind the character, telling the player's story.

**Every home is a genuine upgrade**, not the same room with nicer furniture: each step brings new architecture, more space, a better view and a different lifestyle, from a brick wall across the street to rooftops, a skyline and finally the sea. Every home is seen from the same front view at the same size, so objects keep their places when the player moves. The one exception is the grandest mansion, a wider home of several connected rooms that **scrolls sideways**.

Beyond the home, posts are shot at **content locations**: the park, the beach, the library, the shopping mall, the café and more to come. Each is a full scene with its own light and mood, and the same scenes serve as post pictures, job scenes and event art.

### 7.4 The modular character kit

The game's characters are built from an existing **modular pixel-art kit**, which is the largest finished asset in the project. Every character is a stack of layers (body, face, hair, clothing and accessories) drawn in a fixed order, so any combination lines up correctly.

<!-- fig:lineup -->
*The sixteen example characters built from the kit.*
<!-- /fig -->

The kit currently includes:

- **Two body types** on a shared skeleton, so hair, faces, shoes and accessories fit both.
- **Five hand-tuned skin tones**, each shaded with the same lighting.
- **Twenty-two hairstyles** (the original fourteen and eight newer, fuller styles) in nine colours.
- **137 clothing and accessory items** for each body type, across fifteen wardrobe slots: tops, bottoms, dresses, outerwear, shoes, bags, jewellery, eyewear, headwear and more.
- **Faces built from swappable parts**, with six expressions in the kit so far: calm, happy, sad, angry, bored and asleep. In Style and on event cards, the game uses six faces: neutral, happy, delighted, shocked, smug and upset.
- **Sixteen example characters**, from cottagecore to streetwear, whose identities are now fixed. Maya is one of them.

Emotion comes from **facial expressions**: delight at a viral post, anger in a feud, sleep at the end of the day. Any expression works with any pose on any character.

### 7.5 Characters that move: the skeletal rig

Characters are no longer limited to one standing pose. Each one is a **2D skeletal puppet** built from the modular kit:

- **Aseprite** is used to create the base artwork and the modular parts: head, torso, arms, hands, legs and feet, each drawn once, in a neutral standing pose.
- A reusable **rig** connects those parts through joints, so a raised arm carries its hand and a lowered body carries its legs.
- **Poses are generated by the rig**, by turning and moving the parts, rather than drawn as separate sprites. Clothing, hair and held objects such as a phone follow the parts they belong to.

This changes what poses cost. Under the old approach, every new pose would have meant redrawing every piece of clothing and every hairstyle. Now a new pose is a set of data that works for every character and every outfit at once. The showcase of all sixteen characters, waving, sitting, checking their phones, is already generated this way.

The art stays 64 × 128 pixels; the rig works in a slightly larger frame around it (96 × 160) to leave room for raised arms and big hair. Characters still **don't walk at launch**. Whether the rig is later used for animation is an open question (section 10). How the rig is built, and the standards that keep the pixel art crisp when parts rotate, are in the Visual & Interface Design Bible.

### 7.6 Art direction

- **Pixel art on a 64-pixel design unit.** Just as many pixel-art games are built around a fixed tile size, the 64-pixel unit sets the game's scale and level of detail, while each sprite is as large as it needs to be. Characters are 64 × 128 pixels: one unit wide and two tall.
- **Cozy, bold and comedic.** Warm light, small rooms full of personal things, saturated accents on a deep plum ground, exaggerated expressions and funny props. One light direction and one outline style keep characters, rooms and interface in one coherent world.
- **Cozy, readable rooms** seen as a front-facing cutaway, with the character at the front and the home and gear around them, changing visibly with every upgrade. Each home is its own room, and equipment, furniture and pets are all visible progression.
- **One quality bar for every background.** The team set the polished environment pass of December 13 as the standard: rich materials (wood grain, fabric folds, glints on glass), one key light per scene, and no flat or noisy areas.
- **Characters live in the scene.** They are never painted into a background: the game places them, with a shadow at their feet and the scene's light falling on them, in front of or behind the furniture.
- **A warm, bold palette** established in the visual prototype: deep plum, cream, hot pink, teal and sunny yellow, with a muted lavender reserved for haters.
- **Pixel-styled interface**, with a pixel typeface and notched panels, so the menus feel part of the same world as the art.

### 7.7 Interface direction

The interface is a **game screen, not a website**. The intended direction:

- **A persistent Studio.** The room is always on screen, so every upgrade, outfit and pet is part of the experience rather than an entry in a menu. Panels open beside it or, when they need full attention, over it: Flaunt as a phone-shaped app, the Map as a drawn town.
- **A compact display** of what matters every moment: the day, followers, money and Heat.
- **Five-item navigation** (Studio, Action, Flaunt, Map, Team), with Flaunt and the Map opening over the Studio and closing back to it.
- **The room is clickable:** clicking the character opens Style.
- **Risk before commitment:** actions show an estimate, and event choices show their hints, before the player decides; manual play is offered for every action and automatic for all but special actions; for content, Automatic sits on the content list and the composer's Create is the manual path.
- **Responsive,** desktop first, with mobile browsers supported.

- **At a glance.** Main screens show what the player can do, what it costs and the likely outcome; detail lives in tooltips and click-to-open views.

**Status.** The actual UI/UX design is **not yet complete**. The Visual & Interface Design Bible holds the visual direction and the interface concepts built in the prototype, but final layouts, visual style and the phone layout are still to be designed.

**A look still being explored.** Beside the current pixel-styled interface, the team has compared six alternative looks. Two are shortlisted and drawn on every screen of the prototype: **Sticker Wall**, the creator's bedroom wall of paper, tape and stickers, and **Y2K Netspace**, a glossy early-2000s desktop with Flaunt as a website. Both keep the pixel art, the characters and the rooms exactly as they are; only the interface around them changes.

<!-- -->

> **Open question ·** No direction is approved. Choosing Sticker Wall or Y2K Netspace would drop the pixel typeface and notched panels decided above, so that decision would be reopened first.

---

## 8. Platform and audience

- **Platform.** The game is played in a web browser, with no download. The layout adapts to both **desktop and mobile browsers**, with desktop as the first priority.
- **Audience.** There is no specific target group yet. As a working reference, Clout Tycoon is designed as a **13+** game: comedic, non-graphic and free of open chat.
- **Mode.** Single player. Social features such as leaderboards may come later. Flaunt is a social app inside the game, not a connection to other players.
- **Business model.** The blueprint imagined a free game supported by optional cosmetics (outfits, pet accessories, home decor), where nothing for sale affects Heat or progression. Mystery boxes are bought with **in-game money only**.

> **Proposal ·** Release the first version with **no purchases, no ads and no accounts**, and design monetization only once the core game is proven fun. Selling items reliably requires accounts and online services, and the rules that apply depend on the audience, which is not yet decided. Paid random rewards in particular are regulated differently from country to country, so any real-money version of the mystery boxes would need legal advice first.

---

## 9. Scope philosophy

The blueprint put it best: the first playable version should prove **one thing: that choosing between drama and safety feels exciting.** With reputation now at the centre of the design, it should also show that those choices **change the game the player is playing**, and Flaunt should make that visible: a spicy caption earning more likes, more haters and a harder night. Everything else can be thin at first.

Growth comes in horizons, and each horizon is earned by the success of the one before:

<!-- fig:horizons -->
| First playable | First release | Beyond |
|---|---|---|
| Character creation and outfits, Fashion only, the time-slot day with content, a starter job and night moderation, Flaunt with likes and going viral, a rival and a few creators, daily expenses, a handful of events, two mini-games, reputation and Heat, the first equipment and home tiers, a Clothing Store and the Yin and Yang Van on the Map | More niches, jobs and events across all three categories, full Equipment and Home progression, the Team, pets, brand offers, the first anniversaries and milestone events | More niches and mini-games, more scheduled and seasonal events, more places on the Map, social features, cloud saves, character animation |
<!-- /fig -->

> **Proposal ·** The horizons above are a direction, not a plan. The prototype's first seven milestones have already gone well beyond the first-playable list: five niches, twenty mini-games, the full Flaunt feed, the Team, the Real-Estate Office and saving, with autosave and save codes that can be copied between devices. Systems Design lists what the first playable needs in more detail, and the precise contents are defined in the vertical slice specification, which comes later in pre-production. With money now the main pressure besides time, the first playable version should also test whether balancing jobs, content and daily expenses creates real decisions, and whether players are tempted to spend on looks as well as upgrades.

<!-- -->

> **Note ·** A feature earns its place by strengthening a pillar *and* by the core loop already being fun. New ideas are welcome at any time. They go on a list first, not straight into the game.

---

## 10. Open questions

The questions this vision leaves open, in order of importance. More detailed questions about mechanics are collected in Systems Design v0.5, and questions about art and interface in the Visual & Interface Design Bible v0.5.

1. **Agreement.** Do the time-slot day, Actions and Flaunt, the pressure of daily expenses, and the long career of anniversaries and reinvention, together with the concept, pillars, reputation and outfits, describe the game the team wants to make?
2. **Interface direction.** Does the interface keep its current pixel style, or move to Sticker Wall, Y2K Netspace or a mix, and what does the team need to see before choosing (7.7)?
3. **Interface.** What will the final UI/UX look like, including a dedicated phone layout (7.7)?
4. **Late-game money.** Engaged players end their fourth year very rich. Should late income grow more slowly, or late costs rise (6.9)?
5. **Pace and setbacks.** Should a day have more ups and downs than the prototype shows, and is a Meltdown every eight days the right price for reckless play (6.7, 6.9)?
6. **Team.** Which roles come after the Moderator, Editor and Manager, what does managing staff involve beyond hiring, and do staff appear as characters (6.13)?
7. **New niches.** Who are the rivals of Travel, Sport, Gaming and Comedy, and what are their peak-season events and event decks (6.3, 6.8)?
8. **Getting around.** What is the exact order of the five navigation items (4.5)?
9. **Animation.** Will the character rig be used for animation (idle movement, reactions, walking) beyond static poses, and when (7.5)?
10. **Reputation.** Do the five bands and their boundaries feel right in play, and what does Notorious open that Infamous doesn't (6.6)?
11. **Pets.** When do pets arrive, and where are ordinary pets bought (6.14)?
12. **Milestones.** Which milestones exist, and can any of them end a run? (Parked for later.)
13. **First release scope.** How many niches ship first, and which?
14. **Business model.** When and how should monetization be introduced?
15. **Name.** *Clout Tycoon* is a working title. What should the final name be?

---

## Appendix A: Glossary

| Term | Meaning |
|---|---|
| **Studio** | The main game screen and the room the player films in, always on screen |
| **Home** | The housing progression: eight real-estate tiers that decide which room the Studio shows. Also the name of the Map's furniture store |
| **Map** | A visual map, opened over the Studio, that leads to the game's five places |
| **Real-Estate Office** | The Map's place for buying, selling and moving between homes; it lists 22 homes |
| **Flaunt** | The game's fictional social media app, where posts land and the internet reacts |
| **Style** | Character customisation, opened by clicking the character in the Studio |
| **Clothing Stores** | The Map's clothing shops; purchases go to the wardrobe |
| **Time slot** | One of the parts of an in-game day (Morning, Afternoon, Evening, Night); every action uses one or more |
| **Year and season** | The in-game calendar: a 112-day year of four 28-day seasons, with no real-world tie-ins |
| **Action** | Anything the player spends time slots on: content creation, jobs, moderation or special actions; chosen in the Action tab |
| **Automatic / manual** | The two ways to complete most actions: automatically with reduced rewards, or manually through a mini-game |
| **Job** | An action that mainly earns money; each job has its own mini-game where possible, and advanced jobs can also bring followers |
| **Moderation** | A recurring action, scheduled every night by default, that manages the day's comments and Heat |
| **Special action** | A situational action opened by an event or the weekly calendar; uses slots and always requires a mini-game |
| **Weekly special** | A weekly special action that arrives with fame: the Flaunt Duel against the rival, the pop-up stall and the merch drop |
| **Mini-game** | A short skill game that is the manual way to perform an action; twenty in all, scored from zero to three stars |
| **Trend of the day** | The day's trend, mostly from the player's own niche; a post whose main tag (outfit style or topic), place and pose match it gets a bonus |
| **Bandwagoning** | From Influencer, the Outrage, and the accusations, that come with riding trends hard |
| **Niche post** | The content type of the player's own niche, about the topic its trends name |
| **Likes** | How a post's success shows in Flaunt; a viral post can collect more likes than the player has followers |
| **Brand offer** | A brand's call for talent in Flaunt; once accepted, it becomes an action or a contract |
| **Contract** | A brand agreement with a nightly fee and a goal of sponsored posts; from Influencer |
| **Daily expenses** | Costs deducted automatically during each day: living costs, the home's daily cost and equipment upkeep, plus the nightly household tax |
| **Living costs** | The cost of getting by, charged slot by slot; it rises steeply with follower tier |
| **Household tax** | A nightly charge on the home and all furniture owned; the first home is tax-free |
| **Weekly costs** | Costs that come round once a week: team wages, and pet food once pets arrive |
| **Lifeline** | A last-ditch rescue event on the fifth day of debt; friends and family or a fan fundraiser for anyone, darker options depending on reputation and Heat, and always Refuse; at most once every four seasons |
| **Followers** | The player's total audience: fans plus haters; the main score |
| **Fans** | Followers who like the player |
| **Haters** | Followers who follow to hate; they comment rather than like, and still raise engagement |
| **Engagement** | A multiplier on every post's results, measured from recent posts |
| **Reputation** | The player's long-term identity, based on their share of haters, in five bands from Beloved to Notorious; it moves slowly and opens and closes opportunities |
| **Archetype** | The title that niche and reputation combine into, shown on the profile |
| **Heat** | Short-term trouble building around the player, from 0 to 100, shown as four bands from Calm to Danger |
| **Trouble type** | The kind of trouble behind Heat: Outrage, Legal, Obsession or Burnout |
| **Meltdown** | A comic scandal from the main trouble type that plays when Heat reaches 100; it lowers Heat and costs followers, haters or money |
| **Scheduled event** | An event tied to an in-game date or occasion; highest priority |
| **Stat-triggered event** | An event triggered by thresholds or combinations of Followers, Heat, Reputation and Money; second priority |
| **Chance event** | An event that can occur every two days, shaped by the player's actions; lowest priority |
| **Job or content event** | An event from the collection of a particular job or content type, which can play after that action |
| **Niche** | The player's content category: Fashion, Travel, Gaming, Sport, Comedy or Product Reviewer |
| **Secondary niche** | A second niche, added from the end of the first year |
| **Rebrand** | Changing niche, possible from the end of the second year and then once a year |
| **Outfit** | The combination of wardrobe pieces the character is wearing; the internet reacts to it |
| **Wardrobe** | All the clothing and accessories the player owns |
| **Equipment** | Creator gear in four lines (camera, lighting, audio, editing), eight tiers each; every line counts towards post quality |
| **Furniture slot** | A place in the home for one type of furniture (a lamp, a table, a bed) |
| **Studio set** | A backdrop behind the filming spot that lets a home shoot count as another place for the trend |
| **Signature slot / niche slot** | Dedicated places in every home for the niche's centrepiece and smaller niche items |
| **Mystery box** | A box sold from the Yin and Yang Van that can hold outfits, furniture or pets |
| **Yin and Yang** | The twin cats, one black and one white, who run the van and appear in events |
| **Team** | A system of its own, with its own tab: a Moderator (from Rising), an Editor and a Manager, hired from weekly candidates and paid weekly |
| **Goals** | The panel of career goals, weekly briefs, creator requests, follower milestones and achievements |
| **Trait** | One of eight starting personality traits, each with a small permanent leaning |
| **Tier** | A follower milestone that unlocks new content, jobs and opportunities |
| **Anniversary** | The event at the end of each in-game year; the first two unlock the secondary niche and rebranding |
| **Milestone event** | A special event for extreme achievements; replaces endings |
| **Rig** | The skeletal system that poses characters from their modular parts |
| **Setup** | Informal name for the player's equipment and home, as seen in the Studio |

## Appendix B: Team

**Selokan** is a small, sibling-owned studio. *Clout Tycoon* is its first game.

| Role | Responsibility |
|---|---|
| **Project lead** | Game design, development and art direction |
| **Business and partnerships** | Financing and networking |
| **Marketing and playtesting** | Promotion, community and testing |

Development is AI-assisted, with freelance support for specialist art and audio.

## Appendix C: Document history

| Version | Date | Notes |
|---|---|---|
| **0.1** | December 10, 2026 | First formal vision document. Restructured from the December 6 blueprint, the December 7 visual prototype, the character kit and the team's design decisions. Revised the same day to note the working title and make outfit customisation a main feature. |
| **0.2** | December 11, 2026 | Core gameplay revision: time slots chosen one at a time, Energy removed, daily expenses, the Actions system, three event categories, Equipment and Home upgrades, Team as its own system. |
| **0.3** | December 12, 2026 | Brought in line with Systems Design v0.3 and the Visual & Interface Design Bible v0.3. Updated the same day to follow the revised Systems Design v0.3, after the documentation-to-prototype audit; the cover now shows posed characters. See Appendix D. |
| **0.4** | December 15, 2026 | Gameplay brought in line with Systems Design v0.4 (the prototype's milestones M1 to M5). Visual and interface sections unchanged. See Appendix E. |
| **0.5** | December 15, 2026 | Brought in line with Systems Design v0.5 (milestones M6 and M7 and the passes after them) and the Visual & Interface Design Bible v0.5, including the environment work and the interface exploration. See Appendix F. |

## Appendix D: v0.2 → v0.3 change log

**Document**

- Version 0.3, revised December 12. The GDD is now one of three master documents; a short guide explains what each holds, and the GDD refers to the other two for detail. A note on names fixes the terms Studio, Home, Map, Flaunt and Style.
- v0.2's statement that "the name Studio is no longer used" is reversed: the **Studio** is now the main screen and the player's room, and **Home** is the housing progression.

**New systems and sections**

- **Getting around** (4.5): the main navigation of Studio, Action, Flaunt, Map and Team.
- **Flaunt** (6.4): the in-game social media app, replacing the Social screen: the feed, the player's posts, likes and going viral, the trend of the day, rivals, other creators and brand offers.
- **Creator development** (6.10): the secondary niche and rebranding.
- **Stores, mystery boxes and the Yin and Yang Van** (6.12): the Map's four destinations; one mystery box with price tiers and equal odds; the twin cats.
- **The long game** (6.15): anniversaries, with proposals for a time capsule and veteran events, joined with milestones.
- **Character rig** (7.5) and **Interface direction** (7.7), with an honest status: the UI/UX design is not yet complete.

**Revised sections**

- **Time** (6.1): the 112-day calendar of four seasons; browsing Flaunt uses no time.
- **Money** (6.2): prices set in days of income, upkeep, no follower requirements; the revised debt lifeline, driven by reputation and Heat and limited to once every four seasons.
- **Actions** (6.3): content posts to Flaunt; Unboxing joins the content types; estimates before committing; niche jobs; moderation comments come from the day's posts; more special actions; a fuller picture of what a niche changes.
- **Audience, reputation and Heat** (6.5–6.7): haters comment rather than like; archetypes; Heat on a 0–100 scale shown in four bands; Meltdowns lower Heat instead of resetting it and cost followers, haters or money.
- **Events** (6.8): queues and limits (displaced chance events expire, at most three events a day), chains with lasting consequences, and scheduled events that begin in later years.
- **Progression** (6.9): at least 50 hours to reach Icon; tiers no longer gate purchases; Micro no longer brings the first pet.
- **Upgrades** (6.11): eight equipment tiers in four lines and eight home tiers; signature and niche slots; rooms readable on a phone.
- **Team** (6.13): its own navigation tab and screen; details still open.
- **Pets** (6.14): unlock after the first season; at most two in a home; exclusive pets from mystery boxes.
- **Character and art** (chapter 7): buying clothes (Clothing Stores) separated from changing the look (clicking the character opens Style); twenty-two hairstyles and six expressions; "static poses at launch" replaced by the skeletal rig; art direction expanded.
- **World, cast, scope and platform** (chapters 5, 8 and 9): Flaunt and the Map in the setting; other creators and Yin and Yang join the cast; the first-playable horizon updated; mystery boxes use in-game money only.

**Open questions** (chapter 10)

- Resolved and removed: niche items (now signature and niche slots), ways out of debt (the lifeline), Heat at its peak (Meltdowns), real-world rhythm (an in-game calendar only).
- Updated: Team, Style.
- New: getting around, interface, animation.

**Prototype alignment (December 12, same version)**

The documentation-to-prototype audit found fourteen behaviours where the prototype and the documents disagreed. Systems Design v0.3 was revised to follow the prototype, and the GDD now matches it. Only these corrections were made; the audit's findings about features not yet built, and its open documentation questions, are left for v0.4.

- **Content** (6.3, 7.7): Automatic sits on each row of the content list and uses default settings; choosing a type opens the composer, which ends in Create, the manual path.
- **Trends** (4.1, 6.3, 6.4, 7.2): today's trend is no longer an option. The composer checks the outfit, the pose and the shooting location against it and applies the bonus automatically. Pose is no longer only cosmetic.
- **Shooting locations** (6.3, 6.7): home, park, thrift shop, city street and landmark replace the risky extras; the landmark and popular Sound add Legal Heat at once.
- **Heat** (6.7): several rises from one action are booked under the first source's trouble type; the Meltdown is always *Ratio'd to the Moon* for now, with no grace period between Meltdowns.
- **Money** (6.2): Bills overdue repeats every night in debt; friends and family and the fan fundraiser are offered to every creator, with no Heat gate.
- **Events** (6.8): a chain's follow-up arrives after the next action rather than days later.
- **Equipment** (6.11): one line sets a post's quality (camera for photos, editing for everything else); lighting and audio don't yet affect results.
- **Mystery boxes and pets** (6.12, 6.14): Epic pulls in the first four tiers are the tier's pet, Legendary pulls are the tier's headline item, every duplicate becomes tokens, and the three legendary pets can't be pulled for now.
- **Flaunt and moderation** (6.3, 6.4): every current brand offer is listed at once; comment types show only in moderation.
- **Expressions** (7.4): the six faces used in Style and on event cards are listed beside the kit's own six.

## Appendix E: v0.3 → v0.4 change log

All of these follow Systems Design v0.4 (December 14), which records the decisions taken while building the prototype's first five milestones. Systems Design v0.4 is now named as the source of truth for gameplay, and the Real-Estate Office and the contract join the note on names. The visual and interface sections (7.3 to 7.7) and the art are unchanged.

**Reversed from the December 12 prototype alignment**

Several of v0.3's alignment changes (Appendix D) were replaced by decisions taken in the milestones:

- **Poses** are cosmetic again; trends come from content type, outfit style and location (6.3, 7.2).
- **Heat** from several sources keeps each source's trouble type (6.7).
- **Meltdowns** come from the main trouble type again, two per type, with a week's grace afterwards (6.7).
- **Heat warnings** fire once at each line and return only after Heat falls well below it (6.7).
- **Equipment**: all four lines count, in a mix that depends on the content type (6.11).
- **Debt**: one Bills overdue warning per spell of debt; darker lifeline choices filtered by reputation and Heat, plus Refuse (6.2).
- **Follow-ups** wait a few days again (6.8).

**Revised sections**

- **Core loop and navigation** (4.2, 4.5): household tax at the end of the day; the Real-Estate Office on the Map; moving home answered.
- **Time** (6.1): a Moderator frees the Night slot; the calendar has eight occasions for now.
- **Money** (6.2): income follows fame from 5,000 followers; brand contracts; ad revenue from video; living costs rising steeply with tier and charged by slot; nightly household tax; pricing by kind of purchase, replacing days of income; the debt ladder in order.
- **Actions** (6.3): Automatic posts in the current outfit; one estimate per mode; Short video Automatic only for now; shooting locations with their own reach, trend fit and risk; a factor breakdown on every post; fame jobs, reputation jobs and unlocks that follow the current follower count; job events; the skip-moderation risk at the end of the day; the Moderator.
- **Flaunt** (6.4): a feed built from game state; no player comments; a rival who keeps pace and copies trends; rapport, like-backs and collabs that can be declined; brand offers growing into contracts, and the cost of a missed offer.
- **Audience and reputation** (6.5, 6.6): engagement over seven days; five bands with Notorious and fixed boundaries; a slow-moving reputation; reputation pressure on Heat; Beloved no longer dampens drama.
- **Events** (6.8): the eight-event calendar; job and content events; quiet first days; at most one event at the end of the day; event sizes as audience shares; rolled choices; follow-ups after a wait; two side stories.
- **Progression** (6.9, 6.10): unlocks follow the current count; staff tiers; new tier rewards; the simulation note on pace; day 113 and day 225 for the secondary niche and rebrand.
- **Upgrades and stores** (6.11, 6.12): equipment priced from real gear with daily upkeep; 22 homes at the Real-Estate Office, with perks, sell-back and downsizing; furniture raises post quality; the Map's fifth place.
- **Team** (6.13): three roles, hiring, staff tiers, skill and wages, now decided.
- **Pets and the long game** (6.14, 6.15): pets planned for a later version; anniversary events and late-game events deferred, with the unlocks still in place.
- **Outfits** (7.2): how an outfit counts towards a post.
- **Scope** (9): what the prototype has built so far; saving waits for the save system.

**Open questions** (chapter 10): Team, Getting around (moving home answered) and Reputation updated; pace and setbacks, and pets, added.

## Appendix F: v0.4 → v0.5 change log

These follow Systems Design v0.5 (Milestones 6 and 7 of the prototype, the trend and bandwagoning pass and the Team pass) and the Visual & Interface Design Bible v0.5. The Bible's v0.4 environment and navigation work, which v0.4 of this document left aside, is included here too.

**Reversed from v0.4**

- **Poses count** towards the trend again, as one part of a three-part match (6.3, 7.2).
- **Short videos** have a mini-game; every manual action now plays one (6.3).
- **Saving** is built: autosave, a morning backup and save codes (9).
- **Starting trait and reputation:** answered; Wholesome and Edgy set where a creator starts (6.6, 7.1).

**Revised sections**

- **First minutes** (4.4): the Goals panel; the guided tutorial planned for after mid-testing.
- **Actions** (6.3): twenty mini-games with zero to three stars, daily twists and mastery; niche posts and their topics; trends scored from main tag, place and pose; a lower trend bonus and bandwagoning from Influencer; post fatigue; Studio sets; the niches renamed Travel and Sport, with their strengths and weaknesses as built and Gaming's collabs that turn sour; Comment Duty; weekly specials and the runway.
- **Flaunt** (6.4): a rival for every niche; offers that come back; brand accessories.
- **Reputation and Heat** (6.6, 6.7): starting share from traits; harsh pranks, bandwagoning and Sport's back-to-back posts as trouble.
- **Events** (6.8): no gain can skip a tier; new job and content cards.
- **Progression** (6.9): the Goals layer; pacing levers; the v0.5 simulations and the open late-money question.
- **Creator development** (6.10): built in the prototype.
- **Upgrades and stores** (6.11, 6.12): furniture grades and a bonus ceiling that rises with each home; signature steps that need a big enough home; Studio sets; the weekly *New in* rail, Mega Sale Day and no hand-holding; real items from every box pull and harder bad-luck guarantees; Van Specials with real effects.
- **Team** (6.13): Moderators from Rising, starting with bots; what each role is worth; leaving rules.
- **Character and customisation** (7.1, 7.2): eight traits; style tags decided and how an outfit counts; brand accessories.
- **Art and interface** (7.3, 7.5–7.7): homes as genuine upgrades; the scrolling mansion; content locations; the rig frame; the environment quality bar; characters placed in scenes; panel presentations; the interface direction exploration, with no direction approved.
- **Scope** (9): what the prototype has built.

**Open questions** (chapter 10): interface direction, late-game money and the new niches added; Team updated; style tags and the starting trait answered and removed.

*This is a working vision document. Everything in it may change through prototyping and playtesting.*
