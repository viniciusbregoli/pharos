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

## Explore

- **Pages and components** show layout patterns and controls. Where applicable, the detail view includes shadcn/ui commands and links to examples on [21st.dev](https://21st.dev/community/components).
- **UX patterns and user flows** show individual interactions and longer sequences. Select any numbered step to pause on it.
- **Motion and game design** cover interface transitions, game feel, lighting and camera movement. Scrub or slow a loop to see the timing.
- **Visual styles** show the same sales dashboard in nine styles.
- **Type and layout** lets you adjust tracking, line height, grid columns and more.
- **Before and after** keeps the content fixed so you can see what each design change does.
- **Libraries** explains when to use seven different tools. The previews illustrate their roles. Each guide links to the original documentation or catalog.
- **Prompts** summarizes items from [Emil Kowalski’s collection](https://aiforui.dev/prompts). Each copied request points the agent to the original.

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
