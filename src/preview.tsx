import { useEffect, useRef, useState, type RefObject } from "react";
import { Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Player, defaults } from "./player";
import { loadPhotos } from "./photos";
import { setDarkMode } from "./pen";
import type { Entry, Knobs } from "./types";

const dark = matchMedia("(prefers-color-scheme: dark)");
export const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const active = new Map<HTMLCanvasElement, Player>();
const visibility = new IntersectionObserver((changes) => {
  for (const item of changes) {
    const player = active.get(item.target as HTMLCanvasElement);
    if (player) {
      player.visible = item.isIntersecting;
      player.redraw();
    }
  }
});
const size = new ResizeObserver((changes) => {
  for (const item of changes) active.get(item.target as HTMLCanvasElement)?.redraw();
});
function redraw() {
  setDarkMode(dark.matches);
  active.forEach((p) => p.redraw());
}
redraw();
const photos = loadPhotos(redraw);
dark.addEventListener("change", redraw);
document.fonts.load('600 16px "Familjen Grotesk"').then(redraw);
let last = performance.now();
requestAnimationFrame(function frame(now) {
  const dt = Math.min(64, now - last);
  last = now;
  active.forEach((p) => p.tick(dt));
  requestAnimationFrame(frame);
});

function useCanvas(entry: Entry, play: boolean, knobs?: Knobs) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const player = useRef<Player | null>(null);
  useEffect(() => {
    const el = canvas.current!;
    const p = new Player(el, entry, photos);
    player.current = p;
    active.set(el, p);
    visibility.observe(el);
    size.observe(el);
    return () => {
      visibility.unobserve(el);
      size.unobserve(el);
      active.delete(el);
      p.dispose();
    };
  }, [entry]);
  useEffect(() => {
    const p = player.current!;
    p.playing = play && !entry.still;
    if (!knobs && !play) p.t = entry.poster;
    p.knobs = knobs ?? defaults(entry);
    p.t %= p.length;
    p.redraw();
  }, [entry, play, knobs]);
  return { canvas, player };
}

export function Thumbnail({ entry, play = false }: { entry: Entry; play?: boolean }) {
  const { canvas } = useCanvas(entry, play);
  return <canvas aria-hidden ref={canvas} />;
}

function Timeline({
  player,
  play,
  pause,
  onFrame,
}: {
  onFrame: (fraction: number) => void;
  player: RefObject<Player | null>;
  play: boolean;
  pause: () => void;
}) {
  const seek = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let id = 0;
    function update() {
      const p = player.current;
      if (p && seek.current) {
        seek.current.value = String((1000 * p.t) / p.length);
        onFrame(p.t / p.length);
      }
      if (play) id = requestAnimationFrame(update);
    }
    id = requestAnimationFrame(update);
    return () => cancelAnimationFrame(id);
  });
  return (
    <input
      ref={seek}
      type="range"
      className="w-full flex-1"
      aria-label="Position in the loop"
      min={0}
      max={1000}
      onInput={(ev) => {
        const p = player.current!;
        pause();
        p.t = Math.min(p.length - 1, (ev.currentTarget.valueAsNumber * p.length) / 1000);
        p.redraw();
        onFrame(p.t / p.length);
      }}
    />
  );
}

export function Demo({ entry, knobs, change }: { entry: Entry; knobs: Knobs; change: (k: Knobs) => void }) {
  const [play, setPlay] = useState(!reduce.matches);
  const [speed, setSpeed] = useState(1);
  const { canvas, player } = useCanvas(entry, play, knobs);
  const [step, setStep] = useState<number>();
  const currentStep = useRef<number>(undefined);
  function syncStep(fraction: number) {
    if (!entry.steps) return;
    const next = Math.floor(fraction * entry.steps.length);
    if (next !== currentStep.current) {
      currentStep.current = next;
      setStep(next);
    }
  }
  return (
    <div className="space-y-3">
      <canvas role="img" aria-label={entry.name + " example"} ref={canvas} />
      {!entry.still && (
        <div className="flex items-center gap-2">
          <Button
            size="icon"
            aria-label={play ? "Pause" : "Play"}
            onClick={() => {
              setPlay(!play);
            }}
          >
            {play ? <Pause /> : <Play />}
          </Button>
          <Timeline
            onFrame={syncStep}
            player={player}
            play={play}
            pause={() => {
              setPlay(false);
            }}
          />
          <div className="flex gap-0.5 rounded-lg bg-muted p-1">
            {[1, 0.25, 0.08].map((v) => (
              <Button
                size="xs"
                key={v}
                variant={speed === v ? "default" : "ghost"}
                aria-pressed={speed === v}
                onClick={() => {
                  player.current!.speed = v;
                  setSpeed(v);
                  setPlay(true);
                }}
              >
                {v}×
              </Button>
            ))}
          </div>
        </div>
      )}
      {entry.steps && (
        <ol className="space-y-1">
          {entry.steps.map((s, i) => (
            <li key={s}>
              <button
                className="flex w-full items-start gap-3 rounded-lg p-2 text-left text-sm hover:bg-muted aria-pressed:bg-accent"
                aria-pressed={i === step}
                onClick={() => {
                  const p = player.current!;
                  setPlay(false);
                  p.t = ((i + 0.5) * p.length) / entry.steps!.length;
                  syncStep(p.t / p.length);
                  p.redraw();
                }}
              >
                <b className="text-primary">{i + 1}</b>
                {s}
              </button>
            </li>
          ))}
        </ol>
      )}
      {entry.area === "compare" ? (
        <div className="flex gap-2">
          {["Before", "After"].map((s, i) => (
            <Button
              className="flex-1"
              aria-pressed={knobs.after === i}
              key={s}
              variant={knobs.after === i ? "default" : "outline"}
              onClick={() => change({ after: i })}
            >
              {s}
            </Button>
          ))}
        </div>
      ) : (
        Object.entries(entry.knobs).map(([id, k]) => {
          const value = knobs[id]!;
          const set = (v: number) => change({ ...knobs, [id]: v });
          return (
            <div key={id} className="flex items-center gap-3 text-sm">
              <label className="min-w-24 font-medium" htmlFor={"k-" + id}>
                {k.label}
              </label>
              {k.toggle ? (
                <Switch id={"k-" + id} checked={!!value} onCheckedChange={(v) => set(Number(v))} />
              ) : (
                <input
                  className="flex-1"
                  type="range"
                  id={"k-" + id}
                  min={k.min}
                  max={k.max}
                  step={k.step}
                  value={value}
                  onChange={(ev) => set(ev.currentTarget.valueAsNumber)}
                />
              )}
              <output className="ml-auto min-w-12 text-right tabular-nums">
                {k.toggle ? (value ? "On" : "Off") : value + (k.unit ?? "")}
              </output>
            </div>
          );
        })
      )}
    </div>
  );
}
