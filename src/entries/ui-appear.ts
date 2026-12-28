import type { Entry } from "../types.ts";
import { C, type Pen } from "../pen.ts";
import { clamp, easeInOut, easeOut, inOut, lerp, seg } from "../motion.ts";
import { shadcn } from "../wire.ts";

const group = "Appear, disappear, swap";

/** Two different screens of content, used by every swap demo. */
const pageA = (g: Pen, x: number, y: number) => {
  g.text("Welcome back", x + 65, y + 8, 13, C.ink, "center", 700);
  g.box(x, y + 26, 130, 14, 4, C.tint);
  g.box(x, y + 46, 130, 14, 4, C.tint);
  g.box(x, y + 68, 130, 16, 4, C.accent);
};
const pageB = (g: Pen, x: number, y: number) => {
  g.text("Check your inbox", x + 65, y + 8, 13, C.ink, "center", 700);
  g.lines(x + 15, y + 27, [100, 70], C.line, 11);
  g.box(x, y + 68, 130, 16, 4, C.ink);
};

export const appear: Entry[] = [
  {
    id: "origin-aware-popover",
    name: "Origin-aware popover",
    area: "ui",
    group,
    aka: ["Scale-and-fade menu", "Anchored dropdown", "Transform-origin popover"],
    say: ["the menu grows out of the button I clicked", "a little box pops up from the corner of the icon", "dropdown that fades in and gets slightly bigger"],
    is: "A menu fades in while scaling up from about 95%, and the scaling is anchored to the corner nearest its trigger. That anchor is why it seems to come out of the button.",
    build: "CSS transform-origin with opacity and scale. Radix and Base UI expose the right corner as a transform-origin variable.",
    prompt: (k) =>
      `Make this menu an origin-aware popover. Open: opacity 0 to 1 and scale ${k.from} to 1 over ${k.dur}ms, ease-out, with transform-origin at the corner closest to the trigger. Close: the reverse, a little faster (${Math.round(k.dur! * 0.75)}ms). No bounce and no sliding.`,
    knobs: {
      from: { label: "Starting scale", value: 0.95, min: 0.3, max: 1, step: 0.01 },
      dur: { label: "Duration", value: 160, min: 60, max: 800, step: 10, unit: "ms" },
    },
    len: 2600,
    poster: 1200,
    from: "Example from the share menu on X. It opens in about 160ms, closes in about 120ms, and stays pinned at its top right corner.",
    near: [
      ["bottom-sheet", "Travels in from the screen edge. A popover stays put and only scales."],
      ["shared-element", "The button itself turns into the panel. Here the button stays where it is."],
    ],
    draw(g, t, k) {
      g.fill(C.tint);
      g.card(40, 18, 240, 44);
      g.lines(56, 33, [70, 44], C.line, 10);
      const v = inOut(t, 500, 1800, k.dur!, easeOut, k.dur! * 0.75);
      g.dot(252, 40, 14, v > 0 ? C.tint : C.paper);
      g.path([[252, 45], [252, 34], [248, 38], [252, 34], [256, 38]], C.accent, 1.8);
      g.path([[246, 42], [246, 47], [258, 47], [258, 42]], C.accent, 1.8);
      g.group({ ox: 268, oy: 62, s: lerp(k.from!, 1, v), a: v }, () => {
        g.card(128, 62, 140, 84, 12, C.accent);
        ["Send in chat", "Copy link", "Save"].forEach((s, i) => {
          g.dot(146, 81 + i * 23, 4, C.paper);
          g.text(s, 158, 81 + i * 23, 12, C.paper);
        });
      });
      g.cursor(253, 42, (t > 460 && t < 580) || (t > 1760 && t < 1880));
    },
  },
  {
    id: "container-resize",
    name: "Animated container resize",
    area: "ui",
    group,
    aka: ["Auto-height animation", "Smooth height", "Size morph", "Layout animation"],
    say: ["the card smoothly changes height when the content changes", "the box shrinks to fit the new form instead of jumping", "login card resizes when I switch to another step"],
    is: "When the content changes, the container animates to its new size instead of snapping. It is usually paired with a fade-through, so the old content leaves before the new content arrives.",
    build: "Motion's layout prop, or measure the new height with ResizeObserver and transition to that number. CSS alone can't do it, because the height stays auto on both sides.",
    prompt: (k) =>
      `When the card switches between steps, animate the container's height to fit the new content over ${k.dur}ms, ease-out, keeping the card centered. Swap the inner content with a fade-through: the old content fades out in the first third, then the new content fades in. The logo is persistent, so it moves with the card but never fades. Never let the height snap.`,
    knobs: { dur: { label: "Duration", value: 270, min: 100, max: 1200, step: 10, unit: "ms" } },
    len: 3400,
    poster: 740,
    from: "Example from a login card. It takes about 270ms, the old form is gone in the first third, and the logo never fades.",
    near: [
      ["fade-through", "Only the content swap. The box around it stays the same size."],
      ["accordion", "One section opens and pushes the rest down. The page is the same page."],
    ],
    draw(g, t, k) {
      g.fill(C.tint);
      const d = k.dur!;
      const there = seg(t, 600, d, easeOut);
      const back = seg(t, 2100, d, easeOut);
      const v = t < 2100 ? there : 1 - back;
      const h = lerp(168, 106, v);
      const y = 100 - h / 2;
      const gone = (at: number) => 1 - seg(t, at, d * 0.35);
      const come = (at: number) => seg(t, at + d * 0.35, d * 0.65, easeOut);
      g.card(80, y, 160, h, 12);
      g.frame(80, y, 160, h, 12, C.accent, 2.5);
      g.clip(80, y, 160, h, 12, () => {
        g.box(150, y + 12, 20, 20, 5, C.ink);
        g.group({ y, a: t < 2100 ? gone(600) : come(2100) }, () => {
          g.text("Welcome back", 160, 46, 13, C.ink, "center", 700);
          [62, 82].forEach((yy) => g.box(95, yy, 130, 14, 4, C.tint));
          g.box(95, 106, 130, 16, 4, C.mute);
          g.lines(125, 132, [70], C.line);
          g.lines(110, 146, [100], C.line);
        });
        g.group({ y, a: t < 2100 ? come(600) : gone(2100) }, () => {
          g.text("Get a sign-in link", 160, 46, 13, C.ink, "center", 700);
          g.box(95, 58, 130, 14, 4, C.tint);
          g.box(95, 78, 130, 16, 4, C.mute);
        });
      });
    },
  },
  {
    id: "fade-through",
    name: "Fade-through",
    area: "ui",
    group,
    aka: ["Sequential fade", "Out-in transition", "mode=\"wait\""],
    say: ["the old content disappears first and then the new one shows up", "blinks out and in when switching tabs", "content swaps with a tiny empty moment"],
    is: "The old content fades out completely, then the new content fades in, often from a slightly smaller scale. The two are never on screen together, so text never overlaps text.",
    build: "Motion's AnimatePresence with mode=\"wait\". Vue's transition mode=\"out-in\". Material calls it fade through.",
    prompt: (k) =>
      `Swap this content with a fade-through: the old content fades out over ${Math.round(k.dur! * 0.35)}ms, and only then the new content fades in over ${Math.round(k.dur! * 0.65)}ms, scaling from 0.96 to 1. The two must never overlap.`,
    knobs: { dur: { label: "Total duration", value: 300, min: 100, max: 1200, step: 20, unit: "ms" } },
    len: 2800,
    poster: 1000,
    near: [["crossfade", "Both are half visible in the middle. Fine for images, muddy for text."]],
    draw(g, t, k) {
      g.fill(C.tint);
      g.card(80, 36, 160, 128, 12);
      const d = k.dur!;
      const at = t < 1500 ? 500 : 1900;
      const out = 1 - seg(t, at, d * 0.35);
      const inn = seg(t, at + d * 0.35, d * 0.65, easeOut);
      const [a, b] = t < 1500 ? [out, inn] : [inn, out];
      g.frame(88, 44, 144, 112, 8, C.accent, 2);
      g.group({ a, ox: 160, oy: 100, s: t < 1500 ? 1 : lerp(0.96, 1, inn) }, () => pageA(g, 95, 56));
      g.group({ a: b, ox: 160, oy: 100, s: t < 1500 ? lerp(0.96, 1, inn) : 1 }, () => pageB(g, 95, 56));
    },
  },
  {
    id: "crossfade",
    name: "Crossfade",
    area: "ui",
    group,
    aka: ["Dissolve", "Cross-dissolve"],
    say: ["one image melts into the other", "both fade at the same time", "smoothly blend from one picture to the next"],
    is: "One thing fades out while another fades in at the same time and in the same place. Midway you see both.",
    build: "The View Transitions API does this by default. By hand, keep the lower image solid and fade the upper one in over it. Fading both lets the background show through midway.",
    prompt: (k) => `Crossfade between the two images over ${k.dur}ms: stack them in the same position, keep the old one fully opaque underneath and fade the new one in on top, so the background never shows through. If they have transparency, use a View Transition instead. No movement.`,
    knobs: { dur: { label: "Duration", value: 600, min: 100, max: 1500, step: 50, unit: "ms" } },
    len: 3200,
    poster: 800,
    near: [["fade-through", "One leaves before the other arrives. Use it when both contain text."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const v = t < 1700 ? seg(t, 500, k.dur!) : 1 - seg(t, 2100, k.dur!);
      g.card(70, 30, 180, 140, 12);
      g.clip(70, 30, 180, 140, 12, () => {
        g.fill(C.selected);
        g.dot(210, 70, 22, "#ffffff");
        g.poly([[50, 180], [130, 80], [210, 180]], C.mute);
        g.group({ a: v }, () => {
          g.fill(C.accent);
          g.dot(110, 72, 16, C.lamp);
          g.poly([[90, 180], [190, 100], [290, 180]], C.ink);
        });
      });
    },
  },
  {
    id: "shared-axis",
    name: "Shared-axis slide",
    area: "ui",
    group,
    aka: ["Directional transition", "Push transition", "Page slide"],
    say: ["next page comes from the right and back comes from the left", "steps slide sideways in a wizard", "it moves in the direction I'm going"],
    is: "Old and new content move the same way along one axis: forward goes left, back goes right. The direction tells people where they are in a sequence.",
    build: "Motion variants with a direction value. View Transitions with a class for forward and back.",
    prompt: (k) => `Use a shared-axis transition between steps. Going forward, the old step slides ${k.dist}px left and fades out while the new one slides in from ${k.dist}px on the right. Going back, mirror it. 300ms, ease-out.`,
    knobs: { dist: { label: "Distance", value: 40, min: 0, max: 160, step: 5, unit: "px" } },
    len: 3000,
    poster: 660,
    near: [["fade-through", "No direction. Use it when the two views aren't in any order."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const v = t < 1700 ? seg(t, 500, 300, easeOut) : 1 - seg(t, 2000, 300, easeOut);
      g.card(80, 28, 160, 144, 12);
      g.clip(80, 28, 160, 144, 12, () => {
        g.group({ x: -k.dist! * v, a: 1 - Math.min(1, v * 2) }, () => pageA(g, 95, 46));
        g.group({ x: k.dist! * (1 - v), a: Math.max(0, v * 2 - 1) }, () => pageB(g, 95, 46));
      });
      [0, 1].forEach((i) => g.box(lerp(148, 163, i), 152, 9, 5, 3, Math.round(v) === i ? C.accent : C.line));
    },
  },
  {
    id: "bottom-sheet",
    name: "Bottom sheet",
    area: "ui",
    group,
    aka: ["Drawer", "Slide-up panel", "Modal sheet", "Scrim (the dark layer behind)"],
    say: ["panel slides up from the bottom like on the phone", "the background gets dark and something comes up", "drawer that covers half the screen"],
    is: "A panel slides in from the edge of the screen while a dark layer, the scrim, fades in behind it. On touch screens you can drag it back down.",
    ...shadcn("drawer"),
    build: "Vaul in React, .sheet in SwiftUI. translateY from 100% to 0 with a separate opacity fade for the scrim.",
    prompt: (k) => `Open this as a bottom sheet: translateY from 100% to 0 over ${k.dur}ms with cubic-bezier(0.32, 0.72, 0, 1), while a black scrim behind it fades to ${k.dim}% opacity. Dragging it down or tapping the scrim closes it.`,
    knobs: {
      dur: { label: "Duration", value: 450, min: 150, max: 1200, step: 50, unit: "ms" },
      dim: { label: "Scrim", value: 40, min: 0, max: 80, step: 5, unit: "%" },
    },
    len: 3000,
    poster: 1300,
    near: [["origin-aware-popover", "Small, and attached to a button. A sheet belongs to the screen edge."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const v = inOut(t, 500, 1900, k.dur!, easeOut);
      g.card(108, 10, 104, 180, 16);
      g.clip(108, 10, 104, 180, 16, () => {
        g.box(120, 26, 80, 50, 6, C.line);
        g.lines(120, 88, [80, 64, 72, 40]);
        g.group({ a: (v * k.dim!) / 100 }, () => g.fill("#000000"));
        g.group({ y: 100 * (1 - v) }, () => {
          g.box(108, 96, 104, 130, 14, C.accent);
          g.box(150, 102, 20, 3, 2, C.paper);
          g.group({ a: 0.75 }, () => g.lines(122, 118, [60, 76, 50], C.paper, 16, 6));
        });
      });
    },
  },
  {
    id: "toast-stack",
    name: "Toast stack",
    area: "ui",
    group,
    aka: ["Snackbar", "Stacked notifications", "Sonner-style toasts"],
    say: ["little messages pile up in the corner", "notification slides in and the old ones shrink behind it", "saved message that disappears by itself"],
    is: "Short messages arrive at an edge and leave by themselves. When several are open, the older ones slide back and shrink, like a pile of cards.",
    ...shadcn("sonner", "sonner"),
    build: "Sonner in React. Each toast gets translateY and scale from its position in the stack.",
    prompt: (k) => `Show notifications as a toast stack in the bottom right. A new toast slides up and fades in over 350ms, ease-out. Older toasts move up ${k.gap}px and scale down 6% per position, so they peek out from behind. Hovering expands the stack. Each one leaves after 4 seconds.`,
    knobs: { gap: { label: "Peek", value: 11, min: 0, max: 44, step: 1, unit: "px" } },
    len: 4000,
    poster: 2600,
    near: [["bottom-sheet", "Blocks the page and waits for you. A toast does neither."]],
    draw(g, t, k) {
      g.fill(C.tint);
      g.card(20, 14, 280, 172, 12);
      g.lines(38, 32, [110, 170, 140], C.line, 14);
      const at = [400, 1200, 2000];
      const bye = seg(t, 3300, 300);
      at.forEach((start, i) => {
        const inn = seg(t, start, 350, easeOut);
        const depth = at.slice(i + 1).reduce((n, s) => n + seg(t, s, 350, easeOut), 0);
        g.group({ y: 50 * (1 - inn) - depth * k.gap! + bye * 20, ox: 215, oy: 150, s: 1 - depth * 0.06, a: inn * (1 - bye) }, () => {
          g.card(144, 132, 142, 38, 9, i === 2 ? C.accent : i === 1 ? C.mute : C.ink);
          g.dot(160, 151, 5, C.paper);
          g.text(["Link copied", "Draft saved", "Invite sent"][i]!, 172, 151, 12, C.paper);
        });
      });
    },
  },
  {
    id: "stagger",
    name: "Stagger",
    area: "ui",
    group,
    aka: ["Staggered entrance", "Cascade", "Sequenced reveal"],
    say: ["items show up one after the other", "the list loads like a wave", "each card comes in a bit later than the last one"],
    is: "A group of items plays the same entrance, each starting a few milliseconds after the one before it.",
    build: "animation-delay: calc(var(--i) * 50ms). stagger() in Motion and GSAP.",
    prompt: (k) => `Stagger the list entrance: each item fades in and rises ${k.rise}px over 350ms, ease-out, starting ${k.gap}ms after the previous one. Play it once on load, and cap the total delay at 400ms for long lists.`,
    knobs: {
      gap: { label: "Gap", value: 60, min: 0, max: 300, step: 10, unit: "ms" },
      rise: { label: "Rise", value: 14, min: 0, max: 60, step: 2, unit: "px" },
    },
    len: 3000,
    poster: 680,
    near: [["layout-reorder", "Items that are already there trading places, not arriving."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const bye = 1 - seg(t, 2600, 250);
      for (let i = 0; i < 5; i++) {
        const v = seg(t, 400 + i * k.gap!, 350, easeOut);
        g.group({ y: k.rise! * (1 - v), a: v * bye }, () => {
          g.card(70, 20 + i * 33, 180, 27, 7, C.accent);
          g.dot(86, 33.5 + i * 33, 6, C.paper);
          g.group({ a: 0.7 }, () => g.lines(100, 31 + i * 33, [70 + ((i * 37) % 50)], C.paper));
        });
      }
    },
  },
  {
    id: "wipe-reveal",
    name: "Wipe reveal",
    area: "ui",
    group,
    aka: ["Clip-path reveal", "Mask reveal", "Curtain"],
    say: ["the image gets uncovered from one side", "like a curtain opening over the picture", "it appears edge to edge without moving"],
    is: "The content never moves or fades. A moving edge uncovers it.",
    build: "clip-path: inset(0 100% 0 0) to inset(0). For soft edges, animate a mask-image gradient.",
    prompt: (k) => `Reveal the image with a clip-path wipe from left to right, from inset(0 100% 0 0) to inset(0), over ${k.dur}ms with an ease-in-out curve. The image itself must not move, scale or fade.`,
    knobs: { dur: { label: "Duration", value: 800, min: 200, max: 2000, step: 50, unit: "ms" } },
    len: 3200,
    poster: 860,
    near: [
      ["iris-wipe", "The same idea with a circle, over the whole screen."],
      ["shared-axis", "There the content itself travels."],
    ],
    draw(g, t, k) {
      g.fill(C.tint);
      const v = seg(t, 400, k.dur!, easeInOut);
      const out = seg(t, 2500, 500, easeInOut);
      g.frame(60, 30, 200, 140, 4, C.line);
      g.clip(60 + 200 * out, 30, 200 * (v - out), 140, 0, () => {
        g.fill(C.accent);
        g.dot(205, 74, 20, C.lamp);
        g.poly([[40, 180], [120, 78], [200, 180]], C.ink);
        g.poly([[130, 180], [200, 112], [290, 180]], "#152c64");
      });
      if (v > 0 && v < 1) g.box(59 + 200 * v, 24, 2, 152, 1, C.ink);
    },
  },
  {
    id: "skeleton-shimmer",
    name: "Skeleton with shimmer",
    area: "ui",
    group,
    aka: ["Skeleton screen", "Content placeholder", "Loading shimmer"],
    say: ["grey boxes while the page loads", "a light passes over the empty blocks", "fake layout before the real content comes"],
    is: "Blank shapes hold the place of content that is still loading, with a band of light sweeping over them. Because the shapes match the final layout, nothing jumps when the content arrives.",
    ...shadcn("skeleton"),
    build: "A linear-gradient moved with background-position, using background-attachment: fixed so every block shares one sweep.",
    prompt: (k) => `While loading, show a skeleton that matches the final layout exactly, with one shimmer sweeping left to right across all the blocks every ${k.speed}ms. When the data arrives, crossfade to the content over 200ms with zero layout shift.`,
    knobs: { speed: { label: "Sweep", value: 1200, min: 400, max: 3000, step: 100, unit: "ms" } },
    len: 4200,
    poster: 700,
    near: [["morph-button", "Shows that one action is running. A skeleton stands in for a whole layout."]],
    draw(g, t, k) {
      g.fill(C.tint);
      g.card(60, 26, 200, 148, 12);
      const real = seg(t, 2800, 200) * (1 - seg(t, 4000, 200));
      const x = lerp(-60, 380, (t % k.speed!) / k.speed!);
      const shine = g.c.createLinearGradient(x - 50, 0, x + 50, 0);
      shine.addColorStop(0, C.selected);
      shine.addColorStop(0.5, C.accent);
      shine.addColorStop(1, C.selected);
      g.group({ a: 1 - real }, () => {
        g.box(76, 42, 168, 64, 6, shine);
        g.dot(90, 132, 13, shine);
        g.box(112, 122, 110, 8, 4, shine);
        g.box(112, 137, 72, 8, 4, shine);
      });
      g.group({ a: real }, () => {
        g.box(76, 42, 168, 64, 6, C.ink);
        g.dot(222, 60, 9, C.lamp);
        g.dot(90, 132, 13, C.mute);
        g.text("Night market opens", 112, 126, 12, C.ink, "left", 700);
        g.text("Friday, 8 pm", 112, 142, 11, C.mute);
      });
    },
  },
  {
    id: "accordion",
    name: "Accordion",
    area: "ui",
    group,
    aka: ["Collapsible", "Disclosure", "Expand and collapse"],
    say: ["click the question and the answer opens below", "section unfolds and pushes the rest down", "FAQ thing with the arrow that turns"],
    is: "A row opens to show more, pushing the rows below it down. The small arrow, the chevron, rotates to show its state.",
    build: "grid-template-rows from 0fr to 1fr, interpolate-size: allow-keywords in newer browsers, or Radix Accordion.",
    ...shadcn("accordion"),
    prompt: (k) => `Make this an accordion. Opening animates height from 0 to auto over ${k.dur}ms, ease-out, clipping the content and pushing the rows below. The chevron rotates 180 degrees in sync. Only one row is open at a time.`,
    knobs: { dur: { label: "Duration", value: 250, min: 80, max: 1000, step: 10, unit: "ms" } },
    len: 2800,
    poster: 1200,
    near: [["container-resize", "The whole container changes because its content was replaced."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const v = inOut(t, 500, 1800, k.dur!, easeOut);
      const open = 62 * v;
      ["What is included?", "Can I cancel?", "Is there a trial?"].forEach((s, i) => {
        const y = 20 + i * 34 + (i > 0 ? open : 0);
        g.card(60, y, 200, 28 + (i === 0 ? open : 0), 8);
        if (i === 0)
          g.clip(60, y + 28, 200, open, 0, () => {
            g.box(70, y + 30, 180, 52, 6, C.accent);
            g.group({ a: 0.8 }, () => g.lines(80, y + 40, [150, 130, 90], C.paper, 13));
          });
        g.text(s, 74, y + 14, 12);
        g.group({ x: 243, y: y + 14, r: i === 0 ? v * Math.PI : 0 }, () => g.path([[-4, -2], [0, 2], [4, -2]], i === 0 ? C.accent : C.mute, 2));
      });
    },
  },
  {
    id: "coach-mark",
    name: "Coach mark",
    area: "ui",
    group,
    aka: ["Product tour", "Onboarding spotlight", "Feature highlight", "Cutout overlay"],
    say: ["everything goes dark except the button I should click", "tutorial that jumps from one control to the next", "bright hole in a dark screen"],
    is: "The screen dims except for a hole around one control, with a short tip beside it. The hole glides to the next control at each step.",
    build: "A positioned element with a huge box-shadow makes the hole, so it can be animated. Driver.js does it all.",
    prompt: (k) => `Add a short product tour with coach marks: dim the screen to 60% and leave a rounded hole, 8px larger than the target, with a tip beside it that says one thing. Moving to the next step glides and resizes the hole over ${k.dur}ms, scrolling the target into view first. At most 3 steps, with Skip always visible, and never shown again once finished or skipped. The highlighted control can really be clicked.`,
    knobs: { dur: { label: "Move time", value: 380, min: 100, max: 900, step: 10, unit: "ms" } },
    len: 5400,
    poster: 1300,
    near: [["tooltip", "One hint on hover, nothing is dimmed."], ["spotlight", "Decorative light that follows the pointer."]],
    draw(g, t, k) {
      g.fill(C.tint);
      g.box(0, 0, 320, 32, 0, C.paper);
      g.box(12, 7, 62, 18, 6, C.ink);
      g.text("New", 43, 16.5, 11, C.paper, "center", 700);
      g.box(110, 7, 120, 18, 6, C.tint);
      [0, 1, 2, 3].forEach((i) => g.box(16 + (i % 2) * 148, 46 + Math.floor(i / 2) * 74, 140, 64, 8, C.paper));
      const spots = [[12, 7, 62, 18], [110, 7, 120, 18], [164, 120, 140, 64]] as const;
      const u = seg(t, 1700, k.dur!, easeInOut) + seg(t, 3400, k.dur!, easeInOut);
      const i = Math.min(1, Math.floor(u));
      const [x, y, w, h] = [0, 1, 2, 3].map((n) => lerp(spots[i]![n]!, spots[i + 1]![n]!, u - i)) as [number, number, number, number];
      const v = seg(t, 200, 250) - seg(t, 5000, 250);
      const p = 6;
      g.group({ a: v * 0.68 }, () => {
        g.c.beginPath();
        g.c.rect(0, 0, 320, 200);
        g.c.roundRect(x - p, y - p, w + p * 2, h + p * 2, 10);
        g.c.globalAlpha = Math.max(0, g.a);
        g.c.fillStyle = C.ink;
        g.c.fill("evenodd");
      });
      g.group({ a: v }, () => {
        g.frame(x - p, y - p, w + p * 2, h + p * 2, 10, C.accent, 2.5);
        const step = Math.round(u);
        const settled = clamp(1 - Math.abs(u - step) * 8);
        g.group({ a: settled }, () => {
          const [tx, ty] = [[20, 44], [104, 44], [28, 124]][step]!;
          g.box(tx!, ty!, 128, 48, 8, C.paper);
          g.text(["Start here", "Find anything", "Your work"][step]!, tx! + 12, ty! + 16, 13, C.accent, "left", 700);
          [0, 1, 2].forEach((d) => g.dot(tx! + 16 + d * 10, ty! + 34, 3, d === step ? C.accent : C.line));
          g.text("Next", tx! + 116, ty! + 34, 11, C.ink, "right", 700);
        });
      });
    },
  },
];
