// Renders «Карточка дня» Reels into their content/ folders (reel.mp4 + cover.png).
//   node render.mjs                       every content/*/reel.json
//   node render.mjs 2026-12-normal-reel   one piece (folder name)
// Cloud sessions: NODE_USE_ENV_PROXY=1 REMOTION_BROWSER=/opt/pw-browsers/chromium
// Sound options, per folder:
//   voiceover.(m4a|mp3|wav|ogg|aac) — FaFo reads the whole "script" → the animation follows his voice (align.mjs → timing.json)
//   voice.(m4a|mp3|wav)             — only the English answer line, played when the answer appears
//   neither                         — silent Reel (13 s) with sound effects; music added in Instagram
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { timeline, coverFrame } from "./src/timeline.js";
import { align } from "./align.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const MARKETING = path.resolve(HERE, "../..");
const CONTENT = path.join(MARKETING, "content");

const app = process.env.OMNICA_APP || ["../Omnica-English", "../omnica-english"].map(p => path.resolve(MARKETING, p)).find(p => existsSync(path.join(p, "public/brand/tenant")));
if (!app) throw new Error("App repo not found: clone FaFo-0/omnica-english next to this repo or set OMNICA_APP");
mkdirSync(path.join(HERE, "public/voice"), { recursive: true });
for (const f of ["lockup-dark.svg", "logo.svg"]) copyFileSync(path.join(app, "public/brand/tenant", f), path.join(HERE, "public", f));
if (!existsSync(path.join(HERE, "public/sfx/intro.wav"))) execFileSync("python3", ["sfx.py"], { cwd: HERE, stdio: "inherit" });

const pieces = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(CONTENT).filter(d => existsSync(path.join(CONTENT, d, "reel.json")));
const browser = process.env.REMOTION_BROWSER ? ["--browser-executable", process.env.REMOTION_BROWSER] : [];
const run = args => execFileSync("npx", ["remotion", ...args, ...browser], { cwd: HERE, stdio: "inherit" });
const find = (dir, base, exts) => exts.map(e => `${base}.${e}`).find(f => existsSync(path.join(dir, f)));
const pub = (dir, id, f) => { copyFileSync(path.join(dir, f), path.join(HERE, "public/voice", `${id}-${f}`)); return `voice/${id}-${f}`; };

for (const id of pieces) {
  const dir = path.join(CONTENT, id);
  const reel = JSON.parse(readFileSync(path.join(dir, "reel.json"), "utf8"));
  const props = { reel, voice: null, voiceover: null, timing: null };
  const vo = find(dir, "voiceover", ["m4a", "mp3", "wav", "ogg", "aac"]);
  if (vo) {
    if (!reel.script) throw new Error(`${id}: voiceover found but reel.json has no "script"`);
    const tj = path.join(dir, "timing.json");
    props.timing = existsSync(tj) && statSync(tj).mtimeMs > statSync(path.join(dir, vo)).mtimeMs
      ? JSON.parse(readFileSync(tj, "utf8"))
      : await align(dir, path.join(dir, vo), reel.script);
    console.log(`${id}: synced to ${vo}`, props.timing.beats);
    props.voiceover = pub(dir, id, vo);
  } else {
    const v = find(dir, "voice", ["m4a", "mp3", "wav"]);
    if (v) props.voice = pub(dir, id, v);
  }
  const T = timeline(props.timing);
  if (T.end >= 900) console.warn(`${id}: recording is 30 s or longer — cut to 30 s`);
  const p = ["--props", JSON.stringify(props)];
  run(["render", "src/index.jsx", id, path.join(dir, "reel.mp4"), "--codec=h264", "--crf=23", "--concurrency=2", ...p]);
  run(["still", "src/index.jsx", id, path.join(dir, "cover.png"), `--frame=${coverFrame(T)}`, ...p]);
}
