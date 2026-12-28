import type { Entry } from "../types.ts";
import { C, type Pen } from "../pen.ts";
import { clamp, easeInOut, easeOut, lerp, rnd, seg } from "../motion.ts";
import { inGroup, photo } from "../wire.ts";

const text = inGroup("ui", "Text and scrolling");

export const textScroll: Entry[] = [
  text({
    id: "split-text",
    name: "Split-text reveal",
    aka: ["Masked line reveal", "Line-by-line reveal", "SplitText"],
    say: ["each line of the title slides up out of nowhere", "headline comes out from behind an invisible edge", "fancy text entrance on portfolio sites"],
    is: "A headline is split into lines or words, and each one rises from behind its own invisible edge, one after another. The text is cut off by the edge, so it never fades.",
    build: "An overflow: hidden wrapper per line with translateY(100%) to 0 inside. GSAP SplitText does the splitting.",
    prompt: (k) => `Reveal this headline with split text: split it into lines, wrap each in overflow hidden, and move each line from translateY(100%) to 0 over ${k.dur}ms with a strong ease-out, ${k.gap}ms apart. No fading. Split again when the window resizes, keep the original text for screen readers, and show it at once under reduced motion.`,
    knobs: { gap: { label: "Between lines", value: 110, min: 0, max: 300, step: 10, unit: "ms" }, dur: { label: "Duration", value: 650, min: 200, max: 1500, step: 50, unit: "ms" } },
    len: 4600,
    poster: 760,
    near: [["stagger", "The delay by itself, usually with fading items."], ["wipe-reveal", "The edge moves and the content stays still."]],
    draw(g, t, k) {
      g.fill(C.paper);
      ["Every line", "has its own", "hiding place"].forEach((s, i) => {
        const y = 36 + i * 44;
        const v = seg(t, 400 + i * k.gap!, k.dur!, (u) => 1 - (1 - u) ** 4) + seg(t, 3700 + i * 60, 400, easeInOut);
        g.box(30, y + 41, 260, 1, 0, C.line);
        g.clip(30, y, 260, 41, 0, () => g.text(s, 32, y + 22 + (1 - v) * 44, 36, C.accent, "left", 700));
      });
    },
  }),
  text({
    id: "streaming-text",
    name: "Streaming text",
    aka: ["Token streaming", "LLM streaming", "Smooth stream"],
    say: ["text appears word by word like ChatGPT", "the answer types itself out with a soft fade", "words arrive in little bursts"],
    is: "Text shown while it is still being generated. Words arrive in uneven bursts, so good interfaces hold them for a moment and release them at a steady pace, each fading in.",
    build: "A ReadableStream into a small queue. The AI SDK has smoothStream. Wrap new words in spans that fade once.",
    prompt: (k) => `Stream the answer smoothly: queue the incoming tokens and release whole words about every ${k.pace}ms, each fading in over ${k.fade}ms. Speed up if the queue grows. Finished text never moves or re-animates, and unfinished markdown never flashes raw symbols. Follow the text down only while I'm at the bottom.`,
    knobs: { pace: { label: "Between words", value: 90, min: 20, max: 300, step: 10, unit: "ms" }, fade: { label: "Word fade", value: 220, min: 0, max: 600, step: 20, unit: "ms" } },
    len: (k) => 1900 + 19 * k.pace!,
    poster: 1300,
    near: [["split-text", "The text is known upfront and moves as whole lines."], ["agent-trace", "Shows the work before the answer."], ["skeleton-shimmer", "Placeholders before anything arrives."]],
    draw(g, t, k) {
      g.fill(C.paper);
      const rows = ["The menu grows from its", "button because both share", "one anchor point. Move the", "anchor and it grows from", "somewhere else."];
      let n = 0;
      rows.forEach((row, r) => {
        let x = 34;
        row.split(" ").forEach((word) => {
          const age = t - 400 - n++ * k.pace!;
          g.c.font = '600 18px "Familjen Grotesk", system-ui, sans-serif';
          const w = g.c.measureText(word)?.width ?? word.length * 9;
          if (age > 0) {
            const fresh = 1 - clamp(age / (k.fade! * 3 + 1));
            g.group({ a: k.fade ? clamp(age / k.fade) : 1 }, () => {
              g.text(word, x, 40 + r * 29, 18, C.ink);
              g.group({ a: fresh }, () => g.text(word, x, 40 + r * 29, 18, C.accent));
            });
          }
          x += w + 5;
        });
      });
    },
  }),
  text({
    id: "text-scramble",
    name: "Text scramble",
    aka: ["Decode effect", "Cipher reveal", "ScrambleText"],
    say: ["random letters turn into the real word", "hacker movie text effect", "title looks like it is being decrypted"],
    is: "Each character cycles through random symbols before settling, usually from left to right. The width stays fixed so nothing around it moves.",
    build: "GSAP ScrambleTextPlugin, or a small loop over a monospace or fixed-width label.",
    prompt: (k) => `Scramble this text into place: every character cycles through random glyphs every ${k.tick}ms, and they lock into the final text from left to right over ${k.dur}ms. Reserve the final width so nothing shifts, expose only the final text to screen readers, and skip the effect under reduced motion. Use it on one short label, not on paragraphs.`,
    knobs: { dur: { label: "Time to settle", value: 900, min: 200, max: 2500, step: 50, unit: "ms" }, tick: { label: "Symbol change", value: 50, min: 16, max: 200, step: 2, unit: "ms" } },
    len: 4200,
    poster: 900,
    near: [["rolling-number", "Digits slide vertically in order."], ["streaming-text", "Adds real words, no random symbols."]],
    draw(g, t, k) {
      g.fill(C.night);
      const word = "ALEXANDRIA";
      const done = seg(t, 400, k.dur!) * word.length;
      const step = Math.floor(t / k.tick!);
      [...word].forEach((c, i) => {
        const set = i < done;
        const s = set ? c : "#%&/=+*<>?"[Math.floor(rnd(step * 13 + i * 7) * 10)]!;
        g.text(s, 34 + i * 28, 100, 32, set ? C.bone : C.hot, "center", 700);
      });
    },
  }),
  text({
    id: "progressive-blur",
    name: "Progressive blur",
    aka: ["Gradient blur", "Variable blur", "Feathered blur"],
    say: ["the list gets blurrier as it goes under the header", "blur that fades in with no hard line", "content melts into the top bar like on iPhone"],
    is: "A blur that starts at nothing and grows toward an edge, so content scrolling under a bar dissolves instead of being cut by a line.",
    build: "Several stacked layers with backdrop-filter: blur(), each stronger and masked to a different band. One masked blur isn't the same: it mixes a sharp and a blurred copy.",
    prompt: (k) => `Put a progressive blur under the header: from 0 to ${k.blur}px over the last ${k.depth}px, built from 5 stacked layers with backdrop-filter blur, doubling in strength and masked with overlapping gradients so no band is visible. It ignores the pointer. Add a slight tint of the page color so the header text stays readable.`,
    knobs: { blur: { label: "Strongest blur", value: 12, min: 2, max: 24, step: 1, unit: "px" }, depth: { label: "Depth", value: 80, min: 30, max: 130, step: 5, unit: "px" } },
    len: 5000,
    poster: 1200,
    near: [["glass-panel", "The same blur everywhere, with a visible edge."], ["wipe-reveal", "A hard edge that hides content."]],
    draw(g, t, k) {
      const scroll = (t / 5000) * 216;
      const list = (g: Pen) => {
        g.fill(C.paper);
        for (let i = -1; i < 6; i++) {
          const y = i * 54 + 54 - scroll % 54;
          const id = i + Math.floor(scroll / 54);
          g.box(40, y, 240, 46, 9, C.tint);
          g.dot(64, y + 23, 13, [C.accent, C.ink, C.lamp, C.mute][((id % 4) + 4) % 4]!);
          g.box(88, y + 14, 110, 7, 3, C.ink);
          g.box(88, y + 27, 150, 5, 2, C.mute);
        }
      };
      list(g);
      const blurred = g.soften(list);
      const bands = 10;
      for (let b = 0; b < bands; b++) {
        const h = k.depth! / bands;
        const y = k.depth! - (b + 1) * h;
        const r = k.blur! * ((b + 1) / bands) ** 1.4;
        g.clip(0, y, 320, h + 0.5, 0, () => blurred(r));
      }
      const tint = g.c.createLinearGradient(0, 0, 0, k.depth!);
      tint.addColorStop(0, C.paper + "e6");
      tint.addColorStop(1, C.paper + "00");
      g.box(0, 0, 320, k.depth!, 0, tint);
      g.text("Inbox", 40, 22, 19, C.accent, "left", 700);
    },
  }),
  text({
    id: "scroll-scrub",
    name: "Scroll scrubbing",
    aka: ["Scroll-linked animation", "Scroll-driven animation", "Pin and scrub"],
    say: ["scrolling plays the animation forward and backward", "the product opens up as I scroll and stops when I stop", "page stays still while the thing on it moves"],
    is: "Scroll position is the animation's clock. Scroll and it advances, stop and it freezes, scroll back and it rewinds. The section is often pinned so the page seems to wait.",
    build: "CSS animation-timeline: view(), or GSAP ScrollTrigger with scrub and pin.",
    prompt: () => "Tie this animation to scroll: pin the section for 150% of the screen height and map scroll progress from 0 to 1 onto the timeline, so it plays forward, stops and rewinds with the scroll. Animate only transform and opacity. Never change the scroll speed itself. Under reduced motion, show the final state without pinning.",
    len: 5400,
    poster: 1900,
    near: [["parallax-scroll", "Layers move at different speeds, nothing is pinned."], ["sticky-scroll", "Switches between steps instead of following every pixel."]],
    draw(g, t) {
      g.fill(C.tint);
      const p = 0.55 * seg(t, 500, 1300, easeInOut) - 0.35 * seg(t, 2500, 700, easeInOut) + 0.8 * seg(t, 3500, 1000, easeInOut) - seg(t, 5000, 400, easeInOut);
      const e = p * 40;
      g.group({ x: -14 }, () => {
        g.card(106, 78 - e * 1.35, 108, 26, 8, C.ink);
        g.card(106, 88 - e * 0.1, 108, 26, 8, C.accent);
        g.card(106, 98 + e * 1.15, 108, 26, 8, C.paper);
        g.group({ a: clamp(p * 2 - 0.6) }, () => ["Screen", "Battery", "Case"].forEach((s, i) => g.text(s, 224, [91 - e * 1.35, 101 - e * 0.1, 111 + e * 1.15][i]!, 12, C.ink, "left", 700)));
      });
      g.box(306, 14, 6, 172, 3, C.line);
      g.box(306, 14 + p * 124, 6, 48, 3, C.accent);
      g.text(`${Math.round(p * 100)}%`, 298, 38 + p * 124, 13, C.accent, "right", 700);
    },
  }),
  text({
    id: "sticky-stack",
    name: "Stacking cards",
    aka: ["Sticky card stack", "Card deck on scroll", "Pinned cards"],
    say: ["cards stick at the top and pile up as I scroll", "the next card slides over the last one", "older cards get smaller behind the new one"],
    is: "Each card sticks near the top while the next slides over it. The covered ones shrink a little, so the pile has depth.",
    build: "position: sticky with a slightly larger top per card. The shrinking uses a scroll-driven animation or ScrollTrigger.",
    prompt: (k) => `Turn these sections into stacking cards: each is position sticky with its top offset ${k.offset}px below the previous one's. As the next card covers it, scale the covered one down ${k.shrink}% per level from its top edge. Leave room after the last card so it can be read. Cards must be shorter than the screen, or their bottoms can never be seen.`,
    knobs: { offset: { label: "Offset", value: 12, min: 0, max: 24, step: 1, unit: "px" }, shrink: { label: "Shrink per level", value: 5, min: 0, max: 12, step: 1, unit: "%" } },
    len: 5400,
    poster: 2350,
    near: [["toast-stack", "Piles by time, not by scroll."], ["sticky-scroll", "One pinned picture beside moving text."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const p = seg(t, 500, 1200, easeInOut) + seg(t, 2100, 1200, easeInOut) - 2 * seg(t, 4600, 700, easeInOut);
      ["First", "Second", "Third"].forEach((s, i) => {
        const pinned = 24 + i * k.offset!;
        const y = pinned + Math.max(0, i - p) * 190;
        const depth = Math.max(0, p - i);
        g.group({ ox: 160, oy: y, s: 1 - (depth * k.shrink!) / 100 }, () => {
          g.card(50, y, 220, 126, 12, [C.mute, C.ink, C.accent][i]!);
          g.text(s, 70, y + 26, 20, C.paper, "left", 700);
          photo(g, 70, y + 46, 180, 64, 7, C.paper + "55", C.paper + "77");
        });
      });
      g.box(306, 14, 6, 172, 3, C.line);
      g.box(306, 14 + (p / 2) * 124, 6, 48, 3, C.mute);
    },
  }),
];
