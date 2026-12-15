// Build-time data from GitHub. Every fetch has a timeout and a fallback,
// so a slow or failed request never breaks the build.

import fallbackDemos from "../data/fallback/demos.json";
import fallbackSnapshot from "../data/fallback/snapshot.json";

const OWNER = "shaw-piyush";
const TZ = "America/New_York";

async function fetchText(url: string, timeoutMs = 8000): Promise<string | null> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctl.signal });
    if (!res.ok) {
      console.warn(`[remote] ${url} -> HTTP ${res.status}, using fallback`);
      return null;
    }
    return await res.text();
  } catch (err) {
    console.warn(`[remote] ${url} failed (${(err as Error).message}), using fallback`);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Date of the latest commit on a repo's main branch.
 * Reads the public commits feed, which needs no token and isn't subject to
 * the API's low unauthenticated rate limit on shared build machines.
 */
export async function lastCommit(repo: string, branch = "main"): Promise<Date | null> {
  const xml = await fetchText(`https://github.com/${OWNER}/${repo}/commits/${branch}.atom`);
  const m = xml?.match(/<entry>[\s\S]*?<updated>([^<]+)<\/updated>/);
  if (!m) return null;
  const d = new Date(m[1]);
  return Number.isNaN(d.getTime()) ? null : d;
}

export interface Snapshot {
  row_count: number;
  source_rows_updated_at: string;
  cleaning: { swapped_coords_fixed: number; case_variants_fixed: number; raw_rows: number; loaded_rows: number };
}

export interface Demo {
  question: string;
  sql: string;
  chart: { type: "line" | "bar" | "table"; x: string; y: string; title: string };
  columns: string[];
  rows: (string | number)[][];
  row_count: number;
  explanation: string;
  as_of: string;
  timing_ms: { llm: number; query: number };
}

const RAW = `https://raw.githubusercontent.com/${OWNER}/ask-the-city/main`;

export async function askTheCityData(): Promise<{ snapshot: Snapshot; demos: Demo[] }> {
  const [snapText, demosText] = await Promise.all([
    fetchText(`${RAW}/backend/data/snapshot.json`),
    fetchText(`${RAW}/frontend/public/demos.json`),
  ]);
  const parse = <T,>(text: string | null, fallback: T): T => {
    if (!text) return fallback;
    try {
      return JSON.parse(text) as T;
    } catch {
      return fallback;
    }
  };
  return {
    snapshot: parse(snapText, fallbackSnapshot as Snapshot),
    demos: parse(demosText, fallbackDemos as Demo[]),
  };
}

export const fmtInt = (n: number) => n.toLocaleString("en-US");

/** "Dec 13" (or "Dec 13, 2025" when not this year). */
export function fmtDay(d: Date, now = new Date()): string {
  const sameYear =
    d.toLocaleString("en-US", { timeZone: TZ, year: "numeric" }) ===
    now.toLocaleString("en-US", { timeZone: TZ, year: "numeric" });
  return d.toLocaleString("en-US", {
    timeZone: TZ,
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

/**
 * "Dec 8, 2026" from an ISO date or "2026-12-08", with non-breaking spaces ( )
 * between month, day and year so a date never wraps across lines.
 */
export function fmtDate(iso: string): string {
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00Z`) : new Date(iso);
  return d
    .toLocaleString("en-US", { timeZone: TZ, month: "short", day: "numeric", year: "numeric" })
    .replace(/\s/g, " ");
}
