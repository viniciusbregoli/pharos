export function saveShelf(write: () => void) {
  try {
    write();
    return true;
  } catch {
    return false;
  }
}

export function noticeDelay(hasUndo: boolean, hovered: boolean, focused: boolean) {
  if (hovered || focused) return;
  return hasUndo ? 9000 : 3000;
}
