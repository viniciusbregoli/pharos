import type { Entry } from "../../src/types.ts";
import { pairings } from "./scenarios.ts";

const desktop = pairings(false);
const phone = pairings(true);
const guidance: Record<string, { use: string; avoid: string; reduced?: string; examples?: string[] }> = {
  "shared-element": {
    use: "Maintain visual continuity by carrying the same image between two screens.",
    avoid: "The destination is unrelated or the source has no matching element.",
    reduced: "Switch instantly and place focus on the destination. Restore focus to the trigger on return.",
    examples: ["Smooth transition from a record sleeve to the opened album", "A cover grows from a tile to fill the new screen"],
  },
  "scroll-restoration": {
    use: "Resume browsing a feed right where the reader left off.",
    avoid: "The user deliberately started a fresh search.",
    reduced: "Restore the saved offset without smooth scrolling and focus the original item.",
  },
  "side-sheet": {
    use: "Edit a record while keeping the surrounding list in sight on a wide screen.",
    avoid: "The remaining viewport would be too narrow to read the list.",
    reduced: "Open instantly and move focus into the panel.",
  },
  "bottom-sheet": {
    use: "Reach a short set of actions with one thumb.",
    avoid: "A long keyboard-driven form needs the whole screen.",
    reduced: "Show the panel immediately. Provide a visible close button and Escape.",
  },
  "fade-through": {
    use: "Replace unrelated content around a stable focal point.",
    avoid: "Both views need to remain readable at once.",
  },
  "undo-action": {
    use: "Recover an accidentally discarded item during a grace period.",
    avoid: "The operation is irreversible or recovery cannot be guaranteed.",
  },
  "alert-dialog": {
    use: "Confirm a permanent destructive decision that cannot be reversed.",
    avoid: "The action is low risk and easy to undo.",
  },
  "combobox": {
    use: "Narrow hundreds of options by typing a few characters.",
    avoid: "The few available choices can all be shown directly.",
  },
  "screen-shake": {
    use: "Emphasize a rare, heavy impact in combat.",
    avoid: "Camera motion impairs aiming, reading or player comfort.",
    reduced: "Keep the camera fixed and show a static hit indicator.",
  },
};

export function cues(entry: Entry) {
  const info = guidance[entry.id];
  return info ? [info.use, ...info.examples ?? []] : [];
}

const functionalMotion = new Set(["bottom-sheet", "toast-stack", "accordion", "coach-mark", "drag-reorder", "swipe-actions", "pull-to-refresh", "hold-to-confirm"]);
const decorativeGameEffects = new Set(["screen-shake", "particle-burst", "hit-flash", "wind-sway", "afterimage", "ribbon-trail", "smear-frame", "chromatic-aberration", "iris-wipe", "palette-cycling"]);

export function supportsReduced({ area, id }: Entry) {
  return area === "ui" ? functionalMotion.has(id) : !decorativeGameEffects.has(id);
}

export function relations(entry: Entry, mobile = false) {
  const info = guidance[entry.id];
  const pairs = new Set((mobile ? phone : desktop).get(entry.id));
  if (entry.id === "shared-element") pairs.add("fade-through");
  if (entry.id === "fade-through") pairs.add("shared-element");
  const [alternative, difference] = entry.near[0];
  return {
    useWhen: info?.use ?? entry.say[0],
    avoidWhen: info?.avoid ?? `Consider ${alternative} instead for this case. ${difference}`,
    pairsWith: [...pairs],
    reducedMotion: info?.reduced ?? (supportsReduced(entry)
      ? "Keep the interaction functional and show state changes immediately without animated cues."
      : "Skip the effect. Show the outcome immediately using a static cue."),
  };
}
