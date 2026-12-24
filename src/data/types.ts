/** Who built a step: me, a teammate, or an outside service / input. */
export type Owner = "me" | "team" | "ext";

export interface Link {
  label: string;
  href: string;
}

export interface Step {
  id: string;
  tag: string;
  name: string;
  detail: string;
  owner: Owner;
  /** Shown when the step is clicked. */
  info: {
    text: string[];
    code?: string;
    links?: Link[];
  };
}

export interface Branch {
  branch: Step[];
}

export type FlowItem = Step | Branch;

export interface Lane {
  label?: string;
  items: FlowItem[];
}

export interface TraceLine {
  step: string;
  text: string;
}

interface ProjectBase {
  slug: string;
  index: string;
  name: string;
  tagline: string;
  meta: string;
  status: "live" | "progress";
  links: Link[];
  lanes: Lane[];
  /** Full-width step under the flow (infra). */
  band?: Step;
  /** Small facts under the flow. */
  notes?: { label: string; text: string }[];
  /**
   * Headline results in the card header, at most 2 (extras are not shown).
   * `source` says where the number comes from. It's for maintainers and is not rendered.
   */
  results?: { value: string; label: string; source: string }[];
  /** Shown as chips in the card header, under the links. */
  stack: string[];
  trace: {
    button: string;
    source: string;
    lines: TraceLine[];
  };
}

/**
 * Only team projects show a "My part" line under the diagram. On a solo project every blue
 * step is mine, so the line would repeat the diagram; solo projects can't set `myPart`.
 */
export type Project = ProjectBase & ({ team: true; myPart: string } | { team: false });

export const isBranch = (item: FlowItem): item is Branch => "branch" in item;

export function allSteps(p: Project): Step[] {
  const steps: Step[] = [];
  for (const lane of p.lanes) {
    for (const item of lane.items) {
      if (isBranch(item)) steps.push(...item.branch);
      else steps.push(item);
    }
  }
  if (p.band) steps.push(p.band);
  return steps;
}
