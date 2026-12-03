// Renders «Карточка дня» Reels into their content/ folders (reel.mp4 + cover.png).
//   node render.mjs                       every content/*/reel.json
//   node render.mjs 2026-12-normal-reel   one piece (folder name)
// Cloud sessions: NODE_USE_ENV_PROXY=1 REMOTION_BROWSER=/opt/pw-browsers/chromium
// Optional voice: content/<piece>/voice.(m4a|mp3|wav) plays when the answer appears.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const MARKETING = path.resolve(HERE, "../..");
const CONTENT = path.join(MARKETING, "content");
const COVER_FRAME = 290;

const app = process.env.OMNICA_APP || ["../Omnica-English", "../omnica-english"].map(p => path.resolve(MARKETING, p)).find(p => existsSync(path.join(p, "public/brand/tenant")));
if (!app) throw new Error("App repo not found: clone FaFo-0/omnica-english next to this repo or set OMNICA_APP");
mkdirSync(path.join(HERE, "public/voice"), { recursive: true });
for (const f of ["lockup-dark.svg", "logo.svg"]) copyFileSync(path.join(app, "public/brand/tenant", f), path.join(HERE, "public", f));
if (!existsSync(path.join(HERE, "public/sfx/flip.wav"))) execFileSync("python3", ["sfx.py"], { cwd: HERE, stdio: "inherit" });

const pieces = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(CONTENT).filter(d => existsSync(path.join(CONTENT, d, "reel.json")));
const browser = process.env.REMOTION_BROWSER ? ["--browser-executable", process.env.REMOTION_BROWSER] : [];
const run = args => execFileSync("npx", ["remotion", ...args, ...browser], { cwd: HERE, stdio: "inherit" });

for (const id of pieces) {
  const dir = path.join(CONTENT, id);
  if (!existsSync(path.join(dir, "reel.json"))) throw new Error(`${id}: no reel.json`);
  const v = ["m4a", "mp3", "wav"].map(e => `voice.${e}`).find(f => existsSync(path.join(dir, f)));
  const props = { reel: JSON.parse(await import("node:fs").then(fs => fs.readFileSync(path.join(dir, "reel.json"), "utf8"))), voice: null };
  if (v) { copyFileSync(path.join(dir, v), path.join(HERE, "public/voice", `${id}-${v}`)); props.voice = `voice/${id}-${v}`; }
  const p = ["--props", JSON.stringify(props)];
  run(["render", "src/index.jsx", id, path.join(dir, "reel.mp4"), "--codec=h264", "--crf=23", "--concurrency=2", ...p]);
  run(["still", "src/index.jsx", id, path.join(dir, "cover.png"), `--frame=${COVER_FRAME}`, ...p]);
}
