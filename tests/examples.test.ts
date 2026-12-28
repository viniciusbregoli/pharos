import { expect, test } from "bun:test";
import { examples, searchExamples } from "../src/examples.ts";
import { entries, byId } from "../src/entries/index.ts";
import { detail, search } from "../scripts/mcp/catalog.ts";
import { recommend } from "../scripts/mcp/recommend.ts";

test("the 21st.dev shelf and MCP use the same patterns and attribution", () => {
  expect(searchExamples(entries)("")).toHaveLength(examples.size);
  for (const [id, example] of examples) {
    expect(byId.has(id)).toBe(true);
    expect(example.url).toStartWith("https://21st.dev/" + example.author + "/components/");
    expect(example.url).not.toContain("?");
    expect(example.note.length).toBeGreaterThan(40);
    expect(detail(id).example).toMatchObject(example);
  }
});

test("the shelf is searchable by author and task", () => {
  const lookup = searchExamples(entries);
  expect(lookup("validation")[0].id).toBe("form-field");
  expect(lookup("ddoemonn").map((e) => e.id)).toContain("form-field");
  expect(search("validation", "examples")).toEqual(lookup("validation"));
  expect(detail("coyote-time").example).toBeUndefined();
  const plan = recommend({ goal: "Improve form validation in an existing form field" });
  expect(plan.picks?.[0].example).toBe(examples.get("form-field")!.url);
});
