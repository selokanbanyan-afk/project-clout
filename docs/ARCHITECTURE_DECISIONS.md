# Architecture and Project Decisions

A short record of each important decision: what was decided, why, and what it costs. Decisions are not deleted; if one changes, a new entry replaces it and the old one is marked "Superseded".

Status values: **Accepted** (team agreed), **Proposed** (awaiting team agreement), **Superseded**.

---

## ADR-001: Technology stack
- **Status:** Accepted (Dec 10, 2026). Details confirmed in the architecture stage.
- **Decision:** TypeScript, built with Vite. Phaser 4 draws the room, the character and the mini-games. Menus and panels are HTML/CSS on top of the game canvas. Game rules live in plain TypeScript modules with no knowledge of Phaser or the page.
- **Why:**
  - TypeScript catches many mistakes before the game runs, and it's what Claude writes and explains most reliably.
  - Phaser 4 is a mature, free 2D web framework (v4.2.1, July 2026), and it ships skill files written for AI coding agents.
  - HTML/CSS is the most flexible way to build a menu-heavy, responsive interface.
  - Keeping rules separate makes them testable without graphics, and easier for a beginner to read.
- **Rejected alternatives:** Godot (web export limited to WebGL 2 with the Compatibility renderer, no C# on the web, scene files harder for AI tools to edit). Whether the menus use a UI framework is decided in the architecture stage.
- **Cost:** two worlds to learn (the Phaser canvas and the web page) and a clear boundary between them.

## ADR-002: No backend in the first release
- **Status:** Proposed.
- **Decision:** no server, accounts or online services. Saves are stored in the browser, with an export/import button as a backup.
- **Why:** single-player game, no purchases in the first release, nothing to synchronise.
- **Cost:** saves are lost if the player clears browser data and can't move between devices (export mitigates this). Revisit when monetization or cloud saves are planned.

## ADR-003: Day-based time with action slots
- **Status:** Accepted (Dec 10, 2026).
- **Decision:** time advances only through player actions. Each day has action slots (proposed: Morning, Afternoon, Evening, Night). Nothing happens while the game is closed.
- **Why:** simpler to build and test (tests can skip ahead many days), easier to balance, no clock cheating, creates daily planning decisions, and fits static characters.
- **Cost:** the blueprint's real-time growth and offline earnings are dropped.
- **Technical rule:** game systems react only to "an action happened" and "a day ended", so the slot structure can be tuned without touching other systems.

## ADR-004: Character art standard
- **Status:** Accepted (Dec 10, 2026).
- **Decision:** a 64-pixel design unit (as Stardew Valley uses 16x16): it sets scale and detail, and each sprite is the size it needs. Characters use the existing 64x128 modular kit. Static poses at launch, with facial expressions.
- **Why:** preserves the completed kit instead of redrawing at the blueprint's 32x32.
- **Cost:** each new pose multiplies across every clothing and hair image, so poses are added deliberately.

## ADR-005: Responsive layout
- **Status:** Accepted (Dec 10, 2026).
- **Decision:** one interface that adapts to desktop and mobile browsers; desktop first.
- **Cost:** every screen needs a narrow and a wide arrangement. Pixel art must still scale in whole-number steps to stay sharp.

## ADR-006: Interface layer and code structure
- **Status:** Accepted (Dec 10, 2026).
- **Decision:**
  - Menus and pages use **React** (with TypeScript, on Vite). No router library (the current page is a value in the app), no state-management library (a small hand-written store in `src/game/store.ts`), no CSS framework (plain CSS with design tokens in `src/styles/tokens.css`).
  - **Phaser is postponed** until the first milestone that draws the room, the character or a mini-game.
  - Folders: `app/` (shell and navigation), `pages/`, `components/`, `game/` (state and actions, no React), `data/` (lists of content), `config/` (structure and tuning values), `styles/`.
  - Rule: `game/`, `data/` and `config/` never import interface code. Pages change state only through `game/actions.ts`.
- **Why:** React has the largest ecosystem, an official Phaser template, and is what Claude explains most reliably; the team lead has some React experience. Tokens keep the final visual style swappable. Fewer libraries means fewer concepts to learn.
- **Postponed:** event system between game systems, save format, asset pipeline and atlases, testing setup, mobile-specific layouts.
- **Cost:** JSX and React hooks are new concepts; the hand-written store may be replaced if state grows complex.

## ADR-007: Game-screen interface structure
- **Status:** Accepted (Dec 10, 2026). Refines the folder layout in ADR-006.
- **Decision:** the interface is a game screen, not a website. Four independent layers, combined only in `src/app/App.tsx`:
  - **World** (`src/world/`): the persistent studio environment, always on screen. Phaser will mount here.
  - **HUD** (`src/hud/`): one compact strip with Day, Energy, Followers, Money and Heat/Reputation. Detail (fans/haters, tier) lives in Social and Profile.
  - **Dock** (`src/dock/`): bottom-centred navigation (Home, Create, Social, Activities, Style, More). It receives its items as props and knows nothing about panels.
  - **Panels** (`src/panels/`): contextual interfaces opened from the dock. Each declares a presentation: `sheet` (side panel, studio visible) or `focus` (large, studio dimmed). `PanelFrame` draws every panel's frame. Home means no panel is open.
  - One list, `src/app/panels.ts`, defines which panels exist, their icon, placement (dock or More) and presentation.
- **Why:** keeps the environment central to the experience, and lets each layer be redesigned or replaced without touching the others.
- **Replaces:** the sidebar, top stats bar and page-based layout of the first wireframe (`src/pages/` removed).
- **Postponed:** panel transitions/animation, a dedicated mobile layout (the narrow layout only avoids breaking), the final visual style.

## ADR-008: Wireframe updated for GDD v0.2 (day flow, Actions, progression)
- **Status:** Accepted (Dec 11, 2026). Builds on ADR-007.
- **Naming:** the main screen and environment stay **Studio** (team decision, Dec 11). GDD v0.2 retires the name "Studio" and calls the space Home; in the game, **Home** is the real-estate system (Upgrades → Home). The GDD should be updated to match.
- **Navigation:** dock is Studio · Actions · Social · Style · Upgrades · More. Upgrades pops up Equipment, Home and Team, each its own interface. More holds Profile and Settings. Objects in the Studio are clickable shortcuts (character → Style, equipment → Equipment, furniture/pet → Home).
- **Day flow:** a new layer, `src/flow/`, shows the steps of a day (mini-game, result, event, night moderation, tally). It is driven by `flow.phase` in the game state, not by the dock. `src/daytrack/` shows the slots and the Next action and Sleep buttons. `game/actions.ts` became `game/commands.ts` (to avoid confusion with game "actions").
- **Removed:** Energy, plan-ahead slots, daily tasks, the Create and Activities panels (merged into Actions), the generic Upgrades panel.
- **Placeholders:** results and event outcomes are fixed numbers in `data/`; events use simple triggers (scheduled by day, chance every two days, stat when money < 0) with priority ordering and a waiting queue for delayed events; living costs per slot and nightly home/equipment costs are deducted. Buying, recruiting, moving and reputation drift are not built.
- **Postponed:** real formulas and event selection, debt consequences, saving, real mini-games, a dedicated mobile layout (on phones the day track still covers part of the Studio).

## ADR-009: Profile badge, reward estimates, 8 home tiers
- **Status:** Accepted (Dec 11, 2026). Builds on ADR-008.
- **Profile:** a top-left profile badge (`src/profile/`), following the initial draft: square profile picture, handle, tier tag, niche. It opens Profile, which has Edit profile (picture and handle) and the way to Settings. The More tab is removed; the dock is Studio · Actions · Social · Style · Upgrades.
- **Profile picture:** `player.avatar` is either the character (default; a portrait drawn from the character later), a preset, or an uploaded image. It is separate from the character's appearance. Uploads stay in the browser tab until saving exists.
- **Rewards:** content actions describe an *estimate* (fan range, hater range and risk level, engagement, optional fixed sponsor pay); the result is rolled inside it. Jobs, moderation and special actions have a fixed reward. Automatic earns `AUTO_REWARD_MULTIPLIER` of the full reward; manual earns by star rating (`STAR_MULTIPLIERS`). All actions share one button arrangement (`components/ActionButtons`): Manual primary, Automatic secondary directly below, labelled "Reduced rewards".
- **Home:** eight placeholder real-estate tiers, from Bedroom corner to Penthouse.
- **Studio layout:** the world is placed in the area between the top bar, the dock and the day track, with a mirrored right margin on wide screens so the room is centred on the screen and the dock; it centres in the remaining space when a side panel is open. The room is landscape (4:3), sized with container units.
- **Postponed:** what replaces the freed dock slot; how a character portrait is generated from sprite layers; the real roll (niche fit, setup, engagement, luck); a dedicated phone layout.

## ADR-010: Wireframe updated for the v0.3 documents
- **Status:** Accepted (Dec 12, 2026). Supersedes the navigation in ADR-008 and ADR-009.
- **Sources:** GDD v0.3, Systems Design v0.3, Visual & Interface Design Bible v0.3. GDD and Systems Design win where the Bible's navigation is out of date.
- **Navigation:** dock is Studio · Action · Flaunt · Map · Team (order OPEN). Style, Social and Upgrades tabs are gone. The character opens Style; the profile badge opens Profile → Settings. Studio objects open the same panels their systems use.
- **New presentations:** `app` (Flaunt, a phone-shaped window with its own Feed / My posts / Offers / Stats bar) and `map` (a drawn town with four destinations: Home furniture store, Equipment electronic store, Yin and Yang Van, Clothing Stores). A `PanelRequest` ({ id, store, tab, anchor }) lets a click open a panel at the right place.
- **State model:** Heat is four trouble sub-totals (0–100 overall, four bands); a 112-day calendar; wardrobe (owned / equipped / saved outfits); placed furniture on fixed anchors plus storage; equipment tiers per line; Van boxes, pity counters, tokens and collection; a Flaunt feed with likes, rapport and brand offers; an event queue with priorities, max 3 a day and booked follow-ups.
- **Estimates:** `game/estimate.ts` follows Systems Design's shape (niche affinity, trend, tone, risky extras, viral chances with caps). Numbers are placeholders.
- **Demo start:** the prototype opens on Maya's Day 6 so every screen has content; "New creator" starts at Day 1.
- **Prototype tools** (Settings): shortcuts to events, tier-ups, Summer 1, payday, debt and Heat bands. `game/tools.ts`, wireframe only.
- **Retired:** Social, Equipment, Actions (plural) panels; data/posts, notifications, wardrobe. Files that can't be deleted on the team's machine are left as "safe to delete" stubs.
- **OPEN:** dock order; map layout and travel time; where a home move is bought; where pets, niche items and signature pieces are sold; how Team recruiting, wages and management work; whether looks can change after creation; the six unnamed wardrobe slots; whether Clothing Stores is one shop or several; reputation band boundaries; commenting on others' posts; whether shopping uses a slot.

## ADR-011: Simplification pass (less text, more visual communication)
- **Status:** Accepted (Dec 12, 2026). Builds on ADR-010; layout, navigation and mechanics unchanged.
- **Principle:** main screens show what the player can do, what it costs and the likely outcome at a glance. Secondary information moves into tooltips and click-to-open detail views (`components/Modal`).
- **Icon language** (placeholder icons in `components/Icon.tsx`, shown with `<Stat>` from `components/Bits.tsx`): fans 🙂, haters 🙁, likes ♥, viral ⚡, Heat 🔥, slots ◷, money $, views 👁, lock, star (tokens). Each value has a tooltip with its full name.
- **Shared pieces:** `<Stat>`, `<Locked>`, `<Portrait>` (forward-facing placeholder), `components/ItemCard` (shop cards: picture, name, price, owned/locked state, Buy; details on click), `<Facts>` (label → value list for detail views). `<Open>` now collapses to an OPEN tag that expands on click.
- **Unavailable things** are greyed with a lock icon; the reason shows on hover and in the detail view, not as body text.
- **Fan / hater / bot labels** appear only where the distinction drives a decision (the moderation mini-game and its prompt tooltip). Elsewhere comments show the handle only.
- **Screens:** Action (compact composer, one-row estimate, job cards with big pay), stores and the Van (card grids; box rewards, guarantees and counters in box details; odds bar stays visible), Team (portrait cards, details on click), Map (no player marker: travel is instant), plus trims across Flaunt, Home, Style, Profile, day track, Studio labels and flow screens. Manual's button no longer names the mini-game (tooltip only).

## ADR-012: Composer in two steps, trends from choices, shooting locations, lock overlay, Team by role
- **Status:** Accepted (Dec 12, 2026). Builds on ADR-011.
- **Content, step 1:** only the content types. Each row has Manual (primary: opens step 2) and Automatic ("Reduced rewards": posts at once with default settings, skipping step 2; `DEFAULT_OPTIONS` in `game/commands.ts`). No new automatic bonuses or penalties.
- **Content, step 2:** the post preview (`panels/Action/PostPreview.tsx`: content type, outfit, pose, location, caption, trend match; redraws on every change), then tone, pose, location, sound and offer (only those the type uses), the estimate, and Manual / Automatic.
- **Trends are no longer a setting.** `selectors.trendMatch` works out the match from the outfit's style and the location's trend fit; matching on either applies the existing trend bonus. The current trend shows as context with ✓/✗ for Outfit and Location. How a match on both should compare to one is OPEN.
- **Shooting locations** (`data/locations.ts`) replace the location-tag and landmark extras: Home, Park, Thrift shop, City street, Landmark. City street and Landmark carry the old extras' exact values (reach, Heat, risk tags); Park and Thrift shop only show the trend-fit idea. The list, trend fits and any "safe spot lowers risk" effect are OPEN. The music extra stays as a Sound toggle. `ComposerOptions` is now { tone, pose, location, music, offerId }.
- **Locked look:** `<LockOverlay>` (Bits) puts a muted layer over the item with a centred lock and a short requirement; it never changes the item's size. Used on shop items, content types, jobs, special actions and brand offers.
- **Team:** three sections, always Managers → Editors → Moderators, each with its people and a compact Recruit button in its header; Recruit opens recruitment filtered to that role. The Team panel shrinks to its content.
- **Revision (same day):** Step 1 rows open step 2 when clicked and keep only Automatic ("Reduced rewards") on the right. Step 2 ends with one **CREATE** button (the manual version, plays the mini-game); no Automatic there. Every content type now has a pose. The pose also counts towards the trend match (placeholder `POSE_TREND_FIT` in `data/look.ts`), and any outfit, pose or location that fits today's trend shows the trend's #tag (`.trend-tag`). Full-screen panels (focus, app, map) now sit on a solid backdrop that hides the Studio; side sheets (Action, Style, Profile, Settings) keep it visible.
- **Revision 2:** the Team panel is full height again; the three role sections share it, each showing its staff and a dashed "open position" card that opens recruitment for that role. On desktop the Action sheet opens in front of the Studio (still on the right) without moving it; other sheets (Style, Profile, Settings) still make room. `App.tsx` exposes `data-panel` for this.

## ADR-013: Milestone 1, Content Creation Gameplay (one performance model, Perfect Shot)
- **Status:** Accepted (Dec 13, 2026). Builds on ADR-012. Decisions D-01 to D-14 are in the milestone doc and the project's `claude/v0.4-decision-log.md` (input for GDD and SD v0.4).
- **One model:** `game/performance.ts` replaces `game/estimate.ts`. `assessPost(state, contentId, options, mode)` is deterministic and returns the estimate (ranges for the mode, reach-level chances, Heat entries, tags, factor list); `rollPost(…, rng)` rolls the result from the same numbers, so an Ordinary result always lands inside the estimate of its mode. Randomness enters only through `game/rng.ts` (`seededRng` for tests and the simulation).
- **Shape (SD 2.3, 4.5):** likes = follower part (fans × follower reach × fan like rate) + discovery part (base × affinity × equipment × outfit grade × repetition × trend × location); content, tone, sound, the Automatic or star share, engagement and luck act on the whole post. New followers come from the discovery part. One reach level is rolled per post with all SD 2.4 modifiers (Mega included); Viral and Mega followers are a capped multiple of the ordinary gain.
- **Config:** every tuning value is in `config/contentConfig.ts`; `gameConfig.ts` re-exports the reward shares for jobs. Values marked OPEN are rules the documents don't define (trend combination, location numbers, grade values, comment ratios, Viral follower multiples). `CALIBRATION` is fitted by `npm run simulate -- --fit`.
- **Trend (D-02):** `trendCompat` from content type (`TREND_CONTENT`), outfit style and location; poses are cosmetic (`POSE_TREND_FIT` and `selectors.trendMatch` removed). The bonus shrinks by trend day and on a repeat within 7 days.
- **Locations (D-03):** `data/locations.ts` holds each location's reach, trend relevance, Heat with its trouble type, and risk tag. Each Heat rise is applied under its own trouble type.
- **Engagement (D-05):** measured from the last 7 days of player posts (`engagementSample` stored on each post; same-type runs and repeated outfits lower it), clamped ×0.7–×1.5, refreshed after each post and each Morning. Posts get an estimated `commentCount`.
- **Modes (D-01, D-04, D-07):** content cards show the Automatic estimate and keep Automatic (defaults Neutral · Stand · Home); clicking a card opens the composer with the Manual estimate (1★–3★ range) and a "Why" list. Short video is Automatic only (`manual: false`).
- **Perfect Shot:** `flow/screens/PerfectShot.tsx` (React and CSS): one tap on a sweeping marker; distance from the frame sets 1–3★; same `finishMiniGame(stars)` contract. Used for photo and gifted posts; other actions keep the placeholder star picker.
- **Flaunt:** posts store mode, stars, location, factor breakdown, Heat entries and outfit; My posts shows "Why it did this"; Stats shows measured engagement. Popular-or-better posts gain likes and a few followers for two more Mornings (Still trending). Comments show handles only (D-11).
- **Tests and tools:** Vitest (`npm test`, `src/game/performance.test.ts`: 20 tests on the spec's invariants and decisions); `npm run simulate` (`scripts/simulate.ts`, run with tsx) prints SD 2.3's likes table and SD 3.5's pace for three play styles.

## ADR-014: Milestone 2, Daily Schedule and Time Slots
- **Status:** Accepted (Dec 13, 2026). Builds on ADR-013. Defaults T-01 to T-08 are in the Milestone 2 doc and the v0.4 Decision Log, pending team confirmation.
- **One path for every action:** content, jobs, specials and both moderation modes go through `resolveAction` in `game/commands.ts`: slots spent, each slot's living cost taken, logged, then the after-action check. Manual moderation now runs the same checks as Automatic. `startAction` refuses an action that needs more slots than are left, or when the day flow isn't idle.
- **Living costs per day (T-01):** `day.slotsCharged` counts paid slots; the end-of-day check charges the ones that passed unused.
- **End-of-day check (SD 9.4):** settles once (unpaid living costs, upkeep, weekly bills on day 7, Heat −4, final likes), rolls the skip-moderation risk (T-02, event `unmoderated`), runs `debtCheck`, then plays at most one queued event before the tally (`day.endEventShown`); the rest wait for Morning.
- **Debt (SD 8.4, T-05):** `player.debt` = { since, lastLifelineDay, assetTurn }. `DEBT` in `config/gameConfig.ts`. Events `bills-overdue` (once per spell), `lifeline` (choices filtered by `choiceAvailable`: reputation plus new `heatMin`/`heatMax`; `hideLocked` hides the rest; `clearDebt` sets the balance to $0), `debt-asset` (`loseAsset` rotates equipment → team → pet → home).
- **Moderation (T-03):** `commentsToModerate` = today's comments only; with none, Manual isn't offered.
- **Jobs (T-04):** jobs whose mini-game is Perfect Shot or the niche's flavour play `PerfectShot`; others keep the labelled placeholder.
- **Day track:** shows today's living costs (paid of the day's total) and the day in debt.
- **Fix to Milestone 1's simulation:** equipment tiers are stored 0-based; the simulation now uses them that way and `CALIBRATION.conversion` was refitted. Best play still meets SD 3.5's days.
- **Tests:** `src/game/day.test.ts` (10 tests): a full day (1- and 2-slot actions, running out, a job, Manual moderation, costs, next Morning), backing out, sleeping early, skipping, the skip risk, Manual moderation without comments, a 10-day debt run, a rescue, the lifeline cooldown and its choice filtering.

## ADR-015: Milestone 3, Flaunt as a social layer driven by game state
- **Status:** Accepted (Dec 14, 2026). Builds on ADR-013 and ADR-014. Decisions O-01 to O-11 are in the Milestone 3 doc and the v0.4 Decision Log.
- **Feed generation:** `game/feed.ts` replaces the fixed creator post pool (`CREATOR_POST_POOL` removed). `morningFeed` (Morning hook): creators' stored followers update (`easeCreators`), the day's quota of 3–5 other-creator posts is set, the rival may post (every 1–2 days, copying a trend the player rode via `flaunt.rivalCue`), one creator posts, and overtaking the rival is checked. `afterActionFeed`: the next creator in turn posts while the quota lasts. The first day of a game gets a quota without a Morning.
- **One likes model:** `rollSidePost(followers, rng, { tone, video })` in `game/performance.ts` uses the same `ordinaryLikes` curve, luck and reach levels as the player's content, without personal factors. It is used for creator posts, event cause and outcome posts (with the choice's mood) and headlines; no feed post has a hard-coded like count.
- **State:** `flaunt.creators` (followers, last post day, caption turn), `creatorQuota`, `rivalCue`, `rivalPassed`, `brandPausedUntil`, `collab`, `collabAskedOn`. `FeedPost` gains `eventId`, `likedBy`, `partner`. `OfferStatus` gains `missed`. Creators gain `postKind` and placeholder `captions`.
- **Rapport:** `likeBacks` adds Mutual creators' likes to a new player post. `requestCollab` / `collabOdds` in `game/flaunt.ts` (decline by rapport, Heat and hater share; impossible in Danger or at 60% haters); Collab content needs an agreed partner, tags it and sets rapport to Friend.
- **Offers:** a missed due day sets `missed`, pauses the brand 28 days, costs fans and may queue `rival-took-deal` with Sasha's #ad post. Event choices gain `fanLossShare`.
- **Heat:** `applyChange` with a negative Heat and a named trouble type cools only that sub-total (liking the rival in a feud: −2 Outrage).
- **Interface:** Respond removed (O-03); post cards show "liked by"; creator profiles read stored followers and offer "Ask to collab" with the decline chance or the reason it's locked; My posts pins three; Offers shows paused brands. Config: `config/flauntConfig.ts`.
- **Tests:** `src/game/flaunt.test.ts` (12 tests). The simulation also reports the day best play passes the rival.

## ADR-016: Milestone 4, Events and Reputation (one event engine, sizes as audience shares)
- **Status:** Accepted (Dec 14, 2026). Builds on ADR-013 to ADR-015. Decisions are in the Milestone 4 doc and the v0.4 Decision Log (O-M1 to O-M12; O-M13 open).
- **Engine:** `game/events.ts` holds every event rule; `commands.ts` only calls it. Check points: `afterActionCheck` (due follow-ups → `statCheck` → `chanceCheck`), `applyEventChoice` (runs `statCheck` again), `endOfDay` (`nightTrouble` before cooling, `reputationNight` after), `morningOf` (`fadeTags`, `scheduledFor`). Priority, one event per check point and three a day are unchanged.
- **Sizes:** choices carry `size {fans, haters}` in units ±1..3; `outcomeChange` turns them into counts with `sizeToCount` (a small ▲ ≈ one day of organic growth, log-interpolated; ×2.5 / ×5; a slight spread at the top; minimums). Meltdowns use `share` (followers, haters, money). Hint chips read the sizes.
- **Rolled "?":** `rolled: { bad, unique? }` objects; `rollOutcome` picks good / bad / unique. The flow's event state gains `result` (variant, outcome text, the real change) for the card.
- **Stat lines:** Heat 25 (25% chance) / 50 / 75 with re-arm 10 below; the Meltdown family by main trouble type; first hater wave; outnumbered with re-arm; three reputation-gated state events with a 21-day cooldown. After a Meltdown, `applyChange` caps Heat at 99 until `player.meltdownCapUntil`.
- **Reputation:** `player.reputationScore` follows the hater share (15% a night); `nextBand` moves the band only 2 points past a line; band changes queue *Fall from grace* / *Redemption* and post a headline. `bandMeets` makes Notorious count as Infamous for events, jobs and offers.
- **Chance selection:** `pickChance` splits by mood (Heat band), then trouble type (sub-totals), weighted by `weight` × fresh tags; `eligible` applies tier, band, Heat band, niche, flags, repeat (`once` / `season` / days; default 14) and 3-day cast spacing. No scheduled or chance events on days 1–3 except the welcome.
- **State:** `GameState.memory` (`seen`, `seenSeason`, `castSeen`, `fired`, `tagWeights`); `booked` becomes `{ id, day }[]`; `DayTally` gains `reputationDrift` and `reputationScore`. Content actions add a `tone:` tag. `SCHEDULED` / `CHANCE_POOL` replaced by `SCHEDULE` and the event fields.
- **Content:** `data/eventLibrary.ts` (79 placeholder cards, two 3-beat stories); `data/events.ts` keeps the earlier cards, converted. Config: `config/eventsConfig.ts`.
- **Job events:** `data/jobEvents.ts` (six cards per job, `job` field). `jobCheck` runs after each shift (35%, one a day, 10-day card cooldown, not on tutorial days) before the chance check; when it queues a card, the chance roll waits for the next action. `CHANCE_EVENTS` excludes job cards; `JOB_EVENT_POOL` holds them. `pickChance` takes a pool and, for a small job pool, falls back to the other mood rather than staying empty.
- **Content events:** `data/contentEvents.ts` (5–6 cards per content type, `content` field). `contentCheck` runs after each post (25%, one a day, 10-day card cooldown, not on tutorial days), beside `jobCheck` and with the same rule: a queued card makes the chance roll wait. `CONTENT_EVENT_POOL` holds them; `CHANCE_EVENTS` excludes them.
- **Randomness:** `defaultRng` now reads `Math.random` on each call, so seeding `Math.random` reaches every roll (tests, simulation).
- **Interface:** event card shows the rolled version and real change; Flaunt Stats has a five-band reputation bar with the score marker; the tally shows the night's drift.
- **Tests and simulation:** `src/game/events.test.ts` (32 tests). `npm run simulate:events` plays seeded years through the real commands for three policies and a no-outcome baseline.

## ADR-017: Milestone 5, Economy and Progression
- **Status:** Accepted (Dec 14, 2026). Builds on ADR-013 to ADR-016. Decisions E-1 to E-16 are in the M5 audit doc and the v0.4 Decision Log.
- **Config:** `config/economyConfig.ts` holds every M5 value: monetisation threshold, fame pay exponent, ad revenue, shout-out rate, contracts, living costs by tier, tax rates by home tier, resale share, home bonuses, staff tiers, skills, wages, fees and effects. `gameConfig.LIVING_COST_PER_SLOT` moved there (by tier).
- **Income:** selectors `jobPay` (fame jobs scale from 5K), `adRevenue` (video posts only, from views), `offerPay`, `contractFee`, `contractSlots`, `activeContracts`. `resolveAction` adds ad revenue to video posts, counts Brand deal posts towards a running contract, and applies a job's `heat`. `JobDef` gains `fame` and `heat`. Four reputation jobs were added.
- **Contracts:** `OfferDef.contract {days, posts, feePerFollower}`; `OfferStatus` gains `active`; offer entries gain `startDay`, `progress`, `paid`. Accepted at Morning if a slot is free. `settleContracts` (end of day) pays the fees, and on the last night pays the bonus or ends the contract (fans lost, brand paused). Composer: Brand deal posts need a running contract; Gifted posts use one-off offers.
- **Expenses:** `livingCostPerSlot` (by tier), `getHouseholdTax` (home price + all furniture × rate), and `getWeeklyCosts` (staff wages from skill). The tally and Profile show tax.
- **Equipment:** `EquipmentLine.tiers[]` holds each line's name, price and upkeep; `EQUIPMENT_QUALITY` is shared; `EQUIPMENT_TIERS` is removed.
- **Homes:** `LISTINGS` = the 8 standard homes plus 14 variants with `blurb`, `taxRate` and `perk`; `findHome` searches all of them. `game/home.ts`: `refitRoom` (shared with the debt asset loss), `resaleValue`, `moveCost`, `moveHome`. The Map's fifth place is `panels/Map/RealEstateOffice.tsx` (`StoreId` 'realestate'); the Home panel links there. The first home has no pet slot.
- **Home bonus:** `performance.homeFactor` (placed furniture, niche and signature bonuses, capped, plus the listing perk) and the Editor's lift are discovery factors shown in "Why it did this". Furniture gains `niche` and a computed `furnitureBonus`.
- **Team:** `Owned.team` is `StaffMember[]` (`data/team.ts`). Pure rules are in `game/staff.ts` (`staffWage`, `hiringFee`, `growStaff`, `editorQuality`, `managerPay`, `moderatorNight`); commands are in `game/team.ts` (`candidatesFor` by week and open staff tier, `hireStaff` with fee, `letGo`). With a Moderator, Morning sets `day.moderation = 'staff'`: the Night is free, and the end of day applies the staff night. Staff grow each payday. The Team panel shows tier, skill/potential, wage and fee.
- **Events:** `Outcome.moneyRange` is rolled in `outcomeChange`, and hint chips show the range. New cards: four big-money events and 24 job events for the reputation jobs.
- **Tests and simulation:** `src/game/economy.test.ts` (20 tests); `npm run simulate:economy` (`scripts/simulateEconomy.ts`) plays six policies through the real commands with purchases and no money floor.

## ADR-018: Milestone 6 (v0.5), Adoption from the two-shot build
- **Status:** Accepted (Dec 15, 2026). Builds on ADR-013 to ADR-017; puts ADR-002's browser saves and export into practice. Decisions M6-01 to M6-14 are in the project's `claude/v0.5-decision-log.md`.
- **Context:** a separate build made in two prompts had finished mini-games, saves, a progression layer and more niches. v0.5 adopts its mechanics and algorithms, not its visuals.
- **State:** `PlayerStats` gains `trait`, `niche2`, `rebrand`. `GameState` gains `progress` (counters, goals, briefs, request, milestones, achievements, mastery, peak, news), `weekly` (duel, pop-up and merch weeks) and `pendingMilestone`. `FlowState` gains `'milestone'`; the `'minigame'` phase gains `started`. `ComposerOptions` gains `forNiche` and `nicheChoice`. `ActionResult` gains `score`, `twist`, `news`. `store.withDefaults` fills these into older saves.
- **Saves:** `game/save.ts`: versioned save files (`SAVE_VERSION`, `migrate`), autosave on every store change, a morning backup, save codes with a checksum. `main.tsx` calls `startSaving()`. UI: `panels/Settings/SavesSection.tsx` (also New game with niche and trait).
- **Traits:** `data/traits.ts` (`TRAITS`, `TRAIT_EFFECTS`, `traitValue`), read by selectors (job pay, living costs), helpers (`applyChange`: Outrage), performance (Spicy reach), flaunt (rapport), commands (night cooling, Night reward) and minigames (difficulty). Under Vitest a creator has no trait unless a test asks.
- **Niches:** `data/niches.ts` has five niches and `HYBRIDS`; rules in `contentConfig` (`GAMING_DONATIONS`, `TRAVEL_RULES`, `FITNESS_RULES`, `SECONDARY_NICHE`, `REBRAND`). Selectors: `contentRequirements`, `streamDonations`, `productionCost`, `nicheBrandMult`. Rivals: `feed.rivalFor(state)` replaces the single `RIVAL` everywhere the rival acts. Niche furniture is generated in `data/furniture.ts`; four niche jobs and 24 job events.
- **Mini-games:** `data/minigames.ts` (games, `ACTION_GAME`, twists, ranks); `game/minigames.ts` (`difficulty`, `twistFor` by a stable hash, `starsFor`, `recordPlay`); components in `flow/minigames/` (`kit.tsx`, `content.tsx`, `jobs.tsx`, `special.tsx`, `index.ts`, `minigames.css`). `MiniGameScreen` shows an intro then the game; `finishMiniGame(score)` takes 0–1 (a number above 1 is read as stars, for old callers). Comment Duty ends with `finishModeration(score)`. Stars are 0–3 (`STAR_SHARES`, `STAR_THRESHOLDS`). Old `PerfectShot.tsx/.css` and `ModerationGame.tsx` are SAFE TO DELETE stubs.
- **Progression:** `data/goals.ts` (goals, briefs, requests, milestones, achievements) and `game/progress.ts` (`trackAction`, `checkProgress`, `morningProgress`, `giveReward`, `bumpStat`). `resolveAction` records mastery, counters and the request, then pays progress; Morning refreshes briefs and requests. `panels/Goals/GoalsPanel.tsx`, `flow/screens/MilestoneScreen.tsx`.
- **Specials:** `game/specials.ts` (`weeklySpecials`, `specialOutcome`, `canExpand`, `canRebrand`); `SPECIALS_RULES` in `economyConfig`; `REFERENCE_DAY_INCOME` sizes pop-up, merch, brief and request pay.
- **Pacing:** `OUTCOME_SIZES.strength = 0.5`; `GAIN_CAP` and `events.capGain`, applied to event outcomes, action results and rewards.
- **Van:** `GUARANTEE` 30/120, `TOKENS_PER_DUPLICATE` and `BACK_OF_VAN_COST` changed.
- **Tests:** `src/game/m6.test.ts` (21 tests); older tests updated for 0–3 stars, half sizes and the milestone screen. Simulations pass realistic scores (0.45–0.95).
- **Consequences:** every manual action is a real mini-game; rewards depend on skill, practice and the day's twist. Balance moved: balanced play reaches Celebrity on day 405 (M5: 311). The two-shot build's art is not used anywhere.

## ADR-019: v0.5 follow-ups (Dec 15): niche posts and trends, Gaming collabs, item grades, post fatigue
- **Status:** Accepted (Dec 15, 2026). Builds on ADR-018. Decisions M6-15 to M6-21 in `claude/v0.5-decision-log.md`.
- **Niches renamed:** ids `Travel` (food included) and `Sport` replace `Food and Travel` and `Fitness` everywhere. `SAVE_VERSION` is 2; `save.migrate` renames old saves, resets a trend the new model doesn't know, and turns old Van collection entries into items.
- **Trends:** `data/trends.ts` (`NICHE_TRENDS`, `TrendDef` {tag, kind 'style' | 'topic', main, locations, poses, weight}, `topicsFor`, `findTrend`, `TOPIC_HEAT`). `NicheDef.trendPool` is derived from it; `NicheDef.nicheContent` names the niche's own post. `performance.trendCompat` scores main 0.6 + place 0.2 + pose 0.2 (`TREND_WEIGHTS`); `TrendCompat` gains `main` and `pose`. Poses count (replaces D-02). Morning picks the next trend by weight (`commands.pickTrend`). Selectors: `poseFitsTrend`, `trendTopic`; `locationFitsTrend` reads the trend, not `Location.trendFit` (now unused).
- **Niche content actions:** `outfit-transition`, `game-clip`, `prank-video`, `taste-test`, `workout-challenge` in `data/actions.ts` (`ContentDef.niche`, option `'topic'`; `ComposerOptions.topic`). The composer shows them only to their niche (or the secondary niche) with a topic picker; topic Heat comes from `TOPIC_HEAT`. Five content events each.
- **Gaming's weakness:** `events.contentCheck` rolls `GAMING_COLLAB_SOUR` (30%) after a Gaming collab and queues a `COLLAB_SOUR` card ahead of the usual content roll.
- **Item grades:** `data/vanItems.ts` gives every Van pull a real item (`VAN_CLOTHING`, `VAN_FURNITURE`, `vanThing`); `shopping.grantPull` adds it on a new pull (openBox and filmed unboxing). Clothing and furniture gain `rarity`. `performance.gradeFactor` uses `VAN_GRADE_FACTOR` for Van clothing; `furnitureBonus` × `furnitureGrade` (price bands or rarity, `FURNITURE_GRADE`). Van finds sit in category `Van finds`, not in the store.
- **Post fatigue:** `POST_FATIGUE` multiplies discovery for the 2nd–5th+ post of a day.
- **Tests:** `m6.test.ts` (27 tests); D-02 and home-factor tests updated. Balanced simulation: Celebrity day 416.
- **Shared trend pool (Dec 15, later):** `data/trends.ts` is one list, `TRENDS`, each with its `niche`: the two-shot build's Fashion, Comedy and Gaming lists (places mapped to ours), generated Travel and Sport lists, and the topic trends. `findTrend` searches the whole pool; `commands.pickTrend(player, current, rng)` weights the player's niches by `TREND_ROTATION.ownNiche` and others by `otherNiche` (0.12). Four clothing styles added (vintage, streetwear, preppy, edgy). Van tiers gain `rare` and `epic` names; `SAVE_VERSION` 3 renames old placeholder pulls and turns them into items. Notorious archetypes and hybrid tags named.

## ADR-020: Milestone 7 (v0.5), Studio, Home, Equipment, Map and Stores
- **Status:** Accepted (Dec 15, 2026). Builds on ADR-017 to ADR-019. Decisions M7-01 to M7-13 in `claude/v0.5-decision-log.md`; the spec, with the audit and the answers, is the M7 Claude Doc.
- **Context:** the M7 audit found the late game broken by cost rather than missing features: top-tier upkeep ate most of a Celebrity's income, furniture bonuses maxed out by the second home, expensive clothing did almost nothing, the Trendy rail and Mega Sale were never built, and Van Specials did nothing.
- **Equipment:** `data/equipment.ts` upkeep for tiers 7–8 cut (0.45% / 0.3% of price); `EQUIPMENT_QUALITY` top steps 2.05 and 2.5. `EQUIPMENT_WEIGHTS` gains rows for the five niche posts.
- **Home:** `HOME_BONUS.cap` is replaced by `capByHomeTier` and `homeBonusCap(tier)`; `HOME_BONUS.signatureMinHomeTier` [1, 1, 4, 6]. `game/home.ts` gains `minHomeTier` and `fitsSlot(item, slot, home)`, used by `refitRoom`, `placeItem`, the Furnish tab and the Furniture store (which shows "Needs").
- **Studio sets:** `data/studioSets.ts` (`STUDIO_SETS`, `STUDIO_SET_MIN_HOME_TIER` 4, `findStudioSet`). `Owned` gains `sets` and `setUp`. `performance.activeStudioSet`; `trendCompat` counts a home shoot's place as matched if the set stands for one of the trend's places. `shopping.buyStudioSetState`, `home.putUpStudioSetState`; `refitRoom` takes the set down in a smaller home. `selectors.householdValue` includes sets (taxed). UI: a Studio sets section in `ElectronicStore.tsx`; a dashed placeholder panel in `StudioScene`.
- **Clothing:** `GRADE_FACTOR` and `VAN_GRADE_FACTOR` raised (D-06 narrowed to a fresh trend ride; the D-06 config test now bounds both tables by the day-3 fresh ride). `TRENDY_RAIL`, `data/clothing.trendyRail(day)` (seeded weekly shuffle) and `inStock(item, day)`. Brand pieces: `ClothingItem.brandId`, `brandPiece(brandId)`, `BRAND_PIECE.bonus`; `selectors.wearsBrandPiece`, `brandPieceMult` in `offerPay`; `OfferEntry.pieceDay` set by a contract post worn in the piece and read by `contractFee`. A Gifted post grants the brand's piece.
- **Stores:** `MEGA_SALE` in `economyConfig`; `shopping.isMegaSale`, `storePrice(state, store, price)` used by every clothing, furniture, equipment and set purchase and their store screens; `panels/Map/SaleNote.tsx`. "Priced for" removed from `HomePanel` and `VanStore` (data kept for the simulation).
- **Van Specials:** `VAN_SPECIALS` gain `gives`; `shopping.buyVanSpecialState` grants an item. Furniture specials in `data/furniture.ts` carry `special` and skip the computed bonus label; `performance.specialBonus(item, day)` replaces `furnitureBonus` for them inside the home ceiling. The crown and the bag are Designer clothing (`notForSale`). `commands.resolveAction` rolls the fake bag's Legal Heat; `endOfDay` rolls the wheel's noise fine (`VAN_SPECIAL_EFFECTS`), both with seeded rolls.
- **Saves:** `SAVE_VERSION` 4; `migrate` fills `owned.sets` and `owned.setUp`.
- **Tests and simulation:** `src/game/m7.test.ts` (13 tests); 136 tests in all. `scripts/simulateEconomy.ts` gains decorator, trend-chaser, gambler and all-rounder policies and an all-rounder tier table.
- **Consequences:** every purchase has a stated effect; bigger homes raise what furniture is worth and make room for sets; top gear is affordable to run. Balanced play reaches Celebrity on day 388; engaged play (trends plus decorating) on day 262, mostly from M6 trend riding (open question Q7-1).

## ADR-021: Trends slower and bandwagoning (Dec 15, after M7)
- **Status:** Accepted (Dec 15, 2026). Builds on ADR-019 and ADR-020. Decisions TB-01 and TB-02 in `claude/v0.5-decision-log.md` (answer to Q7-1).
- **Trend bonus:** `TREND_DISCOVERY_BONUS` 1 → 0.85. `GRADE_FACTOR.Couture` 1.2 → 1.18, `VAN_GRADE_FACTOR` Epic 1.16, Legendary 1.19, so D-06 (as narrowed in M7) still holds when both outfits match the place and pose. The D-06 test now compares the grade × trend lift on discovery; the likes total rounds too coarsely at its small audience.
- **Bandwagoning:** `BANDWAGON` in `contentConfig` (`minScore` 0.6; Heat and accusation chance by tier from Influencer). `performance.bandwagonFor(state, trend)`; `assessPost` adds an Outrage Heat entry labelled "Bandwagoning". `resolveAction` passes the accusation chance through `afterActionCheck` to `events.contentCheck(state, contentId, rng, bandwagonChance)`, which rolls it ahead of the usual content roll and queues a card from `BANDWAGON_EVENTS` (`data/contentEvents.ts`, content marker `'bandwagon'`, never in a content type's pool).
- **Tests:** three in `m7.test.ts` (139 in all); `events.test` accepts the `'bandwagon'` marker.
- **Consequences:** players who ride every trend pay for it after Influencer in Heat, cards and debt (all-rounder: 22 debt days, end money $1.24M → $132K). The day they reach Celebrity barely moves (262 → 269).

## ADR-022: Team system, final v0.5 pass
- **Status:** Accepted pending review (Dec 15, 2026). Builds on ADR-017 (the M5 Team build). Decisions TM-01 to TM-05 and the final v0.5 audit in `claude/v0.5-decision-log.md`.
- **Moderator (TM-01, TM-04):** `staff.moderatorNight(state, roll?)` returns `{ cooling, converted, misblocked, mistake }`. Haters are won over as a share (`MODERATION_WIN_OVER` at a score of skill/100; `STAFF_EFFECT.moderator.convertPerSkill` removed). `moderatorMistakeChance(m)` = `MODERATOR_MISTAKE.chanceByTier[tier]` × (1 − skill/100). `endOfDay` rolls it with a seeded roll by day and applies half cooling, no conversion and misblocked fans, with a toast. `ROLE_MIN_STAFF_TIER` (Moderator 2) gates `candidatesFor` and `hireStaff`. Tier-2 Moderator candidates use `MOD_BOT_NAMES` / `MOD_BOT_NOTES` (`data/team.ts`).
- **Losing staff (TM-02):** `team.removeStaffState(state, id)` is used by `letGo` and by `commands.loseAsset`'s team branch. A covering Moderator's night goes back to `'scheduled'`, or to `'skipped'` if the Night is used.
- **Offers return (TM-03):** `OFFER_RETURN_DAYS` (28) in `flauntConfig`; `OfferEntry.closedDay`. `morningOf` stamps closed offers (done, declined, missed), deletes them after 28 days and posts a feed offer.
- **UI (TM-05):** `staff.staffEffectText(m)`; the Team detail shows "At this skill" and "Starts tomorrow"; Recruitment explains the Moderator's tier. Layout unchanged.
- **Tests and simulation:** `src/game/team.test.ts` (12 tests); the economy test's Moderator expectation is updated; 151 tests in all. `scripts/simulateEconomy.ts` plays Comment Duty manually and adds solo, moderator-only, editor-only and manager-only policies.
- **Consequences:** the Team roles are each worth hiring in combination; the Moderator stays the decisive hire, now from Rising with bot mistakes. Late-game money for engaged play (Q8-1) and Automatic moderation's flat conversion (Q8-2) are recorded, not changed.
