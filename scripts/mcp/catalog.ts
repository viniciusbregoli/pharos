import { byId, entries } from "../../src/entries/index.ts";
import { defaults } from "../../src/player.ts";
import { createSearch } from "../../src/search.ts";
import type { Entry, Knobs } from "../../src/types.ts";

const indexes = new Map<Entry["area"] | undefined, (query: string) => Entry[]>();

export function search(query: string, area?: Entry["area"]) {
  let index = indexes.get(area);
  if (!index) {
    index = createSearch(area ? entries.filter((entry) => entry.area === area) : entries);
    indexes.set(area, index);
  }
  return index(query);
}

export function pattern(id: string) {
  const entry = byId.get(id);
  if (!entry) throw new Error(`Unknown Pharos pattern "${id}". Use search to find a pattern ID.`);
  return entry;
}

export function summary({ id, name, area, is }: Entry) {
  return { id, name, area, description: is };
}

export function settingsFor(entry: Entry, overrides: Knobs = {}) {
  const settings = defaults(entry);
  for (const [key, value] of Object.entries(overrides)) {
    const knob = entry.knobs[key];
    if (!Object.hasOwn(entry.knobs, key)) throw new Error(`Unknown control "${key}" for ${entry.id}.`);
    const min = knob.min ?? 0;
    const max = knob.max ?? 1;
    const step = knob.step ?? 1;
    const steps = (value - min) / step;
    if (!Number.isFinite(value) || value < min || value > max || Math.abs(steps - Math.round(steps)) > 1e-6)
      throw new Error(`${entry.id}.${key} must be between ${min} and ${max} in steps of ${step}.`);
    settings[key] = value;
  }
  return settings;
}

export function detail(id: string, overrides?: Knobs) {
  const entry = pattern(id);
  const settings = settingsFor(entry, overrides);
  return {
    ...summary(entry),
    implementation: entry.prompt(settings),
    techniques: entry.build,
    controls: entry.knobs,
    settings,
    shadcn: entry.shadcn,
    steps: entry.steps,
    alternatives: entry.near.map(([id, difference]) => ({ id, difference })),
    references: entry.links?.map(([label, url]) => ({ label, url })),
  };
}
