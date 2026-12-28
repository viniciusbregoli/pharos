import { Tokenizer } from "@huggingface/tokenizers";
import { join } from "node:path";
import { entries } from "../../src/entries/index.ts";
import { examples } from "../../src/examples.ts";
import { home } from "./home.ts";
import { cues } from "./graph.ts";
import { semanticScenarios } from "./scenarios.ts";
import type { Plan } from "./starters.ts";

export const modelDir = join(home, "minilm-v1");
export const revision = "751bff37182d3f1213fa05d7196b954e230abad9";
const dimensions = 384;

// Match a short description independently of the longer definition and implementation notes.
type Document = { text: string; id: string } | { text: string; plan: Plan };
const documents: Document[] = entries.flatMap(entry => {
  const { id, name, aka, say, is } = entry;
  const example = examples.get(id);
  const texts = [[name, ...aka, is].join(". "), ...say, ...cues(entry)];
  if (example) texts.push(name + ". " + example.note);
  return texts.map(text => ({ id, text }));
});
for (const { plan, examples } of semanticScenarios) {
  for (const text of examples) documents.push({ text, plan });
}
const fingerprint = new Bun.CryptoHasher("sha256").update(revision + JSON.stringify(documents)).digest("hex");
export const indexFile = join(modelDir, fingerprint + ".f32");

async function encoder() {
  // Native bindings live beside the optional model, outside the standalone MCP bundle.
  const ort = require(join(modelDir, "node_modules/onnxruntime-node"));
  const session = await ort.InferenceSession.create(join(modelDir, "model_quantized.onnx"), { intraOpNumThreads: 1 });
  const tokenizer = new Tokenizer(await Bun.file(join(modelDir, "tokenizer.json")).json(), {});
  return async (text: string) => {
    const { ids } = tokenizer.encode(text);
    if (ids.length > 256) ids.splice(255, ids.length - 256);
    const tensor = (values: number[]) => new ort.Tensor("int64", BigInt64Array.from(values, BigInt), [1, ids.length]);
    const output = await session.run({
      input_ids: tensor(ids),
      attention_mask: tensor(ids.map(() => 1)),
      token_type_ids: tensor(ids.map(() => 0)),
    });
    // Each run is unpadded. L2 normalization cancels the divisor in mean pooling.
    const states: Float32Array = output.last_hidden_state.data;
    const vector = new Float32Array(dimensions);
    for (let i = 0; i < states.length; i++) vector[i % dimensions] += states[i];
    const length = Math.hypot(...vector);
    if (!length || !Number.isFinite(length)) throw new Error("Invalid embedding");
    return vector.map(x => x / length);
  };
}

export async function buildIndex() {
  const encode = await encoder();
  const data = new Float32Array(documents.length * dimensions);
  for (const [i, doc] of documents.entries()) data.set(await encode(doc.text), i * dimensions);
  return data;
}

async function loadIndex() {
  const file = Bun.file(indexFile);
  if (file.size !== documents.length * dimensions * 4) return;
  return { vectors: new Float32Array(await file.arrayBuffer()), encode: await encoder() };
}

let pending: ReturnType<typeof loadIndex> | undefined;
export type Match = { id: string; score: number; plan?: Plan };

export async function semantic(query: string): Promise<Match[] | undefined> {
  try {
    const index = await (pending ??= loadIndex());
    if (!index) return;
    const vector = await index.encode(query);
    const scores = new Map<string, Match>();
    for (const [i, doc] of documents.entries()) {
      let score = 0;
      for (let j = 0; j < dimensions; j++) score += vector[j] * index.vectors[i * dimensions + j];
      const plan = "plan" in doc ? doc.plan : undefined;
      // Applying a whole plan needs stronger evidence than suggesting a single pattern.
      if (plan && score < 0.58) continue;
      for (const id of "id" in doc ? [doc.id] : doc.plan.picks) {
        if (score > (scores.get(id)?.score ?? -1)) scores.set(id, { id, score, plan });
      }
    }
    return [...scores.values()].sort((a, b) => b.score - a.score);
  } catch {
    // Missing native support or broken local files must leave catalog search available.
    return;
  }
}
