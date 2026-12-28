<img src="assets/pharos.png" width="84" height="84" alt="Pharos lighthouse above an open book">

# Pharos

Pharos is a visual dictionary for people who can picture an interaction but don't know its name. Search for “the menu grows out of the button” or “keep my place when I go back”, watch the examples, then copy a prompt with the details you chose.

Named for the lighthouse of Alexandria, Pharos includes 195 entries and 17 links to prompts for improving existing projects.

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
| `recommend` | Choose up to four patterns for one task. Returns a reason, implementation guidance and checks. |
| `search` | Find a pattern from a description such as “the menu grows out of the button”. |
| `get_pattern` | Get the gallery prompt, adjustable values, alternatives and links for an ID. |
| `compare` | Create a local command to view matching screenshots or recordings side by side. |

When editing an existing component, the agent can set `existingComponent: true` to get capture instructions before making changes. Ask it to show the before and after. The agent takes both captures with the same data and viewport, then runs the command returned by `compare`. The server never reads the captures.

You can also run `bun scripts/mcp/server.ts compare /path/before.png /path/after.png /path/review.html` locally. Use PNG, JPEG or WebP images, or two MP4 or WebM recordings up to 32 MiB each. The output is a self-contained file with both captures embedded. Use B and A to switch versions, S to show both, and Space to play or pause recordings together. Use a new output path each time.

For consistent results, pass the same `settings` to `recommend` across related screens, for example `{"container-resize":{"dur":320}}`. Use `get_pattern` to check each control's range. Pass `reducedMotion: true` for static feedback. For shadcn/ui projects, `installedShadcn` lists existing primitives so the response can identify missing ones.

Pharos runs locally over stdio. It uses curated combinations and catalog search. It has no model or API key, reads no project files and stores no conversation history. The calling agent supplies a short English task description and makes any requested edits. When the task is unclear, Pharos asks the agent for more context.

### Connect an MCP client

After `bun install --frozen-lockfile`, add a server named `pharos` to your client's MCP configuration. Replace the paths with the output of `command -v bun` and the absolute path to this checkout's server.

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
