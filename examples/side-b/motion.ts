import { flushSync } from "react-dom";

export function changeView(update: () => void, record?: HTMLElement | null) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }
  // Only the originating record participates, even when several records share a design.
  record?.setAttribute("data-origin", "");
  const transition = document.startViewTransition(() => flushSync(update));
  transition.finished.then(() => record?.removeAttribute("data-origin"));
}

export async function exitSheet(sheet: HTMLElement, finish: () => void, record: HTMLElement | null) {
  if (sheet.hasAttribute("data-closing")) return;
  if (record?.isConnected && typeof document.startViewTransition === "function") {
    changeView(finish, record);
    return;
  }
  // Without a destination sleeve, keep the whole sheet mounted through its exit.
  sheet.setAttribute("data-closing", "");
  await Promise.allSettled(sheet.getAnimations().map((animation) => animation.finished));
  finish();
}
