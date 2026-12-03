// Card timeline in frames (30 fps). Shared by card.jsx, index.jsx and render.mjs.
// Silent Reel: fixed 13 s. Voiced Reel (FaFo recorded the whole script):
// every step lands when he says it, from timing.json (beat → ms, made by align.mjs).
export const FPS = 30;
export const MAX_FRAMES = 30 * FPS; // never longer than 30 s

export const DEFAULT_T = { voiced: false, think: 24, thinkLen: 75, guessStrike: 72, flip: 104, flipLen: 16, wrong: 124, right: 140, extra: 172, note: 196, outro: 310, end: 380 };

export function timeline(timing) {
  if (!timing) return DEFAULT_T;
  const f = ms => Math.round((ms / 1000) * FPS);
  const b = timing.beats;
  const right = f(b.right);
  const flip = Math.max(40, f(b.wrong ?? b.right) - 18);
  const T = {
    voiced: true, think: 24, flipLen: 16, flip,
    thinkLen: Math.max(10, flip - 24),
    guessStrike: b.guess != null ? f(b.guess) + 8 : Math.min(72, flip - 10),
    wrong: b.wrong != null ? f(b.wrong) : right,
    right,
    extra: b.extra != null ? f(b.extra) : right + 32,
    note: b.note != null ? f(b.note) : right + 56,
  };
  T.outro = b.cta != null ? f(b.cta) - 6 : Math.max(T.note + 90, f(timing.endMs) - 40);
  T.end = Math.min(MAX_FRAMES, Math.max(f(timing.endMs) + 24, T.outro + 70));
  return T;
}
export const coverFrame = T => T.outro - 2;
