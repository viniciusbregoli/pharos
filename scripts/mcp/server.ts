import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { z } from "zod/v4";
import { AREAS } from "../../src/brief.ts";
import { recipes } from "../../src/recipes.ts";
import { detail, search, summary } from "./catalog.ts";
import { recommend } from "./recommend.ts";
import { captureGuide, compare, comparisonCommand } from "./compare.ts";

if (process.argv[2] === "compare") {
  await compare(process.argv[3], process.argv[4], process.argv[5]);
  process.exit(0);
}

const server = new McpServer(
  { name: "pharos", version: "1.0.0" },
  {
    instructions: [
      "When asked to use Pharos, inspect the relevant screen, nearby components, design tokens and motion conventions first.",
      "Call recommend with the inferred user action in English, one interaction at a time. Do not ask the user to name patterns.",
      "When changing an existing component, set existingComponent and follow this workflow unless the user asks otherwise.",
      captureGuide,
      "Apply the smallest relevant set within the requested scope. Reuse local primitives, tokens, timings and real content over catalog examples.",
      "Use get_pattern for details. Verify the result with keyboard and reduced motion where applicable.",
    ].join(" "),
  },
);

const annotations = { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true };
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
    goal: query.describe("Short English description of what the user is doing, e.g. edit a customer without leaving the list. No code or personal data."),
    project: z.enum(recipes.map((recipe) => recipe.id)).optional().describe("Project type for broad requests. A specific task takes priority."),
    mobile: z.boolean().optional().describe("Whether the target is a phone layout."),
    existingComponent: z.boolean().optional().describe("Set before editing an existing component to plan a visual comparison."),
    reducedMotion: z.boolean().optional().describe("Request static feedback in place of motion."),
    installedShadcn: z.array(z.string()).optional().describe("Only for shadcn/ui projects. Pass installed primitive names to see which suggestions are missing."),
    settings: z.record(z.string(), controls).optional().describe("Existing control values by pattern ID from get_pattern. Reuse across related screens."),
  }),
}, async (args) => result(recommend(args)));

server.registerTool("compare", {
  description: "For existing components, capture before editing. After editing, get a local command to create an offline before and after viewer from two screenshots or recordings. Run the command and link the output.",
  annotations,
  inputSchema: z.object({
    before: z.string().describe("Absolute path to the original PNG, JPEG, WebP, MP4 or WebM."),
    after: z.string().describe("Absolute path to a matching capture after the change."),
    output: z.string().describe("Absolute path for a new .html file. Existing files are preserved."),
  }),
}, async ({ before, after, output }) => result({
  command: comparisonCommand(before, after, output),
  next: "Run locally in a POSIX shell. Open the output and compare the same interaction. Share the local file with the user and summarize what changed.",
}));

server.registerTool("search", {
  description: "Find Pharos patterns by visual description or technical name. Use recommend for design decisions.",
  annotations,
  inputSchema: z.object({
    query,
    area: z.enum([...AREAS.map(([area]) => area), "examples"]).optional().describe("part for components, ui for motion, game for game feel, examples for curated 21st.dev references."),
    limit: z.number().int().min(1).max(10).default(5),
  }),
}, async ({ query, area, limit }) => {
  const matches = search(query, area);
  return result({ matches: matches.slice(0, limit).map(summary) });
});

server.registerTool("get_pattern", {
  description: "Get the implementation prompt, controls and references. For 21st.dev examples, check example.localSource before fetching anything. Omit settings on the first call to discover ranges.",
  annotations,
  inputSchema: z.object({
    id: z.string().min(1).max(100).describe("Pattern ID from recommend or search."),
    settings: controls.optional().describe("Override numeric controls by key within the advertised ranges. Toggles use 0 or 1."),
  }),
}, async ({ id, settings }) => result(detail(id, settings)));

await server.connect(new StdioServerTransport());
