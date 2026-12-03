// «Карточка дня» — Omnica English Reel style (rules: engine/STYLE.md).
// One flashcard on purple: front (Russian / question) → 2.5 s to think →
// 3D flip → English answer with a yellow marker → the teacher's red-pen
// note → the card drops onto the deck. ~13 s. Works with the sound off.
// A Reel is content/<piece>/reel.json; see the make-reel skill for fields.
import React, { createContext, useContext } from "react";
import { DEFAULT_T } from "./timeline.js";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/PTSerif";
import { loadFont as loadHand } from "@remotion/google-fonts/Caveat";

const { fontFamily: INTER } = loadInter("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin", "cyrillic"] });
const { fontFamily: SERIF } = loadSerif("italic", { weights: ["400"], subsets: ["latin", "cyrillic"] });
const { fontFamily: HAND } = loadHand("normal", { weights: ["600"], subsets: ["latin", "cyrillic"] });

const C = { purple: "#6716A4", yellow: "#FFCA00", cream: "#FFF9ED", ink: "#33253C", lavender: "#EBDDF3", deep: "#391052", pen: "#D23A3A" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };

// Timeline (frames at 30 fps)
const TCtx = createContext(DEFAULT_T);
const useT = () => useContext(TCtx);

const useSpringAt = (at, config = { damping: 15, mass: 0.6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config });
};
const Pop = ({ at, children, style, rise = 26 }) => {
  const p = useSpringAt(at);
  return <div style={{ opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * rise}px)`, ...style }}>{children}</div>;
};

// Yellow highlighter sweeping behind a word.
const Marker = ({ at, children }) => {
  const frame = useCurrentFrame();
  const w = interpolate(frame, [at, at + 12], [0, 100], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <span style={{ position: "relative", display: "inline-block", whiteSpace: "nowrap" }}>
      <span style={{ position: "absolute", left: -8, bottom: "6%", height: "46%", width: `calc(${w}% + 16px)`, background: C.yellow, borderRadius: 8, transform: "skewX(-6deg)" }} />
      <span style={{ position: "relative" }}>{children}</span>
    </span>
  );
};
const withMark = (text, mark, at) => {
  const i = mark ? text.indexOf(mark) : -1;
  if (i < 0) return text;
  return <>{text.slice(0, i)}<Marker at={at}>{mark}</Marker>{text.slice(i + mark.length)}</>;
};

// Teacher's red pen: a hand-drawn line through the text.
const Strike = ({ at, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 9], [0, 100], clamp);
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      {children}
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{ position: "absolute", left: "-4%", top: "18%", width: "108%", height: "60%", overflow: "visible" }}>
        <path d="M1 13 C 20 7, 38 15, 55 10 S 85 6, 99 9" pathLength={100} fill="none" stroke={C.pen} strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" strokeDasharray={100} strokeDashoffset={100 - p} />
      </svg>
    </span>
  );
};

// Handwritten note written on left → right.
const Hand = ({ at, children, size = 66, color = C.pen, rotate = -2, style }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 34], [0, 100], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <div style={{ fontFamily: HAND, fontWeight: 600, fontSize: size, lineHeight: 1.05, color, transform: `rotate(${rotate}deg)`, clipPath: `inset(-20% ${100 - p}% -20% -5%)`, ...style }}>{children}</div>
  );
};

const CARD = { left: 90, top: 410, width: 900, height: 1110 };

const Front = ({ r }) => {
  const T = useT();
  const frame = useCurrentFrame();
  const bar = interpolate(frame, [T.think, T.think + T.thinkLen], [100, 0], clamp);
  return (
    <>
      <Pop at={6} style={{ fontFamily: INTER, fontWeight: 600, fontSize: 38, color: `${C.purple}AA` }}>{r.label}</Pop>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 34 }}>
        <Pop at={10} style={{ textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: r.kind === "word" ? 140 : r.front.join("").length > 22 ? 82 : 100, lineHeight: 1.15, color: C.purple, letterSpacing: -1.5 }}>
          {r.front.map((l, i) => <div key={i}>{l}</div>)}
        </Pop>
        {r.guess && (
          <div style={{ textAlign: "center" }}>
            <Strike at={T.guessStrike}><Hand at={T.think + 6} size={84} color={C.ink} rotate={-3}>{r.guess}</Hand></Strike>
          </div>
        )}
        {r.options && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20, width: "100%" }}>
            {r.options.map((o, i) => (
              <Pop key={i} at={18 + i * 6} style={{ display: "flex", alignItems: "center", gap: 24, background: C.lavender, borderRadius: 28, padding: "26px 32px", fontFamily: INTER, fontWeight: 700, fontSize: 58, color: C.deep }}>
                <span style={{ width: 64, height: 64, borderRadius: 99, background: C.purple, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 800, flexShrink: 0 }}><span style={{ color: "#fff" }}>{"AB"[i]}</span></span>
                {o}
              </Pop>
            ))}
          </div>
        )}
      </div>
      <div style={{ opacity: interpolate(frame, [T.think - 6, T.think, T.flip - 4, T.flip], [0, 1, 1, 0], clamp) }}>
        <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 32, color: `${C.ink}99`, marginBottom: 14 }}>Подумайте…</div>
        <div style={{ height: 14, borderRadius: 99, background: C.lavender, overflow: "hidden" }}>
          <div style={{ width: `${bar}%`, height: "100%", background: C.yellow, borderRadius: 99 }} />
        </div>
      </div>
    </>
  );
};

const Back = ({ r }) => {
  const T = useT();
  const word = r.kind === "word";
  return (
    <>
      <Pop at={T.flip + T.flipLen - 2} style={{ fontFamily: INTER, fontWeight: 600, fontSize: 38, color: `${C.purple}AA` }}>{word ? r.front[0] : "По-английски"}</Pop>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 30 }}>
        {r.wrong && (
          <Pop at={T.wrong} style={{ fontFamily: INTER, fontWeight: 700, fontSize: 62, color: `${C.ink}88` }}>
            <Strike at={T.wrong + 10}>{r.wrong}</Strike>
          </Pop>
        )}
        <Pop at={T.right} rise={40} style={{ fontFamily: INTER, fontWeight: 800, fontSize: r.right.length > 16 ? 92 : r.right.length > 11 ? 90 : 108, lineHeight: 1.1, color: C.purple, letterSpacing: -1.5 }}>
          {withMark(r.right, r.mark, T.right + 12)}
        </Pop>
        {r.alt && <Pop at={T.extra} style={{ fontFamily: INTER, fontWeight: 700, fontSize: 64, color: C.purple }}>{r.alt}</Pop>}
        {r.example && (
          <Pop at={T.extra} style={{ borderInlineStart: `8px solid ${C.yellow}`, paddingInlineStart: 26 }}>
            <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 52, color: C.deep, lineHeight: 1.2 }}>{r.example.en}</div>
            <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 40, color: `${C.ink}BB`, marginTop: 8 }}>{r.example.ru}</div>
          </Pop>
        )}
      </div>
      {r.note && <Hand at={T.note} size={r.note.length > 40 ? 54 : 64}>{r.note}</Hand>}
    </>
  );
};

const Card = ({ r }) => {
  const T = useT();
  const frame = useCurrentFrame();
  const enter = useSpringAt(0, { damping: 14, mass: 0.8 });
  const angle = interpolate(frame, [T.flip, T.flip + T.flipLen], [0, 180], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const out = interpolate(frame, [T.outro, T.outro + 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const idle = Math.sin(frame / 40) * 0.8;
  const scale = (0.9 + 0.1 * enter) * interpolate(out, [0, 1], [1, 0.5]);
  const ty = (1 - enter) * 500 + out * 60;
  const showBack = angle >= 90;
  return (
    <div style={{ position: "absolute", ...CARD, perspective: 2600, transform: `translateY(${ty}px) scale(${scale}) rotate(${idle * (1 - out) - 3 * out}deg)`, opacity: Math.min(1, enter * 2) }}>
      <div style={{ width: "100%", height: "100%", transform: `rotateY(${showBack ? angle - 180 : angle}deg)`, background: C.cream, borderRadius: 56, boxShadow: `0 40px 90px ${C.deep}AA`, padding: "60px 64px", boxSizing: "border-box", display: "flex", flexDirection: "column", position: "relative" }}>
        <Img src={staticFile("logo.svg")} style={{ position: "absolute", top: 48, right: 56, height: 60 }} />
        {showBack ? <Back r={r} /> : <Front r={r} />}
      </div>
    </div>
  );
};

const Deck = () => {
  const T = useT();
  const frame = useCurrentFrame();
  const o = interpolate(frame, [T.outro + 4, T.outro + 18], [0, 1], clamp);
  const ghost = (rot, dx, dy, bg) => (
    <div style={{ position: "absolute", ...CARD, transform: `translate(${dx}px, ${60 + dy}px) scale(0.5) rotate(${rot}deg)`, background: bg, borderRadius: 56, opacity: o, boxShadow: `0 30px 70px ${C.deep}88` }} />
  );
  return <>{ghost(6, 40, 30, C.lavender)}{ghost(-8, -36, 18, "#F3E9D6")}</>;
};

const Outro = ({ r }) => {
  const T = useT();
  return (
  <>
    <Pop at={T.outro + 14} style={{ position: "absolute", top: 1330, left: 0, right: 0, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 84, color: C.yellow }}>{r.cta ?? "Сохраните карточку"}</Pop>
    <Pop at={T.outro + 22} style={{ position: "absolute", top: 1500, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <Img src={staticFile("lockup-dark.svg")} style={{ height: 78 }} />
    </Pop>
  </>
  );
};

const Header = ({ r }) => (
  <Pop at={2} style={{ position: "absolute", top: 270, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 34, letterSpacing: 6, color: C.cream, background: C.deep, padding: "14px 30px", borderRadius: 99 }}>
      КАРТОЧКА ДНЯ{r.n ? <span style={{ color: C.yellow }}>{`  №${r.n}`}</span> : null}
    </span>
  </Pop>
);

// Sound: intro chime on frame 0 (grabs attention), ticks while thinking (silent
// Reels only), flip, pen, tick. Quieter under FaFo's voice-over.
const Sounds = ({ r, voice, voiceover }) => {
  const T = useT();
  const v = T.voiced ? 0.55 : 1;
  const sfx = (at, name, vol = 1) => at >= 0 && <Sequence from={at}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol * v} /></Sequence>;
  return (
    <>
      {sfx(0, "intro")}
      {!T.voiced && [0, 30, 60].map(d => <React.Fragment key={d}>{sfx(T.think + d, "tick", 0.8)}</React.Fragment>)}
      {sfx(T.flip, "flip")}
      {r.guess && sfx(T.guessStrike, "pen")}
      {r.wrong && sfx(T.wrong + 10, "pen")}
      {sfx(T.right, "pop")}
      {r.note && sfx(T.note, "pen", 0.7)}
      {sfx(T.outro, "flip", 0.6)}
      {voice && !voiceover && <Sequence from={T.right + 4}><Audio src={staticFile(voice)} /></Sequence>}
      {voiceover && <Audio src={staticFile(voiceover)} />}
    </>
  );
};

export const CardReel = ({ reel, voice, voiceover, T }) => (
  <TCtx.Provider value={T ?? DEFAULT_T}>
  <AbsoluteFill style={{ background: `radial-gradient(110% 70% at 50% 45%, #7A22BF 0%, ${C.purple} 45%, ${C.deep} 100%)` }}>
    <Header r={reel} />
    <Deck />
    <Card r={reel} />
    <Outro r={reel} />
    <Sounds r={reel} voice={voice} voiceover={voiceover} />
  </AbsoluteFill>
  </TCtx.Provider>
);
