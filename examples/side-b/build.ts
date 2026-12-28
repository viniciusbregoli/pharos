import { $ } from "bun";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = (file: string) => Bun.file(root + file).text();
const dir = "examples/side-b/";
const result = await Bun.build({
  entrypoints: [root + dir + "app.tsx"],
  target: "browser",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
if (!result.success) throw new AggregateError(result.logs);
const js = (await result.outputs[0].text()).replaceAll("</script", "<\\/script");
const css = await $`bunx --bun tailwindcss -i ./examples/side-b/style.css --minify`.cwd(root).text();
const font = "assets/fonts/familjen-grotesk-latin-wght-normal.woff2";
const fontBytes = await Bun.file(root + font).arrayBuffer();
const embedded = css.replace(/url\(["']?(?:\.\.\/)+assets\/fonts\/familjen-grotesk[^)]+\)/, () =>
  `url(data:font/woff2;base64,${Buffer.from(fontBytes).toString("base64")})`);
if (!embedded.includes("data:font/woff2")) throw new Error("Missing font");
const licenses = await Promise.all(["assets/fonts/OFL.txt", "src/components/ui/LICENSE"].map(read));
const html = (await read(dir + "index.html"))
  .replace('<link rel="stylesheet" href="./style.css">', () => `<style>${embedded}</style>`)
  .replace('<script type="module" src="./app.tsx"></script>', () => `<script type="module">${js}</script>`)
  .replace("</body>", () => `<!--\n${licenses.join("\n")}\n-->\n</body>`);
await Bun.write(root + "dist/side-b.html", html);
console.log("Built dist/side-b.html");
