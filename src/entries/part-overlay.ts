import type { Entry } from "../types.ts";
import { C, type Pen } from "../pen.ts";
import { backOut, easeInOut, easeOut, inOut, lerp, seg } from "../motion.ts";
import { app, button, chevron, gallery, inGroup, photo, scrim, shadcn } from "../wire.ts";

const over = inGroup("part", "Opens on top");

const rows = (g: Pen, x: number, y: number, items: string[], hot: number, w: number, gap = 20) =>
  items.forEach((s, i) => {
    if (i === hot) g.box(x, y + i * gap, w, gap - 2, 5, C.accent);
    g.text(s, x + 10, y + i * gap + gap / 2 - 0.5, 11, i === hot ? C.paper : C.ink);
  });

export const overlays: Entry[] = [
  over({
    id: "dialog",
    name: "Dialog",
    aka: ["Modal", "Modal window", "Popup", "Lightbox (for images)"],
    say: ["a window opens in the middle and the rest goes dark", "popup I have to close before going on", "box in the center with a form"],
    is: "A window over the page that blocks everything behind it until it is closed. Good for one short task that needs full attention, tiring for anything else.",
    build: "The native dialog element with showModal(), or Radix and Base UI. They trap focus, close on Escape and return focus afterwards.",
    prompt: () => "Open this in a dialog: centered, at most 480px wide, over a dark scrim. It fades in and scales from 96% to 100% over 180ms. It has a title, closes with Escape, with a click on the scrim and with a visible button, keeps focus inside while open and returns it to the trigger after. On phones use a bottom sheet instead.",
    ...shadcn("dialog"),
    len: 4000,
    poster: 1600,
    near: [["alert-dialog", "Asks a yes or no question and can't be dismissed by clicking outside."], ["side-sheet", "Slides in from the side and leaves the page visible."], ["popover", "Small, attached to its trigger, blocks nothing."]],
    draw(g, t) {
      app(g);
      [0, 1, 2].forEach((i) => g.box(20 + i * 96, 42, 86, 60, 7, C.paper));
      button(g, 240, 172, 62, "Rename", C.ink);
      const v = inOut(t, 700, 3000, 190, easeOut, 140);
      scrim(g, v);
      g.group({ ox: 160, oy: 100, s: lerp(0.94, 1, v), a: v }, () => {
        g.card(80, 48, 160, 104, 11);
        g.text("Rename project", 94, 68, 14, C.ink, "left", 700);
        g.frame(94, 82, 132, 24, 6, C.accent, 1.7);
        g.text("Winter shop", 102, 94.5, 11);
        button(g, 172, 120, 54, "Save", C.accent, C.paper, 20);
        button(g, 116, 120, 50, "Cancel", C.tint, C.ink, 20);
      });
      const go = seg(t, 1900, 700, easeInOut);
      g.cursor(lerp(268, 200, go), lerp(181, 130, go), (t > 660 && t < 780) || (t > 2900 && t < 3020));
    },
  }),
  over({
    id: "alert-dialog",
    name: "Alert dialog",
    aka: ["Confirmation dialog", "Are-you-sure popup", "Destructive confirm"],
    say: ["asks \"are you sure\" before deleting", "popup with cancel and delete", "I can't click outside to close it"],
    is: "A dialog that interrupts to confirm something serious. Clicking outside doesn't close it: the person has to pick one of the two answers.",
    build: "role=\"alertdialog\". The safe option gets the initial focus. When possible, offer undo in a toast instead.",
    prompt: () => "Before deleting, show an alert dialog. The title names exactly what will be deleted, one sentence says what can't be recovered, and the buttons say \"Keep it\" and \"Delete project\", never \"Yes\" and \"No\". Focus starts on the safe button and clicking outside does nothing. For anything reversible, skip the dialog and show a toast with Undo.",
    ...shadcn("alert-dialog"),
    len: 4000,
    poster: 1400,
    near: [["dialog", "Holds content or a form and closes by clicking outside."], ["hold-to-confirm", "Confirms with a long press, no window."]],
    draw(g, t) {
      app(g);
      const v = inOut(t, 400, 3300, 180, easeOut, 140);
      scrim(g, v);
      const miss = t > 1700 && t < 2150 ? Math.sin((t - 1700) / 28) * 4 * (1 - (t - 1700) / 450) : 0;
      g.group({ ox: 160, oy: 100, s: lerp(0.94, 1, v), a: v, x: miss }, () => {
        g.card(70, 48, 180, 104, 11);
        g.text("Delete \"Winter shop\"?", 86, 70, 13.5, C.ink, "left", 700);
        g.lines(86, 86, [146, 104], C.line);
        button(g, 86, 118, 58, "Keep it", C.tint, C.ink, 21);
        button(g, 150, 118, 84, "Delete project", C.accent, C.paper, 21);
      });
      const out = seg(t, 900, 600, easeInOut);
      const back = seg(t, 2300, 600, easeInOut);
      g.cursor(lerp(lerp(170, 284, out), 112, back), lerp(lerp(100, 170, out), 129, back), (t > 1660 && t < 1780) || (t > 3200 && t < 3320));
    },
  }),
  over({
    id: "side-sheet",
    name: "Side sheet",
    aka: ["Sheet", "Side panel", "Drawer", "Slide-over"],
    say: ["panel slides in from the right with the details", "click a row and it opens on the side", "side window for editing without leaving the list"],
    is: "A panel that slides in from the side of the screen and holds details or a longer form. The page stays partly visible, so people keep their place.",
    build: "translateX from 100% to 0. It is a dialog underneath, so it needs the same focus handling when it has a scrim.",
    prompt: (k) => `Open the details in a side sheet from the right: ${k.width}px wide, full height, sliding in with translateX over 280ms with cubic-bezier(0.32, 0.72, 0, 1), closing in 200ms. The selected row stays highlighted in the list behind it. Header and action buttons stay fixed while the content scrolls. Give it its own URL so it survives a refresh.`,
    ...shadcn("sheet"),
    knobs: { width: { label: "Width", value: 420, min: 280, max: 720, step: 10, unit: "px" } },
    len: 4000,
    poster: 1700,
    near: [["bottom-sheet", "The same from the bottom, for phones."], ["dialog", "In the center, hides the page's context."]],
    draw(g, t, k) {
      app(g);
      const v = inOut(t, 700, 3100, 300, easeOut, 210);
      [0, 1, 2, 3, 4].forEach((i) => {
        g.box(14, 36 + i * 32, 292, 26, 6, i === 1 && v > 0 ? C.selected : C.paper);
        g.dot(28, 49 + i * 32, 6, C.line);
        g.box(42, 46 + i * 32, [70, 88, 60, 76, 66][i]!, 6, 3, C.mute);
      });
      g.group({ a: v * 0.25 }, () => g.box(0, 0, 320, 200, 0, C.night));
      const w = k.width! / 3.6;
      g.group({ x: w * (1 - v) + (v ? 0 : 20) }, () => {
        g.card(320 - w, 0, w + 20, 200, 0);
        g.box(320 - w, 0, 3, 200, 0, C.accent);
        g.dot(320 - w + 24, 26, 10, C.accent);
        g.box(320 - w + 40, 22, w * 0.4, 8, 3, C.ink);
        g.lines(320 - w + 16, 52, [0.7, 0.8, 0.55, 0.75].map((u) => u * w), C.line, 15, 6);
        button(g, 320 - w + 16, 170, w - 32, "Save", C.accent, C.paper, 20);
      });
      g.cursor(110, 80, t > 660 && t < 780);
    },
  }),
  over({
    id: "dropdown-menu",
    name: "Dropdown menu",
    aka: ["Actions menu", "Kebab menu", "Three-dot menu", "Overflow menu"],
    say: ["the three dots that open a list of actions", "menu with edit, duplicate, delete", "small list under a button"],
    is: "A short list of actions that opens from a button. Things you do go here. Things you choose as a value go in a select.",
    build: "role=\"menu\" with arrow keys and typeahead. Radix or Base UI place it and flip it near the screen edges.",
    prompt: () => "Add a dropdown menu to the three-dot button: Rename, Duplicate, Share, then a separator and Delete in the danger color. Arrow keys move, typing a letter jumps, Escape closes and returns focus. It opens from the corner of the button and flips when there's no room below.",
    ...shadcn("dropdown-menu"),
    len: 4000,
    poster: 1700,
    near: [["select-menu", "Picks a value and shows it in the field."], ["context-menu", "The same list from a right click."], ["origin-aware-popover", "The opening motion of this menu."]],
    draw(g, t) {
      app(g);
      g.card(40, 40, 240, 50, 9);
      photo(g, "camp", 48, 47, 48, 36, 5);
      g.lines(106, 56, [80, 54], C.line, 12, 6);
      const v = inOut(t, 600, 3200, 150, easeOut, 110);
      if (v) g.box(246, 54, 24, 22, 6, C.tint);
      [0, 1, 2].forEach((i) => g.dot(258, 59 + i * 6, 1.8, C.ink));
      const at = t < 1300 ? -1 : Math.min(3, Math.floor((t - 1300) / 420));
      g.group({ ox: 270, oy: 80, s: lerp(0.94, 1, v), a: v }, () => {
        g.card(158, 80, 112, 92, 9);
        rows(g, 163, 85, ["Rename", "Duplicate", "Share"], at, 102);
        g.box(158, 146.5, 112, 1, 0, C.line);
        if (at === 3) g.box(163, 150, 102, 18, 5, C.accent);
        g.text("Delete", 173, 159.5, 11, at === 3 ? C.paper : C.accent, "left", 700);
      });
      const y = t < 1100 ? 66 : lerp(66, 160, seg(t, 1100, 1500));
      g.cursor(lerp(259, 226, seg(t, 1000, 400, easeInOut)), y, (t > 560 && t < 680) || (t > 3100 && t < 3220));
    },
  }),
  over({
    id: "popover",
    name: "Popover",
    aka: ["Floating panel", "Bubble", "Mini form"],
    say: ["small box next to the button with some settings", "click and a little panel shows up attached to it", "filter options floating under the button"],
    is: "A small floating panel attached to whatever opened it, holding any content: filters, a color picker, a short form. The page behind stays usable.",
    build: "The popover attribute with CSS anchor positioning, or Floating UI for older browsers.",
    prompt: () => "Put these settings in a popover attached to the button: about 280px wide, 8px away from it, aligned to its left edge, flipping when there's no room. Changes apply immediately, with no Save button. It closes on Escape and on an outside click, and the page behind stays usable.",
    ...shadcn("popover"),
    len: 4200,
    poster: 1900,
    near: [["tooltip", "Text only, on hover, nothing to click."], ["dropdown-menu", "Only a list of actions."], ["dialog", "Blocks the page."]],
    draw(g, t) {
      app(g);
      [0, 1, 2].forEach((i) => g.box(20 + i * 96, 76, 88, 110, 7, C.paper));
      const v = inOut(t, 600, 3500, 160, easeOut, 110);
      g.box(20, 38, 62, 24, 7, v ? C.ink : C.paper);
      g.text("Filter", 51, 50.5, 12, v ? C.paper : C.ink, "center", 700);
      const slide = seg(t, 1500, 1000, easeInOut);
      g.group({ ox: 40, oy: 62, s: lerp(0.95, 1, v), a: v }, () => {
        g.poly([[44, 71], [51, 63], [58, 71]], C.accent);
        g.card(20, 70, 152, 92, 10, C.accent);
        g.text("Price up to", 34, 90, 12, C.paper);
        g.text(`$${Math.round(lerp(20, 80, slide))}`, 158, 90, 13, C.paper, "right", 700);
        g.box(34, 107, 124, 5, 2.5, C.onAccent);
        g.box(34, 107, 20 + slide * 74, 5, 2.5, C.paper);
        g.dot(54 + slide * 74, 109.5, 7, C.paper);
        g.box(34, 134, 14, 14, 4, C.paper);
        g.text("In stock only", 55, 141.5, 11, C.paper);
      });
      const m = seg(t, 900, 500, easeInOut);
      g.cursor(lerp(52, 54, m) + slide * 74, lerp(50, 109, m), (t > 560 && t < 680) || (t > 1450 && t < 2520));
    },
  }),
  over({
    id: "tooltip",
    name: "Tooltip",
    aka: ["Hint", "Hover label", "Info bubble"],
    say: ["small text that appears when I hover an icon", "little black label that explains the button", "shows the keyboard shortcut on hover"],
    is: "A short text label that appears on hover or keyboard focus. Touch screens have no hover, so nothing essential can live only in a tooltip.",
    build: "Radix or Base UI Tooltip. A shared provider makes the next one open instantly once the first is showing.",
    prompt: (k) => `Add tooltips to the icon buttons: the name of the action and its shortcut, up to 4 words, appearing ${k.delay}ms after hover and immediately on keyboard focus. Once one is open, moving to the next button shows that one with no delay. Never put essential information or links in a tooltip, and give each button a real accessible name.`,
    ...shadcn("tooltip"),
    knobs: { delay: { label: "Delay", value: 500, min: 0, max: 1200, step: 50, unit: "ms" } },
    len: 4600,
    poster: 1600,
    near: [["hover-card", "A richer preview, with an image and links."], ["popover", "Opens on click and holds controls."]],
    draw(g, t, k) {
      app(g);
      g.card(84, 96, 152, 44, 11);
      const names = ["Bold", "Link", "Comment"];
      const x = [112, 160, 208];
      const stop = t < 2300 ? 0 : t < 3100 ? 1 : 2;
      const open = t > 700 + k.delay! && t < 4100;
      x.forEach((cx, i) => {
        if (t > 700 && t < 4200 && stop === i) g.box(cx - 15, 103, 30, 30, 7, C.tint);
        if (i === 0) g.text("B", cx, 118.5, 17, C.ink, "center", 700);
        if (i === 1) { g.frame(cx - 9, 114, 11, 8, 4, C.ink, 2); g.frame(cx - 2, 114, 11, 8, 4, C.ink, 2); }
        if (i === 2) { g.box(cx - 8, 111, 16, 12, 4, C.ink); g.poly([[cx - 4, 122], [cx + 2, 122], [cx - 4, 127]], C.ink); }
      });
      if (open) {
        const since = stop ? 200 : t - 700 - k.delay!;
        const cx = x[stop]!;
        const w = [52, 50, 76][stop]!;
        g.group({ a: seg(since, 0, 120), y: lerp(4, 0, seg(since, 0, 120, easeOut)) }, () => {
          g.box(cx - w / 2, 64, w, 23, 6, C.accent);
          g.poly([[cx - 5, 86], [cx + 5, 86], [cx, 92]], C.accent);
          g.text(names[stop]!, cx, 76, 12, C.paper, "center", 700);
        });
      }
      const from = [60, 112, 160][stop]!;
      const start = [200, 2050, 2850][stop]!;
      g.cursor(lerp(from, x[stop]!, seg(t, start, stop ? 300 : 500, easeInOut)), 122 + 60 * (1 - seg(t, 200, 500, easeInOut)) + 60 * seg(t, 4150, 350, easeInOut));
    },
  }),
  over({
    id: "hover-card",
    name: "Hover card",
    aka: ["Link preview", "Profile card on hover", "Rich tooltip"],
    say: ["hover a username and see their profile", "preview of the page when I rest on a link", "card with photo that shows up on mouse over"],
    is: "A preview card that appears when the pointer rests on a link, showing what is behind it. Clicking still goes to the page, so phones lose nothing.",
    build: "Radix Hover Card, with open and close delays so it doesn't flash while the pointer passes by.",
    prompt: () => "Show a hover card when the pointer rests on a mention for 400ms: photo, name, one line and one figure. It stays open while the pointer travels into it and closes 200ms after leaving both. The link itself still works with a click, and on touch screens there is no card.",
    ...shadcn("hover-card"),
    len: 4000,
    poster: 1900,
    near: [["tooltip", "A few words of plain text."], ["popover", "Opens on click."]],
    draw(g, t) {
      g.fill(C.paper);
      g.lines(30, 34, [250, 220], C.line, 18, 7);
      g.box(30, 71, 52, 7, 3, C.line);
      g.text("@marina", 90, 74.5, 14, C.accent, "left", 700);
      g.box(90, 83, 53, 1.5, 0, C.accent);
      g.box(152, 71, 120, 7, 3, C.line);
      g.lines(30, 90, [240, 256, 180], C.line, 18, 7);
      const v = inOut(t, 1100, 3300, 180, easeOut, 120);
      g.group({ ox: 116, oy: 88, s: lerp(0.95, 1, v), a: v }, () => {
        g.card(62, 92, 176, 82, 11, C.accent);
        g.dot(90, 121, 16, C.paper);
        g.dot(90, 117, 6, C.accent);
        g.clip(74, 105, 32, 32, 16, () => g.oval(90, 135, 11, 9, C.accent));
        g.text("Marina Reis", 116, 115, 14, C.paper, "left", 700);
        g.text("Draws maps", 116, 131, 11, C.tint);
        g.text("214 followers", 74, 157, 11, C.paper);
      });
      const m = seg(t, 200, 500, easeInOut) - seg(t, 3000, 500, easeInOut);
      g.cursor(lerp(240, 118, m), lerp(180, 76, m));
    },
  }),
  over({
    id: "context-menu",
    name: "Context menu",
    aka: ["Right-click menu", "Long-press menu"],
    say: ["menu that opens where I right click", "custom right click options on a file", "hold on an item to see actions"],
    is: "A menu of actions for the thing under the pointer, opened by right click or a long press. It is invisible until found, so every action in it needs another way in.",
    build: "The contextmenu event, positioned at the pointer. Radix Context Menu handles long press on touch.",
    prompt: () => "Add a context menu on each item, opened by right click and by long press on touch, with its corner exactly at the pointer. It has the same actions as the item's three-dot button, in the same order. Keep the browser's own menu on text and links.",
    ...shadcn("context-menu"),
    len: 3800,
    poster: 1700,
    near: [["dropdown-menu", "Opens from a visible button."], ["command-palette", "All actions, by keyboard."]],
    draw(g, t) {
      app(g);
      [0, 1, 2].forEach((i) => {
        const on = i === 1 && t > 700 && t < 3200;
        if (on) g.box(24 + i * 94, 42, 84, 82, 9, C.selected);
        photo(g, gallery[i]!, 34 + i * 94, 50, 64, 48, 6);
        g.box(46 + i * 94, 107, 40, 6, 3, C.mute);
      });
      const v = inOut(t, 750, 3200, 110, easeOut, 100);
      const at = t < 1300 ? -1 : Math.min(2, Math.floor((t - 1300) / 500));
      g.group({ ox: 168, oy: 86, s: lerp(0.94, 1, v), a: v }, () => {
        g.card(168, 86, 104, 72, 9);
        rows(g, 173, 92, ["Open", "Copy link", "Move to"], at, 94);
      });
      const m = seg(t, 1000, 400, easeInOut);
      g.cursor(lerp(lerp(120, 168, seg(t, 0, 600, easeInOut)), 226, m), lerp(lerp(170, 86, seg(t, 0, 600, easeInOut)), 102 + Math.max(0, at) * 20, m), t > 690 && t < 820);
      if (t > 690 && t < 1000) g.group({ a: 1 - (t - 690) / 310 }, () => g.frame(168 - (t - 690) / 20, 86 - (t - 690) / 20, (t - 690) / 10, (t - 690) / 10, 30, C.accent, 2));
    },
  }),
  over({
    id: "command-palette",
    name: "Command palette",
    aka: ["Command menu", "Cmd+K menu", "Quick actions", "Spotlight search"],
    say: ["press Cmd K and type what I want", "search box in the middle that runs actions", "like Spotlight or Raycast inside the app"],
    is: "A search box over the app that finds pages and runs actions from the keyboard. It makes an app with many screens feel small.",
    build: "cmdk, which shadcn's Command wraps. Rank by recent use and match loosely.",
    prompt: () => "Add a command palette opened with Cmd+K or Ctrl+K: a centered box 640px wide near the top third of the screen, with focus in the input. Results are grouped into recent, pages and actions, with fuzzy matching and shortcuts on the right. Arrow keys move, Enter runs, Escape closes. It opens in under 100ms with almost no animation, because people use it constantly.",
    ...shadcn("command", "command", ["Command Palette by rafa-porto, on 21st.dev", "https://21st.dev/@rafa-porto/components/command-palette"], ["Command Palette by vovalopuh13, on 21st.dev", "https://21st.dev/@vovalopuh13/components/command-palette"]),
    len: 4600,
    poster: 2500,
    near: [["combobox", "The same typing and filtering, but to fill in a field."], ["dropdown-menu", "A few actions for one item."]],
    draw(g, t) {
      app(g);
      [0, 1, 2].forEach((i) => g.box(20 + i * 96, 42, 86, 130, 7, C.paper));
      const v = inOut(t, 700, 4000, 90, easeOut, 90);
      if (t < 1000) {
        const p = t > 480 ? 2 : 0;
        g.box(120, 150 + p, 36, 28, 6, C.ink);
        g.box(162, 150 + p, 28, 28, 6, C.ink);
        g.text("Cmd", 138, 164.5 + p, 12, C.paper, "center", 700);
        g.text("K", 176, 164.5 + p, 14, C.paper, "center", 700);
      }
      scrim(g, v * 0.7);
      const typed = "inv".slice(0, Math.floor(seg(t, 1300, 700) * 3.01));
      g.group({ a: v, y: lerp(-4, 0, v) }, () => {
        const list = typed.length > 1 ? ["Invite someone", "Invoices"] : ["Home", "Invoices", "Invite someone", "Settings"];
        g.card(56, 28, 208, 38 + list.length * 24, 11);
        g.c.lineWidth = 2;
        g.frame(68, 38, 9, 9, 5, C.mute, 1.8);
        g.path([[76, 46], [79.5, 49.5]], C.mute, 1.8);
        g.text(typed || "Search or run a command", 90, 44, 13, typed ? C.ink : C.mute);
        g.box(56, 58, 208, 1, 0, C.line);
        const at = typed.length > 1 ? (t > 2900 ? 1 : 0) : 0;
        rows(g, 62, 63, list, at, 196, 24);
        g.text("Enter", 250, 63 + at * 24 + 11.5, 10, C.paper, "right");
      });
    },
  }),
];

const field = (g: Pen, x: number, y: number, w: number, text: string, on: boolean, color = C.ink) => {
  g.box(x, y, w, 26, 7, C.paper);
  g.frame(x, y, w, 26, 7, on ? C.accent : C.line, on ? 2 : 1.5);
  g.text(text, x + 10, y + 13.5, 12, color);
};

const pick = inGroup("part", "Choose and type");

export const inputs: Entry[] = [
  pick({
    id: "select-menu",
    name: "Select",
    aka: ["Select menu", "Picker", "Dropdown field", "Listbox"],
    say: ["field that opens a list and I pick one", "dropdown in a form", "choose the country from a list"],
    is: "A field that opens a fixed list and shows the one value you picked. Good for about 5 to 15 options. With fewer, show them all. With more, let people type.",
    build: "The native select on phones is hard to beat. appearance: base-select styles it in newer browsers.",
    prompt: () => "Use a select for this field: a visible label above it, a placeholder that isn't a valid choice, a check next to the current value, and typing to jump to an option. With fewer than 5 options use radio buttons instead, and with more than 15 use a combobox.",
    ...shadcn("select"),
    len: 4000,
    poster: 1800,
    near: [["combobox", "You can type to filter."], ["dropdown-menu", "Runs an action, stores no value."], ["choice-controls", "Every option visible at once."]],
    draw(g, t) {
      g.fill(C.tint);
      const v = inOut(t, 600, 2700, 140, easeOut, 100);
      g.text("Size", 80, 34, 12, C.ink, "left", 700);
      field(g, 80, 44, 160, t > 2700 ? "Large" : "Pick a size", v > 0, t > 2700 ? C.ink : C.mute);
      chevron(g, 225, 57, C.accent, 4);
      const at = t < 1100 ? -1 : Math.min(2, Math.floor((t - 1100) / 420));
      g.group({ ox: 160, oy: 74, s: lerp(0.96, 1, v), a: v }, () => {
        g.card(80, 76, 160, 104, 9);
        rows(g, 85, 81, ["Small", "Medium", "Large", "Extra large"], at, 150, 24);
      });
      g.cursor(200, lerp(57, 140, seg(t, 900, 1000, easeInOut)), (t > 560 && t < 680) || (t > 2620 && t < 2740));
    },
  }),
  pick({
    id: "combobox",
    name: "Combobox",
    aka: ["Autocomplete", "Searchable select", "Typeahead", "Tag input (when it takes several)"],
    say: ["type to filter the list and pick one", "dropdown I can search in", "suggestions while I type"],
    is: "A text field joined to a list: type to narrow it, then pick. For long lists such as countries, people or products.",
    build: "role=\"combobox\" has tricky keyboard rules, so use a library. Load long lists from the server with a short debounce.",
    prompt: () => "Use a combobox for this field: typing filters the list and highlights the matching letters, arrow keys move, Enter picks, Escape clears. Show recent picks before typing, a loading state while searching, and \"Create ...\" when nothing matches. Debounce server searches by 200ms.",
    ...shadcn("combobox"),
    len: 4600,
    poster: 2300,
    near: [["select-menu", "Short fixed list, no typing."], ["command-palette", "Runs things instead of filling a field."]],
    draw(g, t) {
      g.fill(C.tint);
      const all = ["Argentina", "Brazil", "Bulgaria", "Burundi"];
      const typed = "Bu".slice(0, Math.floor(seg(t, 1100, 700) * 2.01));
      const done = t > 3300;
      const list = typed.length === 2 ? all.slice(2) : typed.length === 1 ? all.slice(1) : all;
      g.text("Country", 80, 34, 12, C.ink, "left", 700);
      field(g, 80, 44, 160, done ? "Bulgaria" : typed || "Type to search", !done, done || typed ? C.ink : C.mute);
      if (!done && t % 800 < 450) g.box(91 + typed.length * 8, 50, 1.6, 14, 0, C.accent);
      if (!done) {
        g.card(80, 76, 160, 10 + list.length * 24, 9);
        if (typed) g.box(85, 81, 150, 22, 5, C.accent);
        list.forEach((s, i) => {
          const hot = !!typed && i === 0;
          g.text(s, 95, 81 + i * 24 + 11.5, 12, hot ? C.paper : C.mute);
          g.text(s.slice(0, typed.length), 95, 81 + i * 24 + 11.5, 12, hot ? C.paper : C.accent);
        });
      }
    },
  }),
  pick({
    id: "choice-controls",
    name: "Checkbox, radio or switch",
    aka: ["Toggle", "Radio group", "Tick box", "On/off switch"],
    say: ["which one do I use, the round one or the square one", "little on and off button for a setting", "choose several or choose only one"],
    is: "Three controls that get mixed up. Checkbox: pick any number. Radio: pick exactly one. Switch: turn one thing on or off, taking effect right away with no Save button.",
    build: "Native inputs, styled. The whole label is clickable.",
    prompt: () => "Pick the control by meaning: checkboxes for choosing any number of options, radio buttons for exactly one out of 2 to 5, a switch only for a setting that applies instantly. The entire row is clickable, at least 44px tall on touch, with the label to the right of checkboxes and radios.",
    ...shadcn("checkbox radio-group switch"),
    len: 4600,
    poster: 3300,
    near: [["segmented-control", "Exactly one, as joined buttons."], ["select-menu", "Exactly one, hidden behind a click."]],
    draw(g, t) {
      g.fill(C.tint);
      ["Checkbox", "Radio", "Switch"].forEach((s, i) => {
        g.box(12 + i * 101, 24, 94, 152, 10, C.paper);
        g.text(s, 59 + i * 101, 44, 13, C.ink, "center", 700);
        g.text(["any number", "just one", "right away"][i]!, 59 + i * 101, 160, 11, C.mute, "center");
      });
      [0, 1, 2].forEach((i) => {
        const y = 66 + i * 28;
        const on = seg(t, [500, 9999, 1000][i]!, 120, backOut);
        g.frame(26.75, y + 0.75, 14.5, 14.5, 4, C.line);
        g.group({ ox: 34, oy: y + 8, s: on, a: Math.min(1, on * 3) }, () => { g.box(26, y, 16, 16, 4, C.accent); g.path([[30, y + 8], [33, y + 11.5], [38.5, y + 5]], C.paper, 2); });
        g.box(50, y + 5, 44, 6, 3, C.line);
        const mine = i === (t < 1800 ? 0 : t < 2400 ? 1 : 2);
        g.frame(127.75, y + 0.75, 14.5, 14.5, 8, mine ? C.accent : C.line, 2);
        if (mine) g.dot(135, y + 8, 4, C.accent);
        g.box(151, y + 5, 44, 6, 3, C.line);
      });
      const v = seg(t, 3000, 160, easeOut);
      g.box(240, 80, 42, 24, 12, C.line);
      g.group({ a: v }, () => g.box(240, 80, 42, 24, 12, C.accent));
      g.dot(lerp(252, 270, v), 92, 9.5, C.paper);
      g.text(v > 0.5 ? "On" : "Off", 261, 122, 12, C.ink, "center");
    },
  }),
  pick({
    id: "segmented-control",
    name: "Segmented control",
    aka: ["Toggle group", "Button group", "View switcher", "Pill switch"],
    say: ["joined buttons where one is active", "switch between list and grid view", "day, week, month buttons stuck together"],
    is: "Two to five options joined in one bar, with the active one highlighted. For switching a view or a mode where the change shows immediately.",
    build: "A radio group underneath, styled as buttons. The highlight that slides is a gliding indicator.",
    prompt: () => "Use a segmented control to switch between Day, Week and Month: joined options of equal width in one rounded bar, the active one filled. The highlight glides to the new option over 200ms and the content changes immediately. It behaves as a radio group: one tab stop, arrow keys to move. No more than 5 options.",
    ...shadcn("toggle-group"),
    len: 4200,
    poster: 1900,
    near: [["tabs", "Switches whole panels of content and has a tab list."], ["gliding-indicator", "The motion of its highlight."]],
    draw(g, t) {
      app(g);
      const at = seg(t, 900, 220, easeOut) + seg(t, 2200, 220, easeOut) - 2 * seg(t, 3700, 300, easeOut);
      g.box(70, 38, 180, 30, 9, C.paper);
      g.box(73 + at * 58, 41, 58, 24, 7, C.accent);
      ["Day", "Week", "Month"].forEach((s, i) => g.text(s, 102 + i * 58, 53.5, 12, Math.round(at) === i ? C.paper : C.ink, "center", 700));
      const n = [3, 7, 12][Math.round(at)]!;
      for (let i = 0; i < n; i++) {
        const w = 220 / n;
        const h = 20 + 66 * Math.abs(Math.sin(i * 1.3 + n));
        g.box(50 + i * w, 184 - h, w - 6, h, 4, C.mute);
      }
    },
  }),
  pick({
    id: "date-picker",
    name: "Date picker",
    aka: ["Calendar input", "Date range picker", "Calendar popup"],
    say: ["calendar that opens to choose the day", "select from this day to that day", "pick check-in and check-out dates"],
    is: "A field that opens a month calendar. A range picker takes two dates and shades the days between them, usually with shortcuts such as \"last 7 days\".",
    build: "shadcn combines Popover and Calendar, built on React DayPicker. The native date input is fine for a single, known date like a birthday.",
    prompt: () => "Add a date range picker: a field that opens a calendar, first click sets the start, second the end, days in between are shaded and preview while hovering. Shortcuts on the side: today, last 7 days, this month. Typing a date also works. Start weeks and format dates by the user's locale. For birthdays use a plain text field instead.",
    ...shadcn("popover calendar", "date-picker", ["Date Range Picker, on 21st.dev", "https://21st.dev/@kuratlielia/components/date-range-picker"], ["Compact Date Range Picker, on 21st.dev", "https://21st.dev/@emiralbayrak038/components/date-picker-compact"]),
    len: 4800,
    poster: 3200,
    near: [["popover", "The floating panel it opens in."], ["select-menu", "For a short list such as months."]],
    draw(g, t) {
      g.fill(C.tint);
      g.card(62, 10, 196, 180, 11);
      g.text("March", 160, 28, 14, C.ink, "center", 700);
      g.path([[79, 24], [75, 28], [79, 32]], C.mute, 1.8);
      g.path([[241, 24], [245, 28], [241, 32]], C.mute, 1.8);
      const a = 10;
      const b = Math.round(lerp(a, 20, seg(t, 1300, 1300, easeInOut)));
      const X = (d: number) => 85 + ((d + 1) % 7) * 25;
      const Y = (d: number) => 50 + Math.floor((d + 1) / 7) * 25;
      const on = t > 800;
      for (let d = 1; d <= 31; d++) {
        const x = X(d);
        const y = Y(d);
        if (on && d >= a && d <= b && a !== b) g.box(x - (d === a ? 0 : 12.5), y - 9, d === a || d === b ? 12.5 : 25, 18, 0, C.selected);
        const end = on && (d === a || d === b);
        if (end) g.dot(x, y, 11, C.accent);
        g.text(String(d), x, y + 0.5, 11, end ? C.paper : C.ink, "center", end ? 700 : 600);
      }
      g.cursor(lerp(X(a), X(20), seg(t, 1300, 1300, easeInOut)) + 3, lerp(Y(a), Y(20), seg(t, 1300, 1300, easeInOut)) + 3, (t > 760 && t < 880) || (t > 2700 && t < 2820));
    },
  }),
  pick({
    id: "form-field",
    name: "Form field",
    aka: ["Label, hint and error", "Input group", "Inline validation"],
    say: ["input with the name above and the error below", "red message under the field when it's wrong", "text box with an icon or \"https://\" inside"],
    is: "One input with everything around it: label above, hint or error below, and sometimes an icon or fixed text inside the box. Getting this one right fixes most forms.",
    build: "label with for, aria-describedby for the hint and error, aria-invalid. Validate on blur, then on every keystroke once there's an error.",
    prompt: () => "Build form fields with a visible label above, an optional hint below, and the error replacing the hint in the same space so nothing moves. Check when the field loses focus, not while someone is still typing, then clear the error the moment it's fixed. Errors say how to fix it. Use the right type, inputmode and autocomplete for each field.",
    ...shadcn("field input input-group"),
    len: 5200,
    poster: 2500,
    near: [["floating-label", "The label starts inside the box and moves up."], ["error-shake", "The movement on a wrong entry."]],
    draw(g, t) {
      g.fill(C.tint);
      const bad = t > 1900 && t < 3500;
      const ok = t >= 3500 && t < 4900;
      const text = t < 1500 ? "ana@mail".slice(0, Math.floor(seg(t, 400, 1000) * 8.01)) : t < 2700 ? "ana@mail" : `ana@mail${".com".slice(0, Math.floor(seg(t, 2800, 650) * 4.01))}`;
      g.card(50, 34, 220, 132, 12);
      g.text("Email", 68, 58, 14, C.ink, "left", 700);
      g.frame(68, 72, 184, 34, 8, bad || ok ? C.accent : C.mute, bad ? 2.5 : 1.7);
      g.text(text, 80, 89.5, 15);
      if (ok) g.path([[230, 89], [235, 94], [243, 83]], C.accent, 2.5);
      g.text(bad ? "Add the ending, like .com" : ok ? "Looks good" : "We send the receipt here", 68, 124, 12.5, bad || ok ? C.accent : C.mute, "left", bad ? 700 : 600);
      g.lines(68, 144, [90], C.line);
    },
  }),
  pick({
    id: "otp-input",
    name: "One-time code input",
    aka: ["OTP input", "PIN input", "Verification code boxes", "2FA code"],
    say: ["six little boxes for the code from the email", "it jumps to the next box as I type", "paste the code and it fills everything"],
    is: "A row of boxes for a short code, moving to the next box as you type. Underneath it should be one single input, or pasting and autofill break.",
    build: "input-otp, which shadcn wraps: one real input with drawn boxes. autocomplete=\"one-time-code\" fills it from a text message.",
    prompt: () => "Add a 6-digit one-time code input: six boxes drawn over one real input, focused on arrival, with inputmode numeric and autocomplete one-time-code. Pasting the full code works, backspace goes back, and it submits by itself after the last digit. If the code is wrong, shake once, clear and focus the first box. Include a resend link with a countdown.",
    ...shadcn("input-otp"),
    len: 4400,
    poster: 1900,
    near: [["form-field", "A normal input."], ["error-shake", "What it does with a wrong code."]],
    draw(g, t) {
      g.fill(C.paper);
      g.text("Check your phone", 160, 48, 18, C.ink, "center", 700);
      const n = Math.min(6, Math.floor(Math.max(0, t - 500) / 330));
      const done = t > 2900;
      [..."482907"].forEach((d, i) => {
        const x = 42 + i * 39 + (i > 2 ? 6 : 0);
        const pop = i < n ? seg(t, 500 + (i + 1) * 330, 160, backOut) : 0;
        g.box(x, 78, 33, 42, 8, done ? C.accent : C.tint);
        if (i === n && !done) g.frame(x, 78, 33, 42, 8, C.accent, 2.5);
        g.group({ ox: x + 16, oy: 99, s: lerp(0.6, 1, pop), a: Math.min(1, pop) }, () => g.text(d, x + 16.5, 100, 23, done ? C.paper : C.ink, "center", 700));
      });
      g.text(done ? "You're in" : "Send it again in 0:24", 160, 148, 13, done ? C.accent : C.mute, "center");
    },
  }),
  pick({
    id: "prompt-box",
    name: "Prompt box",
    aka: ["Composer", "Chat input", "Autosizing textarea"],
    say: ["the box where you write to the AI, with buttons inside", "text area that grows as I type", "input with attach, model picker and send"],
    is: "The input of a chat or AI tool: a text area that grows with its content, with attachments and options inside the same frame and a send button that turns into stop while the answer comes.",
    build: "field-sizing: content grows the textarea. shadcn's Input Group puts buttons inside the frame, and Attachment shows files.",
    prompt: () => "Build a prompt box: a rounded frame holding a textarea that grows from 1 to 8 lines and then scrolls, with a bottom row for attach, model picker and send. Enter sends, Shift+Enter breaks the line. Files can be pasted or dropped and appear as chips above the text. While the answer streams, send becomes stop. Drafts survive a refresh.",
    ...shadcn("input-group attachment", "input-group", ["AI Prompt Box by johuniq, on 21st.dev", "https://21st.dev/@johuniq/components/ai-prompt-box"], ["AI Prompt Input Box by Mosaic Kit, on 21st.dev", "https://21st.dev/@kedhareswer/components/prompt-composer"]),
    len: 5000,
    poster: 2300,
    near: [["hero-prompt", "The same box as the opening of a landing page."], ["chat-thread", "The conversation above it."]],
    draw(g, t) {
      g.fill(C.tint);
      const text = ["Make the cards lift", "when I point at them,", "and settle softly"];
      const total = text.join("").length;
      const n = Math.floor(seg(t, 400, 1900) * total) * (t > 4500 ? 0 : 1);
      const l = n > text[0]!.length + text[1]!.length ? 3 : n > text[0]!.length ? 2 : 1;
      const h = 56 + (l - 1) * 19;
      const y = 172 - h;
      g.card(40, y, 240, h, 13);
      g.frame(40, y, 240, h, 13, C.accent, 2);
      let left = n;
      text.slice(0, l).forEach((s, i) => {
        g.text(s.slice(0, Math.max(0, left)), 54, y + 17 + i * 19, 14);
        left -= s.length;
      });
      if (!n) g.text("Ask for anything", 54, y + 17, 14, C.mute);
      g.path([[59, 150], [59, 162]], C.mute, 2);
      g.path([[53, 156], [65, 156]], C.mute, 2);
      g.box(76, 148, 48, 16, 8, C.tint);
      g.text("Fast", 100, 156.5, 10, C.ink, "center");
      g.dot(262, 154, 11, n ? C.accent : C.line);
      if (t > 3000 && t < 4500) g.box(258, 150, 8, 8, 1.5, C.paper);
      else g.path([[262, 159], [262, 149], [257.5, 153.5], [262, 149], [266.5, 153.5]], C.paper, 2);
    },
  }),
];
