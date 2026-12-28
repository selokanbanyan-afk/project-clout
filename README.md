# Clout Tycoon

*Working title* · a game by **Selokan**

A browser-based, 2D pixel-art life sim about **the business of attention**. You start as a nobody with a cracked phone in your best friend's spare room above a bakery and grow into an internet star, one decision at a time. Haters are part of your audience: drama works, and the question is never just *"how do I grow?"* but *"what kind of creator am I willing to become to grow?"*

> **Attention is currency.**

This repository holds the **gameplay prototype** (now **v0.8**): a playable build that follows the game's design documents (GDD, Systems Design and the Visual Bible, v0.7). It has its real interface (Netspace Smooth, ten themes), the Neon Editorial characters, moving homes and 33 drawn places, 21 pets, and post pictures captured from the scenes; store item pictures are still placeholders. It is the baseline the finished game will be built on, not an early version of the finished game.

---

## Contents

- [The game in brief](#the-game-in-brief)
- [What the prototype does today](#what-the-prototype-does-today)
- [Running it](#running-it)
- [How the screen is built](#how-the-screen-is-built)
- [Map of the project](#map-of-the-project)
- [Rules that keep the code flexible](#rules-that-keep-the-code-flexible)
- [Where you can experiment](#where-you-can-experiment)
- [Design documents](#design-documents)
- [Not built yet](#not-built-yet)
- [Team](#team)

---

## The game in brief

Summarised from the [Game Design Document v0.5](docs/GAME_DESIGN_DOCUMENT.md).

### The four pillars

| Pillar | What it means |
|---|---|
| **Numbers go up, satisfyingly** | Likes pile up, counters roll, tiers unlock with fanfare. Growth is earned, not rushed. |
| **Your reputation shapes your path** | Your share of haters becomes your reputation, and it opens and closes doors. There is no single right way to play. |
| **Bite-sized days** | One in-game day is a complete session of a few minutes. |
| **Your look and your setup tell your story** | Outfits, gear, furniture and homes are visible progress in the Studio. |

### The core loop

```
Choose the next action ─► Perform it (automatic or manual mini-game) ─► See it land on Flaunt
        ▲                                                                       │
        │                                                               Resolve events
        │                                                                       │
   Grow: stores, Home, Team ◄─ End the day: expenses, household tax, tally, save ◄┘
```

Each day has four time slots (**Morning, Afternoon, Evening, Night**), spent one decision at a time. There is no Energy: the pressures are **time** and **money**.

### Systems at a glance

- **Actions:** content creation (photos, short videos, livestreams, collabs, brand deals, unboxings and each niche's own post), jobs, night moderation and special actions. Every action can resolve **automatically** for reduced rewards, or **manually** through one of **mini-games, one for almost every action** scored from zero to three stars (some from the mini-game package in `public/minigames/`, ADR-061; the rest our own, `public/minigames-ct/`).
- **The composer:** caption tone (wholesome, neutral, spicy), pose, shooting location, Sound and partner, with an estimate before you commit. Today's trend is never chosen; the game scores the match from main tag (60%), place (20%) and pose (20%).
- **Flaunt:** the game's own, fictional social media app. Posts, likes that climb through the day, going viral, a rival for every niche, other creators and rapport, brand offers and contracts.
- **Audience and reputation:** followers are fans plus haters. Five reputation bands (Beloved, Relatable, Controversial, Infamous, Notorious) by hater share, moving slowly.
- **Heat:** short-term trouble from 0 to 100, in four bands and four trouble types (Outrage, Legal, Obsession, Burnout). At 100, a comic **Meltdown** plays.
- **Events:** scheduled, stat-triggered and chance events, plus job and content events. Always a careful choice and a tempting one.
- **Money:** income follows fame (jobs, shout-outs, contracts, ad revenue); living costs rise steeply with tier, plus a nightly household tax. Debt has a ladder of consequences and a one-time lifeline.
- **Progression:** follower tiers from Nobody (0) to Icon (10M) and beyond, with a **Goals** layer between them. Target: at least 50 hours to reach Icon.
- **Niches:** Fashion, Travel, Gaming, Sport and Comedy are playable; Product Reviewer is designed. Secondary niche from the end of year 1, rebrand from the end of year 2.
- **Upgrades and stores:** eight equipment tiers in four lines, 22 homes at the Real-Estate Office, furniture that raises post quality, Studio sets, and the Yin and Yang Van (mystery boxes sold by twin cats). In-game money only.
- **Team:** a Moderator (from Rising), an Editor and a Manager, hired from weekly candidates and paid weekly.
- **Characters:** a modular pixel-art kit posed by a 2D skeletal rig (45 poses, 13 expressions, an idle and a phone-use animation), made in the character creator; eight starting traits; outfits are content.

---

## What the prototype does today

The prototype was built in milestones. Each is recorded in [`docs/ARCHITECTURE_DECISIONS.md`](docs/ARCHITECTURE_DECISIONS.md) (ADR-001 to ADR-105).

| Milestone | What it added |
|---|---|
| Wireframe (ADR-007 to ADR-012) | The game screen's layers, the five-item navigation, the two-step composer |
| M1 Content Creation (ADR-013) | One performance model for every post; estimates; shooting locations |
| M2 Daily Schedule (ADR-014) | Living costs per slot, night moderation from the day's comments, the debt ladder |
| M3 Flaunt (ADR-015) | A feed generated from game state; a rival and creators that track the player |
| M4 Events and Reputation (ADR-016) | One event engine, five reputation bands, Meltdowns, job and content events |
| M5 Economy and Progression (ADR-017) | Fame-based income, contracts, household tax, the Real-Estate Office, staff tiers |
| M6 Adoption (ADR-018, ADR-019) | Saves, traits, five niches, 20 mini-games, the Goals layer, niche posts and trends |
| M7 Studio, Home and Stores (ADR-020) | Studio sets, furniture ceilings, clothing grades, brand pieces, Van Specials |
| Trends and Team passes (ADR-021, ADR-022) | Bandwagoning; Moderators from Rising, starting with bots |
| M9 Interface, v0.6 (ADR-023 to ADR-027) | The E · Y2K Netspace interface: browser bar, status row, wide Studio, side column with notification cards, panels that take the place of what they replace, motion |
| M10 Character (ADR-028, ADR-029) | The rigged character in the Studio, Style and the profile picture; the step-by-step character creator |
| Themes (ADR-030 to ADR-032) | Ten themes, eight of them animated scenes; calls to action that stand out in every theme |
| M10 expansion (ADR-033) | Character v0.6 (all face, makeup and hair options); idle and phone-use animations; the Studio as the post preview with pose and expression; a Legwear slot and 139 new pieces; trends about twice a month |
| M11 Social, v0.7 (ADR-034 to ADR-037) | People, bonds and follows; Discover and profiles; the Inbox; hangouts, the Best Friend's story and romance |
| M12 Neon Editorial (ADR-038 to ADR-048) | The Neon rig for every character; moving homes and places with walking; looks and wardrobe in the Neon format; Netspace Smooth and the four-tab Flaunt |
| M13 Homes and captures, v0.8 (ADR-049 to ADR-054) | Preview 12's homes (SD 7.3 slots, built-in furniture, 21 pets, window views); three captions per place, one per tone; post pictures captured from the scene, with place tags; the hangout scene's light fixed; the isometric town Map with seasons and holidays; Home customisation by tier; creators' captions follow their place |

**Saving:** the game autosaves after every change, keeps a morning backup, and offers 8-character save codes for playing on another device (Settings → Saves; `server/worker.js` keeps those saves for 90 days, ADR-105). Old saves are migrated to the current save version.

**Where you start:** the game opens on **Maya's Day 6 demo** so there is something to look at. Settings → *New game* opens the character creator and starts on Day 1, and Settings → *Prototype tools* jumps to events, tiers, paydays, debt or a Heat band.

> Location and room art, most item pictures, names, numbers and event text are **placeholders**. Balance values live in `src/config/` and are tuned through simulation, not final.

---

## Running it

### One-time setup (Mac)

1. **Install Node.js** (the LTS version) from <https://nodejs.org>.
2. **Get the code:**
   ```
   git clone https://github.com/selokanbanyan-afk/project-clout.git
   cd project-clout
   ```
3. **Install the packages** (React, Vite, TypeScript and the test tools go into `node_modules/`):
   ```
   npm install
   ```

### Every day

```
npm run dev
```

Open the address it prints (usually <http://localhost:5173>). The browser updates by itself when you save a file. Press **Ctrl + C** in Terminal to stop.

### All commands

| Command | What it does |
|---|---|
| `npm run dev` | Runs the game locally while you work |
| `npm run typecheck` | Checks the whole project for TypeScript mistakes |
| `npm run build` | Typecheck, then builds the publishable version in `dist/` |
| `npm run preview` | Serves the built version from `dist/` |

The web playtest build (for testers) is described in `docs/PLAYTEST_HOSTING.md`.
| `npm test` | Runs the game-rule tests (Vitest) |
| `npm run simulate` | Checks the content model against the likes table and pacing targets (`-- --fit` re-fits the calibration) |
| `npm run simulate:events` | Simulates a year of events for strong, typical and reckless players |
| `npm run simulate:economy` | Simulates four years of the full economy for a range of play styles |
| `npm run simulate:start` | Plays the first month as seven kinds of new players: money, goals and the day they can move out |
| `npm run simulate:styles` | Compares twelve ways of playing over whole careers, to see if one wins too easily |

**Stack:** React 19 + TypeScript + Vite, plain CSS with design tokens, Vitest for tests, tsx for the simulation scripts. No router, no state library, no backend. The character is drawn by the character package's own runtime (`src/character/rig6.js`) on a canvas; Phaser is not used (ADR-033).

---

## How the screen is built

The game screen is a set of independent layers stacked on top of each other (wide-screen layout shown):

```
 ┌──────────────────────────────────────────────────────────────────┐
 │ Clout Tycoon  [ flaunt.net / maya.makes / Studio ]  Theme Settings │  ← src/shell/ (browser bar)
 │ [▣ @handle] [Day 6] [Followers] [Cash] [Heat]              [Goals] │  ← src/shell/ (status row)
 │ ┌─────────── Studio ───────────────┐  ┌ Today ──────┐              │
 │ │  the character (idles; on the    │  │ ● Morning   │  ← src/daytrack/ (side column
 │ │  phone while Action is open;     │  │ [Next action]│    with notification cards)
 │ │  the post preview while composing)│  └─────────────┘              │
 │ └──────────────────────────────────┘  a panel takes this column    │  ← src/world/, src/panels/
 │      ( Studio   Action   Flaunt   Map   Team )                     │  ← src/dock/
 └──────────────────────────────────────────────────────────────────┘
   + day-flow screens on top when something happens                    ← src/flow/
```

- **Shell** (`src/shell/`): the browser bar, the status row (profile chip, day, Followers, Cash, Heat, Goals) and their popovers; on phones, the status row and the Menu.
- **Studio** (`src/world/`): the character on a stage. It idles, uses the phone while Action is open, and becomes the post preview (location backdrop, pose and expression) while the composer is open. Clicking the character opens Style.
- **Side column** (`src/daytrack/`): the four slots, Next action and Sleep, and notification cards (trend, next goal, events, offers).
- **Navigation** (`src/dock/`): Studio · Action · Flaunt · Map · Team.
- **Panels** (`src/panels/`): a **sheet** (Action, Style, Profile, Settings, Goals, Appearance) takes the side column; a full screen (Flaunt, the Map and its places, Team, Home, the creator) takes everything between the browser bar and the navigation.
- **Flow** (`src/flow/`): mini-games, results, celebrations, milestones, events, night moderation and the daily tally, driven by `flow.phase`.

Only `src/app/App.tsx` puts the layers together. Layout follows the game box's size (container queries), from phones to wide monitors.

### A day in code terms

The day flow lives in `src/game/commands.ts`:

```
Morning: trend of the day, brand answers, scheduled events, weekly specials
idle ──(Action panel)──► mini-game (manual) or straight on (automatic)
  ▲                                       │
  │                                       ▼
  │      result ──► celebration / milestone ──► event check (at most 3 a day)
  └──── next slot ◄────────────────────────────────┘
        Night: moderation (manual, automatic, a Moderator, or skipped)
        ──► costs, household tax, wages, Heat cooling, reputation drift ──► tally ──► next day
```

---

## Map of the project

```
.
├── index.html            The page that loads the game
├── package.json          Scripts and dependencies
├── server/worker.js      The only server code: keeps saves behind short codes
├── vite.config.ts        Build settings (rarely touched)
├── tsconfig.json         TypeScript settings
├── CLAUDE.md             Working notes for AI-assisted development sessions
├── docs/
│   ├── GAME_DESIGN_DOCUMENT.md      The vision (v0.5)
│   └── ARCHITECTURE_DECISIONS.md    ADR-001 to ADR-105
├── scripts/              Simulations (content model, events, economy); scripts/character/ installs the
│                         character package and generates the clothing catalogue
├── art-source/           Editable source art (.aseprite) will live here
├── public/audio/music/   The game's music (made by scripts/audio/prepare_music.py; docs/MUSIC_TRACKS.md)
├── public/assets/        character/ (the Character v0.6 atlases, rig, poses and clips) and ui/ (fonts,
│                         icon sheets, theme scenes and tiles)
└── src/
    ├── main.tsx          Starting point
    ├── app/              Puts the layers together; the list of panels (panels.ts)
    ├── world/            The Studio and the placeholder location backdrops
    ├── shell/            Browser bar, status row, popovers, phone Menu
    ├── character/        Draws and animates the character (rig6.js is the package's runtime, unchanged)
    ├── daytrack/         The side column: the day and notification cards
    ├── dock/             The navigation
    ├── panels/           PanelFrame + Action, Flaunt, Map (five places), Team, Style, Home, Goals, Profile,
    │                     Settings, Appearance, Cash breakdown and the character Creator
    ├── audio/            Sound and music: the engine, the cue rules, the music player and which track plays where
    ├── flow/             Day-flow screens and the mini-games (flow/minigames/; the package's twelve load from public/minigames/)
    ├── story/            The title screen (M13); story cards and Brian's pop-ups to come
    ├── components/       Small reusable pieces: Button, ActionButtons, ItemCard, Modal, Icon, HeatMeter, Bits …
    ├── game/             State and rules: commands, performance, events, flaunt, progress, shopping, home, team,
    │                     staff, specials, save, selectors. Plain TypeScript, no React. Tests sit beside them (*.test.ts).
    ├── data/             Content lists: actions, events, job and content events, creators, niches, trends, traits,
    │                     goals, clothing, furniture, homes, equipment, studio sets, the Van, team, pets …
    ├── config/           Tuning values: game, content, Flaunt, events, economy
    ├── assets/ui/        Icon map, atlases, motion and lights (read as values)
    ├── styles/           tokens.css (every colour, size and font), the E interface (e2*.css, theme-e.css),
    │                     layout.css and base.css
    └── utils/            Number formatting
```

---

## Rules that keep the code flexible

1. `src/game/`, `src/data/` and `src/config/` **never import interface code** and never import React.
2. The interface changes game state **only** through command functions in `src/game/`.
3. Numbers and lists live in `config/` or `data/`, never hard-coded in panels.
4. Which panels exist, and where they appear, is defined only in `src/app/panels.ts`.
5. Colours, spacing and fonts come only from `var(--token)` in `src/styles/tokens.css`.
6. Fictional names only: no real people, platforms or brands.

```
config/ + data/  →  game/store.ts  →  app/useGameState.ts  →  HUD, day track, panels and flow show it
                         ↑
        interface calls game/ commands (startAction, buyClothing, placeItem, hire, …)
```

### Naming conventions

| Thing | Style | Example |
|---|---|---|
| Components and their files | PascalCase | `Button.tsx`, `ActionPanel` |
| Functions and variables | camelCase | `startAction`, `slotsLeft` |
| Fixed lists and settings | UPPER_SNAKE_CASE | `DAY_SLOTS`, `SAVE_VERSION` |
| Ids inside data | kebab-case | `'short-video'`, `'factory'` |
| CSS classes | `block__part--variant` | `dock__button`, `panel-frame--sheet` |

---

## Where you can experiment

**Safe: change freely and watch the browser update**

- `src/styles/tokens.css`: colours, spacing, sizes and fonts for every theme.
- `src/config/*.ts`: tuning values (living costs, tiers, bands, trend bonus, event rates, wages …).
- `src/data/*.ts`: jobs, content types, events, creators, brands, clothing, furniture, homes, equipment, Van boxes and more. Also the composer's pose families (`look.ts`), the captions for each place and tone (`captions.ts`), where other creators shoot, their caption tone and the place hashtags (`postScenes.ts`), Home customisation (`homes.ts`, end of the file), pets (`pets.ts`) and the character options (`character.ts`).
- `src/config/audioConfig.ts`: every sound effect as a few notes (pitch, length, loudness), and each music track's volume (`gain`). Change a number, reload, tap.
- `src/audio/musicContext.ts`: which music plays where (title, Studio day and night, town, events).
- `TREND_TIMING` in `src/config/contentConfig.ts`: how often trends run and for how long.
- New clothing prices and grades: edit `scripts/character/gen_kit_catalog.py` and re-run it (it writes `src/data/kitCatalog.ts`).
- `HOLIDAYS` near the top of `src/panels/Map/town-map/town-map.js`: which calendar days the town shows a holiday look (the only lines of that file meant to be edited).
- `src/styles/netspace.css` (the overall look) and `src/panels/Flaunt/flaunt-app.css` (Flaunt's sizes, at the top).
- `src/app/panels.ts`: the navigation's order, labels, icons and presentations.
- `src/components/Icon.tsx`: every icon in one place.
- Text inside any panel or flow screen.

After changing balance values, run `npm test` and the simulations to see the effect.

**Careful: ask or read first**

`src/game/store.ts`, `src/game/commands.ts`, `src/game/types.ts`, `src/game/save.ts` (bump `SAVE_VERSION` and add a migration when the state's shape changes), `src/app/App.tsx`, `src/panels/PanelFrame.tsx`, `src/flow/FlowLayer.tsx`, and the build files.

### Adding a panel

1. Create `src/panels/Example/ExamplePanel.tsx` (copy `Settings/SettingsPanel.tsx` as a start).
2. Add `'example'` to `PanelId` in `src/app/panelTypes.ts`.
3. Add a line to `PANELS` in `src/app/panels.ts` with its label, icon, placement and presentation.

---

## Design documents

| Document | Holds | Where |
|---|---|---|
| **Game Design Document v0.7** | The vision: concept, pillars, core loop, systems in summary | Selokan's design workspace |
| **Systems Design v0.7** | Every rule, number and system; the source of truth for gameplay | Selokan's design workspace |
| **Visual & Interface Design Bible v0.7** | Art direction, characters and rig, environments, interface | Selokan's design workspace |
| **Architecture decisions** | ADR-001 to ADR-105: stack, structure and each milestone | [`docs/ARCHITECTURE_DECISIONS.md`](docs/ARCHITECTURE_DECISIONS.md) |

Where documents disagree, Systems Design wins for gameplay.

---

## Not built yet

On purpose, for now:

- **Item pictures in the stores:** clothing (cut from the character rig) and pets have pictures; furniture and equipment cards still use placeholders.
- **More animations:** jobs and other scenes don't animate yet.
- **Pets:** 21 of them live in homes, but where they are bought and what they do is still OPEN.
- **Anniversary events and the late-game deck;** milestone events (total hate, eight billion fans).
- **Product Reviewer** niche; the new niches' peak-season events and event decks.
- **Tutorial:** after the mid-testing period.
- **Backend, accounts and monetization:** none in the first release (ADR-002).
- `src/game/tools.ts` (Prototype tools) is for testing only and will be removed.

---

## Team

**Selokan** is a small, sibling-owned studio. *Clout Tycoon* is its first game.

| Role | Responsibility |
|---|---|
| Project lead | Game design, development and art direction |
| Business and partnerships | Financing and networking |
| Marketing and playtesting | Promotion, community and testing |

Development is AI-assisted, with freelance support for specialist art and audio.

*Clout Tycoon is a working title. Everything here may change through prototyping and playtesting.*
