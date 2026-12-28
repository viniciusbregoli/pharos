import { entries } from "../../src/entries/index.ts";
import { examples } from "../../src/examples.ts";
import { recipes } from "../../src/recipes.ts";
import { createSearch } from "../../src/search.ts";
import type { Knobs } from "../../src/types.ts";
import { pattern, settingsFor } from "./catalog.ts";
import { relations, supportsReduced } from "./graph.ts";
import { controlsFor, projectPrompt, type Memory } from "./memory.ts";
import type { Match } from "./semantic.ts";
import { scenarioFor } from "./scenarios.ts";
import { captureGuide } from "./compare.ts";
import { starters, type Plan } from "./starters.ts";

const projects = recipes.map(({ id }) => id);

// Incidental mentions in implementation notes are too weak to justify a recommendation.
const matchIntent = createSearch(
  entries.map(({ id, name, aka, say }) => ({ id, name, aka, say, is: "", group: "", build: "" })),
  { minCoverage: 0.6, literalFallback: false },
);

function selectPlan(goal: string, mobile: boolean, matches: Match[], project?: string): Plan | undefined {
  const scenario = scenarioFor(goal, mobile);
  const interaction = matches[0]?.plan;
  if (interaction && (!scenario || interaction.picks.every(id => scenario.picks.includes(id)))) return interaction;
  if (scenario) return scenario;
  const kind = projects.find((id) => id !== "mobile" && starters[id].match.test(goal));
  if (kind) return starters[kind];

  const query = goal.replace(/\b(use|pharos|mcp|choose|best|components?|motions?|figure|out|better|project|mobile|phone|ios|android|iphone|app|(?:this|current) screen)\b/g, " ");
  const best = matches[0];
  const confident = best && (best.score >= 0.55 || (best.score >= 0.46 && best.score - (matches[1]?.score ?? 0) >= 0.1));
  const match = matchIntent(query)[0] ?? (query.trim() && confident ? best : undefined);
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

const motionPreference = /\b(reduced motion|(?:no|without|avoid|disable) (?:motion|animations?))\b/;

export function recommend({ goal, project, mobile, existingComponent, reducedMotion, installedShadcn, settings }: Request, matches: Match[] = [], memory?: Memory) {
  const text = goal.toLowerCase().replace(/[-_]/g, " ");
  const comparison = existingComponent ?? /\b(existing|before and after|redesign|restyle)\b/.test(text);
  const capture = comparison ? captureGuide : undefined;
  const onPhone = mobile ?? (project === "mobile" || starters.mobile.match.test(text));
  const saved = memory?.profile;
  const reduced = saved?.durationMs === 0 || reducedMotion || motionPreference.test(text);
  const plan = selectPlan(text.replace(motionPreference, " "), onPhone, matches, project);
  const available = (id: string) => id !== "none" && memory?.ratings[id] !== "rejected"
    && (!reduced || supportsReduced(pattern(id))) && !(id === "shared-element" && saved?.detailTransition === "none");
  const preferred = (id: string) => Number(memory?.ratings[id] === "preferred");
  const similar = matches.filter(({ id, score }) => score >= 0.44 && available(id)).slice(0, 5);
  if (!plan) return {
    status: "needs_context", capture,
    possibilities: similar.map(({ id }) => ({ id, useWhen: relations(pattern(id), onPhone).useWhen })),
    next: "Inspect the current screen and retry with the main user action or a project type. Ask the user only if the target is still unclear.",
  };

  const noTransition = saved?.detailTransition === "none" && plan.picks.includes("shared-element");
  const game = plan.picks.some(id => pattern(id).area === "game");
  const editor = onPhone ? saved?.mobileEditor : saved?.desktopEditor;
  const configured = plan.picks.map(id => {
    if (id === "shared-element" && saved?.detailTransition) return saved.detailTransition;
    if (editor && plan.picks.includes("form-field") && (id === "bottom-sheet" || id === "side-sheet")) return editor;
    return id;
  });
  const changed = configured.some((id, i) => id !== plan.picks[i] || !available(id));
  const selected = [...new Set(configured)].filter(available)
    .sort((a, b) => preferred(b) - preferred(a)).map(pattern);
  const options = new Map<string, string>();
  function suggest(id: string, reason: string) {
    if (noTransition && pattern(id).area === "ui") return;
    if (!available(id) || configured.includes(id) || plan?.picks.includes(id) || options.has(id)) return;
    if ((pattern(id).area === "game") !== game) return;
    if (onPhone ? id === "side-sheet" : id === "bottom-sheet") return;
    options.set(id, reason);
  }

  for (const id of plan.picks) {
    if (memory?.ratings[id] !== "rejected") continue;
    const entry = pattern(id);
    for (const [other, difference] of entry.near) suggest(other, difference);
    for (const other of relations(entry, onPhone).pairsWith) suggest(other, "Related interaction");
  }
  const picks = selected.map(entry => {
    const { id, name, area } = entry;
    const graph = relations(entry, onPhone);
    const pairsWith = graph.pairsWith.filter(other => available(other) && !(noTransition && pattern(other).area === "ui"));
    for (const [other, difference] of entry.near) suggest(other, difference);
    const controls = controlsFor(entry, saved, settings?.[id]);
    const values = settingsFor(entry, controls);
    const timed = area === "ui" || area === "game" || id === "side-sheet";
    const detailed = timed || selected.length === 1 || Object.keys(controls).length;
    return {
      id, name, area, preferred: !!preferred(id),
      implementation: reduced ? graph.reducedMotion : detailed ? projectPrompt(entry, values, saved, settings?.[id]) : entry.is,
      example: reduced ? undefined : examples.get(id)?.url, useWhen: graph.useWhen,
      avoidWhen: reduced ? undefined : graph.avoidWhen, pairsWith,
    };
  });
  for (const { id } of similar) suggest(id, "Similar description");
  for (const pick of picks) for (const id of pick.pairsWith) suggest(id, "Complement");
  const priority = (id: string) => preferred(id) + (similar.find(m => m.id === id)?.score ?? 0);
  const candidates = [...options].sort(([a], [b]) => priority(b) - priority(a)).slice(0, 4)
    .map(([id, reason]) => {
      const entry = pattern(id);
      const graph = relations(entry, onPhone);
      return { id, reason, useWhen: graph.useWhen, avoidWhen: graph.avoidWhen, preferred: !!preferred(id) };
    });
  const missing = installedShadcn && [...new Set(selected.flatMap((entry) => entry.shadcn ?? []))]
    .filter((name) => !installedShadcn.includes(name));
  return {
    status: "recommended",
    capture,
    rationale: !changed ? plan.rationale : reduced ? "Respect reduced motion." : "Adapt the interaction to saved project choices.",
    apply: !changed ? plan.apply : selected.length || (!reduced && candidates.length)
      ? "Keep the current layout and preserve focus. Use only compatible patterns below."
      : "Keep the layout still. Show the result immediately with a persistent label or a change in emphasis.",
    picks,
    candidates,
    decision: "You make the final selection. Compare these options with the actual screen. Choose only what serves the action, explain the tradeoff and reuse existing primitives. Call get_pattern for implementation details. Skip any option that conflicts with the request.",
    motion: reduced
      ? "Use immediate state changes and static cues. Skip decorative motion, flashes and camera movement."
      : "Reuse project timing and easing where available. Respect reduced motion with immediate state changes and static feedback.",
    verify: game
      ? "Check that cues match gameplay events and input remains responsive at different frame rates."
      : "Test narrow layouts, keyboard access, visible focus, Escape and focus return for overlays.",
    missingShadcn: missing,
  };
}
