# «Карточка дня» — style

Our own Reel identity. Brand basics (colours, fonts, voice) come from `brand/brand.md`; this file adds the video rules.

## The idea

One cream flashcard on purple. Front: a Russian phrase or a question. 2.5 s to think (yellow bar drains). The card **flips**. Back: the English answer, the key word under a **yellow marker**, the common mistake crossed out with a **red pen**, and a short **handwritten teacher's note**. Then the card drops onto a deck: «Сохраните карточку» + logo.

Clean card = technology. Red pen + handwriting = the teacher. That is the brand line, shown.

## Fixed parts (don't change per video)

- 1080 × 1920, 30 fps, **13 s** (390 frames). Never longer than 20 s.
- Background: purple `#6716A4` with a soft lighter centre, darker edges. No glows, no dark mode.
- Pill at the top: **КАРТОЧКА ДНЯ №N** (cream on deep purple, number in yellow). N comes from `topics.md`.
- Card: cream `#FFF9ED`, radius 56, round logo mark top-right, small label top-left.
- Fonts: Inter (all print), **Caveat** for the teacher's handwriting (red `#D23A3A`), PT Serif Italic only for «Сохраните карточку».
- Moves: card rises in → think bar → 3D flip → marker sweep → pen strike → note written left to right → card drops onto the deck. Sounds: soft flip, pen scratch, tick (`motion/sfx.py`), quiet so music sits on top.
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
