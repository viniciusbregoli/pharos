import { expect, test } from "bun:test";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { entries, byId } from "../src/entries/index.ts";
import { examples } from "../src/examples.ts";
import { relations } from "../scripts/mcp/graph.ts";
import { ranked } from "../scripts/mcp/rank.ts";
import { recommend } from "../scripts/mcp/recommend.ts";
import { indexFile, semantic } from "../scripts/mcp/semantic.ts";

test("all graph edges resolve and phone and desktop pairings stay separate", () => {
  for (const entry of entries) for (const mobile of [false, true]) {
    const graph = relations(entry, mobile);
    expect(graph.useWhen && graph.avoidWhen && graph.reducedMotion).toBeTruthy();
    for (const id of graph.pairsWith) {
      expect(id).not.toBe(entry.id);
      expect(relations(byId.get(id)!, mobile).pairsWith).toContain(entry.id);
    }
  }
  const fields = byId.get("form-field")!;
  expect(relations(fields).pairsWith).toContain("side-sheet");
  expect(relations(fields).pairsWith).not.toContain("bottom-sheet");
  expect(relations(fields, true).pairsWith).toContain("bottom-sheet");
  expect(relations(fields, true).pairsWith).not.toContain("side-sheet");
});

const matches = [{ id: "shared-element", score: 0.71 }, { id: "crossfade", score: 0.66 }];
const goal = "Keep the image connected between screens";
test("semantic candidates compete before generic project defaults and honor explicit constraints", () => {
  const plan = recommend({ goal, project: "app" }, matches);
  expect(plan.picks?.[0].id).toBe("shared-element");
  expect(plan.picks?.[0].pairsWith).toContain("scroll-restoration");
  expect(plan.candidates?.some(c => c.id === "crossfade")).toBe(true);
  expect(plan.decision).toContain("final selection");
  expect(recommend({ goal: "Upload an image and preview it" }, matches).picks?.[0].id).toBe("file-upload");
  const reduced = recommend({ goal, reducedMotion: true }, matches);
  expect(reduced.picks).toEqual([]);
  expect(reduced.candidates?.some(c => c.id === "crossfade")).toBe(false);
  expect(recommend({ goal: "make this better" }, [{ id: "crossfade", score: 0.3 }]).status).toBe("needs_context");
});

test("feedback ranks relevant patterns, filters rejections and respects search scopes", () => {
  const memory = { profile: {}, ratings: { crossfade: "preferred", "screen-shake": "preferred" } } as const;
  expect(ranked("xyzzy", "ui", matches, memory)[0].id).toBe("crossfade");
  expect(ranked("shared-element", "ui", matches, memory)[0].id).toBe("shared-element");
  expect(ranked("xyzzy", "game", matches, memory)).toEqual([]);
  expect(ranked("xyzzy", "examples", matches, memory).every(e => examples.has(e.id))).toBe(true);
  const rejection = { profile: {}, ratings: { "shared-element": "rejected", "fade-through": "preferred" } } as const;
  const plan = recommend({ goal }, matches, rejection);
  expect(plan.picks).toEqual([]);
  expect(plan.candidates?.[0].id).toBe("fade-through");
  expect(ranked("shared-element", undefined, matches, rejection).some(e => e.id === "shared-element")).toBe(false);
});

test("a saved editor only changes the matching layout and superseded sheet guidance disappears", () => {
  const memory = { profile: { desktopEditor: "dialog", mobileEditor: "bottom-sheet" }, ratings: {} } as const;
  const goal = "Edit a record from the grid";
  const desktop = recommend({ goal, installedShadcn: [] }, [], memory);
  expect(desktop.picks?.map(p => p.id)).toContain("dialog");
  expect(desktop.missingShadcn).toContain("dialog");
  expect(desktop.apply).not.toContain("sheet");
  expect(recommend({ goal, mobile: true }, [], memory).picks?.[0].id).toBe("bottom-sheet");
  expect(recommend({ goal: "Open order details from the table" }, [], memory).picks?.map(p => p.id)).toContain("side-sheet");
});

test.skipIf(!Bun.file(indexFile).size)("local embeddings recover paraphrases and keep gameplay distinct", async () => {
  for (const query of [
    "Expand the album artwork.", "Make the cover grow into the next screen.",
    "I want that smooth transition when opening a record.", goal, "A tiny photo turns into a full page when you tap it",
  ]) {
    const matches = await semantic(query);
    expect(matches?.[0].id).toBe("shared-element");
    expect(ranked(query, undefined, matches)[0].id).toBe("shared-element");
    expect(recommend({ goal: query }, matches).picks?.[0].id).toBe("shared-element");
  }
  expect((await semantic("Keep both players in view even when they move far apart"))?.[0].id).toBe("group-framing");
});

test("fresh MCP sessions share only explicit project decisions, with a model-free fallback", async () => {
  const home = await mkdtemp(join(tmpdir(), "pharos-design-"));
  const path = resolve(import.meta.dir, "../scripts/mcp/server.ts");
  const projectKey = "owner/repo:demo";
  const profile = { components: "shadcn/ui", style: "minimalism", durationMs: 240, easing: "ease-out", detailTransition: "shared-element" };
  async function session() {
    const client = new Client({ name: "pharos-memory", version: "1" });
    await client.connect(new StdioClientTransport({ command: process.execPath, args: [path], cwd: tmpdir(), env: { PHAROS_HOME: home } }));
    return {
      close: () => client.close(),
      call: (name: string, args: Record<string, unknown> = {}) => client.callTool({ name, arguments: { projectKey, ...args } }),
    };
  }
  let client = await session();
  try {
    const { call } = client;
    expect((await call("save_project", { profile })).structuredContent).toMatchObject({ profile });
    expect((await call("save_project", { profile: { settings: { "shared-element": { dur: 12 } } } })).isError).toBe(true);
    expect((await call("feedback", { id: "invented", verdict: "preferred" })).isError).toBe(true);
    expect((await call("feedback", { id: "scroll-restoration", verdict: "preferred" })).isError).toBeFalsy();
    await client.close();
    client = await session();
    const run = client.call;
    expect((await run("get_project")).structuredContent).toMatchObject({ profile, ratings: { "scroll-restoration": "preferred" } });
    expect((await run("get_project", { projectKey: "other" })).structuredContent).toEqual({ projectKey: "other", profile: {}, ratings: {} });
    const args = { goal: "Artwork preview" };
    expect((await run("recommend", args)).structuredContent).toMatchObject({
      retrieval: expect.stringContaining("keyword search only"),
      picks: [{ id: "scroll-restoration" }, { id: "shared-element", implementation: expect.stringContaining("240ms") }],
    });
    expect((await run("get_pattern", { id: "shared-element", settings: { dur: 310 } })).structuredContent).toMatchObject({ settings: { dur: 310 } });
    await run("feedback", { id: "shared-element", verdict: "rejected" });
    expect((await run("recommend", args)).structuredContent).toMatchObject({ picks: [{ id: "scroll-restoration" }] });
    await run("feedback", { id: "shared-element", verdict: "clear" });
    expect((await run("get_project")).structuredContent).toEqual({ projectKey, profile, ratings: { "scroll-restoration": "preferred" } });
    await run("save_project", { profile: null });
    expect((await run("get_project")).structuredContent).toEqual({ projectKey, profile: {}, ratings: {} });
  } finally {
    await client.close();
    await rm(home, { recursive: true, force: true });
  }
});

test("project motion choices take priority over conflicting demo prompts", () => {
  const profile = { durationMs: 240, easing: "ease-out", detailTransition: "none" } as const;
  const memory = { profile, ratings: {} };
  const edit = recommend({ goal: "Edit an album from the grid", mobile: true }, [], memory);
  expect(edit.picks?.find(p => p.id === "bottom-sheet")?.implementation).toContain("240ms ease-out");
  const detail = recommend({ goal: "Artwork preview" }, matches, memory);
  expect(detail.picks?.map(p => p.id)).toEqual(["scroll-restoration"]);
  expect(detail.candidates?.some(c => byId.get(c.id)?.area === "ui")).toBe(false);
  expect(detail.picks?.[0].pairsWith).not.toContain("fade-through");
});
