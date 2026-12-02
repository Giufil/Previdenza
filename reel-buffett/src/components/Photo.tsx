import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SANS, env, prog, easeOut } from "../theme";

type Pan = { fromScale?: number; toScale?: number; fromX?: number; toX?: number; fromY?: number; toY?: number };

/** Small editorial label: gold bar + uppercase text */
export const Label: React.FC<{ text: string; sub?: string; opacity: number; top?: number; left?: number }> = ({
  text,
  sub,
  opacity,
  top = 250,
  left = 80,
}) => (
  <div style={{ position: "absolute", top, left, opacity, display: "flex", gap: 18, alignItems: "stretch" }}>
    <div style={{ width: 6, background: C.gold, borderRadius: 3 }} />
    <div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.16em", color: C.white, textShadow: "0 2px 12px rgba(0,0,0,0.7)" }}>
        {text}
      </div>
      {sub ? (
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 24, letterSpacing: "0.06em", color: C.gold, marginTop: 6, textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}>
          {sub}
        </div>
      ) : null}
    </div>
  </div>
);

export const Credit: React.FC<{ text: string; opacity: number; bottom?: number }> = ({ text, opacity, bottom = 1920 - 1395 }) => (
  <div
    style={{
      position: "absolute",
      right: 140,
      bottom,
      opacity: opacity * 0.75,
      fontFamily: SANS,
      fontWeight: 500,
      fontSize: 17,
      color: "rgba(255,255,255,0.85)",
      textShadow: "0 1px 6px rgba(0,0,0,0.9)",
      maxWidth: 700,
      textAlign: "right",
    }}
  >
    {text}
  </div>
);

/**
 * Full-screen archival photo with slow Ken Burns / parallax motion.
 * The underlying talking-head audio keeps running (audio is mixed separately).
 */
export const PhotoFull: React.FC<{
  src: string;
  start: number;
  end: number;
  label?: string;
  sub?: string;
  credit?: string;
  pan?: Pan;
  filter?: string;
  objectPosition?: string;
  darken?: number;
  children?: React.ReactNode;
}> = ({ src, start, end, label, sub, credit, pan = {}, filter, objectPosition = "center", darken = 0.25, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.22, 0.22);
  const p = interpolate(t, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const { fromScale = 1.06, toScale = 1.16, fromX = 0, toX = 0, fromY = 0, toY = 0 } = pan;
  const s = fromScale + (toScale - fromScale) * p;
  const x = fromX + (toX - fromX) * p;
  const y = fromY + (toY - fromY) * p;
  const enter = prog(t, start, start + 0.35, easeOut);
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: C.black }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s * (1.04 - 0.04 * enter)})` }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition, filter }} />
      </AbsoluteFill>
      {/* cinematic grading + readability gradients */}
      <AbsoluteFill style={{ background: `rgba(0,0,0,${darken})` }} />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.78) 100%)",
        }}
      />
      {label ? <Label text={label} sub={sub} opacity={prog(t, start + 0.15, start + 0.55)} top={1180} /> : null}
      {credit ? <Credit text={credit} opacity={prog(t, start + 0.2, start + 0.6)} /> : null}
      {children}
    </AbsoluteFill>
  );
};

/**
 * Framed photo "print" in the lower-middle area (over the torso),
 * so the face stays visible.
 */
export const PhotoCard: React.FC<{
  src: string;
  start: number;
  end: number;
  width?: number;
  aspect?: number;
  centerY?: number;
  rotate?: number;
  label?: string;
  sub?: string;
  credit?: string;
  filter?: string;
  objectPosition?: string;
}> = ({ src, start, end, width = 420, aspect = 0.8, centerY = 1195, rotate = -2, label, sub, credit, filter, objectPosition = "center" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.3, 0.25);
  const e = prog(t, start, start + 0.6);
  const h = Math.min(width / aspect, 400);
  const cw = Math.min(width, h * aspect);
  const p = interpolate(t, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div
        style={{
          position: "absolute",
          left: (1080 - cw) / 2,
          top: centerY - h / 2,
          width: cw,
          height: h,
          transform: `translateY(${(1 - e) * 80}px) rotate(${rotate * e}deg) scale(${0.94 + 0.06 * e})`,
          boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
          border: `3px solid ${C.gold}`,
          borderRadius: 14,
          overflow: "hidden",
          background: C.charcoal,
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition,
            filter,
            transform: `scale(${1.02 + 0.08 * p})`,
          }}
        />
        {label ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              padding: "40px 18px 14px",
              textAlign: "center",
              background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.85) 100%)",
              opacity: prog(t, start + 0.3, start + 0.7),
            }}
          >
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: "0.14em", color: C.white }}>{label}</div>
            {sub ? <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 18, color: C.gold, marginTop: 4 }}>{sub}</div> : null}
          </div>
        ) : null}
      </div>
      {credit ? <Credit text={credit} opacity={prog(t, start + 0.3, start + 0.7)} bottom={1920 - (centerY + h / 2) - 26} /> : null}
    </AbsoluteFill>
  );
};
