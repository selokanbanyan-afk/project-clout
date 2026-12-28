# Playtest build: hosting Clout Tycoon in the browser

The playtest build is a copy of the game on the web, for the team and a few trusted testers.
It is **not** a public release. It runs on **Cloudflare Workers** (static files and one small server file) as the Worker
`project-clout-playtest`, at **https://project-clout-playtest.selokanbanyan.workers.dev**, and is meant to sit
behind **Cloudflare Access**: only email addresses on your list can open it (they type their email and
get a one-time code).

## How it fits together

```
your Mac ──push──► GitHub: version branch (e.g. v0.8-scenes-and-captures) and main
                          │
                          └─ when a build is ready to test: push the same commit to  ──►  playtest
                                                          │
                       Cloudflare Workers Builds: npm run build → npx wrangler deploy (wrangler.jsonc)
                                                          │
                     https://project-clout-playtest.selokanbanyan.workers.dev  (behind Cloudflare Access)
```

- The game itself is a static site: Vite builds it into `dist/` (HTML, JS, CSS, pictures, the scene engine).
  There is no secret key anywhere in the project.
- `server/worker.js` is the only server code (ADR-105). It keeps the saves behind the short save codes at
  `/api/save`: one small storage box (a Durable Object) per code, deleted 90 days after it was made or last
  loaded. It stores no email, name or address, and allows 10 requests a minute for each visitor. The first
  deploy creates the storage by itself (`migrations` in `wrangler.jsonc`); nothing to set up in the dashboard.
  `npm run dev` has its own small version that forgets the codes when it stops.
- `wrangler.jsonc` tells Cloudflare to upload `dist/` as the Worker's static files. Its `name` must match
  the Worker in the dashboard.
- Saves stay in each tester's own browser (`localStorage`), per browser and per address. A refresh keeps
  the game; clearing the browser's site data deletes it. Testers can make an 8-character save code
  in Settings. Saves are not tied to an internet (IP) address.
- `public/_headers` keeps the build out of search engines and hardens a few browser settings.
  `public/robots.txt` says the same to crawlers. `.nvmrc` asks the builder for Node 22 (Vite 8 needs 20.19+).

## Setup (done Dec 18, 2026)

- Worker `project-clout-playtest`, connected to `selokanbanyan-afk/project-clout`; production branch
  `playtest`; build command `npm run build`; deploy command `npx wrangler deploy`; preview builds off.

## Locking it with Cloudflare Access (free for up to 50 people)

1. In the Cloudflare dashboard open **Zero Trust** and enable it: choose a team name and the **Free** plan.
2. Open the Worker → **Settings** → **Domains & Routes** → on the `workers.dev` line choose
   **Enable Cloudflare Access** (or Zero Trust → Access → Applications → add a self-hosted application for
   `project-clout-playtest.selokanbanyan.workers.dev`).
3. Edit its Allow policy → **Include** → **Emails** → add each tester's address (yours too). Save.
4. **Zero Trust → Settings → Authentication → Login methods:** make sure **One-time PIN** is on.
5. Check it: open the link in a private window. You should get Cloudflare's email page, not the game.
   Enter a listed email, type the code from the mail (check spam), and the title screen appears.

Adding or removing a tester later is only step 3: change the email list.

## Sending a new build to testers

```bash
git checkout playtest
git merge main                          # main holds the latest finished work
git push origin playtest
git checkout v0.8-scenes-and-captures   # back to work
```

Cloudflare builds and publishes it in a minute or two (Worker → **Deployments** shows the build).
Testers just refresh; their saves stay (a newer save version migrates them as usual). To go back to an
earlier build: Worker → **Deployments** → pick one → **Rollback**.

## Keeping it apart from a future public release

- The public game will be its own Worker (its own name, later its own domain), built from
  `main` or a release branch. Deleting or replacing this playtest Worker never touches it.
- Saves are per address, so playtest saves never mix with the public game's saves.

## What testers should know (limitations)

- Saves live in the browser they played in: another browser, device or private window starts empty.
  Use **Settings → Saves → Make a save code** to move a game. Whoever has the code can load that game.
- **Settings → Prototype tools** (add money, jump days…) are visible: they are test tools, not cheats to report.
- The first load is about 650 KB of compressed code plus the pictures of the chosen theme and scenes; later visits come from the browser cache.
- Tested in Chromium at 1280×720, 390×844 (phone) and 844×390 (phone sideways). Safari and Firefox
  are expected to work (no special browser features are used) but were not tested here.

## Developer tools

The testing shortcuts (Settings, saves, Profile) always show on the playtest site. A public release must hide them:
set `VITE_PUBLIC_RELEASE` to `1` as a build variable for that release's Worker.
