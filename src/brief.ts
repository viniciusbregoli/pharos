import { byId } from "./entries/index.ts";
import { defaults } from "./player.ts";
import { recipes } from "./recipes.ts";
import type { Entry, Knobs } from "./types.ts";

export type Brief = { about: string; kind?: string; picks: string[]; settings?: Record<string, Knobs> };

/** The order things get built in, whatever order they were picked in. */
export const AREAS: [Entry["area"], string][] = [
  ["library", "Libraries"],
  ["style", "Visual styles"],
  ["type", "Type and layout"],
  ["page", "Page sections"],
  ["part", "Components"],
  ["ux", "UX patterns"],
  ["flow", "User flows"],
  ["ui", "Motion"],
  ["game", "Game feel"],
  ["compare", "Before and after"],
];

export const installCommand = (list: Entry[]) => {
  const names = [...new Set(list.flatMap((e) => e.shadcn ?? []))];
  return names.length ? `npx shadcn@latest add ${names.join(" ")}` : "";
};

/** Starting from a recipe swaps out an untouched one, but never throws away hand-picked parts. */
export function startFrom(brief: Brief, id: string): Brief {
  const recipe = recipes.find((r) => r.id === id)!;
  const untouched = !brief.picks.length || recipes.some((r) => r.picks.join() === brief.picks.join());
  return { ...brief, kind: id, picks: untouched ? [...recipe.picks] : [...new Set([...brief.picks, ...recipe.picks])] };
}

export function briefText({ about, kind, picks, settings }: Brief): string {
  const list = picks.flatMap((id) => byId.get(id) ?? []);
  const what = recipes.find((r) => r.id === kind)?.what ?? "a new project";
  const command = installCommand(list);
  const out = [`Build ${what}.${about.trim() ? ` ${about.trim()}` : ""}`];
  if (command)
    out.push(
      "",
      "If the project uses React and shadcn/ui, start with this. Otherwise build equivalents with what the project already has:",
      command,
    );
  let n = 1;
  for (const [area, title] of AREAS) {
    const group = list.filter((e) => e.area === area);
    if (group.length)
      out.push(
        "",
        `## ${title}`,
        ...group.map((e) => `\n${n++}. ${e.name}\n${e.prompt({ ...defaults(e), ...settings?.[e.id] })}`),
      );
  }
  out.push(
    "",
    "## How to work",
    "",
    "Follow the order above. Use one set of colors, type sizes and spacing throughout, taken from the project if it has them. Use real content, or clearly marked placeholders where you need something from me. Show me the result after the first three parts, before doing the rest.",
  );
  return out.join("\n");
}
