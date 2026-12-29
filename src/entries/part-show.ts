import type { Entry } from "../types.ts";
import { C, type Pen } from "../pen.ts";
import { easeInOut, easeOut, lerp, linear, rnd, seg } from "../motion.ts";
import { app, button, check, chevron, gallery, inGroup, photo, shadcn } from "../wire.ts";

const way = inGroup("part", "Find your way");
const info = inGroup("part", "Show information");
const chat = inGroup("part", "AI chat");

export const wayfinding: Entry[] = [
  way({
    id: "sidebar",
    name: "App sidebar",
    aka: ["Side navigation", "Navigation rail (when collapsed)", "Left nav"],
    say: ["the menu on the left side of the app", "side menu that shrinks to only icons", "left column with the sections of the app"],
    is: "The main navigation of an app, down the left side. Collapsed to icons only, it is called a rail. It stays put while the content changes.",
    build: "shadcn's Sidebar includes the collapsed rail, the phone version and the keyboard shortcut. Remember its state in a cookie to avoid a jump on load.",
    prompt: () => "Build the app shell with a left sidebar: workspace name at the top, 4 to 7 main links with icon and label, account at the bottom. The current page is clearly marked. A button and Cmd+B collapse it to a 56px icon rail over 200ms, with tooltips on the icons, and the choice is remembered. On phones it becomes a sheet.",
    ...shadcn("sidebar", "sidebar", ["Sidebar by wensity, on 21st.dev", "https://21st.dev/@wensity/components/sidebar"], ["Animated Sidebar by starc007, on 21st.dev", "https://21st.dev/@starc007/components/animated-sidebar"]),
    len: 4400,
    poster: 700,
    near: [["navbar", "Across the top, for websites."], ["tab-bar", "At the bottom, for phones."], ["side-sheet", "Slides over the page with details."]],
    draw(g, t) {
      g.fill(C.tint);
      const v = seg(t, 1300, 240, easeInOut) - seg(t, 3300, 240, easeInOut);
      const w = lerp(104, 36, v);
      const on = t < 2300 ? 0 : 2;
      g.box(0, 0, w, 200, 0, C.accent);
      ["Home", "Orders", "People", "Reports"].forEach((s, i) => {
        const y = 46 + i * 30;
        if (i === on) g.box(6, y - 11, w - 12, 24, 6, C.paper);
        g.box(12, y - 5, 12, 12, 3.5, i === on ? C.accent : C.tint);
        g.group({ a: 1 - v * 1.8 }, () => g.text(s, 34, y + 1.5, 12, i === on ? C.accent : C.paper, "left", 700));
      });
      g.dot(18, 18, 7, C.paper);
      g.dot(18, 182, 7, C.tint);
      g.box(w + 14, 16, 80, 10, 4, C.ink);
      const u = (320 - w - 14 * 2 - 16) / 3;
      [0, 1, 2].forEach((i) => g.box(w + 14 + i * (u + 8), 40, u, 44, 7, C.paper));
      g.box(w + 14, 94, 320 - w - 28, 92, 7, C.paper);
      g.path([0, 1, 2, 3, 4, 5].map((i) => [w + 26 + i * (320 - w - 54) / 5, 168 - [6, 20, 14, 40, 34, 56][i]!]), C.mute, 2.5);
    },
  }),
  way({
    id: "tabs",
    name: "Tabs",
    aka: ["Tab list", "Tab panels", "Underlined tabs"],
    say: ["titles in a row and each shows different content below", "overview, activity, settings on the same page", "switch sections without leaving the page"],
    is: "A row of labels where each shows its own panel in the same place. For sections people look at one at a time. If they need to compare, don't hide one behind a tab.",
    build: "role=\"tablist\", one tab stop, arrow keys between tabs. Keep the active tab in the URL.",
    prompt: () => "Split this page into tabs: short labels in one row, the active one marked by color and an underline that glides to it over 200ms. The panel swaps instantly or with a quick fade, never a long slide. The active tab is in the URL, so links and the back button work. If they don't fit on a phone, scroll the row sideways and let the cut-off label show there's more.",
    ...shadcn("tabs"),
    len: 4600,
    poster: 1900,
    near: [["segmented-control", "Changes a mode or view of the same content."], ["gliding-indicator", "The moving underline."], ["accordion", "Sections stacked, several can be open."]],
    draw(g, t) {
      g.fill(C.paper);
      const at = seg(t, 900, 240, easeOut) + seg(t, 2400, 240, easeOut) - 2 * seg(t, 4000, 300, easeOut);
      const on = Math.round(at);
      const X = [28, 112, 190];
      const L = [58, 54, 58];
      ["Overview", "Activity", "Settings"].forEach((s, i) => g.text(s, X[i]!, 34, 14, i === on ? C.accent : C.mute, "left", 700));
      g.box(20, 49, 280, 1.5, 0, C.line);
      const i = Math.min(1, Math.floor(at));
      g.box(lerp(X[i]!, X[i + 1]!, at - i), 47.5, lerp(L[i]!, L[i + 1]!, at - i), 3.5, 1.7, C.accent);
      const a = Math.min(1, Math.abs(at - on) < 0.05 ? 1 : 0.3);
      g.group({ a }, () => {
        if (on === 0) { photo(g, "pines", 24, 66, 120, 112); g.lines(158, 72, [130, 110, 124, 80], C.line, 16, 7); }
        if (on === 1) [0, 1, 2].forEach((r) => { g.dot(36, 82 + r * 38, 10, C.line); g.lines(56, 76 + r * 38, [150, 90], C.line, 11); });
        if (on === 2) [0, 1, 2].forEach((r) => { g.box(24, 78 + r * 36, 90, 7, 3, C.mute); g.box(262, 72 + r * 36, 34, 18, 9, r ? C.line : C.mute); g.dot(r ? 271 : 287, 81 + r * 36, 7, C.paper); });
      });
    },
  }),
  way({
    id: "breadcrumb",
    name: "Breadcrumb",
    aka: ["Path navigation", "Trail of links"],
    say: ["Home, then Products, then Shoes at the top", "small path that shows where I am", "links to go back up a level"],
    is: "The path from the top of the site to the current page, each step a link. Useful when things sit three or more levels deep.",
    build: "A nav with an ordered list, aria-current=\"page\" on the last item. Collapse the middle into a menu when it's long.",
    prompt: () => "Add a breadcrumb above the page title: every parent level as a link, the current page last as plain text, small quiet separators. When there are more than 4 levels, collapse the middle ones into a \"...\" that opens a menu. On phones show only a link back to the parent.",
    ...shadcn("breadcrumb"),
    len: 4600,
    poster: 2600,
    near: [["tabs", "Siblings side by side, not levels."], ["sidebar", "The whole structure, always visible."]],
    draw(g, t) {
      g.fill(C.paper);
      const depth = t < 900 ? 1 : t < 1900 ? 2 : t < 3700 ? 3 : 1;
      const names = ["Shop", "Prints", "High pass"];
      const X = [24, 76, 134];
      names.slice(0, depth).forEach((s, i) => {
        const v = i === 0 ? 1 : seg(t, [0, 900, 1900][i]!, 200, easeOut);
        const last = i === depth - 1;
        g.group({ a: v, x: lerp(-8, 0, v) }, () => {
          if (i) g.path([[X[i]! - 13, 27], [X[i]! - 9, 31], [X[i]! - 13, 35]], C.mute, 1.8);
          g.text(s, X[i]!, 31.5, 14, last ? C.ink : C.accent, "left", 700);
          if (!last) g.box(X[i]!, 40, [32, 38, 80][i]!, 1.5, 0, C.accent);
        });
      });
      g.text(names[depth - 1]!, 24, 68, 24, C.ink, "left", 700);
      if (depth === 1) [0, 1, 2].forEach((i) => photo(g, gallery[i]!, 24 + i * 94, 92, 84, 84));
      else if (depth === 2) [0, 1, 2, 3].forEach((i) => photo(g, gallery[i]!, 24 + i * 70, 92, 62, 62));
      else { photo(g, "summit", 24, 92, 150, 92); g.lines(190, 98, [104, 90, 98, 60], C.line, 15, 7); }
    },
  }),
  way({
    id: "pagination",
    name: "Pagination, load more or infinite scroll",
    aka: ["Page numbers", "Endless feed", "Show more button"],
    say: ["numbers at the bottom to change pages", "keeps loading more when I reach the end", "button that shows more results"],
    is: "Three ways through a long list. Page numbers, when people come back to a place. A load-more button, when they browse. Infinite scroll, only for feeds with no end and no footer.",
    build: "Cursor-based queries behind all three. Keep the position in the URL. Long lists also need virtualization, which draws only the visible rows.",
    prompt: () => "Paginate this list with page numbers: previous, next, first, last and two neighbors of the current page. The page is in the URL and scroll returns to the top of the list. Keep the old rows visible and dimmed while the next page loads, so the height never collapses. Don't use infinite scroll, since people need to find a row again and reach the footer.",
    ...shadcn("pagination"),
    len: 4400,
    poster: 1900,
    near: [["data-table", "Where page numbers usually live."], ["skeleton-shimmer", "What to show while more rows load."]],
    draw(g, t) {
      app(g);
      const page = t < 1100 ? 1 : t < 2300 ? 2 : t < 3500 ? 3 : 1;
      const since = Math.min(...[0, 1100, 2300, 3500].map((s) => (t >= s ? t - s : 1e9)));
      g.group({ a: lerp(0.35, 1, seg(since, 0, 260)) }, () => [0, 1, 2].forEach((i) => {
        g.box(24, 38 + i * 36, 272, 30, 7, C.paper);
        g.dot(42, 53 + i * 36, 8, C.line);
        g.box(60, 49 + i * 36, 60 + rnd(page * 7 + i) * 120, 7, 3, C.mute);
      }));
      const w = 28;
      ["1", "2", "3", "...", "9"].forEach((s, i) => {
        const on = i + 1 === page;
        g.box(90 + i * w, 158, 24, 24, 7, on ? C.accent : C.paper);
        g.text(s, 102 + i * w, 170.5, 12, on ? C.paper : C.ink, "center", 700);
      });
      g.path([[76, 165], [71, 170], [76, 175]], C.accent, 2);
      g.path([[243, 165], [248, 170], [243, 175]], C.accent, 2);
    },
  }),
  way({
    id: "tab-bar",
    name: "Bottom tab bar",
    aka: ["Bottom navigation", "Mobile tab bar", "Dock"],
    say: ["the icons at the bottom of a phone app", "home, search and profile at the bottom", "menu I can reach with my thumb"],
    is: "Three to five main sections as icons along the bottom of a phone screen, where the thumb reaches. The current one is filled in.",
    build: "position: fixed with padding-bottom: env(safe-area-inset-bottom). Each tab keeps its own scroll position.",
    prompt: () => "Add a bottom tab bar for phones: 4 destinations, each an icon with a label, the active one filled in the accent color. Tabs are at least 48px tall and sit above the home indicator using the safe area inset. Each tab remembers its scroll position, and tapping the active one scrolls to the top. On wide screens switch to a sidebar.",
    len: 4400,
    poster: 1500,
    near: [["sidebar", "The desktop version."], ["bottom-sheet", "A temporary panel from the same edge."]],
    draw(g, t) {
      g.fill(C.tint);
      g.card(100, -20, 120, 212, 16);
      const on = t < 1000 ? 0 : t < 2200 ? 1 : t < 3400 ? 3 : 0;
      const since = t - (t < 1000 ? -999 : t < 2200 ? 1000 : t < 3400 ? 2200 : 3400);
      g.group({ a: seg(since, 0, 200) }, () => {
        if (on === 0) [0, 1].forEach((i) => photo(g, gallery[i]!, 110, 8 + i * 68, 100, 60));
        if (on === 1) { g.box(110, 10, 100, 18, 9, C.tint); [0, 1, 2, 3].forEach((i) => g.box(110 + (i % 2) * 53, 38 + Math.floor(i / 2) * 50, 47, 44, 6, C.line)); }
        if (on === 3) { g.dot(160, 36, 20, C.line); g.lines(135, 66, [50], C.mute); g.lines(110, 88, [100, 84, 94, 60], C.line, 12); }
      });
      g.box(100, 148, 120, 44, 0, C.paper);
      g.box(100, 148, 120, 1, 0, C.line);
      [0, 1, 2, 3].forEach((i) => {
        const x = 118 + i * 28;
        const c = i === on ? C.accent : C.line;
        const s = i === on ? 1 + 0.18 * Math.sin(Math.PI * seg(since, 0, 260)) : 1;
        g.group({ ox: x, oy: 164, s }, () => {
          if (i === 0) g.poly([[x - 9, 164], [x, 155], [x + 9, 164], [x + 6, 164], [x + 6, 172], [x - 6, 172], [x - 6, 164]], c);
          if (i === 1) { g.frame(x - 7, 156, 11, 11, 6, c, 3); g.path([[x + 3, 167], [x + 7, 171]], c, 3); }
          if (i === 2) g.poly([[x, 172], [x - 8, 163], [x - 5, 156], [x, 160], [x + 5, 156], [x + 8, 163]], c);
          if (i === 3) { g.dot(x, 159, 4.5, c); g.clip(x - 9, 165, 18, 7, 2, () => g.dot(x, 173, 8, c)); }
        });
        g.box(x - 8, 177, 16, 3.5, 1.7, c);
      });
    },
  }),
];

const table: [string, string, number][] = [["Ana", "Paid", 420], ["Bruno", "Late", 90], ["Carla", "Paid", 260], ["Davi", "Draft", 610]];

export const display: Entry[] = [
  info({
    id: "card",
    name: "Card",
    aka: ["Tile", "Panel", "Item card"],
    say: ["box with an image, title and button", "white rounded box around content", "product box in a store"],
    is: "One thing in one box: usually a picture, a title, a little detail and one action. Useful when each item is a separate object. If everything is in a card, nothing stands out.",
    build: "One link stretched over the whole card with a pseudo-element, so it is a single tab stop. Never put a card inside a card.",
    prompt: () => "Show each item as a card: image with a fixed aspect ratio, title of at most two lines, one line of detail. The whole card is one link, with a small lift on hover over 150ms. Either a border or a shadow, not both. Titles and prices line up across a row. Don't nest cards, and don't wrap plain page sections in them.",
    ...shadcn("card"),
    len: 3800,
    poster: 1500,
    near: [["bento-grid", "Cards of different sizes in one composition."], ["tilt-card", "A card that leans toward the pointer."]],
    draw(g, t) {
      g.fill(C.tint);
      const v = seg(t, 900, 160, easeOut) - seg(t, 2900, 160, easeOut);
      [0, 2].forEach((i) => g.group({ x: i * 98, a: 0.6 }, () => {
        g.box(18, 36, 88, 128, 9, C.paper);
        photo(g, i === 0 ? "camp" : "pines", 18, 36, 88, 62, 9);
        g.lines(28, 112, [56, 36], C.line, 12, 6);
      }));
      g.group({ y: -4 * v }, () => {
        g.group({ a: v }, () => g.card(116, 36, 88, 128, 9));
        g.box(116, 36, 88, 128, 9, C.paper);
        photo(g, "mug", 116, 36, 88, 62, 9);
        g.text("Clay mug", 126, 114, 13, C.ink, "left", 700);
        g.text("$24", 126, 130, 12, C.accent, "left", 700);
        g.lines(126, 146, [52], C.line);
      });
      g.cursor(lerp(236, 172, seg(t, 300, 600, easeInOut)) + 60 * seg(t, 2700, 500, easeInOut), lerp(188, 130, seg(t, 300, 600, easeInOut)) + 50 * seg(t, 2700, 500, easeInOut));
    },
  }),
  info({
    id: "data-table",
    name: "Data table",
    aka: ["Data grid", "Sortable table", "Records table"],
    say: ["table where I click a column to sort", "list of customers with filters and checkboxes", "spreadsheet-like list in the admin"],
    is: "A table for working with records: sort by a column, filter, select rows and act on them. A plain table only displays.",
    build: "shadcn's guide uses TanStack Table for the logic. Sort and filter on the server once there are thousands of rows.",
    prompt: () => "Build a data table: sortable headers with a visible arrow and aria-sort, a search field, filters shown as removable chips, row checkboxes with a bar of bulk actions, and page numbers. Numbers are right aligned with tabular figures. The header stays visible while scrolling. Sort, filters and page live in the URL. Include loading, empty and error states.",
    ...shadcn("table", "data-table", ["Data Table by Ephraim Duncan, on 21st.dev", "https://21st.dev/@ephraimduncan/components/table-05"], ["Records Table by theshanelevine, on 21st.dev", "https://21st.dev/@theshanelevine/components/records-table"]),
    len: 4800,
    poster: 2500,
    near: [["comparison-table", "Features against products, just to read."], ["layout-reorder", "The motion of the rows changing places."]],
    draw(g, t) {
      app(g);
      g.card(18, 38, 284, 148, 9);
      const v = seg(t, 1200, 380, easeInOut) - seg(t, 4100, 380, easeInOut);
      g.box(18, 38, 284, 28, 9, C.tint);
      ["Name", "Status"].forEach((s, i) => g.text(s, 56 + i * 84, 52.5, 12, C.mute, "left", 700));
      g.text("Total", 276, 52.5, 12, C.accent, "right", 700);
      g.group({ ox: 285, oy: 52, r: v * Math.PI }, () => chevron(g, 285, 52, C.accent, 3.5));
      const order = table.map((r, i) => [r[2], i]).sort((a, b) => b[0]! - a[0]!).map(([, i]) => i!);
      table.forEach(([name, status, total], i) => {
        const y = 81 + lerp(i, order.indexOf(i), v) * 28;
        const on = i === 3 && t > 2500 && t < 4100;
        if (on) g.box(22, y - 13, 276, 26, 6, C.selected);
        g.box(30, y - 7, 14, 14, 4, on ? C.accent : C.line);
        if (on) check(g, 37, y, C.paper, 3.4);
        g.text(name, 56, y + 0.5, 13);
        g.box(138, y - 8, 44, 16, 8, C.tint);
        g.text(status, 160, y + 0.5, 11, C.ink, "center");
        g.text(`$${total}`, 276, y + 0.5, 13, C.ink, "right", 700);
      });
      const m = seg(t, 1800, 500, easeInOut);
      g.cursor(lerp(272, 38, m), lerp(54, 82, m), (t > 1100 && t < 1230) || (t > 2430 && t < 2560));
    },
  }),
  info({
    id: "stat-card",
    name: "Stat card",
    aka: ["KPI card", "Metric tile", "Scorecard", "Sparkline (the tiny chart)"],
    say: ["box with a big number and a green arrow", "the numbers at the top of a dashboard", "small chart next to the total"],
    is: "One number that matters, with its label, how it changed and against what. The tiny chart with no axes is a sparkline.",
    build: "shadcn's Chart wraps Recharts. A sparkline can be a single SVG path.",
    prompt: () => "Add a row of 3 or 4 stat cards at the top of the dashboard: label, large number with tabular figures, the change with its comparison period in words (\"12% more than last week\"), and a sparkline. Don't rely on red and green alone, use an arrow too, and remember that up isn't always good. Each card links to its detail. No icons in colored circles.",
    ...shadcn("card chart", "chart"),
    poster: 2600,
    near: [["stats-band", "Bragging numbers on a landing page."], ["rolling-number", "How the figure changes when it updates."]],
    draw(g, t) {
      app(g);
      const draw = seg(t, 400, 1300, easeInOut) * (1 - seg(t, 4350, 250));
      [0, 1].forEach((i) => {
        const x = 16 + i * 148;
        const hot = i === 0;
        g.card(x, 46, 140, 116, 11);
        g.text(hot ? "Orders" : "Refunds", x + 14, 66, 12, C.mute);
        g.text(hot ? String(Math.round(1284 * draw)) : String(Math.round(17 * draw)), x + 14, 91, 27, hot ? C.accent : C.ink, "left", 700);
        const up = hot;
        g.path(up ? [[x + 17, 118], [x + 21, 112], [x + 25, 118]] : [[x + 17, 112], [x + 21, 118], [x + 25, 112]], hot ? C.accent : C.mute, 2);
        g.text(hot ? "12% on last week" : "3 fewer", x + 31, 115.5, 11, C.ink);
        const pts = Array.from({ length: 9 }, (_, p) => [x + 14 + p * 14, 150 - (hot ? p * 1.7 : 12 - p) - rnd(p + i * 20) * 7]);
        g.clip(x, 120, 14 + 114 * draw, 42, 0, () => g.path(pts, hot ? C.accent : C.mute, 2.4));
      });
    },
  }),
  info({
    id: "badge",
    name: "Badge, chip or tag",
    aka: ["Pill", "Status label", "Filter chip", "Notification dot"],
    say: ["small rounded label that says New", "colored word that shows the status", "little pills with an x to remove filters"],
    is: "Small labels that look alike and behave differently. A badge shows status and does nothing. A chip can be clicked or removed. A tag marks what something is about.",
    build: "Badge is a span. A chip is a button, with a full-size target even if it looks small.",
    prompt: () => "Use badges only for status: one or two words, a tint of the status color with dark text, readable without the color. Selected filters are chips: buttons with a remove icon and a target of at least 24px. Don't put a badge on every card or above every heading.",
    ...shadcn("badge"),
    len: 4000,
    poster: 1100,
    near: [["eyebrow", "Plain small text above a heading."], ["segmented-control", "Joined options, one active."]],
    draw(g, t) {
      g.fill(C.paper);
      const label = (s: string, y: number) => g.text(s, 24, y, 13, C.mute);
      label("Badge", 50);
      g.box(92, 38, 54, 24, 12, C.selected);
      g.dot(106, 50, 3.5, C.accent);
      g.text("Live", 115, 50.5, 13, C.accent, "left", 700);
      g.box(154, 38, 50, 24, 12, C.tint);
      g.text("Draft", 179, 50.5, 13, C.ink, "center", 700);
      label("Chip", 100);
      const gone = seg(t, 1600, 200, easeInOut) - seg(t, 3500, 200, easeInOut);
      g.group({ ox: 122, oy: 100, s: 1 - gone, a: 1 - gone }, () => {
        g.box(92, 87, 66, 26, 13, C.accent);
        g.text("Red", 104, 100.5, 13, C.paper, "left", 700);
        g.path([[139, 96], [147, 104]], C.paper, 2);
        g.path([[147, 96], [139, 104]], C.paper, 2);
      });
      g.group({ x: -74 * gone }, () => {
        g.box(166, 87, 76, 26, 13, C.accent);
        g.text("Large", 178, 100.5, 13, C.paper, "left", 700);
        g.path([[223, 96], [231, 104]], C.paper, 2);
        g.path([[231, 96], [223, 104]], C.paper, 2);
      });
      label("Tag", 150);
      ["ceramics", "handmade"].forEach((s, i) => g.text(`#${s}`, 92 + i * 82, 150.5, 14, C.accent, "left", 700));
      if (t < 2300) g.cursor(144, lerp(180, 101, seg(t, 700, 600, easeInOut)), t > 1550 && t < 1680);
    },
  }),
  info({
    id: "carousel",
    name: "Carousel",
    aka: ["Slider", "Slideshow", "Image gallery", "Content rail"],
    say: ["arrows to pass the pictures sideways", "row of items that swipes", "dots under the images"],
    is: "A row of items you move through sideways, with arrows, dots or a swipe. Good for photos of one thing. Bad for important content, since most people never see the second slide.",
    build: "CSS scroll-snap goes a long way. Embla, which shadcn wraps, adds arrows, looping and autoplay.",
    prompt: () => "Build a carousel for the product photos: native horizontal scrolling with scroll snap, previous and next buttons, a position indicator, and part of the next slide visible so people know there's more. No autoplay. Buttons and arrow keys work, and swiping keeps its momentum. If the content matters, use a grid instead.",
    ...shadcn("carousel"),
    len: 5000,
    poster: 1500,
    near: [["momentum-snap", "How the swipe feels."], ["marquee", "Moves by itself without stopping."]],
    draw(g, t) {
      g.fill(C.tint);
      const at = seg(t, 1000, 450, easeOut) + seg(t, 2300, 450, easeOut) - 2 * seg(t, 4100, 600, easeInOut);
      [0, 1, 2, 3].forEach((i) => {
        const x = 62 + (i - at) * 200;
        photo(g, gallery[i]!, x, 28, 190, 122, 11);
      });
      [[24, -1], [296, 1]].forEach(([x, d]) => {
        g.card(x! - 14, 75, 28, 28, 14);
        g.path([[x! - d! * 2.5, 84], [x! + d! * 2.5, 89], [x! - d! * 2.5, 94]], C.ink, 2.2);
      });
      [0, 1, 2].forEach((i) => {
        const on = Math.max(0, 1 - Math.abs(at - i));
        g.box(141 + i * 14 - on * 4, 166, 8 + on * 8, 8, 4, on > 0.5 ? C.accent : C.line);
      });
      g.cursor(300, 92, (t > 950 && t < 1080) || (t > 2250 && t < 2380));
    },
  }),
  info({
    id: "empty-state",
    name: "Empty state",
    aka: ["Zero state", "First-run screen", "No results"],
    say: ["what shows when there's nothing in the list yet", "screen with a drawing that says no messages", "blank page that tells me what to do first"],
    is: "What a screen shows when there's nothing to show. The first time, it explains what will appear and offers the first step. After a search, it offers a way out.",
    build: "shadcn's Empty. Three separate cases: nothing yet, nothing found, and couldn't load.",
    prompt: () => "Design the empty states. First use: one line on what will appear here and one button that creates the first item. No search results: repeat the search and offer to clear the filters. Loading failed: say so and offer to retry. Keep the page's header and layout in place, and never show just \"No data\".",
    ...shadcn("empty", "empty", ["Empty State by serafimcloud, on 21st.dev", "https://21st.dev/@serafimcloud/components/empty-state"], ["Empty State by wensity, on 21st.dev", "https://21st.dev/@wensity/components/empty-state"]),
    len: 4800,
    poster: 1200,
    near: [["skeleton-shimmer", "Content is on its way."], ["callout", "A message inside a page that has content."]],
    draw(g, t) {
      app(g);
      const v = seg(t, 2100, 260, easeOut) - seg(t, 4300, 260, easeOut);
      g.group({ a: 1 - v, y: -6 * v }, () => {
        [[-22, -0.2], [22, 0.2], [0, 0]].forEach(([x, r], i) => g.group({ ox: 160, oy: 90, x: x!, r: r! }, () => {
          g.card(143, 50, 34, 40, 6, i === 2 ? C.accent : C.paper);
          g.lines(149, 60, [22, 16, 20], i === 2 ? C.onAccent : C.line, 8, 3.5);
        }));
        g.text("No notes yet", 160, 114, 17, C.ink, "center", 700);
        g.text("They'll show up here, newest first", 160, 131, 11.5, C.mute, "center");
        button(g, 114, 146, 92, "Write the first", C.accent, C.paper, 23);
      });
      [0, 1, 2].forEach((i) => {
        const w = v * (i ? 0 : 1);
        g.group({ a: w, y: lerp(10, 0, w) }, () => {
          g.box(20, 40 + i * 44, 280, 38, 8, C.paper);
          g.lines(34, 52 + i * 44, [120, 190], C.mute, 11);
        });
      });
      if (t < 2500) g.cursor(lerp(230, 172, seg(t, 1200, 600, easeInOut)), lerp(188, 160, seg(t, 1200, 600, easeInOut)), t > 2020 && t < 2140);
    },
  }),
  info({
    id: "callout",
    name: "Callout",
    aka: ["Alert", "Inline notice", "Admonition", "Banner"],
    say: ["colored box in the page with a warning", "note that stands out between paragraphs", "message that stays on the page about a problem"],
    is: "A message that sits inside the page, next to what it's about, and stays there. For things that remain true for a while: a warning, a tip, a failed payment.",
    build: "shadcn calls it Alert. Use role=\"alert\" only if it appears because of something that just happened.",
    prompt: () => "Show this as a callout inside the page, right above what it affects: a tinted background, an icon, a short title, one sentence and, if there's something to do, one action. Neutral, warning and error versions that differ in icon as well as color. No thick colored line on the left side. It stays until the problem is solved.",
    ...shadcn("alert"),
    len: 4400,
    poster: 1600,
    near: [["toast-stack", "Appears over the page and leaves by itself."], ["alert-dialog", "Stops everything until answered."]],
    draw(g, t) {
      g.fill(C.paper);
      g.box(24, 18, 120, 11, 4, C.ink);
      const v = seg(t, 600, 260, easeOut) - seg(t, 3900, 260, easeOut);
      g.group({ a: v, ox: 160, oy: 42, sy: lerp(0.9, 1, v) }, () => {
        g.box(24, 42, 272, 64, 10, C.accent);
        g.dot(46, 64, 10, C.paper);
        g.box(44.7, 57.5, 2.6, 8, 1, C.accent);
        g.dot(46, 69.5, 1.7, C.accent);
        g.text("Your card expired", 66, 64.5, 14, C.paper, "left", 700);
        g.text("Update it by Friday to keep access", 66, 85, 12, C.tint);
      });
      g.group({ y: 78 * v }, () => {
        g.lines(24, 46, [260, 272, 240, 268, 150], C.line, 17, 7);
      });
    },
  }),
  info({
    id: "progress-spinner",
    name: "Progress bar or spinner",
    aka: ["Loading indicator", "Determinate and indeterminate", "Loader"],
    say: ["circle that spins while it loads", "bar that fills up to 100%", "how do I show it's still working"],
    is: "Two ways to say wait. A bar when you know how much is left, called determinate. A spinner when you don't, called indeterminate. For a page of content, a skeleton is better than either.",
    build: "The progress element. Show nothing for the first 300ms or so, since a flash of spinner feels slower than none.",
    prompt: () => "Choose the loading indicator by what we know. If progress can be measured, a determinate bar with a label that names the current step. If not, a small spinner inside the button or area that is waiting, never over the whole page. Wait 300ms before showing anything, then keep it for at least 400ms so it doesn't flash. For lists and pages use a skeleton.",
    ...shadcn("progress spinner"),
    len: 4000,
    poster: 1900,
    near: [["skeleton-shimmer", "Holds the shape of the content."], ["morph-button", "The spinner inside a button, then a check."]],
    draw(g, t) {
      g.fill(C.tint);
      g.box(12, 24, 200, 152, 12, C.paper);
      g.box(220, 24, 88, 152, 12, C.paper);
      const v = seg(t, 300, 2900, easeInOut);
      g.text(v < 1 ? "Uploading photos" : "All uploaded", 28, 62, 14, C.ink, "left", 700);
      g.box(28, 82, 168, 12, 6, C.tint);
      g.box(28, 82, Math.max(12, 168 * v), 12, 6, C.accent);
      g.text(`${Math.round(v * 24)} of 24`, 28, 112, 12, C.mute);
      g.text("knows how much is left", 112, 160, 11, C.mute, "center");
      const a = (t / 800) * Math.PI * 2;
      g.path(Array.from({ length: 33 }, (_, i) => [264 + Math.cos((i / 32) * Math.PI * 2) * 17, 88 + Math.sin((i / 32) * Math.PI * 2) * 17]), C.tint, 5);
      g.path(Array.from({ length: 13 }, (_, i) => [264 + Math.cos(a + i * 0.13) * 17, 88 + Math.sin(a + i * 0.13) * 17]), C.accent, 5);
      g.text("doesn't", 264, 160, 11, C.mute, "center");
    },
  }),
  info({
    id: "resizable-panels",
    name: "Resizable panels",
    aka: ["Split view", "Split pane", "Drag handle", "Master-detail"],
    say: ["drag the line between two areas to make one bigger", "layout like VS Code", "list on the left and content on the right that I can resize"],
    is: "Two or more areas side by side with a divider you drag to share out the space. A list beside its open item is called master-detail.",
    build: "react-resizable-panels, which shadcn wraps. The visible line is thin, the area you can grab is wider.",
    prompt: () => "Split the screen into resizable panels: list on the left, detail on the right, with a 1px divider that has a 12px grab area and a col-resize cursor. The list goes from 220px to half the width, double click resets it, and dragging past the minimum collapses it. Arrow keys resize when the divider has focus. Remember the size.",
    ...shadcn("resizable"),
    len: 4600,
    poster: 1500,
    near: [["side-sheet", "Covers the page for a while instead of sharing it."], ["sidebar", "Navigation, usually with two fixed widths."]],
    draw(g, t) {
      g.fill(C.tint);
      const x = 120 + 80 * (seg(t, 700, 900, easeInOut) - seg(t, 2000, 1000, easeInOut) * 1.45 + seg(t, 3500, 700, easeInOut) * 0.45);
      const held = t > 550 && t < 4250;
      g.box(12, 14, x - 16, 172, 9, C.paper);
      g.box(x + 4, 14, 304 - x, 172, 9, C.paper);
      g.clip(12, 14, x - 16, 172, 9, () => [0, 1, 2, 3].forEach((i) => {
        if (i === 1) g.box(18, 60, x - 28, 36, 6, C.tint);
        g.lines(26, 30 + i * 40, [Math.min(110, x - 46), Math.min(70, x - 60)], C.mute, 11);
      }));
      g.clip(x + 4, 14, 304 - x, 172, 9, () => {
        photo(g, "surf", x + 16, 26, 280 - x, 70);
        g.lines(x + 16, 110, [270 - x, 240 - x, 256 - x, 180 - x], C.line, 14, 6);
      });
      g.box(x - (held ? 2 : 1), 14, held ? 4 : 2, 172, 2, C.accent);
      g.box(x - 5, 88, 10, 26, 5, C.accent);
      [0, 1, 2].forEach((i) => g.dot(x, 95 + i * 6, 1.3, C.paper));
      g.cursor(x + 2, 106, held);
    },
  }),
];

const bubble = (g: Pen, x: number, y: number, w: number, h: number, mine: boolean, lines: number[]) => {
  g.box(x, y, w, h, 11, mine ? C.accent : C.paper);
  g.lines(x + 12, y + 11, lines, mine ? C.onAccent : C.mute, 11);
};

export const chats: Entry[] = [
  chat({
    id: "chat-thread",
    name: "Chat thread",
    aka: ["Message list", "Conversation view", "Chat bubbles", "Stick to bottom"],
    say: ["conversation with bubbles left and right", "it should follow the new messages down", "stop jumping to the bottom while I read above"],
    is: "The scrolling list of messages. The hard part is the scroll: it follows new text while you're at the bottom, and leaves you alone once you scroll up, offering a button to jump back.",
    build: "shadcn's Message, Bubble and Message Scroller, or use-stick-to-bottom.",
    prompt: () => "Build the chat thread: my messages in a bubble on the right, the assistant's as plain text on the left at a readable width. While I'm at the bottom, follow the answer as it streams. If I scroll up, stop following immediately and show a \"jump to latest\" button. A new question moves to the top of the view so its answer has room. Loading older messages must not move what I'm reading.",
    ...shadcn("message bubble message-scroller", "message-scroller"),
    len: 5600,
    poster: 3300,
    near: [["streaming-text", "How each answer appears."], ["prompt-box", "Where you type."]],
    draw(g, t) {
      g.fill(C.tint);
      const up = seg(t, 2200, 500, easeInOut) - seg(t, 4100, 400, easeInOut);
      const grow = seg(t, 500, 1500, linear) * 56 + seg(t, 2700, 1200, linear) * 40;
      g.group({ y: -grow * 1 + up * (54 + seg(t, 2700, 1200, linear) * 40) }, () => {
        bubble(g, 180, 14, 116, 32, true, [92]);
        bubble(g, 24, 56, 170, 42, false, [140, 110]);
        bubble(g, 160, 108, 136, 42, true, [112, 70]);
        const n = 1 + Math.floor(grow / 11);
        bubble(g, 24, 160, 190, 20 + n * 11, false, Array.from({ length: n }, (_, i) => (i === n - 1 ? 40 + ((grow % 11) / 11) * 110 : 140 + rnd(i + 2) * 26)));
      });
      const v = seg(t, 2500, 200, easeOut) - seg(t, 4100, 200, easeOut);
      g.group({ a: v, y: lerp(8, 0, v) }, () => {
        g.card(110, 164, 100, 26, 13, C.accent);
        g.text("Jump to latest", 160, 177.5, 12, C.paper, "center", 700);
      });
      if (t > 3500 && t < 4500) g.cursor(lerp(260, 176, seg(t, 3500, 450, easeInOut)), lerp(150, 180, seg(t, 3500, 450, easeInOut)), t > 4030 && t < 4160);
    },
  }),
  chat({
    id: "agent-trace",
    name: "Agent trace",
    aka: ["Reasoning steps", "Tool calls", "Chain of thought", "Thinking block"],
    say: ["shows what the AI is doing step by step", "\"Thought for 8 seconds\" that I can open", "list of searches and files it read, with checks"],
    is: "The record of what an AI did before answering: its thinking, searches and tool calls. Open while it works, then folded to one line once the answer starts.",
    build: "shadcn's Trace, or a collapsible with one row per event from the stream.",
    prompt: () => "Show the agent's work as a trace above the answer: one row per step with an icon, what it did in plain words and its result. The current step has a shimmering label and finished ones get a check. When the answer begins, fold it into one line such as \"Read 3 files, 12s\", which opens again on click. Failed steps stay visible with the reason.",
    ...shadcn("trace"),
    len: 5600,
    poster: 2300,
    near: [["streaming-text", "The answer that comes after."], ["progress-spinner", "Says wait, but not what's happening."], ["accordion", "The folding part."]],
    draw(g, t) {
      g.fill(C.paper);
      const fold = seg(t, 3300, 300, easeInOut);
      const steps = [["Looking through the project", "Looked through the project"], ["Reading 3 files", "Read 3 files"], ["Running the tests", "Ran the tests"]] as const;
      const h = lerp(108, 0, fold);
      const now = t < 1200 ? 0 : t < 2100 ? 1 : t < 3000 ? 2 : 3;
      g.text(now < 3 ? "Working" : "Read 3 files, 12s", 30, 30, 15, now < 3 ? C.accent : C.mute, "left", 700);
      g.group({ ox: 180, oy: 30, r: (1 - fold) * Math.PI }, () => chevron(g, 180, 30, C.mute, 4));
      g.clip(20, 46, 290, h, 0, () => steps.forEach(([doing, done], i) => {
        if (i > now) return;
        const y = 64 + i * 32;
        const v = seg(t, [200, 1200, 2100][i]!, 220, easeOut);
        g.group({ a: v, y: lerp(6, 0, v) }, () => {
          if (i < 2) g.box(39, y + 9, 2, now > i ? 14 : 0, 1, C.line);
          g.dot(40, y, 9, i < now ? C.accent : C.selected);
          if (i < now) check(g, 40, y, C.paper, 3.6);
          else g.path(Array.from({ length: 9 }, (_, p) => [40 + Math.cos(t / 130 + p * 0.3) * 5, y + Math.sin(t / 130 + p * 0.3) * 5]), C.accent, 2);
          g.text(i < now ? done : doing, 58, y + 0.5, 13, i < now ? C.ink : C.accent);
        });
      }));
      const a = seg(t, 3500, 300);
      g.group({ a }, () => {
        const n = seg(t, 3500, 1300) * 5;
        for (let i = 0; i < 5; i++) g.box(30, 62 + h + i * 19, [250, 262, 232, 256, 140][i]! * Math.max(0, Math.min(1, n - i)), 8, 3, C.line);
      });
    },
  }),
];
