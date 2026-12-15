export interface Repo {
  name: string;
  repo: string;
  /** Shown when the last-commit date can't be fetched. */
  meta: string;
  status?: string;
  description: string;
  stack: string;
}

export const repos: Repo[] = [
  {
    name: "safe-sql-mcp",
    repo: "safe-sql-mcp",
    status: "In progress",
    meta: "In progress · Nov 2026",
    description:
      "An MCP server that gives AI agents read-only access to Postgres, plus a text-to-SQL agent. Read-only is enforced twice: by a SQL allowlist and by database grants.",
    stack: "Python · MCP · Postgres",
  },
  {
    name: "LLM routers on RouterBench",
    repo: "EAS510-project2-pshaw-avimtaaj",
    status: "EAS 510 · Team of 2",
    meta: "EAS 510 · Team of 2 · Fall 2026",
    description:
      "Decides, prompt by prompt, whether Mixtral-8x7B is good enough or GPT-4 is needed. Compares 3 prompt representations across 5 routers, with leave-one-benchmark-out tests.",
    stack: "Python · scikit-learn · MiniLM",
  },
  {
    name: "Premier League Predictor",
    repo: "Premier-League-Predictor",
    status: "In progress",
    meta: "In progress · Mar 2026",
    description:
      "A random forest that predicts Premier League results from 3 seasons of data, using points per game, average goals, shots on target and rolling 5-game form.",
    stack: "Python · scikit-learn",
  },
];
