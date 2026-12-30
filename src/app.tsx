import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  BookOpen,
  Boxes,
  ChevronsUpDown,
  CircleHelp,
  ClipboardList,
  Code2,
  Columns2,
  ExternalLink,
  Gamepad2,
  Layers,
  LayoutGrid,
  MousePointer2,
  Palette,
  Pause,
  Play,
  Plug,
  Search,
  Sparkles,
  Spline,
  Type,
  Waypoints,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Command, CommandInput, CommandList, CommandGroup, CommandItem, CommandEmpty } from "@/components/ui/command";
import { byId, entries } from "./entries";
import { examples, searchExamples } from "./examples";
import { createSearch } from "./search";
import { startFrom, type Brief } from "./brief";
import { recipes } from "./recipes";
import { INSTALL_GUIDE, installRequest } from "./install";
import { fixes, fixRequest, fixUrl, PROMPTS_PAGE } from "./prompts";
import { reduce, Thumbnail } from "./preview";
import { Detail, BriefEditor, CopyButton } from "./detail";

const sections = [
  ["all", "All terms", LayoutGrid],
  ["page", "Pages", Layers],
  ["part", "Components", Boxes],
  ["ux", "UX patterns", MousePointer2],
  ["flow", "User flows", Waypoints],
  ["ui", "Motion", Spline],
  ["game", "Game", Gamepad2],
  ["style", "Visual styles", Palette],
  ["type", "Type & layout", Type],
  ["compare", "Before & after", Columns2],
  ["examples", "21st.dev", Code2],
  ["library", "Libraries", BookOpen],
  ["prompt", "Prompts", Sparkles],
] as const;
type Area = (typeof sections)[number][0];
const search = createSearch(entries);
const findExamples = searchExamples(entries);
const searchFixes = createSearch(fixes.map((f) => ({ ...f, aka: [], is: f.does, group: "", build: "" })));
const count = (a: Area) =>
  a === "all" ? entries.length : a === "prompt" ? fixes.length : a === "examples" ? examples.size : entries.filter((e) => e.area === a).length;
const wide = matchMedia("(min-width:68rem)");
const shortcuts = [
  ["⌘ K", "Commands and terms"],
  ["/", "Search"],
  ["B", "Open brief"],
  ["P", "Pause or play previews"],
  ["?", "Keyboard shortcuts"],
  ["Esc", "Close or return"],
];
const initial = () => {
  const id = location.hash.slice(1);
  return id === "brief" || byId.has(id) ? id : "";
};
function readBrief(): Brief {
  try {
    const stored = JSON.parse(localStorage.getItem("pharos-brief") ?? localStorage.getItem("alexandria-brief") ?? "null");
    if (stored && Array.isArray(stored.picks))
      return { ...stored, picks: stored.picks.filter((id: string) => byId.has(id)) };
  } catch {}
  return { about: "", picks: [] };
}

function App() {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState<Area>("all");
  const [id, setId] = useState(initial);
  const [brief, save] = useState(readBrief);
  const [paused, pause] = useState(reduce.matches);
  const [overlay, setOverlay] = useState<"help" | "menu" | "commands" | "agent" | null>(null);
  const [term, setTerm] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const detail = useRef<HTMLElement>(null);
  const shelf = useRef<HTMLElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const results = useMemo(() => area === "examples" ? findExamples(query) :
    search(query).filter((e) => area === "all" || e.area === area), [area, query]);
  const prompts = useMemo(() => (area === "prompt" || area === "all" ? searchFixes(query) : []), [query, area]);
  const title = sections.find((s) => s[0] === area)![1];
  const selected = byId.get(id) ?? results[0];
  const reading = !!id;
  const toggle = () => pause((v) => !v);
  const show = (which: typeof overlay) => {
    if (which) returnTo.current = document.activeElement as HTMLElement;
    setTerm("");
    setOverlay(which);
  };
  function open(next: string, replace = false) {
    if (next !== initial()) {
      try {
        if (replace) history.replaceState(null, "", next ? "#" + next : location.pathname + location.search);
        else history.pushState({ pharos: true }, "", "#" + next);
      } catch {}
    }
    setId(next);
  }
  function back() {
    if (history.state?.pharos) history.back();
    else open("", true);
  }
  function choose(a: Area) {
    setArea(a);
    setQuery("");
    open("", true);
    shelf.current?.scrollTo(0, 0);
    setOverlay(null);
  }
  function filter(q: string) {
    setQuery(q);
    open("", true);
    shelf.current?.scrollTo(0, 0);
  }
  useEffect(() => {
    try {
      localStorage.setItem("pharos-brief", JSON.stringify(brief));
    } catch {}
  }, [brief]);
  useLayoutEffect(() => {
    detail.current?.scrollTo(0, 0);
    if (id && (document.activeElement !== input.current || !wide.matches)) detail.current?.focus({ preventScroll: true });
  }, [id, selected?.id]);
  useEffect(() => {
    const follow = () => {
      const next = initial();
      setId(next);
      if (!next)
        requestAnimationFrame(() =>
          shelf.current?.querySelector<HTMLAnchorElement>('[data-id="' + id + '"]')?.focus({ preventScroll: true }),
        );
    };
    window.addEventListener("popstate", follow);
    const keys = (ev: KeyboardEvent) => {
      if (ev.defaultPrevented || (ev.target as HTMLElement).closest('[role="dialog"]')) return;
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") {
        ev.preventDefault();
        if (!overlay) show("commands");
        return;
      }
      if (overlay || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      const target = ev.target as HTMLElement;
      if (target.matches("textarea,[contenteditable=true]")) return;
      if (ev.key === "Escape") {
        if (target === input.current) {
          filter("");
          input.current?.blur();
        } else if (reading) back();
        else if (query) filter("");
        return;
      }
      if (target.matches("input") || ev.repeat) return;
      switch (ev.key.toLowerCase()) {
        case "/":
          ev.preventDefault();
          input.current?.focus();
          input.current?.select();
          break;
        case "?":
          show("help");
          break;
        case "b":
          open("brief");
          break;
        case "p":
          toggle();
          break;
      }
    };
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("popstate", follow);
      window.removeEventListener("keydown", keys);
    };
  });
  const navigation = (
    <nav aria-label="Sections" className="space-y-1">
      {sections.map(([a, name, Icon]) => (
        <Button
          key={a}
          data-area={a}
          aria-pressed={area === a}
          variant="ghost"
          onClick={() => choose(a)}
          className="w-full justify-start gap-2.5 px-2 aria-pressed:bg-accent aria-pressed:text-accent-foreground aria-pressed:font-bold"
        >
          <Icon />
          {name}
          <span className="ml-auto text-xs tabular-nums opacity-70">{count(a)}</span>
        </Button>
      ))}
    </nav>
  );
  const home = !query && area === "all";
  const starters = recipes.filter((r) => home || r.id.endsWith("-game") === (area === "game"));
  const groups = query ? ["Matches"] : [...new Set(results.map((e) => e.group))];
  const props = { brief, save, open };
  const commands: [string, () => void][] = [
    ["Open project brief", () => open("brief")],
    ["Add Pharos to your agent", () => show("agent")],
    [paused ? "Play previews" : "Pause previews", toggle],
    ...sections.map(([a, name]): [string, () => void] => ["Browse " + name, () => choose(a)]),
  ];
  const actions = commands.filter(([label]) => label.toLowerCase().includes(term.toLowerCase()));
  const matches = overlay === "commands" ? search(term).slice(0, 24) : [];
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')!.href;
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-2 bg-navy px-4 py-3 text-slate-50 sm:gap-4 sm:px-5">
        <button
          className="flex items-center gap-2 text-2xl font-bold tracking-tight desk:w-44"
          onClick={() => choose("all")}
        >
          <img src={icon} alt="" width="38" height="38" className="rounded-lg" />
          Pharos
        </button>
        <div className="relative order-last w-full sm:order-none sm:max-w-xl sm:flex-1">
          <Search className="absolute top-3 left-3 size-4 text-slate-300" />
          <Input
            id="q"
            type="search"
            ref={input}
            value={query}
            aria-label="Search terms"
            placeholder="Describe what you saw…"
            className="h-10 border-slate-500 bg-white/5 pr-12 pl-9 text-base text-white placeholder:text-slate-300"
            onChange={(e) => filter(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && results[0]) open(results[0].id);
            }}
          />
          <button
            aria-label="Open commands"
            onClick={() => show("commands")}
            className="absolute top-2 right-2 rounded border border-slate-500 px-1.5 text-sm text-slate-200"
          >
            ⌘ K
          </button>
        </div>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Button
            id="still"
            size="icon-sm"
            variant="ghost"
            aria-label={paused ? "Play previews" : "Pause previews"}
            title={paused ? "Play previews (P)" : "Pause previews (P)"}
            onClick={toggle}
          >
            {paused ? <Play /> : <Pause />}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            title="Keyboard shortcuts (?)"
            aria-label="Keyboard shortcuts"
            onClick={() => show("help")}
          >
            <CircleHelp />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            title="Add Pharos to your agent"
            aria-label="Add to agent"
            className="hidden min-[360px]:inline-flex"
            onClick={() => show("agent")}
          >
            <Plug />
            <span className="hidden desk:inline">Add to agent</span>
          </Button>
          <Button
            id="brief"
            className="bg-beacon text-navy hover:bg-beacon-hover"
            onClick={() => {
              if (id !== "brief") open("brief");
            }}
          >
            <ClipboardList className="hidden sm:block" />
            Brief{brief.picks.length ? " (" + brief.picks.length + ")" : ""}
          </Button>
        </div>
      </header>
      <main className="grid min-h-0 flex-1 grid-cols-1 desk:grid-cols-[202px_minmax(0,1fr)_minmax(394px,36%)]">
        <aside className="hidden overflow-y-auto border-r bg-card px-3 py-6 desk:block">
          <p className="caption mb-3 px-3">Explore</p>
          {navigation}
        </aside>
        <section
          ref={shelf}
          id="shelf"
          aria-label="Terms"
          className={(reading ? "hidden desk:block " : "") + "min-w-0 space-y-8 overflow-y-auto p-4 pb-16 sm:p-6"}
        >
          <div className="sticky -top-4 z-10 sm:-top-6 flex items-center justify-between gap-2 bg-background py-2 desk:static desk:py-0">
            <h1 className="text-2xl sm:text-3xl">{query ? results.length + prompts.length + " results" : title}</h1>
            <Button variant="outline" className="desk:hidden" onClick={() => show("menu")}>
              Sections <ChevronsUpDown />
            </Button>
            {!home && (
              <Button variant="ghost" className="hidden desk:flex" onClick={() => choose("all")}>
                Reset <X />
              </Button>
            )}
          </div>
          {!query && (home || area === "page" || area === "part" || area === "game") && (
            <section className="space-y-3 rounded-xl bg-muted p-4">
              <h2 className="text-lg">Start a project</h2>
              <p className="text-sm text-muted-foreground">Choose a starting brief, then add or remove parts.</p>
              <div className="flex flex-wrap gap-2">
                {starters.map((r) => (
                  <Button
                    size="sm"
                    key={r.id}
                    variant="outline"
                    className="border-border bg-card"
                    onClick={() => {
                      save(startFrom(brief, r.id));
                      open("brief");
                    }}
                  >
                    {r.name}
                  </Button>
                ))}
              </div>
            </section>
          )}
          {groups.map((group) => {
            const items = query ? results : results.filter((e) => e.group === group);
            return (
              items.length > 0 && (
                <section key={group}>
                  {!query && <h2 className="mb-4">{group}</h2>}
                  <div className="tiles gap-x-4 gap-y-6">
                    {items.map((e) => (
                      <a
                        key={e.id}
                        data-id={e.id}
                        aria-current={selected === e && id !== "brief" ? "true" : undefined}
                        className="group tile min-w-0 rounded-lg"
                        href={"#" + e.id}
                        onClick={(ev) => {
                          if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
                          ev.preventDefault();
                          open(e.id);
                        }}
                      >
                        <div className="rounded-xl transition-shadow group-aria-current:ring-2 group-aria-current:ring-primary group-aria-current:ring-offset-2 ring-offset-background group-hover:ring-2 group-hover:ring-primary">
                          <Thumbnail entry={e} play={!paused} />
                        </div>
                        <strong className="mt-2.5 block leading-tight">{e.name}</strong>
                        <span className="mt-1 block text-sm leading-snug text-muted-foreground">
                          {area === "examples" ? examples.get(e.id)?.author : e.say[0]}
                        </span>
                      </a>
                    ))}
                  </div>
                </section>
              )
            );
          })}
          {prompts.length > 0 && (
            <section>
              <h2>Prompts for existing projects</h2>
              <p className="mt-2 text-muted-foreground">
                Summaries of{" "}
                <a className="reference" href={PROMPTS_PAGE} target="_blank" rel="noopener">
                  Emil Kowalski’s collection
                </a>
                . Copy a request that points your agent to the original.
              </p>
              {prompts.map((f) => (
                <div key={f.id} className="mt-4 flex flex-wrap items-start gap-3 border-t pt-4">
                  <div className="min-w-48 flex-1">
                    <a className="reference" href={fixUrl(f)} target="_blank" rel="noopener">
                      {f.name}
                    </a>
                    <p className="mt-1">{f.does}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{f.say.join(" · ")}</p>
                  </div>
                  <CopyButton text={fixRequest(f)} label="Copy request" />
                </div>
              ))}
            </section>
          )}
          {query && (
            <div className="space-y-3">
              {!results.length && !prompts.length && <h2>No matches here</h2>}
              {area !== "all" && (
                <Button variant="outline" onClick={() => setArea("all")}>
                  Search all sections
                </Button>
              )}
              <div>
                <CopyButton
                  label="Copy a request to add it"
                  text={`Add a term to Pharos for this description: ${query}. Check GLOSSARY.md for existing matches first, then follow the README.`}
                />
              </div>
            </div>
          )}
        </section>
        <article
          id="detail"
          ref={detail}
          tabIndex={-1}
          className={
            (reading ? "" : "hidden desk:block ") +
            "min-w-0 overflow-y-auto border-l bg-card p-4 pb-16 focus-visible:-outline-offset-2 sm:p-6"
          }
        >
          <Button variant="ghost" className="mb-4 desk:hidden" onClick={back}>
            <ArrowLeft />
            Back
          </Button>
          {id === "brief" ? (
            <BriefEditor {...props} />
          ) : selected ? (
            <Detail key={selected.id} entry={selected} {...props} />
          ) : (
            <BriefEditor {...props} />
          )}
        </article>
      </main>
      <Dialog
        open={!!overlay}
        onOpenChange={(v) => {
          if (!v) setOverlay(null);
        }}
      >
        <DialogContent
          onCloseAutoFocus={(ev) => {
            ev.preventDefault();
            const el = returnTo.current;
            if (el?.isConnected && el.offsetWidth) el.focus();
            else if (!wide.matches && detail.current?.offsetWidth) detail.current.focus();
            else input.current?.focus();
          }}
          className="max-h-[85dvh] overflow-y-auto bg-card"
        >
          <DialogTitle>
            {overlay === "help"
              ? "Keyboard shortcuts"
              : overlay === "menu"
                ? "Sections"
                : overlay === "agent"
                  ? "Add Pharos to your agent"
                  : "Jump to"}
          </DialogTitle>
          <DialogDescription className={overlay === "agent" ? "" : "sr-only"}>
            {overlay === "agent"
              ? "Paste this into Claude Code, Codex, Cursor or any agent that can run commands. It downloads the MCP server and connects it for you."
              : "Find a term or choose an action."}
          </DialogDescription>
          {overlay === "menu" ? (
            navigation
          ) : overlay === "agent" ? (
            <>
              <p className="rounded-xl bg-muted p-4 text-[15px] leading-relaxed wrap-anywhere">{installRequest}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <CopyButton text={installRequest} />
                <a className="reference text-sm" href={INSTALL_GUIDE} target="_blank" rel="noopener noreferrer">
                  Set it up by hand <ExternalLink className="inline size-3" />
                </a>
              </div>
            </>
          ) : overlay === "help" ? (
            shortcuts.map(([key, name]) => (
              <p className="flex justify-between" key={key}>
                {name}
                <kbd>{key}</kbd>
              </p>
            ))
          ) : (
            <Command shouldFilter={false}>
              <CommandInput autoFocus placeholder="Search terms and commands…" value={term} onValueChange={setTerm} />
              <CommandList>
                <CommandEmpty>No matching terms</CommandEmpty>
                {actions.length > 0 && (
                  <CommandGroup heading="Actions">
                    {actions.map(([name, run]) => (
                      <CommandItem
                        key={name}
                        value={name}
                        onSelect={() => {
                          setOverlay(null);
                          run();
                        }}
                      >
                        {name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
                {matches.length > 0 && (
                  <CommandGroup heading="Terms">
                    {matches.map((e) => (
                      <CommandItem
                        key={e.id}
                        value={e.id}
                        onSelect={() => {
                          setOverlay(null);
                          choose(e.area);
                          open(e.id);
                        }}
                      >
                        {e.name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                )}
              </CommandList>
            </Command>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
