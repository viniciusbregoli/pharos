import { useState, type ReactNode } from "react";
import { Check, Copy, ExternalLink, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { byId } from "./entries";
import { examples } from "./examples";
import { AREAS, briefText, installCommand, type Brief } from "./brief";
import { Demo, Thumbnail } from "./preview";
import { defaults } from "./player";
import type { Entry, Knobs } from "./types";

async function copy(text: string) {
  try {
    await Promise.race([navigator.clipboard.writeText(text), new Promise((_, reject) => setTimeout(reject, 350))]);
    return true;
  } catch {
    const previous = document.activeElement;
    const field = document.createElement("textarea");
    field.style.cssText = "position:fixed;opacity:0;top:0";
    field.value = text;
    document.body.append(field);
    field.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      field.remove();
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    }
  }
}

export function CopyButton({
  text,
  label = "Copy prompt",
  small = false,
}: {
  text: string;
  label?: string;
  small?: boolean;
}) {
  const [result, setResult] = useState<boolean>();
  return (
    <>
      <Button
        variant={small ? "ghost" : "default"}
        size={small ? "sm" : "default"}
        aria-live="polite"
        onClick={async () => {
          setResult(await copy(text));
          setTimeout(() => setResult(undefined), 2200);
        }}
      >
        {result ? <Check /> : <Copy />}
        {result ? "Copied" : label}
      </Button>
      {result === false && (
        <Textarea readOnly autoFocus onFocus={(e) => e.target.select()} aria-label="Copy manually" value={text} />
      )}
    </>
  );
}

type Props = { brief: Brief; save: (next: Brief) => void; open: (id: string) => void };
function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3>{heading}</h3>
      {children}
    </section>
  );
}
export function BriefEditor({ brief, save, open }: Props) {
  const [removed, setRemoved] = useState<Brief>();
  const text = briefText(brief);
  return (
    <div className="space-y-5">
      <h2 className="text-3xl">Project brief</h2>
      <label className="block font-semibold">
        What are you making?
        <Textarea
          id="about"
          className="mt-2 bg-card font-normal"
          rows={3}
          placeholder="A shop for handmade ceramics. Warm colors, lots of photos."
          value={brief.about}
          onChange={(e) => save({ ...brief, about: e.target.value })}
        />
      </label>
      {!brief.picks.length ? (
        <>
          <p>Start with a project template or choose Add to brief on any term.</p>
          {removed && (
            <Button onClick={() => save({ ...removed, about: brief.about })}>
              Restore {removed.picks.length} selections
            </Button>
          )}
        </>
      ) : (
        <>
          {AREAS.map(([area, title]) => {
            const items = brief.picks.map((id) => byId.get(id)!).filter((e) => e.area === area);
            return (
              items.length > 0 && (
                <Section key={area} heading={title}>
                  {items.map((e) => (
                    <div key={e.id} className="flex items-center gap-3">
                      <div className="w-16 shrink-0">
                        <Thumbnail entry={e} />
                      </div>
                      <button className="flex-1 text-left hover:underline" onClick={() => open(e.id)}>
                        {e.name}
                      </button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={"Remove " + e.name}
                        onClick={() => save({ ...brief, picks: brief.picks.filter((id) => id !== e.id) })}
                      >
                        <X />
                      </Button>
                    </div>
                  ))}
                </Section>
              )
            );
          })}
          <div className="flex gap-2">
            <CopyButton text={text} label="Copy brief" />
            <Button
              variant="outline"
              onClick={() => {
                setRemoved(brief);
                save({ about: brief.about, picks: [] });
              }}
            >
              Remove all
            </Button>
          </div>
          <p className="rounded-xl bg-muted p-4 text-sm whitespace-pre-wrap wrap-anywhere">{text}</p>
        </>
      )}
    </div>
  );
}

export function Detail({ entry, brief, save, open }: Props & { entry: Entry }) {
  const [knobs, setKnobs] = useState({ ...defaults(entry), ...brief.settings?.[entry.id] });
  const selected = brief.picks.includes(entry.id);
  const settings = (k: Knobs) => ({ ...brief.settings, [entry.id]: k });
  const commands = entry.setup ?? (entry.shadcn ? [installCommand([entry])] : []);
  const prompt = entry.prompt(knobs);
  const example = examples.get(entry.id);
  const links = entry.links?.filter(([, url]) => url !== example?.url) ?? [];
  return (
    <div className="space-y-5">
      <div>
        <p className="caption mb-2">{entry.group}</p>
        <h2 className="text-3xl">{entry.name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{entry.aka.join(" · ")}</p>
      </div>
      <Demo
        entry={entry}
        knobs={knobs}
        change={(k) => {
          setKnobs(k);
          if (selected) save({ ...brief, settings: settings(k) });
        }}
      />
      <p>{entry.is}</p>
      {entry.area === "library" && (
        <Section heading="When to choose it">
          <p>{entry.build}</p>
        </Section>
      )}
      {example && (
        <section className="space-y-2 rounded-xl border p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3>21st.dev example</h3>
            <a className="reference" href={example.url} target="_blank" rel="noopener noreferrer">
              {example.author} <ExternalLink className="inline size-3" />
            </a>
          </div>
          <p>{example.note}</p>
          <CopyButton small label="Copy for agent" text={`Use Pharos get_pattern for ${entry.id}. Study the example by ${example.author} at ${example.url}. ${example.note} Reuse the project's components and tokens. Show before and after when editing an existing component.`} />
        </section>
      )}
      {(links.length > 0 || commands.length > 0) && (
        <Section heading={entry.area === "library" ? "Get started" : commands.length ? "Install" : "Examples"}>
          {commands.map((cmd) => (
            <div key={cmd} className="flex items-center justify-between gap-2 rounded-lg bg-muted p-2 pl-3">
              <code className="text-xs wrap-anywhere">{cmd}</code>
              <CopyButton small text={cmd} label="Copy" />
            </div>
          ))}
          {links.map(([label, url]) => (
            <a className="reference block text-sm" href={url} key={url} target="_blank" rel="noopener noreferrer">
              {label} <ExternalLink className="inline size-3" />
            </a>
          ))}
        </Section>
      )}
      <div className="space-y-3 rounded-xl bg-muted p-4">
        <h3>Tell the agent</h3>
        <p className="text-[15px] leading-relaxed">{prompt}</p>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={prompt} />
          <Button
            variant="outline"
            aria-pressed={selected}
            onClick={() =>
              save({
                ...brief,
                settings: settings(knobs),
                picks: selected ? brief.picks.filter((id) => id !== entry.id) : [...brief.picks, entry.id],
              })
            }
          >
            {selected ? <Check /> : <Plus />}
            {selected ? "In the brief" : "Add to brief"}
          </Button>
        </div>
      </div>
      {entry.from && <p className="text-muted-foreground">{entry.from}</p>}
      <Separator />
      <Section heading="Related terms">
        {entry.near.map(([id, why]) => (
          <p key={id}>
            <button className="reference" onClick={() => open(id)}>
              {byId.get(id)!.name}
            </button>{" "}
            {why}
          </p>
        ))}
      </Section>
      <Section heading="You might say">
        {entry.say.map((s) => (
          <p key={s} className="text-muted-foreground">
            “{s}”
          </p>
        ))}
      </Section>
      {entry.area !== "library" && (
        <Section heading={entry.steps ? "Sequence" : "Look for in code"}>
          <p>{entry.build}</p>
        </Section>
      )}
    </div>
  );
}
