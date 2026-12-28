import { mkdir, rename } from "node:fs/promises";
import { join } from "node:path";
import { buildIndex, indexFile, modelDir, revision } from "./mcp/semantic.ts";

const files = {
  "onnx/model_quantized.onnx": "afdb6f1a0e45b715d0bb9b11772f032c399babd23bfc31fed1c170afc848bdb1",
  "tokenizer.json": "da0e79933b9ed51798a3ae27893d3c5fa4a201126cef75586296df9b4d2c62a0",
};
await mkdir(modelDir, { recursive: true, mode: 0o700 });
for (const [file, digest] of Object.entries(files)) {
  const path = join(modelDir, file.split("/").pop()!);
  const valid = (data: Uint8Array) => new Bun.CryptoHasher("sha256").update(data).digest("hex") === digest;
  if (await Bun.file(path).exists() && valid(await Bun.file(path).bytes())) continue;
  const response = await fetch(`https://huggingface.co/Xenova/all-MiniLM-L6-v2/resolve/${revision}/${file}`);
  if (!response.ok) throw new Error(`Could not download ${file} (HTTP ${response.status}).`);
  const data = await response.bytes();
  if (!valid(data)) throw new Error(`Checksum mismatch for ${file}.`);
  await Bun.write(path, data);
}
await Bun.write(join(modelDir, "package.json"), JSON.stringify({ private: true, dependencies: { "onnxruntime-node": "1.31.1" } }));
const install = Bun.spawn([process.execPath, "install", "--ignore-scripts"], { cwd: modelDir, stderr: "inherit", stdout: "inherit" });
if (await install.exited !== 0) throw new Error("Unable to install ONNX Runtime.");
const data = await buildIndex();
const temp = indexFile + "." + process.pid;
await Bun.write(temp, data);
await rename(temp, indexFile);
console.log("Indexed Pharos locally. Restart the MCP server to load the new index.");
