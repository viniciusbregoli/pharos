export const genres = ["Jazz", "Electronic", "Soul", "Rock", "Ambient"] as const;
export type Genre = typeof genres[number];
export type Album = {
  id: string;
  title: string;
  artist: string;
  genre: Genre;
  year: number;
  cover: number;
  favorite: boolean;
};
export const orders = ["Recently added", "Artist A to Z", "Title A to Z", "Newest release"] as const;
export type Order = typeof orders[number];

const catalog: [string, string, Genre, number][] = [
  ["Solar Radio", "Theo Vale", "Jazz", 1976],
  ["Blue Hour", "Elise Arden", "Soul", 2021],
  ["Modulations", "Forma", "Electronic", 1998],
  ["Wild Bloom", "June Park", "Rock", 1984],
  ["Coastline", "Onda Trio", "Jazz", 1971],
  ["Soft Focus", "Mira Bell", "Ambient", 2018],
  ["Double Take", "The Alternates", "Soul", 1969],
  ["Intervals", "Index Club", "Electronic", 2003],
  ["Evergreen", "Low Plains", "Rock", 1991],
  ["Slow Drift", "Emil North", "Ambient", 2023],
  ["Halftone", "Cora James", "Jazz", 1964],
  ["Night Drive", "Mono Twin", "Electronic", 1987],
];

export const originals: Album[] = catalog.map(([title, artist, genre, year], cover) => ({
  id: "lp-" + cover, title, artist, genre, year, cover, favorite: [1, 4, 7, 11].includes(cover),
}));

export function hasEdits(album: Album, data: FormData) {
  return (["title", "artist", "year", "genre", "cover"] as const)
    .some((key) => data.get(key) !== String(album[key]));
}

export function readShelf(value: string | null): Album[] {
  if (value === null) return originals;
  try {
    const data = JSON.parse(value);
    if (Array.isArray(data) && data.every((item) => item && typeof item.id === "string" &&
      typeof item.artist === "string" && typeof item.title === "string" && Number.isInteger(item.year) &&
      genres.includes(item.genre) && typeof item.favorite === "boolean" && Number.isInteger(item.cover) &&
      item.cover >= 0 && item.cover < originals.length) && new Set(data.map((item) => item.id)).size === data.length) return data;
  } catch {}
  return originals;
}

export function selectAlbums(all: Album[], favorites: boolean, genre: Genre | "All", order: Order) {
  const visible = all.filter((album) => (!favorites || album.favorite) && (genre === "All" || album.genre === genre));
  if (order === "Artist A to Z") visible.sort((a, b) => a.artist.localeCompare(b.artist));
  if (order === "Title A to Z") visible.sort((a, b) => a.title.localeCompare(b.title));
  if (order === "Newest release") visible.sort((a, b) => b.year - a.year);
  return visible;
}

export function emptyShelf(albums: Album[], favorites: boolean, genre: Genre | "All") {
  if (favorites) {
    const count = albums.filter((album) => album.favorite).length;
    if (count && genre !== "All") {
      return {
        heading: `No ${genre} favorites`,
        message: count === 1 ? "Your favorite is in another genre." : `Your ${count} favorites are in other genres.`,
        label: count === 1 ? "Show my favorite" : "Show all favorites",
        action: "clearGenre",
      } as const;
    }
    return {
      heading: "No favorites yet", message: "Use the heart beside a record to save it here.",
      label: "Browse collection", action: "browse",
    } as const;
  }
  if (genre !== "All") {
    return {
      heading: `No matches in ${genre}`, message: "Try a different genre.",
      label: "Clear filter", action: "clearGenre",
    } as const;
  }
  return {
    heading: "Your shelf is empty", message: "Add a record to start your collection.",
    label: "Add a record", action: "add",
  } as const;
}
