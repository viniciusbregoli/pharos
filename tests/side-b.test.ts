import { expect, test } from "bun:test";
import { exitSheet } from "../examples/side-b/motion.ts";
import { emptyShelf, hasEdits, originals, readShelf, selectAlbums } from "../examples/side-b/records.ts";

test("Side B keeps the original order when switching sort and filter modes", () => {
  const snapshot = JSON.stringify(originals);
  const jazz = selectAlbums(originals, false, "Jazz", "Newest release");
  expect(jazz.map((album) => album.year)).toEqual([1976, 1971, 1964]);
  const favorites = selectAlbums(originals, true, "Jazz", "Recently added");
  expect(favorites.map((album) => album.title)).toEqual(["Coastline"]);
  expect(selectAlbums(originals, true, "Ambient", "Recently added")).toEqual([]);
  expect(selectAlbums(originals, false, "All", "Artist A to Z")[0].artist).toBe("Cora James");
  expect(selectAlbums(originals, false, "All", "Title A to Z")[0].title).toBe("Blue Hour");
  expect(JSON.stringify(originals)).toBe(snapshot);
});

test("an empty genre in Favorites offers to show only the saved records", () => {
  expect(emptyShelf(originals, true, "Ambient")).toEqual({
    heading: "No Ambient favorites",
    message: "Your 4 favorites are in other genres.",
    label: "Show all favorites",
    action: "clearGenre",
  });
  const one = emptyShelf(originals.slice(0, 2), true, "Rock");
  expect(one.heading).toBe("No Rock favorites");
  expect(one.message).toBe("Your favorite is in another genre.");
  expect(one.label).toBe("Show my favorite");
  expect(one.action).toBe("clearGenre");
});

test("an empty shelf offers an action that can reveal or add records", () => {
  const unsaved = originals.map((album) => ({ ...album, favorite: false }));
  expect(emptyShelf(unsaved, true, "Ambient").action).toBe("browse");
  expect(emptyShelf(unsaved, true, "All").action).toBe("browse");
  expect(emptyShelf([originals[0]], false, "Ambient").action).toBe("clearGenre");
  expect(emptyShelf([], false, "All").action).toBe("add");
});

test("a saved shelf keeps edits and an intentionally empty collection", () => {
  const saved = [{ ...originals[0], title: "Second pressing", favorite: true }];
  expect(readShelf(JSON.stringify(saved))).toEqual(saved);
  expect(readShelf("[]")).toEqual([]);
});

test("invalid storage falls back to the sample records", () => {
  for (const value of [null, "invalid", "{}", "[null]", JSON.stringify([originals[0], originals[0]]),
    JSON.stringify([{ ...originals[1], cover: 999 }]), JSON.stringify([{ ...originals[1], genre: "invalid" }])]) {
    expect(readShelf(value)).toEqual(originals);
  }
});

test("dismissing a record checks every editable field against the saved version", () => {
  const album = originals[0];
  const data = new FormData();
  for (const [key, value] of Object.entries(album)) data.set(key, String(value));
  expect(hasEdits(album, data)).toBe(false);
  for (const [key, value] of Object.entries({ title: "Second pressing", artist: " ", year: "", genre: "Soul", cover: "4" })) {
    const saved = data.get(key)!;
    data.set(key, value);
    expect(hasEdits(album, data)).toBe(true);
    data.set(key, saved);
    expect(hasEdits(album, data)).toBe(false);
  }
});

test("a sheet without a destination closes once after its exit finishes or is cancelled", async () => {
  for (const cancelled of [false, true]) {
    const animation = Promise.withResolvers<void>();
    const attributes = new Set<string>();
    const sheet = {
      hasAttribute: (key: string) => attributes.has(key),
      setAttribute: (key: string) => attributes.add(key),
      getAnimations: () => [{ finished: animation.promise }],
    } as unknown as HTMLElement;
    let exits = 0;
    const close = () => exitSheet(sheet, () => exits++, null);
    const pending = close();
    expect(attributes.has("data-closing")).toBe(true);
    await close();
    expect(exits).toBe(0);
    if (cancelled) animation.reject(new Error("Cancelled"));
    else animation.resolve();
    await pending;
    expect(exits).toBe(1);
  }
});
