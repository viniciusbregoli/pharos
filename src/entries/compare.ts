import { C, type Pen } from "../pen.ts";
import { button, inGroup } from "../wire.ts";

const compare = inGroup("compare", "Before and after");
function pair(
  id: string,
  name: string,
  topic: string,
  problem: string,
  fix: string,
  near: string,
  paint: (g: Pen, after: boolean) => void,
) {
  return compare({
    id,
    name,
    aka: [topic + " comparison"],
    say: [problem, "improve " + topic, "before and after " + topic],
    is: problem + ". " + fix,
    build: fix,
    still: true,
    knobs: { after: { label: "Show after", toggle: true, value: 1 } },
    prompt: () => `Improve ${topic} while keeping the same content. ${fix} Verify with keyboard and touch input.`,
    near: [[near, "Adjust this technique in isolation."]],
    draw(g, _, k) {
      g.fill(C.tint);
      g.card(36, 12, 248, 176);
      paint(g, !!k.after);
    },
  });
}
export const comparisons = [
  pair(
    "form-spacing",
    "Form spacing",
    "field grouping",
    "Labels float between fields",
    "Keep each label close to its input and double the space between groups.",
    "whitespace",
    (g, after) => {
      ["Full name", "Email address"].forEach((s, i) => {
        const y = after ? 29 + i * 60 : 30 + i * 54;
        g.text(s, 54, y, 12);
        g.box(54, y + (after ? 10 : 21), 212, 24, 4, C.tint);
      });
      button(g, 54, 146, 212, "Continue", C.accent, C.paper, 26);
    },
  ),
  pair(
    "action-priority",
    "Action priority",
    "button hierarchy",
    "Both actions compete for attention",
    "Give the primary action a filled background. Use a quieter secondary style and preserve visible focus.",
    "cta-pair",
    (g, after) => {
      g.text("Publish this page?", 55, 51, 19);
      g.lines(55, 79, [195, 154]);
      button(g, 54, 131, 98, "Cancel", after ? C.tint : C.accent, after ? C.ink : C.paper, 31);
      button(g, 163, 131, 103, "Publish", C.accent, C.paper, 31);
    },
  ),
  pair(
    "error-placement",
    "Error placement",
    "validation feedback",
    "The form says invalid but I can't tell which field",
    "Place a specific correction beside the invalid field. Keep typed values and connect the message with aria-describedby.",
    "form-field",
    (g, after) => {
      g.text(after ? "Create account" : "Invalid input", 54, 38, 16, after ? C.ink : C.accent);
      g.text("Email", 54, 70);
      g.box(54, 80, 212, 30, 4, C.tint);
      g.text("name@example", 62, 95);
      if (after) {
        g.frame(54, 80, 212, 30, 4, C.accent);
        g.text("Add the ending, like .com", 54, 125, 12, C.accent);
      }
      button(g, 54, 146, 212, "Continue", C.accent, C.paper, 26);
    },
  ),
  pair(
    "reading-order",
    "Reading order",
    "text hierarchy",
    "I have to read every line to find the total",
    "Use smaller labels, align amounts on the right and separate the total with a rule and stronger type.",
    "visual-hierarchy",
    (g, after) => {
      ["Print", "Shipping", "Tax", "Total"].forEach((s, i) => {
        const last = i === 3 && after,
          y = 46 + i * 32 + (last ? 9 : 0);
        if (last) g.box(54, y - 23, 212, 1, 0, C.line);
        g.text(s, 54, y, last ? 19 : 14, last ? C.accent : C.ink);
        g.text(
          ["$32.00", "$5.00", "$2.00", "$39.00"][i]!,
          after ? 266 : 145,
          y,
          last ? 21 : 14,
          last ? C.accent : C.ink,
          after ? "right" : "left",
        );
      });
    },
  ),
  pair(
    "focus-feedback",
    "Keyboard focus",
    "focus visibility",
    "I can't see what Tab selected",
    "Use a contrasting focus-visible ring with an offset that stays visible against adjacent surfaces.",
    "command-palette",
    (g, after) => {
      g.text("Export as", 54, 36, 16);
      ["PDF", "PNG", "SVG"].forEach((s, i) => {
        const y = 55 + i * 40;
        g.box(54, y, 212, 31, 6, C.tint);
        g.text(s, 66, y + 16);
        if (i === 1) g.frame(51, y - 3, 218, 37, 8, after ? C.accent : C.line, after ? 3 : 1);
      });
    },
  ),
];
