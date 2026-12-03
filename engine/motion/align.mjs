// Syncs a voiced Reel to FaFo's recording.
// Sends content/<piece>/voiceover.* to Soniox (speech-to-text with word times),
// finds where each beat of reel.json "script" starts, writes timing.json:
//   { "beats": { "front": 0, "wrong": 3120, "right": 4210, ... }, "endMs": 14800 }
// Soniox auth: the Claude cloud proxy injects it (api.soniox.com); locally set SONIOX_API_KEY.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const API = "https://api.soniox.com/v1";
const auth = { Authorization: `Bearer ${process.env.SONIOX_API_KEY || "proxy-injected"}` };
const norm = w => w.toLowerCase().replace(/ё/g, "е").replace(/[^a-zа-я0-9']/g, "").replace(/'/g, "");

async function transcribe(file) {
  const form = new FormData();
  form.append("file", new Blob([readFileSync(file)]), path.basename(file));
  const up = await fetch(`${API}/files`, { method: "POST", headers: auth, body: form });
  if (!up.ok) throw new Error(`Soniox upload: ${up.status} ${await up.text()}`);
  const { id: fileId } = await up.json();
  const tr = await fetch(`${API}/transcriptions`, { method: "POST", headers: { ...auth, "Content-Type": "application/json" }, body: JSON.stringify({ model: "stt-async-v4", file_id: fileId, language_hints: ["ru", "en"] }) });
  if (!tr.ok) throw new Error(`Soniox transcription: ${tr.status} ${await tr.text()}`);
  const { id } = await tr.json();
  try {
    for (let i = 0; i < 60; i++) {
      await new Promise(r => setTimeout(r, 2000));
      const st = await (await fetch(`${API}/transcriptions/${id}`, { headers: auth })).json();
      if (st.status === "error") throw new Error(`Soniox: ${st.error_message}`);
      if (st.status === "completed") return (await (await fetch(`${API}/transcriptions/${id}/transcript`, { headers: auth })).json()).tokens ?? [];
    }
    throw new Error("Soniox: timed out");
  } finally {
    fetch(`${API}/transcriptions/${id}`, { method: "DELETE", headers: auth }).catch(() => {});
    fetch(`${API}/files/${fileId}`, { method: "DELETE", headers: auth }).catch(() => {});
  }
}

// Tokens are word pieces; a new word starts with a space.
function toWords(tokens) {
  const words = [];
  for (const t of tokens) {
    if (!t.text || t.text.startsWith("<")) continue;
    if (!words.length || /^\s/.test(t.text)) words.push({ text: t.text.trim(), start: t.start_ms, end: t.end_ms });
    else { const w = words[words.length - 1]; w.text += t.text; w.end = t.end_ms; }
  }
  return words.map(w => ({ ...w, n: norm(w.text) })).filter(w => w.n);
}

export async function align(dir, file, script) {
  const words = toWords(await transcribe(file));
  if (!words.length) throw new Error("Soniox heard no words in the recording");
  const endMs = words[words.length - 1].end + 400;
  const beats = {};
  let cursor = 0;
  const totalChars = script.reduce((a, b) => a + b.say.length, 0);
  let chars = 0;
  for (const b of script) {
    // Match the beat's first two words in a row (first word alone as a fallback),
    // searching only after the previous beat's words, so a word repeated from an
    // earlier line (e.g. "at" in "I'm at work") can't fire this beat too early.
    const keys = b.say.split(/\s+/).map(norm).filter(Boolean);
    const eq = (w, k) => w && k && (w.n === k || (k.length > 3 && w.n.startsWith(k.slice(0, 4))));
    let hit = -1;
    for (let i = cursor; i < words.length && hit < 0; i++) if (eq(words[i], keys[0]) && (!keys[1] || eq(words[i + 1], keys[1]))) hit = i;
    for (let i = cursor; i < words.length && hit < 0; i++) if (eq(words[i], keys[0])) hit = i;
    // Not heard clearly: place it proportionally to where it sits in the script.
    beats[b.beat] = hit >= 0 ? words[hit].start : Math.round((chars / totalChars) * endMs);
    cursor = hit >= 0 ? hit + Math.max(1, keys.length - 1) : cursor;
    chars += b.say.length;
  }
  beats.front = 0;
  const timing = { beats, endMs, heard: words.map(w => w.text).join(" ") };
  writeFileSync(path.join(dir, "timing.json"), JSON.stringify(timing, null, 2) + "\n");
  return timing;
}
