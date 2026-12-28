import type { Entry } from "./types.ts";

export type Searchable = Pick<Entry, "name" | "aka" | "say" | "is" | "group" | "build"> & Pick<Partial<Entry>, "from">;

const FILLER = new Set(
  "a an and are as at be but by can do does doesn't dont don't effect for from game get gets has have how i im i'm in into is it its it's just kind like make me my of on one or really so some something that the their them then there they thing things this to too up ui want was what when where which with you your animation animations".split(" "),
);

const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, " ").split(/\s+/).filter(Boolean);

/** Rough stem, enough to match "shakes", "shaking" and "shake". */
const stem = (w: string) => {
  const s = w.replace(/'s$/, "").replace(/(?:ing|ed|es|s|ly|e)$/, "");
  return s.length >= 3 ? s : w;
};

const tokens = (s: string) => words(s).filter((w) => !FILLER.has(w)).map(stem);

function oneTypoApart(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 5) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const rest = (s: string, from: number) => s.slice(from);
  return rest(a, i + 1) === rest(b, i + 1) || rest(a, i) === rest(b, i + 1) || rest(a, i + 1) === rest(b, i);
}

const closeness = (query: string, word: string) =>
  query === word ? 1 : word.startsWith(query) && query.length >= 2 ? 0.7 : oneTypoApart(query, word) ? 0.5 : 0;

const FIELDS = [
  [6, (e: Searchable) => e.name],
  [5, (e: Searchable) => e.aka.join(" ")],
  [4, (e: Searchable) => e.say.join(" ")],
  [3, (e: Searchable) => e.from ?? ""],
  [2, (e: Searchable) => e.is],
  [1, (e: Searchable) => `${e.group} ${e.build}`],
] as const;

export function createSearch<T extends Searchable>(entries: T[], { minCoverage = 0.34, literalFallback = true } = {}) {
  const index = entries.map((entry) => ({ entry, fields: FIELDS.map(([weight, read]) => [weight, tokens(read(entry))] as const) }));

  return (query: string): T[] => {
    let wanted = [...new Set(tokens(query))];
    // A query made only of filler ("make it") still deserves a literal try.
    if (!wanted.length && !literalFallback) return [];
    if (!wanted.length) wanted = [...new Set(words(query).map(stem))];
    if (!wanted.length) return entries;

    const table = index.map(({ entry, fields }) => ({
      entry,
      hits: wanted.map((q) => Math.max(...fields.map(([weight, ws]) => weight * Math.max(0, ...ws.map((w) => closeness(q, w)))))),
    }));
    const rarity = wanted.map((_, i) => Math.log(1 + entries.length / (1 + table.filter((r) => r.hits[i]! > 0).length)));

    const exact = words(query).join(" ");
    const scored = table
      .map(({ entry, hits }) => {
        const covered = hits.filter((h) => h > 0).length / wanted.length;
        return { entry, covered, score: hits.reduce((sum, h, i) => sum + h * rarity[i]!, 0) * covered * (words(entry.name).join(" ") === exact ? 4 : 1) };
      })
      .filter((r) => r.covered >= minCoverage)
      .sort((a, b) => b.score - a.score);

    const best = scored[0]?.score ?? 0;
    return scored.filter((r) => r.score >= best * 0.25).map((r) => r.entry);
  };
}
