import type { Entry } from "../types.ts";
import { C, H, W, type Pen } from "../pen.ts";
import { clamp, easeIn, easeInOut, easeOut, lerp, rnd, seg } from "../motion.ts";

const group = "Camera, light and world";

const tree = (g: Pen, x: number, y: number, trunk: string, leaf: string) => {
  g.poly([[x - 16, y], [x - 8, y - 14], [x - 8, y - 66], [x + 8, y - 66], [x + 8, y - 14], [x + 16, y]], trunk);
  [[-24, -78, 24], [22, -80, 25], [0, -100, 28]].forEach(([dx, dy, r]) => g.dot(x + dx!, y + dy!, r!, leaf));
};
const mix = (a: string, b: string, u: number) => {
  const p = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(lerp(p(a, i), p(b, i), clamp(u))).toString(16).padStart(2, "0")).join("");
};

export const world: Entry[] = [
  {
    id: "camera-smoothing",
    name: "Camera smoothing and look-ahead",
    area: "game",
    group,
    aka: ["Camera lerp", "Camera damping", "Dead zone", "Look-ahead"],
    say: ["the camera follows with a little delay", "camera is glued to the player and feels stiff", "show more of where I'm going"],
    is: "The camera eases toward the player instead of sticking to them. Look-ahead shifts the view toward where they're heading.",
    build: "Camera2D position_smoothing_enabled with drag margins as the dead zone. By hand: pos = lerp(pos, target, 1 - exp(-speed * delta)).",
    prompt: (k) => `Smooth the camera: each frame, ease its position toward the player at a speed of ${k.speed} per second, frame-rate independent (1 - exp(-speed * delta)). Aim ${k.ahead}px ahead of the player in the direction they're facing. Snap to whole pixels only when drawing, so pixel art doesn't shimmer.`,
    knobs: {
      speed: { label: "Follow speed", value: 4, min: 0.5, max: 25, step: 0.5 },
      ahead: { label: "Look-ahead", value: 40, min: 0, max: 110, step: 5, unit: "px" },
    },
    len: 5200,
    poster: 900,
    near: [["screen-shake", "Added on top of the follow position."], ["parallax-layers", "What the layers do when this camera moves."]],
    draw(g, t, k) {
      const at = (ms: number) => (ms < 2600 ? 420 * seg(ms, 400, 1500, easeInOut) : 420 * (1 - seg(ms, 3000, 1500, easeInOut)));
      const face = (ms: number) => (ms < 400 ? -1 : ms < 3000 ? 1 : -1);
      let cam = -k.ahead!;
      for (let ms = 0; ms < t; ms += 10) cam = lerp(cam, at(ms) + face(ms) * k.ahead!, 1 - Math.exp(-k.speed! / 100));
      g.fill(C.night);
      g.group({ x: 160 - cam }, () => {
        for (let i = -4; i < 14; i++) g.box(i * 60 + 10, 90 - rnd(i + 9) * 40, 34, 200, 2, C.dusk);
        g.box(-400, 160, 1300, 60, 0, C.soil);
        g.box(-400, 160, 1300, 4, 0, C.moss);
        const v = Math.abs(at(t + 10) - at(t - 10));
        g.hero(at(t), 160, { face: face(t), step: v > 0.4 ? t / 50 : 0 });
      });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => g.path([[160 + a! * 26, 128 + b! * 38], [160 + a! * 38, 128 + b! * 38], [160 + a! * 38, 128 + b! * 26]].slice(0, 3), C.hot, 2.5));
      g.dot(160, 128, 2.5, C.hot);
    },
  },
  {
    id: "parallax-layers",
    name: "Parallax layers",
    area: "game",
    group,
    aka: ["Multiplane background", "Parallax background"],
    say: ["mountains move slower than the trees", "background has depth when I walk", "far things barely move"],
    is: "The background is cut into layers, and each moves at a fraction of the camera's speed. The farther the layer, the smaller the fraction.",
    build: "Parallax2D with a scroll_scale per layer in Godot. 0 is fixed, 1 moves with the world.",
    prompt: (k) => `Split the background into 4 parallax layers with scroll scales from ${k.far} (sky and far skyline) up to 1 (the playable ground), and repeat each one horizontally without a visible jump. Farther layers are paler and less detailed.`,
    knobs: { far: { label: "Farthest layer", value: 0.1, min: 0, max: 1, step: 0.05, unit: "x" } },
    len: 16000,
    poster: 1500,
    near: [["parallax-scroll", "The web version: driven by scrolling."], ["camera-smoothing", "Decides how the camera itself moves."]],
    draw(g, t, k) {
      g.fill("#233657");
      g.dot(240, 48, 18, C.lamp);
      const cam = (t / 16000) * 3840;
      ["#4a638b", "#334e78", "#367dab"].forEach((c, layer) => {
        const f = lerp(k.far!, 1, layer / 3);
        const n = 6;
        const w = 80;
        // Whole repeats per loop, so the loop point is invisible at any slider value.
        const off = ((t / 16000) * Math.round((3840 * f) / (n * w)) * n * w) % (n * w);
        for (let i = -1; i < 12; i++) {
          const id = ((i % n) + n) % n;
          const h = [50, 40, 34][layer]! + rnd(id + layer * 11) * [60, 46, 26][layer]!;
          const x = i * w - off;
          if (layer < 2) g.box(x, 160 - h, 52, h + 10, 2, c);
          else [0, 1].forEach((j) => g.dot(x + 20 + j * 30, 158 - h * 0.3 * j, 20, c));
        }
      });
      g.box(0, 160, W, 40, 0, C.night);
      for (let i = 0; i < 10; i++) g.box(i * 40 - (cam % 40), 172, 20, 4, 1, C.dusk);
      g.hero(130, 160, { step: t / 55 });
    },
  },
  {
    id: "iris-wipe",
    name: "Iris wipe",
    area: "game",
    group,
    aka: ["Circle transition", "Iris out, iris in", "Looney Tunes ending"],
    say: ["black circle closes around the character", "the screen closes into a hole and opens in the next level", "old cartoon ending"],
    is: "A circle closes on a point until the screen is black, then opens on the next scene.",
    build: "A full-screen ColorRect whose shader discards pixels inside a radius. clip-path: circle() on the web.",
    prompt: (k) => `Use an iris wipe between scenes: a black overlay with a circular hole centered on the player closes over ${k.dur}ms, holds black for 150ms while the scene loads, then opens on the player's new position. Pause briefly when the hole is just around the player.`,
    knobs: { dur: { label: "Close", value: 700, min: 200, max: 2000, step: 50, unit: "ms" } },
    len: (k) => k.dur! * 2 + 1500,
    poster: 780,
    near: [["wipe-reveal", "A straight edge, usually over one element."]],
    draw(g, t, k) {
      const d = k.dur!;
      const next = t > 500 + d + 75;
      const x = next ? 230 : 100;
      g.field();
      if (next) {
        g.fill("#265992");
        g.box(0, 160, W, 40, 0, C.night);
        g.dot(80, 60, 22, C.lamp);
      } else [30, 180, 250].forEach((bx, i) => g.box(bx, 80 - i * 12, 40, 80 + i * 12, 2, C.dusk));
      g.hero(x, 160, { face: next ? -1 : 1 });
      const r = next ? 280 * seg(t, 650 + d, d, easeIn) : lerp(280, 0, seg(t, 500, d, easeOut));
      const c = g.c;
      c.globalAlpha = 1;
      c.fillStyle = "#080e1a";
      c.beginPath();
      c.rect(-10, -10, W + 20, H + 20);
      c.arc(x, 138, Math.max(0, r), 0, Math.PI * 2, true);
      c.fill();
      if (r > 1 && r < 270) g.frame(x - r, 138 - r, r * 2, r * 2, r, C.hot, 3);
    },
  },
  {
    id: "lit-sprites",
    name: "Sprites that receive light",
    area: "game",
    group,
    aka: ["Lit vs unlit sprites", "Light mask", "Normal-mapped sprites", "Light receivers"],
    say: ["the floor is bright but the objects stay dark", "things next to the lamp don't seem affected by the light", "base of the tree is much darker than the ground, too much contrast", "objects look pasted on top of the scene"],
    is: "A lamp has to light the things around it as well as the floor. When only the ground gets brighter, everything standing on it turns into a dark cutout.",
    build: "PointLight2D with the objects included in its item_cull_mask, and normal maps so the side facing the lamp is brighter. Lower the energy where several lights overlap on the ground.",
    prompt: (k) => `The lamps light the ground but not the objects on it, so the contrast at their base is too strong. Make every sprite near a lamp receive its light: include it in the light's mask, brighten the side facing the lamp at about ${Math.round(k.amt! * 100)}% of the ground's intensity, and use the lamp's warm color with the same falloff. Then lower the ground light where pools overlap. Keep unlit areas dark.`,
    knobs: { amt: { label: "Light on objects", value: 0.8, min: 0, max: 1, step: 0.05 } },
    len: 5000,
    poster: 3400,
    from: "If the light reaches a tree but the other objects look unchanged, check their materials.",
    near: [["contact-shadow", "The object looks like it floats, whatever the light."], ["bloom", "The lamp itself glows. Nothing else is lit."]],
    draw(g, t, k) {
      const v = k.amt! * seg(t, 1600, 700, easeInOut) * (1 - seg(t, 4500, 450, easeInOut));
      g.fill("#0b1225");
      g.box(0, 150, W, 50, 0, "#1e2941");
      const f = 1 + 0.03 * Math.sin(t / 110);
      g.clip(0, 150, W, 50, 0, () => g.glow(160, 164, 150 * f, C.lamp, 0.95, 0.3));
      const lit = (x: number) => v * clamp(1 - Math.abs(x - 160) / 170);
      const dark = "#10192b";
      const shade = (x: number, w: number) => {
        const s = g.c.createLinearGradient(x, 0, x + w, 0);
        const l = lit(x + w / 2);
        const [near, far] = [mix(dark, "#e79a5c", l), mix(dark, "#555667", l)];
        s.addColorStop(0, x > 160 ? near : far);
        s.addColorStop(1, x > 160 ? far : near);
        return s;
      };
      g.poly([[46, 168], [56, 152], [56, 40], [84, 40], [84, 152], [96, 168]], dark);
      g.c.fillStyle = shade(46, 50);
      g.c.fill();
      [[40, 34, 32], [98, 36, 30], [70, 14, 36]].forEach(([x, y, r]) => g.dot(x!, y!, r!, mix(C.night, "#597572", lit(x!) * 0.7)));
      g.box(208, 142, 62, 7, 2, shade(208, 62));
      g.box(212, 149, 6, 20, 1, shade(208, 62));
      g.box(260, 149, 6, 20, 1, shade(208, 62));
      g.hero(236, 143, { color: mix(dark, "#ffc9a0", lit(236)), face: -1 });
      g.box(158, 84, 4, 82, 1, C.night);
      g.glow(160, 78, 46, C.lamp, 0.55);
      g.box(150, 66, 20, 22, 5, C.lamp);
      g.text(v > 0.1 ? "Floor and objects lit" : "Only the floor lit", 160, 188, 12, C.night, "center", 700);
    },
  },
  {
    id: "contact-shadow",
    name: "Contact shadow",
    area: "game",
    group,
    aka: ["Blob shadow", "Drop shadow", "Grounding shadow", "Ambient occlusion"],
    say: ["things look like they're floating", "shadows are ugly and too heavy", "can't tell how high the character is", "object doesn't feel like it's on the ground"],
    is: "A small soft shadow right where the object meets the ground. It anchors the object, and in a jump it shows where the character will land.",
    build: "A soft ellipse sprite under the feet, kept on the ground. It shrinks and fades as the height grows.",
    prompt: (k) => `Give every standing object a contact shadow: a soft dark ellipse at its base, about 90% of its width, at ${k.dark}% opacity, tinted with the ground color rather than pure black. For jumping characters, keep it on the ground, and shrink and fade it as they rise. Small plants get a very light one, never a solid silhouette.`,
    knobs: { dark: { label: "Opacity", value: 60, min: 0, max: 100, step: 5, unit: "%" } },
    len: 3000,
    poster: 900,
    from: "A flower can look like a rock when it casts a solid, boulder-shaped shadow.",
    near: [["dappled-light", "The shadow of leaves, with holes of light in it."], ["lit-sprites", "The object is too dark, not floating."]],
    draw(g, t, k) {
      g.fill("#567974");
      for (let i = 0; i < 16; i++) g.box(rnd(i) * 310, rnd(i + 50) * 190, 8, 3, 1, "#688d85");
      const u = clamp((t - 700) / 900);
      const y = 4 * u * (1 - u) * 70;
      const a = k.dark! / 100;
      const blob = (x: number, by: number, r: number, s: number) => g.group({ a: a * s }, () => {
        g.oval(x, by, r, r * 0.36, "#172d3a");
        g.group({ a: 0.4 }, () => g.oval(x, by, r * 1.25, r * 0.48, "#172d3a"));
      });
      blob(76, 142, 30, 1);
      g.box(50, 92, 52, 50, 4, C.lamp);
      g.box(57, 99, 38, 36, 2, "#d99a3c");
      blob(186, 142, 17 * (1 - y / 130), 1 - y / 110);
      g.hero(186, 142 - y, { sx: 1.3, sy: 1.3 });
      blob(268, 142, 14, 0.55);
      g.path([[268, 142], [268, 122]], "#24374a", 3);
      [0, 1, 2, 3, 4].forEach((i) => g.dot(268 + Math.cos(i * 1.257) * 6, 116 + Math.sin(i * 1.257) * 6, 5, C.hot));
      g.dot(268, 116, 3.5, C.lamp);
    },
  },
  {
    id: "dappled-light",
    name: "Dappled light",
    area: "game",
    group,
    aka: ["Light cookie", "Gobo", "Leaf shadow", "Canopy light"],
    say: ["spots of sun through the leaves", "tree shadow is too solid", "holes of light moving on the ground under the tree"],
    is: "Sunlight broken up by leaves. The shadow has soft holes of light that drift with the wind.",
    build: "A light with a leaf-pattern texture, called a cookie, or a shadow sprite with holes. Two noise layers sliding at different speeds give the movement.",
    prompt: (k) => `Replace the solid tree shadow with dappled light: cover about ${k.gaps}% of the shadow with soft round gaps of sunlight in varied sizes, drifting slowly and slightly out of step as the wind moves the canopy. Soft edges, and a warmer light inside the gaps than in the open sun.`,
    knobs: { gaps: { label: "Gaps", value: 45, min: 0, max: 90, step: 5, unit: "%" } },
    len: 8000,
    poster: 1000,
    near: [["contact-shadow", "The small dark spot at the base."], ["wind-sway", "Moves the leaves themselves."]],
    draw(g, t, k) {
      const w = (t / 8000) * Math.PI * 2;
      g.fill("#94b6a2");
      for (let i = 0; i < 26; i++) g.box(rnd(i) * 310, rnd(i + 50) * 195, 7, 2.5, 1, "#81a38e");
      const shade: [number, number, number][] = [[170, 112, 64], [112, 124, 44], [234, 120, 48], [176, 146, 46], [140, 92, 40], [214, 90, 36]];
      shade.forEach(([x, y, r]) => g.oval(x + Math.sin(w * 2) * 3, y, r, r * 0.66, "#345465"));
      const n = Math.round((k.gaps! / 90) * 58);
      for (let i = 0; i < n; i++) {
        const a = rnd(i + 3) * 6.283;
        const d = Math.sqrt(rnd(i + 200));
        const x = 172 + Math.cos(a) * d * 96 + Math.sin(w * 2 + i) * 4 + Math.sin(w * 5 + i * 2) * 1.5;
        const y = 116 + Math.sin(a) * d * 46 + Math.cos(w * 3 + i) * 2;
        const r = 4 + rnd(i + 70) * 8;
        g.group({ a: 0.55 + 0.35 * Math.sin(w * 4 + i * 1.7) }, () => {
          g.oval(x, y, r * 1.3, r * 0.85, "#ebc691");
          g.oval(x, y, r * 0.85, r * 0.55, "#ffd9b0");
        });
      }
      g.poly([[148, 118], [160, 100], [161, -10], [185, -10], [186, 100], [200, 118]], "#2e3946");
      g.hero(92, 142);
    },
  },
  {
    id: "bloom",
    name: "Bloom",
    area: "game",
    group,
    aka: ["Glow", "Light bleed", "Neon glow"],
    say: ["neon sign that glows around it", "bright things spill light", "make it shine without looking blurry"],
    is: "Light from very bright pixels spills softly over what's around them, the way a camera sees a neon sign at night.",
    build: "HDR 2D on, and a WorldEnvironment with background mode Canvas and glow_enabled. Colors above 1.0 bloom. Set its canvas max layer below the UI's layer, or the UI glows too. Spread comes from the glow levels, not from pixels.",
    prompt: (k) => `Add bloom to the bright elements only (neon, lamps, projectiles): keep their core nearly white, let the halo carry the color with a radius of about ${k.radius}px at ${Math.round(k.power! * 100)}% strength, and leave everything below the brightness threshold untouched. The UI and the ground must stay sharp.`,
    knobs: {
      power: { label: "Strength", value: 0.7, min: 0, max: 1, step: 0.05 },
      radius: { label: "Radius", value: 70, min: 10, max: 140, step: 5, unit: "px" },
    },
    len: 4000,
    poster: 1200,
    near: [["lit-sprites", "Bloom lights nothing. It only spreads what's already bright."]],
    draw(g, t, k) {
      g.fill("#0b1225");
      for (let r = 0; r < 7; r++) for (let i = -1; i < 8; i++) g.box(i * 46 + (r % 2) * 23, r * 30, 43, 27, 2, C.night);
      const on = t < 90 || (t > 160 && t < 210) || t > 330 ? 1 : 0.15;
      const breathe = 1 + 0.05 * Math.sin((t / 4000) * Math.PI * 4);
      const heart = Array.from({ length: 49 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2;
        return [160 + 3.7 * 16 * Math.sin(a) ** 3, 94 - 3.7 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
      });
      g.blend("lighter", () => heart.filter((_, i) => i % 4 === 0).forEach(([x, y]) => g.glow(x!, y!, k.radius! * breathe, C.hot, k.power! * 0.24 * on)));
      g.path(heart, on === 1 ? C.hot : "#225175", 8);
      g.path(heart, on === 1 ? "#defaff" : "#436789", 3.5);
    },
  },
  {
    id: "dissolve",
    name: "Dissolve",
    area: "game",
    group,
    aka: ["Noise dissolve", "Burn away", "Disintegrate"],
    say: ["enemy burns away when it dies", "breaks into pixels and vanishes", "disappears in patches with a glowing edge"],
    is: "The sprite vanishes in irregular patches, usually with a bright edge along the line that's eating it.",
    build: "A shader that compares a noise texture with a threshold and discards pixels below it. Pixels just above it get the edge color.",
    prompt: (k) => `Kill enemies with a noise dissolve: a shader samples a noise texture and discards pixels as the threshold goes from 0 to 1 over ${k.dur}ms, with a bright edge about 2 pixels wide along the boundary. Snap the noise to the sprite's pixel grid. Turn off collision when it starts.`,
    knobs: { dur: { label: "Duration", value: 1100, min: 300, max: 3000, step: 100, unit: "ms" } },
    len: (k) => k.dur! + 1500,
    poster: 1100,
    near: [["particle-burst", "Pieces fly away. A dissolve stays in place."], ["crossfade", "Fades evenly, with no pattern."]],
    draw(g, t, k) {
      g.field();
      const v = seg(t, 600, k.dur!) * 1.25 - 0.1;
      const back = seg(t, k.dur! + 1100, 300);
      const px = 5;
      for (let y = 0; y < 20; y++)
        for (let x = 0; x < 24; x++) {
          const dx = (x - 11.5) / 12;
          const dy = (y - 14) / 14;
          if (y < 14 ? dx * dx + dy * dy > 1 : Math.abs(dx) > 1) continue;
          const eye = y > 8 && y < 13 && ((x > 5 && x < 9) || (x > 13 && x < 17));
          const patch = Math.sin(x * 0.7 + 1) * Math.sin(y * 0.6 + 2) * 0.25 + Math.sin(x * 0.31 - y * 0.43) * 0.2;
          const n = clamp(0.5 + patch + (rnd(x + y * 31) - 0.5) * 0.35);
          if (n < v) {
            if (back) g.group({ a: back }, () => g.box(100 + x * px, 60 + y * px, px + 0.3, px + 0.3, 0, eye ? C.night : C.moss));
            continue;
          }
          g.box(100 + x * px, 60 + y * px, px + 0.3, px + 0.3, 0, n < v + 0.09 && v > 0 ? (n < v + 0.04 ? C.lamp : C.hot) : eye ? C.night : C.moss);
        }
    },
  },
  {
    id: "y-sort",
    name: "Y-sorting",
    area: "game",
    group,
    aka: ["Depth sorting", "Draw order", "Z-order by position"],
    say: ["the player walks over the tree instead of behind it", "character appears on top of things he should be behind", "layers are in the wrong order"],
    is: "In a top-down game, whatever stands lower on the screen is drawn in front. So the player passes behind a tree when above its base, and in front when below it.",
    build: "y_sort_enabled on the parent node in Godot, with every sprite's origin at its feet.",
    prompt: () => `Turn on Y-sorting for the world: draw characters, trees and props in order of the y position of their base, so the player goes behind a tree when above its trunk and in front when below. Put every sprite's origin at its feet, not its center, and split tall objects like arches into two parts.`,
    knobs: { on: { label: "Y-sorting", value: 1, toggle: true } },
    len: 4600,
    poster: 400,
    near: [["contact-shadow", "Shows where the base is, which is what gets sorted."]],
    draw(g, t, k) {
      g.fill("#567974");
      for (let i = 0; i < 18; i++) g.box(rnd(i) * 310, rnd(i + 50) * 190, 8, 3, 1, "#688d85");
      const a = (t / 4600) * Math.PI * 2 - Math.PI / 2;
      const x = 160 + Math.cos(a) * 78;
      const y = 142 + Math.sin(a) * 32;
      g.group({ a: 0.4 }, () => {
        g.oval(160, 144, 34, 11, "#172d3a");
        g.oval(x, y, 13, 5, "#172d3a");
      });
      const dashes = Array.from({ length: 7 }, (_, i) => 60 + i * 30);
      dashes.forEach((dx) => g.box(dx, 141, 16, 2, 1, C.bone));
      const player = () => g.hero(x, y, { color: C.hot, step: t / 60, face: Math.sin(a) < 0 ? 1 : -1 });
      const trunk = () => tree(g, 160, 144, "#24374a", "#305565");
      if (k.on && y < 144) (player(), trunk());
      else (trunk(), player());
    },
  },
  {
    id: "wind-sway",
    name: "Wind sway",
    area: "game",
    group,
    aka: ["Vertex sway", "Grass shader", "Gusts"],
    say: ["grass moves with the wind", "a wave passes through the field", "plants feel alive"],
    is: "Plants bend from the root, with the tip moving most. A shared wave travels across the field, so you see gusts pass instead of each plant wiggling alone.",
    build: "A vertex shader that offsets x by a sine of time and world position, multiplied by height above the root.",
    prompt: (k) => `Add wind sway to grass and plants with a vertex shader: offset x by layered sine waves of time and world x, multiplied by height so the roots stay fixed and the tips move up to ${k.amt}px. Gusts travel across the field from west to east. Use one global wind value so everything reacts together.`,
    knobs: { amt: { label: "Strength", value: 16, min: 0, max: 45, step: 1, unit: "px" } },
    len: 6000,
    poster: 1500,
    near: [["follow-through", "Moved by the character's own motion."], ["idle-breathing", "Comes from inside, each at its own pace."]],
    draw(g, t, k) {
      g.fill("#233657");
      g.dot(250, 46, 18, C.lamp);
      g.box(0, 168, W, 40, 0, C.night);
      const w = (t / 6000) * Math.PI * 2;
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < 46; i++) {
          const x = i * 7.2 + rnd(i + row * 60) * 6;
          const h = 34 + rnd(i + row * 80) * 34 - row * 6;
          const gust = 0.5 + 0.5 * Math.sin(x * 0.022 - w * 3);
          const b = k.amt! * (gust ** 2 + 0.16 * Math.sin(w * 9 + i));
          const base = 174 + row * 12;
          g.poly([[x - 2.5, base], [x + b * 0.35 - 1.5, base - h * 0.55], [x + b, base - h + b * b * 0.012], [x + b * 0.35 + 2, base - h * 0.55], [x + 2.5, base]], row ? C.hot : "#347897");
        }
    },
  },
  {
    id: "item-magnet",
    name: "Item magnet",
    area: "game",
    group,
    aka: ["Pickup vacuum", "Loot attraction", "Auto-collect"],
    say: ["coins fly to me when I get close", "items get sucked into the player", "loot pops out and then comes to me"],
    is: "Loot pops out, rests for a moment, then speeds toward the player once they're near.",
    build: "An Area2D as the radius. Each item accelerates toward the player, so it always catches up.",
    prompt: (k) => `Add an item magnet: drops pop out in a small arc and rest for 300ms, then any item within ${k.reach}px of the player accelerates toward them, slow at first and very fast at the end, and is collected on contact with a small pop and a sound that rises in pitch with each item in a row.`,
    knobs: { reach: { label: "Reach", value: 85, min: 20, max: 170, step: 5, unit: "px" } },
    len: 3600,
    poster: 1480,
    near: [["magnetic-button", "The UI version: a button leans toward the cursor."]],
    draw(g, t, k) {
      g.field();
      const px = (ms: number) => lerp(40, 262, seg(ms, 900, 1700));
      const x = px(t);
      g.group({ a: 0.5 }, () => g.frame(x - k.reach!, 140 - k.reach!, k.reach! * 2, k.reach! * 2, k.reach!, C.moss, 1.5));
      let got = 0;
      for (let i = 0; i < 7; i++) {
        const rest = 150 + i * 20;
        const pop = seg(t, 200, 420);
        let cx = lerp(210, rest, pop);
        let cy = 152 - Math.sin(pop * Math.PI) * (40 + rnd(i) * 30);
        const near = 900 + ((rest - k.reach! - 40) / 222) * 1700;
        const go = Math.max(920 + i * 10, near);
        const pull = seg(t, go, 330, easeIn);
        if (pull >= 1) {
          got = Math.max(got, 1 - (t - go - 330) / 160);
          continue;
        }
        cx = lerp(cx, x, pull);
        cy = lerp(cy, 136, pull);
        g.dot(cx, cy, 6.5, C.hot);
        g.dot(cx - 1.5, cy - 1.5, 2.5, "#c4eaff");
      }
      g.hero(x, 160, { step: t > 900 && t < 2600 ? t / 48 : 0, sx: 1 + 0.12 * clamp(got), sy: 1 + 0.12 * clamp(got) });
    },
  },
  {
    id: "color-grading",
    name: "Color grading",
    area: "game",
    group,
    aka: ["Day and night tint", "CanvasModulate", "Color script", "LUT"],
    say: ["everything gets orange in the evening", "the mood of the whole scene changes", "make night feel like night without just making it dark"],
    is: "One color treatment over the whole scene that sets its mood and time of day. Good nights shift toward a hue, they don't only get darker.",
    build: "CanvasModulate with a Gradient sampled by the time of day in Godot. A LUT or Environment adjustments for finer control.",
    prompt: (k) => `Grade the scene by time of day: multiply the whole world (not the UI) by a color sampled from a gradient with stops for dawn, noon, golden hour and night, blended smoothly, at ${k.amt}% strength. Shift the hue as well as the brightness, and leave lamps and windows out of it so they stand out at night.`,
    knobs: { amt: { label: "Strength", value: 100, min: 0, max: 100, step: 5, unit: "%" } },
    len: 9000,
    poster: 5200,
    near: [["lit-sprites", "Local light from one lamp, not a global tint."]],
    draw(g, t, k) {
      const u = t / 9000;
      g.fill("#cae2f8");
      g.poly([[-20, 160], [70, 74], [170, 160]], "#9ab5cf");
      g.poly([[110, 160], [230, 56], [350, 160]], "#7396b2");
      g.box(0, 156, W, 50, 0, "#668a7d");
      g.box(180, 100, 84, 58, 3, "#f6e3d8");
      g.poly([[170, 102], [222, 68], [274, 102]], "#3158ce");
      tree(g, 80, 160, C.soil, "#336960");
      const stops: [number, string][] = [[0, "#ffc0b8"], [0.2, "#ffffff"], [0.45, "#ffffff"], [0.62, "#ff9a5c"], [0.76, "#4a3a9a"], [0.92, "#4a3a9a"], [1, "#ffc0b8"]];
      const i = Math.max(0, stops.findIndex(([at]) => at >= u) - 1);
      const [a, b] = [stops[i]!, stops[i + 1]!];
      const tint = mix("#ffffff", mix(a[1], b[1], (u - a[0]) / (b[0] - a[0])), k.amt! / 100);
      g.blend("multiply", () => g.fill(tint));
      const night = clamp(1 - Math.abs(u - 0.84) / 0.13) ** 0.5 || 0;
      g.group({ a: 0.25 + 0.75 * night }, () => {
        g.box(196, 116, 18, 16, 2, C.lamp);
        g.box(232, 116, 18, 16, 2, C.lamp);
      });
      g.glow(223, 124, 70, C.lamp, 0.45 * night);
      g.box(20, 14, 280, 4, 2, "#ffffff");
      g.dot(20 + 280 * u, 16, 6, C.hot);
    },
  },
  {
    id: "cast-shadow",
    name: "Dynamic cast shadow",
    area: "game",
    group,
    aka: ["Real-time shadows", "2D light occlusion", "Projected shadow"],
    say: ["my shadow should swing around when I pass the lamp", "the fence should block the light", "long shadow on the other side of the torch"],
    is: "An object blocks a light and leaves a dark shape behind it. The shape turns and stretches as the light or the object moves.",
    build: "shadow_enabled on PointLight2D and a LightOccluder2D on every blocker. In a top-down game, occlude only the footprint, not the whole sprite.",
    prompt: () => "Turn on real cast shadows: enable shadows on the PointLight2D and give each solid prop a LightOccluder2D shaped like its base, not its full sprite. Shadows point away from the light and rotate as it moves. Soften the edge slightly, tint them with the ambient color instead of pure black, and limit how many lights cast shadows at once.",
    knobs: { orbit: { label: "Light distance", value: 82, min: 50, max: 120, step: 2, unit: "px" } },
    len: 5000,
    poster: 700,
    near: [["contact-shadow", "A soft blob under the feet that ignores where the light is."], ["lit-sprites", "How the light falls on the object itself."]],
    draw(g, t, k) {
      g.fill(C.soil);
      const a = (t / 5000) * Math.PI * 2 + 2.6;
      const lx = 160 + Math.cos(a) * k.orbit!;
      const ly = 100 + Math.sin(a) * k.orbit! * 0.72;
      g.glow(lx, ly, 175, "#ffc861", 0.75);
      const s = 21;
      const pts = [[160 - s, 100 - s], [160 + s, 100 - s], [160 + s, 100 + s], [160 - s, 100 + s]] as const;
      const far = ([x, y]: readonly [number, number]) => [x + (x - lx) * 9, y + (y - ly) * 9];
      g.group({ a: 0.92 }, () => pts.forEach((p, i) => {
        const q = pts[(i + 1) % 4]!;
        g.poly([[...p], far(p), far(q), [...q]], C.night);
      }));
      g.box(160 - s, 100 - s, s * 2, s * 2, 3, C.hot);
      g.path([[160 - s + 6, 100 - s + 6], [160 + s - 6, 100 + s - 6]], C.bone, 3);
      g.path([[160 + s - 6, 100 - s + 6], [160 - s + 6, 100 + s - 6]], C.bone, 3);
      g.dot(lx, ly, 8, C.lamp);
      g.dot(lx, ly, 4, "#fff");
    },
  },
  {
    id: "sprite-outline",
    name: "Sprite outline",
    area: "game",
    group,
    aka: ["Selection outline", "Interactable highlight", "Outline shader"],
    say: ["white border around the thing I can pick up", "highlight the crop I'm facing", "pixel outline that follows its exact shape"],
    is: "A thin, crisp line around the exact silhouette of a sprite, showing that it is selected or can be used.",
    build: "A canvas_item shader that colors a transparent pixel if any neighbour, one TEXTURE_PIXEL_SIZE away, is opaque. The sprite needs a pixel or two of empty margin.",
    prompt: (k) => `Highlight what the player can interact with using a sprite outline: a ${k.width}px solid line in pixel-art pixels, following the exact silhouette, drawn by a shader on the sprite and not by scaling a copy. Only the nearest object in range has it. It appears instantly. Leave transparent margin in the texture so the line isn't cut off.`,
    knobs: { width: { label: "Width", value: 2, min: 1, max: 5, step: 1, unit: "px" } },
    len: 4200,
    poster: 1900,
    near: [["bloom", "A soft glow, only from bright pixels."], ["hit-flash", "Fills the inside instead of the edge."]],
    draw(g, t, k) {
      g.field(150);
      const px = 76 + 168 * (0.5 - 0.5 * Math.cos((t / 4200) * Math.PI * 2));
      const props: [number, (c?: string) => void][] = [
        [76, (c) => { g.box(73, 116, 6, 34, 0, c ?? C.moss); g.box(60, 104, 16, 10, 5, c ?? C.moss); g.box(76, 96, 18, 11, 5, c ?? C.moss); g.dot(76, 92, 10, c ?? C.lamp); }],
        [160, (c) => { g.box(136, 118, 48, 32, 3, c ?? "#a4604a"); g.box(134, 106, 52, 16, 6, c ?? "#c47a58"); if (!c) g.box(156, 116, 8, 10, 1, C.lamp); }],
        [244, (c) => { g.box(230, 122, 28, 28, 7, c ?? C.moss); g.box(235, 112, 18, 12, 3, c ?? C.moss); g.box(232, 106, 24, 8, 3, c ?? C.bone); }],
      ];
      props.forEach(([x, draw]) => {
        const on = Math.abs(px - x) < 42;
        if (on) for (let i = 0; i < 12; i++) g.group({ x: Math.cos((i / 12) * Math.PI * 2) * k.width! * 1.6, y: Math.sin((i / 12) * Math.PI * 2) * k.width! * 1.6 }, () => draw(C.hot));
        draw();
      });
      g.zoom(1.15, px, 188, () => g.hero(px, 188, { step: t / 70, face: t < 2100 ? 1 : -1 }));
    },
  },
  {
    id: "palette-cycling",
    name: "Palette cycling",
    area: "game",
    group,
    aka: ["Color cycling", "Palette rotation", "Palette animation"],
    say: ["the river flows but the picture doesn't change", "old pixel-art waterfall effect", "colors move along without redrawing"],
    is: "The drawing never changes. Only the list of colors rotates, so each band takes its neighbour's color and the water seems to flow.",
    build: "Store color indexes in a nearest-filtered texture, and offset them in a shader with floor(time / step) before looking up the palette.",
    prompt: (k) => `Animate this water with palette cycling: draw it once with ${k.colors} reserved colors in ordered bands along the flow, then rotate those colors one position every ${k.step}ms in a shader. Every other color stays fixed. Move in whole steps with no blending between them, to keep the pixel-art look.`,
    knobs: { step: { label: "Time per step", value: 140, min: 40, max: 500, step: 10, unit: "ms" }, colors: { label: "Colors", value: 5, min: 3, max: 8, step: 1 } },
    len: (k) => k.step! * k.colors! * 5,
    poster: 100,
    near: [["color-grading", "Tints the whole scene."], ["wind-sway", "Actually moves the shapes."]],
    draw(g, t, k) {
      g.fill(C.dusk);
      const n = k.colors!;
      const off = Math.floor(t / k.step!);
      const color = (i: number) => {
        const u = (((i - off) % n) + n) % n / (n - 1);
        return mix("#215790", "#b3efff", u);
      };
      g.box(84, 0, 152, 152, 0, C.soil);
      for (let col = 0; col < 13; col++)
        for (let y = 0; y < 14; y++) g.box(95 + col * 10, y * 11, 10, 11, 0, color(y + Math.floor(rnd(col * 5) * 6)));
      g.box(0, 152, 320, 48, 0, C.night);
      for (let x = 0; x < 16; x++) for (let y = 0; y < 3; y++) if (rnd(x * 3 + y) > 0.25) g.box(x * 20, 156 + y * 11, 20, 5, 0, color(Math.abs(x - 7.5) + y));
      for (let i = 0; i < n; i++) g.box(268, 20 + i * 16, 14, 14, 2, color(i));
      g.text("palette", 275, 32 + n * 16, 11, C.bone, "center");
    },
  },
  {
    id: "autotiling",
    name: "Autotiling",
    area: "game",
    group,
    aka: ["Terrain tiles", "Bitmask tiling", "Rule tiles"],
    say: ["when I place dirt next to dirt the border disappears", "fence turns the corner by itself", "paint a river and the banks appear alone"],
    is: "Each tile looks at its neighbours and picks the matching drawing, so edges, corners and junctions join up without choosing them by hand.",
    build: "A terrain set with peering bits in the TileSet, painted by TileMapLayer.set_cells_terrain_connect().",
    prompt: () => "Set up autotiling for this terrain in Godot 4: create a terrain set in the TileSet, assign the peering bits for edges, outer corners and inner corners, and place tiles with set_cells_terrain_connect() so neighbours update on their own. List any combination missing from the tilesheet, and don't pick tiles by hand in code.",
    knobs: { step: { label: "Between tiles", value: 330, min: 100, max: 800, step: 10, unit: "ms" } },
    len: (k) => 400 + k.step! * 10 + 1200,
    poster: 3500,
    near: [["y-sort", "Which object is in front, not which tile is drawn."], ["dappled-light", "Another way to hide the repetition of tiles."]],
    draw(g, t, k) {
      const S = 32;
      g.fill("#436e68");
      for (let x = 0; x < 10; x++) for (let y = 0; y < 7; y++) if ((x + y) % 2) g.box(x * S, y * S - 12, S, S, 0, "#3f6661");
      const path = [[2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [5, 3], [6, 3], [7, 3], [6, 2], [6, 4]];
      const placed = Math.min(path.length, Math.floor((t - 400) / k.step!) + 1);
      const has = (x: number, y: number) => path.slice(0, Math.max(0, placed)).some(([a, b]) => a === x && b === y);
      path.slice(0, Math.max(0, placed)).forEach(([x, y]) => {
        const X = x! * S;
        const Y = y! * S - 12;
        g.box(X, Y, S, S, 0, "#d9a37e");
        g.box(X + 9, Y + 12, 4, 3, 1, "#c48b67");
        g.box(X + 20, Y + 20, 4, 3, 1, "#c48b67");
      });
      path.slice(0, Math.max(0, placed)).forEach(([x, y]) => {
        const X = x! * S;
        const Y = y! * S - 12;
        if (!has(x!, y! - 1)) g.box(X, Y, S, 5, 0, C.hot);
        if (!has(x!, y! + 1)) g.box(X, Y + S - 5, S, 5, 0, C.hot);
        if (!has(x! - 1, y!)) g.box(X, Y, 5, S, 0, C.hot);
        if (!has(x! + 1, y!)) g.box(X + S - 5, Y, 5, S, 0, C.hot);
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const)
          if (has(x! + dx, y!) && has(x!, y! + dy) && !has(x! + dx, y! + dy)) g.box(dx < 0 ? X : X + S - 5, dy < 0 ? Y : Y + S - 5, 5, 5, 0, C.hot);
      });
      const now = path[Math.min(path.length - 1, Math.max(0, placed - 1))]!;
      if (placed > 0 && placed < path.length) g.cursor(now[0]! * S + 18, now[1]! * S + 6);
    },
  },
  {
    id: "fog-of-war",
    name: "Fog of war",
    area: "game",
    group,
    aka: ["Shroud", "Exploration fog", "Line of sight"],
    say: ["the map reveals as I walk", "rooms I already visited stay visible but darker", "hide enemies when I leave the room"],
    is: "The map has three states: never seen is black, seen before is dim, in view right now is bright. Moving things are only shown while they are in view.",
    build: "Two sets of cells, visible and explored, updated when the player changes cell. Shadowcasting finds what is in sight. Draw it as one overlay.",
    prompt: (k) => `Add fog of war with three states: unexplored cells are black, explored ones are dimmed to 40%, cells currently in sight are fully lit. Sight reaches ${k.radius}px and walls block it. Remember terrain and chests after leaving, but hide enemies. Recompute only when the player enters a new cell, fade cells over 180ms, and save the explored set with the game.`,
    knobs: { radius: { label: "Sight", value: 58, min: 28, max: 100, step: 2, unit: "px" } },
    len: 5600,
    poster: 3300,
    near: [["iris-wipe", "A circle that closes for a scene change."], ["lit-sprites", "Darkness from lighting, which remembers nothing."]],
    draw(g, t, k) {
      const S = 16;
      const way = (ms: number): [number, number] => {
        const u = seg(ms, 300, 2600, easeInOut) - seg(ms, 3400, 1900, easeInOut);
        const d = clamp(u) * 330;
        return d < 190 ? [50 + d, 150] : [240, 150 - (d - 190) * 0.72];
      };
      const [px, py] = way(t);
      const seen = Array.from({ length: 24 }, (_, i) => way((Math.min(t, 2900) * i) / 23));
      const wall = (x: number, y: number) => x === 0 || y === 0 || x === 19 || y === 12 || (y === 7 && x < 12) || (x === 11 && y < 7 && y !== 3);
      g.fill("#000");
      for (let x = 0; x < 20; x++) for (let y = 0; y < 13; y++) {
        const cx = x * S + 8;
        const cy = y * S + 4;
        const r = k.radius!;
        const now = clamp((r - Math.hypot(cx - px, cy - py)) / 14 + 0.5);
        const before = Math.max(...seen.map(([a, b]) => clamp((r - Math.hypot(cx - a, cy - b)) / 14 + 0.5)));
        const a = Math.max(now, before * 0.36);
        if (a > 0.01) g.group({ a }, () => g.box(x * S, y * S - 4, S + 0.4, S + 0.4, 0, wall(x, y) ? C.moss : (x + y) % 2 ? C.soil : "#314764"));
      }
      const view = (x: number, y: number) => clamp((k.radius! - Math.hypot(x - px, y - py)) / 14 + 0.5);
      const chest = Math.max(view(272, 60), seen.some(([a, b]) => Math.hypot(272 - a, 60 - b) < k.radius!) ? 0.4 : 0);
      g.group({ a: chest }, () => { g.box(262, 52, 20, 15, 2, C.lamp); g.box(262, 57, 20, 2, 0, C.night); });
      g.group({ a: view(208, 48) }, () => g.zoom(0.7, 208, 56, () => g.slime(208, 56, { color: C.moss })));
      g.zoom(0.6, px, py + 8, () => g.hero(px, py + 8, { step: t < 2900 || (t > 3400 && t < 5300) ? t / 70 : 0, face: t > 3400 ? -1 : 1, color: C.hot }));
    },
  },
  {
    id: "group-framing",
    name: "Group framing",
    area: "game",
    group,
    aka: ["Multi-target camera", "Zoom to fit", "Dynamic zoom"],
    say: ["camera zooms out when the fighters move apart", "keep both players on the screen", "come closer again when they're together"],
    is: "The camera centers on everything that matters and zooms just enough to fit it all, with some margin.",
    build: "Merge the targets into a Rect2, put Camera2D at its center, and take the smaller of the width and height ratios as zoom. Clamp both ends.",
    prompt: (k) => `Make the camera frame all targets: center on the rectangle that contains them, plus ${k.pad}px of margin, and zoom so it fits, between 0.6x and 1.4x. Zoom out quickly, in about 200ms, so nobody leaves the screen, and zoom back in slowly, in about 800ms, so it doesn't pump. In pixel art, snap to whole zoom levels or render the world at a fixed size first.`,
    knobs: { pad: { label: "Margin", value: 40, min: 10, max: 80, step: 2, unit: "px" } },
    len: 5000,
    poster: 1900,
    near: [["camera-smoothing", "Follows one subject."], ["parallax-layers", "Depth when the camera moves."]],
    draw(g, t, k) {
      const far = 0.5 - 0.5 * Math.cos((t / 5000) * Math.PI * 2);
      const a = lerp(136, -30, far);
      const b = lerp(190, 330, far ** 1.3);
      const w = b - a + 40 + k.pad! * 2;
      const zoom = clamp(320 / w, 0.6, 2);
      const mid = (a + b) / 2;
      g.fill(C.night);
      g.group({ x: 160, y: 142, s: zoom }, () => g.group({ x: -mid, y: -142 }, () => {
        for (let i = -6; i < 14; i++) g.box(i * 44, 142 - 46 - rnd(i + 9) * 52, 30, 120, 2, C.dusk);
        g.box(-500, 142, 1400, 300, 0, C.soil);
        g.box(-500, 142, 1400, 4, 0, C.moss);
        g.hero(a, 142, { step: t / 75, face: t < 2500 ? -1 : 1 });
        g.hero(b, 142, { step: t / 75, face: t < 2500 ? 1 : -1, color: C.moss });
        g.frame(a - 14 - k.pad! * 0.5, 142 - 44 - k.pad! * 0.3, b - a + 28 + k.pad!, 52 + k.pad! * 0.4, 5, C.hot, 2 / zoom);
      }));
      g.text(`${zoom.toFixed(2)}x`, 304, 20, 15, C.bone, "right", 700);
    },
  },
];
