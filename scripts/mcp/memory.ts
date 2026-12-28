import { Database } from "bun:sqlite";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod/v4";
import { byId } from "../../src/entries/index.ts";
import type { Entry, Knobs } from "../../src/types.ts";
import { pattern, settingsFor } from "./catalog.ts";
import { relations } from "./graph.ts";
import { home } from "./home.ts";

export const projectKey = z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,119}$/)
  .describe("Stable project slug such as owner/repo or owner/repo:app. Use the same key across worktrees. Never include credentials.");
export const patternId = z.string().refine(id => byId.has(id), "Unknown pattern ID.");
export const profile = z.strictObject({
  components: z.string().regex(/^[a-zA-Z0-9 .@/,+_-]{1,80}$/).optional(),
  style: z.string().refine(id => byId.get(id)?.area === "style", "Choose a style ID.").optional(),
  durationMs: z.number().int().min(0).max(5000).optional(),
  easing: z.enum(["linear", "ease", "ease-in", "ease-out", "ease-in-out", "spring"]).optional(),
  detailTransition: z.enum(["shared-element", "shared-axis", "crossfade", "fade-through", "none"]).optional(),
  desktopEditor: z.enum(["side-sheet", "dialog", "inline-edit"]).optional(),
  mobileEditor: z.enum(["bottom-sheet", "dialog", "inline-edit"]).optional(),
  settings: z.record(patternId, z.record(z.string(), z.number())).optional(),
});
export const verdict = z.enum(["preferred", "rejected", "clear"]);
type Profile = z.infer<typeof profile>;
export type Memory = { profile: Profile; ratings: Record<string, "preferred" | "rejected"> };

export class ProjectStore {
  constructor(private readonly dir = join(home, "projects")) {}

  private open(write: boolean) {
    const file = join(this.dir, "memory.sqlite");
    if (!write && !existsSync(file)) return;
    if (write) mkdirSync(this.dir, { recursive: true, mode: 0o700 });
    const db = new Database(file, write ? { create: true } : { readonly: true });
    db.exec("PRAGMA busy_timeout = 3000");
    if (write) db.exec(`
      CREATE TABLE IF NOT EXISTS profiles (project TEXT PRIMARY KEY, data TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS ratings (project TEXT, id TEXT, verdict TEXT NOT NULL, PRIMARY KEY(project, id));
    `);
    return db;
  }

  read(key: string): Memory {
    const db = this.open(false);
    if (!db) return { profile: {}, ratings: {} };
    try {
      const row = db.query<{ data: string }, [string]>("SELECT data FROM profiles WHERE project = ?").get(key);
      const rows = db.query<{ id: string; verdict: "preferred" | "rejected" }, [string]>("SELECT id, verdict FROM ratings WHERE project = ?").all(key);
      return { profile: row ? JSON.parse(row.data) : {}, ratings: Object.fromEntries(rows.map(r => [r.id, r.verdict])) };
    } finally {
      db.close();
    }
  }

  save(key: string, input: Profile | null) {
    const values = input && profile.parse(input);
    for (const [id, controls] of Object.entries(values?.settings ?? {})) settingsFor(pattern(id), controls);
    const db = this.open(true)!;
    try {
      if (values) db.run("INSERT OR REPLACE INTO profiles VALUES (?, ?)", [key, JSON.stringify(values)]);
      else db.transaction(() => {
        db.run("DELETE FROM profiles WHERE project = ?", [key]);
        db.run("DELETE FROM ratings WHERE project = ?", [key]);
      })();
    } finally {
      db.close();
    }
  }

  rate(key: string, id: string, vote: z.infer<typeof verdict>) {
    pattern(id);
    const db = this.open(true)!;
    try {
      if (vote === "clear") db.run("DELETE FROM ratings WHERE project = ? AND id = ?", [key, id]);
      else db.run("INSERT OR REPLACE INTO ratings VALUES (?, ?, ?)", [key, id, vote]);
    } finally {
      db.close();
    }
  }
}

export function controlsFor(entry: Entry, saved?: Profile, overrides?: Knobs) {
  const duration = saved?.durationMs;
  const knob = entry.knobs.dur;
  const settings = { ...saved?.settings?.[entry.id], ...overrides };
  // A project token can fall outside the demo's slider range or step.
  if (duration !== undefined && knob?.unit === "ms" && settings.dur === undefined) {
    const min = knob.min ?? 0;
    if (duration >= min && duration <= (knob.max ?? 1) && (duration - min) % (knob.step ?? 1) === 0)
      settings.dur = duration;
  }
  return settings;
}

// Keep gallery slider settings valid even when the implementation uses a different project token.
export function projectPrompt(entry: Entry, settings: Knobs, saved?: Profile, overrides?: Knobs) {
  if (saved?.durationMs === 0) return relations(entry).reducedMotion;
  if (entry.knobs.dur?.unit !== "ms" && entry.id !== "side-sheet") return entry.prompt(settings);
  const duration = overrides?.dur ?? saved?.settings?.[entry.id]?.dur ?? saved?.durationMs;
  if (saved?.easing || (duration !== undefined && duration !== settings.dur)) {
    const timing = [duration !== undefined ? `${duration}ms` : "", saved?.easing].filter(Boolean).join(" ");
    return `${entry.is} Use the project timing (${timing}) for this transition.`;
  }
  return entry.prompt(settings);
}
