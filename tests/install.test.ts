import { expect, test } from "bun:test";
import { Client } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { INSTALL_GUIDE, installRequest, SITE } from "../src/install.ts";

const root = resolve(import.meta.dir, "..");
const guide = await Bun.file(join(root, "docs/install.md")).text();

test("the copied request and the README point to the hosted guide", async () => {
  expect(installRequest).toContain(`${SITE}/install.md`);
  expect(INSTALL_GUIDE).toEndWith("/docs/install.md");
  expect(guide).toContain(`${SITE}/pharos.mjs`);
  expect(await Bun.file(join(root, "README.md")).text()).toContain(installRequest);
  expect(await Bun.file(join(root, "index.html")).text()).toContain(`${SITE}/install.md`);
});

test("the downloaded file runs by itself with the configuration in the guide", async () => {
  const dir = await mkdtemp(join(tmpdir(), "pharos-install-"));
  const client = new Client({ name: "pharos-install-test", version: "1.0.0" });
  try {
    const path = join(dir, "pharos.mjs");
    const build = await Bun.build({ entrypoints: [join(root, "scripts/mcp/server.ts")], target: "bun" });
    await Bun.write(path, build.outputs[0]!);
    const json = guide.match(/```json\n([\s\S]+?)```/)![1]!
      .replace("/path/to/bun", process.execPath)
      .replace("/path/to/pharos.mjs", path);
    const { command, args } = JSON.parse(json).mcpServers.pharos;
    await client.connect(new StdioClientTransport({ command, args, cwd: dir, env: { PHAROS_HOME: dir } }));
    const { tools } = await client.listTools();
    for (const { name } of tools) expect(guide).toContain("`" + name + "`");
    expect(tools).toHaveLength(7);
    const plan = await client.callTool({ name: "recommend", arguments: { goal: "dashboard" } });
    expect(plan.structuredContent).toMatchObject({ status: "recommended" });
  } finally {
    await client.close();
    await rm(dir, { recursive: true, force: true });
  }
});
