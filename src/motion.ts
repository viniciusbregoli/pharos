export type Ease = (u: number) => number;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

export const linear: Ease = (u) => u;
export const easeIn: Ease = (u) => u ** 3;
export const easeOut: Ease = (u) => 1 - (1 - u) ** 3;
export const easeInOut: Ease = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
export const backOut: Ease = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;

/** Eased progress from 0 to 1 of a step that begins at `start` and lasts `dur` ms. */
export const seg = (t: number, start: number, dur: number, ease: Ease = linear) =>
  ease(dur <= 0 ? (t >= start ? 1 : 0) : clamp((t - start) / dur));

/** 0 → 1 at `on`, back to 0 at `off`. */
export const inOut = (t: number, on: number, off: number, dur: number, ease: Ease = easeOut, exit = dur) =>
  t < off ? seg(t, on, dur, ease) : 1 - seg(t, off, exit, ease);

/** Closed-form unit spring, so it can be scrubbed like everything else. `ms` since release. */
export function spring(ms: number, stiffness: number, damping: number) {
  if (ms <= 0) return 0;
  const s = ms / 1000;
  const w = Math.sqrt(stiffness);
  const z = damping / (2 * w);
  if (z >= 1) return 1 - Math.exp(-w * s) * (1 + w * s);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + ((z * w) / wd) * Math.sin(wd * s));
}

/** Repeatable noise in 0..1. Demos never use Math.random, or scrubbing would flicker. */
export const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Smooth wandering in -1..1. */
export const wander = (x: number, seed = 0) =>
  (Math.sin(x + seed * 5.1) + Math.sin(x * 1.73 + seed * 2.3 + 1) + Math.sin(x * 2.91 + seed)) / 3;
