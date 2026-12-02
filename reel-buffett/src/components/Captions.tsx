import React from "react";
import { AbsoluteFill, interpolate } from "remotion";
import { CAPTION_PAGES } from "../data/captions";
import { C, CAPTION_BOTTOM, SANS, WIDE, useOrigT, useWide } from "../theme";

/** Time ranges where captions are intentionally hidden (title already says it / painting must stay clean) */
export const CAPTION_MUTES: [number, number][] = [
  [0, 2.25], // hook title shows the same words
  [111.1, 999], // end card
];

// Highlight a touch early: perceived sync is better when the colour change leads the sound slightly.
const LEAD = 0.06;

export const KaraokeCaptions: React.FC = () => {
  const t = useOrigT();
  const wide = useWide();
  if (CAPTION_MUTES.some(([a, b]) => t >= a && t < b)) return null;
  // Show a page from its first word until the next page starts (max 0.6s after its last word)
  const idx = CAPTION_PAGES.findIndex((p, i) => {
    const next = CAPTION_PAGES[i + 1];
    const until = Math.min(next ? next.start - LEAD : 1e9, p.end + 0.6);
    return t >= p.start - LEAD && t < until;
  });
  if (idx < 0) return null;
  const page = CAPTION_PAGES[idx];
  const pageIn = interpolate(t, [page.start - LEAD, page.start - LEAD + 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: wide ? WIDE.panelW + 50 : 110,
          right: wide ? 50 : 110,
          bottom: wide ? 70 : CAPTION_BOTTOM,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "baseline",
          columnGap: 22,
          rowGap: 4,
          opacity: pageIn,
          transform: `translateY(${(1 - pageIn) * 14}px)`,
        }}
      >
        {page.words.map((w, i) => {
          const active = t >= w.s - LEAD && t < (page.words[i + 1]?.s ?? w.e + 0.4) - LEAD;
          const spoken = t >= w.s - LEAD;
          const pop = interpolate(t, [w.s - LEAD, w.s - LEAD + 0.12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const color = active ? C.gold : w.k && spoken ? C.gold : C.white;
          const base = w.k ? (w.t.includes(" ") ? 52 : 68) : 58; // long keywords (e.g. "Berkshire Hathaway") shrink to keep max 2 lines
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontFamily: SANS,
                fontWeight: w.k ? 900 : 800,
                fontSize: base,
                lineHeight: 1.18,
                color,
                opacity: spoken ? 1 : 0.55,
                transform: `scale(${active ? 1 + (w.t.includes(" ") ? 0.02 : 0.07) * pop : 1})`,
                transformOrigin: "50% 70%",
                textShadow: "0 3px 0 rgba(0,0,0,0.55), 0 0 22px rgba(0,0,0,0.75)",
                WebkitTextStroke: "1.5px rgba(0,0,0,0.35)",
                textTransform: w.k ? "uppercase" : "none",
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
