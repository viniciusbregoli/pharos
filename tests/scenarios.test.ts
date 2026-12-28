import { describe, expect, test } from "bun:test";
import { scenarioFor } from "../scripts/mcp/scenarios.ts";
import { byId } from "../src/entries/index.ts";

/** Goal, desktop picks and, where touch changes the answer, mobile picks. */
const routes: [goal: string, desktop: string, mobile?: string][] = [
  ["Edit a customer record from a list", "data-table side-sheet form-field", "bottom-sheet form-field sticky-actions"],
  ["Update a customer's details from a list", "data-table side-sheet form-field", "bottom-sheet form-field sticky-actions"],
  ["Open order details from the table", "data-table side-sheet", "shared-element scroll-restoration"],
  ["Rename a project inline, not in a dialog", "inline-edit optimistic-ui"],
  ["Change a single field directly in the table", "inline-edit optimistic-ui"],
  ["Autosave a long note", "autosave error-recovery"],

  ["A three-dot menu on each row", "dropdown-menu origin-aware-popover", "bottom-sheet"],
  ["Right-click actions on a file", "context-menu dropdown-menu", "bottom-sheet"],
  ["A color picker beside the toolbar button", "popover origin-aware-popover", "bottom-sheet"],
  ["Explain what each icon does", "tooltip", "popover"],
  ["Choose a country in an address form", "combobox form-field"],
  ["Pick one of six options from a dropdown", "select-menu form-field"],

  ["The login card changes height when switching to sign-up", "sign-in form-field container-resize"],
  ["Sign in screen for a card game", "sign-in form-field"],
  ["Forgot password", "password-reset form-field"],
  ["Enter a six-digit code", "otp-input sign-in"],
  ["Multi-step onboarding for new teams", "onboarding wizard shared-axis"],
  ["Onboarding for new teams", "onboarding empty-state"],
  ["A guided tour of the editor", "coach-mark onboarding"],
  ["A three-page application form", "wizard form-field shared-axis"],
  ["Checkout for a shop", "checkout form-field", "checkout form-field sticky-actions"],
  ["Submit button with a loading state", "morph-button error-recovery"],

  ["Switch pricing between monthly and yearly", "pricing-tiers segmented-control rolling-number"],
  ["Compare plans feature by feature", "pricing-tiers comparison-table"],
  ["Filter products by price", "search-filter popover empty-state", "search-filter bottom-sheet empty-state"],
  ["Filter rows in a table", "data-table search-filter empty-state", "search-filter bottom-sheet empty-state"],
  ["Notification preferences", "preferences choice-controls sticky-actions"],

  ["Delete a task", "undo-action toast-stack"],
  ["Remove a teammate", "undo-action toast-stack"],
  ["Delete a project, with undo", "undo-action toast-stack"],
  ["Delete my account", "alert-dialog"],
  ["Delete a note, this can't be undone", "alert-dialog"],
  ["Delete a note without undo", "alert-dialog"],
  ["Hold to delete a recording", "hold-to-confirm"],
  ["Swipe an email to archive it", "swipe-actions undo-action"],
  ["Archive multiple selected rows", "data-table sticky-actions undo-action", "sticky-actions undo-action"],

  ["Approve an email before the AI agent sends it", "agent-approval agent-trace"],
  ["Confirm before the agent deletes files", "agent-approval agent-trace"],
  ["Stream the assistant's reply", "chat-thread streaming-text"],
  ["Drag tasks to reorder them", "drag-reorder optimistic-ui"],
  ["Upload several files", "file-upload"],
  ["Tapping a photo opens it full screen", "shared-element scroll-restoration"],
  ["Loading state for a list", "skeleton-shimmer error-recovery"],

  ["Make enemy hits feel punchy", "hit-stop hit-flash knockback"],
  ["Heavy sword attacks need more impact", "hit-stop hit-flash knockback screen-shake"],
  ["Jumps should be more forgiving", "coyote-time jump-buffer"],
  ["Jumping feels floaty", "squash-stretch contact-shadow"],
  ["The boss attack feels unfair, players can't react", "telegraph anticipation"],
  ["The player gets hit by an enemy", "i-frames knockback ghost-health"],
];

test.each(routes)("%s", (goal, desktop, mobile = desktop) => {
  expect(scenarioFor(goal, false)?.picks.join(" ")).toBe(desktop);
  expect(scenarioFor(goal, true)?.picks.join(" ")).toBe(mobile);
});

describe("broad projects are left to the project recipes", () => {
  test.each([
    "SaaS landing page", "dashboard", "portfolio", "AI chat app", "docs site", "mobile app", "farm game", "action game", "card game",
    "Use the Pharos MCP and figure out the best components and motions to use",
    "Use the Pharos MCP and figure out the best components and motions to use for a SaaS landing page",
    "Landing page with pricing and FAQ",
    "Docs site with search",
    "Landing page with a sign up button",
    "A dashboard with filters, settings and login",
    "An action game with heavy hits and forgiving jumps",
  ])("%s", (goal) => {
    expect(scenarioFor(goal, false)).toBeUndefined();
    expect(scenarioFor(goal, true)).toBeUndefined();
  });
});

test("a specific task wins over the project around it", () => {
  const picks = (goal: string) => scenarioFor(goal, false)?.picks[0];
  expect(picks("SaaS landing page where pricing switches between monthly and annual")).toBe("pricing-tiers");
  expect(picks("Mobile app where people swipe to delete a task and undo it")).toBe("swipe-actions");
  expect(picks("Login and settings for my dashboard")).toBe("sign-in");
  expect(picks("Use the Pharos MCP and choose the best components and motions to use for a dropdown menu")).toBe("dropdown-menu");
});

test("similar words with another meaning do not trigger a scenario", () => {
  for (const goal of ["Jump to a section late in the page", "Search hits need more weight", "Monthly revenue by plan", "Remove the background", "A page that feels fast"])
    expect(scenarioFor(goal, false)).toBeUndefined();
});

test("pairings stay small, real and limited to one interface motion", () => {
  for (const [goal] of routes) {
    for (const mobile of [false, true]) {
      const { picks, rationale, apply } = scenarioFor(goal, mobile)!;
      expect(picks.length).toBeGreaterThan(0);
      expect(picks.length).toBeLessThanOrEqual(4);
      expect(new Set(picks).size).toBe(picks.length);
      for (const id of picks) expect(byId.has(id)).toBe(true);
      expect(picks.filter((id) => byId.get(id)!.area === "ui").length).toBeLessThanOrEqual(1);
      // Timing belongs to the entry prompts, which reduced motion can drop.
      expect(`${rationale} ${apply}`).not.toMatch(/\d+ ?ms|[\u2013\u2014]/);
    }
  }
});
