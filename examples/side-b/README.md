# Side B

A fictional vinyl collection for trying Pharos on an existing React interface. All artwork is drawn in SVG. Data stays in browser storage when available. The app runs without a server or an MCP connection. The coding agent uses Pharos when you ask it to change the site.

From the repository root, install with `bun install --frozen-lockfile` and run `bun run build:side-b`. Open `dist/side-b.html`. During development, run `bun run dev` and open `/examples/side-b/`.

## Try a change

Use one of these prompts with a coding agent connected to Pharos.

> Use the Pharos MCP to make opening an album feel connected to its cover. Keep my scroll position and keyboard focus when I return. Show me before and after recordings on desktop and phone.

> Use the Pharos MCP to improve editing an existing record on a phone. Keep Save reachable and protect unfinished edits when I dismiss the panel. Show me before and after.

> Use the Pharos MCP to improve the empty state when no favorites match the selected genre. Keep my other filters intact and compare screenshots.

Select **Reset demo** and confirm before a new test. This clears local edits to the example. Use the same viewport, motion preference and sample data for each pair of captures. The first record is Solar Radio. For an empty result, choose Favorites and then Ambient.

## Keyboard

| Key | Action |
|---|---|
| Cmd+K, Ctrl+K or / | Search records and commands |
| A | Add a record |
| F | Toggle favorites |
| V | Switch between grid and list |
| R | Pick a random visible record |
| U | Undo a removal while the notification is visible |
| ? | Keyboard shortcuts and reset |
| Esc | Close a panel. Outside form controls, dismiss a notification or clear the genre filter |

Run `bun test tests/side-b.test.ts` for collection behavior and `bun run check` for type checking.
