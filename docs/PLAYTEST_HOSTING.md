# Playtest build: hosting Clout Tycoon in the browser

The playtest build is a copy of the game on the web, for the team and a few trusted testers.
It is **not** a public release. It lives on **Cloudflare Pages**, behind **Cloudflare Access**:
only email addresses on your list can open it (they type their email and get a one-time code).

## How it fits together

```
your Mac ──push──► GitHub: v0.8-scenes-and-captures   (daily work; testers never see it)
                          │
                          └─ when a build is ready to test:
                             merge or push into  ──►  GitHub: playtest
                                                          │
                              Cloudflare Pages builds it automatically (npm run build → dist/)
                                                          │
                                       https://<project>.pages.dev  (behind Cloudflare Access)
```

- The game is a static site: Vite builds it into `dist/` (HTML, JS, CSS, pictures, the scene engine).
  There is no server, no database and no secret key anywhere in the project.
- Saves stay in each tester's own browser (`localStorage`), per browser and per address. A refresh keeps
  the game; clearing the browser's site data deletes it. Testers can copy a save code in Settings.
- `public/_headers` keeps the build out of search engines and hardens a few browser settings.
  `public/robots.txt` says the same to crawlers. `.nvmrc` asks the host for Node 22 (Vite 8 needs 20.19+).

## One-time setup (about 15 minutes)

### 1. Cloudflare account and the Pages project
1. Sign up (free) at https://dash.cloudflare.com/sign-up.
2. In the dashboard: **Workers & Pages** → **Create** → choose **Pages** (not Workers) → **Connect to Git**.
3. Connect GitHub and allow access to **only** the `project-clout` repository (it is private; that is fine).
4. Select `project-clout`, then fill in:
   - **Project name:** pick something not easy to guess, e.g. `clout-playtest-<random word>`; it becomes `https://<name>.pages.dev`.
   - **Production branch:** `playtest`
   - **Framework preset:** `None` (or React (Vite)); **Build command:** `npm run build`; **Build output directory:** `dist`
   - **Environment variable** (optional, `.nvmrc` already asks for it): `NODE_VERSION` = `22`
5. **Save and Deploy.** The first build takes a minute or two.
6. In the project: **Settings** → **Builds** (or Builds & deployments) → **Branch control** → set
   **Preview branches** to **None**. Then only `playtest` builds; work branches never become web pages.

### 2. Lock it with Cloudflare Access (free for up to 50 people)
1. In the Pages project: **Settings** → **General** → **Enable access policy**. This first protects preview links.
2. Then follow Cloudflare's "Enable Access on your *.pages.dev domain" steps
   (https://developers.cloudflare.com/pages/platform/known-issues/): open the policy it created, and in
   the application's hostname remove the `*` wildcard so it covers `<name>.pages.dev` itself; save
   (rename the application if it complains), then go back and **Enable access policy** again so the
   previews are covered too. You should end with two Access applications.
3. In **Zero Trust** (the first visit asks for a team name and the Free plan): open the application(s) →
   **Policies** → edit the Allow policy → **Include** → **Emails** → add each tester's address
   (yours too). Save.
4. **Zero Trust → Settings → Authentication → Login methods:** make sure **One-time PIN** is on.
5. Check it: open `https://<name>.pages.dev` in a private window. You should get Cloudflare's email
   page, not the game. Enter a listed email, type the code from the mail (check spam), and the title
   screen appears.

Adding or removing a tester later is only step 3: change the email list.

## Sending a new build to testers

```bash
git checkout playtest
git merge v0.8-scenes-and-captures     # or the current version branch
git push origin playtest
git checkout v0.8-scenes-and-captures  # back to work
```

Cloudflare builds and publishes it in a minute or two. Testers just refresh; their saves stay
(a newer save version migrates them as usual). To go back to an earlier build: Pages project →
**Deployments** → pick one → **Rollback**.

## Keeping it apart from a future public release

- The public game will be its own Pages project (its own name, later its own domain), built from
  `main` or a release branch. Deleting or replacing this playtest project never touches it.
- Saves are per address, so playtest saves never mix with the public game's saves.

## What testers should know (limitations)

- Saves live in the browser they played in: another browser, device or private window starts empty.
  Use **Settings → Copy save code** to move a game.
- **Settings → Prototype tools** (add money, jump days…) are visible: they are test tools, not cheats to report.
- The first load is about 650 KB of compressed code plus the pictures of the chosen theme and scenes; later visits come from the browser cache.
- Tested in Chromium at 1280×720, 390×844 (phone) and 844×390 (phone sideways). Safari and Firefox
  are expected to work (no special browser features are used) but were not tested here.
