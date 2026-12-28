import { C, type Pen } from "../pen.ts";
import { inGroup } from "../wire.ts";

const type = inGroup("type", "Typography and layout");
const sample = (
  id: string,
  name: string,
  alias: string,
  say: string[],
  why: string,
  label: string,
  unit: string,
  value: number,
  min: number,
  max: number,
  step: number,
  apply: (v: number) => string,
  draw: (g: Pen, v: number) => void,
) =>
  type({
    id,
    name,
    aka: [alias],
    say,
    is: why,
    still: true,
    build: apply(value),
    knobs: { amount: { label, value, min, max, step, unit } },
    prompt: (k) => apply(k.amount!) + " " + why + " Check the smallest supported width and large text settings.",
    near: [[id === "visual-hierarchy" ? "type-scale" : "visual-hierarchy", "Compare how this changes the reading order."]],
    draw(g, _, k) {
      g.fill(C.paper);
      draw(g, k.amount!);
    },
  });
export const layout = [
  sample(
    "visual-hierarchy",
    "Visual hierarchy",
    "Emphasis",
    ["make the important number stand out", "everything looks equally important", "where should I look first"],
    "Make the main result easy to spot before its supporting context.",
    "Headline",
    "px",
    32,
    14,
    45,
    1,
    (v) => `Set the main value to ${v}px bold and supporting labels to 14px.`,
    (g, v) => {
      g.text("Monthly revenue", 28, 38, 14, C.mute);
      g.text("$12,800", 28, 89, v, C.accent, "left", 700);
      g.text("Up 16% since March", 28, 139, 14);
      g.lines(28, 160, [195]);
    },
  ),
  sample(
    "tracking",
    "Tracking",
    "Letter spacing",
    ["letters too far apart", "tighten the headline", "space between characters"],
    "Adjust spacing across the whole word while preserving readable letter pairs.",
    "Spacing",
    "px",
    2,
    -2,
    10,
    0.5,
    (v) => `Set the display heading to letter-spacing: ${v}px.`,
    (g, v) => {
      g.text("REFERENCE", 160, 54, 18, C.mute, "center");
      const s = "PHAROS";
      const x = 160 - 2.5 * (26 + v);
      [...s].forEach((l, i) => g.text(l, x + i * (26 + v), 111, 34, C.accent, "center", 700));
      g.box(x - 12, 141, 24 + 5 * (26 + v), 1, 0, C.line);
    },
  ),
  sample(
    "leading",
    "Leading",
    "Line height",
    ["lines too close", "vertical space between lines", "make paragraphs easier to read"],
    "Give the eye room to find the next line without breaking the paragraph apart.",
    "Line height",
    "x",
    1.5,
    0.9,
    2.1,
    0.05,
    (v) => `Use a unitless line-height of ${v} for body text.`,
    (g, v) => {
      [
        "A lighthouse stood at the",
        "edge of the island. Each night,",
        "its beam guided ships safely",
        "back into the harbor.",
      ].forEach((s, i) => g.text(s, 34, 100 + (i - 1.5) * 18 * v, 18, i === 1 ? C.accent : C.ink, "left", 500));
    },
  ),
  sample(
    "optical-alignment",
    "Optical alignment",
    "Visual centering",
    ["play icon looks off center", "center by eye", "nudge the triangle"],
    "A triangle carries more weight toward its base. Shift the shape until it looks centered.",
    "Offset",
    "px",
    4,
    -6,
    12,
    1,
    (v) => `Translate the play glyph horizontally by ${v}px inside its 80px circle. Keep the hit target fixed.`,
    (g, v) => {
      for (const x of [88, 232]) {
        const dx = x === 88 ? 0 : v;
        g.dot(x, 87, 40, C.tint);
        g.poly(
          [
            [x - 15 + dx, 66],
            [x + 15 + dx, 87],
            [x - 15 + dx, 108],
          ],
          C.accent,
        );
        g.box(x, 37, 1, 100, 0, C.mute);
        g.text(x === 88 ? "Geometric" : "Adjusted", x, 158, 13, C.ink, "center");
      }
    },
  ),
  sample(
    "whitespace",
    "Whitespace",
    "Negative space",
    ["give it breathing room", "things feel cramped", "space between groups"],
    "Use larger gaps between groups than between a label and its value.",
    "Group gap",
    "px",
    22,
    0,
    40,
    2,
    (v) => `Use a ${v}px gap between form groups and 4px within a group.`,
    (g, v) => {
      ["Name", "Email"].forEach((s, i) => {
        const y = 50 - v / 2 + i * (52 + v);
        g.text(s, 46, y, 14);
        g.box(46, y + 11, 228, 30, 5, C.tint);
      });
      g.box(34, 94 - v / 2, 3, v, 1, C.accent);
    },
  ),
  sample(
    "density",
    "Information density",
    "Compact mode",
    ["fit more rows", "compact dashboard", "less padding in the table"],
    "Balance rows per screen against target size. Offer a roomier option for touch.",
    "Row height",
    "px",
    32,
    22,
    52,
    2,
    (v) => `Set compact table rows to ${v}px and keep the header fixed.`,
    (g, v) => {
      g.box(0, 0, 320, 36, 0, C.tint);
      g.text("Invoice", 20, 18);
      g.text("Total", 289, 18, 12, C.ink, "right");
      for (let i = 0; i < 164 / v; i++) {
        const y = 36 + i * v;
        g.text("#" + (1280 - i), 20, y + v / 2, 12);
        g.text("$" + (348 - i * 21), 289, y + v / 2, 12, C.accent, "right");
        g.box(20, y + v - 1, 270, 1, 0, C.line);
      }
    },
  ),
  sample(
    "type-scale",
    "Modular scale",
    "Type scale",
    ["consistent font sizes", "how big should headings be", "ratio between text sizes"],
    "Derive headings from a shared base so adjacent levels feel related.",
    "Ratio",
    "x",
    1.25,
    1.05,
    1.5,
    0.05,
    (v) => `Use a 14px base and multiply by ${v} per type level. Round to whole pixels.`,
    (g, v) => {
      ["Title", "Section", "Subhead", "Body"].forEach((s, i) => {
        const size = Math.round(14 * v ** (3 - i));
        g.text(s, 26, 40 + i * 42, size, i === 0 ? C.accent : C.ink);
        g.text(size + "px", 286, 40 + i * 42, 13, C.mute, "right");
      });
    },
  ),
  sample(
    "grid-system",
    "Grid system",
    "Column grid",
    ["line everything up", "consistent gutters", "twelve column layout"],
    "Align content to shared tracks. Collapse columns as space runs out.",
    "Columns",
    "",
    6,
    2,
    12,
    1,
    (v) => `Use grid-template-columns: repeat(${v}, minmax(0, 1fr)) with an 8px gap on desktop.`,
    (g, v) => {
      const w = 288 / v;
      for (let i = 0; i < v; i++) g.box(20 + i * w, 16, w - 8, 168, 0, C.selected);
      const span = Math.ceil(v / 2);
      g.box(20, 32, 280, 32, 3, C.accent);
      g.box(20, 76, w * span - 8, 80, 3, C.ink);
      g.box(20 + w * span, 76, (v - span) * w - 8, 80, 3, C.accent);
    },
  ),
];
