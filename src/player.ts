import { H, Pen, W } from "./pen.ts";
import type { Photos } from "./photos.ts";
import type { Entry, Knobs, Pointer } from "./types.ts";

export const defaults = (e: Entry): Knobs => Object.fromEntries(Object.entries(e.knobs).map(([id, k]) => [id, k.value]));
export const length = (e: Entry, k: Knobs) => (typeof e.len === "function" ? e.len(k) : e.len);

/** One canvas playing one entry. */
export class Player {
  t = 0;
  speed = 1;
  playing = true;
  visible = false;
  knobs: Knobs;
  pointer: Pointer = { x: W / 2, y: H / 2, on: false };
  private stale = true;
  private events = new AbortController();
  private c: CanvasRenderingContext2D;

  constructor(public canvas: HTMLCanvasElement, public entry: Entry, private photos: Photos) {
    this.c = canvas.getContext("2d")!;
    this.knobs = defaults(entry);
    this.t = entry.poster;
    canvas.addEventListener("pointermove", (ev) => {
      if (ev.pointerType === "touch") return;
      const r = canvas.getBoundingClientRect();
      this.pointer = { x: ((ev.clientX - r.left) / r.width) * W, y: ((ev.clientY - r.top) / r.height) * H, on: true };
      this.redraw();
    }, { signal: this.events.signal });
    canvas.addEventListener("pointerleave", () => {
      this.pointer = { ...this.pointer, on: false };
      this.redraw();
    }, { signal: this.events.signal });
  }

  dispose() {
    this.events.abort();
  }
  load(entry: Entry) {
    this.entry = entry;
    this.knobs = defaults(entry);
    this.t = 0;
    this.redraw();
  }
  redraw() {
    this.stale = true;
  }
  get length() {
    return length(this.entry, this.knobs);
  }

  tick(dt: number) {
    if (!this.visible) return;
    if (this.playing) {
      this.t = (this.t + dt * this.speed) % this.length;
      this.stale = true;
    }
    if (!this.stale) return;
    this.stale = false;
    const { canvas, c } = this;
    const width = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1));
    if (!width) return;
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round((width * H) / W);
    }
    const scale = width / W;
    c.setTransform(scale, 0, 0, scale, 0, 0);
    c.globalAlpha = 1;
    this.entry.draw(new Pen(c, scale, this.photos), this.t, this.knobs, this.pointer);
  }
}
