# Piyush Ranjan Shaw · Portfolio

![Astro](https://img.shields.io/badge/astro-7-FF5D01) ![TypeScript](https://img.shields.io/badge/typescript-strict-3178C6) ![JavaScript shipped](https://img.shields.io/badge/client%20JS-small%20scripts%20only-8EA5FD)

My personal site, live at [piyushrshaw.com](https://piyushrshaw.com). Each project is drawn as the system it is, with the parts I built marked in blue, so a reader can see what a project does and what I did on it in a few seconds. The site is static: Astro renders everything at build time, and a few small scripts add the interactions.

## 📸 Demo

![Screenshot](docs/screenshot.png)

## ✨ Features

- **A measured result on each card.** The card header shows a number before you open anything: SAVEL's forecast error an hour ahead, and Ask-the-City's row count and guard tests. Each number comes from a file in the project's repo, and the row count updates at every build. Masters Assistant has none yet because it has no measured runs.
- **Replay a real run.** Each diagram replays a run step by step. SAVEL uses home H-13 from the Nov 8 demo run (`docs/samples` in the SAVEL repo). Ask-the-City uses a real answer from `demos.json`.
- **Click any step** to see what it does, a code excerpt where it helps, and links to the exact files on GitHub.
- **Only my parts.** A switch in the legend dims everything a teammate or an outside service built.
- **Try it (Ask-the-City).** Four saved answers from real runs, each with its chart, the generated SQL and the rows.
- **⌘K / Ctrl K / "/"** opens a command menu to jump to a project, replay a run, open the resume or copy my email.
- **Live "Now" panel.** The last-commit date for ask-the-city is read at build time.
- **Email.** The main button opens Gmail's compose window on desktop and the visitor's mail app on phones. A copy button covers everyone else.

## 🏗️ Architecture

```
src/
  data/
    site.ts                 name, links, email
    projects/*.ts           one file per project: steps, owners, details, trace lines
    repos.ts                the "More on GitHub" table
    fallback/*.json         copies of Ask-the-City's snapshot.json and demos.json
  lib/
    remote.ts               build-time fetches from GitHub, each with a timeout and a fallback
    sql.ts                  formats one-line SQL for display
  components/               TopBar, Hero, NowPanel, ProjectCard, StepNode, AskDemo,
                            BarChart, LineChart, RepoTable, Background, Contact, CommandMenu
.github/workflows/rebuild.yml   rebuilds the site every Sunday and Wednesday
```

At build time the site reads:

| What | From | If it fails |
|---|---|---|
| Last commit dates | `github.com/shaw-piyush/<repo>/commits/main.atom` | The date is left out |
| Ask-the-City numbers (rows, cleaning stats) | `snapshot.json` in the ask-the-city repo | Uses `src/data/fallback/snapshot.json` |
| Ask-the-City saved answers | `demos.json` in the ask-the-city repo | Uses `src/data/fallback/demos.json` |

## 🧠 Design Decisions

- **Static site, Astro.** The page is content, not an app, so it ships HTML and CSS plus small scripts for the interactions. It reads fine with JavaScript turned off.
- **Diagrams are data.** A project file lists its steps and who built each one (`me`, `team` or `ext`). The card draws them, so adding a project means adding one file.
- **Commits feed instead of the GitHub API.** The API allows 60 unauthenticated requests an hour per IP, and shared build machines hit that limit. The Atom feed needs no token.
- **Only real numbers.** Every figure on the page comes from the project repos. Where there are no saved runs (Masters Assistant), the trace is labeled as a walkthrough.

## 🛠️ Tech Stack

Astro 7, TypeScript, plain CSS, Instrument Sans and JetBrains Mono (self-hosted through Fontsource), Cloudflare Workers for hosting (static assets only), GitHub Actions for the scheduled rebuilds.

## 🚀 Getting Started

Needs Node 22.23 or newer.

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve dist/ locally
```

## ☁️ Deploying

The site runs on Cloudflare Workers as static assets only. There's no Worker code and no Astro adapter: `npm run build` writes plain files to `dist/`, and `wrangler.jsonc` (name `portfolio`, assets `./dist`) tells the Worker to serve that folder.

1. In Cloudflare, create a Worker from this repo (`shaw-piyush/Portfolio_v1`, branch `main`) with Workers Builds. Build command: `npm run build`. Deploy command: `npx wrangler deploy`. The Worker's name has to match `name` in `wrangler.jsonc`.
2. Add `piyushrshaw.com` and `www.piyushrshaw.com` as custom domains on the Worker. `portfolio.piyush-shaw.workers.dev` stays on as a backup (`workers_dev: true` in `wrangler.jsonc`).
3. Create a deploy hook under the Worker's Settings → Builds → Deploy Hooks.
4. Add its URL to the GitHub repo as a secret named `CLOUDFLARE_DEPLOY_HOOK`.

Every push to `main` builds and deploys. `.node-version` pins Node 22.23.4 for the build. The workflow in `.github/workflows/rebuild.yml` calls the hook every Sunday and Wednesday at 11:17 UTC. It can also be run by hand from the Actions tab. In a public repo, GitHub turns scheduled workflows off after 60 days with no activity; it sends an email first, and one click turns them back on.

## ✏️ Editing Content

- Project text, steps and trace lines: `src/data/projects/`
- Other repos: `src/data/repos.ts`
- Experience and education: `src/components/Background.astro`
- Resume: replace `public/resume.pdf`
- Ask-the-City demo questions: the `PICK` list in `src/components/AskDemo.astro`

## 🗺️ Roadmap

- Open Graph image
- Point "Try it" at the live Ask-the-City API once it's deployed
- Add saved runs for Masters Assistant so its trace can replay real answers
