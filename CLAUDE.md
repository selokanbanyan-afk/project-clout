# Notes for Claude

Read this first in every session. The team (Selokan) is learning to program alongside you: act as a development partner and mentor, not an opaque service.

## Project

Clout Tycoon: a browser-based 2D pixel-art life sim about the business of attention. The full vision is in the Claude project "Selokan Asset Workshop": `docs/GAME_DESIGN_DOCUMENT.md`, `docs/SYSTEMS_DESIGN.md` and `docs/VISUAL_INTERFACE_DESIGN_BIBLE.md` (**v0.5 is current**; v0.6 decisions are in the project's `claude/v0.6-decision-log.md`). Where they disagree, GDD and Systems Design win over the Bible's navigation. Current stage: **v0.6 gameplay prototype**: the full gameplay model with saves, the E · Y2K Netspace interface (ten themes) and the animated Character v0.6; environment art and most item pictures are placeholders. No backend.

## Interface philosophy

A game screen, not a website or dashboard. Independent layers, combined only in `src/app/App.tsx`:
- `src/shell/`: browser bar (address, Theme, Settings), the status row (profile chip, day, Followers, Cash, Heat, Goals) and popovers; the phone header and Menu.
- `src/world/`: the **Studio**, the main screen: the character on a stage (idle; phone use while Action is open; the post preview while the composer is open). The character opens Style; Home and Equipment are corner shortcuts.
- `src/character/`: draws the character with Character v0.6's own runtime (`rig6.js`, never edited); `CharacterView` animates it.
- `src/daytrack/`: the side column: the day's slots, Next action, Sleep, and notification cards.
- `src/dock/`: **Studio · Action · Flaunt · Map · Team**.
- `src/panels/`: sheets take the side column (Action, Style, Profile, Settings, Goals, Appearance, Cash); full screens (Flaunt, Map, Team, Home, Creator) take everything between the browser bar and the navigation.
- `src/flow/`: day-flow screens driven by `flow.phase` (mini-game, result, celebration, milestone, event, moderation, tally).

Three different things, never confuse them: the **Studio** (main screen), **Home** (housing system: tiers, slots, pets), the **Home furniture store** (a Map destination).

## Rewards and actions

- Content shows ESTIMATES only (`game/performance.ts`); results are rolled. Jobs show FIXED pay.
- The composer has two steps: type (row click = customise; Auto-post on the right) → customise, ending in one CREATE button. The Studio shows the post preview; pose families cycle on click; the expression is per post; the caption is fixed by location (ADR-033). Trends are never a setting: `trendCompat` reads the outfit's styles (or topic), place and pose, and anything that fits today's trend shows its #tag. Trends run about twice a month (`TREND_TIMING`).
- Locked items use `<LockOverlay why="…" />` on a `lockable` parent: greyed layer, centred lock, short requirement; never shift the layout.
- Every action uses `components/ActionButtons`: Manual (primary) with Automatic directly below, labelled only "Reduced rewards".
- Event choices show hint arrows (▲/▼, `?`, `↻`), never exact numbers except fixed money.
- The profile picture (`player.avatar`) is separate from the character.
- Mark undecided things with `<Open>` from `components/Bits.tsx`. Fictional names only.
- **Less text, more visual communication (ADR-011).** Show values with `<Stat icon=… />` (fans, haters, likes, viral, heat, slot, money). Unavailable = greyed + `<Locked why=… />`. Shop items use `components/ItemCard`. Descriptions, reasons and secondary numbers go in tooltips or a `<Modal>` detail view, never as paragraphs on the main screen. Fan/hater/bot labels only where they drive a decision (moderation).

## Stack

React 19 + TypeScript + Vite. Plain CSS with design tokens. No router, no state library, no CSS framework, no Phaser (the character uses the package runtime on a canvas). Vitest for tests. Decisions are in `docs/ARCHITECTURE_DECISIONS.md` (ADR-001 to ADR-033).

## Rules

- `src/game/`, `src/data/`, `src/config/` never import interface code (`app/`, `world/`, `daytrack/`, `hud/`, `dock/`, `panels/`, `flow/`, `components/`) and never import React.
- The interface changes game state only through functions in `src/game/commands.ts`.
- Numbers and lists live in `config/` or `data/`, never hard-coded in panels.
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

Environment art (rooms, shooting locations: wireframe stand-ins for now), store item pictures, animations beyond idle and phone use, pets' prices and effects, the Product Reviewer niche, the tutorial, backend. `game/tools.ts` (Prototype tools) is for testing only and will be removed.
