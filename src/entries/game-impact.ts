import type { Entry } from "../types.ts";
import { C, type Pen } from "../pen.ts";
import { backOut, clamp, easeIn, easeOut, lerp, rnd, seg, wander } from "../motion.ts";

const group = "Impact";

/** A dash into a slime, shared by the demos that differ only in what happens on contact. */
const clash = (g: Pen, t: number, o: { flash?: boolean; push?: number } = {}) => {
  const run = seg(t, 300, 260, easeIn);
  const back = seg(t, 1300, 500, easeOut);
  g.hero(lerp(70, 158, run * (1 - back)), 160, { step: run > 0 && run < 1 ? t / 40 : 0, r: run > 0 && run < 1 ? 0.15 : 0 });
  g.slime(200 + (o.push ?? 0), 160, { color: o.flash ? "#fff" : C.moss, hurt: t > 560 && t < 1200, sx: t > 560 ? 1 - 0.25 * (1 - seg(t, 560, 250)) : 1 });
};

export const impact: Entry[] = [
  {
    id: "screen-shake",
    name: "Screen shake",
    area: "game",
    group,
    aka: ["Camera shake", "Trauma shake"],
    say: ["the whole screen trembles on the explosion", "make the hit feel heavy", "camera rumbles when something big lands"],
    is: "The camera jolts on a strong event and settles quickly. The world isn't moving, the view is.",
    build: "Keep a trauma value from 0 to 1 that decays, and offset Camera2D by noise times trauma squared. Noise feels better than pure random.",
    prompt: (k) => `Add trauma-based screen shake. Each heavy impact adds trauma (0 to 1), which decays to 0 in about ${k.decay}ms. Every frame, offset the camera by smooth noise times trauma squared, up to ${k.amp}px. Use noise rather than random jumps, shake the camera and not the HUD, and add an accessibility setting to turn it down.`,
    knobs: {
      amp: { label: "Strength", value: 12, min: 0, max: 40, step: 1, unit: "px" },
      decay: { label: "Decay", value: 600, min: 100, max: 1500, step: 50, unit: "ms" },
    },
    len: 2600,
    poster: 760,
    near: [["hit-stop", "Freezes time instead of moving the view. They work well together."], ["error-shake", "One control says no. Nothing to do with force."]],
    draw(g, t, k) {
      const trauma = t > 700 ? clamp(1 - (t - 700) / k.decay!) : 0;
      const f = trauma ** 2 * k.amp!;
      g.group({ x: wander(t / 14, 1) * f, y: wander(t / 14, 2) * f, ox: 160, oy: 100, r: (wander(t / 18, 3) * f) / 400 }, () => {
        g.field();
        [30, 270].forEach((x) => g.box(x, 70, 26, 90, 2, C.dusk));
        g.hero(90, 160, { blink: trauma > 0.3 });
        const y = lerp(-70, 160, seg(t, 420, 280, easeIn));
        g.box(170, y - 60, 70, 60, 4, C.hot);
        g.box(180, y - 50, 50, 40, 2, "#3158ce");
        const d = seg(t, 700, 500, easeOut);
        if (d > 0 && d < 1) for (let i = 0; i < 8; i++) g.group({ a: 1 - d }, () => g.dot(205 + (i < 4 ? -1 : 1) * (40 + d * (10 + (i % 4) * 14)), 157 - rnd(i) * 14 * d, 5 * (1 - d) + 2, C.bone));
      });
    },
  },
  {
    id: "hit-stop",
    name: "Hit-stop",
    area: "game",
    group,
    aka: ["Hit pause", "Freeze frame", "Hit lag"],
    say: ["the game freezes for a moment when I hit", "tiny pause that makes the punch feel strong", "time stops on impact"],
    is: "Everything freezes for a few frames at the moment of contact. The pause gives the brain time to register the hit, so it feels heavier.",
    build: "Set Engine.time_scale near 0 for a few frames with a timer that ignores time scale, or pause only the attacker and the target.",
    prompt: (k) => `Add hit-stop on successful attacks: at the frame of contact, freeze the attacker and the target for ${k.ms}ms, then resume at full speed with the knockback. Use a timer that ignores time scale. Scale the pause with damage, and keep music and UI running.`,
    knobs: { ms: { label: "Freeze", value: 110, min: 0, max: 400, step: 10, unit: "ms" } },
    len: 2400,
    poster: 600,
    near: [["screen-shake", "The view moves while time keeps running."], ["hit-flash", "A color change, no pause."]],
    draw(g, t, k) {
      const hold = t > 560 && t < 560 + k.ms!;
      const u = t < 560 ? t : hold ? 560 : t - k.ms!;
      g.zoom(1.35, 165, 190, () => {
        g.field();
        clash(g, u, { flash: hold, push: seg(u, 561, 380, easeOut) * 60 });
        if (!hold) return;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + 0.3;
          g.path([[179 + Math.cos(a) * 14, 138 + Math.sin(a) * 14], [179 + Math.cos(a) * 30, 138 + Math.sin(a) * 30]], C.hot, 4);
        }
      });
      g.box(20, 180, 280, 4, 2, C.dusk);
      g.box(20, 180, (280 * u) / 2400, 4, 2, hold ? C.hot : C.bone);
      if (hold) g.text("Frozen", 300, 170, 12, C.hot, "right", 700);
    },
  },
  {
    id: "hit-flash",
    name: "Hit flash",
    area: "game",
    group,
    aka: ["Damage flash", "White flash", "Blink on hit"],
    say: ["the enemy turns white for a second when I hit it", "blinks when it takes damage", "flash so I know I hit it"],
    is: "The sprite turns one solid color, usually white, for a few frames when it takes damage.",
    build: "A canvas_item shader that mixes the sprite with white by a uniform. modulate can't do it, because it only multiplies and white changes nothing.",
    prompt: (k) => `Add a hit flash: when an enemy takes damage, its whole sprite turns solid white for ${k.ms}ms and then goes back instantly, with no fade. Use a shader uniform that mixes the texture color with white while keeping alpha.`,
    knobs: { ms: { label: "Flash", value: 90, min: 20, max: 400, step: 10, unit: "ms" } },
    len: 2400,
    poster: 600,
    near: [["i-frames", "Blinks for a second or more, to say it can't be hit."]],
    draw(g, t, k) {
      g.zoom(1.4, 170, 180, () => {
        g.field();
        clash(g, t, { flash: t > 560 && t < 560 + k.ms! });
      });
    },
  },
  {
    id: "knockback",
    name: "Knockback",
    area: "game",
    group,
    aka: ["Pushback", "Recoil (when it moves the attacker)"],
    say: ["enemy gets pushed away when I hit it", "the hit throws it back", "bounces off after damage"],
    is: "A hit pushes the target away from its source. The push starts fast and brakes hard.",
    build: "Set a velocity away from the attacker and reduce it with friction every physics frame.",
    prompt: (k) => `Add knockback: on hit, push the target ${k.dist}px directly away from the attacker, starting fast and braking with strong friction so it stops in about 350ms. Walls stop it. Time how long the target can't act separately (hitstun), so distance and recovery can be tuned apart.`,
    knobs: { dist: { label: "Distance", value: 62, min: 0, max: 80, step: 2, unit: "px" } },
    len: 2400,
    poster: 720,
    near: [["hit-stop", "The pause right before the push."], ["hitstun", "How long the target can't act, however far it goes."]],
    draw(g, t, k) {
      const v = seg(t, 560, 350, easeOut);
      g.zoom(1.3, 165, 180, () => {
        g.field();
        if (v > 0) {
          g.group({ a: 1 - seg(t, 1500, 400) }, () => {
            g.path([[200, 172], [200 + k.dist! * v, 172]], C.hot, 3);
            if (k.dist! * v > 8) g.poly([[207 + k.dist! * v, 172], [198 + k.dist! * v, 167], [198 + k.dist! * v, 177]], C.hot);
          });
        }
        clash(g, t, { push: v * k.dist! });
      });
    },
  },
  {
    id: "particle-burst",
    name: "Particle burst",
    area: "game",
    group,
    aka: ["One-shot particles", "Impact particles", "Debris"],
    say: ["little pieces fly out when it breaks", "sparks when I hit the rock", "explosion of bits"],
    is: "Many small pieces shoot out from one point at once, then fall, shrink or fade.",
    build: "GPUParticles2D with one_shot on, explosiveness 1, gravity, and a scale curve that ends at 0.",
    prompt: (k) => `Add a one-shot particle burst at the impact point: ${k.count} square particles thrown outward in random directions at varied speeds, pulled down by gravity and shrinking to nothing in 700ms. All of them spawn on the same frame. Take the colors from the object that broke.`,
    knobs: { count: { label: "Particles", value: 26, min: 3, max: 80, step: 1 } },
    len: 2200,
    poster: 760,
    near: [["dissolve", "The object itself disappears bit by bit."]],
    draw(g, t, k) {
      g.field();
      const at = 520;
      if (t < at || t > 1800) g.group({ a: t < at ? 1 : seg(t, 1800, 250) }, () => {
        g.box(135, 110, 50, 50, 3, C.moss);
        g.box(141, 116, 38, 38, 2, C.soil);
      });
      const s = (t - at) / 1000;
      if (s > 0 && s < 0.75)
        for (let i = 0; i < k.count!; i++) {
          const a = rnd(i) * Math.PI * 2;
          const v = 70 + rnd(i + 90) * 190;
          const x = 160 + Math.cos(a) * v * s;
          const y = Math.min(158, 132 + (Math.sin(a) * v - 70) * s + 330 * s * s);
          const size = (4 + rnd(i + 40) * 8) * (1 - s / 0.75);
          g.group({ x, y, r: s * 9 * (rnd(i) - 0.5) }, () => g.box(-size / 2, -size / 2, size, size, 0, i % 4 ? C.hot : C.lamp));
        }
    },
  },
  {
    id: "damage-number",
    name: "Damage numbers",
    area: "game",
    group,
    aka: ["Floating combat text", "Popup numbers", "Score pop"],
    say: ["numbers jump out of the enemy", "plus 10 floats up and fades", "show the damage above the head"],
    is: "The amount pops out of the target, drifts up and fades. Bigger hits get bigger or differently colored numbers.",
    build: "A Label spawned in world space, with a tween on position, scale and alpha.",
    prompt: (k) => `Add floating damage numbers: on hit, spawn the number above the target, pop its scale from 0 to 1 with a slight overshoot in 150ms, float it up ${k.rise}px, and fade it in the last third. Offset each one sideways at random so they don't stack. Critical hits are larger and in another color.`,
    knobs: { rise: { label: "Rise", value: 46, min: 0, max: 100, step: 2, unit: "px" } },
    len: 2400,
    poster: 980,
    near: [["rolling-number", "A counter that stays in place and rolls its digits."]],
    draw(g, t, k) {
      g.field();
      ([[300, "12", 0], [800, "9", -26], [1300, "48", 14]] as const).forEach(([at, s, dx], i) => {
        const u = clamp((t - at) / 900);
        if (u <= 0 || u >= 1) return;
        g.group({ x: 160 + dx, y: 118 - k.rise! * easeOut(u), s: seg(t, at, 160, backOut), a: 1 - clamp((u - 0.66) * 3) }, () => g.text(s, 0, 0, i === 2 ? 38 : 24, i === 2 ? C.hot : C.bone, "center", 700));
      });
      const hit = [300, 800, 1300].some((at) => t > at && t < at + 80);
      g.slime(160, 160, { color: hit ? "#fff" : C.moss, sx: hit ? 1.15 : 1, sy: hit ? 0.85 : 1 });
    },
  },
  {
    id: "ghost-health",
    name: "Delayed health bar",
    area: "game",
    group,
    aka: ["Ghost bar", "Chip damage bar", "Damage trail", "Catch-up bar"],
    say: ["the health drops and a lighter part follows after", "second bar behind that drains slowly", "fighting game life bar"],
    is: "The front bar drops at once. A second bar behind it waits, then drains to match, so you can see how much that hit took.",
    build: "Two stacked bars. Tween the back one after a delay, and restart that delay on each new hit.",
    prompt: (k) => `Build the health bar with two layers: the front fill jumps to the new value at once, and a lighter bar behind it waits ${k.wait}ms, then drains to match over 400ms. A new hit during the wait restarts the delay, so a combo reads as one chunk.`,
    knobs: { wait: { label: "Delay", value: 450, min: 0, max: 1200, step: 50, unit: "ms" } },
    len: 3800,
    poster: 720,
    near: [["damage-number", "Shows the same information as text."]],
    draw(g, t, k) {
      g.fill(C.night);
      const hits: [number, number][] = [[500, 0.72], [1700, 0.3]];
      let front = 1;
      let ghost = 1;
      hits.forEach(([at, to]) => {
        if (t >= at) front = to;
        ghost = lerp(ghost, to, seg(t, at + k.wait!, 400, easeOut));
      });
      const heal = seg(t, 3400, 300);
      front = lerp(front, 1, heal);
      ghost = Math.max(ghost, front);
      const jolt = hits.some(([at]) => t > at && t < at + 90) ? 3 : 0;
      g.group({ y: jolt }, () => {
        g.text("Rust Warden", 40, 74, 15, C.bone, "left", 700);
        g.box(36, 88, 248, 28, 5, C.dusk);
        g.box(40, 92, 240 * ghost, 20, 3, C.hot);
        g.box(40, 92, 240 * front, 20, 3, C.bone);
      });
    },
  },
  {
    id: "i-frames",
    name: "Invincibility frames",
    area: "game",
    group,
    aka: ["I-frames", "Mercy invincibility", "Damage blinking"],
    say: ["the player blinks and can't be hit again", "a moment of protection after damage", "mario blinking after losing the mushroom"],
    is: "After taking damage, the character can't be hurt for a short time. Blinking is how the game shows it.",
    build: "A timer that ignores hits, with visibility switched every few frames. Dodge rolls often use i-frames without the blink.",
    prompt: (k) => `Give the player invincibility frames after taking damage: ${k.ms}ms during which hits are ignored. Show it by switching the sprite's visibility every 80ms, and make the last blink end exactly when the protection ends. Movement stays fully responsive.`,
    knobs: { ms: { label: "Protected", value: 1300, min: 200, max: 2200, step: 100, unit: "ms" } },
    len: 3200,
    poster: 980,
    near: [["hit-flash", "A single flash that says it was hit."]],
    draw(g, t, k) {
      g.zoom(1.5, 205, 180, () => {
      g.field();
      const safe = t > 560 && t < 560 + k.ms!;
      const x = 330 - (t / 3200) * 380 * 1.6;
      const x2 = x + 260;
      const jolt = seg(t, 560, 200, easeOut) * (1 - seg(t, 900, 400));
      if (!safe || Math.floor((t - 560) / 80) % 2) g.hero(222 - jolt * 16, 160, { color: C.hot });
      [x, x2].forEach((sx) => g.slime(sx, 160, { sy: 1 + 0.08 * Math.sin(t / 70) }));
      if (safe) {
        const left = 1 - (t - 560) / k.ms!;
        g.box(202 - jolt * 16, 104, 40, 5, 2, C.dusk);
        g.box(202 - jolt * 16, 104, 40 * left, 5, 2, C.bone);
      }
      });
    },
  },
  {
    id: "smear-frame",
    name: "Smear frame",
    area: "game",
    group,
    aka: ["Animation smear", "Slash arc", "Swoosh"],
    say: ["the sword turns into a big curved shape when it swings", "stretched drawing between two poses", "make the attack look fast without blur"],
    is: "One or two frames where the moving part is drawn as a single stretched shape covering the whole path. The eye reads it as speed instead of a jump between two poses.",
    build: "An extra drawn frame in AnimatedSprite2D, or a tapered Polygon2D swept along the swing. Keep the hitbox timing separate from the drawing.",
    prompt: (k) => `Add a smear frame to this swing: between the wind-up and the end pose, show one tapered crescent that covers the ${k.arc} degree path of the weapon for ${k.hold}ms, widest at the leading edge and pointed at the tail, in the weapon's lightest color. Then shrink it toward the tip in about 60ms while the character holds the end pose. Hard edges, no transparency gradient, on the pixel grid.`,
    knobs: { hold: { label: "Smear time", value: 70, min: 0, max: 220, step: 10, unit: "ms" }, arc: { label: "Swing arc", value: 150, min: 60, max: 220, step: 5, unit: "deg" } },
    len: 2400,
    poster: 930,
    near: [["afterimage", "Leaves fading copies of the whole character."], ["squash-stretch", "Deforms the character, not the path."], ["anticipation", "The wind-up before it."]],
    draw(g, t, k) {
      g.field(166);
      const swing = seg(t, 880, 40);
      const back = seg(t, 1900, 300, easeOut);
      const from = -2.4;
      const to = from + (k.arc! * Math.PI) / 180;
      const a = lerp(lerp(from, to, swing), from, back);
      const px = 136;
      const py = 116;
      g.zoom(2, 130, 166, () => g.hero(130, 166, { sx: swing && t < 1500 ? 1.08 : 1, sy: swing && t < 1500 ? 0.94 : 1 }));
      const tip = (ang: number, r: number) => [px + Math.cos(ang) * r, py + Math.sin(ang) * r];
      const since = t - 900;
      if (since >= 0 && since < k.hold! + 70) {
        const tail = lerp(from, to, clamp((since - k.hold!) / 70));
        const pts = Array.from({ length: 17 }, (_, i) => lerp(tail, to, i / 16));
        g.poly([...pts.map((p) => tip(p, 88)), ...pts.map((p, i) => tip(p, 88 - 46 * (i / 16))).reverse()], C.hot);
      }
      g.path([tip(a, 14), tip(a, 84)], C.bone, 7);
      g.path([tip(a, 14), tip(a, 24)], C.moss, 9);
    },
  },
  {
    id: "hitstun",
    name: "Hitstun",
    area: "game",
    group,
    aka: ["Hit reaction", "Flinch", "Stagger state"],
    say: ["the enemy attacks right away even though I just hit it", "make it reel for a moment so I can hit again", "getting hit should interrupt what it was doing"],
    is: "After taking a hit, the target can't act for a moment while time keeps running. It decides whether a second hit connects before the target recovers.",
    build: "A state or countdown in _physics_process. It blocks new actions, but gravity, knockback and animation continue.",
    prompt: (k) => `Add hitstun: when hit, the target cancels its current action, plays its hurt pose and can't act for ${k.stun}ms. Physics continues, so knockback and gravity still apply. Keep this timer separate from hit-stop and from the knockback distance, so each can be tuned alone. Each extra hit in a combo stuns for a little less, to prevent endless combos.`,
    knobs: { stun: { label: "Stun time", value: 700, min: 100, max: 1500, step: 50, unit: "ms" } },
    len: 3400,
    poster: 1100,
    near: [["hit-stop", "Freezes both fighters. In hitstun only the victim is stuck."], ["knockback", "How far it moves, not how long it's stuck."], ["i-frames", "Can't be hurt, but can act."]],
    draw(g, t, k) {
      g.field(166);
      const hit = 700;
      const s = t - hit;
      const stunned = s >= 0 && s < k.stun!;
      const awake = s >= k.stun!;
      const lunge = seg(t, 520, 180, easeOut) - seg(t, 900, 300, easeOut);
      const push = s > 0 ? 14 * easeOut(clamp(s / 250)) : 0;
      const hop = awake ? Math.abs(Math.sin((s - k.stun!) / 180)) * 14 * (1 - seg(t, 3000, 300)) : 0;
      g.zoom(1.7, 160, 166, () => {
        g.hero(122 + lunge * 16, 166);
        const wob = stunned ? Math.sin(s / 38) * 2.2 : 0;
        g.slime(186 + push + wob, 166 - hop, { hurt: stunned, color: s >= 0 && s < 70 ? "#fff" : C.moss, sx: stunned ? 1.08 : 1, sy: stunned ? 0.9 : 1 });
      });
      const x = 205 + push * 1.7;
      if (stunned) {
        [0, 1, 2].forEach((i) => {
          const a = s / 170 + i * 2.1;
          g.dot(x + Math.cos(a) * 28, 98 + Math.sin(a) * 7, 4, C.lamp);
        });
        g.box(x - 34, 66, 68, 9, 4, C.dusk);
        g.box(x - 34, 66, 68 * (1 - s / k.stun!), 9, 4, C.hot);
      }
      g.text(stunned ? "can't act" : awake ? "back in control" : "", x, 50, 14, stunned ? C.hot : C.bone, "center", 700);
    },
  },
  {
    id: "ribbon-trail",
    name: "Ribbon trail",
    area: "game",
    group,
    aka: ["Trail renderer", "Motion ribbon", "Projectile trail"],
    say: ["smooth glowing streak behind the ball", "tail that follows it around the curves", "comet line behind something fast"],
    is: "One continuous strip that follows an object's recent path, wide at the head and thinning to nothing at the tail.",
    build: "A Line2D with top_level on, holding the last positions, shaped by width_curve and gradient.",
    prompt: (k) => `Add a ribbon trail behind this object: a Line2D in world space that keeps the positions of the last ${k.life}ms, ${k.width}px wide at the head and tapering to 0, with alpha fading toward the tail. Add points by distance, not per frame, so it stays smooth at any speed. When the object stops, the tail catches up and disappears. Clear it when the object teleports.`,
    knobs: { life: { label: "Trail time", value: 420, min: 80, max: 1000, step: 20, unit: "ms" }, width: { label: "Head width", value: 16, min: 3, max: 30, step: 1, unit: "px" } },
    len: 3200,
    poster: 1300,
    near: [["afterimage", "Separate copies of the sprite."], ["smear-frame", "One drawn shape for one swing."], ["particle-burst", "Loose pieces flying apart."]],
    draw(g, t, k) {
      g.fill(C.night);
      const at = (ms: number) => {
        const a = (ms / 3200) * Math.PI * 2;
        return [160 + Math.sin(a) * 112, 100 + Math.sin(a * 2) * 58] as const;
      };
      const n = 34;
      for (let i = n; i > 0; i--) {
        const [x1, y1] = at(t - (i / n) * k.life!);
        const [x2, y2] = at(t - ((i - 1) / n) * k.life!);
        const u = 1 - i / n;
        g.group({ a: 0.15 + 0.85 * u }, () => g.path([[x1, y1], [x2, y2]], C.hot, Math.max(0.3, k.width! * u)));
      }
      const [x, y] = at(t);
      g.dot(x, y, 11, C.bone);
    },
  },
  {
    id: "chromatic-aberration",
    name: "Chromatic aberration",
    area: "game",
    group,
    aka: ["RGB split", "Color fringing", "Channel split"],
    say: ["red and blue edges separate for a moment", "3D-glasses effect on a big hit", "the screen glitches in colors when I take damage"],
    is: "The red, green and blue layers of the picture slide apart for an instant and snap back. It borrows the look of a cheap or damaged lens.",
    build: "A full-screen shader that samples hint_screen_texture three times, once per channel, at slightly different UVs.",
    prompt: (k) => `On heavy hits only, split the color channels: shift red ${k.split}px one way and blue ${k.split}px the other along the hit direction, then ease back to 0 over ${k.decay}ms. Make it a full-screen shader below the UI layer, so text stays sharp. Scale it with the damage, and turn it off together with screen shake in the accessibility options.`,
    knobs: { split: { label: "Split", value: 9, min: 0, max: 24, step: 1, unit: "px" }, decay: { label: "Fade out", value: 700, min: 100, max: 1500, step: 50, unit: "ms" } },
    len: 2600,
    poster: 660,
    near: [["screen-shake", "Moves the whole picture together."], ["hit-flash", "Paints the target white."]],
    draw(g, t, k) {
      const s = t - 600;
      const d = s > 0 ? k.split! * Math.exp((-s / k.decay!) * 3) : 0;
      g.fill("#000");
      const scene = (c: string) => {
        g.box(112, 34, 96, 132, 12, c);
        g.box(40, 158, 240, 8, 3, c);
        g.dot(66, 66, 13, c);
        g.dot(254, 120, 9, c);
      };
      g.blend("lighter", () => {
        g.group({ x: d }, () => scene("#ff0000"));
        scene("#00ff00");
        g.group({ x: -d }, () => scene("#0000ff"));
      });
      g.text("K", 160, 101, 64, "#000", "center", 700);
    },
  },
];
