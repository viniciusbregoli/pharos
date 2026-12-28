import { expect, test } from "bun:test";
import { originals, readShelf, selectAlbums } from "../examples/side-b/records.ts";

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
