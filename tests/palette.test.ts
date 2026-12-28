import { expect, test } from "bun:test";
import { C, palettes, setDarkMode } from "../src/pen.ts";

function luminance(hex: string) {
  const channel = (i: number) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

test.each(Object.entries(palettes))("%s demo text stays legible", (_, p) => {
  const readable = (fg: string, bg: string) => {
    const a = luminance(fg);
    const b = luminance(bg);
    expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
  };
  for (const bg of [p.paper, p.tint]) {
    for (const fg of [p.ink, p.mute, p.accent]) readable(fg, bg);
  }
  readable(p.ink, p.selected);
  readable(p.hot, p.night);
  readable(p.moss, p.dusk);
});

test("switching themes changes interface colors and preserves night scenes", () => {
  const original = C;
  try {
    setDarkMode(true);
    expect(C.paper).not.toBe(palettes.light.paper);
    expect(C.night).toBe(palettes.light.night);
    expect(C.hot).toBe(palettes.light.hot);
    setDarkMode(false);
    expect(C).toBe(palettes.light);
  } finally {
    setDarkMode(original === palettes.dark);
  }
});
