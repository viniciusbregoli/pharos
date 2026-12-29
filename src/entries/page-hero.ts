import type { Entry } from "../types.ts";
import { C, H, W } from "../pen.ts";
import { easeInOut, lerp, seg } from "../motion.ts";
import { assemble, button, inGroup, photo, site, topBar } from "../wire.ts";

const hero = inGroup("page", "Heroes");
const word = inGroup("page", "Words designers use about pages");

export const heroes: Entry[] = [
  hero({
    id: "hero-centered",
    name: "Centered hero",
    aka: ["Hero section", "Text-first hero", "Masthead"],
    say: ["the big title in the middle at the top of a site", "first thing you see on a landing page", "headline, one line under it and two buttons, all centered"],
    is: "The opening of a page with everything on one center line: headline, one supporting sentence, one or two buttons. It works when the sentence alone can sell the product.",
    build: "One centered column. Limit the headline to about 14 words with max-width in ch, and use text-wrap: balance.",
    prompt: () => "Build a centered hero: a headline of at most 10 words, one supporting sentence no wider than 60 characters, then one primary button and one quiet secondary link. Center everything on one axis, balance the headline's line breaks, and leave generous space above and below. No illustration.",
    links: [site("Vue.js", "vuejs.org", "02"), site("Supabase", "supabase.com", "02"), site("Phantom", "phantom.com", "02")],
    near: [["hero-split", "Text on one side, picture on the other."], ["hero-product", "The same centered text with a large screenshot under it."]],
    draw(g, t) {
      g.fill(C.paper);
      topBar(g);
      const show = assemble(g, t);
      show(0, () => g.text("Say it once,", 160, 68, 27, C.accent, "center", 700));
      show(1, () => g.text("build it right", 160, 97, 27, C.accent, "center", 700));
      show(2, () => g.lines(95, 121, [130], C.mute));
      show(3, () => button(g, 98, 140, 62, "Start free"));
      show(4, () => button(g, 166, 140, 56, "See how", C.tint, C.ink));
    },
  }),
  hero({
    id: "hero-split",
    name: "Split hero",
    aka: ["Two-column hero", "50/50 hero", "Side-by-side hero"],
    say: ["text on the left and a picture on the right at the top", "the opening is cut in two halves", "title and buttons beside a product image"],
    is: "The opening of a page in two columns: words on one side, an image or product view on the other. It says what the product is and shows it at the same time.",
    build: "CSS grid with two columns that stack on phones, text first.",
    prompt: (k) => `Build a split hero: a two-column grid with the text column at ${k.text}% of the width. Text column, left aligned: headline, one sentence, primary button. The other column holds one real product image that fills the full height of the section. Below 768px stack them, text first.`,
    knobs: { text: { label: "Text width", value: 48, min: 30, max: 65, step: 1, unit: "%" } },
    links: [site("Superhuman", "superhuman.com", "03")],
    near: [["zigzag-features", "The same two columns further down the page, repeated with the sides swapped."], ["hero-centered", "One column, no picture beside it."]],
    draw(g, t, k) {
      g.fill(C.paper);
      topBar(g);
      const show = assemble(g, t);
      const cut = 20 + (280 * k.text!) / 100;
      show(0, () => g.clip(0, 28, cut - 6, 172, 0, () => {
        g.text("Mornings", 20, 72, 24, C.ink, "left", 700);
        g.text("back", 20, 98, 24, C.ink, "left", 700);
      }));
      show(1, () => g.lines(20, 119, [Math.min(100, cut - 34), Math.min(76, cut - 40)], C.line));
      show(2, () => button(g, 20, 148, 62, "Get it", C.ink));
      show(3, () => photo(g, "mug", cut + 6, 34, 300 - cut, 152, 8));
    },
  }),
  hero({
    id: "hero-full-bleed",
    name: "Full-bleed hero",
    aka: ["Background video hero", "Image-backed hero", "Edge-to-edge hero"],
    say: ["a photo or video covers the whole top of the site with text on it", "the picture goes all the way to the edges", "text sits on a dark fade over a video"],
    is: "An image or video fills the whole first screen, edge to edge, with the text on top. Full-bleed means it ignores the page margins. A dark gradient, the scrim, keeps the text readable.",
    build: "An absolutely placed img or video with object-fit: cover, a linear-gradient scrim, then the text.",
    prompt: (k) => `Build a full-bleed hero: one image or muted looping video covers the full width and 100svh with object-fit: cover. Put a gradient scrim over it, from transparent to ${k.scrim}% black at the bottom, and set the headline and one button in the bottom left on top of it. Provide a poster image and respect reduced motion by not playing the video.`,
    knobs: { scrim: { label: "Scrim strength", value: 75, min: 0, max: 100, step: 5, unit: "%" } },
    len: 5200,
    poster: 2400,
    links: [site("Whop", "whop.com", "01"), site("Readymag", "readymag.com", "01")],
    near: [["hero-split", "The picture stays in its own half."], ["container-width", "The margin a full-bleed image breaks out of."]],
    draw(g, t, k) {
      const drift = Math.sin((t / 5200) * Math.PI * 2) * 5;
      g.group({ ox: W / 2, oy: H / 2, s: 1.05, x: drift }, () => photo(g, "summit", 0, 0, W, H, 0));
      const shade = g.c.createLinearGradient(0, 0, 0, H);
      shade.addColorStop(0, "rgba(5,13,20,0.5)");
      shade.addColorStop(0.24, "rgba(5,13,20,0)");
      shade.addColorStop(0.45, "rgba(5,13,20,0)");
      shade.addColorStop(1, `rgba(5,13,20,${k.scrim! / 100})`);
      g.fill(shade);

      const white = "#fffdf6";
      g.poly([[18, 23], [24, 13], [27, 13], [21, 23]], white);
      g.poly([[23, 23], [29, 13], [35, 23], [31.5, 23], [29, 18.5], [26.5, 23]], white);
      g.text("Outpost", 39, 18, 11, white, "left", 700);
      g.text("Films", 212, 18, 8, white);
      g.text("Journal", 245, 18, 8, white);
      g.text("About", 302, 18, 8, white, "right");

      g.box(19, 112, 13, 1.5, 0, "#ff8050");
      g.text("FIELD FILMS   /   01", 37, 113, 6.5, white, "left", 700);
      g.text("Made outside", 17, 137, 30, white, "left", 700);
      g.box(18, 161, 73, 21, 11, white);
      g.poly([[28, 168], [28, 175], [34, 171.5]], C.night);
      g.text("See the film", 39, 172, 8.5, C.night, "left", 700);
      g.text("04:32", 99, 172, 7.5, white);
    },
  }),
  hero({
    id: "hero-product",
    name: "Product-shot hero",
    aka: ["Screenshot hero", "App preview hero", "Cropped screenshot"],
    say: ["centered title with a big app screenshot peeking from the bottom", "the product window is cut off by the edge of the screen", "software landing page with the dashboard under the headline"],
    is: "A centered hero with a large view of the product under it, usually cut off by the bottom of the screen. The crop tells people there is more below.",
    build: "A centered column, then a framed screenshot sized so the fold crosses it. Often a real, simplified version of the interface instead of an image.",
    prompt: (k) => `Build a product-shot hero: centered headline, one sentence and a primary button, then a large framed view of the actual product at ${k.width}% of the page width. Size it so the bottom of a 1440x900 window cuts through it. Use real interface content that a first-time visitor can read, not a blurred dashboard.`,
    knobs: { width: { label: "Product width", value: 76, min: 45, max: 95, step: 1, unit: "%" } },
    links: [site("Screen Studio", "screen.studio", "01"), site("Featurebase", "www.featurebase.app", "01"), site("Rotato", "rotato.app", "01")],
    near: [["hero-centered", "Words only."], ["above-the-fold", "The line that cuts the screenshot."]],
    draw(g, t, k) {
      g.fill(C.tint);
      topBar(g);
      const show = assemble(g, t);
      show(0, () => g.text("See every order", 160, 48, 22, C.ink, "center", 700));
      show(1, () => button(g, 131, 66, 58, "Try it", C.ink));
      show(3, () => {
        const w = (W * k.width!) / 100;
        const x = 160 - w / 2;
        g.card(x, 98, w, 130, 8, C.accent);
        [0, 1, 2].forEach((i) => g.dot(x + 10 + i * 7, 107, 2, C.paper));
        g.box(x + 6, 115, w * 0.2, 110, 3, C.onAccent);
        [0, 1, 2].forEach((i) => g.box(x + w * 0.2 + 12 + i * (w * 0.255), 115, w * 0.235, 26, 3, C.paper));
        g.box(x + w * 0.2 + 12, 147, w * 0.745, 80, 3, C.paper);
        g.path([0, 1, 2, 3, 4, 5, 6].map((i) => [x + w * 0.2 + 22 + i * w * 0.112, 192 - [4, 10, 8, 18, 16, 27, 32][i]!]), C.accent, 2.5);
      });
    },
  }),
  hero({
    id: "hero-prompt",
    name: "Prompt-box hero",
    aka: ["Interactive hero", "Input-first hero", "Try-it hero"],
    say: ["the top of the page is a box where you just start typing", "AI site with a big input in the middle instead of a button", "you can use the product before signing up"],
    is: "The main action of the first screen is the product itself: an input you can use right away, often with example prompts under it. Common on AI products.",
    build: "A form with an autosizing textarea and suggestion chips that fill it. Keep the text through sign-up.",
    prompt: () => "Build a prompt-box hero: a short headline, then a large input as the main action, with a send button inside it and three clickable example prompts below. Clicking an example fills the input. Submitting works before sign-up, and the text is never lost if an account is needed.",
    links: [site("Firecrawl", "www.firecrawl.dev", "02"), ["AI Prompt Input Box, on 21st.dev", "https://21st.dev/@kedhareswer/components/prompt-composer"]],
    near: [["prompt-box", "The input as a component, inside the app."], ["hero-centered", "A button is the main action."]],
    draw(g, t) {
      g.fill(C.paper);
      topBar(g);
      g.text("What are you making?", 160, 58, 21, C.ink, "center", 700);
      g.card(50, 80, 220, 58, 10);
      g.frame(50, 80, 220, 58, 10, C.accent, 2);
      const full = "A shop for used vinyl";
      const n = Math.floor(seg(t, 500, 1700) * full.length);
      const typed = full.slice(0, n);
      g.text(typed, 62, 96, 12, C.ink);
      g.c.font = '600 12px "Familjen Grotesk", system-ui, sans-serif';
      if (t % 900 < 500 || (t > 500 && t < 2200)) g.box(63 + (g.c.measureText(typed)?.width ?? 0), 89, 1.6, 14, 0, C.accent);
      g.dot(255, 124, 9, C.accent);
      g.path([[255, 128], [255, 120], [251, 124], [255, 120], [259, 124]], C.paper, 1.7);
      ["A portfolio", "A game page", "A tracker"].forEach((s, i) => button(g, 50 + i * 75, 150, 70, s, C.tint, C.ink));
    },
  }),
];

export const pageWords: Entry[] = [
  word({
    id: "above-the-fold",
    name: "Above the fold",
    aka: ["The fold", "First viewport", "First screen"],
    say: ["what people see before they scroll", "the part of the page visible right away", "the button should be visible without scrolling"],
    is: "The part of a page you see before scrolling. The fold is the bottom edge of the window, so it sits in a different place on every screen.",
    build: "min-height: 100svh, which ignores the mobile browser's collapsing bars. Check it at 390x844 and 1440x900.",
    prompt: () => "Everything a visitor needs to act must be above the fold: headline, one sentence and the primary button, all visible without scrolling at 390x844 and at 1440x900. Let the next section peek in at the bottom so it's clear the page continues.",
    len: 4600,
    poster: 700,
    near: [["hero-product", "Uses the fold on purpose, by cropping a screenshot with it."], ["hero-full-bleed", "Fills the first screen exactly."]],
    draw(g, t) {
      g.fill(C.tint);
      const scroll = 74 * (seg(t, 1500, 900, easeInOut) - seg(t, 3400, 800, easeInOut));
      g.group({ y: -scroll }, () => {
        g.card(70, 14, 180, 270, 6);
        g.text("The headline", 160, 46, 18, C.ink, "center", 700);
        g.lines(110, 64, [100], C.line);
        button(g, 132, 80, 56, "Buy", C.ink);
        photo(g, "camp", 82, 138, 156, 56);
        g.lines(82, 206, [156, 140, 150, 90], C.line);
      });
      g.path([[0, 122], [320, 122]], C.accent, 2.5);
      g.box(6, 105, 52, 15, 4, C.accent);
      g.text("the fold", 32, 113, 10, C.paper, "center", 700);
      g.group({ a: 0.62 }, () => g.box(0, 123.5, W, 80, 0, C.tint));
    },
  }),
  word({
    id: "eyebrow",
    name: "Eyebrow",
    aka: ["Kicker", "Overline", "Pre-heading"],
    say: ["the tiny text above the title", "small colored label over the headline", "the little word that says what the section is about"],
    is: "A short, small line above a heading that names the topic. One can help people place a section. One over every section is a common sign of a generated page.",
    build: "A paragraph above the heading, not a heading itself, so the outline stays clean for screen readers.",
    prompt: () => "Add one eyebrow above this headline: two or three words in sentence case, small, in the accent color, close to the headline it belongs to. Use it only here. Don't put one above every section.",
    near: [["badge", "A pill with a background, used for status."], ["cta-pair", "The other end of a hero: the buttons."]],
    draw(g, t) {
      g.fill(C.paper);
      const show = assemble(g, t);
      show(1, () => g.text("Bigger than", 40, 92, 30, C.ink, "left", 700));
      show(2, () => g.text("it looks", 40, 122, 30, C.ink, "left", 700));
      show(3, () => g.lines(40, 150, [170, 130], C.line));
      show(5, () => {
        g.text("For small teams", 40, 62, 14, C.accent, "left", 700);
        g.path([[204, 62], [158, 62]], C.accent, 2);
        g.path([[164, 57], [158, 62], [164, 67]], C.accent, 2);
        g.text("eyebrow", 210, 62, 13, C.accent);
      });
    },
  }),
  word({
    id: "cta-pair",
    name: "Primary and secondary call to action",
    aka: ["CTA", "CTA pair", "Button hierarchy", "Ghost button (the quiet one)"],
    say: ["one filled button and one outlined next to it", "the main button and the less important one", "buttons shouldn't all look equally important"],
    is: "A call to action, or CTA, is the button you want pressed. When there are two, one is filled and one is quiet, so nobody has to work out which matters.",
    build: "Button variants. In shadcn, default next to outline, ghost or link.",
    prompt: () => "Give this section one primary call to action and at most one secondary. Primary: filled with the accent color, labelled with a verb and its result, such as \"Start a free trial\". Secondary: a quiet outline or text button. Only one filled button may be visible on screen at a time.",
    ...{ shadcn: ["button"], links: [["shadcn/ui docs", "https://ui.shadcn.com/docs/components/button"] as [string, string]] },
    len: 4200,
    poster: 2600,
    near: [["closing-cta", "A whole section built around the button."], ["press-feedback", "What the button does when pressed."]],
    draw(g, t) {
      g.fill(C.tint);
      const v = seg(t, 1300, 450, easeInOut) - seg(t, 3700, 350, easeInOut);
      g.text(v > 0.5 ? "One clear choice" : "Which one?", 160, 62, 17, C.ink, "center", 700);
      g.box(46, 88, 110, 32, 8, C.accent);
      g.text("Start free trial", 101, 104.5, 13, C.paper, "center", 700);
      g.group({ a: 1 - v }, () => g.box(166, 88, 108, 32, 8, C.accent));
      g.group({ a: v }, () => g.frame(166.75, 88.75, 106.5, 30.5, 8, C.mute));
      g.text("Watch a demo", 220, 104.5, 13, v > 0.5 ? C.ink : C.paper, "center", 700);
      g.group({ a: v }, () => {
        g.text("primary", 101, 136, 11, C.accent, "center");
        g.text("secondary", 220, 136, 11, C.mute, "center");
      });
    },
  }),
  word({
    id: "container-width",
    name: "Container and full bleed",
    aka: ["Max-width wrapper", "Content width", "Gutters", "Breakout"],
    say: ["the content stops growing on big screens", "text should not stretch across the whole monitor", "everything lines up on the same left and right edges"],
    is: "The container is the invisible column the page's content sits in. It grows with the window up to a maximum, then stays centered. Anything that ignores it and touches both edges is full bleed.",
    build: "max-width with margin-inline: auto and a padding for the gutters. Text blocks get their own narrower limit, around 65ch.",
    prompt: (k) => `Put all sections in one shared container: max-width ${k.max}px, centered, with 24px gutters (16px on phones), so every section lines up on the same edges. Running text is limited to 65 characters per line. Only backgrounds and hero media may go full bleed.`,
    knobs: { max: { label: "Maximum width", value: 1200, min: 720, max: 1600, step: 20, unit: "px" } },
    len: 5000,
    poster: 1300,
    near: [["hero-full-bleed", "The usual thing that breaks out of the container."], ["bento-grid", "One way to divide the space inside it."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const win = lerp(1800, 520, seg(t, 1700, 1100, easeInOut) - seg(t, 3800, 900, easeInOut));
      const s = 296 / 1800;
      const w = win * s;
      const inner = Math.min(k.max!, win - 48) * s;
      const x = 160 - inner / 2;
      g.card(160 - w / 2, 24, w, 152, 6);
      g.group({ a: 0.14 }, () => g.box(x, 24, inner, 152, 0, C.accent));
      for (const e of [x, x + inner]) g.path([[e, 24], [e, 176]], C.accent, 1.5);
      g.box(x, 38, inner * 0.6, 10, 3, C.ink);
      g.lines(x, 57, [inner * 0.7, inner * 0.55], C.mute);
      [0, 1, 2].forEach((i) => g.box(x + i * (inner / 3 + 1), 86, inner / 3 - 3, 34, 4, C.line));
      g.box(160 - w / 2, 130, w, 24, 0, C.ink);
      if (w > 120) g.text("full bleed", 160, 142.5, 10, C.paper, "center");
      g.text(`window ${Math.round(win / 10) * 10}px, container ${Math.round(inner / s / 10) * 10}px`, 160, 188, 10, C.ink, "center");
    },
  }),
];
