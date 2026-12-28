import type { Entry } from "../types.ts";
import { C, type Pen } from "../pen.ts";
import { clamp, easeInOut, easeOut, lerp, seg } from "../motion.ts";
import { inGroup } from "../wire.ts";

const cards = inGroup("game", "Cards, aiming and score");

const face = (g: Pen, x: number, y: number, w: number, h: number, value: string, hot = false) => {
  g.card(x, y, w, h, 6, hot ? C.hot : C.bone);
  g.frame(x + 3, y + 3, w - 6, h - 6, 4, hot ? "#ffffff88" : "#bdac90", 1);
  g.text(value, x + w / 2, y + h / 2 + 1, h * 0.34, C.night, "center", 700);
};

const table = (g: Pen) => {
  g.fill(C.night);
  g.box(12, 12, 296, 176, 12, C.soil);
  g.box(22, 22, 276, 156, 6, C.dusk);
};

export const cardTerms: Entry[] = [
  cards({
    id: "card-fan",
    name: "Card fanning",
    aka: ["Fanned hand", "Hand layout", "Card arc"],
    say: ["cards arranged like I'm holding them in my hand", "the ones at the sides lean outward", "pointing at a card lifts it so I can read it"],
    is: "Cards overlap along a shallow arc, each turned a little more the farther it is from the middle. The one under the pointer straightens, rises and pushes its neighbours aside.",
    build: "Give each card a position from -1 to 1 and use it for x, height and rotation. In Godot, sample two Curve resources and tween. Test hover against the resting positions, or the cards flicker.",
    prompt: (k) => `Lay out the hand as a fan: spread the cards evenly across an arc of ${k.angle} degrees in total, rotated around a point far below the screen, overlapping, later cards on top. The hovered card straightens to 0 degrees, rises ${k.lift}px, grows 15% and comes to the front while its neighbours move aside, all in about 120ms. Detect hover from the resting layout so cards never flicker. Re-space the hand smoothly when a card is played or drawn.`,
    knobs: { angle: { label: "Fan angle", value: 40, min: 0, max: 90, step: 2, unit: "deg" }, lift: { label: "Hover lift", value: 30, min: 0, max: 60, step: 2, unit: "px" } },
    len: 5000,
    poster: 1900,
    near: [["tilt-card", "One card leaning toward the pointer."], ["stagger", "How the cards are dealt, one by one."]],
    draw(g, t, k, p) {
      g.fill(C.night);
      const open = seg(t, 150, 600, easeOut) - seg(t, 4500, 400, easeInOut);
      const n = 7;
      const px = p.on ? p.x : lerp(70, 250, seg(t, 1100, 1300, easeInOut) - seg(t, 2700, 1300, easeInOut));
      const live = p.on || (t > 1000 && t < 4300);
      const at = live ? clamp((px - 55) / 210) * (n - 1) : -9;
      const top = Math.round(at);
      const draw = (i: number) => {
        const u = (i - (n - 1) / 2) / ((n - 1) / 2);
        const hot = i === top;
        const near = live && !hot ? Math.sign(i - at) * 9 * Math.max(0, 1 - (Math.abs(i - at) - 0.5) / 2) : 0;
        const r = hot ? 0 : ((u * k.angle!) / 2) * (Math.PI / 180) * open;
        const x = 160 + u * 96 * open + near;
        const y = 132 + u * u * k.angle! * 0.42 * open - (hot ? k.lift! + u * u * k.angle! * 0.42 : 0);
        g.group({ x, y, r, s: hot ? 1.18 : 1 }, () => face(g, -24, -36, 48, 72, String(i + 2), hot));
      };
      for (let i = 0; i < n; i++) if (i !== top) draw(i);
      if (top >= 0) draw(top);
      if (live && !p.on) g.cursor(px, 128);
    },
  }),
  cards({
    id: "retrigger",
    name: "Retrigger",
    aka: ["Repeat trigger", "Extra activation", "Again!"],
    say: ["the same card scores twice", "a bonus makes that ball count again", "show which item caused the extra points"],
    is: "Something that already scored scores again because of another item. The source flashes first and then the same card repeats its own bounce, so cause and effect are easy to follow.",
    build: "Resolve the rules into an ordered list of events first, then play that list with tweens. Never score from inside the animation.",
    prompt: (k) => `Animate scoring as a sequence: each card in turn rises 14px, shows its points above it and adds them to the total. When something retriggers a card, that source pulses first with the label "Again", then the same card repeats its whole bounce. Leave ${k.gap}ms between events, speeding up a little on long chains. Compute the full list of events before animating, and let a click skip to the result.`,
    knobs: { gap: { label: "Between events", value: 520, min: 150, max: 1000, step: 10, unit: "ms" } },
    len: (k) => 700 + k.gap! * 5 + 1200,
    poster: 2550,
    near: [["damage-number", "The floating points of one event."], ["stagger", "Only a delay between different elements."]],
    draw(g, t, k) {
      g.fill(C.night);
      const s = (t - 400) / k.gap!;
      const pulse = (n: number) => (s >= n && s < n + 1 ? Math.sin(Math.PI * clamp((s - n) * 1.25)) : 0);
      const add = [[0, 0, 10], [1, 1, 20], [3, 1, 20], [4, 2, 5]] as const;
      const joker = pulse(2);
      g.group({ ox: 160, oy: 36, s: 1 + joker * 0.18 }, () => {
        g.box(134, 18, 52, 36, 7, joker > 0.05 ? C.hot : C.soil);
        g.text("x2", 160, 37, 17, C.bone, "center", 700);
      });
      if (joker > 0.05) g.group({ a: joker }, () => g.text("Again", 196, 37, 15, C.hot, "left", 700));
      ["10", "20", "5"].forEach((v, i) => {
        const e = add.filter(([, c]) => c === i).reduce((m, [n]) => Math.max(m, pulse(n)), 0);
        const x = 82 + i * 54;
        face(g, x, 84 - e * 14, 46, 66, v, e > 0.05);
        if (e > 0.05) g.group({ a: e }, () => g.text(`+${v}`, x + 23, 72 - e * 10, 15, C.lamp, "center", 700));
      });
      const total = add.reduce((sum, [n, , v]) => sum + (s >= n + 0.3 ? v : 0), 0);
      g.text(String(total), 160, 175, 28, C.bone, "center", 700);
    },
  }),
  cards({
    id: "damage-preview",
    name: "Damage preview",
    aka: ["Damage forecast", "Predicted damage", "Health preview"],
    say: ["show how much life it will lose before I play the card", "part of the health bar blinks", "see if this kills it before I shoot"],
    is: "Before you commit to an attack, the part of the health bar it would remove blinks. Move away and the bar is whole again, because nothing has happened yet.",
    build: "One function computes the result without changing anything. The preview and the real hit both use it. Two overlapping TextureProgressBar nodes in Godot.",
    prompt: (k) => `While an attack is aimed or a card is hovered over a target, preview its damage: the segment of the health bar that would be lost blinks every ${k.blink}ms, with the resulting number beside it. If the hit would kill, mark it with a skull. Cancelling restores the bar instantly. Use the same calculation for the preview and the real hit, so they can never disagree.`,
    knobs: { blink: { label: "Blink period", value: 600, min: 250, max: 1500, step: 50, unit: "ms" } },
    len: 5200,
    poster: 1950,
    near: [["ghost-health", "Shows damage that already happened."], ["telegraph", "Warns about the enemy's attack."]],
    draw(g, t, k) {
      g.field(118);
      const light = t > 900 && t < 1900;
      const heavy = t >= 1900 && t < 3500;
      const hit = t >= 3500;
      const loss = light ? 12 : heavy ? 28 : 0;
      const hurt = hit ? Math.exp(-(t - 3500) / 90) : 0;
      g.zoom(1.5, 160, 118, () => g.slime(160 + hurt * 6, 118, { hurt: hit && t < 3900, color: hurt > 0.5 ? "#fff" : C.moss }));
      const w = 180;
      const hp = hit ? lerp(40, 12, seg(t, 3500, 250, easeOut)) : 40;
      g.box(70, 34, w, 14, 5, C.dusk);
      g.box(70, 34, (w * hp) / 40, 14, 5, C.bone);
      if (loss) g.group({ a: 0.55 + 0.45 * Math.cos((t / k.blink!) * Math.PI * 2) }, () => g.box(70 + (w * (40 - loss)) / 40, 34, (w * loss) / 40, 14, 4, C.hot));
      g.text(loss ? `40 to ${40 - loss}` : `${Math.round(hp)} of 40`, 160, 20, 13, loss ? C.hot : C.bone, "center", 700);
      face(g, 100, 138 - (light ? 10 : 0), 48, 66, "12", light);
      face(g, 172, 138 - (heavy ? 10 : 0) - (hit ? seg(t, 3400, 200) * 90 : 0) + seg(t, 4300, 300) * 90, 48, 66, "28", heavy);
      if (!hit) g.cursor(lerp(lerp(240, 126, seg(t, 400, 500, easeInOut)), 198, seg(t, 1600, 300, easeInOut)), 172, t > 3400);
    },
  }),
  cards({
    id: "ghost-ball",
    name: "Ghost ball and aim line",
    aka: ["Trajectory preview", "Aim guide", "Shot prediction", "Ricochet preview"],
    say: ["dotted line showing where the pool ball will go", "see-through ball where mine will hit", "line that bounces off the wall before I shoot"],
    is: "A dotted line shows the path of the shot, and a see-through ball marks exactly where yours will be on contact. A second line shows where the hit ball will go.",
    build: "Cast a circle, not a ray, so the ball's size counts: ShapeCast2D with a CircleShape2D in Godot. The hit ball leaves along the line between the two centers. bounce() handles cushions.",
    prompt: (k) => `While aiming, draw the predicted shot: sweep a circle of the ball's real radius along the aim direction with ShapeCast2D, draw a dotted line to the contact point${k.bounce ? ", including one bounce off the cushion" : ""}, a translucent ghost ball there, and a short line for the direction the object ball will take, which is the line between the two centers. Update every frame, and make sure the guide and the physics use the same radius and bounce.`,
    knobs: { bounce: { label: "Off the cushion", value: 0, toggle: true } },
    len: 5000,
    poster: 1500,
    near: [["telegraph", "Shows an enemy's attack, not your shot."], ["damage-preview", "Predicts the result in numbers."]],
    draw(g, t, k) {
      table(g);
      const R = 11;
      const ball: [number, number] = [214, 74];
      const cue: [number, number] = [70, 134];
      const sweep = Math.sin(clamp(t / 2600) * Math.PI * 2) * 0.55 * (t < 2600 ? 1 : 0);
      const out = -0.55 + sweep;
      const ghost: [number, number] = [ball[0] - Math.cos(out) * R * 2, ball[1] - Math.sin(out) * R * 2];
      // The cushion shot aims at the ghost ball mirrored in the lower wall.
      const wall = 178 - R;
      const turn = (wall - cue[1]) / (2 * wall - ghost[1] - cue[1]);
      const route: [number, number][] = k.bounce ? [cue, [lerp(cue[0], ghost[0], turn), wall], ghost] : [cue, ghost];
      const legs = route.slice(1).map((b, i) => [route[i]!, b, Math.hypot(b[0] - route[i]![0], b[1] - route[i]![1])] as const);
      const total = legs.reduce((s, l) => s + l[2], 0);
      const along = (d: number): [number, number] => {
        for (const [a, b, l] of legs) {
          if (d <= l) return [lerp(a[0], b[0], d / l), lerp(a[1], b[1], d / l)];
          d -= l;
        }
        return ghost;
      };
      const fire = seg(t, 3000, 550);
      const after = seg(t, 3550, 700, easeOut);
      const live = t < 3000;
      if (live) {
        for (let d = 14 + ((t / 40) % 12); d < total - 4; d += 12) g.dot(...along(d), 1.9, C.hot);
        g.group({ a: 0.35 }, () => g.dot(...ghost, R, C.hot));
        g.frame(ghost[0] - R, ghost[1] - R, R * 2, R * 2, R, C.hot, 1.8);
        g.path([[ball[0] + Math.cos(out) * R, ball[1] + Math.sin(out) * R], [ball[0] + Math.cos(out) * 56, ball[1] + Math.sin(out) * 56]], C.hot, 2.4);
      }
      g.dot(ball[0] + Math.cos(out) * 82 * after, ball[1] + Math.sin(out) * 82 * after, R, C.lamp);
      g.dot(...(live ? cue : along(total * fire)), R, C.bone);
    },
  }),
];
