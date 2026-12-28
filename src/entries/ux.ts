import { C, type Pen } from "../pen.ts";
import { button, check, inGroup } from "../wire.ts";
import { seg } from "../motion.ts";

const pattern = inGroup("ux", "Everyday interactions");
const panel = (g: Pen, title: string) => {
  g.fill(C.tint);
  g.card(34, 20, 252, 160);
  g.text(title, 50, 43, 15, C.ink, "left", 700);
};
const row = (g: Pen, label: string, y: number, highlight = false) => {
  g.box(50, y - 12, 220, 24, 5, highlight ? C.selected : C.tint);
  g.text(label, 59, y, 12);
};

export const patterns = [
  pattern({
    id: "progressive-disclosure",
    name: "Progressive disclosure",
    aka: ["Advanced options"],
    say: ["hide advanced options until needed", "keep the common settings visible", "let experts see more"],
    is: "Start with the choices most people need. Reveal less common settings on request.",
    build: "A disclosure button with aria-expanded and aria-controls, or native details and summary.",
    prompt: () =>
      "Keep the essential settings visible. Put optional controls under Advanced options. Preserve their values when collapsed and reveal any hidden validation errors.",
    near: [["accordion", "An accordion is one way to reveal settings. The pattern decides which ones to hide."]],
    poster: 2100,
    draw(g, t) {
      panel(g, "Export image");
      const u = seg(t, 850, 280) - seg(t, 3600, 280);
      row(g, "Format                         PNG", 70);
      g.text(u > 0.5 ? "-   Advanced options" : "+   Advanced options", 52, 99, 12, C.accent);
      g.clip(50, 111, 220, 60 * u, 0, () => {
        row(g, "Scale                              2x", 125);
        row(g, "Color space                 sRGB", 154);
      });
      g.cursor(181, 97, t > 760 && t < 900);
    },
  }),
  pattern({
    id: "optimistic-ui",
    name: "Optimistic UI",
    aka: ["Optimistic update", "Rollback"],
    say: ["like a post instantly", "show success before the server responds", "revert when saving fails"],
    is: "Show the expected result immediately. If the request fails, restore the previous value and explain why.",
    build: "useOptimistic or a cache mutation with a snapshot, rollback and reconciliation.",
    knobs: {
      delay: { label: "Network delay", value: 1400, min: 300, max: 2800, step: 100, unit: "ms" },
      fail: { label: "Fail request", toggle: true, value: 0 },
    },
    prompt: (k) =>
      `Update likes immediately. Test with ${k.delay}ms latency and a ${k.fail ? "failed" : "successful"} response. Reconcile with the server, undo failed changes and offer retry without double counting.`,
    near: [["undo-action", "Undo is initiated by the user. A rollback follows a failure."]],
    poster: 1550,
    draw(g, t, k) {
      panel(g, "Photo of the week");
      const sent = t > 700,
        done = t > 700 + k.delay!,
        liked = sent && !(done && k.fail);
      g.lines(50, 64, [171, 132]);
      button(g, 50, 98, 90, liked ? "Liked   43" : "Like   42", liked ? C.accent : C.tint, liked ? C.paper : C.ink, 29);
      g.text(!sent ? "" : !done ? "Syncing…" : k.fail ? "Failed. Try again" : "Saved", 152, 112, 12, C.mute);
      if (sent) g.box(50, 147, 220 * seg(t, 700, k.delay!), 4, 2, C.accent);
      g.cursor(118, 116, t > 640 && t < 800);
    },
  }),
  pattern({
    id: "undo-action",
    name: "Undo pattern",
    aka: ["Reversible action", "Undo toast"],
    say: ["let me undo a deletion", "bring the row back", "archive without a confirmation"],
    is: "A reversible action can happen immediately, with a clear way to restore the item.",
    build: "Soft delete with an undo action, a live status message and a recoverable archive.",
    prompt: () =>
      "Archive the item immediately. Show an Undo action that restores its original position and focus. Keep archived items recoverable even after the message disappears.",
    near: [["alert-dialog", "Ask first when an action cannot be reversed."]],
    poster: 2200,
    draw(g, t) {
      panel(g, "Inbox");
      const gone = t > 900 && t < 3300;
      if (!gone) row(g, "Launch plan                 Archive", 74, true);
      row(g, "Design notes", gone ? 74 : 105);
      if (gone) {
        g.box(50, 127, 220, 36, 6, C.ink);
        g.text("Archived", 62, 145, 12, C.paper);
        button(g, 205, 134, 56, "Undo", C.paper, C.ink, 22);
      }
      g.cursor(231, 78 + seg(t, 1300, 1200) * 68, t > 3170 && t < 3320);
    },
  }),
  pattern({
    id: "scroll-restoration",
    name: "Scroll restoration",
    aka: ["Return to position"],
    say: ["keep my place when I go back", "remember where I was in a list", "back jumps to the top"],
    is: "Returning from a detail view restores the list position, filters and keyboard focus.",
    build: "History entry keys, stable item IDs, scroll offsets and focus with preventScroll.",
    prompt: () =>
      "Restore the list filters and the previous row at its saved viewport offset on Back. Wait for data to load, then restore keyboard focus without scrolling again.",
    near: [["scroll-scrub", "Scrolling drives an animation there. Here navigation preserves a position."]],
    poster: 3700,
    draw(g, t) {
      if (t > 1550 && t < 3000) {
        panel(g, "<  Back to results");
        g.text("Project 18", 50, 87, 23);
        g.lines(50, 117, [200, 157, 105]);
        g.cursor(69, 48);
        return;
      }
      panel(g, t > 3000 ? "Restored position" : "Results");
      g.clip(50, 56, 220, 111, 0, () => {
        for (let i = 0; i < 7; i++) row(g, "Project " + (14 + i), 70 + i * 30 - 90 * seg(t, 50, 1000), i === 4);
      });
      g.cursor(124, 102);
    },
  }),
  pattern({
    id: "inline-edit",
    name: "Inline editing",
    aka: ["In-place editing"],
    say: ["edit the title where it is", "rename without opening a modal", "click the text to change it"],
    is: "Replace a value with an editor in the same spot, keeping the surrounding context visible.",
    build: "Swap a button for a focused input. Keep the original value until save succeeds.",
    prompt: () =>
      "Edit names in place. Focus and select the current value, save with Enter, cancel with Escape and restore focus to the name. Keep rejected input available for correction.",
    near: [["side-sheet", "Better when a record has many fields to edit together."]],
    poster: 2240,
    draw(g, t) {
      panel(g, "Project details");
      const editing = t > 650 && t < 3250;
      g.text("Name", 50, 72, 12, C.mute);
      if (editing) g.frame(48, 86, 222, 31, 5, C.accent, 2);
      const s = "Coastal atlas".slice(0, Math.floor(seg(t, 1150, 1300) * 13));
      g.text(t < 1100 ? "Untitled" : s + (editing ? "|" : ""), 56, 102, 16);
      g.text(editing ? "Enter to save     Esc to cancel" : t < 650 ? "Rename" : "Saved", 50, 144, 12, C.accent);
    },
  }),
  pattern({
    id: "autosave",
    name: "Autosave",
    aka: ["Debounced saving"],
    say: ["save automatically while typing", "show when my draft is saved", "save after I stop typing"],
    is: "Changes are saved after a short pause. The status distinguishes pending edits from confirmed saves.",
    build: "Debounce writes, track revisions and ignore stale responses.",
    knobs: { wait: { label: "Idle time", value: 600, min: 200, max: 1500, step: 100, unit: "ms" } },
    prompt: (k) =>
      `Save a draft after ${k.wait}ms of inactivity. Indicate unsaved, saving and saved states. Keep a local copy on failure and never let a late response replace newer text.`,
    near: [["optimistic-ui", "Optimism concerns when to show a change. Autosave concerns when to send it."]],
    poster: 2190,
    draw(g, t, k) {
      panel(g, "Field notes");
      const elapsed = t - 1800 - k.wait!;
      g.text("Follow the river north".slice(0, Math.floor(seg(t, 0, 1800) * 22)) + (t < 1800 ? "|" : ""), 50, 85, 16);
      g.box(50, 126, 220, 1, 0, C.line);
      g.text(elapsed < 0 ? "Unsaved changes" : elapsed < 700 ? "Saving…" : "All changes saved", 50, 148, 12, C.accent);
      if (elapsed >= 700) check(g, 255, 147, C.accent, 6);
    },
  }),
  pattern({
    id: "diff-view",
    name: "Diff view",
    aka: ["Change preview", "Revision comparison"],
    say: ["show what changed between versions", "highlight added and removed lines", "review edits before applying"],
    is: "A diff pairs the old and proposed values. Signs identify removals and additions even without color.",
    build: "Line diff, unified hunks, accessible insertions and deletions.",
    prompt: () =>
      "Show a unified diff with unchanged context. Mark removed lines with minus and added lines with plus, label both for screen readers and allow accepting or rejecting each change.",
    near: [["inline-edit", "Editing changes a value. A diff lets you review that change."]],
    poster: 2200,
    draw(g, t) {
      panel(g, "Review changes");
      g.text("Delivery window", 50, 69, 12, C.mute);
      if (t < 3200) row(g, "-   5 business days", 94);
      if (t > 700) row(g, t < 3200 ? "+   2 business days" : "2 business days", t < 3200 ? 122 : 94, true);
      button(g, 199, 143, 71, t < 3200 ? "Accept" : "Applied");
      g.cursor(254, 154);
    },
  }),
  pattern({
    id: "wizard",
    name: "Multi-step wizard",
    aka: ["Form stepper", "Guided form"],
    say: ["guide me through a complicated process", "split a form into steps", "show how many steps are left"],
    is: "A long setup becomes several small decisions, with a way to revisit earlier answers.",
    build: "Step state, per-step validation, draft data and heading focus.",
    prompt: () =>
      "Divide setup into named steps. Show progress and Back, validate only the current step, preserve previous answers and let people review everything before submission.",
    near: [["onboarding", "A wizard can guide any process. Onboarding teaches a first-time user."]],
    poster: 2100,
    draw(g, t) {
      const i = Math.floor(t / 1600) % 3;
      panel(g, ["1   Name your space", "2   Invite teammates", "3   Review setup"][i]!);
      for (let j = 0; j < 3; j++) g.box(50 + j * 75, 61, 70, 4, 2, j <= i ? C.accent : C.line);
      row(g, ["Studio", "alex@example.com", "Studio    /    2 members"][i]!, 100);
      if (i) g.text("Back", 50, 147, 12, C.mute);
      button(g, 188, 135, 82, i === 2 ? "Create" : "Next", C.accent, C.paper, 24);
    },
  }),
  pattern({
    id: "sticky-actions",
    name: "Sticky action bar",
    aka: ["Persistent actions", "Sticky footer"],
    say: ["keep save visible while scrolling", "actions pinned to the bottom", "always see the checkout button"],
    is: "A strip of actions stays within reach while the content beneath it scrolls.",
    build: "position: sticky, bottom: 0, scroll-padding and safe-area-inset-bottom.",
    prompt: () =>
      "Keep Save and Cancel in a sticky bottom bar. Reserve enough space for the last field, respect device safe areas and keep focused controls above the bar.",
    near: [["fat-footer", "A page footer normally scrolls with the page."]],
    poster: 2400,
    draw(g, t) {
      panel(g, "Preferences");
      g.clip(50, 58, 220, 76, 0, () =>
        ["Email", "Language", "Region", "Time zone", "Currency", "Units"].forEach((s, i) =>
          row(g, s, 71 + i * 31 - (109 * (1 - Math.cos((t * 2 * Math.PI) / 4700))) / 2),
        ),
      );
      g.box(34, 134, 252, 1, 0, C.line);
      g.text("Cancel", 50, 155, 12, C.mute);
      button(g, 175, 143, 95, "Save changes", C.accent, C.paper, 24);
    },
  }),
];
