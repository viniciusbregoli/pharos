import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { compare, comparisonCommand } from "../scripts/mcp/compare.ts";

test("comparison commands quote input paths and only accept local matching captures", () => {
  expect(comparisonCommand("/tmp/a's.png", "/tmp/b.jpeg", "/tmp/out.html")).toContain("a'\\''s.png");
  for (const file of ["/tmp/a.png", "https://host/file.jpg", "relative.jpg", "/tmp/movie.webm", "/tmp/file.svg"])
    expect(() => comparisonCommand("/tmp/a.png", file, "/tmp/out.html")).toThrow();
  expect(() => comparisonCommand("/a.png", "/b.png", "/o.ts")).toThrow();
});

test("the local comparison embeds both captures without disclosing paths or overwriting a file", async () => {
  const dir = await mkdtemp(join(tmpdir(), "pharos-"));
  try {
    const before = join(dir, "before.png");
    const after = join(dir, "after.png");
    const output = join(dir, "comparison.html");
    const icon = Bun.file(new URL("../assets/pharos.png", import.meta.url));
    await Bun.write(before, icon);
    await Bun.write(after, icon);
    await compare(before, after, output);
    const html = await Bun.file(output).text();
    expect(html.match(/data:image\/png;base64,/g)).toHaveLength(2);
    expect(html).not.toContain(dir);
    expect(html).not.toContain("<video");
    await expect(compare(before, after, output)).rejects.toThrow("EEXIST");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("review controls accept only safe project keys and known pattern IDs", async () => {
  const dir = await mkdtemp(join(tmpdir(), "pharos-review-"));
  try {
    const before = join(dir, "before.png");
    const after = join(dir, "after.png");
    const output = join(dir, "review.html");
    const icon = Bun.file(new URL("../assets/pharos.png", import.meta.url));
    await Bun.write(before, icon);
    await Bun.write(after, icon);
    const review = { projectKey: "owner/app", patterns: ["bottom-sheet", "form-field"] };
    expect(comparisonCommand(before, after, output, review)).toContain(JSON.stringify(review));
    expect(() => comparisonCommand(before, after, output, { ...review, patterns: ["bad"] })).toThrow();
    await expect(compare(before, after, output, { ...review, projectKey: '"><script>' })).rejects.toThrow();
    await compare(before, after, output, review);
    const html = await Bun.file(output).text();
    expect(html).toContain('data-project="owner/app"');
    expect(html).toContain("color-scheme:light");
    expect(html).toContain('value="bottom-sheet"');
    expect(html).toContain('data-vote="rejected"');
    expect(html).toContain("Use the Pharos feedback tool");
    expect(html).not.toContain(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
