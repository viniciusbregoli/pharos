import type { Entry } from "../types.ts";
import { C } from "../pen.ts";
import { backOut, clamp, easeInOut, easeOut, lerp, seg, spring } from "../motion.ts";
import { check, inGroup } from "../wire.ts";

const hand = inGroup("ui", "Drag, swipe and hold");

export const gestures: Entry[] = [
  hand({
    id: "drag-reorder",
    name: "Drag to reorder",
    aka: ["Sortable list", "Drag and drop", "Drop placeholder"],
    say: ["pick up a card and the others move to make room", "drag tasks up and down the list", "move columns like in Trello"],
    is: "You grab an item, it lifts off the surface, and its neighbours slide aside to show where it would land. Letting go drops it into the gap.",
    build: "dnd-kit or Motion's Reorder in React. The neighbours move with a layout animation, FLIP.",
    prompt: (k) => `Make this list reorderable by dragging: on grab the item scales to ${k.lift}% with a deeper shadow and follows the pointer exactly. Neighbours slide out of the way over 200ms when the dragged item crosses their middle, leaving a visible gap. On release it settles into the gap with a quick spring. Support the keyboard (space to lift, arrows to move), scroll near the edges, and save the new order at once, restoring it if saving fails.`,
    knobs: { lift: { label: "Lift", value: 105, min: 100, max: 118, step: 1, unit: "%" } },
    len: 4800,
    poster: 1700,
    near: [["layout-reorder", "Only the sliding of the neighbours, without a hand."], ["swipe-actions", "Drags a row sideways to act on it."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const held = t > 500 && t < 2700;
      const go = seg(t, 800, 1600, easeInOut) * 2;
      const back = seg(t, 4000, 400, easeInOut);
      const slot = held || t >= 2700 ? Math.round(go) : 0;
      const names = ["Buy clay", "Draw labels", "Pack orders", "Call Rui"];
      const Y = (i: number) => 22 + i * 40;
      const crossed = (i: number) => (i === 1 ? seg(go, 0.4, 0.25, easeOut) : i === 2 ? seg(go, 1.4, 0.25, easeOut) : 0) * (1 - back);
      if (held) g.frame(60, Y(slot), 200, 34, 8, C.accent, 1.5);
      [1, 2, 3].forEach((i) => {
        const y = Y(i) - crossed(i) * 40;
        g.box(60, y, 200, 34, 8, C.paper);
        g.text(names[i]!, 90, y + 17.5, 13);
        [0, 1, 2].forEach((d) => g.box(71, y + 12 + d * 4.5, 9, 1.6, 1, C.line));
      });
      const up = seg(t, 500, 140, easeOut) - seg(t, 2700, 220, easeOut);
      const y = lerp(Y(0) + go * 40, Y(0), back);
      g.group({ ox: 160, oy: y + 17, s: lerp(1, k.lift! / 100, up), r: up * 0.03 }, () => {
        g.group({ a: up }, () => g.card(60, y, 200, 34, 8, C.accent));
        g.box(60, y, 200, 34, 8, C.accent);
        g.text(names[0]!, 90, y + 17.5, 13, C.paper, "left", 700);
        [0, 1, 2].forEach((d) => g.box(71, y + 12 + d * 4.5, 9, 1.6, 1, C.paper));
      });
      if (t < 3300) g.cursor(200, lerp(Y(0), Y(0) + 80, go / 2) + 18, held);
    },
  }),
  hand({
    id: "swipe-actions",
    name: "Swipe actions",
    aka: ["Swipe to delete", "Swipe to dismiss", "Swipe to reveal"],
    say: ["swipe a row to see archive and delete", "slide a notification away", "pull the email sideways and buttons show up behind"],
    is: "Dragging a row sideways uncovers actions behind it. A short swipe leaves them open, a long one runs the main action, and then the list closes the gap.",
    build: "Pointer events with touch-action: pan-y, and translateX on the row. .swipeActions in SwiftUI.",
    prompt: (k) => `Add swipe actions to each row: dragging left moves the row with the finger and uncovers the action behind it. Released before ${k.commit}px, it springs back. Past that, the icon pops to show it will happen, and on release the row flies off, its height collapses over 250ms, and a toast offers Undo. Judge fast flicks by velocity too. Vertical scrolling must still work, and the same actions need a visible button.`,
    knobs: { commit: { label: "Commit distance", value: 96, min: 48, max: 170, step: 2, unit: "px" } },
    len: 5000,
    poster: 2500,
    near: [["momentum-snap", "Swipes through items without removing them."], ["rubber-band", "The resistance past a limit."], ["pull-to-refresh", "The same idea, vertical."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const c = k.commit!;
      const short = c * 0.6 * (seg(t, 400, 600, easeOut) - (t > 1100 ? spring(t - 1100, 220, 22) : 0));
      const long = (c + 34) * seg(t, 1900, 800, easeInOut);
      const gone = seg(t, 2850, 220, easeInOut);
      const shut = seg(t, 3050, 250, easeOut) - seg(t, 4500, 300, easeOut);
      const x = t < 1900 ? short : long + gone * 320;
      const row = (y: number, dx: number, name: string) => {
        g.box(30 - dx, y, 260, 44, 8, C.paper);
        g.dot(54 - dx, y + 22, 11, C.line);
        g.text(name, 74 - dx, y + 16, 13, C.ink, "left", 700);
        g.lines(74 - dx, y + 27, [130], C.line);
      };
      row(22, 0, "Marina");
      const h = 44 * (1 - shut);
      if (h > 1) g.clip(30, 74, 260, h, 8, () => {
        g.box(30, 74, 260, h, 0, C.accent);
        const pop = t > 1900 ? lerp(1, 1.4, seg(long, c, 14, easeOut)) : 1;
        g.group({ ox: 264, oy: 96, s: pop }, () => {
          g.box(257, 91, 14, 14, 2.5, C.paper);
          g.box(255, 87, 18, 2.5, 1, C.paper);
          g.box(261, 84.5, 6, 2.5, 1, C.paper);
        });
        row(74, t > 4400 ? 0 : x, "Old newsletter");
      });
      row(126 - 52 * shut, 0, "Rui");
      if (x > 1 && t < 2850) g.finger(210 - x, 98);
    },
  }),
  hand({
    id: "pull-to-refresh",
    name: "Pull to refresh",
    aka: ["Swipe to refresh", "Drag to refresh"],
    say: ["pull the list down to reload it", "circle that fills as I drag from the top", "the feed snaps back after refreshing"],
    is: "Pulling a list past its top stretches it with resistance and fills an indicator. Past a threshold, letting go holds the list open while it loads, then closes it.",
    build: "overscroll-behavior-y: contain stops the browser's own version. UIRefreshControl on iOS, pullToRefresh on Android.",
    prompt: (k) => `Add pull to refresh: at the top of the list, dragging down moves the content at half the finger's speed and fills a ring. At ${k.pull}px the ring completes and pops. On release the list holds at 48px while it loads, then closes over 250ms. Released earlier, it springs back. Keep it loading for at least 500ms, and refresh automatically too, so the gesture is a bonus.`,
    knobs: { pull: { label: "Threshold", value: 60, min: 40, max: 90, step: 2, unit: "px" } },
    len: 4600,
    poster: 1150,
    near: [["rubber-band", "Only the stretch, nothing loads."], ["swipe-actions", "Horizontal, on one row."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const pull = seg(t, 300, 1100, easeOut) * (k.pull! + 6);
      const y = t < 1600 ? pull : t < 3100 ? lerp(k.pull! + 6, 48, seg(t, 1600, 200, easeOut)) : lerp(48, 0, seg(t, 3100, 280, easeOut));
      const full = clamp(pull / k.pull!);
      const spin = t > 1600 ? (t - 1600) / 130 : -Math.PI / 2;
      const pop = 1 + 0.25 * Math.sin(Math.PI * seg(t, 1250, 220));
      g.clip(70, 0, 180, 200, 0, () => {
        g.group({ ox: 160, oy: y / 2, s: pop * clamp(y / 30) }, () => {
          const ring = (n: number, from: number, color: string) => n > 1 && g.path(Array.from({ length: n }, (_, i) => [160 + Math.cos(from + i * 0.2) * 11, y / 2 + Math.sin(from + i * 0.2) * 11]), color, 3.5);
          ring(33, 0, C.line);
          ring(t > 1600 ? 20 : Math.round(full * 32), spin, C.accent);
        });
        const fresh = t > 3000;
        [0, 1, 2, 3, 4].forEach((i) => {
          const ry = y + i * 46;
          const first = fresh && i === 0;
          g.box(76, ry + 4, 168, 40, 8, first ? C.selected : C.paper);
          g.dot(98, ry + 24, 10, first ? C.accent : C.line);
          g.lines(116, ry + 17, [90, 60], C.mute, 10);
        });
      });
      if (t > 200 && t < 1600) g.finger(200, 70 + pull * 1.5);
    },
  }),
  hand({
    id: "hold-to-confirm",
    name: "Hold to confirm",
    aka: ["Press and hold", "Long-press button", "Hold to delete"],
    say: ["keep pressing until the bar fills", "hold the button for a second to delete", "if I let go early it cancels"],
    is: "Pressing fills the button, and the action only happens when it is full. Letting go early drains it. It prevents accidents without opening a window.",
    build: "Pointer events and a clip-path fill: slow linear transition in, quick ease-out back.",
    prompt: (k) => `Make this destructive button hold to confirm: while pressed, a fill sweeps from left to right over ${k.hold}ms, linear. Releasing early rewinds it in 200ms with ease-out and nothing happens. When it completes, run the action, give a small pop and change the label to "Deleted". It must work by holding Space or Enter, and the label has to say "Hold to delete".`,
    knobs: { hold: { label: "Hold time", value: 1200, min: 500, max: 2500, step: 50, unit: "ms" } },
    len: (k) => 3800 + k.hold! * 1.5,
    poster: 700,
    near: [["alert-dialog", "Asks in a window instead."], ["press-feedback", "The instant response to any press."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const early = 400 + k.hold! * 0.5;
      const again = early + 900;
      const end = again + k.hold!;
      const v = t < early ? seg(t, 400, k.hold!) : t < again ? 0.5 * (1 - seg(t, early, 200, easeOut)) : seg(t, again, k.hold!);
      const done = t > end;
      const down = (t > 400 && t < early) || (t > again && t < end + 150);
      const s = done ? 1 + 0.07 * (1 - seg(t, end, 400, backOut)) : down ? 0.97 : 1;
      g.group({ ox: 160, oy: 100, s }, () => {
        g.card(70, 74, 180, 52, 13);
        const label = done ? "Deleted" : "Hold to delete";
        g.text(label, 160, 100.5, 18, C.accent, "center", 700);
        g.clip(70, 74, 180, 52, 13, () => g.clip(70, 74, 180 * v, 52, 0, () => {
          g.box(70, 74, 180, 52, 0, C.accent);
          g.text(label, 160, 100.5, 18, C.paper, "center", 700);
          if (done) check(g, 208, 100, C.paper, 6);
        }));
      });
      if (!done || t < end + 400) g.finger(160, 118, down);
      if (t > early && t < again) g.text("let go too soon", 160, 152, 13, C.mute, "center");
    },
  }),
];
