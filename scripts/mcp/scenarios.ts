import type { Plan } from "./starters.ts";

/** Every `when` pattern has to match. The first matching rule wins. */
type Rule = { when: RegExp[]; unless?: RegExp; plan: Plan; mobile?: Plan };

/** Whole-word alternatives, so "dash" never matches "dashboard". */
const has = (alternatives: string) => new RegExp(`\\b(?:${alternatives})\\b`);
const plan = (picks: string[], rationale: string, apply: string): Plan => ({ picks, rationale, apply });

const attack = "attacks?|attacking|hits?|hitting|punch(?:es|ing)?|melee|swords?|slash(?:es|ing)?|strikes?|slams?|combat|blows?";
const foe = "enemy|enemies|boss|bosses|monsters?";
const auth = has("log ?in|sign ?in|sign ?up|register|registration|authentication|auth");
const steps = has("multi ?step|multiple steps|wizard|step by step|steps|(?:two|three|four|five|several|\\d+) (?:step|pages?|screens?)");
const removal = has(
  "(?:delet|archiv)(?:e|es|ing)|remov(?:e|es|ing) (?:\\w+ ){0,2}(?:items?|tasks?|messages?|emails?|notes?|rows?|records?|cards?|photos?|files?|comments?|contacts?|entry|entries|products?|events?|conversations?|users?|members?|teammates?|accounts?|workspaces?|projects?)",
);
const actionMenu = "actions? menu|overflow menu|more menu|(?:three|3) dots?(?: menu| button)?|kebab|share menu|options menu|account menu|user menu|dropdown menu|menu of actions|more actions|row actions|menu (?:on|for) (?:each|every|a|the) (?:row|item|card)";

const actionSheet = plan(
  ["bottom-sheet"],
  "A short action list is easier to reach and tap from the bottom of a phone screen.",
  "Open it from a visible button and name the item in the heading. Use full-width rows, separate the destructive action, and return focus to the button on close.",
);

const gameRules: Rule[] = [
  {
    when: [has("jump(?:s|ing)?"), has("forgiv\\w+|coyote|buffer\\w*|ledges?|edges?|late|early|unresponsive|missed|miss|ignored|eaten|dropped|before (?:landing|touching)")],
    unless: has("jump(?:s|ing)? (?:to|between)"),
    plan: plan(
      ["coyote-time", "jump-buffer"],
      "One forgives a press just after leaving a ledge, the other a press just before landing.",
      "Run both checks through one jump function. Consume the grace and the stored press together so they never grant a second jump, and keep jump height unchanged.",
    ),
  },
  {
    when: [has("jump(?:s|ing)?"), has("floaty|weight|weightless|stiff|bouncy|squash|lifeless|lively|juicy|heavy|feel|feels")],
    unless: has("jump(?:s|ing)? (?:to|between)"),
    plan: plan(
      ["squash-stretch", "contact-shadow"],
      "The body shows force while the shadow shows height and the landing spot.",
      "Deform only the sprite, never its collider. Pivot at the feet and keep the shadow on the ground below the character.",
    ),
  },
  {
    when: [has(`${foe}|${attack}`), has("telegraph\\w*|warn\\w*|dodg\\w+|react|wind ?up|unfair|fair|readable|coming|see where")],
    plan: plan(
      ["telegraph", "anticipation"],
      "The ground marker shows where the attack lands and the windup shows who is attacking.",
      "Drive both from the same attack state and end them on the damage event. Match the marker to the real damage area and lock its position before the strike.",
    ),
  },
  {
    when: [has("damage|attacks?"), has("preview\\w*|before (?:i |you |they |the player )?(?:commits?|attacks?|attacking|confirms?|play\\w*)")],
    plan: plan(
      ["damage-preview"],
      "Players can compare the outcome before spending an action.",
      "Use the same calculation for the preview and the real attack. Include blocks and lethal damage, and clear the preview on cancel or target change.",
    ),
  },
  {
    when: [has("health ?bars?|hp bars?|life bars?|damage numbers?")],
    plan: plan(
      ["ghost-health", "damage-number"],
      "The number reports one hit and the trailing bar shows its share of total health.",
      "Update both from the resolved damage event. Keep the front bar accurate, group rapid hits in the trailing bar, and keep numbers off the target's face and bar.",
    ),
  },
  {
    when: [has("player|hero|character"), has("tak(?:es?|ing) damage|gets? (?:hit|hurt)|getting (?:hit|hurt)|hurt|invincib\\w+|invulnerab\\w+")],
    plan: plan(
      ["i-frames", "knockback", "ghost-health"],
      "The player needs to notice the loss, get clear of the threat and have a chance to recover.",
      "Apply damage once, start protection on that event, and push away from the source. Return control before protection ends and stop the push at walls and ledges.",
    ),
  },
  {
    when: [has(foe), has("dies?|dying|deaths?|defeat\\w*|kill\\w*|destroyed")],
    plan: plan(
      ["hit-stop", "dissolve"],
      "The pause marks the final blow and the dissolve makes it clear the enemy is gone.",
      "Disable the enemy's collision and attacks on the final hit. Dissolve only after the pause, and spawn rewards without waiting for the effect to finish.",
    ),
  },
  {
    when: [has(attack), has("heavy|heavier|huge|boss|finisher|slams?|critical")],
    unless: has("search|page|cache|api"),
    plan: plan(
      ["hit-stop", "hit-flash", "knockback", "screen-shake"],
      "A heavy attack should feel distinct from a routine hit while keeping the target readable.",
      "Trigger feedback from one confirmed hit. Scale by damage, keep the HUD still and do nothing on a miss. Reserve the strongest cues for heavy hits.",
    ),
  },
  {
    when: [has(attack), has(`${foe}|impact\\w*|weak|punchy|crunchy|satisfying|weight|power\\w*|feel|feels|contact|lands?|connects?`)],
    unless: has("search|page|cache|api"),
    plan: plan(
      ["hit-stop", "hit-flash", "knockback"],
      "Players need to see which target took damage and where the force came from.",
      "Trigger feedback from one confirmed hit and apply knockback away from the attacker after the pause. Do nothing on a miss.",
    ),
  },
  {
    when: [has("dash|dashes|dashing"), has("player|hero|character|enemy|game|trail|speed|fast|dodge")],
    plan: plan(
      ["afterimage", "squash-stretch"],
      "The character's silhouette can show the direction of a fast dash.",
      "Start on the input frame. Leave the collider unchanged and restore the original pose as soon as the dash ends.",
    ),
  },
  {
    when: [has("loot|coins?|pickups?"), has("magnet\\w*|attract\\w*|collect\\w*|fly|flies|pull\\w*|towards?")],
    plan: plan(
      ["item-magnet"],
      "Nearby rewards reach the player without precise collection.",
      "Let a drop be seen before it moves. Attract only items the player can carry, and grant each one once on contact.",
    ),
  },
  {
    when: [has("interact\\w*|usable|nearby"), has("objects?|items?|chests?|npcs?|crops?|tools?|doors?"), has("game|player|sprites?|world|chests?|npcs?|crops?")],
    plan: plan(
      ["sprite-outline"],
      "An outline identifies the usable object without covering its artwork.",
      "Outline only the object the action button will use. Pick it by reach and facing direction, and update the prompt from the same target.",
    ),
  },
  {
    when: [has("hand of cards|cards? in (?:\\w+ )?hand|play(?:ing)? a card|card hand")],
    plan: plan(
      ["card-fan", "damage-preview"],
      "Players need to read a card in a crowded hand and check its effect before playing it.",
      "Raise the focused card above its neighbors. Show the preview once a valid target is chosen, and restore both hand and preview on cancel.",
    ),
  },
  {
    when: [has("aim|aiming|trajectory"), has("balls?|shots?|cue|pool|billiards")],
    plan: plan(
      ["ghost-ball"],
      "Showing the contact point makes the shot predictable.",
      "Use the same collision radius as the real shot. Update with the aim, stop at the first contact, and hide it when the shot starts.",
    ),
  },
  {
    when: [has("camera"), has("player|character|follow\\w*")],
    plan: plan(
      ["camera-smoothing"],
      "A steady view keeps the player and the space ahead readable.",
      "Follow after player movement updates, clamp to the level bounds, and cut directly after a teleport.",
    ),
  },
  {
    when: [has("night|lamps?|torch(?:es)?|lanterns?"), has("light\\w*|glow\\w*|dark\\w*")],
    unless: has("(?:night|dark|light) (?:mode|theme)"),
    plan: plan(
      ["lit-sprites", "color-grading"],
      "The scene can read as night while lamps still reveal nearby characters and objects.",
      "Grade the world first, then light the ground and sprites from the same lamp positions. Keep the HUD outside the grade.",
    ),
  },
];

// Permission to delete must take priority over recovery after deletion.
const agentApproval: Rule = {
  when: [has("approv(?:e|es|al|ing)|permission|confirm\\w*"), has("ai|agents?|assistant|tool calls?")],
  plan: plan(
    ["agent-approval", "agent-trace"],
    "People need to see the exact action and why it was proposed before allowing it.",
    "Put the target, content and effect above the choices, with the trace available below. Approve only that version and ask again after any edit.",
  ),
};

const removalRules: Rule[] = [
  {
    when: [has("hold(?:ing)? to|press and hold|hold(?:ing)? (?:the |a )?button"), has("confirm\\w*|delet\\w+|remov\\w+|accident\\w*|destructive|reset")],
    plan: plan(
      ["hold-to-confirm"],
      "A sustained press prevents accidental activation without opening another surface.",
      "Name the action and the hold in the label. Cancel on early release, support keyboard input, and offer a confirmation step for people who cannot hold.",
    ),
  },
  {
    when: [has("permanent|permanently|irreversible|destructive|confirm\\w*|are you sure"), has("delet\\w+|remov\\w+|eras\\w+|wip(?:e|es|ing)|actions?|reset")],
    plan: plan(
      ["alert-dialog"],
      "An action that cannot be reversed deserves a deliberate choice.",
      "Name the exact item and what will be lost. Focus the safe choice, label the other with the action, and keep the dialog open with an error if it fails.",
    ),
  },
  {
    when: [removal, has("bulk|multiple|selected|batch|several")],
    plan: plan(
      ["data-table", "sticky-actions", "undo-action"],
      "People need to see what is selected, act on it once and recover the whole batch.",
      "Show the action bar only with a selection and include the count. Distinguish this page from all results, and make one Undo restore every affected row.",
    ),
    mobile: plan(
      ["sticky-actions", "undo-action"],
      "Selection controls stay in reach and one Undo recovers the whole batch.",
      "Enter selection mode from a visible Select button. Show the count and actions at the bottom, then replace them with Undo after the action.",
    ),
  },
  {
    when: [has("swip(?:e|es|ing)"), has("delet\\w+|archiv\\w+|rows?|messages?|emails?|tasks?|actions?")],
    plan: plan(
      ["swipe-actions", "undo-action"],
      "Swiping speeds up a repeated row action and Undo makes a mistaken swipe recoverable.",
      "Keep the same action in a visible row menu. Commit past the threshold, then offer Undo that restores the row's position. Do not add a confirmation.",
    ),
  },
  {
    // Explicit recovery takes priority even for a whole project.
    when: [has("undo|reversible|restore|recoverable"), has("delet\\w+|remov\\w+|archiv\\w+|actions?|items?")],
    plan: plan(
      ["undo-action", "toast-stack"],
      "Recoverable work can happen at once, with the way back beside the result.",
      "Put Undo in the toast and restore the item's position and focus. Keep it recoverable elsewhere after the toast closes, and skip the confirmation dialog.",
    ),
  },
  {
    when: [has("(?:delet|remov)(?:e|es|ing) (?:(?:a|an|the|my|your|their|this|entire|whole|user) )*(?:accounts?|workspaces?|organi[sz]ations?|projects?|databases?|repositor(?:y|ies)|save (?:files?|slots?))")],
    plan: plan(
      ["alert-dialog"],
      "Losing this affects far more than one item, so ask before starting.",
      "Name the target and what goes with it. Focus the safe choice, label the other with the action, and keep the dialog open with an error if it fails.",
    ),
  },
  {
    when: [removal],
    unless: has("filters?"),
    plan: plan(
      ["undo-action", "toast-stack"],
      "For a routine item, quick recovery interrupts less than confirming every removal.",
      "Remove the item, then put Undo in the toast and restore its position and focus. If the backend cannot recover it, use a confirmation dialog instead.",
    ),
  },
];

const restorePosition = plan(
  ["scroll-restoration"],
  "People expect to continue browsing where they left off.",
  "Save filters, the anchor item and its offset before leaving. Restore them after data loads, then return focus without another scroll.",
);

const artwork = "thumbnails?|photos?|images?|pictures?|artworks?|album art|cover art|(?:album|record|book) covers?";
const preview = "preview(?:s|ing)?|viewers?|lightbox(?:es)?|full ?screen|larger (?:view|version)|shared element";
const otherImageActions = has("upload\\w*|hover\\w*|carousel|swip\\w*");
const openArtwork = plan(
  ["shared-element", "scroll-restoration"],
  "The selected item stays recognizable on the way in and easy to find on the way back.",
  "Use the same image and crop anchor in both views. On Back, wait for the list, restore its position, then return focus to the selected item.",
);

// A list or filter mentioned as context can otherwise trigger an unrelated table or search flow.
const navigationRules: Rule[] = [
  {
    when: [has("go back|going back|on back|return(?:ing)? (?:from|to)|back to"), has("scroll position|same (?:item|thumbnail|row)|keyboard focus|saved filters?")],
    plan: restorePosition,
  },
  {
    when: [has(`gallery|${artwork}`), has("(?:detail|preview) (?:pane|panel)|split view|beside the (?:grid|list)|(?:grid|list) visible")],
    plan: plan(
      ["resizable-panels", "fade-through", "scroll-restoration"],
      "Keeping the grid visible lets people compare entries without losing their place.",
      "Reuse the split layout. Change only the detail content and keep the selected tile in view. Make resizing optional and support arrow keys if a divider is draggable.",
    ),
    mobile: plan(
      ["shared-element", "scroll-restoration"],
      "The thumbnail connects the grid to the detail view when only one fits.",
      "Keep the preview frame stable across both views. On Back, restore filters, position and focus to the original tile.",
    ),
  },
];

const editingRules: Rule[] = [
  {
    when: [has("auto ?sav(?:e|es|ing)|save automatically|saves? (?:as|while) \\w+ typ(?:e|es|ing)|sav(?:e|es|ing) drafts?")],
    plan: plan(
      ["autosave", "error-recovery"],
      "Writing can continue while the status stays honest about what is stored.",
      "Show unsaved, saving, saved and failed states near the title. Keep a local draft on failure and prevent older responses from replacing newer text.",
    ),
  },
  {
    when: [has("inline|in place|in the cell|directly in|single (?:field|value)|click to edit|renam(?:e|es|ing)"), has("edit\\w*|chang(?:e|es|ing)|updat(?:e|es|ing)|renam(?:e|es|ing)")],
    plan: plan(
      ["inline-edit", "optimistic-ui"],
      "A single value can change where it is read, without opening another surface.",
      "Match the editor's size to the value. Save on Enter, cancel on Escape, and show the new value at once. On failure, reopen it with the rejected text and an error.",
    ),
  },
  {
    when: [has("edit|edits|editing|updat(?:e|es|ing)"), has("records?|albums?|rows?|customers?|contacts?|orders?|invoices?|products?|users?|tasks?|items?|entry|entries"), has("lists?|tables?|grids?|records?|rows?|details?|panel|dashboard")],
    plan: plan(
      ["data-table", "side-sheet", "form-field"],
      "The list stays visible for context while several fields are edited beside it.",
      "Keep the selected row marked and the list position fixed. Put Save and Cancel in the sheet footer, warn about unsaved edits, then update the row and return focus to it.",
    ),
    mobile: plan(
      ["bottom-sheet", "form-field", "sticky-actions"],
      "A focused sheet gives fields the full phone width and returns to the same list position.",
      "Keep Save above the keyboard and errors beside their fields. Guard unsaved edits on dismiss. Use a full page when the form needs more than a few fields.",
    ),
  },
  // Prefer the image over generic record details, but let an explicit edit keep its form.
  {
    when: [has(artwork), has(`${preview}|expand\\w*|enlarg\\w*|grow\\w*`)],
    unless: otherImageActions,
    plan: openArtwork,
  },
  {
    when: [has(artwork), has("open(?:s|ing)?|inspect|tap(?:s|ping)?|click(?:s|ing)?"), has("details?")],
    unless: otherImageActions,
    plan: openArtwork,
  },
  {
    when: [has("open|opens|opening|view|viewing|inspect|show|see"), has("details?"), has("lists?|tables?|rows?|records?")],
    plan: plan(
      ["data-table", "side-sheet"],
      "People can inspect one record and move to the next without leaving the table.",
      "Mark the open row and give the record its own URL. Keep table state intact, allow moving between records, and return focus to the row on close.",
    ),
    mobile: plan(
      ["shared-element", "scroll-restoration"],
      "The tapped item stays identifiable and Back returns to where the person was.",
      "Carry the item's image or title into the detail page. On Back, restore filters, list position and focus to the same item.",
    ),
  },
];

const accountRules: Rule[] = [
  {
    when: [has("buttons?|submit|submitting"), has("loading|pending|saving|success|spinner|processing")],
    plan: plan(
      ["morph-button", "error-recovery"],
      "One control can report progress and success where the person pressed.",
      "Reserve the button's width and block duplicate submissions. Confirm only after the server does. On failure, restore the action and keep the input.",
    ),
  },
  {
    when: [auth, has("resiz\\w+|sizes?|height|grow\\w*|shrink\\w*|expand\\w*|jump(?:s|ing)?|switch\\w*|toggl\\w*|between|steps?")],
    plan: plan(
      ["sign-in", "form-field", "container-resize"],
      "Different forms need different heights, but the card should still read as one place.",
      "Keep the logo and card fixed as anchors while the fields change. Preserve the email between forms, move focus to the new heading or first field, and leave room for errors.",
    ),
  },
  {
    when: [has("(?:forgot|forgotten|reset|resetting|recover|recovering|change|new) (?:(?:a|the|my|your|their) )?password|password (?:reset|recovery)")],
    plan: plan(
      ["password-reset", "form-field"],
      "People need a clear way back in without the form revealing who has an account.",
      "Return the same message for every address. Show password rules before submission, allow paste, and offer a new link from the expired state.",
    ),
  },
  {
    when: [has("otp|one time (?:code|password)|verification code|2fa|two factor|(?:six|6|four|4) digit")],
    plan: plan(
      ["otp-input", "sign-in"],
      "Code entry should support paste and lead back to the interrupted task.",
      "Use one real input behind the boxes. Show the destination with a way to change it, explain wrong and expired codes separately, then resume the original page.",
    ),
  },
  {
    when: [has("validat\\w+|(?:form|field|input) errors?|errors? (?:in|on|for|under|beside|next to) (?:\\w+ ){0,2}(?:forms?|fields?|inputs?)")],
    plan: plan(
      ["form-field", "error-recovery"],
      "An error should sit beside its cause and leave completed work intact.",
      "Validate after a field is left or on submit. Connect each message to its input, focus the first invalid field, and keep server errors separate from field errors.",
    ),
  },
  {
    when: [auth],
    unless: has("(?:sign ?up|register) (?:button|cta|link)"),
    plan: plan(
      ["sign-in", "form-field"],
      "Signing in should be quick to complete and return people to their task.",
      "Use visible labels and password manager attributes. Keep the email after an error, prevent duplicate submissions, and restore the requested page.",
    ),
  },
  {
    when: [has("(?:product|guided|feature|app|interactive) tour|walkthrough|coach ?marks?")],
    plan: plan(
      ["coach-mark", "onboarding"],
      "Tips work best attached to real controls during a first useful action.",
      "Limit the tour to controls needed for that action. Let people use the highlighted control, skip at any point, and reopen the tour from Help.",
    ),
  },
  {
    when: [has("onboard\\w*|first run|setup flow"), steps],
    plan: plan(
      ["onboarding", "wizard", "shared-axis"],
      "Small ordered decisions lead to a first result, with direction matching Next and Back.",
      "Ask only what changes the first result. Keep progress and navigation fixed while step content changes, preserve answers, allow Skip, and finish on something usable.",
    ),
  },
  {
    when: [has("onboard\\w*|first run|setup flow")],
    plan: plan(
      ["onboarding", "empty-state"],
      "The first screen can teach by helping someone create something real.",
      "Use the empty state for one starting action and an optional example. Replace it with the created result and leave extra tips for later.",
    ),
  },
  {
    when: [has("checkout|payment form")],
    plan: plan(
      ["checkout", "form-field"],
      "Buyers need a steady total and a safe way to correct payment details.",
      "Keep the order summary visible beside the form. Update the total before payment, preserve every field after a failure, and prevent duplicate charges.",
    ),
    mobile: plan(
      ["checkout", "form-field", "sticky-actions"],
      "The total and next action stay in reach while the form scrolls.",
      "Put the total and one action in the bottom bar, clear of the keyboard. Use matching input modes, preserve fields after a failure, and prevent duplicate charges.",
    ),
  },
  {
    when: [steps, has("forms?|wizard|setup|applications?|surveys?|questionnaires?")],
    plan: plan(
      ["wizard", "form-field", "shared-axis"],
      "Short steps reduce the load, and consistent direction keeps Back predictable.",
      "Keep the step list and buttons fixed while fields change. Validate the current step, preserve answers in both directions, and review everything before submission.",
    ),
  },
];

const recoverResults = plan(
  ["empty-state", "search-filter"],
  "The collection still has items. A selection has hidden them, so starting over would discard useful choices.",
  "Name the active restriction and offer one action to remove only that filter. Preserve the other filters, sorting and layout. Return focus to a stable control and announce the new count. Check for loading errors and a genuinely empty collection first.",
);

// Index the whole interaction once. Either individual pattern can also match unrelated tasks.
export const semanticScenarios = [
  {
    plan: recoverResults,
    examples: [
      "When I pick a genre with no matching items, help me see my other favorites again without resetting anything.",
      "After choosing a category the shelf shows nothing. Help me get back to my saved records and keep my sort order.",
      "Choosing another music category made my list disappear. How can I undo this choice?",
      "The filtered view is blank and I want my results back without losing other filters or sort order.",
      "I get no matches in this category. Let me undo just that choice.",
      "After selecting a tag the inbox is blank. Bring my emails back without resetting everything.",
      "Choosing a size hides all products. Let me change the size and keep the rest of the search.",
    ],
  },
];

const controlRules: Rule[] = [
  {
    when: [
      has("pric(?:e|es|ing)|billing|plans?|subscriptions?"),
      has("month(?:ly)?\\b.*\\b(?:year(?:ly)?|annual(?:ly)?)|(?:year(?:ly)?|annual(?:ly)?)\\b.*\\bmonth(?:ly)?|pric(?:e|es|ing) (?:switch|toggle)|billing (?:period|cycle|interval|switch|toggle)"),
    ],
    plan: plan(
      ["pricing-tiers", "segmented-control", "rolling-number"],
      "Visitors can compare billing periods while each plan stays in the same place.",
      "Use one control above all plans and update every price together. Reserve space for the longest price, state the billed total and saving, and carry the period into checkout.",
    ),
  },
  {
    when: [has("compar(?:e|es|ing|ison)"), has("plans?|pricing|tiers?")],
    plan: plan(
      ["pricing-tiers", "comparison-table"],
      "Cards support a quick choice and the table answers detailed questions.",
      "Keep plan order and names identical in both. Show only deciding features in the cards, and keep plan names visible while the table scrolls.",
    ),
  },
  {
    when: [has("command palette|(?:cmd|command|ctrl) k|quick switcher")],
    plan: plan(
      ["command-palette"],
      "Frequent users can reach a page or action without finding it in navigation.",
      "Show recent items before typing, group pages apart from actions, and support arrows and Enter. Offer a visible search button too.",
    ),
  },
  {
    when: [has("filters?|filtering|filtered"), has("no (?:results|matches)|zero results|nothing matches")],
    plan: recoverResults,
  },
  {
    when: [has("filter(?:s|ing)?"), has("tables?|records?|rows?|columns?")],
    plan: plan(
      ["data-table", "search-filter", "empty-state"],
      "Filters should narrow the records while the table's structure stays put.",
      "Keep active filters and the result count above stable columns. Store them in the URL, reset to the first page on change, and offer to clear one filter when nothing matches.",
    ),
    mobile: plan(
      ["search-filter", "bottom-sheet", "empty-state"],
      "Filters need room on a phone while the query and active choices stay visible.",
      "Open filters from a button showing the active count. Put the result count on Apply, keep removable chips above the list, and offer to relax one filter when nothing matches.",
    ),
  },
  {
    when: [has("filter(?:s|ing)?|search(?:ing)? (?:results?|box|bar|field|through|for|by|products?|orders?|customers?|users?|items?)")],
    unless: has("(?:photo|image|camera|audio) filters?"),
    plan: plan(
      ["search-filter", "popover", "empty-state"],
      "People can narrow results while seeing the effect of each choice.",
      "Keep the query and removable chips above the results. Apply popover choices directly, store them in the URL, and offer to relax one filter when nothing matches.",
    ),
    mobile: plan(
      ["search-filter", "bottom-sheet", "empty-state"],
      "Filters need room on a phone while the query and active choices stay visible.",
      "Open filters from a button showing the active count. Put the result count on Apply, keep removable chips above the list, and offer to relax one filter when nothing matches.",
    ),
  },
  {
    when: [has("right click|context menu")],
    plan: plan(
      ["context-menu", "dropdown-menu"],
      "Right click is a shortcut, so the same actions also need a visible button.",
      "Build both menus from one action list in the same order. Support the keyboard menu key and return focus to the item on close.",
    ),
    mobile: actionSheet,
  },
  {
    when: [has("choos(?:e|es|ing)|pick|picks|picking|select|selects|selecting"), has("countr(?:y|ies)|long list|hundreds|thousands|many options")],
    plan: plan(
      ["combobox", "form-field"],
      "Typing is faster than scanning a long list.",
      "Match common aliases and show the selected value when closed. Support arrows, Enter and Escape, and give a useful message when nothing matches.",
    ),
  },
  {
    when: [has("choos(?:e|es|ing)|pick|picks|picking|select|selects|selecting"), has("dropdown|options")],
    unless: has("actions?"),
    plan: plan(
      ["select-menu", "form-field"],
      "A select fits one value from a short, known list.",
      "Keep the label visible and show the current value. Use radio buttons when there are only a few options worth comparing.",
    ),
  },
  {
    when: [has("popover|colou?r picker|quick settings|floating panel")],
    plan: plan(
      ["popover", "origin-aware-popover"],
      "A few related controls can stay beside the thing they change.",
      "Anchor it to its button and flip it near an edge. Move focus inside, apply changes directly, and return focus on Escape. Use a menu if it only lists actions.",
    ),
    mobile: plan(
      ["bottom-sheet"],
      "A sheet gives touch controls room that an anchored panel cannot on a phone.",
      "Keep the edited content visible above it where possible. Add a visible close button, apply changes directly, and return focus to the trigger.",
    ),
  },
  {
    when: [has(actionMenu)],
    plan: plan(
      ["dropdown-menu", "origin-aware-popover"],
      "A compact menu keeps secondary actions attached to the item they affect.",
      "Anchor it to the button and label that button with the item name. Support arrows and Escape, separate the destructive action, and return focus on close.",
    ),
    mobile: actionSheet,
  },
  {
    when: [has("tooltips?|(?:explain|label|name)s? (?:\\w+ ){0,3}icons?|what (?:\\w+ ){0,2}icons? (?:do|does|means?)")],
    plan: plan(
      ["tooltip"],
      "A short label clarifies an icon without taking permanent space.",
      "Show it on hover and keyboard focus, and give the button the same accessible name. Keep essential instructions on the page.",
    ),
    mobile: plan(
      ["popover"],
      "Touch has no hover, so an explanation needs its own tap.",
      "Prefer a visible text label. For longer help, use a separate info button that opens the popover without triggering the original action.",
    ),
  },
  {
    when: [has("preferences|settings")],
    plan: plan(
      ["preferences", "choice-controls", "sticky-actions"],
      "People need to know which choices are saved and which are still pending.",
      "Group settings by topic and choose controls by meaning. Show the save bar only with pending edits, and confirm the stored values. Keep instant switches out of that form.",
    ),
  },
];

const contentRules: Rule[] = [
  {
    when: [has("stream(?:s|ing|ed)?"), has("repl(?:y|ies)|responses?|answers?|text|messages?|tokens?")],
    plan: plan(
      ["chat-thread", "streaming-text"],
      "New text should arrive without taking scroll control from the reader.",
      "Follow the reply only while the reader is at the bottom. Otherwise hold position and show Jump to latest. Keep Stop available and preserve partial text on failure.",
    ),
  },
  {
    when: [has("upload(?:s|ing)?|attach(?:ing)? files?")],
    plan: plan(
      ["file-upload"],
      "Each file can succeed or fail on its own.",
      "Show limits before selection and offer a button as well as a drop area. Track, cancel and retry files separately, and keep successful files when another fails.",
    ),
  },
  {
    when: [has("reorder(?:s|ing)?|rearrang(?:e|es|ing)|kanban|drag(?:ging)? (?:\\w+ ){0,4}(?:order|lists?|columns?)")],
    plan: plan(
      ["drag-reorder", "optimistic-ui"],
      "The new order should be visible while dragging and hold once dropped.",
      "Use a dedicated handle and offer Move up and Move down. Keep the dropped order while saving, and restore the previous one with a reason if it fails.",
    ),
  },
  {
    when: [has("sort(?:s|ing|ed)?|rank(?:s|ing|ings)?|leaderboard"), has("chang(?:e|es|ing)|positions?|rows?|lists?|leaderboard")],
    plan: plan(
      ["layout-reorder"],
      "People can follow an item to its new position after the order changes.",
      "Key rows by stable IDs, keep focus on the same item, and name the current sort. Avoid reordering while someone is interacting with a row.",
    ),
  },
  {
    when: [has("(?:photo|image|product) (?:gallery|carousel)|carousel|swip(?:e|es|ing) (?:\\w+ ){0,3}(?:photos?|images?)")],
    plan: plan(
      ["carousel", "momentum-snap"],
      "Related images can share one space and always settle on a complete view.",
      "Show part of the next image, the current position and previous and next buttons. Keep vertical page scrolling available and never advance automatically.",
    ),
  },
  {
    when: [has("cards?"), has("open|opens|opening|expand\\w*|grow\\w*"), has(`details?|${preview}`)],
    unless: otherImageActions,
    plan: openArtwork,
  },
  {
    when: [has("load more|infinite scroll|pagination|paginated?")],
    plan: plan(
      ["pagination", "scroll-restoration"],
      "People should reach more results without losing their place in earlier ones.",
      "Use page numbers for reference work and Load more for browsing. Keep loaded items on failure and restore the page and position on Back.",
    ),
  },
  {
    when: [has("(?:my|their|your) place|scroll position|back to (?:the |my )?(?:list|results)")],
    plan: restorePosition,
  },
  {
    when: [has("tabs?"), has("switch\\w*|between|indicator|active|panels?|content")],
    unless: has("tab (?:bar|key|order)"),
    plan: plan(
      ["tabs", "gliding-indicator"],
      "A single marker identifies the active section while labels stay put.",
      "Use one marker behind the labels. Preserve each panel's state, support arrow keys, and avoid a second transition on the panel content.",
    ),
  },
  {
    when: [has("(?:switch|toggle|change)\\w* (?:\\w+ ){0,3}views?|view (?:switch|toggle|switcher)|(?:list|grid) and (?:grid|list)")],
    plan: plan(
      ["segmented-control"],
      "A few alternate views should be visible and reachable in one press.",
      "Label every option and keep it above the view it changes. Preserve filters, selection and position across views where they still make sense.",
    ),
  },
  {
    when: [has("metrics?|kpis?|counters?|numbers?|stats?"), has("chang(?:e|es|ing)|updat(?:e|es|ing)|live|real time|count(?:s|ing)? up")],
    plan: plan(
      ["stat-card", "rolling-number"],
      "The label and comparison give a changing value its meaning.",
      "Update only the changed digits and keep the card's width stable. Show when the value was refreshed and batch frequent updates.",
    ),
  },
  {
    when: [has("pull(?:ing)? (?:down )?to refresh")],
    plan: plan(
      ["pull-to-refresh"],
      "The gesture suits a feed that people check from the top.",
      "Start only at the top of the list and offer a visible Refresh action. Keep existing content while loading and explain a failure.",
    ),
  },
  {
    when: [has("loading|skeletons?"), has("lists?|tables?|content|feed|cards?|data|results?|pages?|dashboard|screen|profile")],
    unless: has("fast|speed|quick"),
    plan: plan(
      ["skeleton-shimmer", "error-recovery"],
      "Stable placeholders set the layout, but a failed load needs its own state.",
      "Match the final layout and keep existing content during a refresh. Replace placeholders with a reason and Retry on failure, never an endless loading state.",
    ),
  },
  {
    when: [has("empty (?:state|list|screen|inbox|page)|no results|nothing to show")],
    plan: plan(
      ["empty-state"],
      "An empty screen should explain why it is empty and what to do next.",
      "Separate first use, no matches and completed work. Offer one relevant action, and never show this state while loading or after an error.",
    ),
  },
  {
    when: [has("offline|connection (?:lost|fails|failure)|network errors?|fail(?:s|ed) to save|failed (?:save|request)s?")],
    plan: plan(
      ["error-recovery", "callout"],
      "A lasting problem needs a lasting message and a safe way to continue.",
      "Place the callout by the affected work. Say what is safe, keep the input, and check whether the first request succeeded before retrying.",
    ),
  },
  {
    when: [has("toasts?|(?:success|saved|confirmation) message")],
    plan: plan(
      ["toast-stack"],
      "A brief result can be confirmed without interrupting the next action.",
      "Announce it politely and leave focus alone. Pause dismissal on hover or focus, and keep errors that need action on the page.",
    ),
  },
  {
    when: [has("date (?:range|picker)|(?:pick|choose|select)(?:ing)? (?:\\w+ ){0,2}dates?")],
    plan: plan(
      ["date-picker", "form-field"],
      "A calendar helps with nearby dates and typing helps with known ones.",
      "Accept typed dates and show the expected format. Explain unavailable days, state the time zone when it matters, and keep both ends of a range visible.",
    ),
  },
  {
    when: [has("diff|what changed|(?:review|compare|show|see)(?:ing)? (?:\\w+ ){0,3}(?:changes|versions|revisions)")],
    plan: plan(
      ["diff-view"],
      "Reviewers need the old and new values side by side to judge a change.",
      "Mark additions and removals with signs as well as color. Collapse unchanged parts and keep actions tied to the version being reviewed.",
    ),
  },
  {
    when: [has("(?:faqs?|questions?|answers?) (?:\\w+ ){0,3}(?:expand|open|collapse|accordion)\\w*|(?:expand|collaps|open)\\w* (?:\\w+ ){0,2}(?:faqs?|questions?|answers?)")],
    plan: plan(
      ["faq-section", "accordion"],
      "Visitors can scan every question and open only the answers they need.",
      "Make the full question row a button. Expose its expanded state and keep the opened question in place on screen.",
    ),
  },
];

const rules: Rule[] = [...gameRules, agentApproval, ...removalRules, ...navigationRules, ...editingRules, ...accountRules, ...controlRules, ...contentRules];

const project = has("landing page|marketing site|website|web app|(?:mobile|phone|chat|saas) app|saas|dashboard|portfolio|docs site|documentation|crm|(?:\\w+ )?game|platformer|app");

function normalize(goal: string) {
  return goal
    .toLowerCase()
    .replace(/['\u2019]/g, "")
    .replace(/[-_/]+/g, " ")
    .replace(/\s+/g, " ")
    // The words asking for a recommendation would otherwise read as a picker or a select.
    .replace(/\b(?:figure out|choose|pick|find|select) (?:the )?best (?:components?|motions?|patterns?)(?: (?:and|or) (?:components?|motions?|patterns?))?(?: to use)?\b/g, " ")
    .replace(/\b(?:(?:cannot|cant) (?:be )?(?:undone|undo|reversed|recovered|restored)|(?:without|no) (?:an? )?(?:undo|way back)|not (?:reversible|recoverable))\b/g, "permanent")
    // Exclude alternatives the user explicitly rejected.
    .replace(/\b(?:(?:instead of|rather than|without)(?: (?:a|an|the|any|using|opening|showing|in))*|not(?: (?:a|an|the|using|in))+) \w+(?: (?:menu|sheet|dialog|panel|page|picker))?/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const ruleFor = (text: string) => rules.find(({ when, unless }) => when.every((cue) => cue.test(text)) && !unless?.test(text));

/** "A dashboard with filters, settings and login" lists features of a project instead of describing one task. */
function listsFeatures(text: string) {
  const at = text.search(project);
  if (at < 0 || ruleFor(text.slice(0, at))) return false;
  const found = text.slice(at).split(/[,;.&]|\b(?:and|plus)\b/).map(ruleFor).filter((rule) => rule !== undefined);
  return new Set(found).size > 1;
}

/** Curated pairings for one described interaction. Broad project descriptions return undefined. */
export function scenarioFor(goal: string, mobile: boolean): Plan | undefined {
  const text = normalize(goal);
  if (listsFeatures(text)) return;
  const rule = ruleFor(text);
  return rule && ((mobile && rule.mobile) || rule.plan);
}

// Mobile variants are separate plans. A desktop editor and its phone substitute are alternatives.
export function pairings(mobile: boolean) {
  const pairs = new Map<string, Set<string>>();
  for (const rule of rules) {
    const { picks } = (mobile && rule.mobile) || rule.plan;
    for (const id of picks) {
      const partners = pairs.get(id) ?? new Set<string>();
      for (const other of picks) if (other !== id) partners.add(other);
      pairs.set(id, partners);
    }
  }
  return pairs;
}
