import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowDownWideNarrow, Check, ChevronDown, CircleHelp, Heart, LayoutGrid, List, Pencil, Plus, RotateCcw, Search, Shuffle, Trash2, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { noticeDelay, saveShelf } from "./feedback";
import { Sleeve } from "./artwork";
import { genres, orders, originals, readShelf, selectAlbums, type Album, type Genre, type Order } from "./records";

type Overlay = "commands" | "help" | "detail" | "edit" | "add" | "reset";
type Notice = { message: string; undo?: () => void };
const storage = "pharos.side-b.v1";
const shortcuts = [["⌘ K / Ctrl K", "Search and commands"], ["A", "Add a record"], ["F", "Toggle favorites"], ["R", "Pick a random record"], ["V", "Switch layout"], ["U", "Undo removal"], ["?", "Show shortcuts"], ["Esc", "Close"]];
const maxYear = new Date().getFullYear() + 1;

function initialAlbums() {
  try { return readShelf(localStorage.getItem(storage)); } catch { return originals; }
}

function Editor({ initial, save }: { initial: Album; save: (album: Album) => void }) {
  const [cover, setCover] = useState(initial.cover);
  return (
    <form className="editor" onSubmit={(ev) => {
      ev.preventDefault();
      const data = new FormData(ev.currentTarget);
      save({ ...initial, title: String(data.get("title")).trim(), artist: String(data.get("artist")).trim(),
        genre: data.get("genre") as Genre, year: Number(data.get("year")), cover });
    }}>
      <label>Record title<input name="title" required maxLength={70} pattern=".*\S.*" defaultValue={initial.title}/></label>
      <label>Artist<input name="artist" required maxLength={70} pattern=".*\S.*" defaultValue={initial.artist}/></label>
      <div className="pair">
        <label>Release year<input name="year" type="number" required min="1900" max={maxYear} defaultValue={initial.year}/></label>
        <label>Genre<select name="genre" defaultValue={initial.genre}>{genres.map((g) => <option key={g}>{g}</option>)}</select></label>
      </div>
      <fieldset>
        <legend>Cover design</legend>
        <div className="designs">
          {originals.map((design) => (
            <button key={design.cover} type="button" aria-label={"Design " + (design.cover + 1)} aria-pressed={design.cover === cover} onClick={() => setCover(design.cover)}>
              <Sleeve album={design}/>
              {design.cover === cover && <Check size={18}/>}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="actions">
        <Dialog.Close className="btn">Cancel</Dialog.Close>
        <button className="btn primary">{initial.id ? "Save changes" : "Add record"}</button>
      </div>
    </form>
  );
}

function App() {
  const [albums, setAlbums] = useState(initialAlbums);
  const [favorites, setFavorites] = useState(false);
  const [genre, setGenre] = useState<Genre | "All">("All");
  const [order, setOrder] = useState<Order>(orders[0]);
  const [list, setList] = useState(false);
  const [modal, setModal] = useState<Overlay | null>(null);
  const [id, setId] = useState("");
  const [notice, setNotice] = useState<Notice>();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [volatile, setVolatile] = useState(false);
  const returnTo = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const selected = albums.find((album) => album.id === id);
  const records = selectAlbums(albums, favorites, genre, order);

  useEffect(() => {
    setVolatile(!saveShelf(() => localStorage.setItem(storage, JSON.stringify(albums))));
  }, [albums]);

  useEffect(() => {
    if (!notice || modal) {
      setHovered(false);
      setFocused(false);
      return;
    }
    const delay = noticeDelay(!!notice.undo, hovered, focused);
    if (delay === undefined) return;
    const timer = setTimeout(() => setNotice(undefined), delay);
    return () => clearTimeout(timer);
  }, [notice, hovered, focused, modal]);

  function show(next: Overlay) {
    if (!modal) returnTo.current = document.activeElement as HTMLElement;
    setModal(next);
  }
  function open(album: Album) {
    setId(album.id);
    show("detail");
  }
  function random() {
    if (records.length) open(records[Math.floor(Math.random() * records.length)]);
  }
  function browse(onlyFavorites: boolean) {
    setFavorites(onlyFavorites);
    setGenre("All");
    setModal(null);
  }
  function favorite(album: Album) {
    setAlbums(albums.map((item) => item.id === album.id ? { ...item, favorite: !item.favorite } : item));
    if (favorites && album.favorite && !modal) title.current?.focus({ preventScroll: true });
  }
  function save(album: Album) {
    if (album.id) {
      setAlbums(albums.map((item) => item.id === album.id ? album : item));
      if (genre !== "All" && genre !== album.genre) setGenre("All");
    } else {
      setAlbums([{ ...album, id: crypto.randomUUID() }, ...albums]);
      browse(false);
      setOrder(orders[0]);
    }
    setNotice({ message: album.id ? "Changes saved" : "Added to collection" });
    setModal(null);
  }
  function remove(album: Album) {
    const index = albums.indexOf(album);
    setAlbums(albums.filter((item) => item.id !== album.id));
    setModal(null);
    setNotice({ message: "Record removed", undo: () => {
      setAlbums((current) => current.toSpliced(index, 0, album));
      setNotice({ message: "Record restored" });
      requestAnimationFrame(() => document.getElementById("album-" + album.id)?.focus());
    } });
  }
  function reset() {
    setAlbums(originals);
    setList(false);
    setOrder(orders[0]);
    browse(false);
    setNotice({ message: "Sample collection restored" });
  }

  useEffect(() => {
    if (modal) panel.current?.querySelector<HTMLElement>("input,button")?.focus({ preventScroll: true });
  }, [modal]);

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if (modal || ev.defaultPrevented || ev.repeat || ev.altKey) return;
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        show("commands");
        return;
      }
      if (ev.metaKey || ev.ctrlKey || (ev.target as HTMLElement).closest("input,textarea,select,[contenteditable]")) return;
      switch (ev.key.toLowerCase()) {
        case "/": ev.preventDefault(); show("commands"); break;
        case "?": show("help"); break;
        case "a": show("add"); break;
        case "f": browse(!favorites); break;
        case "v": setList(!list); break;
        case "r": random(); break;
        case "u": notice?.undo?.(); break;
        case "escape":
          if (notice) setNotice(undefined);
          else if (genre !== "All") setGenre("All");
          else browse(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const actions: [string, () => void][] = [
    ["Add record", () => show("add")],
    [favorites ? "View collection" : "View favorites", () => browse(!favorites)],
    [list ? "Show grid" : "Show list", () => { setList(!list); setModal(null); }],
    ["Keyboard shortcuts", () => show("help")],
    ["Reset sample collection", () => show("reset")],
  ];
  if (records.length) actions.unshift(["Pick a random record", random]);
  const heading = modal === "detail" ? selected?.title : modal === "edit" ? "Edit record" : modal === "add" ? "Add record"
    : modal === "help" ? "Keyboard shortcuts" : modal === "reset" ? "Reset collection?" : "Search and commands";

  return (
    <>
      <svg aria-hidden="true" className="absolute size-0"><defs><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".64" numOctaves="3" stitchTiles="stitch"/></filter></defs></svg>
      <header className="mast">
        <div className="wrap top">
          <button className="brand" onClick={() => browse(false)} aria-label="Side B home"><span/>Side B</button>
          <nav aria-label="Shelf">
            <button aria-pressed={!favorites} onClick={() => browse(false)}>Collection</button>
            <button aria-pressed={favorites} onClick={() => browse(true)}>Favorites</button>
          </nav>
          <button className="search" aria-label="Search records and commands" onClick={() => show("commands")}><Search size={17}/><span>Search records</span><kbd>⌘ K</kbd></button>
          <button className="icon" aria-label="Keyboard shortcuts and reset" title="Shortcuts (?)" onClick={() => show("help")}><CircleHelp size={21}/></button>
        </div>
      </header>
      <main className="wrap">
        <div className="intro">
          <h1 ref={title} tabIndex={-1}>{favorites ? "Favorites" : "My collection"}<span aria-live="polite">{records.length}</span></h1>
          <div className="actions">
            <button className="btn pick" aria-label="Pick a random record" disabled={!records.length} onClick={random}><Shuffle size={17}/><span>Surprise me</span></button>
            <button className="btn primary" aria-label="Add record" onClick={() => show("add")}><Plus size={18}/><span>Add<span className="full-label"> record</span></span></button>
          </div>
        </div>
        <div className="toolbar">
          <div className="genres" role="group" aria-label="Genre">
            {(["All", ...genres] as const).map((g) => <button key={g} aria-pressed={genre === g} onClick={() => setGenre(g)}>{g}</button>)}
          </div>
          <div className="sort">
            <select className="mobile-genre" aria-label="Filter by genre" value={genre} onChange={(e) => setGenre(e.target.value as Genre | "All")}>
              <option value="All">All genres</option>
              {genres.map((g) => <option key={g}>{g}</option>)}
            </select>
            <label><ArrowDownWideNarrow size={17}/><span>{order}</span><ChevronDown size={14}/>
              <select value={order} aria-label="Sort records" onChange={(e) => setOrder(e.target.value as Order)}>
                {orders.map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
            <div className="layouts">
              <button aria-label="Grid view" aria-pressed={!list} onClick={() => setList(false)}><LayoutGrid size={17}/></button>
              <button aria-label="List view" aria-pressed={list} onClick={() => setList(true)}><List size={19}/></button>
            </div>
          </div>
        </div>
        {volatile && <p role="status">Storage unavailable. Changes last until you reload.</p>}
        <ul className={list ? "records rows" : "records grid-view"}>
          {records.map((album) => (
            <li key={album.id}>
              <button id={"album-" + album.id} className="record" onClick={() => open(album)}>
                <Sleeve album={album}/>
                <span className="caption-text">
                  <strong>{album.title}</strong>
                  <span>{album.artist} <span className="dot">·</span> {album.year}</span>
                </span>
                {list && <span className="row-genre">{album.genre}</span>}
              </button>
              <button className="heart icon" aria-label={"Favorite " + album.title} aria-pressed={album.favorite} onClick={() => favorite(album)}>
                <Heart size={19} fill={album.favorite ? "currentColor" : "none"}/>
              </button>
            </li>
          ))}
        </ul>
        {!records.length && (
          <div className="empty">
            <h2>{genre !== "All" ? "No matches in " + genre : favorites ? "No favorites yet" : "Your shelf is empty"}</h2>
            <p>{genre !== "All" ? "Try a different genre." : favorites ? "Use the heart beside a record to save it here." : "Add a record to start your collection."}</p>
            <button className="btn" onClick={() => genre !== "All" ? setGenre("All") : favorites ? browse(false) : show("add")}>
              {genre !== "All" ? "Clear filter" : favorites ? "Browse collection" : "Add a record"}
            </button>
          </div>
        )}
        <footer><button onClick={() => show("help")}><kbd>?</kbd> Keyboard shortcuts</button><button onClick={() => show("reset")}><RotateCcw size={14}/> Reset demo</button></footer>
      </main>
      <Dialog.Root open={!!modal} onOpenChange={(value) => { if (!value) setModal(null); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="veil"/>
          <Dialog.Content ref={panel} aria-describedby={undefined} className={"panel " + modal}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              const prev = returnTo.current;
              (prev?.isConnected && prev !== document.body ? prev : title.current)?.focus({ preventScroll: true });
            }}>
            <Dialog.Title className={modal === "commands" ? "sr-only" : ""}>{heading}</Dialog.Title>
            {modal === "detail" && selected && <>
              <p>{selected.artist} · {selected.year} · {selected.genre}</p>
              <Sleeve album={selected}/>
              <div className="actions">
                <button className="btn primary" onClick={() => show("edit")}><Pencil size={16}/>Edit record</button>
                <button className="btn" onClick={() => favorite(selected)} aria-pressed={selected.favorite}>
                  <Heart size={16} fill={selected.favorite ? "currentColor" : "none"}/>{selected.favorite ? "Saved" : "Favorite"}
                </button>
                <button className="icon remove" aria-label="Remove record" onClick={() => remove(selected)}><Trash2 size={18}/></button>
              </div>
            </>}
            {(modal === "add" || modal === "edit") && <Editor initial={modal === "edit" && selected ? selected : {
              id: "", artist: "", title: "", genre: genre === "All" ? "Jazz" : genre, year: new Date().getFullYear(), favorite: false, cover: 0,
            }} save={save}/>}
            {modal === "commands" && <Command>
              <CommandInput placeholder="Search title, artist or action…"/>
              <CommandList>
                <CommandEmpty>No matching records or actions.</CommandEmpty>
                <CommandGroup heading="Actions">
                  {actions.map(([label, act]) => <CommandItem key={label} onSelect={act}>{label}</CommandItem>)}
                </CommandGroup>
                <CommandGroup heading="Records">
                  {albums.map((album) => <CommandItem key={album.id} value={album.title+" "+album.artist+" "+album.id} onSelect={() => open(album)}>
                    {album.title} <span className="text-muted-foreground">{album.artist}</span>
                  </CommandItem>)}
                </CommandGroup>
              </CommandList>
            </Command>}
            {modal === "help" && <>
              <dl>{shortcuts.map(([key, action]) => <div key={key}><dt>{action}</dt><dd><kbd>{key}</kbd></dd></div>)}</dl>
              <button className="btn" onClick={() => show("reset")}><RotateCcw size={16}/> Reset demo</button>
            </>}
            {modal === "reset" && <>
              <p>Replace your changes and favorites with the original 12 sample records? This cannot be undone.</p>
              <div className="actions"><Dialog.Close className="btn">Cancel</Dialog.Close><button className="btn primary" onClick={reset}>Reset collection</button></div>
            </>}
            <Dialog.Close className="close icon" aria-label="Close"><X size={19}/></Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      {notice && !modal && (
        <div className="notice" role="status" onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
          {notice.message}
          {notice.undo && <button onClick={notice.undo}>Undo <kbd>U</kbd></button>}
          <button aria-label="Dismiss" onClick={() => setNotice(undefined)}><X size={16}/></button>
        </div>
      )}
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App/>);
