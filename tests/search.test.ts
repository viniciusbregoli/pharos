import { expect, test } from "bun:test";
import { entries } from "../src/entries/index.ts";
import { createSearch } from "../src/search.ts";

const search = createSearch(entries);

test.each(["artwork preview", "artwork viewer", "album cover", "expand image"])("finds the image transition for %s", (query) => {
  expect(search(query)[0]?.id).toBe("shared-element");
});

// Worded differently from the entries' own phrases, so this checks the search and not the data.
test.each([
  ["undo deleting an item", "undo-action"],
  ["keep my place when I go back", "scroll-restoration"],
  ["show me what changed", "diff-view"],
  ["space between characters", "tracking"],
  ["recover my password", "password-reset"],
  ["green computer terminal", "terminal"],
  ["install shadcn", "shadcn"],
  ["both actions compete", "action-priority"],
  ["menu opening from the share icon", "origin-aware-popover"],
  ["login box changes height between forms", "container-resize"],
  ["the other objects dont seem affected by light", "lit-sprites"],
  ["walks like im hurt", "walk-cycle"],
  ["shadows look ugly", "contact-shadow"],
  ["white blink when enemy takes damage", "hit-flash"],
  ["numbers spinning", "rolling-number"],
  ["cards appear one by one after each other", "stagger"],
  ["freeze when the punch lands", "hit-stop"],
  ["shakng screen", "screen-shake"],
  ["grass moving in the wind", "wind-sway"],
  ["big title at the top of the website", "hero-centered"],
  ["boxes of different sizes like apple", "bento-grid"],
  ["popup asking if im sure to delete", "alert-dialog"],
  ["panel coming from the right side", "side-sheet"],
  ["cmd k search", "command-palette"],
  ["text appearing like chatgpt", "streaming-text"],
  ["frosted glass", "glass-panel"],
  ["line showing where the pool ball goes", "ghost-ball"],
  ["pressed jump too late at the edge", "coyote-time"],
])("%s", (query, id) => {
  expect(search(query).slice(0, 3).map((e) => e.id)).toContain(id);
});

test("an exact name comes first", () => {
  for (const e of entries) expect(search(e.name)[0]!.id).toBe(e.id);
});

test("nonsense finds nothing", () => expect(search("zxqv blorptastic")).toEqual([]));
test("an empty query keeps everything", () => expect(search("  ")).toHaveLength(entries.length));

test("recommendations can require stronger evidence than a gallery search", () => {
  const strict = createSearch(entries, { minCoverage: 1, literalFallback: false });
  expect(strict("make it")).toEqual([]);
  expect(strict("menu popover xxzzyy")).toEqual([]);
  expect(search("menu popover xxzzyy").length).toBeGreaterThan(0);
  expect(strict("origin aware popover")[0]?.id).toBe("origin-aware-popover");
});
