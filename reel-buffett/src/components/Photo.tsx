import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { BAND, C, SANS, env, prog, easeOut, useOrigT, useWide } from "../theme";

type Pan = { fromScale?: number; toScale?: number; fromX?: number; toX?: number; fromY?: number; toY?: number };

/** Editorial label: gold bar + uppercase text */
export const Label: React.FC<{ text: string; sub?: string; opacity: number; top?: number; left?: number }> = ({ text, sub, opacity, top, left = 80 }) => {
  const wide = useWide();
  return (
  <div style={{ position: "absolute", top: top ?? (wide ? 860 : 1150), left: wide ? 60 : left, right: wide ? 1000 : 80, opacity, display: "flex", gap: 18, alignItems: "stretch" }}>
    <div style={{ width: 6, background: C.gold, borderRadius: 3 }} />
    <div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, letterSpacing: "0.14em", color: C.white, textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>{text}</div>
      {sub ? (
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 25, letterSpacing: "0.04em", color: C.gold, marginTop: 6, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>{sub}</div>
      ) : null}
    </div>
  </div>
  );
};

/** Photo credit: small, top-right, below the Instagram top bar */
export const Credit: React.FC<{ text: string; opacity: number; inBand?: boolean }> = ({ text, opacity, inBand }) => {
  const wide = useWide();
  return (
  <div
    style={{
      position: "absolute",
      right: wide && inBand ? 0 : 40,
      left: wide && inBand ? 0 : undefined,
      top: wide ? (inBand ? BAND.bottom + 6 : 24) : 226,
      opacity: opacity * 0.8,
      fontFamily: SANS,
      fontWeight: 500,
      fontSize: 17,
      color: "rgba(255,255,255,0.9)",
      textShadow: "0 1px 6px rgba(0,0,0,0.95)",
      maxWidth: wide && inBand ? undefined : 640,
      textAlign: wide && inBand ? "center" : "right",
    }}
  >
    {text}
  </div>
  );
};

/**
 * Full-screen archival photo with slow Ken Burns motion.
 * fadeIn / fadeOut are in seconds; when two cutaways follow each other the outgoing one
 * uses fadeOut={0} and ends after the incoming one has fully faded in, so the talking head
 * never flashes in between.
 */
export const PhotoFull: React.FC<{
  src: string;
  start: number;
  end: number;
  fadeIn?: number;
  fadeOut?: number;
  label?: string;
  sub?: string;
  credit?: string;
  pan?: Pan;
  filter?: string;
  objectPosition?: string;
  darken?: number;
  children?: React.ReactNode;
}> = ({ src, start, end, fadeIn = 0.22, fadeOut = 0.22, label, sub, credit, pan = {}, filter, objectPosition = "center", darken = 0.2, children }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, fadeIn, fadeOut);
  const p = interpolate(t, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const { fromScale = 1.04, toScale = 1.12, fromX = 0, toX = 0, fromY = 0, toY = 0 } = pan;
  const s = fromScale + (toScale - fromScale) * p;
  const x = fromX + (toX - fromX) * p;
  const y = fromY + (toY - fromY) * p;
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: C.black }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition, filter }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(0,0,0,${darken})` }} />
      <AbsoluteFill
        style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.8) 80%, rgba(0,0,0,0.85) 100%)" }}
      />
      {label ? <Label text={label} sub={sub} opacity={prog(t, start + 0.1, start + 0.5)} /> : null}
      {credit ? <Credit text={credit} opacity={prog(t, start + 0.15, start + 0.5)} /> : null}
      {children}
    </AbsoluteFill>
  );
};

/**
 * Framed photo in the torso band (below the chin, above the captions): never covers the face.
 */
export const PhotoCard: React.FC<{
  src: string;
  start: number;
  end: number;
  aspect?: number;
  rotate?: number;
  label?: string;
  sub?: string;
  credit?: string;
  filter?: string;
  objectPosition?: string;
}> = ({ src, start, end, aspect = 0.8, rotate = -2, label, sub, credit, filter, objectPosition = "center" }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, 0.3, 0.25);
  const e = prog(t, start, start + 0.6, easeOut);
  const h = BAND.bottom - BAND.top - 10;
  const w = Math.min(h * aspect, 720);
  const p = interpolate(t, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div
        style={{
          position: "absolute",
          left: (1080 - w) / 2,
          top: BAND.top,
          width: w,
          height: h,
          transform: `translateY(${(1 - e) * 60}px) rotate(${rotate * e}deg) scale(${0.95 + 0.05 * e})`,
          boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
          border: `3px solid ${C.gold}`,
          borderRadius: 14,
          overflow: "hidden",
          background: C.charcoal,
        }}
      >
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition, filter, transform: `scale(${1.02 + 0.06 * p})` }} />
        {label ? (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              padding: "40px 16px 12px",
              textAlign: "center",
              background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.88) 100%)",
              opacity: prog(t, start + 0.3, start + 0.7),
            }}
          >
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 24, letterSpacing: "0.12em", color: C.white }}>{label}</div>
            {sub ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 18, color: C.gold, marginTop: 4 }}>{sub}</div> : null}
          </div>
        ) : null}
      </div>
      {credit ? <Credit text={credit} opacity={prog(t, start + 0.3, start + 0.7)} inBand /> : null}
    </AbsoluteFill>
  );
};
