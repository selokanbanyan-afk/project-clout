# Notes for Claude

Read this first in every session. The team (Selokan) is learning to program alongside you: act as a development partner and mentor, not an opaque service.

## Project

Clout Tycoon: a browser-based 2D pixel-art life sim about the business of attention. The full vision is in the Claude project "Selokan Asset Workshop": `docs/GAME_DESIGN_DOCUMENT.md`, `docs/SYSTEMS_DESIGN.md` and `docs/VISUAL_INTERFACE_DESIGN_BIBLE.md` (**v0.3 is current**). Where they disagree, GDD and Systems Design win over the Bible's navigation. Current stage: **interactive structural wireframe**: placeholder art, placeholder maths, no real simulation, saving or backend.

## Interface philosophy

A game screen, not a website or dashboard. Independent layers, combined only in `src/app/App.tsx`:
- `src/world/`: the **Studio**, the main screen. Objects are clickable shortcuts into the same panels their systems use: character → Style, filming spot → Map's Electronic store, furniture slot → Home (Furnish, that anchor), pet spot → Home (Pets).
- `src/daytrack/`: the day's time slots, Next action, Sleep.
- `src/profile/`: top-left badge (picture, handle, tier, niche, archetype) → Profile → Settings (with Prototype tools).
- `src/hud/`: Day + season progress, Followers, Money, Heat band with a meter. The exact Heat number appears only in Flaunt → Stats. No Energy.
- `src/dock/`: **Studio · Action · Flaunt · Map · Team** (order OPEN). No Style, Social, Upgrades, Feed or Daily Tasks tabs.
- `src/panels/`: Action (sheet), Flaunt (app window), Map (map + 4 stores), Team (focus), Style (sheet), Home (focus), Profile, Settings.
- `src/flow/`: day-flow screens driven by `flow.phase` (mini-game, result, celebration, event, moderation, moderation game, tally).

Three different things, never confuse them: the **Studio** (main screen), **Home** (housing system: tiers, slots, pets), the **Home furniture store** (a Map destination).

## Rewards and actions

- Content shows ESTIMATES only (`game/estimate.ts`); results are rolled. Jobs show FIXED pay.
- The composer has two steps: type (row click = create; Automatic on the right) → customise with a live post preview, ending in one CREATE button. Trends are never a setting: `trendMatch` reads outfit, pose and location, and anything that fits today's trend shows its #tag (ADR-012).
- Locked items use `<LockOverlay why="…" />` on a `lockable` parent: greyed layer, centred lock, short requirement; never shift the layout.
- Every action uses `components/ActionButtons`: Manual (primary) with Automatic directly below, labelled only "Reduced rewards".
- Event choices show hint arrows (▲/▼, `?`, `↻`), never exact numbers except fixed money.
- The profile picture (`player.avatar`) is separate from the character.
- Mark undecided things with `<Open>` from `components/Bits.tsx`. Fictional names only.
- **Less text, more visual communication (ADR-011).** Show values with `<Stat icon=… />` (fans, haters, likes, viral, heat, slot, money). Unavailable = greyed + `<Locked why=… />`. Shop items use `components/ItemCard`. Descriptions, reasons and secondary numbers go in tooltips or a `<Modal>` detail view, never as paragraphs on the main screen. Fan/hater/bot labels only where they drive a decision (moderation).

## Stack

React 19 + TypeScript + Vite. Plain CSS with design tokens. No router, no state library, no CSS framework. Phaser 4 is planned for the room, character and mini-games, but not installed yet. Decisions are in `docs/ARCHITECTURE_DECISIONS.md`.

## Rules

- `src/game/`, `src/data/`, `src/config/` never import interface code (`app/`, `world/`, `daytrack/`, `hud/`, `dock/`, `panels/`, `flow/`, `components/`) and never import React.
- The interface changes game state only through functions in `src/game/commands.ts`.
- Numbers and lists live in `config/` or `data/`, never hard-coded in panels.
- Which panels exist and where they appear is defined only in `src/app/panels.ts`.
- Colours, spacing and fonts only through `var(--token)` from `src/styles/tokens.css`.
- Naming: see README.md.
- No new dependencies without explaining why and asking first.
- Don't rewrite working code without a reason. Keep changes small; the app must run after every milestone.

## Working style

- Before a change: short plan, then wait for agreement on anything non-trivial.
- After a change: list the files touched, explain each in plain language, run `npm run build`.
- Introduce programming concepts when they first come up, briefly.
- Say which files the team can safely edit.

## Not built yet (on purpose)

The real economy and follower simulation (estimates and rolls are placeholder maths following SD's shape), reputation drift, real mini-games (Phaser), moving home, where pets/niche items are bought, real recruiting, saving, backend. `game/tools.ts` (Prototype tools) is wireframe-only and will be removed.
