# Notes for Claude

Read this first in every session. The team (Selokan) is learning to program alongside you: act as a development partner and mentor, not an opaque service.

## Project

Clout Tycoon: a browser-based 2D pixel-art life sim about the business of attention. The full vision is in the Claude project "Selokan Asset Workshop": `docs/GAME_DESIGN_DOCUMENT.md`, `docs/SYSTEMS_DESIGN.md` and `docs/VISUAL_INTERFACE_DESIGN_BIBLE.md` (**v0.7 is current**; v0.8 decisions are in the project's `claude/v0.8-decision-log.md`). Where they disagree, GDD and Systems Design win over the Bible's navigation. Current stage: **v0.9 gameplay prototype** (transitions and flow, ADR-067; sound effects and music, ADR-068; a mini-game for every action, ADR-071): the full gameplay model with saves, the Netspace Smooth interface (ten themes), the Neon Editorial characters, moving homes and places from the scene engine (preview 17: four times of day, homes up to 660 wide that pan, the camera in the screen's corner; ADR-065), and post pictures captured from the scenes; clothing pictures cut from the rig; the lead's shop pages and the Van's new rules (ADR-064). No backend.

**Version number:** the current version is **v0.9**. "v0.10" (used in some commits and one branch name for sound and music) was a numbering error: that work is part of v0.9. Label new work v0.9 until the lead names the next version.

## Interface philosophy

A game screen, not a website or dashboard. Independent layers, combined only in `src/app/App.tsx`:
- `src/shell/`: browser bar (address, Theme, Settings), the status row (profile chip, day, Followers, Cash, Heat, Goals) and popovers; the phone header and Menu.
- `src/world/`: the **Studio**, the main screen: the player's home from the scene engine (`public/scene/ct-scene.js`, never edited; `scene.ts` hosts it) with the character walking (phone use while Action is open; the post's place while the composer is open). The character opens Style; Home and Equipment are corner shortcuts. `capture.ts` and `PostPicture.tsx` make post pictures from the same engine.
- `src/character/`: draws characters and pets with the Neon Editorial rig (`neon/ct-rig.bundle.js`, never edited; installed by `scripts/character/install_neon.py`); `CharacterView` animates it.
- `src/daytrack/`: the side column: the day's slots, Next action, Sleep, and notification cards. `MorningNews.tsx`: what arrived overnight lands at the top of the Studio, one card at a time (`game/morningNews.ts` decides what counts; ADR-076).
- `src/dock/`: **Studio · Action · Flaunt · Map · Team**.
- The Map screen is the isometric town module (`panels/Map/town-map/`, never edited; ADR-052).
- The shops (`panels/Map/`, ADR-064): the lead's pages, classes prefixed `cs-` inside `.ct-shops` (`shops.css` is generated: change `shops-layout.css`); pictures in `public/shops/`. Pets come only from the Van: one per species, repeats unlock skins. The Van sells only in the Night slot (`vanOpen`).
- `src/panels/`: sheets take the side column (Action, Style, Profile, Settings, Goals, Appearance, Cash); full screens (Flaunt, Map, Team, Home, Creator) take everything between the browser bar and the navigation.
- `src/story/`: the title screen, the cold open and bridge (cutscenes from `story/cinema/`: our own pixel renderer, one pixel size, art made with pxl in `cinema/art/`; the player is a silhouette until the creator), the tier and milestone cutscenes (`MomentPlayer.tsx`, `cinema/moments/`, no dialogue: bubbles hold pictures or numbers, never words; ADR-066), story cards (always with a moving picture behind the text, ADR-084) and Brian's tutorial on screen (`TutorialLayer`: pop-ups, tip strip, pointer, lock; M13). `app/front.ts` says what is in front of the game. Two loading screens (`LoadingScreen.tsx`, ADR-081): the main-menu loader once per page, ending on Tap to start (the tap that unlocks sound starts the title music), and the game loader after New Game or Continue (`app/preload.ts` says what each waits for). Pointer targets are `data-tut="…"` attributes: keep them when restyling.
- `src/audio/`: sound (ADR-068): one engine (`engine.ts`), the game-state cue rules (`cues.ts`, pure and tested), the director that wires the store, page clicks and the first tap (`director.ts`), and the player's Sound settings outside the save (`audioSettings.ts`). Cues are synthesised from notes in `config/audioConfig.ts` (no sound files). Sounds hang off what happened, never the animation. Music: `music.ts` plays, `musicContext.ts` (pure) picks the track; files in `public/audio/music/` are made by `scripts/audio/prepare_music.py` (levels and baked loops; loop points match `MUSIC` in `audioConfig.ts`), briefs and audit in `docs/MUSIC_TRACKS.md`. Give an element `data-sfx="none"` or `data-sfx="<cue>"` to change its tap. Brian talks in blips (`VOICES`, `engine.speak`); mini-game results ding per star; cutscenes carry a cue sheet (`sfx` on a timeline, `story/cinema/sound.ts`, ADR-077).
- `src/flow/`: day-flow screens driven by `flow.phase` (mini-game, result, celebration, milestone, event, moderation, tally). Eleven actions play the lead's mini-game package (`public/minigames/`, never edited; `flow/minigames/PackageGame.tsx` runs each in a shadow root; ADR-061). Every other action (except signing an ad contract) plays a game of our own in the same style, `public/minigames-ct/` (safe to edit; its README lists them), one per action, no two alike (ADR-069 to ADR-071). Each niche has three content types of its own: from the start, from Rising and from Influencer (two slots); `topics` in `data/actions.ts` keeps only the niche topics that suit one (ADR-101). All but Quick Change and Mystery Box are built on the shared `kit.js`; a round is at most 45 seconds (`ROUND_LIMIT`). Their objects are drawn with `art.js` (materials, light, textures: few big shapes, the detail inside each object; ADR-072), which also patches the package's props at run time. The Mystery Box's find is rolled once with `filmRng`, so the game shows what you get. The old wireframe games (`content.tsx`, `jobs.tsx`, `special.tsx`) are no longer played. They read the action's topic or brand.

Three different things, never confuse them: the **Studio** (main screen), **Home** (housing system: tiers, slots, pets), the **Home furniture store** (a Map destination).

The look is **Netspace Smooth** (ADR-048): `src/styles/netspace.css`, loaded last, over the older sheets; icons in `src/components/smoothIcons.ts`; plate and action colours at the end of `tokens.css`. Bright themes stay bright: use `--card`, `--surface2` and `--ink`, never a fixed dark colour. Flaunt has four tabs (Feed, Discover, Inbox with Offers, Profile) and one row, card and button size (`panels/Flaunt/Rows.tsx`, `flaunt-app.css`). Video posts play (white play button; `world/VideoPlayer.tsx`): a clip from `data/videoClips.ts` chosen from the post's context, never rolled; a video's caption follows its clip (ADR-062). Anything that throws progress away asks first (`askConfirm`). Transitions (ADR-067): screens fade, never cut; Back, X and Escape go to where a panel was opened from (`from`), with the shared `BackButton`; new motion goes in `styles/motion-front.css`, `motion-flow.css` or `motion-nav.css`, timed by `--motion-*` tokens, fading only in Reduced and instant in Off. `ui-lab/` holds design studies (Fine Pixel is kept for later) and `ui-lab/game.html`, a test page that never touches saves, and `ui-lab/minigames.html?g=<game>`, which plays one mini-game.

## Rewards and actions

- Content shows ESTIMATES only (`game/performance.ts`); results are rolled. Jobs show FIXED pay. Which estimates show depends on the Manager: only likes without one (`MANAGER_ESTIMATES`, `estimatesSeen`). Never show an outcome hint outside `estimatesSeen` (ADR-105).
- Likes after a post climb in the save itself (`game/likes.ts`): every screen reads `post.likes`, never its own animation. They bring a few followers, capped (`LIKES_PER_FOLLOWER`, `LIKES_FOLLOW_CAP`).
- Filming places open one by one (`opens` in `data/locations.ts`, `game/places.ts`); home and the park are free. Anything that picks a place for the player uses `openPlaces` or `placeOpen`.
- Several trends can run for a player with a good Manager: read them with `activeTrends`, not `state.trend`. A post rides its best match only.
- Put clothes on with `putOn` (`data/clothing.ts`): a dress takes the place of top and bottom.
- The composer has two steps: type (row click = customise; Auto-post on the right) → customise, ending in one CREATE button. The Studio shows the post preview. v0.9: customise works like a camera app (`panels/Action/ShootTools.tsx`, `shoot.css`): a row of tools (Place, Pose, Face, Vibe, Outfit, and Topic, Sound, Offer or Niche when used; videos and collabs have one tool of their own instead of Pose and Face, e.g. Format or Stream: `data/contentMoves.ts`, ADR-096) opens one tray of pictures at a time, a meter shows the trend match, and the dice picks for you. No drop-downs or cycling words: new choices are pictures (`PlacePic` for places, `LookThumb` for the character; a new place needs its picture from `scripts/scene/gen_place_pics.cjs`). The expression is per post; the place gives three captions, one per tone, and picking one picks the tone (`data/captions.ts`, ADR-050). Trends are never a setting: `trendCompat` reads the outfit's styles (or topic), place and pose, and anything that fits today's trend shows its #tag. Trends run once a week for three days (`TREND_TIMING`, ADR-078), the first on Day 5; Days 1–2 show only Brian's tutorial (`FIRST_DAYS`, ADR-076).
- Lists of actions show what can be done now first. Content of another niche is hidden (ADR-096). Any other locked action is never removed from its list: it stays, darkened, with a lock and its reason (`contentLock` in `game/selectors.ts`); if the player can sort it out now, tapping it goes there (ADR-079).
- Auto-post picks a random place, look and tool each time, never something that raises Heat (`game/autoPost.ts`, ADR-096).
- A pop-up card is placed once and never moves (`flow/steadyCard.ts`, ADR-095). Don't centre it again when its content changes.
- Goals pay the moment they are reached (`settleGoals`, run by `updateState`, ADR-097).
- A new game opens a part at a time (ADR-106). Parts and their explanations: `data/features.ts`; when they open: `config/openingConfig.ts`; checks: `partOpen(state, id)` and `closedBy(state, place)` in `game/features.ts`. A new screen, shop or system needs a part (or belongs to one), and nothing may arrive for a closed part. No `progress.opened` in a save means everything is open.
- Something new is explained once where it first happens, told like Brian's tutorial (dark, red ring, his bubble): `useFirstTime(id)`, words and `data-tut` targets in `data/story/firstTimes.ts` (ADR-098, ADR-103).
- Career goals go in stages that introduce the game part by part (`data/goals.ts`); show progress with `GoalBar`. Early money is tuned with `npm run simulate:start` (ADR-103).
- Every icon or number that isn't obvious has a `title` or `data-tip`: `PopTips` shows it on hover, tap or hold, and `data/glossary.ts` adds what it means (ADR-099).
- Pictures in `public/shops` and `public/places` come in one pack; show them through `picture(url)` or `shopUrl` (`utils/picturePack.ts`, ADR-100).
- Locked items use `<LockOverlay why="…" />` on a `lockable` parent: greyed layer, centred lock, short requirement; never shift the layout.
- Every action uses `components/ActionButtons`: Manual (primary) with Automatic directly below, labelled only "Reduced rewards".
- Past choices come back: a choice leaves a `flag`, and `data/callbacks.ts` says which card it brings and when (the card's `because` line says why). Days 12 to 20 follow one planned story, the Flaunties (`data/flaunties.ts`; ADR-078).
- Everyday jobs grow with the tier (`data/jobGrades.ts`); show a job's name with `jobTitle` and its place with `jobPlace`, never `job.name` alone. A job must always pay more than its slots' living costs (a test checks). Cutscenes never read the Motion setting: they always play in full (ADR-082).
- Off-screen canvases: one per picture, never shared within a frame (`world/scratch.ts`, ADR-085); iPhones copy a canvas late, so a shared one shows the wrong picture.
- Cutscene backgrounds are the game's own places: build them with `backdrop()` (`story/cinema/moments/backdrops.ts`) from a location id or a home number, never a newly painted copy of a place the game already has. Draw anything that walks inside `gliding()`, and anything pinned to the world in a card's overlay inside `near()`, or it shakes against the camera (ADR-083).
- Gaming topics have a pixel game screen each in `panels/Action/topicArt.ts`; a new gaming topic needs one (a test checks).
- A hangout always asks the player something: a moment, or else a talk (`data/hangoutTalks.ts`). Hangout moments are in `data/hangoutMoments.ts`: a person's temperament decides how a reaction lands, never the single choice. The tally's Tomorrow strip (`game/tomorrow.ts`) shows only things that are really coming (ADR-080).
- Favours are in `data/favours.ts` (who offers what, the words) and `game/favours.ts` (the rules): a favour opens an option, never a permanent bonus, and every new person needs one in `PERSON_FAVOUR` (ADR-086).
- An accepted request is a quest: its status shows in the Inbox, in Goals and in the Studio (`game/quests.ts`). Ad contracts open at 1,000 followers (`data/adContracts.ts`). The Tiers panel shows each tier and its most famous person (`data/tierStars.ts`). Most days something small waits in town (`data/townFinds.ts`). All ADR-104.
- New Game never shows or overwrites the old save until Start Day 1 (`setAsideGame`, `beginSaving` in `game/save.ts`).
- Tier, Heat, reach and rarity words stay English in Indonesian too (`text/terms.ts`).
- What each time of day is good at, and what an action leaves for the next slot, are in `data/slots.ts` (words), `config/slotConfig.ts` (numbers) and `game/slots.ts` (rules). Every new job needs an item in `JOB_ITEM` (ADR-087).
- Planned events (ADR-118): dates in `config/calendarConfig.ts`, cards by pool in `data/calendar/`, the pick in `game/calendarDays.ts`. Money on them is `pay` (days of income at the tier), never a fixed sum. Keep enough cards for every tier and the gaps between dates (tests check).
- Character Stories (ADR-119): one file per group in `data/characters/` (helpers in `kit.ts`), pacing in `config/characterStoryConfig.ts`, the morning's pick in `game/characterStories.ts`, progress in `social.stories`. An ending sets the flag `char:<story>:<ending>`, which later Chapters read. Only these stories change how things stand with somebody (`setStance`). `npm run simulate:stories` shows when each part plays.
- Pets (ADR-122): only from the Van. Rules in `game/pets.ts`, numbers in `config/petConfig.ts`, personalities and lines in `data/pets.ts`, cards in `data/petEvents.ts` (`{pet}` is its name; write nothing only one species could do). Only `homePet` (the first, in a home with room) counts. Personalities change chances, never amounts; friendship never falls; no hunger or daily duties.
- Main Story (ADR-120, ADR-121): one file per Chapter in `data/story/chapters/` (Chapter 2's side quests in `chapter2Sides.ts`, quest tasks in `kit.ts` `TASKS`), pacing in `config/mainStoryConfig.ts` and each part's `gap`, the morning's pick, quests and closing in `game/mainStory.ts`, progress in `story.chapters`, choices in flags `story:ch<n>:<word>`. Every card, post and side quest id starts with `ch<n>-`. Only Chapters use Royale and the yacht in new cards. Every loop that plays the day must also pass the flow phase `chapter` (`continueAfterCelebration`).
- Before choosing, an event shows only what a choice costs (money, slots: `choiceCost`), never what it brings (a fine or lost pay is a result: mark it `hiddenCost`); the results come after (ADR-104).
- The profile picture (`player.avatar`) is separate from the character.
- Mark undecided things with `<Open>` from `components/Bits.tsx`. Fictional names only.
- **Less text, more visual communication (ADR-011).** Show values with `<Stat icon=… />` (fans, haters, likes, viral, heat, slot, money). Unavailable = greyed + `<Locked why=… />`. Shop items use `components/ItemCard`. Descriptions, reasons and secondary numbers go in tooltips or a `<Modal>` detail view, never as paragraphs on the main screen. Fan/hater/bot labels only where they drive a decision (moderation).

## Playtest build

Testers play on Cloudflare (the Worker `project-clout-playtest`, static files from `wrangler.jsonc`, plus `server/worker.js` for short save codes) behind Cloudflare Access, built from the `playtest` branch (`docs/PLAYTEST_HOSTING.md`, ADR-060). Never put keys or private data in the project: everything in `public/` and `src/` ends up on the web. The developer tools always show there; never hide them on playtest (only a build with `VITE_PUBLIC_RELEASE=1` does, `app/devTools.ts`).

## Stack

React 19 + TypeScript + Vite. Plain CSS with design tokens. No router, no state library, no CSS framework, no Phaser (the character uses the package runtime on a canvas). Vitest for tests. Decisions are in `docs/ARCHITECTURE_DECISIONS.md` (ADR-001 to ADR-110).

## Rules

- `src/game/`, `src/data/`, `src/config/` never import interface code (`app/`, `world/`, `daytrack/`, `hud/`, `dock/`, `panels/`, `flow/`, `components/`) and never import React.
- The interface changes game state only through functions in `src/game/commands.ts`.
- Numbers and lists live in `config/` or `data/`, never hard-coded in panels.
- **Every text the player sees is in two languages (ADR-102):** `tx('English', 'Indonesian')` from `src/text/language.ts`, side by side where it is used. Words that are also ids (slots, bands, tiers…) are shown with `term()` (`src/text/terms.ts`) and never translated in place. No rule may compare a translated text. Voices, rules and glossary: `docs/WRITING_GUIDE.md` (**simple first, ADR-109: one plain sentence, no added jokes or details**; Flaunt like real comments, people at hangouts like normal friends; Indonesian outside Flaunt neat and warm; only the people in `SAYS_GUE`, `data/personalities.ts`, say gue/lo, everyone else aku/kamu. Write shared lines with gue/lo as whole words and show them through `spoken`). Texts stored in a save (posts, comments, messages) are put in the player's language when it opens (`game/savedLanguage.ts`, ADR-110): a sentence the game builds and stores goes in `data/savedLines.ts`. Mini-game package text is swapped as it loads (`src/data/minigameText.ts`); our own games use `CT_TX(en, id)`.
- Which panels exist and where they appear is defined only in `src/app/panels.ts`.
- Colours, spacing and fonts only through `var(--token)` from `src/styles/tokens.css`.
- Container queries use `or`, never a comma list (UI packages keep reintroducing the comma form; it breaks the build).
- When the saved state changes shape, bump `SAVE_VERSION` in `game/save.ts` and add a migration.
- Naming: see README.md.
- No new dependencies without explaining why and asking first.
- Don't rewrite working code without a reason. Keep changes small; the app must run after every milestone.

## Working style

- Before a change: short plan, then wait for agreement on anything non-trivial.
- After a change: list the files touched, explain each in plain language, run `npm run build`.
- Introduce programming concepts when they first come up, briefly.
- Say which files the team can safely edit.

## Not built yet (on purpose)

Animations beyond walking, poses, phone use and video clips, the Product Reviewer niche, the Settings › Guide list, the lead's cutscenes, backend. `game/tools.ts` (Prototype tools) is for testing only. It and the `<Open>` notes always show, except in a public release (`app/devTools.ts`).
