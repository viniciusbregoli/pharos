import { expect, test } from "bun:test";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { entries } from "../src/entries/index.ts";
import { defaults } from "../src/player.ts";
import { recipes } from "../src/recipes.ts";
import { detail, search } from "../scripts/mcp/catalog.ts";
import { recommend } from "../scripts/mcp/recommend.ts";
import { starters } from "../scripts/mcp/starters.ts";

test.each(recipes)("the $id starter uses a focused subset of the gallery recipe", (recipe) => {
  const { picks } = starters[recipe.id];
  expect(picks.length).toBeGreaterThan(0);
  expect(picks.length).toBeLessThanOrEqual(4);
  expect(new Set(picks).size).toBe(picks.length);
  for (const id of picks) expect(recipe.picks).toContain(id);
  const plan = recommend({ goal: "Choose the best components and motions", project: recipe.id });
  expect(plan.picks?.map((p) => p.id)).toEqual(picks);
});

test.each([
  ["SaaS landing page", "landing"], ["operations dashboard", "app"], ["mobile app", "mobile"],
  ["AI chat app", "ai"], ["portfolio", "portfolio"], ["documentation site", "docs"],
  ["2D action game", "action-game"], ["farm game", "farm-game"], ["card game", "card-game"],
])("recognizes %s from a brief", (goal, kind) => {
  expect(recommend({ goal }).picks?.map((p) => p.id)).toEqual(starters[kind].picks);
});

test("unknown goals ask for context instead of guessing from an incidental match", () => {
  for (const goal of ["Use the Pharos MCP and figure out the best components and motions to use", "make this better", "for this screen", "weather widget"])
    expect(recommend({ goal }).status).toBe("needs_context");
});

test("plain language outside the curated tasks can still identify a pattern", () => {
  expect(recommend({ goal: "space between characters" }).picks?.[0].id).toBe("tracking");
});

test("specific work takes precedence over the project and adapts to the device", () => {
  const goal = "Edit a customer without leaving the list on my dashboard";
  const ids = (options: Parameters<typeof recommend>[0]) => recommend(options).picks?.map((p) => p.id);
  expect(ids({ goal })).toEqual(["data-table", "side-sheet", "form-field"]);
  expect(ids({ goal: goal + " on mobile" })).toEqual(["bottom-sheet", "form-field", "sticky-actions"]);
  expect(ids({ goal, mobile: true })).toEqual(ids({ goal, project: "mobile" }));
  expect(ids({ goal: "Dashboard where people edit tasks" })).toContain("side-sheet");
});

test("gallery detail keeps the grid visible on desktop and opens the selected thumbnail on phones", () => {
  const gallery = (goal: string, mobile = false, reducedMotion = false) =>
    recommend({ goal, mobile, reducedMotion, project: "app" }).picks?.map((p) => p.id);
  const pane = "Open a gallery entry in a detail pane while keeping the grid visible.";
  const beside = "Open a thumbnail in a gallery to inspect its details beside the list.";
  const full = "Open a gallery entry from a thumbnail grid into a full-screen detail view.";
  expect(gallery(pane)).toEqual(["resizable-panels", "fade-through", "scroll-restoration"]);
  expect(gallery(beside)).toEqual(gallery(pane));
  expect(gallery(pane, false, true)).toEqual(["resizable-panels", "scroll-restoration"]);
  expect(gallery(full, true)).toEqual(["shared-element", "scroll-restoration"]);
  expect(gallery(full, true, true)).toEqual(["scroll-restoration"]);
});

test.each([
  "Expand an album cover from a grid card into a larger artwork preview with a shared element transition.",
  "Expand an album cover from a grid card into a larger artwork viewer with a shared element transition.",
  "Open a vinyl record from its cover on a collection shelf to inspect its artwork and details, then return to the same place.",
  "Expand a book cover into a larger preview.",
  "Open a thumbnail and show a larger version.",
  "The album art grows to fill the screen.",
  "Tap a thumbnail to open a lightbox.",
  "Artwork preview",
  "Artwork viewer",
])("recognizes an artwork transition in %s", (goal) => {
  for (const mobile of [false, true]) {
    const input = { goal, project: "app", mobile, existingComponent: true };
    const result = recommend(input);
    expect(result.picks?.map((p) => p.id)).toEqual(["shared-element", "scroll-restoration"]);
    expect(result.capture).toContain("Before editing");
    expect(recommend({ ...input, reducedMotion: true }).picks?.map((p) => p.id)).toEqual(["scroll-restoration"]);
  }
});

test("preview wording keeps the subject and action in context", () => {
  const ids = (goal: string) => recommend({ goal, project: "app" }).picks?.map((p) => p.id);
  expect(ids("Upload an image and preview it")).toEqual(["file-upload"]);
  expect(ids("An image gallery carousel with previews")).toContain("carousel");
  expect(ids("Preview attack damage")).toEqual(["damage-preview"]);
  expect(ids("Open order details from the table")).toEqual(["data-table", "side-sheet"]);
  expect(ids("Open the artwork preview in a panel beside the grid")).toContain("resizable-panels");
  expect(ids("Edit an album from the grid")).toEqual(ids("Edit a record from the grid"));
  expect(ids("Edit a record in the grid with a live artwork preview")).toContain("form-field");
});

test("preserving filters on Back is a navigation task", () => {
  for (const mobile of [false, true]) {
    const goal = "Go back from a gallery detail view to the same thumbnail without losing scroll position, filters or keyboard focus.";
    const plan = recommend({ goal, mobile, project: "app" });
    expect(plan.picks?.map((p) => p.id)).toEqual(["scroll-restoration"]);
    expect(recommend({ goal: "Filter products by price", mobile }).picks?.[0].id).toBe("search-filter");
  }
});

test("the plan carries local timings into the chosen interaction", () => {
  const goal = "The login card changes height between steps";
  const settings = { "container-resize": { dur: 320 } };
  const plan = recommend({ goal, settings });
  expect(plan.picks?.find((p) => p.id === "container-resize")?.implementation).toContain("320ms");
  const reduced = recommend({ goal, settings, reducedMotion: true });
  expect(reduced.picks?.map((p) => p.id)).toEqual(["sign-in", "form-field"]);
});

test("reduced motion keeps controls and removes conflicting impact effects", () => {
  const plan = recommend({ goal: "Heavy sword attacks need more impact", reducedMotion: true });
  expect(plan.picks?.map((p) => p.id)).toContain("knockback");
  expect(JSON.stringify([plan.picks, plan.apply, plan.rationale])).not.toMatch(/shake|flash|camera/i);
  const menu = recommend({ goal: "Open an action menu", mobile: true, reducedMotion: true });
  expect(menu.picks?.map((p) => p.id)).toEqual(["bottom-sheet"]);
});

test("a project can repeat existing settings and omit already installed primitives", () => {
  const input = { goal: "SaaS landing page", settings: { "press-feedback": { scale: 0.98 } } };
  const plan = recommend(input);
  expect(plan.picks?.find((p) => p.id === "press-feedback")?.implementation).toContain("0.98");
  expect(recommend({ goal: "dashboard", installedShadcn: ["table"] }).missingShadcn).not.toContain("table");
  expect(recommend(input)).toEqual(plan);
  expect(recommend({ goal: input.goal }).missingShadcn).toBeUndefined();
  expect(recommend({ goal: "dashboard", installedShadcn: [] }).missingShadcn).toContain("table");
});

test("reduced motion preserves the task and omits animated examples", () => {
  for (const options of [{ goal: "dashboard", reducedMotion: true }, { goal: "dashboard without animations" }]) {
    const plan = recommend(options);
    expect(plan.motion).toContain("static");
    expect(plan.picks?.map((p) => p.id)).toContain("data-table");
    expect(JSON.stringify(plan)).not.toMatch(/\d+ms|shimmer/i);
  }
});

test("an effect-only request gets a static alternative when motion is disabled", () => {
  const plan = recommend({ goal: "screen shake with reduced motion" });
  expect(plan.picks).toEqual([]);
  expect(plan.apply).toContain("persistent label");
  expect(recommend({ goal: "no animation" }).status).toBe("needs_context");
});

test("every detail uses the gallery's own defaults and prompt", () => {
  for (const entry of entries) {
    const info = detail(entry.id, defaults(entry));
    expect(info.implementation).toBe(entry.prompt(defaults(entry)));
    expect(info).not.toHaveProperty("draw");
  }
});

test("settings support custom timing and reject invalid controls and values", () => {
  expect(detail("container-resize", { dur: 320 }).implementation).toContain("320ms");
  expect(() => detail("unknown")).toThrow("Unknown Pharos pattern");
  expect(() => detail("container-resize", { constructor: 1 })).toThrow("Unknown control");
  expect(() => detail("container-resize", { dur: 101 })).toThrow("steps");
  expect(() => detail("container-resize", { dur: -10 })).toThrow("between");
  expect(() => detail("y-sort", { on: 2 })).toThrow("between");
});

test("scoped search ranks within the selected area", () => {
  const matches = search("menu", "ui");
  expect(matches.length).toBeGreaterThan(0);
  expect(matches.every((entry) => entry.area === "ui")).toBe(true);
});

test("an MCP client can discover and call Pharos from outside the checkout", async () => {
  const client = new Client({ name: "pharos-test", version: "1.0.0" });
  const path = resolve(import.meta.dir, "../scripts/mcp/server.ts");
  const transport = new StdioClientTransport({ command: process.execPath, args: [path], cwd: tmpdir() });
  try {
    await client.connect(transport);
    expect(client.getServerVersion()?.name).toBe("pharos");
    expect(client.getInstructions()).toContain("inspect");
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name).sort()).toEqual(["compare", "feedback", "get_pattern", "get_project", "recommend", "save_project", "search"]);
    expect(tools.filter(tool => !tool.annotations?.readOnlyHint).map(tool => tool.name).sort()).toEqual(["feedback", "save_project"]);
    const call = (name: string, args: Record<string, unknown>) => client.callTool({ name, arguments: args });
    const plan = await call("recommend", { goal: "dashboard" });
    expect(plan.structuredContent).toMatchObject({ status: "recommended" });
    const change = await call("recommend", { goal: "dashboard", existingComponent: true });
    expect(change.structuredContent).toMatchObject({ capture: expect.stringContaining("Before editing") });
    const review = await call("compare", { before: "/tmp/old.png", after: "/tmp/new.png", output: "/tmp/change.html" });
    expect(review.structuredContent).toMatchObject({ command: expect.stringContaining(path) });
    const matches = await call("search", { query: "numbers spinning", area: "ui", limit: 1 });
    expect(matches.structuredContent).toMatchObject({ matches: [{ id: "rolling-number" }] });
    expect((await call("get_pattern", { id: "missing" })).isError).toBe(true);
    expect((await call("recommend", { goal: "   " })).isError).toBe(true);
    const info = await call("get_pattern", { id: "rolling-number", settings: { dur: 800 } });
    expect(info.structuredContent).toMatchObject({ settings: { dur: 800 } });
  } finally {
    await client.close();
  }
});
