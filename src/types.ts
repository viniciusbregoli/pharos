import type { Pen } from "./pen.ts";

export type Knob = {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  /** Renders as an on/off switch. `value` is 1 or 0. */
  toggle?: boolean;
};

export type Knobs = Record<string, number>;

export type Pointer = { x: number; y: number; on: boolean };

export type Entry = {
  id: string;
  name: string;
  /** `ui` is interface motion, `part` a component, `page` a page section. */
  area: "ui" | "part" | "page" | "game" | "ux" | "style" | "type" | "flow" | "library" | "compare";
  group: string;
  aka: string[];
  /** How someone describes it before they know the name. Search leans on these. */
  say: string[];
  /** What it is, in one or two sentences. */
  is: string;
  /** The names to look up in code: CSS properties, libraries, engine nodes. */
  build: string;
  /** What to tell an agent. Receives the live slider values. */
  prompt: (k: Knobs) => string;
  knobs: Record<string, Knob>;
  /** Loop length in ms. */
  len: number | ((k: Knobs) => number);
  /** The most telling moment, shown when motion is reduced. */
  poster: number;
  /** Neighbours people mix it up with, and how to tell them apart. */
  near: [id: string, difference: string][];
  /** Names the shadcn CLI installs. */
  shadcn?: string[];
  setup?: string[];
  steps?: string[];
  still?: boolean;
  /** Docs, ready-made versions and real sites that use it. */
  links?: [label: string, url: string][];
  /** Where the owner ran into it. */
  from?: string;
  /** Must depend only on its arguments, so any demo can be paused, slowed and scrubbed. */
  draw: (g: Pen, t: number, k: Knobs, p: Pointer) => void;
};
