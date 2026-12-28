export type Plan = { picks: string[]; rationale: string; apply: string };
type Starter = Plan & { match: RegExp };

export const starters: Record<string, Starter> = {
  landing: {
    match: /\b(landing|marketing site|product launch|saas site)\b/,
    picks: ["hero-product", "zigzag-features", "closing-cta", "press-feedback"],
    rationale: "Visitors need to see the product and understand its value before committing.",
    apply: "Lead with a real product view. Pair each benefit with evidence and repeat the same primary action at the end. Reserve feedback for that action.",
  },
  app: {
    match: /\b(dashboard|admin|back office|web app|saas app|crm|analytics)\b/,
    picks: ["stat-card", "data-table", "empty-state", "skeleton-shimmer"],
    rationale: "People need to spot a change, then inspect the records behind it without losing context.",
    apply: "Link each metric to a filtered view. Keep column widths stable during loading and distinguish zero results from an empty account.",
  },
  ai: {
    match: /\b(chatbot|chat|copilot|ai assistant|conversation)\b/,
    picks: ["chat-thread", "prompt-box", "streaming-text"],
    rationale: "The conversation should stay readable while a reply arrives.",
    apply: "Keep the composer reachable. Follow new text only at the bottom, preserve scroll position while reading, and provide Stop and Jump to latest.",
  },
  mobile: {
    match: /\b(mobile|phone|ios|android|iphone|touchscreen)\b/,
    picks: ["tab-bar", "card", "bottom-sheet"],
    rationale: "Keep primary destinations reachable while inspecting an item one-handed.",
    apply: "Preserve a separate scroll position per tab. Open details over the list with a visible close control and restore focus to the item.",
  },
  portfolio: {
    match: /\b(portfolio|case studies|photography site)\b/,
    picks: ["hero-full-bleed", "shared-element", "closing-cta"],
    rationale: "The work itself should connect the index and the case study.",
    apply: "Lead with a representative still. Keep the selected image identifiable in the detail view and return to its original position on Back. End with a contact action.",
  },
  docs: {
    match: /\b(docs|documentation|knowledge base|reference site)\b/,
    picks: ["sidebar", "command-palette", "breadcrumb"],
    rationale: "Readers need both a stable map and a direct jump to a known term.",
    apply: "Mark the current article, show its ancestors, and support keyboard search. Keep navigation stationary during repeated jumps.",
  },
  "action-game": {
    match: /\b(action game|platformer|combat|brawler|shooter)\b/,
    picks: ["anticipation", "telegraph", "hit-stop"],
    rationale: "Players need to read a threat before committing and recognize contact afterward.",
    apply: "Signal the attack area during the windup. Confirm only actual hits and keep the HUD responsive.",
  },
  "farm-game": {
    match: /\b(farm|farming|cozy|cosy)\b/,
    picks: ["y-sort", "contact-shadow", "wind-sway"],
    rationale: "Overlapping crops and characters need readable depth without obscuring usable objects.",
    apply: "Sort at ground contact, anchor shadows to the feet and keep ambient effects away from interactable outlines.",
  },
  "card-game": {
    match: /\b(card game|deckbuilder|deck builder|deck building)\b/,
    picks: ["card-fan", "damage-preview"],
    rationale: "Players should be able to inspect a hand and predict the outcome before playing a card.",
    apply: "Keep the selected card legible on focus or tap. Use the same calculation for preview and resolution. Cancel restores the prior state.",
  },
};
