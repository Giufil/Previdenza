import React from "react";
import { AbsoluteFill, Freeze, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { Talk } from "./Talk";
import { BAND, C, SANS, SERIF, easeInOut } from "../theme";

/**
 * Opening cover (LinkedIn): a still of the speaker looking into the lens + the title.
 * Fully visible on frame 0, so it is also the video thumbnail.
 */
export const COVER_S = 1.2;
const STILL_FRAME = 804; // edited take at 26.8 s: neutral expression, mouth closed, eyes on camera
const TS = "0 3px 8px rgba(0,0,0,0.85), 0 0 30px rgba(0,0,0,0.6)";

export const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const out = interpolate(t, [COVER_S - 0.3, COVER_S], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
  const push = interpolate(t, [0, COVER_S], [1, 1.02], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 32%" }}>
        <Freeze frame={STILL_FRAME}>
          <Talk />
        </Freeze>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: BAND.top - 10, width: "100%", textAlign: "center", opacity: out }}>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 132, lineHeight: 1, color: C.gold, textShadow: TS }}>Le 4 regole</div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 62, lineHeight: 1.2, color: C.white, textShadow: TS, marginTop: 6 }}>che mi ha lasciato</div>
        <div style={{ margin: "14px auto 12px", width: 300, height: 3, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)` }} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, letterSpacing: "0.06em", color: C.white, textShadow: TS }}>WARREN BUFFETT</div>
      </div>
    </AbsoluteFill>
  );
};
