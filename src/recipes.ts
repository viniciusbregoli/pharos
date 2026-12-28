/** Starting points: what a project of this kind usually needs, in build order. */
export type Recipe = { id: string; name: string; what: string; picks: string[] };

export const recipes: Recipe[] = [
  { id: "landing", name: "Landing page", what: "a landing page", picks: ["container-width", "navbar", "hero-product", "logo-cloud", "zigzag-features", "bento-grid", "testimonial-wall", "pricing-tiers", "faq-section", "closing-cta", "fat-footer", "press-feedback"] },
  { id: "app", name: "Dashboard or web app", what: "a web app", picks: ["sidebar", "stat-card", "data-table", "side-sheet", "dropdown-menu", "command-palette", "form-field", "empty-state", "skeleton-shimmer", "toast-stack", "alert-dialog"] },
  { id: "ai", name: "AI chat app", what: "an AI chat app", picks: ["sidebar", "chat-thread", "prompt-box", "streaming-text", "agent-trace", "empty-state", "command-palette", "toast-stack"] },
  { id: "mobile", name: "Phone app", what: "a phone app", picks: ["tab-bar", "card", "bottom-sheet", "swipe-actions", "pull-to-refresh", "form-field", "skeleton-shimmer", "press-feedback"] },
  { id: "portfolio", name: "Portfolio", what: "a portfolio site", picks: ["container-width", "navbar", "hero-full-bleed", "split-text", "carousel", "shared-element", "sticky-stack", "closing-cta", "fat-footer"] },
  { id: "docs", name: "Docs site", what: "a documentation site", picks: ["navbar", "sidebar", "command-palette", "breadcrumb", "tabs", "callout", "accordion", "pagination"] },
  { id: "action-game", name: "Action game", what: "a 2D action game", picks: ["squash-stretch", "anticipation", "coyote-time", "jump-buffer", "telegraph", "hit-stop", "hit-flash", "knockback", "hitstun", "screen-shake", "particle-burst", "camera-smoothing"] },
  { id: "farm-game", name: "Cozy or farm game", what: "a cozy 2D game", picks: ["walk-cycle", "idle-breathing", "autotiling", "y-sort", "contact-shadow", "lit-sprites", "color-grading", "wind-sway", "sprite-outline", "item-magnet"] },
  { id: "card-game", name: "Card or pool game", what: "a card or pool game", picks: ["card-fan", "tilt-card", "damage-preview", "retrigger", "ghost-ball", "ribbon-trail", "rolling-number", "screen-shake"] },
];
