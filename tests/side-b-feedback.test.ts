import { expect, test } from "bun:test";
import { noticeDelay, saveShelf } from "../examples/side-b/feedback.ts";

test("storage status reflects the latest attempt after a temporary failure", () => {
  let unavailable = true;
  const write = () => {
    if (unavailable) throw new Error("Storage unavailable");
  };
  expect(saveShelf(write)).toBe(false);
  unavailable = false;
  expect(saveShelf(write)).toBe(true);
});

test("Undo stays available until both pointer and keyboard have left", () => {
  expect(noticeDelay(true, true, true)).toBeUndefined();
  expect(noticeDelay(true, false, true)).toBeUndefined();
  expect(noticeDelay(true, true, false)).toBeUndefined();
  expect(noticeDelay(true, false, false)).toBe(9000);
  expect(noticeDelay(false, false, false)).toBe(3000);
});
