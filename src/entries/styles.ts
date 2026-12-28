import { inGroup } from "../wire.ts";
import type { Pen } from "../pen.ts";

const style = inGroup("style", "One dashboard, nine styles");
type Theme = [
  id: string,
  name: string,
  alias: string,
  phrase: string,
  rule: string,
  background: string,
  panel: string,
  ink: string,
  accent: string,
  radius: number,
  font: string,
];

const themes: Theme[] = [
  [
    "swiss",
    "Swiss",
    "International Typographic Style",
    "bold type on a strict grid",
    "Use flush-left grotesk type, an asymmetric column grid and a single red signal color. Align labels to a common baseline.",
    "#f5f4ef",
    "#f5f4ef",
    "#191919",
    "#dc361d",
    0,
    "Arial",
  ],
  [
    "editorial",
    "Editorial",
    "Magazine layout",
    "like a print magazine",
    "Pair a high-contrast serif headline with restrained captions. Separate sections with fine rules and leave generous margins.",
    "#f5efdf",
    "#f5efdf",
    "#322723",
    "#92532e",
    0,
    "Georgia",
  ],
  [
    "neo-brutalism",
    "Neo-brutalism",
    "Neobrutalism",
    "chunky outlines with solid shadows",
    "Use flat saturated fills, thick black outlines and hard offset shadows. Keep button press states visibly inset.",
    "#f8efdc",
    "#ffda55",
    "#171717",
    "#5c42c7",
    3,
    "Arial",
  ],
  [
    "industrial",
    "Industrial",
    "Instrument panel",
    "like a piece of hardware",
    "Use squared panels, thin dividers, fixed-width readings, safety orange indicators and small registration marks.",
    "#292d30",
    "#383e41",
    "#eef2ed",
    "#ff983e",
    2,
    "monospace",
  ],
  [
    "minimalism",
    "Minimalism",
    "Minimal UI",
    "quiet and stripped back",
    "Remove ornamental edges. Use whitespace, few weights and a restrained grayscale palette to organize the data.",
    "#ffffff",
    "#f4f5f6",
    "#20262c",
    "#353e49",
    9,
    "Arial",
  ],
  [
    "skeuomorphism",
    "Skeuomorphism",
    "Physical metaphor",
    "real knobs and recessed screens",
    "Model physical materials with consistent light, inset displays, bevels and tactile buttons. Keep labels readable over texture.",
    "#9d9586",
    "#e6dfce",
    "#332e23",
    "#326051",
    10,
    "Georgia",
  ],
  [
    "retro-futurism",
    "Retro-futurism",
    "Synthwave",
    "a neon eighties control room",
    "Pair a midnight field with luminous cyan data, violet grids and angular frames. Reserve glow for live signals.",
    "#170f36",
    "#281957",
    "#e6dcff",
    "#65f3f8",
    5,
    "monospace",
  ],
  [
    "terminal",
    "Terminal-inspired",
    "CLI aesthetic",
    "like a green computer terminal",
    "Use monospaced text, a flat near-black surface, prompt markers and a restrained phosphor green. Align values by character width.",
    "#0a1916",
    "#0a1916",
    "#bcf5ce",
    "#65ea93",
    0,
    "monospace",
  ],
  [
    "soft-ui",
    "Soft UI",
    "Neumorphism",
    "controls feel pressed into the background",
    "Use matching surface colors with opposing light and dark shadows. Add distinct outlines and high-contrast labels to focusable elements.",
    "#dee6f1",
    "#dee6f1",
    "#243651",
    "#3a5bbb",
    16,
    "Arial",
  ],
];

function dashboard(g: Pen, [id, , , , , bg, panel, ink, accent, r, font]: Theme) {
  const c = g.c;
  const label = (s: string, x: number, y: number, size: number, weight = 500, color = ink) => {
    c.font = `${weight} ${size}px ${font}`;
    c.fillStyle = color;
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText(s, x, y);
  };
  const outline = id === "neo-brutalism",
    device = id === "industrial",
    retro = id === "retro-futurism",
    cli = id === "terminal";
  g.fill(bg);
  label(cli ? "> SALES_" : device ? "SALES / 01" : "Sales", 18, 24, id === "editorial" ? 27 : 20, 700);
  label("7 DAYS", 252, 24, 10, 700);
  g.box(18, 42, 284, 1, 0, ink);
  if (id === "swiss") g.box(18, 40, 48, 4, 0, accent);
  if (outline) g.box(22, 60, 284, 124, r, ink);
  if (id === "soft-ui") {
    for (const [offset, color] of [
      [5, "#a5b2c6"],
      [-5, "#ffffff"],
    ] as const) {
      c.save();
      c.shadowColor = color;
      c.shadowBlur = 11 * g.scale;
      c.shadowOffsetX = c.shadowOffsetY = offset * g.scale;
      g.box(18, 56, 284, 124, r, panel);
      c.restore();
    }
  }
  if (id === "skeuomorphism") {
    const metal = c.createLinearGradient(0, 56, 0, 180);
    metal.addColorStop(0, "#fff8e8");
    metal.addColorStop(1, "#b0a99c");
    g.box(16, 54, 288, 130, r, ink);
    g.box(18, 56, 284, 124, r, metal);
    g.box(153, 72, 132, 88, 4, "#aebe9a");
    g.frame(153, 72, 132, 88, 4, ink, 3);
  } else g.box(18, 56, 284, 124, r, panel);
  if (outline || device || retro || cli) g.frame(18, 56, 284, 124, r, outline ? ink : accent, outline ? 2.5 : 1);
  if (device) for (const x of [25, 295]) for (const y of [63, 173]) g.dot(x, y, 2, "#171b1d");
  if (id === "editorial" || id === "swiss") g.box(18, 179, 284, 1, 0, ink);
  label(cli ? "$ revenue" : "Revenue", 32, 83, 12);
  label("$8,420", 32, 112, cli ? 26 : 29, 700);
  label("+18.4%", 32, 144, 14, 700, accent);
  if (retro || device || cli)
    g.group({ a: 0.22 }, () => {
      for (let j = 0; j < 5; j++) g.box(158, 80 + j * 18, 122, 1, 0, accent);
      for (let j = 0; j < 7; j++) g.box(158 + j * 20, 80, 1, 72, 0, accent);
    });
  const points = [35, 57, 42, 61, 53, 66, 76].map((v, i) => [161 + i * 19, 155 - v]);
  if (retro || id === "editorial" || id === "skeuomorphism") {
    c.save();
    if (retro) {
      c.shadowBlur = 10 * g.scale;
      c.shadowColor = accent;
    }
    g.path(points, accent, 2.5);
    for (const [x, y] of points) g.dot(x!, y!, 3, accent);
    c.restore();
  } else
    for (const [x, y] of points) {
      if (cli) for (let j = 152; j > y!; j -= 6) g.box(x!, j, 12, 4, 0, accent);
      else g.box(x!, y!, 12, 156 - y!, r > 5 ? 4 : 0, accent);
    }
}

export const styles = themes.map((theme, i) => {
  const [id, name, alias, phrase, rule] = theme;
  return style({
    id,
    name,
    aka: [alias],
    say: [phrase, alias + " dashboard", name + " design style"],
    is: rule,
    still: true,
    build: `Heading face: ${theme[10]}. Panel radius: ${theme[9]}px. Canvas ${theme[5]}, panel ${theme[6]}, text ${theme[7]}, accent ${theme[8]}.`,
    prompt: () =>
      `Apply the ${name} style to the existing interface. ${rule} Start with ${theme.slice(5, 9).join(", ")} for background, panel, text and accent. Preserve the content and keyboard interactions.`,
    near: [
      [
        themes[(i + 1) % themes.length]![0],
        "Compare the same seven days of sales with different typography and surface treatment.",
      ],
    ],
    draw: (g) => dashboard(g, theme),
  });
});
