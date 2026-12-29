import { describe, expect, test } from "bun:test";
import { glossary } from "../scripts/glossary.ts";
import { byId, entries } from "../src/entries/index.ts";
import { defaults, length } from "../src/player.ts";
import { Pen } from "../src/pen.ts";
import { gallery, photo } from "../src/wire.ts";
import type { Knobs } from "../src/types.ts";

/** Records every call and rejects NaN, which canvas would silently ignore. */
function fakeCanvas() {
  const calls: string[] = [];
  const gradient = { addColorStop: () => {} };
  const ctx = new Proxy({} as Record<string, unknown>, {
    get: (own, key: string) =>
      key in own ? own[key] : (...args: unknown[]) => {
        for (const a of args) if (typeof a === "number" && !Number.isFinite(a)) throw new Error(`${key}(${args.join(", ")})`);
        calls.push(`${key}(${args.join(",")})`);
        return key.startsWith("create") ? gradient : undefined;
      },
    set: (own, key: string, value) => {
      own[key] = value;
      calls.push(`${key}=${typeof value === "object" ? "gradient" : value}`);
      return true;
    },
  });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

/** Everything `npx shadcn add` accepted in December 2026. A typo here would hand people a broken command. */
const SHADCN = "accordion alert alert-dialog aspect-ratio attachment avatar badge breadcrumb bubble button button-group calendar card carousel chart checkbox code-block collapsible combobox command context-menu dialog direction drawer dropdown-menu empty field form hover-card input input-group input-otp item kbd label marker menubar message message-scroller native-select navigation-menu pagination popover progress questionnaire radio-group resizable scroll-area select separator sheet sidebar skeleton slider sonner spinner switch table tabs textarea toast toggle toggle-group tooltip trace".split(" ");

test("ids are unique", () => expect(byId.size).toBe(entries.length));

test("photos cover their frame without stretching and inherit the group opacity", () => {
  const { ctx, calls } = fakeCanvas();
  const summit = { naturalWidth: 800, naturalHeight: 400, toString: () => "summit" } as HTMLImageElement;
  const g = new Pen(ctx, 1, { summit });
  g.group({ a: 0.4 }, () => photo(g, "summit", 20, 10, 80, 80, 5));
  expect(calls).toContain("roundRect(20,10,80,80,5)");
  expect(calls).toContain("clip()");
  expect(calls).toContain("globalAlpha=0.4");
  expect(calls).toContain("drawImage(summit,-20,10,160,80)");
  photo(g, "summit", 0, 0, 300, 100);
  expect(calls).toContain("drawImage(summit,0,-25,300,150)");
});

test("the shared element keeps the same photo from thumbnail to detail", () => {
  const entry = byId.get("shared-element")!;
  const photos = Object.fromEntries(gallery.map(name => [name, { naturalWidth: 600, naturalHeight: 400, toString: () => name }]));
  const images = (t: number) => {
    const { ctx, calls } = fakeCanvas();
    entry.draw(new Pen(ctx, 1, photos), t, defaults(entry), { x: 0, y: 0, on: false });
    return calls.filter(call => call.startsWith("drawImage("));
  };
  const grid = images(0);
  for (const name of gallery) expect(grid.some(call => call.startsWith(`drawImage(${name},`))).toBe(true);
  expect(grid.at(-1)).toStartWith("drawImage(camp,");
  const detail = images(1200);
  expect(detail).toHaveLength(1);
  expect(detail[0]).toStartWith("drawImage(camp,");
});

test("GLOSSARY.md is up to date (run `bun run build`)", async () => {
  expect(await Bun.file(new URL("../GLOSSARY.md", import.meta.url)).text()).toBe(glossary(entries));
});

describe.each(entries.map((e) => [e.id, e] as const))("%s", (_, entry) => {
  const at = (pick: "value" | "min" | "max"): Knobs =>
    Object.fromEntries(Object.entries(entry.knobs).map(([id, k]) => [id, k.toggle ? (pick === "min" ? 0 : 1) : k[pick]!]));

  test("is complete", () => {
    expect(entry.id).toMatch(/^[a-z0-9-]+$/);
    expect(entry.say.length).toBeGreaterThanOrEqual(3);
    expect(entry.aka.length).toBeGreaterThan(0);
    expect(entry.near.length).toBeGreaterThan(0);
    for (const [id] of entry.near) expect(byId.has(id) && id !== entry.id).toBe(true);
    for (const k of Object.values(entry.knobs)) if (!k.toggle) expect(k.min! <= k.value && k.value <= k.max!).toBe(true);
    for (const [, url] of entry.links ?? []) expect(url).toMatch(/^https:\/\/(ui\.shadcn\.com|21st\.dev|base-ui\.com|www\.radix-ui\.com|tailwindcss\.com|mui\.com|daisyui\.com)\//);
    for (const name of entry.shadcn ?? []) expect(SHADCN).toContain(name);
    expect(entry.poster).toBeLessThan(length(entry, defaults(entry)));
  });

  test("draws at both ends of every slider", () => {
    for (const knobs of [at("value"), at("min"), at("max")]) {
      const len = length(entry, knobs);
      expect(entry.prompt(knobs)).not.toMatch(/undefined|NaN/);
      for (let i = 0; i <= 40; i++) entry.draw(new Pen(fakeCanvas().ctx, 1), (len * i) / 40, knobs, { x: 10, y: 190, on: i % 2 === 0 });
    }
  });

  test("the same moment always looks the same", () => {
    const shot = () => {
      const { ctx, calls } = fakeCanvas();
      entry.draw(new Pen(ctx, 1), entry.poster, defaults(entry), { x: 0, y: 0, on: false });
      return calls.join("\n");
    };
    expect(shot()).toBe(shot());
  });
});

test("flows can be visited step by step and copied in full", () => {
  const flows = entries.filter(e => e.area === "flow");
  expect(flows.length).toBeGreaterThanOrEqual(9);
  for (const flow of flows) {
    expect(flow.steps!.length).toBeGreaterThanOrEqual(4);
    for (const step of flow.steps!) expect(flow.prompt({})).toContain(step);
  }
});

test("each comparison changes the drawing while keeping its advice", () => {
  const pairs = entries.filter(e => e.area === "compare");
  expect(pairs.length).toBeGreaterThanOrEqual(5);
  for (const pair of pairs) {
    const render = (after: number) => {
      const { ctx, calls } = fakeCanvas();
      pair.draw(new Pen(ctx, 1), pair.poster, {after}, {x:0, y:0, on:false});
      return calls;
    };
    expect(render(0)).not.toEqual(render(1));
    expect(pair.prompt({after:0})).toBe(pair.prompt({after:1}));
  }
});
