# Content engine: «Карточка дня»

One short Reel a day: **one flashcard, one fact about English**. Owner's choice (FaFo, 2026-12-03): our own look, short, no paid voice. Music is added in Instagram; FaFo may record an English line himself.

**To make one, any session:** use the `make-reel` skill (`.claude/skills/make-reel/`). It covers picking a topic, writing, the Russian check, rendering and saving.

| File | What |
|---|---|
| `STYLE.md` | The look and the rules. Read before changing anything visual. |
| `topics.md` | Topic bank + every Reel already made (never repeat one). |
| `motion/` | Remotion project. `src/card.jsx` = the style, `render.mjs` = render a piece. |

## Why this format

- **It's ours.** A flashcard is literally our product: words from the lesson go to the student's flashcards. The red pen is the teacher. Together they say the brand line «Преподаватель + технология, которая ничего не забывает» without saying it.
- **Short.** ~13 s, so people watch to the end and rewatch; Reels reach people who don't follow us yet.
- **Works on mute.** Most people scroll with the sound off; every word is on the card.
- **Cheap to repeat.** A new Reel is a ~10-line `reel.json`. No design work per post.

## Learned so far

- 2026-11: a dark "glow" style modelled on a popular Russian English-teaching account was rejected as too close to it. Take ideas (one idea per video, a quiz moment, a "save this" ending), never the look.
- 2026-12: ElevenLabs voice-over rejected (cost). Default is silent + sound effects + music from Instagram (always recommend the music). FaFo may record the English line, or the whole script (≤ 30 s), himself; the animation syncs to his voice via Soniox.
