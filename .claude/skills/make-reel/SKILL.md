---
name: make-reel
description: Make Omnica English «Карточка дня» Instagram Reels — short silent flashcard videos about one English fact for Russian speakers. Use whenever FaFo asks for a reel, a video, "today's post", "make N videos", a new card, or names an English topic to turn into a video.
argument-hint: [topic or number of reels]
---

# Make a «Карточка дня» Reel

Request: $ARGUMENTS (a topic, a number of Reels, or nothing = pick the next topic from the bank).

FaFo doesn't read Russian and prefers taps: send him the finished video and the caption to paste, not questions. Don't ask which topic; pick one.

## 1. Read first
`engine/README.md`, `engine/STYLE.md`, `brand/brand.md` (voice + facts), `engine/topics.md`.

## 2. Pick the topic
From the bank in `engine/topics.md`, or FaFo's idea. Never repeat a topic under *Made* or a mistake already in a carousel. The English must be correct and the mistake must be one Russian speakers really make. One idea per Reel.

## 3. Write `content/YYYY-MM-<slug>-reel/reel.json`

```json
{
  "n": 4,
  "kind": "say | word | quiz",
  "label": "Как сказать по-английски? | Что это значит? | Как правильно?",
  "front": ["Russian phrase, or the English word for kind=word"],
  "guess": "word only: the wrong Russian guess, handwritten then struck",
  "options": ["quiz only: option A", "option B"],
  "wrong": "the common mistake (struck by the red pen); optional for word",
  "right": "the correct English",
  "mark": "1–2 words of `right` to highlight",
  "alt": "optional second correct way",
  "example": { "en": "word only: example", "ru": "its translation" },
  "note": "teacher's handwritten note, max ~8 words, says why",
  "cta": "Сохраните карточку",
  "script": [
    { "beat": "front", "say": "Russian voice-over line", "lat": "Latin transliteration with stress marks (á é í ó ú ý)" },
    { "beat": "wrong | right | guess | extra | note | cta", "say": "…", "lat": "…" }
  ]
}
```
`n` = next number in `topics.md`. Limits are in `STYLE.md`.

Always write the `script` (the voice-over FaFo may record; ≤ 20 s spoken; each line starts with different words; see *Sound* in `STYLE.md`). FaFo doesn't speak Russian: `lat` must be easy to read aloud, stress marked on every Russian word of 2+ syllables, no apostrophes (soft signs make him pause). Each line's first two words must not appear in the line before it (the sync looks for them), so don't open `wrong`/`note` with an English word the previous line already said — e.g. «Первый вариант — ошибка», not «On work — ошибка».

Then `brief.md` next to it: copy the layout of the newest `content/*-reel/brief.md` (title, status, format, **Music**, **Recording script**, caption). Music: always 2–3 Instagram search terms that fit the card (table in `STYLE.md`). Caption: Russian with «вы», a hook line, the rule in 2–4 short lines, «Сохраните…» with 📌, the brand line «Преподаватель + технология, которая ничего не забывает. Пробный урок — по ссылке в профиле.», 3–4 Russian hashtags. Max two emoji. No prices.

## 4. Russian check (always)
Run the `russian-check` skill on the folder (reel.json incl. `script` + `lat` stress marks, and the caption; skip TTS checks). Apply its fixes. Add «Russian: checked with `russian-check` <date>, fixes applied.» to the brief.

## 5. Render
Setup once per session:
- The app repo `FaFo-0/omnica-english` must sit next to this repo (logos come from it). If missing, attach it with `add_repo` and clone it as a sibling folder.
- `cd engine/motion && NODE_USE_ENV_PROXY=1 npm install` (if `node_modules` is missing).

Render (cloud session; locally drop the two env vars):
```
cd engine/motion
NODE_USE_ENV_PROXY=1 REMOTION_BROWSER=/opt/pw-browsers/chromium node render.mjs <folder-name>
```
Writes `reel.mp4` + `cover.png` into the folder. Sound modes (`STYLE.md`): FaFo's recording of the whole script as `voiceover.m4a` (or .mp3/.wav/.ogg) → the animation syncs to it via Soniox (`align.mjs`, writes `timing.json`; check its `heard` text matches the script); `voice.m4a` = English line only; neither = silent. Files FaFo sends in chat land in `/root/.claude/uploads/…`: copy them into the folder with the right name. Re-render after a new recording.

## 6. Look at it
Render stills of frames 60 (front), 290 (back = cover) and 370 (deck) with `npx remotion still src/index.jsx <folder> out/x.png --frame=N --scale=0.4 --browser-executable /opt/pw-browsers/chromium` and read them. Fix anything cut off, wrapped badly or overlapping, then re-render. Don't change the style itself without FaFo (`STYLE.md`).

## 7. Save and send
- `engine/topics.md`: move the topic to *Made* (№, folder, status "draft <date>").
- Commit (`git add content/<folder> engine/topics.md`) and push on the session's branch.
- Send FaFo the `reel.mp4` (SendUserFile) and, in chat: the caption ready to paste, the **music** suggestion (search terms + volume), `cover.png` as the cover, and — if he may want to record — the recording script (the `lat` lines, numbered, with the tips from `STYLE.md`).
- When he says it's posted: status "posted <date> <link>" in the brief and in `topics.md`.
