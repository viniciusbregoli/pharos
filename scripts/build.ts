// Keep the standalone page usable over file:// without any network requests.
import { $ } from "bun";
import { resolve } from "node:path";
import { entries } from "../src/entries/index.ts";
import { gallery } from "../src/wire.ts";
import { glossary } from "./glossary.ts";

const root = new URL("..", import.meta.url).pathname;
const read = (path: string) => Bun.file(root + path).text();
const base64 = async (path: string) => Buffer.from(await Bun.file(resolve(root, path)).arrayBuffer()).toString("base64");

const bundle = await Bun.build({
  entrypoints: [root + "src/app.tsx"],
  target: "browser",
  plugins: [{
    name: "inline-scenes",
    setup(build) {
      build.onLoad({ filter: /\.webp$/ }, async ({ path }) => ({
        loader: "text",
        contents: "data:image/webp;base64," + await base64(path),
      }));
    },
  }],
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
if (!bundle.success) throw new AggregateError(bundle.logs, "Bundling failed");
const js = (await bundle.outputs[0]!.text()).replaceAll("</script", "<\\/script");
if (js.match(/data:image\/webp;base64,\w/g)?.length !== gallery.length) throw new Error("Missing demo photos");

const font = "assets/fonts/familjen-grotesk-latin-wght-normal.woff2";
const compiled = await $`bunx --bun tailwindcss -i ./src/style.css --minify`.cwd(root).text();
const css = compiled.replace("../" + font, `data:font/woff2;base64,${await base64(font)}`);

const html = (await read("index.html"))
  .replace('href="./assets/pharos.png"', `href="data:image/png;base64,${await base64("assets/pharos.png")}"`)
  .replace('<link rel="stylesheet" href="./src/style.css" />', () => `<style>${css}</style>`)
  .replace('<script type="module" src="./src/app.tsx"></script>', () => `<script type="module">${js}</script>`);
if (/(?:src|href)="\.\//.test(html) || !css.includes("data:font/woff2")) throw new Error("Unbundled asset");

await Bun.write(root + "dist/pharos.html", html);
// Existing bookmarks and file-scoped local storage still use the original path.
await Bun.write(root + "dist/alexandria.html", html);

// The hosted copy also serves the MCP server and the guide agents follow to install it.
const server = await Bun.build({ entrypoints: [root + "scripts/mcp/server.ts"], target: "bun" });
if (!server.success) throw new AggregateError(server.logs, "Bundling the MCP server failed");
await Bun.write(root + "dist/site/index.html", html);
await Bun.write(root + "dist/site/install.md", Bun.file(root + "docs/install.md"));
await Bun.write(root + "dist/site/pharos.mjs", server.outputs[0]!);

await Bun.write(root + "GLOSSARY.md", glossary(entries));
console.log(`dist/pharos.html ${Math.round(html.length / 1024)} KB, ${entries.length} terms`);
