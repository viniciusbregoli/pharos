import type { Entry } from "../types.ts";
import { C } from "../pen.ts";
import { photo } from "../wire.ts";
import { clamp, easeInOut, easeOut, lerp, seg, spring } from "../motion.ts";

const group = "React to the hand";

export const touch: Entry[] = [
  {
    id: "press-feedback",
    name: "Press feedback",
    area: "ui",
    group,
    aka: ["Active state", "Tap scale", "Pressed state"],
    say: ["the button sinks a little when I click", "it feels like a real button", "small squeeze on tap"],
    is: "The control shrinks slightly while it is held and comes back on release, so every press gets an answer right away.",
    build: ":active { scale: .96 } with a short transition. whileTap in Motion.",
    prompt: (k) => `Add press feedback to every button: scale to ${k.scale} on pointer down over 100ms, ease-out, and back to 1 on release over 200ms. It must react on press, not on click.`,
    knobs: { scale: { label: "Pressed scale", value: 0.95, min: 0.7, max: 1, step: 0.01 } },
    len: 1800,
    poster: 700,
    near: [["ripple", "Shows where you touched, not that the button gave way."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const v = seg(t, 500, 100, easeOut) * (1 - seg(t, 900, 200, easeOut));
      g.group({ ox: 160, oy: 100, s: lerp(1, k.scale!, v) }, () => {
        g.card(90, 74, 140, 52, 14, C.accent);
        g.text("Continue", 160, 100.5, 17, C.paper, "center", 700);
      });
      g.cursor(200, 106, t > 500 && t < 900);
    },
  },
  {
    id: "ripple",
    name: "Ripple",
    area: "ui",
    group,
    aka: ["Ink ripple", "Material ripple", "Touch ripple"],
    say: ["a circle spreads from where I tapped", "android button effect", "wave inside the button"],
    is: "A circle of ink spreads from the exact point of touch, clipped by the button, then fades.",
    build: "A circle placed at the pointer position inside overflow: hidden. InkWell in Flutter, MUI's TouchRipple.",
    prompt: (k) => `Add a ripple to this button: on pointer down, a translucent circle grows from the exact touch point until it covers the button over ${k.dur}ms, ease-out, then fades out. Clip it to the button's rounded shape.`,
    knobs: { dur: { label: "Spread", value: 550, min: 150, max: 1500, step: 50, unit: "ms" } },
    len: 2000,
    poster: 700,
    near: [["press-feedback", "The whole button reacts, wherever you touch it."]],
    draw(g, t, k) {
      g.fill(C.tint);
      g.card(70, 66, 180, 68, 16);
      const v = seg(t, 500, k.dur!, easeOut);
      g.clip(70, 66, 180, 68, 16, () => g.group({ a: 0.75 * (1 - seg(t, 500 + k.dur! * 0.7, 350)) }, () => v > 0 && g.dot(200, 104, 150 * v, C.accent)));
      g.text("Add to list", 160, 100.5, 18, C.ink, "center", 700);
      g.cursor(200, 104, t > 500 && t < 700);
    },
  },
  {
    id: "magnetic-button",
    name: "Magnetic button",
    area: "ui",
    group,
    aka: ["Cursor attraction", "Magnetic hover"],
    say: ["the button follows my mouse a little", "it gets pulled toward the cursor", "sticky button on fancy portfolio sites"],
    is: "When the cursor comes near, the button leans toward it. When the cursor leaves, the button springs back.",
    build: "Offset equals the distance from the center times a strength, smoothed with a spring. useSpring in Motion, quickTo in GSAP.",
    prompt: (k) => `Make this button magnetic: while the cursor is within ${k.reach}px of its center, move the button toward the cursor by ${k.pull}% of the distance, smoothed with a spring. When the cursor leaves, spring back to rest. Turn it off on touch devices.`,
    knobs: {
      pull: { label: "Pull", value: 35, min: 0, max: 100, step: 5, unit: "%" },
      reach: { label: "Reach", value: 90, min: 30, max: 160, step: 5, unit: "px" },
    },
    len: 4000,
    poster: 1200,
    near: [["tilt-card", "Turns toward the cursor instead of moving to it."], ["item-magnet", "The game version: loot flies to the player."]],
    draw(g, t, k, p) {
      g.fill(C.tint);
      const u = (t / 4000) * Math.PI * 2;
      const x = p.on ? p.x : 160 + Math.cos(u) * 120;
      const y = p.on ? p.y : 100 + Math.sin(u * 2) * 50;
      const dx = x - 160;
      const dy = y - 100;
      const near = 1 - clamp((Math.hypot(dx, dy) - k.reach!) / 25);
      const f = (k.pull! / 100) * near;
      g.frame(160 - k.reach!, 100 - k.reach!, k.reach! * 2, k.reach! * 2, k.reach!, C.line, 1.5);
      g.card(105 + dx * f, 78 + dy * f, 110, 44, 22, C.accent);
      g.text("Say hello", 160 + dx * f * 1.12, 100.5 + dy * f * 1.12, 16, C.paper, "center", 700);
      if (!p.on) g.cursor(x, y);
    },
  },
  {
    id: "tilt-card",
    name: "Tilt card",
    area: "ui",
    group,
    aka: ["3D hover", "Perspective tilt", "Holographic card"],
    say: ["the card turns in 3D when I move the mouse", "like holding a pokemon card", "card leans and shines"],
    is: "The card rotates in 3D around its center to face the cursor, often with a glare that slides across it.",
    build: "perspective on the parent, rotateX and rotateY from the pointer position. In Godot, a fake-perspective canvas shader.",
    prompt: (k) => `Give this card a 3D tilt: map the pointer position to rotateX and rotateY, up to ${k.max} degrees, with perspective 800px, so the corner under the cursor tips away. Add a soft glare that follows the pointer. Smooth it with a spring and return to flat on leave.`,
    knobs: { max: { label: "Max angle", value: 18, min: 0, max: 45, step: 1, unit: "°" } },
    len: 4000,
    poster: 500,
    near: [["spotlight", "Only the light moves. The card stays flat."], ["magnetic-button", "Moves instead of turning."]],
    draw(g, t, k, p) {
      g.fill(C.tint);
      const u = (t / 4000) * Math.PI * 2;
      const x = p.on ? p.x : 160 + Math.cos(u) * 55;
      const y = p.on ? p.y : 100 + Math.sin(u) * 65;
      const a = (k.max! * Math.PI) / 180;
      const ry = clamp((x - 160) / 60, -1, 1) * a;
      const rx = -clamp((y - 100) / 75, -1, 1) * a;
      const to = (px: number, py: number) => {
        const x1 = px * Math.cos(ry);
        const z1 = px * Math.sin(ry);
        const y2 = py * Math.cos(rx) + z1 * Math.sin(rx);
        const z2 = -py * Math.sin(rx) + z1 * Math.cos(rx);
        const s = 320 / (320 + z2);
        return [160 + x1 * s, 100 + y2 * s];
      };
      const quad = (x0: number, y0: number, w: number, h: number, c: string) => g.poly([to(x0, y0), to(x0 + w, y0), to(x0 + w, y0 + h), to(x0, y0 + h)], c);
      g.glow(160, 182, 74, C.night, 0.35, 0.16);
      quad(-54, -75, 108, 150, C.accent);
      quad(-46, -67, 92, 84, C.ink);
      g.poly(Array.from({ length: 24 }, (_, i) => to(Math.cos((i / 24) * 6.283) * 24, -25 + Math.sin((i / 24) * 6.283) * 24)), C.lamp);
      quad(-46, 27, 70, 9, C.paper);
      quad(-46, 43, 92, 6, C.onAccent);
      quad(-46, 55, 60, 6, C.onAccent);
      g.c.save();
      g.c.beginPath();
      [to(-54, -75), to(54, -75), to(54, 75), to(-54, 75)].forEach(([px, py]) => g.c.lineTo(px!, py!));
      g.c.clip();
      g.glow(x, y, 80, "#ffffff", 0.45);
      g.c.restore();
      if (!p.on) g.cursor(x, y);
    },
  },
  {
    id: "spotlight",
    name: "Spotlight hover",
    area: "ui",
    group,
    aka: ["Cursor glow", "Flashlight effect", "Border glow"],
    say: ["a light follows my mouse on the card", "the border shines near the cursor", "glow under the pointer"],
    is: "A soft light follows the cursor across a surface. When it reaches an edge, the border lights up too.",
    build: "A radial-gradient at var(--x) var(--y), updated on pointermove. A second one, masked to the border, lights the edge.",
    prompt: (k) => `Add a spotlight hover to these cards: a radial gradient of ${k.size}px radius that follows the cursor across the card background, plus a brighter one masked to the 1px border. One shared pointer position, so neighbouring cards light up together. Fade it out on leave.`,
    knobs: { size: { label: "Radius", value: 95, min: 30, max: 220, step: 5, unit: "px" } },
    len: 4000,
    poster: 700,
    near: [["bloom", "Light that spills out of bright things, wherever the cursor is."]],
    draw(g, t, k, p) {
      g.fill("#0c1325");
      const u = (t / 4000) * Math.PI * 2;
      const x = p.on ? p.x : 160 + Math.cos(u) * 85;
      const y = p.on ? p.y : 100 + Math.sin(u * 2) * 42;
      [[24, 24], [165, 24], [24, 105], [165, 105]].forEach(([cx, cy]) => {
        g.clip(cx!, cy!, 131, 71, 10, () => {
          g.fill(C.dusk);
          g.glow(x, y, k.size!, C.hot, 1);
        });
        g.clip(cx! + 1.5, cy! + 1.5, 128, 68, 9, () => {
          g.fill(C.night);
          g.glow(x, y, k.size!, C.accent, 0.55);
        });
        g.lines(cx! + 14, cy! + 18, [60, 90, 74], C.soil, 13);
      });
      if (!p.on) g.cursor(x, y);
    },
  },
  {
    id: "rubber-band",
    name: "Rubber-banding",
    area: "ui",
    group,
    aka: ["Overscroll", "Elastic scroll", "Bounce at the edge"],
    say: ["it stretches when I pull past the end", "scroll goes too far and snaps back", "resistance when there is nothing more"],
    is: "Pulling past the limit still moves the content, but less and less, as if stretching it. Letting go snaps it back.",
    build: "offset = (1 - 1 / (x * c / d + 1)) * d with c near 0.55. dragElastic in Motion. Native on iOS.",
    prompt: (k) => `Add rubber-banding at the ends of this list: past the limit, the content follows the finger with growing resistance (constant ${k.give}), never freely and never as a hard stop. On release, spring back to the edge without bouncing past it.`,
    knobs: { give: { label: "Give", value: 0.55, min: 0.05, max: 1.5, step: 0.05 } },
    len: 2800,
    poster: 1200,
    near: [["momentum-snap", "What happens inside the limits, after a flick."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const pull = seg(t, 400, 900, easeOut) * 110;
      const held = t < 1500;
      const at = (1 - 1 / ((pull * k.give!) / 140 + 1)) * 140;
      const off = held ? at : at * (1 - spring(t - 1500, 240, 28));
      g.card(100, 10, 120, 180, 16);
      g.clip(100, 10, 120, 180, 16, () => {
        g.box(100, 10, 120, off, 0, C.selected);
        for (let i = 0; i < 7; i++) {
          g.box(110, 18 + off + i * 34, 100, 27, 7, C.accent);
          g.group({ a: 0.6 }, () => g.lines(120, 29 + off + i * 34, [50 + ((i * 29) % 30)], C.paper));
        }
      });
      g.finger(176, 46 + (held ? pull : 110), held && t > 350);
    },
  },
  {
    id: "momentum-snap",
    name: "Momentum with snap points",
    area: "ui",
    group,
    aka: ["Inertia", "Flick scrolling", "Scroll snap", "Decay animation"],
    say: ["I flick it and it keeps going then stops on a card", "carousel that always lands centered", "slides on its own after I let go"],
    is: "After a flick, the content keeps the finger's speed and slows down. With snap points, it always comes to rest lined up on an item.",
    build: "scroll-snap-type: x mandatory in CSS. Embla Carousel. dragTransition with modifyTarget in Motion.",
    prompt: (k) => `Let this carousel be flicked: on release it continues at the finger's speed and decays${k.snap ? ", and the resting point is always the nearest card, centered. Aim for that card from the start of the glide instead of correcting at the end" : " to a stop wherever the speed runs out, with no snap points"}. Prefer native scrolling with scroll-snap where possible.`,
    knobs: { snap: { label: "Snap to cards", value: 1, toggle: true } },
    len: 3600,
    poster: 900,
    near: [["rubber-band", "What happens when you pull past the end."], ["marquee", "Moves on its own, forever."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const drag = seg(t, 400, 220, (u) => u * u) * 90;
      const free = 90 + 215 * (1 - Math.exp(-Math.max(0, t - 620) / 330));
      const goal = k.snap ? 330 : 305;
      const x = t < 620 ? drag : lerp(90, goal, (free - 90) / 215);
      const back = seg(t, 3000, 450, easeInOut);
      for (let i = 0; i < 5; i++) {
        const cx = 160 + i * 110 - x * (1 - back);
        const mid = 1 - clamp(Math.abs(cx - 160) / 110);
        g.card(cx - 48, 40, 96, 120, 12, mid > 0.85 ? C.accent : C.paper);
        g.dot(cx, 84, 18, mid > 0.85 ? C.paper : C.line);
        g.lines(cx - 28, 124, [56, 36], mid > 0.85 ? C.onAccent : C.line);
      }
      g.path([[160, 174], [160, 184]], C.mute, 2);
      if (t > 300 && t < 700) g.finger(230 - drag, 140, t < 620);
    },
  },
  {
    id: "error-shake",
    name: "Error shake",
    area: "ui",
    group,
    aka: ["Wiggle", "Head-shake", "Invalid input shake"],
    say: ["the field shakes when the password is wrong", "says no with a wiggle", "input jiggles left and right"],
    is: "A quick side-to-side shake that dies out, like a head saying no. It marks an input as rejected.",
    build: "A keyframe animation on translateX with shrinking steps.",
    prompt: (k) => `When validation fails, shake the field: ${k.times} quick side-to-side moves starting at ${k.amp}px and dying out, about 400ms in total. Turn the border to the error color and show the message as text too. With reduced motion, skip the shake and keep the message.`,
    knobs: {
      amp: { label: "Distance", value: 8, min: 1, max: 30, step: 1, unit: "px" },
      times: { label: "Shakes", value: 3, min: 1, max: 7, step: 1 },
    },
    len: 2200,
    poster: 660,
    near: [["screen-shake", "Shakes the camera to show force. This one shakes one control to say no."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const u = clamp((t - 600) / 420);
      const x = u > 0 && u < 1 ? Math.sin(u * Math.PI * 2 * k.times!) * k.amp! * (1 - u) : 0;
      const bad = seg(t, 600, 80) * (1 - seg(t, 1900, 200));
      g.text("Password", 70, 66, 13, C.ink, "left", 700);
      g.group({ x }, () => {
        g.card(70, 78, 180, 38, 9);
        g.group({ a: bad }, () => g.frame(70, 78, 180, 38, 9, C.accent, 2.5));
        for (let i = 0; i < 7; i++) g.dot(86 + i * 13, 97, 3.6, C.ink);
      });
      g.group({ a: bad }, () => g.text("That password doesn't match", 70, 130, 12, C.accent));
    },
  },
  {
    id: "parallax-scroll",
    name: "Parallax scrolling",
    area: "ui",
    group,
    aka: ["Depth scrolling", "Scroll-linked layers"],
    say: ["the background moves slower than the text when I scroll", "layers scroll at different speeds", "gives depth to the landing page"],
    is: "Layers move at different speeds as you scroll. Slower ones look farther away.",
    build: "animation-timeline: scroll() in CSS, useScroll with useTransform in Motion, ScrollTrigger in GSAP.",
    prompt: (k) => `Add parallax to the hero: as the page scrolls, the background image moves at ${k.back}% of the scroll speed while the content moves normally. Drive it with transform only, linked to scroll position rather than to time. Turn it off for prefers-reduced-motion.`,
    knobs: { back: { label: "Background speed", value: 35, min: 0, max: 100, step: 5, unit: "%" } },
    len: 4000,
    poster: 1200,
    near: [["parallax-layers", "The game version: driven by the camera, with many layers."]],
    draw(g, t, k) {
      g.fill(C.tint);
      const s = (0.5 - Math.cos((t / 4000) * Math.PI * 2) / 2) * 110;
      g.card(60, 10, 200, 180, 12);
      g.clip(60, 10, 200, 180, 12, () => {
        g.group({ y: -s * (k.back! / 100) }, () => {
          photo(g, "camp", 60, 10, 200, 150, 0);
        });
        g.group({ y: -s }, () => {
          const shade = g.c.createLinearGradient(0, 60, 0, 160);
          shade.addColorStop(0, "rgba(5,13,20,0)");
          shade.addColorStop(1, "rgba(5,13,20,0.8)");
          g.box(60, 60, 200, 100, 0, shade);
          g.text("Night camp", 160, 118, 24, "#ffffff", "center", 700);
          g.box(60, 160, 200, 200, 0, C.paper);
          g.lines(80, 178, [160, 150, 156, 90, 0, 160, 140, 120], C.line, 13);
        });
      });
      g.box(252, 18 + (s / 110) * 120, 4, 40, 2, C.ink);
    },
  },
  {
    id: "floating-label",
    name: "Floating label",
    area: "ui",
    group,
    aka: ["Float label", "Animated field label", "Material text field"],
    say: ["the placeholder moves up when I start typing", "field name shrinks into the border", "label goes back down if I leave it empty"],
    is: "The label sits inside the empty field, then shrinks and moves to the top when you focus it. It stays there while the field has text, so you never forget what it was.",
    build: ":focus and :not(:placeholder-shown) move a real label with a transform. Mind that autofill also needs to raise it.",
    prompt: (k) => `Use floating labels: the label sits inside the empty field at full size and, on focus or when there's a value, moves up into the top border and shrinks to 75% over ${k.dur}ms, ease-out, with transform-origin on the left. It returns only if the field is left empty. Use a real label element, raise it for autofill too, and keep contrast at 4.5:1 in both positions.`,
    knobs: { dur: { label: "Duration", value: 160, min: 60, max: 600, step: 10, unit: "ms" } },
    len: 5000,
    poster: 1900,
    near: [["form-field", "The label is always above the box, the safer default."], ["container-resize", "The box changes, here it doesn't."]],
    draw(g, t, k) {
      g.fill(C.paper);
      const focus = t > 700 && t < 4000;
      const v = seg(t, 700, k.dur!, easeOut) - seg(t, 4000, k.dur!, easeOut);
      const text = t < 3300 ? "Marina Reis".slice(0, Math.floor(seg(t, 1200, 1200) * 11.01)) : "Marina Reis".slice(0, Math.ceil((1 - seg(t, 3300, 500)) * 11));
      g.frame(50, 72, 220, 54, 10, focus ? C.accent : C.mute, focus ? 2.5 : 1.7);
      g.box(62, 69, 76 * v, 7, 0, C.paper);
      g.group({ ox: 66, oy: 100, y: -28 * v, s: lerp(1, 0.75, v) }, () => g.text("Full name", 66, 100, 19, focus || v ? C.accent : C.mute));
      g.text(text, 66, 101, 19);
      g.c.font = '600 19px "Familjen Grotesk", system-ui, sans-serif';
      if (focus && t % 900 < 500) g.box(68 + (g.c.measureText(text)?.width ?? 0), 90, 2, 21, 0, C.accent);
      g.cursor(lerp(210, 180, seg(t, 200, 450, easeInOut)) + 60 * seg(t, 1000, 400), lerp(180, 104, seg(t, 200, 450, easeInOut)) + 70 * seg(t, 1000, 400), t > 660 && t < 790);
    },
  },
];
