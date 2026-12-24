import type { Project } from "../types";

const code = (path: string, label = path) => ({
  label,
  href: `https://github.com/shaw-piyush/Savel/blob/main/${path}`,
});
const dir = (path: string, label = `${path}/`) => ({
  label,
  href: `https://github.com/shaw-piyush/Savel/tree/main/${path}`,
});

// Trace numbers come from the demo run saved in docs/samples (Nov 8, 2026):
// homes.json, series-H-13.json, state.json, accuracy.json.
export const savel: Project = {
  slug: "savel",
  index: "01",
  name: "SAVEL",
  tagline: "Blizzard welfare checks by AI voice call, instead of door to door.",
  meta: "UB Hacking 2026 · Team of 4 · Nov 2026",
  status: "live",
  team: true,
  links: [
    { label: "Live demo", href: "https://savelubhacking.us" },
    { label: "GitHub", href: "https://github.com/shaw-piyush/Savel" },
  ],
  results: [
    {
      value: "0.33°F",
      label: "forecast error an hour ahead on the demo run's simulated homes (1.66°F with one shared cooling rate)",
      source: "Savel repo docs/samples/accuracy.json: horizon 60 min, learned per-home k MAE 0.33 (n=72) vs global k 1.66",
    },
  ],
  lanes: [
    {
      items: [
        {
          id: "sim",
          tag: "Sensors",
          name: "Home simulator",
          detail: "40 synthetic homes stream temperature and CO",
          owner: "me",
          info: {
            text: [
              "Simulates 40 homes on four blocks. During the demo we could cut power to a block, block a vent, change the outdoor temperature or speed up time, and every reading streamed into the API.",
            ],
            links: [code("sim/simulator.py"), code("api/simctl.py")],
          },
        },
        {
          id: "db",
          tag: "Data",
          name: "TimescaleDB",
          detail: "Time-series storage",
          owner: "me",
          info: {
            text: [
              "Readings go into a TimescaleDB hypertable partitioned by time. Homes, calls and predictions have their own tables.",
            ],
            code: `CREATE TABLE readings (
  time      timestamptz NOT NULL,  -- simulated time
  run_id    text NOT NULL,
  home_id   text NOT NULL,
  temp_f    double precision NOT NULL,
  co_ppm    double precision NOT NULL DEFAULT 0,
  power_on  boolean NOT NULL,
  heating   boolean NOT NULL,
  outdoor_f double precision NOT NULL
);
SELECT create_hypertable('readings', by_range('time'));`,
            links: [code("api/schema.sql")],
          },
        },
        {
          id: "predict",
          tag: "API",
          name: "FastAPI prediction",
          detail: "Predicts when each home drops below 60°F and 50°F",
          owner: "me",
          info: {
            text: [
              "A loop recomputes every home every 2 seconds. Each unheated home cools by Newton's law, and the API learns a cooling rate k for each home from its own readings.",
              "On the demo run, the learned per-home k was off by 0.33°F an hour ahead, against 1.66°F with one global k.",
            ],
            code: `hours_until(T) = ln((T_now − T_out) / (T − T_out)) / k`,
            links: [code("api/predict.py"), code("api/loop.py"), code("docs/samples/accuracy.json", "accuracy sample")],
          },
        },
        {
          id: "voice",
          tag: "Voice",
          name: "ElevenLabs agent",
          detail: "Calls at-risk residents to check on them",
          owner: "team",
          info: {
            text: ["Built by Harsh. The voice agent calls residents of the homes the backend flags as at risk."],
            links: [code("api/agent/elevenlabs.py")],
          },
        },
        {
          id: "llm",
          tag: "LLM",
          name: "Gemini",
          detail: "Pulls structured results from each call",
          owner: "team",
          info: {
            text: ["Built by Harsh. Gemini reads each call and extracts structured results for responders."],
            links: [code("api/agent/extract.py")],
          },
        },
        {
          id: "ui",
          tag: "UI",
          name: "React dashboard",
          detail: "Ranked map for responders",
          owner: "team",
          info: {
            text: ["Built by Huzaifa with React, Vite, Leaflet and Recharts."],
            links: [dir("web")],
          },
        },
      ],
    },
  ],
  band: {
    id: "infra",
    tag: "Infra",
    name: "Deployment",
    detail: "Docker Compose on a Vultr VM behind Caddy runs the frontend, API, simulator and database",
    owner: "me",
    info: {
      text: [
        "One Docker Compose file on a Vultr VM, with Caddy in front for HTTPS and the savelubhacking.us domain.",
      ],
      links: [code("deploy/docker-compose.yml"), code("deploy/Caddyfile")],
    },
  },
  myPart:
    "backend, data and infra in a team of four. I built the FastAPI backend, the 40-home simulator, the TimescaleDB data model, the prediction API and the deployment on Vultr. I also worked on the Gemini step.",
  stack: ["FastAPI", "TimescaleDB", "Gemini", "ElevenLabs", "Docker", "Vultr"],
  trace: {
    button: "Replay a real run",
    source: "Home H-13 from the Nov 8 demo run, in simulated time · docs/samples",
    lines: [
      { step: "sim", text: "H-13 on Block B loses power. Indoor temperature: 66.6°F." },
      {
        step: "db",
        text: "46 readings over the next 3 h 45 min. It drops below 60°F after 50 min and below 50°F after 2 h 15 min.",
      },
      {
        step: "predict",
        text: "Learned cooling rate k = 0.141 per hour. Forecast: 20.7°F six hours out. Status: critical, risk 95.",
      },
      { step: "voice", text: "Check-in call to H-13 placed. Call status: done." },
      { step: "llm", text: "Outcome recorded from the call: none flagged." },
      { step: "ui", text: "H-13 shows up 3rd of 40 homes on the responders' ranked map." },
    ],
  },
};
