import { createSearch } from "./search.ts";
import type { Entry } from "./types.ts";

const sources: [pattern: string, page: string, note: string][] = [
  ["diff-view", "@manuarora700/components/compare", "Drag a divider over equal-sized images to inspect small changes. Provide arrow keys and a side-by-side option for differences in layout."],
  ["hero-product", "@vaib215/components/hero-with-product-mockup", "Frame the product below the headline. Check that the most informative part stays legible at phone width."],
  ["pricing-tiers", "@uilayout.contact/components/pricing", "Keep the plans aligned as the billing period changes. Update the amount and billing caption together, with immediate prices under reduced motion."],
  ["bento-grid", "@avanishverma4/components/bento-grid-01", "Use one demonstration per cell. Pause repeating effects outside the viewport and stop their timers when the cell unmounts."],
  ["mega-menu", "@manuarora700/components/navbar-menu", "Reuse the same panel as the pointer moves between triggers. Add focus and Escape behavior so hover is optional."],
  ["data-table", "@theshanelevine/components/records-table", "Give selection its own column and use consistent tag widths to keep rows easy to scan. Expose selection to assistive technology."],
  ["form-field", "@ddoemonn/components/inline-validation", "Keep a stable line for validation text. Ignore stale responses and associate the current error with its input."],
  ["file-upload", "@anubra266/components/file-upload-1", "Attach the drop target and file picker to the same input. Keep a button available for keyboard and touch users."],
  ["command-palette", "@rafa-porto/components/command-palette", "Promote recent commands above the default results. Keep history local, bounded and free of sensitive query text."],
  ["sidebar", "@uiable/components/uiable-sidebar-1", "Filter navigation within its existing groups. Restore the open group and active destination when the query clears."],
  ["combobox", "@coss.com/components/combobox", "Let people type to narrow a list. For multiple selection keep the query after the last chip and make each selection removable."],
  ["date-picker", "@johuniq/components/date-wheel-picker", "Use a wheel for touch adjustment, keeping the chosen value centered. Expose the same changes through arrow keys."],
  ["prompt-box", "@johuniq/components/ai-prompt-box", "Keep attachments and tools adjacent to the growing input. Preserve draft text when opening and closing previews."],
  ["chat-thread", "@solaceui/components/chat-messages-2", "Anchor short conversations at the bottom. Preserve chronological reading order and check the related chat helper imports."],
  ["gliding-indicator", "@ibelick/components/animated-tabs", "Move one highlight behind a set of stable labels. Give each group a separate layout ID to prevent jumps across tab bars."],
  ["rolling-number", "@ibelick/components/animated-number", "Drive the displayed number from a spring. Round only for display, reserve space for digits and announce the settled value once."],
  ["press-feedback", "@abishek1512/components/button-1", "Keep the pressed state within the original bounds. Prefer a native button so keyboard activation and disabled behavior work together."],
  ["onboarding", "@emiralbayrak038/components/onboarding-stepper", "Store field values outside the active step. When reversing direction, restore the previous answers and move focus to the step heading."],
  ["carousel", "@prebuiltui/components/image-gallery", "Use a small preview strip to switch the main image. Scope typography to the gallery so it cannot change the rest of the page."],
  ["dialog", "@originui/components/dialog", "Keep overlay, panel and close action separate. Name the dialog and return focus to the trigger after it closes."],
  ["side-sheet", "@ddoemonn/components/drawer", "Use the edge of the viewport as the panel origin. Trap focus while it is modal and give users a way to close without dragging."],
  ["dropdown-menu", "@coss.com/components/menu", "Group related actions. Use checkboxes for independent flags and radio items for a single choice, with Escape returning to the trigger."],
  ["toast-stack", "@cnippet-dev/components/toast", "Match the swipe direction to the edge where notifications appear. Pause dismissal on focus and keep recovery actions reachable."],
  ["skeleton-shimmer", "@anurag-mishra22/components/animated-loading-skeleton", "Reserve the same grid and gaps as the finished results. Suppress decorative sweeps when motion is reduced and show failures explicitly."],
  ["sign-in", "@diarmuradi/components/sign-in-3", "Keep provider sign-in and email fields distinct. Make the password visibility control a labeled button that preserves focus and the typed value."],
  ["accordion", "@ddoemonn/components/accordion", "Measure the answer as content changes. Keep the button and controlled panel associated even when the opening transition is skipped."],
  ["testimonial-wall", "@uilayout.contact/components/testimonial", "Keep each quote paired with its attribution. Use the same reading order in the markup as on the page, even if reveals are staggered."],
  ["logo-cloud", "@shaban/components/logo-cloud-5", "Reserve image dimensions and normalize the apparent size of marks with different aspect ratios. Use meaningful alt text when the brand name adds information."],
  ["empty-state", "@shadcnui-blocks/components/empty-state-04", "Lead with what belongs in the empty view and offer one next action. Keep the illustration secondary and suppress looping movement for reduced motion."],
  ["otp-input", "@ddoemonn/components/otp-input", "Handle a pasted code as one operation, even when slots look separate. Let users correct a digit without clearing the rest of the code."],
  ["wizard", "@arihantcodes_1f7b8c4d/components/multistep-form", "Use Back and Next without losing entered values. Show the step count and focus the first error before moving forward."],
  ["resizable-panels", "@preetsuthar17/components/resizable", "Separate the visible divider from its larger hit target. Set minimum pane sizes and offer keyboard resizing with a reset."],
  ["popover", "@originui/components/popover", "Position the panel relative to its trigger and leave room for it to flip at the edges. Restore focus when it closes."],
  ["bottom-sheet", "@starc007/components/beui-bottom-sheet", "Give the sheet a visible dismiss button alongside the drag gesture. Make room for the keyboard before scrolling focused fields into view."],
  ["drag-reorder", "@ddoemonn/components/reorder-list", "Keep a stable identity for each row so dragging preserves internal state. Offer keyboard moves and announce the resulting position."],
  ["streaming-text", "@ddoemonn/components/streaming-text", "Buffer incomplete words and append each completed unit once. Do not animate the entire answer again on every update."],
  ["spotlight", "@preetsuthar17/components/spotlight-card", "Measure pointer position relative to the card. Add an equally clear focus state and avoid following the pointer under reduced motion."],
  ["fat-footer", "@nevsky118/components/footer", "Group links by task and keep the markup in reading order when columns stack. Use distinct labels for repeated navigation landmarks."],
  ["closing-cta", "@tommyjepsen/components/call-to-action", "Repeat the primary action with the same label and destination as the first screen. Keep secondary links outside the decision area."],
  ["feature-grid", "@lavikatiyar/components/feature-grid", "Give features parallel headings and consistent space for icons. Check that the order still makes sense in a single column."],
];

export const examples = new Map(sources.map(([id, page, note]) => [
  id, { author: page.split("/")[0], url: "https://21st.dev/" + page, note },
]));

export function searchExamples(entries: Entry[]) {
  const index = createSearch(entries.flatMap((entry) => {
    const example = examples.get(entry.id);
    return example ? [{ ...entry, entry, from: example.author + " " + example.note }] : [];
  }));
  return (query: string) => index(query).map((match) => match.entry);
}
