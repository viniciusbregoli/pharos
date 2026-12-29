import type { Entry } from "../types.ts";
import { C } from "../pen.ts";
import { gallery, photo } from "../wire.ts";
import { clamp, easeIn, easeInOut, easeOut, inOut, lerp, linear, seg, spring } from "../motion.ts";

const group = "Move and morph";

export const move: Entry[] = [
  {
    id: "shared-element",
    name: "Shared element transition",
    area: "ui",
    group,
    aka: ["Hero transition", "Container transform", "Magic move", "layoutId animation"],
    say: [
      "the thumbnail grows into the full page", "the card I tapped becomes the next screen", "like opening an app from its icon",
      "expand the album cover into a larger artwork preview", "open the image in a full screen viewer",
    ],
    is: "One element exists on both screens and travels between them, changing size and position, so the eye never loses it.",
    build: "Motion's layoutId, the View Transitions API with view-transition-name, or Hero in Flutter.",
    prompt: (k) => `Use a shared element transition: the tapped thumbnail itself moves and grows into the header image of the detail view over ${k.dur}ms, ease-in-out, interpolating position, size and corner radius. The other thumbnails fade out. Going back reverses it to the same thumbnail.`,
    knobs: { dur: { label: "Duration", value: 420, min: 150, max: 1500, step: 10, unit: "ms" } },
    len: 3000,
    poster: 720,
    near: [
      ["layout-reorder", "Same screen, items change places."],
      ["origin-aware-popover", "Something new appears next to the trigger. The trigger doesn't become it."],
    ],
    draw(g, t, k) {
      g.fill(C.tint);
      g.card(50, 14, 220, 172, 12);
      const v = inOut(t, 500, 1900, k.dur!, easeInOut);
      g.group({ a: 1 - v }, () => {
        gallery.forEach((name, i) => {
          if (i !== 4) photo(g, name, 64 + (i % 3) * 66, 34 + Math.floor(i / 3) * 66, 60, 60, 8);
        });
      });
      g.group({ a: seg(v, 0.85, 0.15) }, () => {
        g.text("Valley camp", 66, 138, 14, C.ink, "left", 700);
        g.lines(66, 154, [180, 120]);
      });
      const x = lerp(130, 50, v);
      const y = lerp(100, 14, v);
      const w = lerp(60, 220, v);
      const h = lerp(60, 110, v);
      photo(g, gallery[4], x, y, w, h, lerp(8, 12, v));
    },
  },
  {
    id: "layout-reorder",
    name: "Layout animation (FLIP)",
    area: "ui",
    group,
    aka: ["FLIP", "Animated reorder", "List reordering"],
    say: ["items slide to their new spots when I sort", "the list rearranges itself smoothly", "things move out of the way instead of teleporting"],
    is: "When the order changes, each item glides from its old spot to its new one. FLIP stands for First, Last, Invert, Play, which is how it's done.",
    build: "Motion's layout prop, AutoAnimate, GSAP Flip, or Svelte's animate:flip.",
    prompt: (k) => `Animate the reorder with FLIP: when the sort changes, every row glides from its old position to its new one over ${k.dur}ms, ease-in-out. The promoted row stays above the others. Nothing fades and nothing teleports.`,
    knobs: {
      dur: { label: "Duration", value: 380, min: 100, max: 1200, step: 20, unit: "ms" },
      on: { label: "Animated", value: 1, toggle: true },
    },
    len: 3000,
    poster: 660,
    near: [["shared-element", "One item travels between two different screens."], ["stagger", "Items arriving for the first time."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const v = inOut(t, 500, 2000, k.on ? k.dur! : 1, easeInOut);
      const row = (i: number, y: number, active: boolean) => {
        g.card(70, y, 180, 32, 8, active ? C.accent : C.paper);
        g.dot(88, y + 16, 7, active ? C.paper : C.line);
        g.lines(104, y + 13, [60 + i * 17], active ? C.paper : C.line, 0, 6);
      };
      [0, 1, 2].forEach((i) => row(i, 20 + i * 41 + 41 * v, false));
      row(3, lerp(143, 20, v), true);
    },
  },
  {
    id: "gliding-indicator",
    name: "Gliding tab indicator",
    area: "ui",
    group,
    aka: ["Sliding pill", "Active indicator", "Segmented control highlight"],
    say: ["the highlight slides to the tab I click", "the background pill follows the selected option", "underline that moves between menu items"],
    is: "A single highlight belongs to the whole tab bar and travels to the selected tab, stretching to its width. It doesn't switch off in one place and on in another.",
    build: "One element with Motion's layoutId, or CSS anchor positioning. Animate its x and width.",
    prompt: (k) => `Add a gliding indicator to these tabs: one shared pill behind the labels that moves and resizes to the active tab with a spring (stiffness ${k.stiff}, damping ${k.damp}). It is one element that travels. Never fade one highlight out and another one in.`,
    knobs: {
      stiff: { label: "Stiffness", value: 380, min: 60, max: 900, step: 20 },
      damp: { label: "Damping", value: 30, min: 4, max: 60, step: 1 },
    },
    len: 3600,
    poster: 560,
    near: [["shared-element", "The same technique applied to content between screens."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const tabs: [string, number, number][] = [["All", 38, 48], ["Motion", 88, 74], ["Type", 164, 56], ["Color", 222, 60]];
      const stops: [number, number][] = [[0, 0], [450, 1], [1350, 3], [2250, 2], [3000, 0]];
      let x = tabs[0]![1];
      let w = tabs[0]![2];
      for (const [at, i] of stops.slice(1)) {
        const v = spring(t - at, k.stiff!, k.damp!);
        x = lerp(x, tabs[i]![1], v);
        w = lerp(w, tabs[i]![2], v);
      }
      g.card(32, 80, 256, 40, 20);
      const labels = (color: string) => tabs.forEach(([s, tx, tw]) => g.text(s, tx + tw / 2, 100.5, 13, color, "center"));
      labels(C.mute);
      g.box(x, 85, w, 30, 15, C.accent);
      g.clip(x, 85, w, 30, 15, () => labels(C.paper));
    },
  },
  {
    id: "rolling-number",
    name: "Rolling number",
    area: "ui",
    group,
    aka: ["Odometer", "Number ticker", "Slot-machine digits"],
    say: ["the digits spin until they reach the number", "counter that rolls like a slot machine", "price changes with the numbers scrolling"],
    is: "Each digit is a strip from 0 to 9 that rolls to its new value, usually with the columns slightly out of step.",
    build: "NumberFlow, or a column per digit moved with translateY. Use tabular figures so the width stays fixed.",
    prompt: (k) => `Animate this value as a rolling number: each digit is a vertical 0 to 9 strip that rolls to its new value over ${k.dur}ms, ease-out, with each column starting ${k.gap}ms after the one to its left. Use tabular figures so nothing shifts sideways.`,
    knobs: {
      dur: { label: "Duration", value: 900, min: 200, max: 2500, step: 50, unit: "ms" },
      gap: { label: "Column delay", value: 80, min: 0, max: 300, step: 10, unit: "ms" },
    },
    len: 3600,
    poster: 700,
    near: [["damage-number", "A number that floats off a character and fades."]],
    draw(g, t, k) {
      g.fill(C.tint);
      g.card(60, 52, 200, 96, 14);
      const from = [1, 2, 0, 8];
      const to = [4, 9, 7, 3];
      g.clip(60, 70, 200, 60, 0, () => {
        from.forEach((a, i) => {
          const v = t < 2700 ? seg(t, 400 + i * k.gap!, k.dur!, easeOut) : 1 - seg(t, 2700 + i * 40, 500, easeInOut);
          const at = lerp(a, to[i]! + (to[i]! < a ? 10 : 0), v);
          for (let n = Math.floor(at) - 1; n <= at + 2; n++) g.text(String((n + 10) % 10), 96 + i * 43, 101 + (n - at) * 54, 48, C.accent, "center", 700);
        });
      });
    },
  },
  {
    id: "path-draw",
    name: "Path drawing",
    area: "ui",
    group,
    aka: ["Line drawing", "Stroke animation", "Self-drawing SVG"],
    say: ["the line draws itself", "logo gets traced like with a pen", "checkmark that is written on the screen"],
    is: "A line appears from one end to the other, as if a pen were tracing it.",
    build: "stroke-dasharray and stroke-dashoffset with pathLength=\"1\". pathLength in Motion, DrawSVG in GSAP.",
    prompt: (k) => `Animate this SVG with path drawing: set pathLength="1" and animate stroke-dashoffset from 1 to 0 over ${k.dur}ms, ease-in-out, so the line draws itself from start to end. Round line caps, no fill.`,
    knobs: { dur: { label: "Duration", value: 1300, min: 300, max: 3000, step: 100, unit: "ms" } },
    len: (k) => k.dur! + 1700,
    poster: 1000,
    near: [["wipe-reveal", "A straight edge uncovers everything at once, without following the line."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const v = seg(t, 300, k.dur!, easeInOut);
      const bye = 1 - seg(t, k.dur! + 1350, 300);
      const pts = Array.from({ length: 161 }, (_, i) => {
        const u = i / 160;
        const a = u * Math.PI * 5;
        return [50 + u * 220 + Math.sin(a) * 26, 100 - Math.cos(a) * 44 * (1 - u * 0.35)];
      });
      g.path(pts, C.line, 2);
      const shown = pts.slice(0, Math.max(1, Math.round(v * 160) + 1));
      if (v > 0) g.group({ a: bye }, () => g.path(shown, C.accent, 6));
      if (v > 0 && v < 1) g.dot(shown.at(-1)![0]!, shown.at(-1)![1]!, 6, C.ink);
    },
  },
  {
    id: "morph-button",
    name: "Morphing button",
    area: "ui",
    group,
    aka: ["Stateful button", "Loading button", "Button to spinner to check"],
    say: ["the button turns into a loading circle and then a check", "submit button that shrinks while it saves", "button shows it worked without a popup"],
    is: "The button carries the whole story of its action. It shrinks into a spinner while working, then opens again with the result.",
    build: "Animate width and border radius, and swap the label with a fade-through. Keep the outer slot fixed so the layout doesn't move.",
    prompt: (k) => `Make this a morphing button with three states: idle (label), loading (the width shrinks to a circle with a spinner) and done (it expands again with a check and "Saved"). Each morph takes ${k.dur}ms, ease-in-out, and labels swap with a fade-through. Reserve the button's full width so nothing around it moves.`,
    knobs: { dur: { label: "Morph", value: 300, min: 100, max: 1000, step: 20, unit: "ms" } },
    len: 4000,
    poster: 1300,
    near: [["press-feedback", "Only confirms the press, not the result."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const d = k.dur!;
      const shrink = seg(t, 600, d, easeInOut);
      const grow = seg(t, 2000, d, easeInOut);
      const reset = seg(t, 3600, 250);
      const w = lerp(lerp(140, 46, shrink), 140, grow);
      g.box(160 - w / 2, 77, w, 46, 23, C.accent);
      g.group({ a: Math.max(1 - seg(t, 600, d * 0.4), reset) }, () => g.text("Save changes", 160, 100.5, 15, C.paper, "center", 700));
      g.group({ x: 160, y: 100, r: t / 130, a: seg(t, 600 + d * 0.6, d * 0.4) * (1 - seg(t, 2000, d * 0.4)) }, () =>
        g.path(Array.from({ length: 20 }, (_, i) => [Math.cos(i / 4.4) * 11, Math.sin(i / 4.4) * 11]), C.paper, 3));
      const done = seg(t, 2000 + d * 0.5, d * 0.5) * (1 - reset);
      g.group({ a: done }, () => {
        const u = seg(t, 2000 + d * 0.5, 280, easeOut);
        g.path([[124, 101], [lerp(124, 129, clamp(u * 3)), lerp(101, 106, clamp(u * 3))], [lerp(129, 139, clamp(u * 1.5 - 0.5)), lerp(106, 94, clamp(u * 1.5 - 0.5))]].slice(0, u > 0.33 ? 3 : 2), C.paper, 3);
        g.text("Saved", 149, 100.5, 15, C.paper, "left", 700);
      });
      if (t < 900) g.cursor(196, 104, t > 540 && t < 660);
    },
  },
  {
    id: "icon-morph",
    name: "Icon morph",
    area: "ui",
    group,
    aka: ["Burger to X", "Icon transition", "Play to pause"],
    say: ["the menu lines turn into an X", "one icon transforms into another", "the three bars cross when it opens"],
    is: "The strokes of one icon move to become the other icon, so both states read as the same control.",
    build: "Transform each line on its own. For complex shapes, path interpolation with Flubber or MorphSVG.",
    prompt: (k) => `Morph the menu icon into a close icon over ${k.dur}ms, ease-in-out: the top and bottom bars move to the center and rotate 45 degrees in opposite directions while the middle bar fades out. Reverse it on close.`,
    knobs: { dur: { label: "Duration", value: 320, min: 100, max: 1200, step: 20, unit: "ms" } },
    len: 2600,
    poster: 1200,
    near: [["crossfade", "Swaps two finished icons without moving their parts."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const v = inOut(t, 500, 1700, k.dur!, easeInOut);
      g.card(110, 50, 100, 100, 24);
      const bar = (y: number, r: number, a = 1) => g.group({ x: 160, y: 100 + y * (1 - v), r: r * v, a }, () => g.box(-24, -4, 48, 8, 4, C.accent));
      bar(-16, Math.PI / 4);
      bar(16, -Math.PI / 4);
      bar(0, 0, 1 - v);
    },
  },
  {
    id: "marquee",
    name: "Marquee",
    area: "ui",
    group,
    aka: ["Ticker", "Infinite scroll strip", "Logo carousel"],
    say: ["logos keep passing by forever", "text that runs sideways like a news ticker", "endless moving row"],
    is: "A row of content moves sideways at a constant speed and loops without a visible jump. The edges usually fade out.",
    build: "Duplicate the row and translateX to -50% with linear timing. Fade the edges with mask-image.",
    prompt: (k) => `Turn this row into a continuous marquee: duplicate the content, move it left at a constant ${k.speed}px per second (linear, no easing), and loop with no visible jump. Fade both edges with a mask, pause on hover, and stop it for prefers-reduced-motion.`,
    knobs: { speed: { label: "Speed", value: 70, min: 10, max: 240, step: 10, unit: "px/s" } },
    len: (k) => (390 / k.speed!) * 1000,
    poster: 900,
    near: [["momentum-snap", "Moves because you flicked it, then stops."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const words = ["Lantern", "Harbor", "Orbit"];
      const x = -((t / 1000) * k.speed!) % 390;
      for (let r = 0; r < 3; r++)
        words.forEach((s, i) => {
          g.box(x + r * 390 + i * 130, 76, 118, 48, 24, C.accent);
          g.text(s, x + r * 390 + i * 130 + 59, 100.5, 18, C.paper, "center", 700);
        });
      [[0, 1], [320, -1]].forEach(([at, dir]) => {
        const f = g.c.createLinearGradient(at!, 0, at! + 60 * dir!, 0);
        f.addColorStop(0, C.tint);
        f.addColorStop(1, C.tint + "00");
        g.box(Math.min(at!, at! + 60 * dir!), 60, 60, 80, 0, f);
      });
    },
  },
  {
    id: "easing",
    name: "Easing",
    area: "ui",
    group,
    aka: ["Timing function", "Ease-out, ease-in, linear", "Cubic-bezier curve"],
    say: ["it starts fast and slows down at the end", "the movement feels robotic", "make it land softly"],
    is: "How speed is spread over a movement. Ease-out starts fast and lands softly, good for things arriving. Ease-in gathers speed, good for things that fall or leave on their own. Linear never changes speed, so it looks mechanical.",
    build: "transition-timing-function and cubic-bezier() in CSS. Tween.EASE_OUT with TRANS_CUBIC in Godot.",
    prompt: () => `Use ease-out (cubic-bezier(0.22, 1, 0.36, 1)) for anything that enters or answers the user, including closing, where it should be a little faster. Keep ease-in for things that leave on their own, and linear for constant motion such as spinners and marquees. Interface transitions last 150 to 300ms.`,
    knobs: { dur: { label: "Demo length", value: 1000, min: 200, max: 2500, step: 100, unit: "ms" } },
    len: (k) => k.dur! + 1100,
    poster: 750,
    near: [["spring", "Follows physics, so it can change target midway without losing its speed."]],
    draw(g, t, k) {
      g.fill(C.tint);
      ([["Linear", linear], ["Ease-in", easeIn], ["Ease-out", easeOut]] as const).forEach(([s, e], i) => {
        const y = 44 + i * 56;
        const v = seg(t, 400, k.dur!, e);
        const hue = i === 2 ? C.accent : C.mute;
        g.text(s, 24, y, 13, C.ink, "left", 700);
        g.box(96, y - 1, 196, 2, 1, C.line);
        for (let n = 0; n <= 12; n++) {
          const u = n / 12;
          if (u <= clamp((t - 400) / k.dur!)) g.box(96 + 180 * e(u), y + 12, 1.5, 6, 0, hue);
        }
        g.dot(104 + 180 * v, y, 9, hue);
      });
    },
  },
  {
    id: "spring",
    name: "Spring",
    area: "ui",
    group,
    aka: ["Spring physics", "Overshoot", "Bouncy easing"],
    say: ["it goes a bit too far and comes back", "make it bouncy", "feels alive like the iPhone animations"],
    is: "Motion worked out like a real spring. Stiffness sets how hard it pulls, damping how quickly the wobble dies. Low damping overshoots the target and settles back.",
    build: "type: \"spring\" in Motion, .spring in SwiftUI, a few lines in _process in Godot. TRANS_SPRING in Godot and linear() in CSS only imitate the look over a fixed time.",
    prompt: (k) => `Animate this with a spring: stiffness ${k.stiff}, damping ${k.damp}, mass 1. ${k.damp! / (2 * Math.sqrt(k.stiff!)) < 0.7 ? "It should visibly overshoot the target and settle back." : "It should settle without a visible bounce."} It must be interruptible: if the target changes midway, continue from the current position and velocity.`,
    knobs: {
      stiff: { label: "Stiffness", value: 170, min: 20, max: 700, step: 10 },
      damp: { label: "Damping", value: 10, min: 1, max: 50, step: 1 },
    },
    len: 3600,
    poster: 640,
    near: [["easing", "A curve over a fixed time. Retargeting it midway starts over."], ["squash-stretch", "The shape itself deforms."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const at = (ms: number) => (ms < 1900 ? spring(ms - 300, k.stiff!, k.damp!) : 1 - spring(ms - 1900, k.stiff!, k.damp!));
      const x = 90 + 140 * at(t);
      g.box(90 - 1, 30, 2, 60, 1, C.line);
      g.box(230 - 1, 30, 2, 60, 1, C.line);
      g.box(x - 20, 40, 40, 40, 11, C.accent);
      const plot = (ms: number) => [20 + (ms / 3600) * 280, 176 - 46 * at(ms)];
      g.path([[20, 130], [300, 130]], C.line, 1);
      g.path([[20, 176], [300, 176]], C.line, 1);
      g.path(Array.from({ length: 180 }, (_, i) => plot(i * 20)), C.mute, 1.5);
      g.dot(plot(t)[0]!, plot(t)[1]!, 5, C.accent);
    },
  },
  {
    id: "gooey",
    name: "Gooey effect",
    area: "ui",
    group,
    aka: ["Metaballs", "Liquid merge", "Blob morph"],
    say: ["circles melt together like drops of water", "a bubble splits off the pill and snaps apart", "sticky liquid buttons"],
    is: "Two shapes that come close grow a neck between them and become one, and pulling them apart stretches the neck until it snaps.",
    build: "An SVG filter on the parent: feGaussianBlur, then feColorMatrix to sharpen the alpha again. It also softens text, so keep labels outside the filtered layer.",
    prompt: (k) => `Give these shapes a gooey merge: put them in one container with an SVG filter that blurs by ${k.blur}px and then raises the alpha contrast (feColorMatrix, last row 0 0 0 20 -9), so they bridge when close and snap when apart. The satellite moves out with a spring. Labels and icons sit in a separate layer above, so they stay sharp.`,
    knobs: { blur: { label: "Stickiness", value: 10, min: 2, max: 18, step: 1, unit: "px" } },
    len: 3800,
    poster: 2660,
    near: [["morph-button", "One shape changes size, it never splits."], ["icon-morph", "One drawing turns into another."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const v = seg(t, 400, 900, easeInOut) - seg(t, 2300, 900, easeInOut);
      const R = 27;
      const r = 20;
      const cx = 176;
      const x = cx + v * 78;
      const gap = x - cx - R - r;
      const reach = k.blur! * 1.9;
      const neck = clamp(1 - gap / reach) * r * 0.95;
      g.box(64, 100 - R, cx + R - 64, R * 2, R, C.accent);
      g.dot(x, 100, r, C.accent);
      if (gap > -r && neck > 0.6) {
        const from = cx + 10;
        const pts = Array.from({ length: 21 }, (_, i) => {
          const u = i / 20;
          const edge = lerp(R * 0.93, r * 0.98, u);
          const dip = Math.sin(Math.PI * u) ** 0.8;
          return [lerp(from, x, u), lerp(edge, Math.min(edge, neck), dip * clamp((gap + r) / r))];
        });
        g.poly([...pts.map(([a, b]) => [a!, 100 - b!]), ...pts.map(([a, b]) => [a!, 100 + b!]).reverse()], C.accent);
      }
      g.text("Recording", 118, 100.5, 15, C.paper, "center", 700);
      g.group({ a: clamp(v * 2 - 0.6) }, () => g.text("3", x, 101, 17, C.paper, "center", 700));
    },
  },
];
