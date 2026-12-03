# «Карточка дня» — style

Our own Reel identity. Brand basics (colours, fonts, voice) come from `brand/brand.md`; this file adds the video rules.

## The idea

One cream flashcard on purple. Front: a Russian phrase or a question. 2.5 s to think (yellow bar drains). The card **flips**. Back: the English answer, the key word under a **yellow marker**, the common mistake crossed out with a **red pen**, and a short **handwritten teacher's note**. Then the card drops onto a deck: «Сохраните карточку» + logo.

Clean card = technology. Red pen + handwriting = the teacher. That is the brand line, shown.

## Fixed parts (don't change per video)

- 1080 × 1920, 30 fps. Silent: **13 s**. Voiced: follows FaFo's recording, **never longer than 30 s** (aim for 12–20 s).
- Background: purple `#6716A4` with a soft lighter centre, darker edges. No glows, no dark mode.
- Pill at the top: **КАРТОЧКА ДНЯ №N** (cream on deep purple, number in yellow). N comes from `topics.md`.
- Card: cream `#FFF9ED`, radius 56, round logo mark top-right, small label top-left.
- Fonts: Inter (all print), **Caveat** for the teacher's handwriting (red `#D23A3A`), PT Serif Italic only for «Сохраните карточку».
- Moves: card rises in → think bar → 3D flip → marker sweep → pen strike → note written left to right → card drops onto the deck.
- Sounds (`motion/sfx.py`): **intro chime on frame 0** (swoosh + two-note ding, to stop the scroll), 3 clock ticks while the think bar drains (silent Reels only), flip, pen scratch, tick on the answer, flip on the outro. Quieter under a voice-over.
- Safe area: everything important between y 250 and y 1650.

## Three card types

| `kind` | Front | Back | Use for |
|---|---|---|---|
| `say` | «Как ответить / сказать по-английски?» + Russian phrase | wrong version (struck), right version, optional `alt` | phrases people translate word for word |
| `word` | «Что это значит?» + English word, a wrong guess in handwriting gets struck | meaning + example sentence (EN + RU) | false friends, tricky words |
| `quiz` | «Как правильно?» + Russian phrase + options A/B | wrong struck, right with marker | prepositions, grammar choices |

## Limits that keep it readable

- Front text: max ~25 characters per line, 2 lines.
- `right`: one short sentence. `mark`: the 1–2 words that matter.
- `note`: **max ~8 words**, says *why*. It's handwriting, it must be read in 2 s.
- One idea per card. If it needs a table, it's a carousel, not a card.

## Sound: three modes

| Mode | What FaFo does | Result |
|---|---|---|
| **Silent** (default) | nothing | 13 s, sound effects only. He adds music in Instagram. |
| **English line** | records only the English answer (e.g. "I'm good, thanks") → `voice.m4a` in the folder | his voice plays when the answer appears |
| **Full voice-over** | reads the whole `script` (Russian + English, ≤ 20 s) in one take → `voiceover.m4a` | `align.mjs` sends it to Soniox (speech-to-text with word times); every step of the animation lands on the word he says. Max 30 s. |

The `script` has one line per step (`front`, `guess`, `wrong`, `right`, `extra`, `note`, `cta`). Each line's first words must differ from the others' (that's how the sync finds them). `lat` = the Russian in Latin letters with stress marks, because FaFo reads Russian from that.

**Recording tips for FaFo:** quiet room, phone ~20 cm from the mouth, one take, a short breath (½ s) between lines, no music while recording. Send the file in chat or drop it in the folder.

## Music (always recommend)

Every brief has a **Music** line. Instagram's library changes and differs by country, so recommend a *search term + mood*, not one exact song, and say what to avoid.

- Instrumental only (lyrics fight the text and the voice).
- Volume in the Instagram editor: silent Reel → music ~70 %; voiced Reel → music 15–20 %, original audio 100 %.
- Start the music on its beat/drop so it hits with the flip (~3 s).

| Card | Mood | Search in Instagram music |
|---|---|---|
| `say` | light, friendly | "ukulele happy", "feel good acoustic", "whistle happy" |
| `word` | playful, curious | "pizzicato funny", "quirky", "cartoon playful" |
| `quiz` | game, suspense → payoff | "quiz show", "ticking clock", "game show" |
| any | calm, study | "lofi chill", "lofi study" |
