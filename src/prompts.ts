/**
 * Prompts for improving something that already exists, collected by Emil Kowalski.
 * Only the names and our own summaries live here. The wording stays with its authors, at the link.
 */
export const PROMPTS_PAGE = "https://aiforui.dev/prompts";

export type Fix = { id: string; name: string; by: string; say: string[]; does: string };

export const fixes: Fix[] = [
  { id: "polish-pass", name: "Polish pass", by: "Emil Kowalski", say: ["it works on my computer but breaks on the phone", "check it on a slow connection before we ship"], does: "Tries the app at several widths, with touch and on slow internet, and fixes what looks off." },
  { id: "layout-shift", name: "Fix layout shift", by: "Emil Kowalski", say: ["the button jumped right when I was going to click", "things move around while the page loads"], does: "Records every jump on load and after clicks, and fixes the cause by reserving the space." },
  { id: "skeleton-sizes", name: "Size skeletons to the real UI", by: "Aiden Bai", say: ["the loading placeholder is bigger than the real card", "page jumps when the skeleton goes away"], does: "Measures the loaded interface and sizes the skeletons to match it." },
  { id: "keyboard-only", name: "Keyboard only", by: "Mohak Bajaj", say: ["I can't reach the menu with Tab", "focus disappears after I close the modal"], does: "Uses the whole app without a mouse and repairs every place where focus gets lost or stuck." },
  { id: "cut-extra-words", name: "Cut the extra words", by: "Vox", say: ["there's a subtitle and helper text on everything", "too much text on the screen"], does: "Removes taglines, hints and labels nobody needs." },
  { id: "remove-the-slop", name: "Remove the slop", by: "Luke Wroblewski", say: ["it looks like every AI-made site", "too much going on, I don't know where to look"], does: "Forces a hard cut of everything that doesn't earn its place." },
  { id: "rebuild-on-a-scale", name: "Rebuild on a scale", by: "Vox", say: ["every page has different spacing", "grays and font sizes are all slightly different"], does: "Limits the app to one spacing scale, one type scale and a few colors, then rebuilds with only those." },
  { id: "implicit-state-machines", name: "Implicit state machines", by: "Steve Ruiz", say: ["loading and error show at the same time", "too many true or false flags that disagree"], does: "Finds places where scattered flags should be one clear state." },
  { id: "last-week-of-bugfixes", name: "Learn from last week's bugs", by: "Steve Ruiz", say: ["we keep fixing the same kind of bug", "something about the structure keeps breaking"], does: "Reads recent fixes and asks which design decision would have prevented them." },
  { id: "missing-10x", name: "The missing 10x", by: "Tobi Lütke", say: ["it's already fast, there's nothing left to improve", "could this run much faster"], does: "Makes the agent look for one large speedup instead of small ones." },
  { id: "smaller-bundle", name: "A smaller first load", by: "Pontus Abrahamsson", say: ["the site takes forever to open on a phone", "the first load is too heavy"], does: "Measures the first load, delays what isn't needed yet and reports before and after." },
  { id: "faster-web-fonts", name: "Faster web fonts", by: "Shu Ding", say: ["the text appears late or changes font", "fonts weigh too much"], does: "Cuts font files down to the characters the site really uses." },
  { id: "fully-verifiable", name: "Make it verifiable", by: "Matt Pocock", say: ["the agent says it's done but didn't check", "how do we know this works"], does: "Asked before starting, it makes the agent plan how it will prove the change works." },
  { id: "hand-off-the-plan", name: "Hand off the plan", by: "Mitchell Hashimoto", say: ["I like the plan but want a cheaper model to build it", "pass this to another agent"], does: "Turns an approved plan into a brief for another agent." },
  { id: "everything-broken", name: "Everything that's broken", by: "Alex Albert", say: ["go through the whole project and clean it up", "a new model came out, check everything again"], does: "Reviews the entire project, fixes what's certain and lists the rest." },
  { id: "could-this-be-simpler", name: "Could this be simpler?", by: "DHH", say: ["this is a lot of code for what it does", "feels overcomplicated"], does: "A one-line follow-up that nearly always gets a smaller version." },
  { id: "a-little-delusional", name: "A little delusional", by: "Lauren Tan", say: ["make it 100 times faster", "delete half of the code"], does: "Absurdly ambitious requests that sometimes work." },
];

export const fixUrl = (fix: Fix) => `${PROMPTS_PAGE}#${fix.id}`;
export const fixRequest = (fix: Fix) =>
  `Open ${PROMPTS_PAGE}.md and find the prompt called "${fix.name}". Show me its text first, then apply it to this project.`;
