import { easeOut, lerp, seg } from "./motion.ts";
import { C, H, W, type Pen } from "./pen.ts";
import type { Entry } from "./types.ts";

/** Wireframe pieces shared by the page and component demos, so they read as one product. */

type Defaults = "len" | "poster" | "knobs";
type Draft = Omit<Entry, "area" | "group" | Defaults> & Partial<Pick<Entry, Defaults>>;

export const inGroup = (area: Entry["area"], group: string) => (draft: Draft): Entry => ({ area, group, len: 4700, poster: 3000, knobs: {}, ...draft });

/** Pieces arrive one by one, which shows what a section is made of. */
export const assemble = (g: Pen, t: number) => (i: number, fn: () => void) => {
  const v = seg(t, 120 + i * 110, 420, easeOut) * (1 - seg(t, 4350, 250));
  g.group({ a: v, y: lerp(9, 0, v) }, fn);
};

export const button = (g: Pen, x: number, y: number, w: number, label: string, color = C.accent, text = C.paper, h = 17) => {
  g.box(x, y, w, h, 5, color);
  g.text(label, x + w / 2, y + h / 2 + 0.5, 9, text, "center", 700);
};

export const gallery = ["surf", "dunes", "pines", "summit", "camp", "mug"] as const;

export const photo = (g: Pen, x: number, y: number, w: number, h: number, r = 6, ground = C.line, hill = C.mute) =>
  g.clip(x, y, w, h, r, () => {
    g.box(x, y, w, h, 0, ground);
    g.dot(x + w * 0.72, y + h * 0.3, Math.min(w, h) * 0.11, "#ffffff");
    g.poly([[x, y + h], [x + w * 0.36, y + h * 0.42], [x + w * 0.62, y + h * 0.78], [x + w * 0.78, y + h * 0.58], [x + w, y + h * 0.84], [x + w, y + h]], hill);
  });

export const topBar = (g: Pen, color = C.line) => {
  g.dot(20, 13, 4.5, color);
  [70, 98, 126].forEach((x) => g.box(x, 11, 20, 4, 2, color));
  g.box(268, 7, 36, 12, 4, color);
};

/** The app around a component: quiet, so the component stands out. */
export const app = (g: Pen) => {
  g.fill(C.tint);
  g.box(0, 0, W, 26, 0, C.paper);
  topBar(g);
};

export const chevron = (g: Pen, x: number, y: number, color = C.mute, s = 3) => g.path([[x - s, y - s / 2], [x, y + s / 2], [x + s, y - s / 2]], color, 1.5);
export const check = (g: Pen, x: number, y: number, color = C.paper, s = 3) => g.path([[x - s, y], [x - s * 0.2, y + s * 0.8], [x + s, y - s * 0.8]], color, 1.7);
export const scrim = (g: Pen, a: number) => g.group({ a: a * 0.45 }, () => g.box(0, 0, W, H, 0, C.night));

/** A link to one section of a real site, as catalogued by 21st.dev. */
export const site = (name: string, domain: string, section: string): [string, string] => [`${name}, on 21st.dev`, `https://21st.dev/community/sites?site=${domain}&section=${section}-section`];

/** Names for the shadcn CLI, plus the docs page when it isn't called the same. */
export const shadcn = (names: string, docs = names.split(" ")[0]!, ...more: [string, string][]) => ({
  shadcn: names.split(" "),
  links: [["shadcn/ui docs", `https://ui.shadcn.com/docs/components/${docs}`], ...more] as [string, string][],
});
