import { examples } from "../../src/examples.ts";
import type { Entry } from "../../src/types.ts";
import { pattern, search } from "./catalog.ts";
import type { Memory } from "./memory.ts";
import type { Match } from "./semantic.ts";

export function ranked(query: string, area: Entry["area"] | "examples" | undefined, matches?: Match[], memory?: Memory) {
  const scores = new Map<string, number>();
  const normalized = query.trim().toLowerCase();
  for (const { id, score, plan } of matches ?? []) {
    if (score < 0.42) break;
    if (area === "examples" ? !examples.has(id) : area && pattern(id).area !== area) continue;
    // A confident interaction match should beat an incidental word in a longer request.
    scores.set(id, plan ? Math.max(score, 0.75) : score);
  }
  for (const [i, { id, name, aka }] of search(query, area).entries()) {
    const exact = [id, name, ...aka].some(term => term.toLowerCase() === normalized);
    const lexical = 0.62 / (1 + i * 0.2);
    const similarity = scores.get(id) ?? 0;
    scores.set(id, exact ? 2 : Math.max(lexical, similarity) + 0.2 * Math.min(lexical, similarity));
  }
  return [...scores].filter(([id]) => memory?.ratings[id] !== "rejected")
    .map(([id, score]) => ({ entry: pattern(id), score: score + (memory?.ratings[id] === "preferred" ? 0.15 : 0) }))
    .sort((a, b) => b.score - a.score).map(({ entry }) => entry);
}
