import { C } from "../pen.ts";
import { button, inGroup } from "../wire.ts";
import { seg } from "../motion.ts";

const flow = inGroup("flow", "From start to finish");
type Screen = [title: string, field: string, action: string, guidance: string];
const sequence = (
  id: string,
  name: string,
  alias: string,
  say: string[],
  purpose: string,
  near: string,
  screens: Screen[],
) => {
  const steps = screens.map(([title, , , guidance]) => title + ". " + guidance);
  return flow({
    id,
    name,
    aka: [alias],
    say,
    steps,
    is: purpose,
    build: screens.map(([title]) => title).join(" → "),
    prompt: () => "Build the following flow for " + name.toLowerCase() + ". " + steps.join(" "),
    near: [[near, "Use this pattern within the flow."]],
    len: screens.length * 2200,
    poster: 3300,
    draw(g, t) {
      const i = Math.floor(t / 2200) % screens.length;
      const [title, field, action] = screens[i]!;
      const u = t % 2200;
      g.fill(C.tint);
      g.card(22, 14, 276, 172, 12);
      const w = 236 / screens.length;
      screens.forEach((_, j) => g.box(44 + j * w, 30, w - 4, 4, 2, j <= i ? C.accent : C.line));
      g.group({ x: 12 * (1 - seg(u, 0, 240)), a: seg(u, 0, 180) }, () => {
        g.text(title, 44, 61, 17, C.ink, "left", 700);
        g.box(44, 83, 232, 32, 5, C.tint);
        g.text(field, 54, 99, 12);
        g.text(`${i + 1} / ${screens.length}`, 44, 149, 12, C.mute);
        button(g, 137, 135, 139, action, C.accent, C.paper, 28);
      });
      if (u > 800) g.cursor(253, 180 - seg(u, 800, 900) * 31, u > 1850);
    },
  });
};

export const flows = [
  sequence(
    "onboarding",
    "Onboarding",
    "First-run experience",
    ["teach a new user", "walk me through first setup", "first time opening the app"],
    "Get someone to their first useful result before introducing optional features.",
    "coach-mark",
    [
      ["Choose a goal", "Plan a launch", "Continue", "Ask what the person wants to do and let them skip setup."],
      ["Start with a template", "Launch checklist", "Use template", "Show a populated example they can edit."],
      [
        "Create your first task",
        "Pick a launch date",
        "Add task",
        "Guide one real action and save progress if they leave.",
      ],
      ["Your board is ready", "1 task added", "Open board", "Land on the saved result and offer optional tips."],
    ],
  ),
  sequence(
    "sign-in",
    "Authentication",
    "Login flow",
    ["sign into my account", "log in with a code", "return after signing in"],
    "Verify identity and return to the page the person originally requested.",
    "otp-input",
    [
      ["Sign in", "alex@example.com", "Send code", "Collect an email and allow password manager completion."],
      ["Check your email", "6 digit code", "Verify", "Support pasting the full code and changing the address."],
      ["Code expired", "Request a new code", "Resend", "Explain expiry and show when resending is available."],
      ["New code received", "••••••", "Verify", "Prevent duplicate submissions while checking the code."],
      ["Signed in", "Returning to your draft", "Open draft", "Restore the intended destination and unfinished work."],
    ],
  ),
  sequence(
    "password-reset",
    "Password recovery",
    "Forgot password",
    ["reset my password", "locked out of account", "send a recovery link"],
    "Recover access without revealing whether a particular address has an account.",
    "form-field",
    [
      ["Recover access", "alex@example.com", "Send reset link", "Ask for an email address."],
      [
        "Check your inbox",
        "If registered, a link is on its way",
        "Open reset link",
        "Use the same acknowledgement for every address. Offer a fresh link if the first expires.",
      ],
      [
        "Set a new password",
        "••••••••••••",
        "Update password",
        "Allow paste and password managers. Show requirements before submission.",
      ],
      ["Password updated", "Sign in with the new password", "Sign in", "Confirm the reset and return to sign-in."],
    ],
  ),
  sequence(
    "checkout",
    "Checkout",
    "Purchase flow",
    ["pay for my cart", "place an order", "shipping and payment"],
    "Move from cart to receipt while keeping the order total visible.",
    "sticky-actions",
    [
      [
        "Shopping bag",
        "2 prints                                  $40",
        "Checkout",
        "Show quantities, subtotal and a way to edit the cart.",
      ],
      [
        "Delivery",
        "Standard shipping                $5",
        "Continue",
        "Offer guest checkout and update the total with delivery costs.",
      ],
      ["Payment", "Card ending 4082", "Review order", "Keep the address when payment fails and allow changing the method."],
      [
        "Review order",
        "Total                                       $45",
        "Pay $45",
        "Show the final amount and prevent duplicate charges.",
      ],
      ["Order confirmed", "Receipt #1402", "View order", "Display confirmation and a durable receipt link."],
    ],
  ),
  sequence(
    "search-filter",
    "Search and filtering",
    "Faceted search",
    ["narrow down results", "filter by price", "remove a filter"],
    "Refine results without losing the query or the way back.",
    "scroll-restoration",
    [
      ["Search", "Desk lamps", "Find lamps", "Keep the query visible and support Enter."],
      ["38 lamps", "Brass    +    Under $20", "Apply filters", "Show selected filters as removable chips."],
      [
        "No matches",
        "Brass    +    Under $20",
        "Remove price limit",
        "Offer to relax one constraint without clearing everything.",
      ],
      [
        "6 brass lamps",
        "Orbit lamp                           $59",
        "View lamp",
        "Keep filters in the URL and restore list position on Back.",
      ],
    ],
  ),
  sequence(
    "file-upload",
    "File upload",
    "Upload queue",
    ["upload a file", "retry a failed upload", "drag and drop a photo"],
    "Give each file its own progress, cancellation and recovery controls.",
    "progress-spinner",
    [
      [
        "Choose files",
        "PNG or JPEG up to 10 MB",
        "Browse files",
        "Offer a file picker alongside drag and drop. Show size and type limits first.",
      ],
      [
        "Uploading",
        "coast.png                           64%",
        "Cancel upload",
        "Report actual progress per file and allow cancellation.",
      ],
      [
        "Connection lost",
        "coast.png                     Paused",
        "Retry",
        "Keep successful files and resume the failed transfer where supported.",
      ],
      [
        "Upload complete",
        "coast.png                       2.1 MB",
        "Use image",
        "Confirm processing finished before offering the result.",
      ],
    ],
  ),
  sequence(
    "preferences",
    "Settings and preferences",
    "Account settings",
    ["change my settings", "save notification choices", "leave with unsaved changes"],
    "Keep persisted preferences distinct from pending edits.",
    "sticky-actions",
    [
      [
        "Notifications",
        "Email digest                     Daily",
        "Edit frequency",
        "Show current values grouped by topic.",
      ],
      [
        "Choose frequency",
        "Weekly                              Mon",
        "Preview changes",
        "Mark changed values and offer Cancel.",
      ],
      [
        "Unsaved changes",
        "Daily   →   Weekly",
        "Save changes",
        "Ask before abandoning a dirty form. Allow returning to edit.",
      ],
      [
        "Preferences saved",
        "Next digest on Monday",
        "Done",
        "Confirm the saved value and keep edits available if saving fails.",
      ],
    ],
  ),
  sequence(
    "agent-approval",
    "AI chat and agent approval",
    "Human in the loop",
    ["approve an agent action", "review before sending", "chat asks permission"],
    "Separate a proposed external action from permission to perform it.",
    "agent-trace",
    [
      [
        "Ask the assistant",
        "Draft an update for the team",
        "Create draft",
        "Show the request and a way to stop generation.",
      ],
      ["Draft ready", "Project update       3 recipients", "Review", "Preview the exact contents, recipients and effects."],
      [
        "Allow this send?",
        "One email to 3 recipients",
        "Approve once",
        "Offer edit, deny and explicit one-time approval. Wait for a choice.",
      ],
      [
        "Sending",
        "Approved draft only",
        "View progress",
        "Run only the approved action. Require new approval after edits.",
      ],
      ["Email sent", "Delivered to 3 recipients", "View receipt", "Show the actual outcome or a safe retry if it failed."],
    ],
  ),
  sequence(
    "error-recovery",
    "Error recovery",
    "Retry flow",
    ["try again without losing work", "save failed", "recover from an error"],
    "Preserve effort and provide a specific next action after failure.",
    "autosave",
    [
      ["Save note", "Trip itinerary", "Save", "Keep a draft until the server confirms the write."],
      ["You're offline", "Draft saved on this device", "Retry", "Explain what failed, what is safe and how to recover."],
      ["Reconnected", "Checking last save…", "Check status", "Check whether the first request succeeded before retrying."],
      ["Note saved", "Trip itinerary", "View note", "Confirm success once and restore focus to the edited record."],
    ],
  ),
];
