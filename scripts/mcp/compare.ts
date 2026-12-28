import { writeFile } from "node:fs/promises";
import { extname, isAbsolute } from "node:path";
import { z } from "zod/v4";
import { patternId, projectKey } from "./memory.ts";
import { pattern } from "./catalog.ts";

export const review = z.strictObject({ projectKey, patterns: z.array(patternId).min(1).max(8) });
type Review = z.infer<typeof review>;

const formats = new Map([
  [".png", "image/png"], [".jpg", "image/jpeg"], [".jpeg", "image/jpeg"], [".webp", "image/webp"],
  [".mp4", "video/mp4"], [".webm", "video/webm"],
]);

export const captureGuide = [
  "Before editing, capture the existing component. Repeat after editing with the same data, viewport, theme, focus and interaction.",
  "Use two screenshots for layout or two short recordings starting at the same trigger for motion. Exclude sensitive data.",
  "Call compare with both local paths and review containing the projectKey and applied pattern IDs. Run its command and show the resulting file. If capture is unavailable, state what is missing. Never invent a baseline.",
].join(" ");

function mediaTypes(before: string, after: string, output: string) {
  if (![before, after, output].every((path) => isAbsolute(path) && !/[\0\r\n]/.test(path)))
    throw new Error("Use absolute local paths.");
  if (extname(output).toLowerCase() !== ".html") throw new Error("Choose a new .html file for the comparison.");
  const left = formats.get(extname(before).toLowerCase());
  const right = formats.get(extname(after).toLowerCase());
  if (!left || !right || left.split("/")[0] !== right.split("/")[0] || before === after)
    throw new Error("Choose two different screenshots (PNG, JPEG, WebP) or two recordings (MP4, WebM).");
  return [left, right];
}

// Only the explicitly run local command can read captures. The server never receives their contents.
export function comparisonCommand(before: string, after: string, output: string, context?: Review) {
  mediaTypes(before, after, output);
  const args = [process.execPath, process.argv[1], "compare", before, after, output];
  if (context) args.push(JSON.stringify(review.parse(context)));
  return args.map((value) => "'" + value.replaceAll("'", "'\\''") + "'").join(" ");
}

function feedbackPanel(context: Review) {
  const { projectKey, patterns } = review.parse(context);
  const options = [...new Set(patterns)].map(id => `<option value="${id}">${pattern(id).name}</option>`);
  return `<section data-project="${projectKey}" aria-label="Project feedback">
<label>Rate a pattern for <strong>${projectKey}</strong><select id="pattern">${options.join("")}</select></label>
<div><button data-vote="preferred">Prefer <kbd>P</kbd></button>
<button data-vote="rejected">Reject <kbd>R</kbd></button>
<button data-vote="clear">Clear vote <kbd>C</kbd></button></div>
<p role="status">Choose a verdict to copy a message. Paste it into your agent to save it in Pharos.</p>
<textarea hidden readonly aria-label="Feedback message"></textarea>
</section>`;
}

export async function compare(before: string, after: string, output: string, context?: Review) {
  const types = mediaTypes(before, after, output);
  const videos = types[0].startsWith("video/");
  const panels = await Promise.all([before, after].map(async (path, index) => {
    const file = Bun.file(path);
    if (!file.size || file.size > 32 * 1024 * 1024) throw new Error("Use nonempty captures up to 32 MiB each.");
    const src = "data:" + types[index] + ";base64," + (await file.bytes()).toBase64();
    const label = index ? "After" : "Before";
    const media = videos ? `<video muted playsinline preload="auto" aria-label="${label}" src="${src}"></video>` : `<img alt="${label}" src="${src}">`;
    return `<figure><figcaption>${label}</figcaption>${media}</figure>`;
  }));
  const html = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; media-src data:">
<title>Pharos | Before and after</title>
<style>
:root{color-scheme:light}*{box-sizing:border-box}body{margin:0 auto;padding:clamp(16px,4vw,56px);max-width:1800px;background:#f8f9fb;color:#172033;font:16px system-ui}
header,nav,footer{display:flex;align-items:center;flex-wrap:wrap;gap:8px}header{justify-content:space-between;margin-bottom:28px}
h1{font-size:22px;letter-spacing:-.6px;margin:0}button{border:1px solid #d6deea;border-radius:8px;background:white;color:inherit;padding:10px 14px;font:inherit;cursor:pointer}
button[aria-pressed=true]{background:#3158ce;color:white;border-color:#3158ce}kbd{font:12px monospace;margin-left:6px}
:focus-visible{outline:3px solid #3158ce;outline-offset:3px}main{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:20px}
figure{min-width:0;margin:0}figcaption{font-weight:600;margin-bottom:10px}img,video{display:block;max-width:100%;max-height:960px;border-radius:8px;box-shadow:0 0 0 1px #d6deea}
footer{margin-top:22px}input{flex:1;min-width:90px;accent-color:#3158ce}output{font-variant-numeric:tabular-nums}
section{margin:0 0 24px;border-block:1px solid #d6deea;padding:16px 0;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}
section p{width:100%;margin:0;color:#465777}label{overflow-wrap:anywhere}select,textarea{background:white;font:inherit;color:inherit;padding:10px;border-radius:8px;border:1px solid #aab9ce;width:100%}
select{display:block;margin-top:6px}dialog{border:1px solid #d6deea;border-radius:14px;color:inherit;width:min(380px,90vw)}
dialog::backdrop{background:#18274466}dialog button{display:block;margin-top:6px;width:100%;text-align:left}
@media(max-width:680px){main{grid-auto-flow:row}button{padding:8px}nav{margin-top:8px}}
</style>
<header><h1>Before and after</h1><nav aria-label="View">
<button aria-pressed="true">Both <kbd>S</kbd></button><button aria-pressed="false">Before <kbd>B</kbd></button><button aria-pressed="false">After <kbd>A</kbd></button>
</nav><button id="commands">Commands <kbd>⌘ K / ?</kbd></button></header>
<dialog aria-label="Commands"><strong>Commands</strong><button id="close">Close <kbd>Esc</kbd></button></dialog>
${context ? feedbackPanel(context) : ""}
<main>${panels.join("")}</main>
${videos ? '<footer><button id="play">Play (Space)</button><button id="reset">Restart</button><input type="range" min="0" max="0" step="0.01" value="0" aria-label="Time in seconds"><output>0.00 s</output></footer>' : ""}
<p id="error" role="alert"></p>
<script>
const views=[...document.querySelectorAll('nav button')], figures=[...document.querySelectorAll('figure')];
function show(i){
  views.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  figures.forEach((f,j)=>f.hidden=!!i&&j!==i-1);
}
views.forEach((b,i)=>b.onclick=()=>show(i));
const clips=[...document.querySelectorAll('video')], play=document.querySelector('#play');
const panel=document.querySelector('section'), pattern=document.querySelector('select');
const votes=[...document.querySelectorAll('[data-vote]')];
if(panel){
  const status=panel.querySelector('p'), message=panel.querySelector('textarea'), initial=status.textContent;
  pattern.onchange=()=>{status.textContent=initial;message.hidden=true};
  votes.forEach(button=>button.onclick=async()=>{
    const args={projectKey:panel.dataset.project,id:pattern.value,verdict:button.dataset.vote};
    const text='Use the Pharos feedback tool with '+JSON.stringify(args);
    message.value=text;
    message.hidden=false;
    try{
      await navigator.clipboard.writeText(text);
      status.textContent='Copied. Paste this message into your agent to save the vote.';
    }catch{
      status.textContent='Copy the selected message and paste it into your agent to save the vote.';
      message.select();
    }
  });
}
const dialog=document.querySelector('dialog');
document.querySelector('#commands').onclick=()=>dialog.showModal();
document.querySelector('#close').onclick=()=>dialog.close();
for(const action of [...views,...votes,...document.querySelectorAll('footer button')]){
  const command=document.createElement('button');
  command.textContent=action.textContent;
  command.onclick=()=>{dialog.close();action.click()};
  dialog.append(command);
}
document.onkeydown=e=>{
  if(e.repeat||dialog.open)return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dialog.showModal();return}
  if(e.target.matches('input,select,textarea'))return;
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  if(e.key==='?'){dialog.showModal();return}
  votes[['p','r','c'].indexOf(e.key.toLowerCase())]?.click();
  const i=['s','b','a'].indexOf(e.key.toLowerCase());
  if(i>=0)show(i);
  if(e.key==='Escape')show(0);
  if(play&&e.code==='Space'&&e.target===document.body){e.preventDefault();play.click()}
};
const fail=()=>document.querySelector('#error').textContent='Could not display a capture. Check the file format and browser codec support.';
document.querySelectorAll('img,video').forEach(m=>{m.onerror=fail;if(m.error||m.complete&&!m.naturalWidth)fail()});
if(play){
  const slider=document.querySelector('input'), time=document.querySelector('output');
  const ready=()=>{if(clips.every(c=>Number.isFinite(c.duration)))slider.max=Math.max(...clips.map(c=>c.duration))};
  clips.forEach(c=>c.onloadedmetadata=ready);ready();
  function pause(){clips.forEach(c=>c.pause());play.textContent='Play (Space)'}
  function seek(t){clips.forEach(c=>c.currentTime=Math.min(t,c.duration||0));slider.value=t;time.textContent=t.toFixed(2)+' s'}
  function tick(){
    const t=Math.max(...clips.map(c=>c.currentTime));
    slider.value=t;time.textContent=t.toFixed(2)+' s';
    if(clips.some(c=>!c.paused))requestAnimationFrame(tick);else pause();
  }
  play.onclick=async()=>{
    if(clips.some(c=>!c.paused))return pause();
    if(clips.every(c=>c.ended))seek(0);
    try{await Promise.all(clips.filter(c=>!c.ended).map(c=>c.play()));play.textContent='Pause (Space)';tick()}catch{pause();fail()}
  };
  slider.oninput=()=>{pause();seek(Number(slider.value))};
  document.querySelector('#reset').onclick=()=>{pause();seek(0);play.click()};
}
</script></html>`;
  await writeFile(output, html, { flag: "wx", mode: 0o600 });
}
