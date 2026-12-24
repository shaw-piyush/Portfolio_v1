# PRD: Piyush Ranjan Shaw · Portfolio Site

**Owner:** Piyush Ranjan Shaw
**Status:** Live (checked Dec 23, 2026). Last full test run Dec 14, 2026.
**Repo layout:** Astro 7 static site, one page (`src/pages/index.astro`)
**Live at:** `https://piyushrshaw.com` and `https://www.piyushrshaw.com`; backup `https://portfolio.piyush-shaw.workers.dev`. Cloudflare Workers, static assets only (section 16).

---

## 0. How to use this document (for Claude Code)

- Read this whole file before changing anything. It's the source of truth for what the site does and why.
- When a change alters behavior, content rules, hooks or file layout, update this file in the same change.
- Section 13 lists the rules that must not be broken. Section 14 lists the decisions still open.
- Don't commit or push unless Piyush asks. He reviews and commits changes himself.

---

## 1. Summary

A single-page portfolio for AI / software engineering internships (Summer 2027). The idea that sets it apart: **each project is drawn as the system it is**, as a pipeline of steps, and **the steps Piyush built are marked in blue**. A recruiter sees what a project does and what he did on it in seconds. An engineer can click into any step for details and links to the exact code.

Headline: **"I build everything around the model."** Positioning: backends, data pipelines and guardrails for AI features.

## 2. Goals and non-goals

**Goals**
1. A recruiter understands who Piyush is, what he's looking for and what he's built in under 30 seconds.
2. Every claim is backed by real code or data, linked to GitHub.
3. Ownership is honest and visible, especially on team projects.
4. Fast, accessible, works on phones, readable with JavaScript off.
5. Stays current without manual work (build-time data plus a twice-weekly rebuild).

**Non-goals**
- No blog, CMS, login or backend.
- No chatbot ("ask my AI about me").
- No fake terminal, 3D, particles or cursor effects.
- No client-side framework runtime (React and similar). Interactions are small inline scripts.

## 3. Audience and how they use the page

| Who | What they do | What the page must give them |
|---|---|---|
| Recruiter (desktop, 30 s) | Reads the hero, scans the project cards, opens the resume or email | Name, role, availability, Now panel, Resume button, email |
| Engineer / hiring manager | Clicks steps, replays runs, reads SQL, follows GitHub links | Step details, code excerpts, file links, real run data |
| Phone visitor (often from LinkedIn) | Scrolls, taps steps, emails | Vertical diagrams, no sideways scroll, mailto email |

---

## 4. Tech stack and commands

| Item | Value |
|---|---|
| Framework | Astro **7.5.1**, static output, no adapter |
| Language | TypeScript (strict, `astro/tsconfigs/strict`) |
| Node | **>= 22.23.4** (`engines` in package.json, `.node-version` = `22.23.4`) |
| Fonts | `@fontsource-variable/instrument-sans`, `@fontsource/jetbrains-mono` (400, 500), self-hosted |
| Styling | Plain CSS: `src/styles/global.css` tokens plus Astro scoped `<style>` per component |
| Client JS | Inline `<script>` blocks in components, bundled by Astro. No dependencies. |
| Dev deps | `@astrojs/check`, `typescript` |
| Hosting | Cloudflare Workers, static assets only (no adapter), built by Workers Builds from `main` |
| Scheduled rebuild | GitHub Actions, `.github/workflows/rebuild.yml` |

```bash
npm install
npm run dev       # http://localhost:4321
npm run check     # type check: must report 0 errors, 0 warnings, 0 hints
npm run build     # static site in dist/ (builds in under a second)
npm run preview   # serve dist/
```

`astro.config.mjs` sets only `site: "https://piyushrshaw.com"`. There's no adapter: the build is plain files in `dist/`, and the Worker serves them as static assets.

---

## 5. File map

```
PRD.md                          this file
README.md                       public README (written in Piyush's voice)
.node-version                   22.23.4 (read by Workers Builds; its default is Node 24)
.github/workflows/rebuild.yml   POSTs the Workers Builds deploy hook Sun + Wed 11:17 UTC; manual run allowed
astro.config.mjs                sets `site` only; no adapter
wrangler.jsonc                  Worker "portfolio": serves ./dist as static assets; workers_dev on (backup URL)
docs/screenshot.png             README screenshot
public/
  favicon.svg                   two linked boxes, one filled with the accent blue
  og.png                        1200×630 link-preview image (og:image), see section 12
  resume.pdf                    master resume from Drive (Dec 12) — contains phone number (see section 14)
src/
  pages/index.astro             page assembly + all build-time fetches
  layouts/Base.astro            <head> (incl. link-preview tags), fonts, global CSS, CommandMenu
  styles/global.css             tokens, buttons, chips, .visually-hidden, "only my parts" rule
  data/
    site.ts                     person (name, links, email, optional workAuth and outsideWork), gmailCompose, mailto
    types.ts                    Owner, Step, Branch, Lane, Project, TraceLine, isBranch, allSteps
    projects/savel.ts           SAVEL project (static data)
    projects/ask-the-city.ts    askTheCity(snapshot, demos) -> Project (built from live data)
    projects/masters.ts         Masters Assistant project (static data)
    repos.ts                    "More on GitHub" table rows
    fallback/snapshot.json      copy of ask-the-city backend/data/snapshot.json
    fallback/demos.json         copy of ask-the-city frontend/public/demos.json
  lib/
    remote.ts                   build-time fetches with timeout + fallback; date/number formatting
    sql.ts                      formatSql(): splits one-line SQL at top-level clauses
  components/
    TopBar.astro                name (24px), role, nav (Work, Background, Contact), ⌘K button
    Hero.astro                  pill, h1, intro, CTAs, <NowPanel>
    NowPanel.astro              Studying / Building (+ last commit) / Work auth (optional) / Shipped / Based in
    WorkHeader.astro            "Selected work", legend, "Only my parts" switch
    ProjectCard.astro           card header (+ headline results), diagram, step details, trace, slot, footer + all diagram JS
    StepNode.astro              one clickable step (button) with owner styling
    AskDemo.astro               "Try it" panel: question buttons, charts, SQL, rows table + chart JS
    BarChart.astro              HTML bar chart (horizontal)
    LineChart.astro             SVG + HTML line chart
    RepoTable.astro             "More on GitHub" <table>
    Background.astro            Experience, Education, Toolbox, optional Outside work row
    Contact.astro               headline, email (Gmail/mailto), copy, links, footer + email JS
    CommandMenu.astro           <dialog> command palette + JS
```

---

## 6. Page structure (top to bottom)

1. **TopBar** — "Piyush Ranjan Shaw" (24px, 600), mono "AI · SWE", nav links Work / Background / Contact, and a `⌘K` button that opens the command menu. There's no Resume button in the top bar on purpose; Piyush removed it.
2. **Hero** (`#hero-title`)
   - Pill: "Open to Summer 2027 internships · AI and SWE" with an accent-blue dot.
   - h1: "I build everything **around the model.**" ("around the model." is in the accent blue). `clamp(40px, 6vw, 104px)`, max-width `10.5em`, weight 600, tracking -0.04em.
   - Intro: "**Backends, data pipelines and guardrails for AI features.** MS student in AI at the University at Buffalo. Before UB, I was a full-stack engineer at Accenture, building workflow platforms used by 20+ enterprise clients."
   - CTAs: "See the work" (primary, `#work`, no arrow on purpose) and "Resume (PDF) ↗" (new tab).
   - **NowPanel** on the right: header "NOW · UPDATED <build date>"; rows Studying (MS, Engineering Science (AI) · University at Buffalo · 2026–2028), Building (ask-the-city · Text-to-SQL on Buffalo's 311 data · pulsing dot + "Last commit <date>" when the fetch works), **Work auth** (only when `person.workAuth` is set; currently "F-1 · CPT-eligible for Summer 2027"; same row markup as the others), Shipped (SAVEL · UB Hacking 2026 · live), Based in (Buffalo, NY).
3. **Work** (`#work`)
   - WorkHeader: eyebrow "WORK", h2 "Selected work", line "Each project is drawn as the system it is. Blue marks the parts I built." Legend: Built by me / Outside service or input / Built by teammates. Switch: "Only my parts".
   - Three **ProjectCards**: `#savel` (01), `#ask-the-city` (02, contains **AskDemo**), `#masters-assistant` (03).
   - **Headline results** in each card header, under the tagline, in the left title column: a `<ul>` of up to two stat blocks (flex, wrap, gap 28px, margin-top 18px). Value in Instrument Sans 600, 28px, line-height 1.1, `--text`, tabular numbers; label 14px `--text-2`, max-width 300px. No border accent, background box or icon. Under 560px the blocks stack. No `results` means no element and no gap. SAVEL has one, Ask-the-City two, Masters none (see 8.3).
   - **Card header, right column**, top to bottom: the `meta` line, the status chip and links (Live demo / GitHub), then the **tech stack**: a `<ul aria-label="Tech stack">` of `li.chip` (the shared `.chip` style, no new colours), gap 8px, max-width 400px so the chips wrap instead of widening the column, right-aligned. The header is a two-column grid (`minmax(0, 1fr) auto`, gap 20px 40px). At 900px and below it's one column, and the meta line, links and stack sit under the title, left-aligned.
   - **My part** (`p.foot`, under the diagram): only on team projects (`team: true`, so only SAVEL). Solo cards have no footer: Ask-the-City ends with its demo and Masters with its diagram. The stack chips are no longer in the footer.
   - **RepoTable** (`#more`): "More on GitHub" with three rows plus a link to github.com/shaw-piyush.
4. **Background** (`#background`): three columns — Accenture (two roles), Education (UB MS, Mumbai B.E., AI-900), Toolbox (AI/ML, Backend, Data and infra, Frontend).
   - Optional **Outside work** row, only when `person.outsideWork` is set (currently `null`, so hidden): full width below the columns, top border `--line`, padding-top 20px, margin-top 32px, mono uppercase label "OUTSIDE WORK" in `--muted`, sentence in 15px `--text-2`.
5. **Contact** (`#contact`): "Hiring a Summer 2027 AI or SWE intern?" (accent-blue "?"), "Email is the fastest way to reach me.", then the `person.workAuth` text as a small mono line in `--muted` (only when set), email button + Copy, GitHub ↗, LinkedIn ↗, Resume ↗; footer "PIYUSH RANJAN SHAW · BUFFALO, NY" and "Press ⌘K to jump anywhere".
6. **CommandMenu** `<dialog>` (rendered once from `Base.astro`).

---

## 7. Data model (`src/data/types.ts`)

```ts
type Owner = "me" | "team" | "ext";   // me = Piyush built it; team = a teammate; ext = outside service or user input
interface Step { id; tag; name; detail; owner: Owner; info: { text: string[]; code?: string; links?: Link[] } }
interface Branch { branch: Step[] }    // parallel steps drawn as a vertical stack (Masters tools)
type FlowItem = Step | Branch
interface Lane { label?: string; items: FlowItem[] }   // a row of the diagram (Ask-the-City has "Ingest" and "Ask")
interface TraceLine { step: string; text: string }     // step = a Step.id in the same project
interface ProjectBase {
  slug; index; name; tagline; meta; status: "live" | "progress"; links: Link[];
  lanes: Lane[]; band?: Step;            // band = full-width step under the flow (SAVEL infra)
  notes?: { label; text }[];             // small facts strip under the flow (Ask-the-City guard)
  results?: { value; label; source }[];  // headline results in the card header, at most 2
  stack: string[];                       // chips in the card header, under the links
  trace: { button: string; source: string; lines: TraceLine[] };
}
type Project = ProjectBase & ({ team: true; myPart: string } | { team: false });
```

- `team` is the explicit team/solo flag. Only `team: true` projects have `myPart`, and TypeScript enforces it: a team project without `myPart`, or a solo project with one, fails `npm run check`. The `meta` line ("Team of 4", "Solo") is display text; keep it in step with `team`.
- `allSteps(p)` flattens lanes, branches and the band. It's used to render one details panel per step.
- `results`: at most 2 items (the card renders the first two). `value` and `label` are shown; `source` says where the number comes from (repo path or file). It's for maintainers and is never rendered. Every result needs an entry in section 8.
- `slug` becomes the card's `id` and the anchor used by the command menu.
- Step `id`s only need to be unique within a project. Details panels use `d-<slug>-<id>`.

### Owner styling (visual contract)

| Owner | Border | Fill | Tag colour | Meaning on the legend |
|---|---|---|---|---|
| `me` | 1px solid accent `#8EA5FD` | `--accent-fill` (accent at 12%; 18% on hover) | accent | Built by me |
| `ext` | 1px solid `#40495F` | `#0F162A` | `#9BA3B6` | Outside service or input |
| `team` | 1px **dashed** `#596277` | transparent | `#9BA3B6`, name in `--text-2` | Built by teammates |

---

## 8. Project content and where each fact comes from

**Rule: every number and claim on the page comes from a real source listed here. Never invent metrics, results or timings.**

### 8.1 SAVEL (`savel.ts`) — team of 4, UB Hacking 2026, live

- Links: Live demo `https://savelubhacking.us`, GitHub `https://github.com/shaw-piyush/Savel` (a fork of the team repo).
- Steps: `sim` Home simulator (me) → `db` TimescaleDB (me) → `predict` FastAPI prediction (me) → `voice` ElevenLabs agent (**team, Harsh**) → `llm` Gemini (**team, Harsh**) → `ui` React dashboard (**team, Huzaifa**). Band: `infra` Deployment (me): Docker Compose on a Vultr VM behind Caddy.
- **Ownership source:** the team breakdown in the SAVEL repo README. Harsh: AI + voice (ElevenLabs, Twilio, webhook, Gemini, risk rules). Piyush: backend + data + infra (FastAPI, Tiger Data/TimescaleDB, simulator, prediction API, Vultr, Caddy, domain). Huzaifa: frontend (React, Vite, Leaflet, Recharts).
- Predict details: Newton's law of cooling, `hours_until(T) = ln((T_now − T_out) / (T − T_out)) / k`, k learned per home, loop every 2 s. Accuracy from `docs/samples/accuracy.json`: learned per-home k MAE 0.33°F at 60 min vs 1.66°F with one global k.
- Trace ("Replay a real run", source "Home H-13 from the Nov 8 demo run, in simulated time · docs/samples"), from `docs/samples/homes.json`, `series-H-13.json`, `state.json`: power loss at 66.6°F; 46 readings over 3 h 45 min; below 60°F after 50 min and 50°F after 2 h 15 min; k = 0.141/h; forecast 20.7°F six hours out; status critical, risk 95; call status done; outcome none flagged; ranked 3rd of 40.
- **Team size and the Gemini line come from Piyush (Dec 23, 2026), not the repo README.** The README still lists three people and credits Harsh with Gemini. The diagram's ownership stays as the README has it: `llm` Gemini is `team` (Harsh), and its details still say "Built by Harsh." See section 14, item 3.
- My part text (`team: true`): "backend, data and infra in a team of four. I built the FastAPI backend, the 40-home simulator, the TimescaleDB data model, the prediction API and the deployment on Vultr. I also worked on the Gemini step."
- **Result (header):** `0.33°F` — "forecast error an hour ahead on the demo run's simulated homes (1.66°F with one shared cooling rate)". Source: Savel repo `docs/samples/accuracy.json`, horizon 60 min, learned per-home k MAE 0.33 (n=72) vs global k 1.66 (n=72). Checked against the file on Dec 14, 2026.

### 8.2 Ask-the-City (`ask-the-city.ts`) — solo, in progress, since Oct 2026

- Built by `askTheCity(snapshot, demos)` at build time, so numbers stay current.
- Ingest lane: `source` Open Data Buffalo API (ext) → `etl` Tested cleaning rules (me, shows `swapped_coords_fixed` and `case_variants_fixed`) → `data` DuckDB (me, shows `row_count` and `source_rows_updated_at`).
- Ask lane: `q` Question (ext) → `llm` Claude Haiku (ext) → `schema` Pydantic check (me) → `guard` sqlglot guard (me) → `run` DuckDB query (me, read-only, 500-row cap, 5 s timeout) → `out` Chart + SQL (me).
- Notes strip: Blocks (DDL and DML · file readers · system functions), On error (one repair attempt), Limits (per-IP rate limits and a daily model spend cap).
- Schema details include "The output-and-repair loop is tested against a scripted fake LLM before a real model is involved." with a link to `backend/tests/test_llm.py` (`FakeLLM` and `RepairContext`; checked Dec 23, 2026). This sentence used to be in My part.
- Guard details: 12 allowed and 47 rejected test cases in `backend/tests/test_guard.py`, with four example queries shown.
- Solo (`team: false`): no My part line.
- Trace uses the demo run "What are the 10 most common request types?" (falls back to the first bar chart, then the first demo). The line "Guard check passed" is inferred: the run produced results, and the pipeline only executes SQL that passes the guard.
- At last build: 215,992 requests as of Dec 8, 2026; 10,126 swapped coordinates; 6,123 label variants.
- **Results (header):**
  1. `fmtInt(snapshot.row_count)` (215,992 at last build) — "311 requests cleaned and queryable, as of <asOf>". Source: `backend/data/snapshot.json`, fetched at build. It uses the same `rows` variable as the DuckDB step, so the two numbers always match.
  2. `47` — "unsafe queries the SQL guard must reject in its tests (12 safe ones must pass)". Source: `backend/tests/test_guard.py`, the `REJECTED` (47) and `ALLOWED` (12) lists. This is static: if the test lists change, update this value and the guard step text together.

### 8.3 Masters Assistant (`masters.ts`) — solo, in progress, since Jun 2025

- GitHub: `https://github.com/shaw-piyush/Masters-Agentic-RAG`.
- Flow: `q` Question (ext) → `agent` LangChain agent (me, Gemini 2.5 Flash) → branch [`retrieve` ChromaDB search (me, gemini-embedding-001), `web` Tavily web search (ext, top 3 results), `sql` SQLite (me, **"built, not wired in yet"**)] → `answer` Answer (me).
- **This matches the code, not the resume.** In `app/agent/agent.py` the agent only wires the retriever and web-search tools; the SQL tool exists but isn't connected.
- Trace button: "Walk through a question". It's labeled "no saved runs yet" and describes steps without any numbers. Don't add values until real saved runs exist.
- Tagline mentions an early version recommending UB (Piyush's own story).
- **No result on purpose.** There are no measured runs yet, so the card has no `results`. Add one only from real saved runs.
- Solo (`team: false`): no My part line.

### 8.4 More on GitHub (`repos.ts`)

| Name | Repo | Status shown | Stack |
|---|---|---|---|
| safe-sql-mcp | `safe-sql-mcp` | In progress | Python · MCP · Postgres |
| LLM routers on RouterBench | `EAS510-project2-pshaw-avimtaaj` | EAS 510 · Team of 2 | Python · scikit-learn · MiniLM |
| Premier League Predictor | `Premier-League-Predictor` | In progress | Python · scikit-learn |

Meta shows `<status> · last commit <date>` when the commit fetch works, else the static `meta` string. Library-issuing-system was removed on purpose. Course starter forks and the private `ask-the-city-dev` repo are excluded.

### 8.5 Background (static, from the Dec 12 master resume)

- Accenture, Mumbai, Nov 2024 – Jul 2026: Custom Software Engineering Analyst (Sep 2025 – Jul 2026) and Associate Software Engineer on HelloBPCL (Nov 2024 – Jul 2025).
- UB MS Engineering Science (AI), 2026–2028, with coursework; B.E. Electronics and Telecommunication, University of Mumbai, 2019–2023, 8.44 CGPA, Fr. C. Rodrigues Institute of Technology; Microsoft Certified: Azure AI Fundamentals (AI-900).
- Toolbox lines come from the resume's skills section.

---

## 9. Interaction specs

All hooks are `data-*` attributes. **Don't rename them without updating every script that uses them** (see the hook table in 9.8).

### 9.1 Step details (ProjectCard)
- Each step is a `<button data-step-btn data-step="<id>" data-owner aria-expanded aria-controls="d-<slug>-<id>">`.
- Click opens that step's `<section data-detail="<id>" hidden>`; only one panel is open per card. Clicking the open step again closes it.
- Escape inside the card closes the panel and returns focus to the step. The panel's close button does the same.
- If the opened panel is off-screen, it scrolls into view (`block: "nearest"`; smooth unless reduced motion).
- Panel contents: tag + owner label, step name (h4), paragraphs, optional `<pre><code>`, links ("file ↗", new tab).
- An open step gets a 2px white ring. This rule is placed after the trace rules so it wins over an accent "lit" ring.

### 9.2 Trace / replay (ProjectCard)
- Lines live in `data-trace-lines` (JSON) on the `<article data-card>`.
- Button `[data-trace-btn]`: on click, it clears previous state, shows `[data-trace]`, disables itself and adds `.tracing` to the card (unlit steps dim to 0.45 opacity).
- Every 900 ms (0 ms with reduced motion) the next step gets `.is-lit .is-current`. Chevrons whose `data-chev-to` contains that step id get `.is-lit` (stroke turns to the accent blue). A `<li>` is appended to `[data-trace-log]` (an `aria-live="polite"` list) with spans `.n` (01, 02…), `.s` (step name, hidden under 900px) and `.t` (text). Text is set with `textContent`, never `innerHTML`.
- When it finishes, the button re-enables, the label becomes "Replay" and focus returns to the button. **1.5 s later the lit rings are cleared**; the log stays.
- Lit styles: `me` steps get an accent ring + glow; `ext` and `team` get a light grey ring. The current step lifts 3px (no lift with reduced motion).

### 9.3 Only my parts
- `<button role="switch" aria-checked data-only-mine-switch>` in WorkHeader.
- Toggling sets `document.documentElement.dataset.onlyMine = "true" | "false"`, which writes the `data-only-mine` attribute on `<html>`.
- CSS in global.css: `html[data-only-mine="true"] [data-owner]:not([data-owner="me"]) { opacity: .22; filter: grayscale(1) }`, with a 0.25 s transition.
- **History:** the switch's hook was once also called `data-only-mine`, which collided with the `<html>` attribute and broke the ⌘K toggle. Keep the hook as `data-only-mine-switch`.

### 9.4 Ask-the-City "Try it" (AskDemo)
- Questions shown come from the `PICK` list (exact question strings matched against `demos.json`); only `bar` and `line` charts with rows are used. Current four: requests per month (line), 10 most common request types (bar), council districts with most pothole requests (bar), busiest day of the week (bar).
- Header: "Try it", "Real answers saved from runs on <as_of>. The live app is still being built."
- Question buttons (`[data-q]`, `aria-pressed`) switch which `[data-a]` answer is visible. The first is shown by default.
- Each answer: chart, the model's explanation, "GENERATED SQL" with "Claude Haiku <llm> ms · DuckDB <query> ms", SQL via `formatSql()` (wraps, no sideways scroll), and `<details>` "Show the N rows" with a scrollable table.
- Layout: two columns (`minmax(0,1.15fr) minmax(0,1fr)`); one column under 900px using **`minmax(0, 1fr)`**. A plain `1fr` lets long SQL widen the page on phones, a bug that was hit once.

### 9.5 Charts (follow the dataviz rules)
- One series per chart, so no legend. Mark colour is `--chart: #687DE0`, a darker step of the accent's hue (OKLCH L 0.62). It passed the dataviz checks on Dec 14: inside the dark-mode lightness band (0.48–0.70) and 4.9:1 against the demo panel. The accent itself (L 0.74) is too light for marks. Before the navy theme the mark colour was `#7AAC2B`. Text is always in text colours, never the series colour.
- **BarChart (HTML):** rows `label | bar + value`; bars 16px tall, square at the baseline, 4px radius at the data end; width = `value / max × 80%` (min 0.5%); value printed at the tip. Hover or focus on a row shows a tooltip (label, value, share of the rows shown). Rows are focusable (`tabindex=0`) with an `aria-label`. Under 560px the label stacks above the bar.
- **LineChart (SVG + HTML):** plot SVG uses `preserveAspectRatio="none"` with `vector-effect="non-scaling-stroke"` (2px line, 1px grid, 10% area wash). Y ticks use nice steps (1 / 2 / 2.5 / 5 / 10 × 10^n, at most 5 intervals) with compact labels (2.5K). End dot (10px, 2px surface ring) plus end value label **to the right** of the dot (plot has 52px right padding). X labels at May and Nov months; under 600px only the first and last show. Pointer move shows a crosshair, hover dot and tooltip ("Mar 2026 · 8,283 requests"). The plot is focusable: arrow keys, Home and End step through months, and an aria-live region announces each one. The figure carries `data-points` (JSON) and `data-top` (axis max).
- The rows table in each answer is the text alternative for the chart.

### 9.6 Command menu (CommandMenu)
- Native `<dialog data-cmdk>` opened with `showModal()`. Opens on ⌘K / Ctrl+K (toggles), "/" when focus isn't in an input, or any `[data-cmdk-open]` button. Closes on Esc, a backdrop click or running an item. Focus returns to the opener.
- ARIA: input `role="combobox"` with `aria-controls="cmdk-list"` and `aria-activedescendant`; list `role="listbox"`, items `role="option"` with `aria-selected`.
- Filter: every typed word must appear in the item label or group. Arrow keys move, Enter runs. Pointer hover selects.
- Items: **Go to** Work, SAVEL, Ask-the-City, Masters Assistant, More on GitHub, Background, Contact. **Do** Replay the SAVEL run, Replay an Ask-the-City run (scrolls to the card and clicks its trace button), Show only my parts (clicks the switch), Write me an email (clicks the email link), Copy my email address (clicks Copy). **Open** Resume (PDF), GitHub, LinkedIn, SAVEL live demo (new tab).
- Key label (`[data-cmdk-key]`): "⌘K" on Mac, "Ctrl K" elsewhere. On touch devices (`pointer: coarse`) the top-bar button says "Jump to" and the footer hint (`[data-cmdk-hint]`) is hidden.

### 9.7 Email (Contact)
- Main button `[data-email-link]` defaults to Gmail compose: `https://mail.google.com/mail/?view=cm&fs=1&to=shawpiyush2001@gmail.com&su=Summer%202027%20internship`, opened in a new tab.
- On `pointer: coarse` (phones), the script swaps it to `mailto:` with the same subject and removes `target`, because the Gmail web link often opens the inbox on phones.
- Copy button `[data-copy-email]` writes the address to the clipboard, shows "Copied" (or "Copy failed") for 2 s, and announces it through `[data-copy-status]` (aria-live).

### 9.8 Hook table

| Hook | Where | Used by |
|---|---|---|
| `data-card`, `data-trace-lines` | ProjectCard `<article>` | ProjectCard script |
| `data-step-btn`, `data-step`, `data-owner` | StepNode `<button>` | ProjectCard script, global "only my parts" CSS |
| `data-detail`, `data-detail-close` | details panels | ProjectCard script |
| `data-trace-btn`, `data-trace-label`, `data-trace`, `data-trace-log` | diagram | ProjectCard script, CommandMenu |
| `data-chev-to` | chevron SVGs | ProjectCard script |
| `data-only-mine-switch` | WorkHeader switch | WorkHeader script, CommandMenu |
| `data-only-mine` (on `<html>`) | set by script | global.css |
| `data-demo`, `data-q`, `data-a` | AskDemo | AskDemo script |
| `data-chart`, `data-tip`, `data-tip-title`, `data-tip-body`, `data-plot`, `data-area`, `data-xhair`, `data-hover-dot`, `data-live`, `data-points`, `data-top` | charts | AskDemo script |
| `data-email-link`, `data-gmail`, `data-mailto`, `data-copy-email`, `data-copy-label`, `data-copy-status` | Contact | Contact script, CommandMenu |
| `data-cmdk`, `data-cmdk-input`, `data-cmdk-list`, `data-cmdk-empty`, `data-cmdk-open`, `data-cmdk-key`, `data-cmdk-hint` | menu, TopBar, Contact | CommandMenu script |

Element ids the menu jumps to: `#work`, `#savel`, `#ask-the-city`, `#masters-assistant`, `#more`, `#background`, `#contact`. **Changing a project slug means updating CommandMenu items too.**

---

## 10. Build-time data (`src/lib/remote.ts`, `src/pages/index.astro`)

All of this runs once per build, in parallel (`Promise.all`).

| Data | Source | Fallback |
|---|---|---|
| Last commit dates (ask-the-city, plus each repo in `repos.ts`) | `https://github.com/shaw-piyush/<repo>/commits/main.atom`, first `<entry><updated>` | `null`: the date is left out |
| Ask-the-City snapshot | `https://raw.githubusercontent.com/shaw-piyush/ask-the-city/main/backend/data/snapshot.json` | `src/data/fallback/snapshot.json` |
| Ask-the-City demos | `…/ask-the-city/main/frontend/public/demos.json` | `src/data/fallback/demos.json` |

- Every fetch has an 8 s timeout. A failure logs `[remote] … using fallback` and never fails the build.
- **Why the Atom feed and not the GitHub API:** the unauthenticated API allows 60 requests an hour per IP, and shared build machines (Cloudflare's included) hit that limit. This was observed during development. The feed needs no token.
- Dates use the `America/New_York` time zone: `fmtDay` gives "Dec 13" (adds the year if it isn't the current one); `fmtDate` gives "Dec 8, 2026" with non-breaking spaces (`\u00A0`) between month, day and year, so a date never wraps. It feeds the DuckDB step, the row-count result, the Try-it header and the replay source line.
- Refresh the fallback JSON files now and then by copying them from the ask-the-city repo.
- In `npm run dev` these fetches run on every reload. Offline, the fallbacks are used.

---

## 11. Design system

**Theme:** dark navy with one periwinkle-blue accent (`#8EA5FD`). Diagrams sit on an inset panel with a 16px dot grid.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#090F23` | page |
| `--surface` | `#0F162B` | cards, Now panel, details |
| `--inset` | `#060C20` | diagram panels, code blocks |
| `--line` / `--line-2` / `--line-strong` | `#1D253B` / `#283046` / `#373F55` | borders, by strength |
| `--text` / `--text-2` / `--text-3` / `--muted` | `#EEF0F6` / `#C3C8D5` / `#A2A9BB` / `#8D95A9` | text, by emphasis |
| `--accent` / `--accent-hover` | `#8EA5FD` / `#ACBEFC` | accent: headline, links, "me" borders and tags, primary buttons, focus ring |
| `--accent-wash` / `--accent-fill` | accent at 7% / accent at 12% | wash: Copy button, selected Try-it question. Fill: "me" steps and the "Built by me" legend swatch |
| `--chart` | `#687DE0` | chart marks only |
| `--ext-border` / `--ext-bg` / `--team-border` | `#40495F` / `#0F162A` / `#596277` | owner styles |

- **Type:** Instrument Sans (variable) for everything readable; JetBrains Mono for labels, tags, eyebrows, numbers, SQL and code. h1 `clamp(40px, 6vw, 104px)` (grows with the wider layout; about 82px at 1360px, 102px at 1710px); h2 `clamp(30px, 4vw, 44px)`; card title 32px; body 16px; intro 19px; step name 15px, detail 13px, tag 11px mono uppercase.
- **Layout:** content max-width 1600px; side padding `clamp(20px, 5vw, 72px)`; cards have 16px radius and `clamp(20px, 3vw, 40px)` padding; 24px between cards.
- **Buttons:** 48px tall (44px for small), 8px radius; primary is the accent with dark (`--bg`) text.
- **Breakpoints:** 900px (diagrams turn vertical with chevrons rotated 90°; card header turns into one column, with the meta line, links and stack chips left-aligned under the title; demo goes to one column; trace step names hide). 600px (command menu hides key hints; line chart shows first and last x labels only). 560px (bar labels stack).
- **Motion:** only the trace, the Now-panel pulse, the switch and short fades. Everything respects `prefers-reduced-motion`.
- **Accent history:** until Dec 14, 2026 the site was graphite with a lime accent (`#B8F34A`, hover `#D9FF8F`). Piyush found it too bright; it was softened to `#B6D982`, then replaced the same day by the navy + periwinkle theme, which Piyush kept. Every neutral kept its OKLCH lightness and moved to hue 268, so text contrast didn't change. The accent has 8.1:1 contrast on `--bg`, both as text and with `--bg` text on the primary button. The variables were renamed from `--lime*` to `--accent*`.
- **Accent tints come from `--accent`:** every translucent accent (borders, washes, glows, the Now-panel pulse) is written as `color-mix(in srgb, var(--accent) N%, transparent)`, never a hard-coded `rgba(...)`. `--accent-fill` (12%) is shared by the "me" steps and the "Built by me" swatch so the legend always matches the diagram; "me" steps go to 18% on hover. Text on the 12% fill keeps at least 6.9:1 contrast. Changing `--accent` recolours the whole page. Only `public/favicon.svg` and the README badge hard-code the hex.
- **Why 1600px:** until Dec 14 the cap was 1216px. On Piyush's laptop (scaled to 1710px wide) that left about 250px empty on each side, and the page looked like it didn't fill the screen. At 1600px the diagrams also have room: step names like "Home simulator" fit on one line. Screens up to about 1360px look the same as before, because the side padding limits the width there.
- **Avoid:** gradient washes, emoji, left-border accent cards, extra accent colours.

---

## 12. Accessibility and quality requirements

- Real `<button>`, `<a href>`, `<table>`, `<dialog>`; never a clickable div.
- Touch targets at least 44px. Visible focus: 2px accent outline (`:focus-visible`).
- Text contrast at least 4.5:1 on its background.
- Every interaction works with the keyboard (steps, trace, switch, demo, charts, menu, copy).
- Live regions: trace log, line-chart announcements, copy status.
- **No JavaScript:** the page still reads. A `<noscript>` style shows all step details and hides the trace button and "Click any step" hint. It uses `!important` because scoped Astro styles have higher specificity.
- No horizontal scroll at 390px. Wide content (SQL, repo table) scrolls inside its own box.
- **Link preview:** `Base.astro` sets `og:type` website, `og:url` `https://piyushrshaw.com`, `og:title` "Piyush Ranjan Shaw · AI and software engineer", `og:description` "Backends, data pipelines and guardrails for AI features.", `og:image` `https://piyushrshaw.com/og.png` with `og:image:width` 1200 and `og:image:height` 630, and `twitter:card` summary_large_image. URLs are absolute because crawlers don't resolve relative ones. `public/og.png` (1200×630) shows the name, the headline "I build everything around the model.", a Data → Model → Guard → API strip with the model box dashed, `piyushrshaw.com` and "Open to Summer 2027 internships · AI and SWE". It's a flat PNG with no source file in the repo, so if availability or the headline changes, replace the image too. LinkedIn caches previews; after replacing the image, refresh it with LinkedIn's Post Inspector.
- **Performance:** static HTML, no framework runtime, no third-party scripts (analytics is the planned exception). The whole `dist/` is about 530 KB including fonts, the resume and `og.png` (66 KB).

---

## 13. Rules for any change (must not break)

1. **No invented data.** Every number, result, timing or claim comes from the repos, the resume or Piyush. If something's missing, use a visible placeholder like `[ACCURACY %]` and tell Piyush.
2. **Honest ownership.** `owner: "me"` only for work Piyush did. On team projects, follow the repo's own credit (SAVEL README).
3. **Copy voice:** plain, direct, first person, short sentences. Never use: delve, journey, tapestry, leverage, utilize. No Hinglish. No hype words.
4. **Keep hooks and ids stable** (section 9.8). If one must change, update every script, CSS rule and command-menu item that uses it.
5. **Scoped CSS gotcha:** classes added by JavaScript (`is-lit`, `tracing`, …) and styles that reach into child components need `:global(...)` in the parent's `<style>`.
6. **Grids that can hold long content** use `minmax(0, 1fr)`, not `1fr`.
7. **After every change:** `npm run check` (0 errors, warnings, hints), `npm run build`, then the browser checks in section 15.
8. Don't add dependencies, frameworks or third-party scripts without asking.
9. Don't commit or push unless Piyush asks.

---

## 14. Open decisions

| # | Item | Notes |
|---|---|---|
| 1 | **Phone number in `public/resume.pdf`** | The file is public on the live site. Replace it with a version without the phone number if wanted. |
| 2 | **Resume numbers are stale** | The resume says Ask-the-City covers 208,788 requests; the site shows the live count (215,992 at last build). Update the resume. |
| 3 | **SAVEL credit mismatch on the resume** | The resume says Piyush integrated Gemini and triggered the ElevenLabs calls; the repo README credits Harsh with both and lists a team of three. Since Dec 23 the site says "team of four" and "I also worked on the Gemini step" (Piyush's call), while the diagram still marks Gemini as Harsh's. Update the README in the `shaw-piyush/Savel` fork so the card's GitHub link agrees with the site, and reword the resume if needed. |
| 4 | **Years of experience** | The resume summary says "2+ years", but its Accenture dates cover about 1 year 8 months. The site avoids a year count. |
| 5 | **Masters Assistant vs resume** | Code uses Tavily web search (not on the resume); SQLite isn't wired in yet. The site follows the code. |
| 6 | **Analytics** | Plan: Cloudflare Web Analytics (one click) + Umami Cloud free plan for click events (needs a website ID). Track Resume, Email, Copy, GitHub, LinkedIn, live demo, replay buttons, demo questions and ⌘K. Use `?utm_source=` tags on shared links (LinkedIn, resume, individual applications). |
| 7 | **Masters saved runs** | Add real saved runs so its trace can replay actual answers. |
| 8 | **Live Ask-the-City demo** | When the app is deployed, "Try it" can link to or call the live API. Keep the saved answers as the fallback. |
| 9 | **workAuth and outsideWork are optional; null hides them** | Both live on `person` in `src/data/site.ts`. `workAuth` shows only in the Now panel row and the Contact line; it's set to "F-1 · CPT-eligible for Summer 2027", and Piyush is confirming that wording with UB's international student office before deploying. Never add wording like "no sponsorship required" unless Piyush gives that exact text. `outsideWork` is `null` (no sentence chosen yet). Setting it shows the Background row and nothing else. |

---

## 15. Acceptance checks (run after changes)

Test at 1710px (wide laptop: the page should fill the width), 1360px (desktop), 820px (tablet) and 390px (phone, touch), plus once with JavaScript off. The Dec 13 run (Playwright) passed 36 of 36 checks; the phone "Jump to" label was confirmed by screenshot. The latest run (Dec 14) drove the system Chrome over the DevTools protocol, with no project dependencies: 66 of 66 checks with the real config, 38 of 38 with `workAuth` and `outsideWork` both null, and 44 of 44 with both set. The Dec 23 card-layout run (same method) passed 85 of 85 at 1360px, 901px and 390px: the header and footer checks below, "Only my parts", both replays, the Schema step's details, ⌘K / Ctrl+K and "masters" + Enter, and no console errors.

**Card header and footer** (at 1360px, 901px and 390px)
- Each card's tech stack is a `<ul aria-label="Tech stack">` of `li.chip` (SAVEL 6, Ask-the-City 5, Masters 5), below the GitHub link. At 1360px and 901px it's right-aligned with the links. At 390px the header is one column and the stack is left-aligned with the links.
- No stack chips outside the header. SAVEL shows "My part: …" under the diagram. Ask-the-City and Masters have no `.foot` and no empty element at the end of the card.

**Headline results and optional lines** (at 1360px and 390px)
- SAVEL shows 1 result and Ask-the-City shows 2, under the tagline in the title column. Masters shows none, and its tagline is the last element in the title column (no extra gap).
- The Ask-the-City row-count result matches the number in the DuckDB step.
- With `workAuth` and `outsideWork` null, no Work auth row, Contact line or Outside work row appears. With them set, the work-auth text appears exactly twice (Now panel and Contact) and the outside-work text exactly once (Background).
- At 390px the result blocks stack, nothing scrolls sideways, and the Now panel's labels and values stay aligned.

**Desktop**
- No horizontal overflow; Instrument Sans and JetBrains Mono both load.
- Clicking a step opens its details with `aria-expanded="true"`; Escape closes them and focus returns to the step.
- SAVEL replay shows lines one at a time, ends with 6 lines, and the button says "Replay". Ask-the-City replay ends with 7 lines.
- "Only my parts" sets `data-only-mine="true"` on `<html>`, dims teammate and outside steps (after the 0.25 s fade), and leaves "me" steps at full opacity.
- The demo shows 4 questions; the line-chart tooltip appears on hover; Home on the focused chart announces "May 2024…"; switching questions swaps answers and `aria-pressed`; the bar tooltip appears on hover; "Show the N rows" opens the table.
- The email link is the Gmail compose URL; Copy puts the address on the clipboard and says "Copied".
- Ctrl+K opens the menu; typing "ask" filters to matching items; Esc closes; "/" opens; "masters" + Enter scrolls to the Masters card; "resume" + Enter opens `/resume.pdf` in a new tab.
- No console errors.

**Phone (390px, touch)**
- No horizontal overflow; the email link is `mailto:`; tapping the guard step shows its details; the menu button says "Jump to"; no page errors.

**JavaScript off**
- Step details are visible; the trace button is hidden.

**Link preview**
- The built `index.html` has every tag in section 12 (Link preview) with those exact values, and `dist/og.png` is a 1200×630 PNG. After a deploy, `https://piyushrshaw.com/og.png` returns 200 with `image/png`.

---

## 16. Deployment (Cloudflare Workers, static assets only)

The site is a Cloudflare Worker that only serves static assets. There is no Worker script and no Astro adapter: `npm run build` writes plain files to `dist/`, and `wrangler.jsonc` points the Worker at that folder. Don't add `@astrojs/cloudflare`; it isn't needed for a static site.

| What | Setting |
|---|---|
| Worker | `portfolio`. `wrangler.jsonc`: `name: "portfolio"`, `assets.directory: "./dist"`, `workers_dev: true` |
| Builds | Workers Builds, connected to `shaw-piyush/Portfolio_v1`, branch `main`. Build command `npm run build`; deploy command `npx wrangler deploy` (reads `wrangler.jsonc`). Every push to `main` builds and deploys. |
| Domains | Custom domains `piyushrshaw.com` and `www.piyushrshaw.com`, set on the Worker in the dashboard (not in `wrangler.jsonc`). `site` in `astro.config.mjs` is the apex domain. |
| Backup URL | `https://portfolio.piyush-shaw.workers.dev`, kept on by `workers_dev: true` |
| Deploy hook | Worker → Settings → Builds → Deploy Hooks. Its URL is the GitHub Actions secret **`CLOUDFLARE_DEPLOY_HOOK`**. |
| Node | `.node-version` pins 22.23.4 (Workers Builds defaults to Node 24). If a build log shows another version, add a `NODE_VERSION` build variable under the Worker's Settings → Builds. |

To set it up again from scratch:

1. Push the repo to GitHub (public or private; a public repo's scheduled workflow pauses after 60 days without activity, and GitHub emails before it does).
2. Cloudflare dashboard → Workers & Pages → Create → import `shaw-piyush/Portfolio_v1` as a **Worker** (not Pages). The Worker's name must match `name` in `wrangler.jsonc` (`portfolio`). Set the build command to `npm run build` and leave the deploy command as `npx wrangler deploy`.
3. Add the custom domains `piyushrshaw.com` and `www.piyushrshaw.com` on the Worker.
4. Deploy hook: Worker → Settings → Builds → Deploy Hooks → create one for `main` → copy the URL → GitHub repo Settings → Secrets and variables → Actions → secret **`CLOUDFLARE_DEPLOY_HOOK`**.
5. Test the hook: GitHub → Actions → "Scheduled rebuild" → Run workflow. A new build should appear in the Worker's build history.
6. Optional: enable Web Analytics.

The scheduled rebuild runs Sunday and Wednesday at 11:17 UTC and refreshes commit dates and Ask-the-City data.

---

## 17. Common changes (recipes)

- **Edit hero or contact copy:** `Hero.astro`, `Contact.astro` (follow the voice rules in section 13).
- **Change a step's text or details:** the project file in `src/data/projects/`. If you rename a step `id`, update its trace lines.
- **Add a project card:**
  1. Create `src/data/projects/<slug>.ts` exporting a `Project` (look at `masters.ts` for a simple one). Set `team`; a team project also needs `myPart`, and the `meta` line should say the team size.
  2. Import it in `index.astro` and add `<ProjectCard project={...} />` in order; set `index` ("04").
  3. Add a "Go to" item (and a replay item if useful) in `CommandMenu.astro`.
  4. Check every fact against the repo; mark ownership honestly.
- **Add or remove a "More on GitHub" row:** `src/data/repos.ts` (`repo` must match the GitHub repo name so the commit date works).
- **Change demo questions:** the `PICK` list in `AskDemo.astro`. Strings must match `demos.json` questions exactly.
- **Change the accent colour:** set `--accent` and `--accent-hover` in `global.css`, then the hex in `public/favicon.svg` and the README badge. Re-validate `--chart` with the dataviz checks if the hue changes. Check contrast against `--bg` and `--surface` (at least 4.5:1) and with `--bg` text on the primary button. Keep it visibly different from the blue-grey `ext` and `team` borders.
- **Replace the resume:** overwrite `public/resume.pdf`.
- **Replace the link-preview image:** overwrite `public/og.png` with a 1200×630 PNG (keep the name, or update `og:image` in `Base.astro`). Then run the live URL through LinkedIn's Post Inspector so LinkedIn drops its cached preview.
- **Refresh fallback data:** copy `snapshot.json` and `demos.json` from the ask-the-city repo into `src/data/fallback/`.
- **Change the rebuild schedule:** the cron in `.github/workflows/rebuild.yml` (UTC; keep it off the hour).
- **Change the domain:** update `site` in `astro.config.mjs`, `og:url` and `og:image` in `Base.astro`, the domain printed on `public/og.png`, and the custom domains on the Worker (section 16).
- **Add analytics events (planned, Umami):** one `<script defer src="https://cloud.umami.is/script.js" data-website-id="…">` in `Base.astro`, then `data-umami-event="<name>"` on the buttons and links to track. Confirm the attribute names against Umami's current docs first.
