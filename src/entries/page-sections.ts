import type { Entry } from "../types.ts";
import { C, W, type Pen } from "../pen.ts";
import { easeInOut, easeOut, inOut, lerp, rnd, seg } from "../motion.ts";
import { assemble, button, check, chevron, inGroup, photo, shadcn, site, topBar } from "../wire.ts";

const section = inGroup("page", "Page sections, top to bottom");
const surface = inGroup("page", "Backgrounds and surfaces");

export const sections: Entry[] = [
  section({
    id: "announcement-bar",
    name: "Announcement bar",
    aka: ["Top banner", "Promo bar", "Notification strip"],
    say: ["thin colored strip above the menu with news", "one line at the very top about a launch or sale", "bar you can close at the top of the site"],
    is: "A thin strip above the navigation with one line of news and one link. Visitors can close it, and it should stay closed.",
    build: "A block above the header. Render the dismissed state on the server or before paint, or the page jumps.",
    prompt: () => "Add an announcement bar above the navigation: one line of text, one link and a close button, 40px high in the accent color. Closing it collapses its height over 200ms and it stays closed on later visits. It must not cause layout shift on load.",
    links: [site("Supademo", "supademo.com", "01"), site("Wingify", "wingify.com", "01")],
    len: 4400,
    poster: 900,
    near: [["navbar", "The menu right under it."], ["callout", "A message inside the content."]],
    draw(g, t) {
      g.fill(C.paper);
      const h = 26 * (1 - seg(t, 1900, 200, easeOut) + seg(t, 3700, 300, easeOut));
      g.group({ y: h }, () => {
        topBar(g, C.mute);
        g.box(0, 26, W, 1, 0, C.line);
        g.text("Your page", 160, 78, 24, C.line, "center", 700);
        g.lines(100, 98, [120], C.line);
        photo(g, 50, 122, 220, 90);
      });
      g.clip(0, 0, W, h, 0, () => {
        g.box(0, 0, W, 26, 0, C.accent);
        g.text("Version 2 is here. See what's new", 152, h - 12.5, 11, C.paper, "center", 700);
        g.path([[299, h - 16], [306, h - 9]], C.paper, 1.6);
        g.path([[306, h - 16], [299, h - 9]], C.paper, 1.6);
      });
      if (t > 1000 && t < 2300) g.cursor(lerp(230, 302, seg(t, 1000, 700, easeInOut)), lerp(120, 13, seg(t, 1000, 700, easeInOut)), t > 1820 && t < 1950);
    },
  }),
  section({
    id: "navbar",
    name: "Navigation bar",
    aka: ["Navbar", "Header", "Sticky header", "Top nav"],
    say: ["the menu at the top with the logo", "header stays when I scroll", "the bar gets smaller and blurry when scrolling down"],
    is: "The bar with the logo, the main links and one button. A sticky one stays on screen as you scroll, and often gains a background or a thin border once content passes under it.",
    build: "position: sticky; top: 0. A scroll-driven animation or an IntersectionObserver switches the background on.",
    prompt: () => "Build a sticky navigation bar: logo on the left, up to five links, one primary button on the right. At the top of the page it is transparent. Once the page scrolls, it gets a solid background and a 1px bottom border over 150ms. On phones the links move into a full-screen menu.",
    ...shadcn("navigation-menu", "navigation-menu", site("Mantine", "mantine.dev", "01"), site("Nuxt", "nuxt.com", "01")),
    len: 4800,
    poster: 2300,
    near: [["mega-menu", "The large panel that opens from one of its links."], ["sidebar", "Navigation down the side, for apps."]],
    draw(g, t) {
      g.fill(C.tint);
      const y = 120 * (seg(t, 900, 1300, easeInOut) - seg(t, 3500, 1000, easeInOut));
      g.group({ y: -y }, () => {
        g.text("Scroll the page", 160, 72, 24, C.ink, "center", 700);
        g.lines(95, 94, [130], C.mute);
        [0, 1, 2].forEach((i) => photo(g, 24 + i * 94, 122, 84, 70));
        [0, 1, 2].forEach((i) => photo(g, 24 + i * 94, 208, 84, 70));
      });
      const on = Math.min(1, y / 20);
      g.group({ a: on }, () => {
        g.box(0, 0, W, 28, 0, C.paper);
        g.box(0, 28, W, 1, 0, C.line);
      });
      g.dot(20, 14, 6, C.accent);
      ["Work", "Price", "Docs"].forEach((s, i) => g.text(s, 84 + i * 40, 14.5, 11, C.accent, "left", 700));
      button(g, 258, 5.5, 48, "Join");
    },
  }),
  section({
    id: "mega-menu",
    name: "Mega menu",
    aka: ["Navigation panel", "Flyout menu", "Wide dropdown"],
    say: ["hovering a menu item opens a big panel with columns", "dropdown as wide as the page with icons and descriptions", "menu panel that slides between Products and Resources"],
    is: "A wide panel under the navigation bar with links grouped in columns, often with icons, descriptions and one featured card. It suits sites with too many pages for a simple list.",
    build: "Radix or Base UI Navigation Menu, which animates the panel's size between items and handles hover intent and keyboard.",
    prompt: () => "Add a mega menu to the navigation: hovering or pressing \"Product\" opens a panel with two columns of links, each with an icon, a name and one line of description, plus one featured card. Moving to the next item resizes the same panel and slides the content sideways, instead of closing and reopening. Allow 150ms of slack so it doesn't close when the pointer cuts a corner. Fully usable by keyboard.",
    ...shadcn("navigation-menu"),
    len: 4600,
    poster: 1500,
    near: [["dropdown-menu", "A short list of actions, not navigation."], ["navbar", "The bar it opens from."]],
    draw(g, t) {
      g.fill(C.tint);
      g.box(0, 0, W, 28, 0, C.paper);
      g.dot(20, 14, 6, C.line);
      const v = inOut(t, 600, 3900, 180, easeOut);
      const next = seg(t, 2200, 300, easeInOut);
      ["Product", "Learn", "Price"].forEach((s, i) => g.text(s, 52 + i * 58, 14.5, 12, v > 0 && Math.round(next) === i ? C.accent : C.mute, "left", 700));
      const w = lerp(262, 190, next);
      g.group({ a: v, y: lerp(-6, 0, v) }, () => {
        g.card(28, 36, w, 132, 10);
        g.clip(28, 36, w, 132, 10, () => {
          g.group({ x: -262 * next, a: 1 - next }, () => {
            [0, 1, 2, 3, 4, 5].forEach((i) => {
              const x = 42 + (i % 2) * 82;
              const y = 50 + Math.floor(i / 2) * 38;
              g.box(x, y, 14, 14, 4, C.accent);
              g.lines(x + 20, y + 1, [42, 50], C.line, 8, 4);
            });
            g.box(210, 48, 68, 108, 7, C.accent);
            g.text("New", 220, 140, 13, C.paper, "left", 700);
          });
          g.group({ x: 190 * (1 - next), a: next }, () => [0, 1, 2, 3].forEach((i) => {
            g.dot(50, 58 + i * 28, 6, C.accent);
            g.lines(64, 54 + i * 28, [70, 110], C.line, 8, 4);
          }));
        });
      });
      g.cursor(lerp(74, 128, next), 17);
    },
  }),
  section({
    id: "logo-cloud",
    name: "Logo cloud",
    aka: ["Trusted-by strip", "Customer logos", "Social proof bar", "Logo wall"],
    say: ["row of gray company logos", "the \"trusted by\" part under the hero", "strip with the brands that use it"],
    is: "A row of customer logos in one color, usually right under the hero. It is the quickest form of social proof: showing that others already trust you.",
    build: "Monochrome SVGs with equal optical size, not equal height. If they scroll, that motion is a marquee.",
    prompt: () => "Add a logo cloud under the hero: one short line of text, then 5 to 7 customer logos in a single muted color, optically balanced so none looks heavier than the others, evenly spaced on one row. Two rows on phones. Only use logos of real customers.",
    links: [site("BrowserStack", "www.browserstack.com", "04"), site("Canny", "canny.io", "03"), site("Honeycomb", "www.honeycomb.io", "03")],
    near: [["marquee", "The scrolling motion some logo clouds use."], ["testimonial-wall", "Social proof in customers' own words."]],
    draw(g, t) {
      g.fill(C.paper);
      g.text("The section above", 160, 22, 18, C.line, "center", 700);
      g.lines(110, 38, [100], C.line);
      const show = assemble(g, t);
      g.text("Teams that use it every day", 160, 78, 12, C.ink, "center");
      const at = (i: number) => 38 + i * 61;
      show(0, () => { g.dot(at(0) - 8, 110, 7, C.accent); g.box(at(0) + 2, 106, 18, 8, 2, C.accent); });
      show(1, () => { g.poly([[at(1) - 12, 117], [at(1) - 4, 102], [at(1) + 4, 117]], C.accent); g.box(at(1) + 7, 107, 16, 8, 2, C.accent); });
      show(2, () => { g.box(at(2) - 12, 103, 14, 14, 4, C.accent); g.box(at(2) + 5, 106, 20, 8, 2, C.accent); });
      show(3, () => g.text("norte", at(3) + 6, 110, 18, C.accent, "center", 700));
      show(4, () => { g.dot(at(4) - 6, 110, 7, C.accent); g.dot(at(4) + 3, 110, 7, C.accent); g.box(at(4) + 13, 106, 14, 8, 2, C.accent); });
      [0, 1, 2].forEach((i) => g.box(24 + i * 94, 150, 84, 60, 8, C.tint));
    },
  }),
  section({
    id: "feature-grid",
    name: "Feature grid",
    aka: ["Three-column features", "Icon cards", "Benefits grid"],
    say: ["boxes with an icon, a title and a sentence", "three columns of features", "grid of equal cards that lists what it does"],
    is: "Equal cells, each with a small icon, a title and a sentence. Easy to scan and easy to overuse: identical icon cards are the most common sign of a templated page.",
    build: "grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)).",
    prompt: (k) => `Build a feature grid with ${k.cols} columns: each cell has a small icon, a title of up to four words and one sentence that says something specific. No card borders or shadows, only spacing. Collapse to one column on phones. If one feature matters more than the others, use a bento grid instead.`,
    knobs: { cols: { label: "Columns", value: 3, min: 2, max: 4, step: 1 } },
    links: [site("Coolify", "coolify.io", "07")],
    near: [["bento-grid", "Cells of different sizes, each showing the feature."], ["zigzag-features", "One feature per row with a large picture."]],
    draw(g, t, k) {
      g.fill(C.paper);
      g.text("Everything it does", 160, 26, 17, C.ink, "center", 700);
      const show = assemble(g, t);
      const n = k.cols!;
      const w = 288 / n;
      for (let i = 0; i < n * 2; i++) show(i, () => {
        const x = 20 + (i % n) * w;
        const y = 52 + Math.floor(i / n) * 72;
        g.box(x, y, 17, 17, 5, C.accent);
        g.box(x, y + 25, w * 0.55, 7, 3, C.ink);
        g.lines(x, y + 38, [w - 16, w - 30], C.line, 8, 4);
      });
    },
  }),
  section({
    id: "bento-grid",
    name: "Bento grid",
    aka: ["Bento box layout", "Bento features", "Mosaic cards"],
    say: ["cards of different sizes that fit together like a puzzle", "Apple-style grid with big and small boxes", "feature boxes where some are wider than others"],
    is: "Cards of different sizes packed into one neat rectangle, like a lunch box. Size shows importance, and each cell shows its feature with a small live picture instead of an icon.",
    build: "CSS grid with column and row spans on a 12-column base. One radius and one gap everywhere.",
    prompt: (k) => `Build a bento grid: 5 cells of different sizes that form one complete rectangle, with a single ${k.gap}px gap and one corner radius. The most important feature gets the cell that is two columns wide. Each cell contains a small, real piece of the interface and a short title, never just an icon. Stack to one column on phones.`,
    knobs: { gap: { label: "Gap", value: 8, min: 2, max: 16, step: 1, unit: "px" } },
    links: [["Bento Grid by Kokonut UI, on 21st.dev", "https://21st.dev/@kokonutd/components/bento-grid"], ["Bento Features by Caliper UI, on 21st.dev", "https://21st.dev/@sarmaasis/components/bento-features"], site("Langfuse", "langfuse.com", "06")],
    near: [["feature-grid", "Every cell the same size."], ["testimonial-wall", "Uneven heights because the quotes differ, not by design."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const show = assemble(g, t);
      const q = k.gap!;
      const u = (288 - q * 2) / 3;
      const h = (172 - q) / 2;
      const X = (i: number) => 16 + i * (u + q);
      const y2 = 14 + h + q;
      show(0, () => {
        g.box(X(0), 14, u * 2 + q, h, 10, C.accent);
        g.path([0, 1, 2, 3, 4, 5].map((i) => [X(0) + 14 + i * (u * 2 - 20) / 5, 66 - [0, 9, 5, 20, 17, 32][i]!]), C.paper, 3);
        g.text("Live numbers", X(0) + 12, 14 + h - 12, 12, C.paper, "left", 700);
      });
      show(1, () => {
        g.box(X(2), 14, u, h, 10, C.paper);
        [0, 1].forEach((i) => {
          const on = i === 0;
          g.box(X(2) + u - 36, 28 + i * 18, 22, 12, 6, on ? C.accent : C.line);
          g.dot(X(2) + u - (on ? 20 : 30), 34 + i * 18, 4, C.paper);
          g.box(X(2) + 12, 31 + i * 18, 26, 5, 2, C.line);
        });
        g.text("Switches", X(2) + 12, 14 + h - 12, 12, C.ink, "left", 700);
      });
      show(2, () => {
        g.box(X(0), y2, u, h, 10, C.paper);
        g.text("98%", X(0) + 12, y2 + 30, 25, C.accent, "left", 700);
        g.text("On time", X(0) + 12, y2 + h - 12, 12, C.ink, "left", 700);
      });
      show(3, () => {
        g.box(X(1), y2, u, h, 10, C.paper);
        [0, 1, 2].forEach((i) => { g.dot(X(1) + 22 + i * 15, y2 + 28, 11, C.paper); g.dot(X(1) + 22 + i * 15, y2 + 28, 9.5, [C.accent, C.mute, C.ink][i]!); });
        g.text("Your team", X(1) + 12, y2 + h - 12, 12, C.ink, "left", 700);
      });
      show(4, () => {
        g.box(X(2), y2, u, h, 10, C.ink);
        g.lines(X(2) + 12, y2 + 18, [40, 54, 28], C.mute, 10, 4);
        g.text("Your code", X(2) + 12, y2 + h - 12, 12, C.paper, "left", 700);
      });
    },
  }),
  section({
    id: "zigzag-features",
    name: "Alternating feature rows",
    aka: ["Zigzag layout", "Z-pattern", "Side-by-side features", "Media and text"],
    say: ["picture left text right, then text left picture right", "features that switch sides as you go down", "one big row for each feature"],
    is: "One feature per row, text beside a large picture, with the sides swapping each time. It gives each feature room to be explained, so keep it to three or four rows.",
    build: "Two-column grid rows with order swapped on even rows. On phones, always text before picture.",
    prompt: () => "Show the three main features as alternating rows: text on one side, a large product image on the other, sides swapping on every row. Each text block has a title, two sentences at most and one link. Keep the reading order text then image in the HTML, so phones and screen readers get it right.",
    links: [site("Todoist", "www.todoist.com", "02"), site("Vimcal", "www.vimcal.com", "04")],
    near: [["sticky-scroll", "The picture stays put and only its content changes."], ["feature-grid", "Many small features at once."]],
    draw(g, t) {
      g.fill(C.paper);
      const show = assemble(g, t);
      [0, 1, 2].forEach((i) => {
        const y = 14 + i * 62;
        const left = i % 2 === 0;
        show(i * 2, () => photo(g, left ? 20 : 168, y, 132, 52, 7, i === 1 ? C.accent : C.onAccent, i === 1 ? C.shade : C.accent));
        show(i * 2 + 1, () => {
          const x = left ? 172 : 28;
          g.box(x, y + 9, 70, 9, 3, C.ink);
          g.lines(x, y + 26, [112, 84], C.line, 9);
        });
      });
    },
  }),
  section({
    id: "sticky-scroll",
    name: "Sticky scroll section",
    aka: ["Pinned feature section", "Scrollytelling", "Sticky side panel"],
    say: ["the image stays while the text scrolls past", "left side is stuck and the right side changes as I scroll", "picture swaps when I reach the next paragraph"],
    is: "One column stays pinned while the other scrolls past it, and the pinned picture changes to match the text beside it. Telling a story this way is called scrollytelling.",
    build: "position: sticky on the media column, IntersectionObserver on the steps to set the active one. On phones, put each picture under its text.",
    prompt: () => "Build a sticky scroll section: text steps scroll in the left column while the media in the right column stays pinned and vertically centered. When a step reaches the middle of the screen it becomes active: its text goes to full opacity, the others dim to 40%, and the media crossfades to that step's image over 250ms. Never hijack the scroll. On phones, drop the pinning and show each image under its text.",
    links: [site("Airtable", "www.airtable.com", "04")],
    len: 5600,
    poster: 2600,
    near: [["scroll-scrub", "Scrolling drives an animation frame by frame. Here it only switches steps."], ["zigzag-features", "No pinning, each row has its own picture."]],
    draw(g, t) {
      g.fill(C.paper);
      const at = seg(t, 700, 800, easeInOut) + seg(t, 2400, 800, easeInOut) - 2 * seg(t, 4500, 800, easeInOut);
      const on = Math.round(at);
      ["Collect", "Sort", "Share"].forEach((s, i) => g.group({ y: 100 + (i - at) * 78, a: i === on ? 1 : 0.3 }, () => {
        g.text(s, 24, -12, 21, C.ink, "left", 700);
        g.lines(24, 6, [100, 78], C.mute);
      }));
      g.box(160, 32, 140, 136, 10, C.accent);
      const layer = (i: number) => Math.max(0, 1 - Math.abs(at - i) * 1.6);
      g.group({ a: layer(0) }, () => [0, 1, 2, 3, 4].forEach((i) => g.group({ ox: 230, oy: 100, r: (rnd(i) - 0.5) * 1.2, x: (rnd(i + 9) - 0.5) * 60, y: (rnd(i + 20) - 0.5) * 60 }, () => g.box(212, 88, 36, 24, 4, C.paper))));
      g.group({ a: layer(1) }, () => [0, 1, 2, 3].forEach((i) => g.box(182, 52 + i * 26, 96, 18, 4, C.paper)));
      g.group({ a: layer(2) }, () => {
        g.path([[200, 100], [260, 68], [200, 100], [260, 132]], C.paper, 3);
        [[200, 100], [260, 68], [260, 132]].forEach(([x, y]) => g.dot(x!, y!, 13, C.paper));
      });
      g.path([[300, 26], [160, 26]], C.line, 1);
      g.text("stays pinned", 230, 183, 11, C.accent, "center");
    },
  }),
  section({
    id: "how-it-works",
    name: "How-it-works steps",
    aka: ["Numbered steps", "Process section", "Three-step section"],
    say: ["1, 2, 3 explaining how to start", "steps joined by a line", "section that shows the process"],
    is: "The path from nothing to a result in three or four numbered steps. Numbers belong here because order matters, unlike on a plain list of features.",
    build: "An ordered list, so the sequence is there without the visuals.",
    prompt: (k) => `Add a how-it-works section with ${k.steps} numbered steps in one row, joined by a line. Each step starts with a verb, has one sentence and shows the actual screen for that step. The last one shows the result. Use an ordered list. Stack vertically on phones with the line on the left.`,
    knobs: { steps: { label: "Steps", value: 3, min: 2, max: 5, step: 1 } },
    links: [site("tRPC", "trpc.io", "04"), site("LiveKit", "livekit.com", "05"), site("Coolify", "coolify.io", "04")],
    near: [["feature-grid", "No order, so no numbers."], ["sticky-scroll", "Steps revealed by scrolling."]],
    draw(g, t, k) {
      g.fill(C.paper);
      g.text("Three minutes, start to finish", 160, 34, 16, C.ink, "center", 700);
      const n = k.steps!;
      const w = 280 / n;
      const x = (i: number) => 20 + w * (i + 0.5);
      const done = seg(t, 400, 2200, easeInOut) * (1 - seg(t, 4350, 250));
      g.path([[x(0), 84], [x(n - 1), 84]], C.line, 3);
      g.path([[x(0), 84], [lerp(x(0), x(n - 1), done), 84]], C.accent, 3);
      for (let i = 0; i < n; i++) {
        const on = done >= i / (n - 1) - 0.01 && t > 300;
        g.dot(x(i), 84, 15, on ? C.accent : C.line);
        g.text(String(i + 1), x(i), 85, 15, C.paper, "center", 700);
        g.box(x(i) - w * 0.3, 114, w * 0.6, 8, 3, on ? C.ink : C.line);
        g.lines(x(i) - w * 0.38, 131, [w * 0.76, w * 0.6], C.line, 9);
      }
    },
  }),
  section({
    id: "stats-band",
    name: "Stats band",
    aka: ["Numbers section", "Metrics strip", "Big numbers"],
    say: ["three giant numbers in a row", "strip with 200M users and 99.9% uptime", "section that shows off the results in numbers"],
    is: "A full-width strip with three or four large numbers and a short label under each. It only persuades if the numbers are real and specific.",
    build: "A description list with tabular figures. If the numbers count up, that motion is a rolling number.",
    prompt: () => "Add a stats band: three real numbers set very large, each with a label of up to four words under it, evenly spaced on one row across a full-width strip. Use tabular figures. Leave a clear placeholder for any number I haven't given you. Never invent one.",
    links: [site("Auth0", "auth0.com", "04"), site("Privy", "www.privy.io", "05"), site("beehiiv", "www.beehiiv.com", "09")],
    near: [["stat-card", "The same idea inside an app, with a trend."], ["rolling-number", "The counting-up motion."]],
    draw(g, t) {
      g.fill(C.paper);
      [0, 1, 2].forEach((i) => g.box(24 + i * 94, -20, 84, 50, 8, C.tint));
      g.box(0, 52, W, 96, 0, C.accent);
      const show = assemble(g, t);
      [["4.2M", "orders shipped"], ["38", "countries"], ["12 min", "to set up"]].forEach(([n, l], i) => show(i * 2, () => {
        g.text(n!, 58 + i * 102, 94, 28, C.paper, "center", 700);
        g.text(l!, 58 + i * 102, 119, 11, C.tint, "center");
      }));
      g.lines(24, 168, [270, 230], C.line);
    },
  }),
  section({
    id: "testimonial-wall",
    name: "Testimonial wall",
    aka: ["Wall of love", "Masonry testimonials", "Customer quotes", "Social proof"],
    say: ["lots of tweets and quotes from happy users", "cards with what customers said, all different heights", "reviews with little faces under them"],
    is: "Many short quotes in columns of uneven height, the masonry layout, so the amount itself persuades. A single strong quote set large is a different choice: a featured testimonial.",
    build: "CSS columns, or grid-template-rows: masonry where supported. Use real names, photos and links to the source.",
    prompt: (k) => `Build a testimonial wall: real customer quotes in a masonry layout with ${k.cols} columns, one on phones. Each card has the quote, a photo, a name and a role, with no star ratings. Highlight the key phrase in two or three of them. Show 9 at most, then a "Show more" button. Don't write quotes yourself. Leave placeholders for the ones I need to supply.`,
    knobs: { cols: { label: "Columns", value: 3, min: 2, max: 4, step: 1 } },
    links: [site("Buildkite", "buildkite.com", "06"), site("LiveKit", "livekit.com", "07"), site("Balsamiq", "balsamiq.com", "09")],
    near: [["logo-cloud", "Proof by brand names only."], ["bento-grid", "Uneven on purpose, forms a full rectangle."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const show = assemble(g, t);
      const n = k.cols!;
      const w = (292 - (n - 1) * 8) / n;
      const ys = Array.from({ length: n }, () => 12);
      for (let i = 0; i < n * 3; i++) {
        const c = i % n;
        const rows = 1 + Math.floor(rnd(i + 3) * 3.9);
        const h = 36 + rows * 9;
        const y = ys[c]!;
        ys[c] = y + h + 8;
        const star = i === 1 || i === n + 2;
        show(i, () => {
          const x = 14 + c * (w + 8);
          g.box(x, y, w, h, 7, star ? C.accent : C.paper);
          g.lines(x + 9, y + 10, Array.from({ length: rows }, (_, r) => (w - 18) * (r === rows - 1 ? 0.6 : 1)), star ? C.paper : C.line, 9);
          g.dot(x + 15, y + h - 13, 6, star ? C.paper : C.mute);
          g.box(x + 25, y + h - 15, w * 0.32, 4, 2, star ? C.paper : C.mute);
        });
      }
    },
  }),
  section({
    id: "pricing-tiers",
    name: "Pricing tiers",
    aka: ["Pricing table", "Plan cards", "Pricing cards", "Highlighted plan"],
    say: ["three cards with prices side by side", "the middle plan stands out as recommended", "switch between monthly and yearly prices"],
    is: "One card per plan, side by side, with price, what's included and a button. One plan is highlighted to make the choice easier, and a switch often changes between monthly and yearly.",
    build: "Cards on a shared grid with subgrid, so prices and buttons line up. A toggle group for the billing period.",
    prompt: () => "Build a pricing section with three plans side by side. Highlight the middle one with a filled background, not just a badge. Each card has the plan name, who it's for, the price, a button, then up to five features that differ between plans. Prices, buttons and lists line up across cards. A monthly/yearly switch rolls the price digits. On phones the highlighted plan comes first.",
    ...shadcn("card button toggle-group", "card", site("E2B", "e2b.dev", "13"), site("Craft", "www.craft.do", "15"), site("Screen Studio", "screen.studio", "20")),
    near: [["comparison-table", "Every feature of every plan, row by row."], ["segmented-control", "The monthly and yearly switch."]],
    draw(g, t) {
      g.fill(C.paper);
      const show = assemble(g, t);
      ["Solo", "Team", "Company"].forEach((s, i) => show(i === 1 ? 3 : i, () => {
        const mid = i === 1;
        const x = 16 + i * 98;
        const y = mid ? 12 : 22;
        const h = mid ? 176 : 156;
        if (mid) g.card(x, y, 92, h, 9, C.accent);
        else g.frame(x + 0.75, y, 90.5, h, 9, C.line);
        g.text(s, x + 12, y + 18, 12, mid ? C.paper : C.ink);
        g.text(["$0", "$18", "$60"][i]!, x + 12, y + 44, 26, mid ? C.paper : C.ink, "left", 700);
        button(g, x + 12, y + 62, 68, "Choose", mid ? C.paper : C.tint, C.ink);
        for (let r = 0; r < 4; r++) {
          check(g, x + 16, y + 95 + r * 14, mid ? C.paper : C.mute, 2.6);
          g.box(x + 25, y + 93 + r * 14, [50, 38, 46, 30][r]!, 4, 2, mid ? C.onAccent : C.line);
        }
      }));
    },
  }),
  section({
    id: "comparison-table",
    name: "Comparison table",
    aka: ["Feature matrix", "Us vs them table", "Checkmark table"],
    say: ["table with checks and crosses against competitors", "rows of features, columns of products", "chart that shows we have everything and they don't"],
    is: "Rows of features against columns of products or plans, filled with checks, crosses and short values. Your own column is highlighted.",
    build: "A real table with sticky first column and header, so it survives phones.",
    prompt: () => "Build a comparison table: features as rows, products as columns, our column highlighted from top to bottom. Use a check, a dash or a short value in each cell, with text for screen readers, and never color alone. Group the rows, keep the header and first column sticky, and be fair where the others win. Only claim what I've confirmed.",
    ...shadcn("table", "table", site("Bun", "bun.sh", "12")),
    near: [["pricing-tiers", "The short version, to pick a plan."], ["data-table", "For working with records, with sorting and filters."]],
    draw(g, t) {
      g.fill(C.paper);
      const show = assemble(g, t);
      g.box(140, 12, 54, 178, 8, C.accent);
      ["Us", "A", "B"].forEach((s, i) => g.text(s, 167 + i * 56, 28, 13, i ? C.mute : C.paper, "center", 700));
      for (let r = 0; r < 5; r++) {
        const y = 58 + r * 28;
        g.box(20, y - 15, 280, 1, 0, r ? C.line : C.mute);
        show(r, () => {
          g.box(24, y - 3, [82, 64, 90, 54, 72][r]!, 6, 3, C.mute);
          check(g, 167, y, C.paper, 5);
          [0, 1].forEach((c) => (rnd(r * 3 + c + 4) > 0.55 ? check(g, 223 + c * 56, y, C.mute, 5) : g.box(218 + c * 56, y - 1, 10, 2.5, 1, C.line)));
        });
      }
    },
  }),
  section({
    id: "faq-section",
    name: "FAQ section",
    aka: ["Frequently asked questions", "Questions and answers", "Objection handling"],
    say: ["list of questions that open when clicked", "questions near the bottom of the page", "the part that answers doubts before buying"],
    is: "The questions people ask before they commit, each opening to a short answer. Usually near the end of the page, just before the last call to action.",
    build: "An accordion. The native details element is enough, and its name attribute keeps only one open.",
    prompt: () => "Add an FAQ section: heading on the left, 5 to 7 questions on the right as an accordion, first one open. Write the questions the way a customer would ask them, starting with price, cancelling and data. Answers are two sentences at most. Text of closed answers must stay findable with the browser's search.",
    ...shadcn("accordion", "accordion", site("Documenso", "documenso.com", "09"), site("Dagster", "dagster.io", "09"), site("Effect", "effect.website", "10")),
    len: 5000,
    poster: 1500,
    near: [["accordion", "The open-and-close motion by itself."], ["closing-cta", "What usually comes right after."]],
    draw(g, t) {
      g.fill(C.paper);
      g.text("Fair", 20, 36, 22, C.ink, "left", 700);
      g.text("questions", 20, 60, 22, C.ink, "left", 700);
      const first = 1 - seg(t, 2300, 260, easeOut) + seg(t, 4500, 260, easeOut);
      const open = [first, 0, 1 - first, 0];
      let y = 24;
      ["Can I cancel?", "Who owns my data?", "Is there a free plan?", "Do you do refunds?"].forEach((q, i) => {
        g.text(q, 132, y + 10, 13, open[i]! > 0.5 ? C.accent : C.ink, "left", 700);
        g.group({ ox: 296, oy: y + 10, r: open[i]! * Math.PI }, () => chevron(g, 296, y + 10, C.accent, 4));
        const h = 34 * open[i]!;
        g.clip(132, y + 21, 170, h, 0, () => g.lines(132, y + 26, [160, 118], C.mute));
        y += 32 + h;
        g.box(132, y - 5, 170, 1, 0, C.line);
      });
    },
  }),
  section({
    id: "closing-cta",
    name: "Closing call to action",
    aka: ["Final CTA", "CTA banner", "CTA section"],
    say: ["big colored block at the end asking to sign up", "last section with one button before the footer", "repeat the main button at the bottom of the page"],
    is: "A final block that repeats the page's one request, for people who read everything and are ready. One short line and one button.",
    build: "A section with its own background, full bleed or in a rounded container.",
    prompt: () => "End the page with a closing call to action: a full-width block in the accent color with one headline of up to 8 words and one button with the same label as the hero's. No new information, no form fields, no second button.",
    links: [site("CleanShot X", "cleanshot.com", "12"), site("Gather", "www.gather.town", "10"), site("Zendesk", "www.zendesk.com", "14")],
    near: [["cta-pair", "The buttons themselves."], ["fat-footer", "Comes right after it."]],
    draw(g, t) {
      g.fill(C.paper);
      g.lines(24, 10, [270, 220], C.line);
      const show = assemble(g, t);
      show(0, () => g.box(16, 38, 288, 104, 14, C.accent));
      show(1, () => g.text("Ready when you are", 160, 78, 24, C.paper, "center", 700));
      show(3, () => button(g, 118, 100, 84, "Start free", C.paper, C.ink, 22));
      [0, 1, 2, 3].forEach((i) => g.lines(24 + i * 72, 160, [44, 34, 40], C.line, 11));
    },
  }),
  section({
    id: "fat-footer",
    name: "Fat footer",
    aka: ["Footer", "Link columns", "Sitemap footer"],
    say: ["the bottom of the site with columns of links", "area at the end with the logo, links and legal stuff", "dark block at the end with everything in it"],
    is: "The block that ends a page: columns of links, the logo, legal lines and social icons. People go there on purpose to find contact, jobs or terms, so it should be complete.",
    build: "A footer element with one nav per column. Columns wrap to two on phones.",
    prompt: () => "Build a fat footer: logo and one line on the left, then four columns of links with short headings, and a bottom row with copyright, legal links and social icons. Only link to pages that exist. Two columns on phones.",
    links: [site("Appsmith", "www.appsmith.com", "12"), site("Elastic", "www.elastic.co", "10"), site("Knock", "knock.app", "10")],
    near: [["closing-cta", "The last push, right above it."], ["navbar", "The short version at the top."]],
    draw(g, t) {
      g.fill(C.paper);
      g.lines(24, 14, [270, 200], C.line);
      const show = assemble(g, t);
      show(0, () => {
        g.box(0, 52, W, 160, 0, C.accent);
        g.dot(32, 78, 9, C.paper);
      });
      ["Product", "Learn", "Company", "Legal"].forEach((s, i) => show(i + 1, () => {
        g.text(s, 76 + i * 60, 78, 11, C.paper, "left", 700);
        g.lines(76 + i * 60, 94, [38, 30, 42, 26, 34].slice(0, 5 - (i % 2)), C.onAccent, 12);
      }));
      show(6, () => {
        g.box(20, 166, 280, 1, 0, C.onAccent);
        g.box(20, 179, 70, 5, 2, C.onAccent);
        [0, 1, 2].forEach((i) => g.dot(264 + i * 16, 181, 5, C.paper));
      });
    },
  }),
];

export const surfaces: Entry[] = [
  surface({
    id: "mesh-gradient",
    name: "Mesh gradient",
    aka: ["Aurora background", "Blurred color blobs", "Gradient mesh"],
    say: ["soft colors that blend into each other like clouds", "blurry blobs of color moving slowly behind the text", "the Stripe-like flowing background"],
    is: "Several colors melting into each other from different points, instead of along one line. Moving slowly, it is often called an aurora.",
    build: "Large blurred radial gradients, or a WebGL shader when it moves. Paper Shaders has a ready one.",
    prompt: (k) => `Give this section a mesh gradient background: 4 large soft color fields from our palette, blending without visible edges, drifting slowly over about ${k.speed} seconds per loop. Keep it behind the content, check that text on it always has at least 4.5:1 contrast, and freeze it when reduced motion is on.`,
    knobs: { speed: { label: "Seconds per loop", value: 12, min: 4, max: 30, step: 1, unit: "s" } },
    len: (k) => k.speed! * 1000,
    poster: 1500,
    links: [["Mesh Gradient by Paper, on 21st.dev", "https://21st.dev/@paper-design/components/mesh-gradient"]],
    near: [["film-grain", "Often laid on top, to hide the banding."], ["spotlight", "One soft light that follows the pointer."]],
    draw(g, t, k) {
      g.fill("#253e86");
      const a = (t / (k.speed! * 1000)) * Math.PI * 2;
      const blob = (i: number, color: string, r: number, x: number, y: number) => g.glow(x + Math.cos(a + i * 1.7) * 46, y + Math.sin(a + i * 2.3) * 34, r, color);
      blob(0, "#3158ce", 175, 70, 50);
      blob(1, "#207176", 150, 260, 60);
      blob(2, "#522989", 165, 230, 180);
      blob(3, "#27697e", 130, 60, 180);
      g.text("Soft, no edges", 160, 101, 24, "#ffffff", "center", 700);
    },
  }),
  surface({
    id: "grid-backdrop",
    name: "Grid backdrop",
    aka: ["Dot grid", "Blueprint lines", "Faded grid", "Grid pattern with radial mask"],
    say: ["thin squares behind the content like graph paper", "dots in the background that fade out at the edges", "technical-looking lines behind the hero"],
    is: "Fine lines or dots behind the content, usually faded out toward the edges with a mask so the pattern has no hard end.",
    build: "Repeating linear or radial gradients for the pattern, mask-image: radial-gradient() for the fade.",
    prompt: (k) => `Add a grid backdrop behind this section: 1px ${k.dots ? "dots" : "lines"} every ${k.cell}px at about 10% contrast against the background, masked with a radial gradient so it fades out before the edges. CSS only, no image, and it must never compete with the text.`,
    knobs: { cell: { label: "Cell size", value: 20, min: 10, max: 40, step: 2, unit: "px" }, dots: { label: "Dots instead of lines", value: 0, toggle: true } },
    links: [["Background Pattern, on 21st.dev", "https://21st.dev/@appica-dev/components/background-pattern"]],
    len: 6000,
    poster: 100,
    near: [["film-grain", "Random speckle instead of a regular pattern."], ["mesh-gradient", "Color fields, no pattern."]],
    draw(g, t, k) {
      g.fill(C.paper);
      const c = k.cell!;
      const shift = ((t / 6000) * c * 2) % c;
      const near = (x: number, y: number) => Math.max(0, 1 - Math.hypot((x - 160) / 170, (y - 100) / 110));
      for (let x = 160 - Math.ceil(170 / c) * c; x < W + c; x += c)
        for (let y = -c + shift; y < 210; y += c) g.group({ a: near(x + c / 2, y + c / 2) * 0.85 }, () => {
          if (k.dots) return g.dot(x, y, 1.6, C.accent);
          g.box(x, y, c, 1, 0, C.accent);
          g.box(x, y, 1, c, 0, C.accent);
        });
      g.box(88, 78, 144, 44, 8, C.paper);
      g.text("Built precisely", 160, 101, 20, C.ink, "center", 700);
    },
  }),
  surface({
    id: "film-grain",
    name: "Film grain",
    aka: ["Noise texture", "Grainy gradient", "Speckle"],
    say: ["it looks slightly dusty like old film", "gradient with a sandy texture", "background isn't perfectly smooth, has tiny dots"],
    is: "Fine random speckle over a color or picture. It takes away the plastic smoothness of digital gradients and hides the stripes, called banding, that they can show.",
    build: "An SVG feTurbulence filter or a small tiled PNG over the section with mix-blend-mode: overlay or soft-light.",
    prompt: (k) => `Add film grain over this background: a fine monochrome noise texture at ${k.amount}% opacity with mix-blend-mode: soft-light, tiled at its real pixel size so it stays crisp. Static, not animated. Make sure it doesn't cover or soften the text.`,
    knobs: { amount: { label: "Strength", value: 22, min: 0, max: 60, step: 1, unit: "%" } },
    len: 4000,
    poster: 1500,
    near: [["mesh-gradient", "The smooth color it usually sits on."], ["grid-backdrop", "A regular pattern you're meant to notice."]],
    draw(g, t, k) {
      const sky = g.c.createLinearGradient(0, 0, W, 200);
      sky.addColorStop(0, "#74bfde");
      sky.addColorStop(0.55, "#3158ce");
      sky.addColorStop(1, C.night);
      g.fill(sky);
      const edge = 160 + Math.sin((t / 4000) * Math.PI * 2) * 90;
      g.clip(edge, 0, W, 200, 0, () => g.group({ a: k.amount! / 45 }, () => {
        for (let i = 0; i < 2600; i++) {
          const x = rnd(i) * W;
          if (x > edge) g.box(x, rnd(i + 5000) * 200, 1.3, 1.3, 0, i % 2 ? "#ffffff66" : "#00000055");
        }
      }));
      g.box(edge - 1, 0, 2, 200, 0, "#ffffff");
      g.text("smooth", edge - 12, 182, 13, "#ffffff", "right", 700);
      g.text("grain", edge + 12, 182, 13, "#ffffff", "left", 700);
    },
  }),
  surface({
    id: "glass-panel",
    name: "Glassmorphism",
    aka: ["Frosted glass", "Backdrop blur", "Glass card", "Liquid Glass (Apple's refracting version)"],
    say: ["see-through panel that blurs what's behind it", "frosted glass card", "translucent bar like on a Mac"],
    is: "A translucent panel that blurs whatever is behind it, with a thin light border that catches the edge. It needs something colorful behind it, or it just looks gray.",
    build: "backdrop-filter: blur() saturate(), a semi-transparent background and a 1px inner highlight.",
    prompt: (k) => `Make this panel frosted glass: backdrop-filter: blur(${k.blur}px) saturate(160%), a white background at 25% opacity, and a 1px inner border of white at 40%. Text on it must keep 4.5:1 contrast over any content behind. Provide a solid fallback when the user prefers reduced transparency. Use it on one floating layer only.`,
    knobs: { blur: { label: "Blur", value: 14, min: 0, max: 30, step: 1, unit: "px" } },
    len: 6000,
    poster: 900,
    near: [["progressive-blur", "The blur grows gradually, with no visible panel."], ["dialog", "A solid panel over a dark layer."]],
    draw(g, t, k) {
      const a = (t / 6000) * Math.PI * 2;
      const scene = (g: Pen) => {
        g.fill(C.tint);
        g.dot(110 + Math.cos(a) * 70, 80 + Math.sin(a) * 40, 34, C.accent);
        g.dot(220 + Math.cos(a + 2) * 60, 120 + Math.sin(a + 2) * 40, 26, C.ink);
        g.dot(170 + Math.cos(a + 4) * 80, 100 + Math.sin(a + 4) * 50, 20, C.lamp);
      };
      scene(g);
      const blurred = g.soften(scene);
      g.clip(76, 50, 168, 100, 14, () => {
        blurred(k.blur! * 1.1, 32);
        g.group({ a: 0.3 }, () => g.fill(C.paper));
      });
      g.frame(76.75, 50.75, 166.5, 98.5, 14, "#ffffffaa");
      g.text("Frosted", 94, 78, 19, C.ink, "left", 700);
      g.group({ a: 0.7 }, () => g.lines(94, 98, [120, 90], C.ink));
    },
  }),
];
