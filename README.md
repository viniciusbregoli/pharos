<img src="assets/pharos.png" width="84" height="84" alt="Pharos lighthouse above an open book">

# Pharos

Pharos is a visual dictionary for people who can picture an interaction but don't know its name. Search for “the menu grows out of the button” or “keep my place when I go back”, watch the examples, then copy a prompt with the details you chose.

Named for the lighthouse of Alexandria, Pharos includes 195 entries and 17 links to prompts for improving existing projects.

![Pharos showing the hero gallery, the centered hero demo and playback controls](docs/catalog.png)

Try **Pages** to compare layouts, or press **/** and describe an interaction. Select a result and slow the demo to **0.25×** to see what moves first. Use **Add to brief** to keep the pattern with your chosen settings.

## Run locally

Install [Bun](https://bun.sh/) and run these commands in the project directory.

```sh
bun install --frozen-lockfile
bun run dev
```

Use `bun run build` to generate `dist/pharos.html`. Open that file directly in a browser or copy it to another machine. The app, fonts and demos work offline. External references need an internet connection.

## Use Pharos with an agent

With the MCP server connected, ask your coding agent directly.

> Use the Pharos MCP and figure out the best components and motions for this screen. Apply them using the existing design system.

The agent inspects the project and describes the main task to Pharos. For example, a dashboard gets a stat card linked to the relevant table rows, an empty state and a loading skeleton. The agent can infer that from the screen without asking you for the component names.

| Tool | When to use it |
|---|---|
| `recommend` | Compare suggested patterns and alternatives against the actual screen. The calling agent makes the final choice and explains the tradeoff. |
| `search` | Find a pattern from a description such as “the menu grows out of the button”. |
| `get_pattern` | Inspect usage, tradeoffs, pairings, reduced motion, controls and implementation references. Pass `mobile` for phone pairings. |
| `compare` | Create a local command to view matching screenshots or recordings side by side. |
| `get_project` | Read the saved profile and pattern ratings for one project. |
| `save_project` | Replace a confirmed profile. Passing `profile: null` forgets the profile and ratings. |
| `feedback` | Mark one pattern `preferred` or `rejected` for this project. Use `clear` to remove its rating. |

When editing an existing component, the agent can set `existingComponent: true` to get capture instructions before making changes. Ask it to show the before and after. The agent takes both captures with the same data and viewport, then runs the command returned by `compare`. The server never reads the captures.

You can also run `bun scripts/mcp/server.ts compare /path/before.png /path/after.png /path/review.html` locally. Use PNG, JPEG or WebP images, or two MP4 or WebM recordings up to 32 MiB each. The output is a self-contained file with both captures embedded. Use B and A to switch versions, S to show both, and Space to play or pause recordings together. Use a new output path each time.

For consistent results, pass the same `settings` to `recommend` across related screens, for example `{"container-resize":{"dur":320}}`. Use `get_pattern` to check each control's range. Pass `reducedMotion: true` for static feedback. For shadcn/ui projects, `installedShadcn` lists existing primitives so the response can identify missing ones.

### Local semantic search

Run `bun run setup:semantic` once after installing dependencies. This downloads a pinned [MiniLM model and tokenizer](https://huggingface.co/Xenova/all-MiniLM-L6-v2), checks their SHA-256 digests, installs ONNX Runtime locally and indexes catalog descriptions, examples of user wording and public 21st.dev notes. Repeat after catalog or interaction example changes and restart the server. Private component source stays outside the index.

Pharos runs over stdio. Queries stay local and need no API key. The `retrieval` field reports the active mode. Missing, outdated or unsupported model installations fall back to keyword search and curated plans. Search combines exact names, word matches and semantic similarity. Recommendations retain curated plans for known actions and use semantic matches for unfamiliar wording and alternatives. If the evidence is weak, the agent gets a request for context.

Pharos derives pairings from patterns used together for the same task and device. Each entry links to alternatives with their differences. Selected interactions have additional guidance on when to use or avoid them. A paired pattern is optional. For example, preserve scroll position when returning to a collection and skip the animated transition under reduced motion.

Pharos also matches descriptions of an entire task. For example, “I picked a category and now I can't see any of my saved items” can match a filtered collection with no results. The agent checks whether items still exist, explains the active filter and offers to clear just that choice while preserving the sort order. To run the model-backed regression tests, run `bun run setup:semantic` before `bun test`.

### Save decisions and review a change

The agent passes a stable `projectKey` such as `owner/repo:side-b` across worktrees and sessions. The separate `project` field describes the kind of app. Omitting the key keeps a request independent of stored preferences. Pharos reads no project files and stores no conversations. Profiles and ratings live in `~/.local/share/pharos-mcp/projects/memory.sqlite`. Set `PHAROS_HOME` to change the root for memory, examples and model files together.

> Use Pharos. Remember that Side B uses shadcn/ui, 240 ms ease-out transitions, a side sheet for desktop editing and a bottom sheet on phones.

The agent reads `get_project` before replacing the profile with `save_project` so it can preserve unrelated fields. An example request follows.

```json
{
  "projectKey": "owner/repo:side-b",
  "profile": {
    "components": "shadcn/ui",
    "durationMs": 240,
    "easing": "ease-out",
    "desktopEditor": "side-sheet",
    "mobileEditor": "bottom-sheet",
    "detailTransition": "shared-element"
  }
}
```

An explicit control value takes priority over saved pattern settings and general timing. Gallery sliders retain valid steps even when the implementation uses another duration. Zero duration requests static feedback.

For visual feedback, include `"review": {"projectKey":"owner/repo:side-b","patterns":["bottom-sheet","form-field"]}` in `compare`. The resulting HTML contains the project key and captures. Select a pattern and press P to prefer, R to reject or C to clear. Paste the copied message into the agent to record the decision. The offline file cannot update the database on its own. Cmd+K, Ctrl+K or ? opens commands. Escape closes the menu.

Preferred patterns rank higher among relevant options. Rejected patterns are excluded from recommendations and search for that key. Direct lookups by ID remain available. To rate without opening a comparison, tell the agent which pattern to remember and for which project.

### Connect an MCP client

Paste this into any agent that can run commands. **Add to agent** on [the site](https://pharos.viniciusbregoli.dev/) copies the same request.

> Read https://pharos.viniciusbregoli.dev/install.md and follow it to add the Pharos MCP server to this agent.

[docs/install.md](docs/install.md) is the source of that guide and also covers manual setup for each client. It needs Bun but no checkout.

To run the server from a checkout instead, after `bun install --frozen-lockfile`, add a server named `pharos` to your client's MCP configuration. Replace the paths with the output of `command -v bun` and the absolute path to this checkout's server.

```json
{
  "mcpServers": {
    "pharos": {
      "command": "/absolute/path/to/bun",
      "args": ["/absolute/path/to/pharos/scripts/mcp/server.ts"]
    }
  }
}
```

For a server independent of the checkout, run `bun run build:mcp`, copy `dist/pharos.mjs` to a stable location and use that absolute path in `args`. Rebuild and replace the copy after catalog changes. Restart the client after changing the server.

In T3 Code, set `eager: true` on the Pharos MCP server so T3 starts it at session launch. Keep the existing command and arguments, including `--stdio` if configured. Verify discovery in a fresh provider session by listing all seven tools and calling `get_project` with a test key. An older session may retain the four original tools after a server upgrade. The local embedding model loads on the first query.

### Publish the site

`bun run build` writes the hosted files to `dist/site`: the gallery, `install.md` and the bundled `pharos.mjs`. Copy all three to the root of the `gh-pages` branch, keeping `CNAME` and `.nojekyll`. Agents install from these files, so publish them together after changing the server.

## Explore

- **21st.dev** collects examples by task. Open the section from the sidebar or Cmd+K, then search by technique or author. Each entry pairs a Pharos demo with an original implementation note and a link to the creator. **Copy for agent** includes the pattern ID and the source link.
- **Pages and components** show layout patterns and controls. Where applicable, the detail view includes shadcn/ui commands and links to examples on [21st.dev](https://21st.dev/community/components).
- **UX patterns and user flows** show individual interactions and longer sequences. Select any numbered step to pause on it.
- **Motion and game design** cover interface transitions, game feel, lighting and camera movement. Scrub or slow a loop to see the timing.
- **Visual styles** show the same sales dashboard in nine styles.
- **Type and layout** lets you adjust tracking, line height, grid columns and more.
- **Before and after** keeps the content fixed so you can see what each design change does.
- **Libraries** explains when to use seven different tools. The previews illustrate their roles. Each guide links to the original documentation or catalog.
- **Prompts** summarizes items from [Emil Kowalski’s collection](https://aiforui.dev/prompts). Each copied request points the agent to the original.

### Local implementation references

Use MCP `search` with `area: "examples"` to narrow results to the 21st.dev selection. `get_pattern` returns the author, link and implementation note. When the corresponding reference exists at `~/.local/share/pharos-mcp/examples/<pattern-id>.tsx.txt`, the response includes its path as `example.localSource`. Pharos checks whether the file exists without loading or running the code.

The public repo and offline gallery include no third-party component source from this collection. Local references may depend on separate packages, project helpers or assets. Check the author's license and dependencies before adapting an example.

## Make a brief

Choose a project on the All terms screen, or pick individual terms with **Add to brief**. Adjusting a selected demo updates its prompt in your brief. Add a description and choose **Copy brief** to get the complete instructions. Your browser stores the brief locally.

Earlier Alexandria builds used `dist/alexandria.html`. The build still writes a copy there so existing bookmarks work. If your browser isolates storage per file, open that copy to access your previous brief.

| Shortcut | Action |
|---|---|
| Cmd+K or Ctrl+K | Find commands and terms |
| / | Focus search |
| B | Open the brief |
| P | Pause or resume shelf previews |
| ? | Show shortcuts |
| Esc | Close a dialog, clear search or go back |

## Add a term

1. Search [GLOSSARY.md](GLOSSARY.md) first. Add alternative descriptions to an existing entry’s `say` list when appropriate.
2. Add the term in [src/entries](src/entries). [Entry](src/types.ts) documents the fields. Register new groups in [the entry index](src/entries/index.ts).
3. Draw on a 320 by 200 canvas using [Pen](src/pen.ts). Use `C.accent` for interface highlights and `C.hot` for night scenes. Keep each frame deterministic so it can be scrubbed. Set `still` for static comparisons.
4. Include a prompt, related terms and any relevant links. Use [the recipes](src/recipes.ts) for common project combinations.
5. Run `bun run check`, `bun run build` and `bun test`. The build regenerates the plain-text glossary.

The interface uses React, [shadcn/ui](https://ui.shadcn.com/) and [Tailwind CSS](https://tailwindcss.com/). Vite serves the development app. Bun bundles the standalone version. Familjen Grotesk is distributed under the [SIL Open Font License](assets/fonts/OFL.txt).

## Example website

[Side B](examples/side-b/README.md) is a fictional record collection for testing Pharos recommendations on an existing interface. Run `bun run build:side-b` and open `dist/side-b.html`. The example includes repeatable prompts for comparing the original and edited versions.
