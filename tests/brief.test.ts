import { expect, test } from "bun:test";
import { briefText, startFrom } from "../src/brief.ts";
import { byId } from "../src/entries/index.ts";
import { recipes } from "../src/recipes.ts";

test.each(recipes.map((r) => [r.id, r] as const))("recipe %s only uses terms that exist", (_, recipe) => {
  for (const id of recipe.picks) expect(byId.has(id)).toBe(true);
  expect(new Set(recipe.picks).size).toBe(recipe.picks.length);
});

test("switching recipes replaces an untouched one", () => {
  const landing = startFrom({ about: "Mugs", picks: [] }, "landing");
  expect(startFrom(landing, "docs")).toEqual({
    about: "Mugs",
    kind: "docs",
    picks: recipes.find((r) => r.id === "docs")!.picks,
  });
});

test("switching recipes keeps hand-picked parts", () => {
  const next = startFrom({ about: "", picks: ["gooey"] }, "docs");
  expect(next.picks[0]).toBe("gooey");
  expect(next.picks).toHaveLength(9);
});

test("the brief has one install command, the page first, and the owner's words", () => {
  const text = briefText({
    about: "Handmade mugs.",
    kind: "landing",
    picks: ["press-feedback", "dialog", "tabs", "navbar"],
  });
  expect(text).toStartWith("Build a landing page. Handmade mugs.");
  expect(text.match(/npx shadcn@latest add .+/g)).toEqual(["npx shadcn@latest add dialog tabs navigation-menu"]);
  const at = ["1. Navigation bar", "2. Dialog", "3. Tabs", "4. Press feedback"].map((s) => text.indexOf(s));
  expect(at.every((n, i) => n > (at[i - 1] ?? 0))).toBe(true);
});

test("each new area contributes its prompt, including custom type settings", () => {
  const picks = ["tracking", "inline-edit", "file-upload", "editorial", "form-spacing", "tailwind"];
  const text = briefText({ about: "", picks, settings: { tracking: { amount: 4.5 } } });
  for (const id of picks) expect(text).toContain(byId.get(id)!.name);
  expect(text).toContain("letter-spacing: 4.5px");
  expect(text).toContain("resume the failed transfer");
  expect(text).not.toContain("shadcn@latest add");
});
