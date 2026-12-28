import { entries } from "../../src/entries/index.ts";
import { examples } from "../../src/examples.ts";
import { recipes } from "../../src/recipes.ts";
import { createSearch } from "../../src/search.ts";
import type { Knobs } from "../../src/types.ts";
import { pattern, settingsFor } from "./catalog.ts";
import { scenarioFor } from "./scenarios.ts";
import { captureGuide } from "./compare.ts";
import { starters, type Plan } from "./starters.ts";

const projects = recipes.map(({ id }) => id);

// Incidental mentions in implementation notes are too weak to justify a recommendation.
const matchIntent = createSearch(
  entries.map(({ id, name, aka, say }) => ({ id, name, aka, say, is: "", group: "", build: "" })),
  { minCoverage: 0.6, literalFallback: false },
);

function selectPlan(goal: string, mobile: boolean, project?: string): Plan | undefined {
  const scenario = scenarioFor(goal, mobile);
  if (scenario) return scenario;
  const kind = projects.find((id) => id !== "mobile" && starters[id].match.test(goal));
  if (kind) return starters[kind];

  const query = goal.replace(/\b(use|pharos|mcp|choose|best|components?|motions?|figure|out|better|project|mobile|phone|ios|android|iphone|app|(?:this|current) screen)\b/g, " ");
  const match = matchIntent(query)[0];
  if (match) {
    const entry = pattern(match.id);
    return { picks: [entry.id], rationale: entry.is, apply: "Use only for the described interaction. Preserve the surrounding layout and existing controls." };
  }
  if (project) return starters[project];
  if (mobile) return starters.mobile;
}

export type Request = {
  goal: string;
  project?: string;
  mobile?: boolean;
  existingComponent?: boolean;
  reducedMotion?: boolean;
  installedShadcn?: string[];
  settings?: Record<string, Knobs>;
};

// Some gallery motions are also controls. Keep their behavior when transitions are disabled.
const functionalMotion = new Set(["bottom-sheet", "toast-stack", "accordion", "coach-mark", "drag-reorder", "swipe-actions", "pull-to-refresh", "hold-to-confirm"]);
const decorativeGameEffects = new Set(["screen-shake", "particle-burst", "hit-flash", "wind-sway", "afterimage", "ribbon-trail"]);
const motionPreference = /\b(reduced motion|(?:no|without|avoid|disable) (?:motion|animations?))\b/;

export function recommend({ goal, project, mobile, existingComponent, reducedMotion, installedShadcn, settings }: Request) {
  const text = goal.toLowerCase().replace(/[-_]/g, " ");
  const comparison = existingComponent ?? /\b(existing|before and after|redesign|restyle)\b/.test(text);
  const capture = comparison ? captureGuide : undefined;
  const onPhone = mobile ?? (project === "mobile" || starters.mobile.match.test(text));
  const reduced = reducedMotion || motionPreference.test(text);
  const plan = selectPlan(text.replace(motionPreference, " "), onPhone, project);
  if (!plan) return { status: "needs_context", capture, next: "Inspect the current screen and retry with the main user action or a project type. Ask the user only if the target is still unclear." };

  const candidates = plan.picks.map(pattern);
  const game = candidates.some((entry) => entry.area === "game");
  const selected = candidates.filter(({ area, id }) =>
    !reduced || (area === "ui" ? functionalMotion.has(id) : !decorativeGameEffects.has(id)),
  );
  const picks = selected.map((entry) => {
    const { id, name, area } = entry;
    const values = settingsFor(entry, settings?.[id]);
    const timed = area === "ui" || area === "game" || id === "side-sheet";
    const detailed = timed || selected.length === 1 || settings?.[id];
    if (reduced) return { id, name, area };
    return { id, name, area, implementation: detailed ? entry.prompt(values) : entry.is, example: examples.get(id)?.url };
  });
  const missing = installedShadcn && [...new Set(selected.flatMap((entry) => entry.shadcn ?? []))]
    .filter((name) => !installedShadcn.includes(name));
  return {
    status: "recommended",
    capture,
    rationale: selected.length ? plan.rationale : "The matched effect conflicts with reduced motion.",
    apply: selected.length ? plan.apply : "Keep the layout still. Show the result immediately with a persistent label or a change in emphasis.",
    picks,
    motion: reduced
      ? "Use immediate state changes and static cues. Skip decorative motion, flashes and camera movement."
      : "Reuse project timing and easing where available. Respect reduced motion with immediate state changes and static feedback.",
    verify: game
      ? "Check that cues match gameplay events and input remains responsive at different frame rates."
      : "Test narrow layouts, keyboard access, visible focus, Escape and focus return for overlays.",
    missingShadcn: missing,
  };
}
