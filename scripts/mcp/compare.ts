import { writeFile } from "node:fs/promises";
import { extname, isAbsolute } from "node:path";

const formats = new Map([
  [".png", "image/png"], [".jpg", "image/jpeg"], [".jpeg", "image/jpeg"], [".webp", "image/webp"],
  [".mp4", "video/mp4"], [".webm", "video/webm"],
]);

export const captureGuide = [
  "Before editing, capture the existing component. Repeat after editing with the same data, viewport, theme, focus and interaction.",
  "Use two screenshots for layout or two short recordings starting at the same trigger for motion. Exclude sensitive data.",
  "Call compare with both local paths, run its command and show the resulting file. If capture is unavailable, state what is missing. Never invent a baseline.",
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
export function comparisonCommand(before: string, after: string, output: string) {
  mediaTypes(before, after, output);
  const args = [process.execPath, process.argv[1], "compare", before, after, output];
  return args.map((value) => "'" + value.replaceAll("'", "'\\''") + "'").join(" ");
}

export async function compare(before: string, after: string, output: string) {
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
*{box-sizing:border-box}body{margin:0 auto;padding:clamp(16px,4vw,56px);max-width:1800px;background:#f8f9fb;color:#172033;font:16px system-ui}
header,nav,footer{display:flex;align-items:center;flex-wrap:wrap;gap:8px}header{justify-content:space-between;margin-bottom:28px}
h1{font-size:22px;letter-spacing:-.6px;margin:0}button{border:1px solid #d6deea;border-radius:8px;background:white;color:inherit;padding:10px 14px;font:inherit;cursor:pointer}
button[aria-pressed=true]{background:#3158ce;color:white;border-color:#3158ce}kbd{font:12px monospace;margin-left:6px}
:focus-visible{outline:3px solid #3158ce;outline-offset:3px}main{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:20px}
figure{min-width:0;margin:0}figcaption{font-weight:600;margin-bottom:10px}img,video{display:block;max-width:100%;max-height:960px;border-radius:8px;box-shadow:0 0 0 1px #d6deea}
footer{margin-top:22px}input{flex:1;min-width:90px;accent-color:#3158ce}output{font-variant-numeric:tabular-nums}
@media(max-width:680px){main{grid-auto-flow:row}button{padding:8px}nav{margin-top:8px}}
</style>
<header><h1>Before and after</h1><nav aria-label="View">
<button aria-pressed="true">Both <kbd>S</kbd></button><button aria-pressed="false">Before <kbd>B</kbd></button><button aria-pressed="false">After <kbd>A</kbd></button>
</nav></header>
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
document.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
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
