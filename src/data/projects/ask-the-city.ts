import type { Project } from "../types";
import { fmtDate, fmtInt, type Demo, type Snapshot } from "../../lib/remote";

const code = (path: string, label = path.split("/").slice(-1)[0]) => ({
  label,
  href: `https://github.com/shaw-piyush/ask-the-city/blob/main/${path}`,
});

const TRACE_QUESTION = "What are the 10 most common request types?";

// Built from the repo's own snapshot.json and demos.json, fetched at build time.
export function askTheCity(snapshot: Snapshot, demos: Demo[]): Project {
  const rows = fmtInt(snapshot.row_count);
  const swapped = fmtInt(snapshot.cleaning.swapped_coords_fixed);
  const labels = fmtInt(snapshot.cleaning.case_variants_fixed);
  const asOf = fmtDate(snapshot.source_rows_updated_at);

  const run = demos.find((d) => d.question === TRACE_QUESTION) ?? demos.find((d) => d.chart.type === "bar") ?? demos[0];
  const top = run?.rows[0];

  return {
    slug: "ask-the-city",
    index: "02",
    name: "Ask-the-City",
    tagline: "Ask Buffalo's 311 data a question in plain English. Get a chart and the SQL behind it.",
    meta: "Solo · Since Oct 2026",
    status: "progress",
    team: false,
    links: [{ label: "GitHub", href: "https://github.com/shaw-piyush/ask-the-city" }],
    results: [
      {
        // Same `rows` value as the DuckDB step, so the two numbers always match.
        value: rows,
        label: `311 requests cleaned and queryable, as of ${asOf}`,
        source: "ask-the-city backend/data/snapshot.json (fetched at build)",
      },
      {
        value: "47",
        label: "unsafe queries the SQL guard must reject in its tests (12 safe ones must pass)",
        source: "ask-the-city backend/tests/test_guard.py REJECTED / ALLOWED lists",
      },
    ],
    lanes: [
      {
        label: "Ingest",
        items: [
          {
            id: "source",
            tag: "Source",
            name: "Open Data Buffalo API",
            detail: "311 service requests",
            owner: "ext",
            info: {
              text: ["Buffalo's 311 service requests from May 2024 on, public domain. The ETL pulls them from the Socrata API."],
              links: [
                { label: "dataset", href: "https://data.buffalony.gov/d/3tj7-3tdz" },
                code("backend/etl/fetch.py"),
              ],
            },
          },
          {
            id: "etl",
            tag: "ETL",
            name: "Tested cleaning rules",
            detail: `Fixed ${swapped} swapped coordinates and ${labels} inconsistent labels`,
            owner: "me",
            info: {
              text: [
                `Cleaning runs before anything reaches the database, and every rule has unit tests. On the current build: ${swapped} swapped latitude and longitude pairs fixed, ${labels} label variants merged, no rows dropped.`,
              ],
              links: [code("backend/etl/load.py"), code("backend/tests/test_data_layer.py")],
            },
          },
          {
            id: "data",
            tag: "Data",
            name: "DuckDB",
            detail: `${rows} requests as of ${asOf}`,
            owner: "me",
            info: {
              text: [
                "One DuckDB file with one table, requests_311. A generated schema card describes every column to the model.",
              ],
              links: [code("backend/etl/build.py"), code("backend/data/schema_card.md")],
            },
          },
        ],
      },
      {
        label: "Ask",
        items: [
          {
            id: "q",
            tag: "Input",
            name: "Question",
            detail: "In plain English",
            owner: "ext",
            info: {
              text: ["Typed by the user. Ten demo questions are precomputed, so the page can show real answers without spending model calls."],
              links: [code("backend/scripts/precompute_demos.py")],
            },
          },
          {
            id: "llm",
            tag: "LLM",
            name: "Claude Haiku",
            detail: "Writes SQL and a chart spec",
            owner: "ext",
            info: {
              text: [
                "Claude Haiku by default, swappable through config. At most two model calls per question: the answer, plus one repair if the first SQL fails.",
              ],
              links: [code("backend/app/llm.py"), code("backend/app/pipeline.py")],
            },
          },
          {
            id: "schema",
            tag: "Schema",
            name: "Pydantic check",
            detail: "SQL + chart, or “cannot answer”",
            owner: "me",
            info: {
              text: [
                "The model has to return output that validates as SQL plus a chart spec, or an explicit “cannot answer”. Output that doesn't validate never reaches the database.",
                "The output-and-repair loop is tested against a scripted fake LLM before a real model is involved.",
              ],
              links: [code("backend/app/llm.py"), code("backend/app/charts.py"), code("backend/tests/test_llm.py")],
            },
          },
          {
            id: "guard",
            tag: "Guard",
            name: "sqlglot guard",
            detail: "One read-only SELECT over requests_311",
            owner: "me",
            info: {
              text: [
                "Parses the SQL and accepts exactly one SELECT over requests_311. Writes, file readers, system functions and other tables are rejected. Tested on 12 queries it must allow and 47 it must reject, for example:",
              ],
              code: `✓  SELECT * FROM requests_311 WHERE request_type = 'DROP TABLE'
✗  SELECT 1 FROM requests_311; DROP TABLE requests_311
✗  SELECT * FROM read_csv('a.csv')
✗  SELECT getenv('HOME')`,
              links: [code("backend/app/guard.py"), code("backend/tests/test_guard.py")],
            },
          },
          {
            id: "run",
            tag: "Run",
            name: "DuckDB query",
            detail: "Read-only, 500-row cap, 5 s timeout",
            owner: "me",
            info: {
              text: ["Runs on a read-only connection. Results are capped at 500 rows, and a query is stopped after 5 seconds."],
              links: [code("backend/app/db.py")],
            },
          },
          {
            id: "out",
            tag: "Output",
            name: "Chart + SQL",
            detail: "Shown side by side",
            owner: "me",
            info: {
              text: ["The answer comes back as rows, a chart spec and the SQL that produced it, so anyone can check what was run."],
              links: [code("backend/app/charts.py"), code("backend/app/main.py")],
            },
          },
        ],
      },
    ],
    notes: [
      { label: "Blocks", text: "DDL and DML · file readers · system functions" },
      { label: "On error", text: "the error goes back to the model for one repair attempt" },
      { label: "Limits", text: "per-IP rate limits and a daily model spend cap" },
    ],
    stack: ["Python", "FastAPI", "DuckDB", "sqlglot", "Pydantic"],
    trace: {
      button: "Replay a real run",
      source: run ? `A real run from ${fmtDate(run.as_of)} · demos.json` : "demos.json",
      lines: run
        ? [
            { step: "data", text: `Data as of ${asOf}: ${rows} requests.` },
            { step: "q", text: `Question: “${run.question}”` },
            { step: "llm", text: `Claude Haiku answered in ${fmtInt(run.timing_ms.llm)} ms.` },
            {
              step: "schema",
              text: `Valid output: SQL plus a ${run.chart.type} chart of ${run.chart.y} by ${run.chart.x}.`,
            },
            { step: "guard", text: "Guard check passed: one SELECT over requests_311." },
            {
              step: "run",
              text: `DuckDB returned ${fmtInt(run.row_count)} rows in ${fmtInt(run.timing_ms.query)} ms.`,
            },
            {
              step: "out",
              text: top ? `Top answer: ${top[0]}, ${fmtInt(Number(top[1]))} requests.` : "Chart and SQL shown.",
            },
          ]
        : [],
    },
  };
}
