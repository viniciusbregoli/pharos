import type { Photos } from "./photos.ts";

export const W = 320;
export const H = 200;

// Night scenes keep their lighting when the surrounding interface changes theme.
const scene = {
  night: "#10192e",
  dusk: "#203151",
  soil: "#394e70",
  moss: "#899fbe",
  bone: "#fff5db",
  hot: "#62ceff",
  lamp: "#ffc861",
};

export const palettes = {
  light: {
    ...scene,
    ink: "#172033",
    paper: "#ffffff",
    tint: "#e9eef6",
    line: "#c9d3e3",
    mute: "#566783",
    accent: "#3158ce",
    selected: "#ccdcff",
    onAccent: "#adcbff",
    shade: "#1e388e",
  },
  dark: {
    ...scene,
    ink: "#f0f3fa",
    paper: "#212c40",
    tint: "#141c2b",
    line: "#445675",
    mute: "#acbbd3",
    accent: "#95b4ff",
    selected: "#344a75",
    onAccent: "#3b5589",
    shade: "#5274c5",
  },
};

export let C = palettes.light;

export function setDarkMode(dark: boolean) {
  C = dark ? palettes.dark : palettes.light;
}

type Group = { x?: number; y?: number; ox?: number; oy?: number; s?: number; sx?: number; sy?: number; r?: number; a?: number };

/** Shared by every blur. Each use repaints all of it first, so nothing carries over between frames. */
let sheet: OffscreenCanvas | undefined;

/** A small drawing kit over canvas. Coordinates are always 320 x 200. */
export class Pen {
  a = 1;
  constructor(public c: CanvasRenderingContext2D, public scale: number, public photos: Photos = {}) {}

  private ink(fill: string | CanvasGradient) {
    this.c.globalAlpha = Math.max(0, Math.min(1, this.a));
    this.c.fillStyle = fill;
  }
  fill(color: string | CanvasGradient) {
    this.ink(color);
    this.c.fillRect(-W, -H, W * 3, H * 3);
  }
  box(x: number, y: number, w: number, h: number, r: number, color: string | CanvasGradient) {
    if (w <= 0 || h <= 0) return;
    this.ink(color);
    this.c.beginPath();
    this.c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
    this.c.fill();
  }
  frame(x: number, y: number, w: number, h: number, r: number, color: string, width = 1.5) {
    this.c.globalAlpha = Math.max(0, this.a);
    this.c.strokeStyle = color;
    this.c.lineWidth = width;
    this.c.beginPath();
    this.c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
    this.c.stroke();
  }
  /** Raised surface with a soft drop shadow. */
  card(x: number, y: number, w: number, h: number, r = 10, color = C.paper) {
    this.c.save();
    this.c.shadowColor = "rgba(9, 19, 40, .24)";
    this.c.shadowBlur = 14 * this.scale;
    this.c.shadowOffsetY = 5 * this.scale;
    this.box(x, y, w, h, r, color);
    this.c.restore();
  }
  dot(x: number, y: number, r: number, color: string | CanvasGradient) {
    this.oval(x, y, r, r, color);
  }
  oval(x: number, y: number, rx: number, ry: number, color: string | CanvasGradient) {
    if (rx <= 0 || ry <= 0) return;
    this.ink(color);
    this.c.beginPath();
    this.c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    this.c.fill();
  }
  poly(points: number[][], color: string) {
    this.ink(color);
    this.c.beginPath();
    points.forEach(([x, y], i) => (i ? this.c.lineTo(x!, y!) : this.c.moveTo(x!, y!)));
    this.c.closePath();
    this.c.fill();
  }
  path(points: number[][], color: string, width = 2) {
    this.c.globalAlpha = Math.max(0, this.a);
    this.c.strokeStyle = color;
    this.c.lineWidth = width;
    this.c.lineCap = this.c.lineJoin = "round";
    this.c.beginPath();
    points.forEach(([x, y], i) => (i ? this.c.lineTo(x!, y!) : this.c.moveTo(x!, y!)));
    this.c.stroke();
  }
  text(s: string, x: number, y: number, size = 12, color = C.ink, align: CanvasTextAlign = "left", weight = 600) {
    this.ink(color);
    this.c.font = `${weight} ${size}px "Familjen Grotesk", system-ui, sans-serif`;
    this.c.textAlign = align;
    this.c.textBaseline = "middle";
    this.c.fillText(s, x, y);
  }
  /** Placeholder copy. */
  lines(x: number, y: number, widths: number[], color = C.line, gap = 11, h = 5) {
    widths.forEach((w, i) => this.box(x, y + i * gap, w, h, 3, color));
  }
  group(o: Group, fn: () => void) {
    const { x = 0, y = 0, ox = 0, oy = 0, s = 1, sx = s, sy = s, r = 0, a = 1 } = o;
    const before = this.a;
    this.a = before * a;
    this.c.save();
    this.c.translate(x + ox, y + oy);
    this.c.rotate(r);
    this.c.scale(sx, sy);
    this.c.translate(-ox, -oy);
    if (this.a > 0.002) fn();
    this.c.restore();
    this.a = before;
  }
  clip(x: number, y: number, w: number, h: number, r: number, fn: () => void) {
    this.c.save();
    this.c.beginPath();
    this.c.roundRect(x, y, Math.max(0, w), Math.max(0, h), r);
    this.c.clip();
    fn();
    this.c.restore();
  }
  /** Soft circular light or shade. */
  glow(x: number, y: number, r: number, color: string, strength = 1, squash = 1) {
    if (r <= 0) return;
    this.group({ x, y, sy: squash, sx: 1, a: strength }, () => {
      const g = this.c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, color);
      g.addColorStop(1, color + "00");
      this.dot(0, 0, r, g);
    });
  }
  /**
   * Paints a full scene aside and returns a function that draws it blurred by a radius.
   * It averages offset copies, because canvas filters aren't available in every browser. Whole copies
   * are averaged, not single shapes: fading shapes one by one washes their colors out.
   */
  soften(scene: (g: Pen) => void): (radius: number, copies?: number) => void {
    if (typeof OffscreenCanvas === "undefined") return () => scene(this);
    const w = Math.round(W * this.scale);
    const h = Math.round(H * this.scale);
    if (sheet?.width !== w || sheet.height !== h) sheet = new OffscreenCanvas(w, h);
    const source = sheet;
    const c = source.getContext("2d") as unknown as CanvasRenderingContext2D;
    c.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    scene(new Pen(c, this.scale, this.photos));
    return (radius, copies = 20) => {
      for (let i = 0; i < copies; i++) {
        const d = radius * Math.sqrt((i + 0.5) / copies);
        this.c.globalAlpha = this.a / (i + 1);
        this.c.drawImage(source, Math.cos(i * 2.4) * d, Math.sin(i * 2.4) * d, W, H);
      }
    };
  }
  blend(mode: GlobalCompositeOperation, fn: () => void) {
    const before = this.c.globalCompositeOperation;
    this.c.globalCompositeOperation = mode;
    fn();
    this.c.globalCompositeOperation = before;
  }
  cursor(x: number, y: number, down = false) {
    this.group({ x, y, s: down ? 0.85 : 1 }, () => {
      const arrow = [[0, 0], [0, 15], [4, 11.5], [7, 17.5], [9.6, 16.2], [6.8, 10.5], [12, 10.2]];
      this.poly(arrow, C.ink);
      this.path([...arrow, arrow[0]!], C.paper, 1.2);
    });
  }
  finger(x: number, y: number, down = true) {
    this.group({ a: down ? 0.5 : 0.2 }, () => this.dot(x, y, down ? 10 : 13, C.ink));
  }

  /** The hero of the game demos. `x`,`y` is the point between the feet. */
  hero(x: number, y: number, o: { color?: string; face?: number; step?: number; sx?: number; sy?: number; a?: number; r?: number; blink?: boolean } = {}) {
    const { color = C.bone, face = 1, step = 0, sx = 1, sy = 1, a = 1, r = 0, blink = false } = o;
    this.group({ x, y, sx: sx * face, sy, a, r }, () => {
      const swing = Math.sin(step) * 5;
      const lift = Math.cos(step) * 3;
      this.box(-6 + swing, -9 - Math.max(0, lift), 5, 9, 1, color);
      this.box(1 - swing, -9 - Math.max(0, -lift), 5, 9, 1, color);
      this.box(-9, -24, 18, 17, 3, color);
      this.box(-10, -38, 20, 16, 4, color);
      if (color !== "#fff") {
        this.box(1, blink ? -30 : -33, 3, blink ? 1.5 : 5, 1, C.night);
        this.box(6, blink ? -30 : -33, 3, blink ? 1.5 : 5, 1, C.night);
      }
    });
  }
  slime(x: number, y: number, o: { color?: string; sx?: number; sy?: number; a?: number; hurt?: boolean } = {}) {
    const { color = C.moss, sx = 1, sy = 1, a = 1, hurt = false } = o;
    this.group({ x, y, sx, sy, a }, () => {
      this.box(-17, -26, 34, 26, 11, color);
      this.box(-17, -10, 34, 10, 3, color);
      if (color !== "#fff") {
        this.box(-9, hurt ? -15 : -18, 5, hurt ? 2 : 6, 1, C.night);
        this.box(3, hurt ? -15 : -18, 5, hurt ? 2 : 6, 1, C.night);
      }
    });
  }
  /** Zooms around a point, so small characters fill the stage. */
  zoom(s: number, x: number, y: number, fn: () => void) {
    this.group({ ox: x, oy: y, s }, fn);
  }
  /** Night sky and ground used by most game demos. */
  field(ground = 160) {
    this.fill(C.night);
    this.box(-60, ground, W + 120, H, 0, C.soil);
    this.box(-60, ground, W + 120, 4, 0, C.moss);
  }
}
