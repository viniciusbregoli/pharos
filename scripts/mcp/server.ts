import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { z } from "zod/v4";
import { AREAS } from "../../src/brief.ts";
import { recipes } from "../../src/recipes.ts";
import { detail, pattern, summary } from "./catalog.ts";
import { controlsFor, projectPrompt, patternId, profile, ProjectStore, projectKey, verdict } from "./memory.ts";
import { ranked } from "./rank.ts";
import { semantic } from "./semantic.ts";
import { recommend } from "./recommend.ts";
import { captureGuide, compare, comparisonCommand, review } from "./compare.ts";

if (process.argv[2] === "compare") {
  await compare(process.argv[3], process.argv[4], process.argv[5], process.argv[6] ? JSON.parse(process.argv[6]) : undefined);
  process.exit(0);
}

const server = new McpServer(
  { name: "pharos", version: "1.1.1" },
  {
    instructions: [
      "When asked to use Pharos, inspect the relevant screen, nearby components, design tokens and motion conventions first.",
      "Call recommend with the inferred user action in English, one interaction at a time. Do not ask the user to name patterns.",
      "Pass the same stable projectKey (owner/repo, optionally :app) across calls. Use the returned project conventions unless the current request overrides them.",
      "You choose the final patterns. Weigh tradeoffs against the existing code. Never assume a candidate is required.",
      "Only save confirmed conventions or explicit user ratings. Never infer a rating from an edit.",
      "When changing an existing component, set existingComponent and follow this workflow unless the user asks otherwise.",
      captureGuide,
      "Apply the smallest relevant set within the requested scope. Reuse local primitives, tokens, timings and real content over catalog examples.",
      "Use get_pattern for details. Verify the result with keyboard and reduced motion where applicable.",
    ].join(" "),
  },
);

const annotations = { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true };
const writes = { ...annotations, readOnlyHint: false, destructiveHint: true };
const store = new ProjectStore();
const memoryFor = (key?: string) => key ? store.read(key) : undefined;
const retrieval = (matches: unknown) => matches ? "local MiniLM and keyword search" : "keyword search only. Run bun run setup:semantic in Pharos and restart the server.";
const query = z.string().trim().min(1).max(500).regex(/[\p{L}\p{N}]/u, "Include a word or pattern ID.");
const controls = z.record(z.string(), z.number());
const result = (data: Record<string, unknown>) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data) }],
  structuredContent: data,
});

server.registerTool("recommend", {
  description: "Start here to choose Pharos components and motions for a screen, flow or game. Inspect the project first, infer the main action, then adapt these choices to the existing code.",
  annotations,
  inputSchema: z.object({
    projectKey: projectKey.optional(),
    goal: query.describe("Short English description of what the user is doing, e.g. edit a customer without leaving the list. No code or personal data."),
    project: z.enum(recipes.map((recipe) => recipe.id)).optional().describe("Project type for broad requests. A specific task takes priority."),
    mobile: z.boolean().optional().describe("Whether the target is a phone layout."),
    existingComponent: z.boolean().optional().describe("Set before editing an existing component to plan a visual comparison."),
    reducedMotion: z.boolean().optional().describe("Request static feedback in place of motion."),
    installedShadcn: z.array(z.string()).optional().describe("Only for shadcn/ui projects. Pass installed primitive names to see which suggestions are missing."),
    settings: z.record(z.string(), controls).optional().describe("Existing control values by pattern ID from get_pattern. Reuse across related screens."),
  }),
}, async ({ projectKey, ...args }) => {
  const memory = memoryFor(projectKey);
  const matches = await semantic(args.goal);
  return result({ ...recommend(args, matches, memory), projectKey, memory, retrieval: retrieval(matches) });
});

server.registerTool("get_project", {
  description: "Read this project's local design conventions and explicit feedback before updating them.",
  annotations,
  inputSchema: z.object({ projectKey }),
}, async ({ projectKey }) => result({ projectKey, ...store.read(projectKey) }));

server.registerTool("save_project", {
  description: "Only on user confirmation, replace this project's design profile. Read get_project first and retain unrelated fields. A null profile forgets both conventions and ratings.",
  annotations: writes,
  inputSchema: z.object({ projectKey, profile: profile.nullable() }),
}, async ({ projectKey, profile }) => {
  store.save(projectKey, profile);
  return result({ projectKey, ...store.read(projectKey) });
});

server.registerTool("feedback", {
  description: "Record an explicit user verdict for one pattern in one project. Preferred boosts relevant matches, rejected excludes the pattern, clear removes the vote.",
  annotations: writes,
  inputSchema: z.object({ projectKey, id: patternId, verdict }),
}, async ({ projectKey, id, verdict }) => {
  store.rate(projectKey, id, verdict);
  return result({ projectKey, id, verdict });
});

server.registerTool("compare", {
  description: "For existing components, capture before editing. After editing, get a local command to create an offline before and after viewer from two screenshots or recordings. Run the command and link the output.",
  annotations,
  inputSchema: z.object({
    before: z.string().describe("Absolute path to the original PNG, JPEG, WebP, MP4 or WebM."),
    after: z.string().describe("Absolute path to a matching capture after the change."),
    output: z.string().describe("Absolute path for a new .html file. Existing files are preserved."),
    review: review.optional().describe("Enable feedback for the patterns actually applied. The local file will display this project key."),
  }),
}, async ({ before, after, output, review }) => result({
  command: comparisonCommand(before, after, output, review),
  next: "Run locally in a POSIX shell. Open the output and compare the same interaction. Share the local file with the user and summarize what changed.",
}));

server.registerTool("search", {
  description: "Find Pharos patterns by visual description or technical name. Use recommend for design decisions.",
  annotations,
  inputSchema: z.object({
    query,
    projectKey: projectKey.optional(),
    area: z.enum([...AREAS.map(([area]) => area), "examples"]).optional().describe("part for components, ui for motion, game for game feel, examples for curated 21st.dev references."),
    limit: z.number().int().min(1).max(10).default(5),
  }),
}, async ({ query, area, limit, projectKey }) => {
  const matches = await semantic(query);
  const entries = ranked(query, area, matches, memoryFor(projectKey));
  return result({ matches: entries.slice(0, limit).map(summary), retrieval: retrieval(matches) });
});

server.registerTool("get_pattern", {
  description: "Get the implementation prompt, controls and references. For 21st.dev examples, check example.localSource before fetching anything. Omit settings on the first call to discover ranges.",
  annotations,
  inputSchema: z.object({
    id: patternId.describe("Pattern ID from recommend or search."),
    projectKey: projectKey.optional(),
    mobile: z.boolean().optional(),
    settings: controls.optional().describe("Override numeric controls by key within the advertised ranges. Toggles use 0 or 1."),
  }),
}, async ({ id, projectKey, settings, mobile }) => {
  const memory = memoryFor(projectKey);
  const values = controlsFor(pattern(id), memory?.profile, settings);
  const info = detail(id, values, mobile);
  return result({ ...info, implementation: projectPrompt(pattern(id), info.settings, memory?.profile, settings), profile: memory?.profile, rating: memory?.ratings[id] });
});

await server.connect(new StdioServerTransport());
