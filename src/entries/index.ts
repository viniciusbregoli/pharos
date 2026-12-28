import type { Entry } from "../types.ts";
import { heroes, pageWords } from "./page-hero.ts";
import { sections, surfaces } from "./page-sections.ts";
import { inputs, overlays } from "./part-overlay.ts";
import { chats, display, wayfinding } from "./part-show.ts";
import { appear } from "./ui-appear.ts";
import { gestures } from "./ui-gesture.ts";
import { move } from "./ui-move.ts";
import { textScroll } from "./ui-text-scroll.ts";
import { touch } from "./ui-touch.ts";
import { cardTerms } from "./game-cards.ts";
import { impact } from "./game-impact.ts";
import { body } from "./game-body.ts";
import { world } from "./game-world.ts";

import { patterns } from "./ux.ts";
import { flows } from "./flows.ts";
import { styles } from "./styles.ts";
import { layout } from "./layout.ts";
import { comparisons } from "./compare.ts";
import { libraries } from "./libraries.ts";

export const entries: Entry[] = [
  ...heroes, ...sections, ...surfaces, ...pageWords,
  ...overlays, ...inputs, ...wayfinding, ...display, ...chats,
  ...appear, ...move, ...textScroll, ...touch, ...gestures,
  ...impact, ...body, ...world, ...cardTerms,
  ...patterns, ...flows, ...styles, ...layout, ...libraries, ...comparisons,
];
export const byId = new Map(entries.map((e) => [e.id, e]));
