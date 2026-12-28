import type { Entry } from "../types.ts";
import { C } from "../pen.ts";
import { clamp, easeIn, easeInOut, easeOut, lerp, rnd, seg } from "../motion.ts";

const group = "Characters and controls";

export const body: Entry[] = [
  {
    id: "squash-stretch",
    name: "Squash and stretch",
    area: "game",
    group,
    aka: ["Squish", "Cartoon deformation"],
    say: ["it flattens when it lands", "stretches while falling", "looks like jelly instead of a rock"],
    is: "The shape stretches along its movement when fast and flattens on impact, while its volume stays the same: wider always means shorter.",
    build: "Tween scale from an origin at the feet. If y is s, then x is 1 / s.",
    prompt: (k) => `Add squash and stretch to the jump: stretch up to ${Math.round(k.amt! * 60)}% taller while moving fast, squash ${Math.round(k.amt! * 100)}% on landing, then settle with a quick spring. Preserve volume (scale.x = 1 / scale.y) and pivot at the feet. Visual only: the collision shape never changes.`,
    knobs: { amt: { label: "Amount", value: 0.35, min: 0, max: 0.7, step: 0.05 } },
    len: 1100,
    poster: 60,
    near: [["anticipation", "The crouch before a move. It often uses a squash."], ["spring", "Position overshoots. The shape doesn't change."]],
    draw(g, t, k) {
      g.field();
      const land = 220;
      const u = clamp((t - land) / (1100 - land));
      const y = t < land ? 0 : 4 * u * (1 - u) * 108;
      const speed = t < land ? 0 : Math.abs(1 - 2 * u);
      const sq = t < land ? 1 - k.amt! * Math.sin((t / land) * Math.PI) : 1 + k.amt! * 0.6 * speed ** 2 * Math.min(1, u * 8, (1 - u) * 8);
      g.oval(160, 163, 30 - y * 0.12, 4, C.night);
      g.group({ x: 160, y: 160 - y, sx: 1 / sq, sy: sq }, () => {
        g.dot(0, -24, 24, C.hot);
        g.dot(-7, -28, 3, C.night);
        g.dot(9, -28, 3, C.night);
      });
    },
  },
  {
    id: "anticipation",
    name: "Anticipation",
    area: "game",
    group,
    aka: ["Wind-up", "Startup frames"],
    say: ["it crouches before jumping", "pulls back before the punch", "a little preparation before the big move"],
    is: "A small movement the opposite way before the main action. It stores energy and tells the viewer what's coming.",
    build: "An extra pose before the action. Keep it to 2 to 4 frames for player moves so the controls don't feel late.",
    prompt: (k) => `Add anticipation to this action: before it starts, move the character slightly the opposite way for ${k.ms}ms (crouch before a jump, pull back before a swing), then release fast. For player input keep it under 80ms, or start the action at once and put the anticipation in the visuals only.`,
    knobs: { ms: { label: "Wind-up", value: 320, min: 0, max: 800, step: 20, unit: "ms" } },
    len: 2400,
    poster: 780,
    near: [["telegraph", "An enemy's warning, so the player has time to react."], ["follow-through", "What happens after the action."]],
    draw(g, t, k) {
      g.zoom(1.3, 160, 180, () => {
        g.field();
        const go = 500 + k.ms!;
        const wind = seg(t, 500, k.ms! || 1, easeOut) * (1 - seg(t, go, 60));
        const u = clamp((t - go) / 560);
        const y = 4 * u * (1 - u) * 66;
        const land = t > go + 560 ? 1 - seg(t, go + 560, 200) : 0;
        const sq = 1 - 0.38 * wind - 0.25 * land + (u > 0 && u < 0.35 ? 0.18 : 0);
        const x = lerp(100, 220, u);
        const out = seg(t, 2150, 200);
        g.group({ a: 1 - out }, () => g.hero(x - wind * 8, 160 - y, { sy: sq, sx: 1 / sq, color: C.hot }));
        g.group({ a: out }, () => g.hero(100, 160, { color: C.hot }));
        if (wind > 0.3) g.path([[70, 100], [70, 118], [65, 112], [70, 118], [75, 112]], C.bone, 2.5);
      });
    },
  },
  {
    id: "follow-through",
    name: "Follow-through",
    area: "game",
    group,
    aka: ["Overlapping action", "Secondary motion", "Drag and settle"],
    say: ["the scarf keeps moving after he stops", "hair swings behind", "loose parts arrive late"],
    is: "Loose parts such as hair, capes and tails lag behind the body and keep swinging after it stops.",
    build: "A chain of points where each follows the one before it with a delay, or a spring per joint. SkeletonModification2DJiggle in Godot.",
    prompt: (k) => `Add follow-through to the scarf: simulate it as a chain of ${k.links} points attached at the neck, each pulled toward the previous one with lag and damping. It trails behind while running and swings past the body when the character stops, settling in about half a second. Visual only.`,
    knobs: { links: { label: "Links", value: 7, min: 2, max: 14, step: 1 } },
    len: 3000,
    poster: 1180,
    near: [["afterimage", "Copies of the whole body, not a loose part."], ["wind-sway", "Moved by the wind instead of by the body."]],
    draw(g, t, k) {
      g.zoom(1.3, 150, 180, () => {
        g.field();
        const at = (ms: number) => (ms < 1500 ? lerp(70, 225, seg(ms, 400, 600, easeInOut)) : lerp(225, 70, seg(ms, 1900, 600, easeInOut)));
        const n = k.links!;
        const link = 48 / n;
        const pts = Array.from({ length: n + 1 }, (_, i) => ({ x: at(0) - i * link * 0.3, y: 134 + i * link * 0.9, vx: 0, vy: 0 }));
        // Replays the chain from zero on each frame, so scrubbing backwards works.
        for (let ms = 0; ms <= t; ms += 8) {
          pts[0]!.x = at(ms);
          pts[0]!.y = 134;
          for (let i = 1; i <= n; i++) {
            const q = pts[i]!;
            const b = pts[i - 1]!;
            q.vx *= 0.95;
            q.vy = q.vy * 0.95 + 0.035;
            q.x += q.vx;
            q.y += q.vy;
            const d = Math.hypot(q.x - b.x, q.y - b.y) || 1;
            const fix = (d - link) / d;
            const ox = q.x;
            const oy = q.y;
            q.x -= (q.x - b.x) * fix;
            q.y -= (q.y - b.y) * fix;
            q.vx += (q.x - ox) * 0.5;
            q.vy += (q.y - oy) * 0.5;
          }
        }
        const v = at(t + 8) - at(t - 8);
        g.hero(at(t), 160, { step: Math.abs(v) > 0.3 ? t / 45 : 0, face: t < 1700 ? 1 : -1 });
        g.path(pts.map((q) => [q.x, q.y]), C.hot, 7);
      });
    },
  },
  {
    id: "walk-cycle",
    name: "Walk cycle",
    area: "game",
    group,
    aka: ["Contact, down, passing, up", "Gait", "Foot sliding (when it goes wrong)"],
    say: ["the walking animation looks weird, like he's hurt", "character is limping", "feet slide on the floor like ice", "moonwalking"],
    is: "A looping step made of four poses per leg: contact, down, passing, up. If the two steps differ in timing or height it reads as a limp. If the ground speed doesn't match the stride, the feet slide.",
    build: "In a sprite sheet, both halves of the loop need the same frame count and the same body bob. One loop is one stride, which is two steps: loops per second = ground speed / stride length.",
    prompt: () => `Fix this walk cycle. Both steps must mirror each other: same number of frames, same stride length, and the same body bob, lowest in the down pose just after contact and highest in the up pose just after passing. Then sync playback to movement, so one full cycle covers exactly one stride, two steps, of ground and the planted foot never slides.`,
    knobs: {
      limp: { label: "Uneven steps", value: 0, min: 0, max: 1, step: 0.05 },
      slide: { label: "Ground speed", value: 1, min: 0.2, max: 2.5, step: 0.1, unit: "x" },
    },
    len: 3200,
    poster: 200,
    from: "Uneven steps can make a healthy character look hurt. Raise Uneven steps to see the limp.",
    near: [["idle-breathing", "The loop for standing still."]],
    draw(g, t, k) {
      g.field(164);
      const w = (t / 800) * Math.PI * 2;
      const stride = 24;
      const move = ((t / 800) * stride * 4 * k.slide!) % 40;
      for (let i = -1; i < 10; i++) g.box(i * 40 - move, 170, 22, 4, 1, C.moss);
      const phase = w + k.limp! * 0.9 * Math.sin(w);
      const foot = (p: number) => {
        const u = (((p / (Math.PI * 2)) % 1) + 1) % 1;
        // On the ground for the first half, moving straight back; swinging forward for the second.
        return u < 0.5 ? { x: stride - u * 4 * stride, y: 0 } : { x: -stride + (u - 0.5) * 4 * stride, y: Math.sin((u - 0.5) * 2 * Math.PI) * 13 };
      };
      const a = foot(phase);
      const b = foot(phase + Math.PI);
      b.y *= 1 - k.limp! * 0.7;
      const bob = Math.cos(phase * 2 - 0.6) * 3 + k.limp! * Math.max(0, Math.sin(w)) * 11;
      const hip = 112 + bob;
      const leg = (f: { x: number; y: number }, color: string) => {
        const fx = 160 + f.x;
        const fy = 162 - f.y;
        const len = Math.hypot(fx - 160, fy - hip);
        const bend = Math.sqrt(Math.max(0, 29 ** 2 - (len / 2) ** 2));
        const nx = (fy - hip) / len;
        const ny = -(fx - 160) / len;
        g.path([[160, hip], [(160 + fx) / 2 + nx * bend, (hip + fy) / 2 + ny * bend], [fx, fy], [fx + 9, fy]], color, 9);
      };
      leg(b, "#357ba9");
      g.group({ x: 160, y: hip, r: 0.05 + k.limp! * 0.16 * Math.max(0, Math.sin(w)) }, () => {
        g.path([[0, -38], [a.x * -0.4, -20], [a.x * -0.55 + 6, -6]], "#357ba9", 7);
        g.box(-14, -46, 28, 52, 10, C.hot);
        g.box(-15, -80, 32, 31, 9, C.hot);
        g.box(5, -69, 4, 8, 1, C.night);
        g.box(11, -69, 4, 8, 1, C.night);
        g.path([[0, -38], [b.x * -0.4, -20], [b.x * -0.55 + 6, -6]], C.bone, 7);
      });
      leg(a, C.hot);
    },
  },
  {
    id: "afterimage",
    name: "Afterimage",
    area: "game",
    group,
    aka: ["Ghost trail", "Dash trail", "Motion trail"],
    say: ["leaves copies of himself behind when dashing", "shadow clones trail", "makes the dash look super fast"],
    is: "Fading copies of the sprite stay where the character just was.",
    build: "While dashing, spawn a copy of the current frame every few milliseconds and tween its alpha to 0.",
    prompt: (k) => `Add an afterimage trail to the dash: every ${k.gap}ms, leave a copy of the character's current frame in a flat tint at 60% opacity and fade it out over ${k.fade}ms. Draw the copies behind the character, only while dashing, and pool them.`,
    knobs: {
      gap: { label: "Every", value: 40, min: 15, max: 150, step: 5, unit: "ms" },
      fade: { label: "Fade", value: 350, min: 50, max: 900, step: 25, unit: "ms" },
    },
    len: 2400,
    poster: 690,
    near: [["follow-through", "A loose part lags. The body isn't copied."]],
    draw(g, t, k) {
      g.zoom(1.3, 160, 180, () => {
        g.field();
        const at = (ms: number) => (ms < 1200 ? lerp(50, 270, seg(ms, 500, 230)) : lerp(270, 50, seg(ms, 1600, 230)));
        for (const start of [500, 1600])
          for (let ms = start; ms <= start + 230; ms += k.gap!) {
            const age = (t - ms) / k.fade!;
            if (age > 0 && age < 1) g.hero(at(ms), 160, { color: C.hot, a: 0.6 * (1 - age), face: start === 500 ? 1 : -1, r: start === 500 ? 0.2 : -0.2 });
          }
        const dash = (t > 500 && t < 730) || (t > 1600 && t < 1830);
        g.hero(at(t), 160, { face: t < 1500 ? 1 : -1, r: dash ? (t < 1200 ? 0.2 : -0.2) : 0 });
      });
    },
  },
  {
    id: "idle-breathing",
    name: "Idle animation",
    area: "game",
    group,
    aka: ["Breathing", "Idle bob", "Idle loop"],
    say: ["he moves a little even when standing still", "breathing so it doesn't look frozen", "cards that float gently"],
    is: "A small slow loop played while nothing happens. Without it, characters look like cutouts.",
    build: "Scale y by a sine wave from the feet, plus blinks at irregular times. Give each instance its own phase.",
    prompt: (k) => `Add an idle animation: a slow breathing loop that scales y by ${k.amt}% from the feet over about 2 seconds, sine-eased, plus a blink at irregular intervals of 2 to 5 seconds. Start each character at a random phase so a group never moves in sync.`,
    knobs: { amt: { label: "Breath", value: 5, min: 0, max: 20, step: 1, unit: "%" } },
    len: 8000,
    poster: 500,
    near: [["wind-sway", "Moved from outside, and in the same direction for everything."]],
    draw(g, t, k) {
      g.field();
      [80, 160, 240].forEach((x, i) => {
        const v = Math.sin((t / 2000) * Math.PI * 2 + i * 2.1);
        const m = (t + i * 1700) % (i === 1 ? 4000 : 8000);
        g.hero(x, 160, { sy: 1.7 * (1 + (v * k.amt!) / 100), sx: 1.7 * (1 - (v * k.amt!) / 220), color: i === 1 ? C.hot : C.bone, blink: m > 2600 && m < 2740 });
      });
    },
  },
  {
    id: "coyote-time",
    name: "Coyote time",
    area: "game",
    group,
    aka: ["Ledge forgiveness", "Grace period", "Late jump"],
    say: ["I pressed jump at the edge and he just fell", "jump didn't work at the end of the platform", "still jump a moment after leaving the ground"],
    is: "For a moment after walking off a ledge, the player can still jump. It forgives a press that comes a few frames late.",
    build: "Keep a timer since last on the floor, and allow the jump while it is under the limit.",
    prompt: (k) => `Add coyote time: allow a jump up to ${k.ms}ms after the player walks off a ledge, as if they were still grounded. Use up the grace when they jump, so it never gives a double jump, and don't grant it when they left the ground by jumping.`,
    knobs: { ms: { label: "Grace", value: 120, min: 0, max: 300, step: 10, unit: "ms" } },
    len: 2600,
    poster: 1010,
    near: [["jump-buffer", "Forgives a press that comes too early, before landing."]],
    draw(g, t, k) {
      g.fill(C.night);
      const speed = 0.14;
      const edge = 142;
      const leave = (edge - 30) / speed;
      const press = leave + 100;
      const ok = k.ms! >= 100;
      const x = 30 + Math.min(t, 1980) * speed;
      const fall = (ms: number) => Math.max(0, ms) ** 2 * 0.0009;
      let y = 130 + fall(t - leave);
      if (ok && t > press) {
        const j = t - press;
        y = 130 + fall(press - leave) - j * 0.46 + j * j * 0.00092;
        if (j > 250) y = Math.min(130, y);
      }
      g.box(-20, 130, edge + 20, 90, 3, C.soil);
      g.box(228, 130, 120, 90, 3, C.soil);
      g.box(edge, 130, k.ms! * speed, 5, 1, C.hot);
      g.text("grace", edge, 146, 11, C.hot, "left", 700);
      g.hero(x, y, { step: t < leave ? t / 45 : 1.5 });
      const on = t > press && t < press + 220;
      g.box(24, 22, 74, 26, 6, on ? C.hot : C.dusk);
      g.text("Jump", 61, 35.5, 13, on ? C.night : C.moss, "center", 700);
      if (t > press) g.text(ok ? "Pressed late, still jumps" : "Pressed late, falls", 108, 35.5, 13, C.bone);
    },
  },
  {
    id: "jump-buffer",
    name: "Jump buffering",
    area: "game",
    group,
    aka: ["Input buffer", "Queued input", "Early press"],
    say: ["I pressed jump right before landing and nothing happened", "button gets ignored if I'm too fast", "remember my press for a moment"],
    is: "A press that comes slightly before landing is remembered and runs the moment the character touches the ground.",
    build: "Store the time of the last press. On landing, jump if it is recent enough. The same idea works for attack combos.",
    prompt: (k) => `Add jump buffering: if jump is pressed up to ${k.ms}ms before landing, remember it and jump on the first grounded frame. Clear the buffer once it's used. Apply the same buffer to attack and dodge.`,
    knobs: { ms: { label: "Buffer", value: 130, min: 0, max: 300, step: 10, unit: "ms" } },
    len: 2400,
    poster: 950,
    near: [["coyote-time", "Forgives a press that comes too late, after the ledge."]],
    draw(g, t, k) {
      g.field();
      const land = 1000;
      const press = land - 110;
      const ok = k.ms! >= 110;
      const hop = (u: number) => 4 * u * (1 - u) * 74;
      const u1 = clamp((t - 300) / 700);
      const u2 = ok ? clamp((t - land) / 700) : 0;
      const x = 50 + Math.min(t, 2000) * 0.1;
      g.box(50 + (land - k.ms!) * 0.1, 160, k.ms! * 0.1, 5, 1, C.hot);
      g.hero(x, 160 - hop(u1) - hop(u2), { step: (t < 300 || t > land) && t < 2000 && u2 % 1 === 0 ? t / 45 : 1.5 });
      const on = t > press && t < press + 200;
      g.box(24, 22, 74, 26, 6, on ? C.hot : C.dusk);
      g.text("Jump", 61, 35.5, 13, on ? C.night : C.moss, "center", 700);
      if (t > press) g.text(ok ? "Pressed early, jumps on landing" : "Pressed early, ignored", 108, 35.5, 13, C.bone);
    },
  },
  {
    id: "telegraph",
    name: "Telegraph",
    area: "game",
    group,
    aka: ["Attack warning", "Tell", "AoE indicator"],
    say: ["red circle shows where the attack will land", "a warning before the boss hits", "give me time to dodge"],
    is: "A clear signal of where and when an attack will land, long enough before it for the player to react.",
    build: "A decal that fills up over the wind-up time. The damage lands exactly when it's full.",
    prompt: (k) => `Telegraph this attack: show its exact area on the ground for ${k.ms}ms before it lands, with an inner shape growing until it fills the outline. Damage happens on the frame it's full, and only inside the area shown. Add a sound that starts with it.`,
    knobs: { ms: { label: "Warning", value: 900, min: 200, max: 1800, step: 50, unit: "ms" } },
    len: (k) => k.ms! + 1500,
    poster: 1000,
    near: [["anticipation", "The pose of whoever is acting. A telegraph marks the place in danger."]],
    draw(g, t, k) {
      g.fill(C.soil);
      for (let i = 0; i < 12; i++) g.box(rnd(i) * 310, rnd(i + 30) * 190, 10, 3, 1, C.moss);
      const hit = 400 + k.ms!;
      const v = seg(t, 400, k.ms!);
      const show = t > 400 && t < hit;
      if (show) {
        g.group({ a: 0.35 }, () => g.oval(150, 128, 78, 40, C.hot));
        g.group({ a: 0.75 }, () => g.oval(150, 128, 78 * v, 40 * v, C.hot));
        g.group({ x: 150, y: 128, sy: 40 / 78 }, () => g.frame(-78, -78, 156, 156, 78, C.hot, 3));
      }
      const drop = seg(t, hit - 130, 130, easeIn);
      const out = 1 - seg(t, hit + 600, 300);
      if (drop > 0) g.group({ a: out }, () => {
        g.box(112, lerp(-120, 48, drop), 76, 88, 8, C.night);
        g.box(122, lerp(-110, 58, drop), 56, 40, 4, C.dusk);
      });
      const boom = seg(t, hit, 350, easeOut);
      if (boom > 0 && boom < 1) g.group({ x: 150, y: 128, sy: 0.5, a: 1 - boom }, () => g.frame(-60 - 70 * boom, -60 - 70 * boom, 120 + 140 * boom, 120 + 140 * boom, 200, C.bone, 5));
      const dodge = seg(t, 400 + k.ms! * 0.45, 300, easeOut) * (1 - seg(t, hit + 800, 400, easeInOut));
      g.hero(lerp(165, 270, dodge), 146, { step: dodge > 0 && dodge < 1 ? t / 40 : 0 });
    },
  },
];
