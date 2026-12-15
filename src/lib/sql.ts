// Breaks one-line SQL into readable lines at top-level clauses.
// Only splits outside quotes and parentheses, so subqueries stay intact.
const CLAUSES = ["SELECT", "FROM", "WHERE", "GROUP BY", "HAVING", "ORDER BY", "LIMIT", "UNION ALL", "UNION"];

export function formatSql(sql: string): string {
  let out = "";
  let depth = 0;
  let quote: string | null = null;
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    if (quote) {
      out += ch;
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      out += ch;
      i += 1;
      continue;
    }
    if (ch === "(") depth += 1;
    if (ch === ")") depth = Math.max(0, depth - 1);
    if (depth === 0 && ch === " ") {
      const rest = sql.slice(i + 1).toUpperCase();
      const clause = CLAUSES.find((c) => rest.startsWith(`${c} `) || rest === c);
      if (clause) {
        out += "\n";
        i += 1;
        continue;
      }
      if (rest.startsWith("AND ") && /\bWHERE\b|\bHAVING\b/i.test(out.split("\n").slice(-1)[0] ?? "")) {
        out += "\n  ";
        i += 1;
        continue;
      }
    }
    out += ch;
    i += 1;
  }
  return out.trim();
}
