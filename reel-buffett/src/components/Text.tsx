import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SANS, SERIF, env, prog, easeOut } from "../theme";

export type Line = {
  text: string;
  at: number; // reveal time (s)
  size?: number;
  color?: string;
  font?: "sans" | "serif";
  weight?: number;
  tracking?: string;
  italic?: boolean;
};

/** Top-area kinetic title: each line slides up word by word from a mask. */
export const KineticTitle: React.FC<{
  lines: Line[];
  start: number;
  end: number;
  top?: number;
  align?: "center" | "left";
  scrim?: boolean;
}> = ({ lines, start, end, top = 250, align = "center", scrim = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.15, 0.3);
  return (
    <AbsoluteFill style={{ opacity: o, pointerEvents: "none" }}>
      {scrim ? (
        <AbsoluteFill
          style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.35) 30%, rgba(0,0,0,0) 46%)" }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          top,
          left: 70,
          right: 70,
          textAlign: align,
          display: "flex",
          flexDirection: "column",
          alignItems: align === "center" ? "center" : "flex-start",
          gap: 6,
        }}
      >
        {lines.map((l, i) => {
          const words = l.text.split(" ");
          return (
            <div key={i} style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: Math.round((l.size ?? 64) * 0.28) }}>
              {words.map((w, j) => {
                const wa = l.at + j * 0.07;
                const p = prog(t, wa, wa + 0.45, easeOut);
                return (
                  <span key={j} style={{ display: "inline-block", overflow: "hidden", paddingBottom: "0.08em", lineHeight: 1.08 }}>
                    <span
                      style={{
                        display: "inline-block",
                        transform: `translateY(${(1 - p) * 105}%)`,
                        opacity: p,
                        fontFamily: l.font === "serif" ? SERIF : SANS,
                        fontWeight: l.weight ?? (l.font === "serif" ? 700 : 800),
                        fontStyle: l.italic ? "italic" : "normal",
                        fontSize: l.size ?? 64,
                        letterSpacing: l.tracking ?? (l.font === "serif" ? "0.01em" : "0.02em"),
                        color: l.color ?? C.white,
                        textShadow: "0 4px 24px rgba(0,0,0,0.55)",
                      }}
                    >
                      {w}
                    </span>
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Thin gold rule that draws from the centre */
export const GoldRule: React.FC<{ at: number; y: number; width?: number; start: number; end: number }> = ({ at, y, width = 260, start, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < start || t > end) return null;
  const p = prog(t, at, at + 0.6);
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: (1080 - width * p) / 2,
        width: width * p,
        height: 3,
        background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`,
        opacity: env(t, start, end, 0.1, 0.3),
      }}
    />
  );
};

/** Counter that rolls a number from `from` to `to` */
export const useCounter = (from: number, to: number, a: number, b: number, decimals = 0) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const v = interpolate(t, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: easeOut,
  });
  return v.toLocaleString("it-IT", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

/** Big number with label used for 1965 / 1.000 miliardi */
export const BigStat: React.FC<{
  start: number;
  end: number;
  pre?: string;
  from: number;
  to: number;
  countA: number;
  countB: number;
  decimals?: number;
  suffix?: string;
  caption?: string;
  top?: number;
  size?: number;
  grouping?: boolean;
}> = ({ start, end, pre, from, to, countA, countB, decimals = 0, suffix = "", caption, top = 260, size = 170, grouping = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const val = interpolate(t, [countA, countB], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  if (t < start - 0.05 || t > end + 0.05) return null;
  const txt = grouping
    ? val.toLocaleString("it-IT", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : val.toFixed(decimals);
  const o = env(t, start, end, 0.2, 0.3);
  const s = 0.9 + 0.1 * prog(t, start, start + 0.5);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 28%, rgba(0,0,0,0) 44%)" }} />
      <div style={{ position: "absolute", top, width: "100%", textAlign: "center", transform: `scale(${s})` }}>
        {pre ? (
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, letterSpacing: "0.3em", color: C.white, marginBottom: 4 }}>{pre}</div>
        ) : null}
        <div
          style={{
            fontFamily: SERIF,
            fontWeight: 700,
            fontSize: size,
            lineHeight: 1,
            color: C.gold,
            textShadow: "0 8px 40px rgba(0,0,0,0.6)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {txt}
          <span style={{ fontSize: size * 0.45, marginLeft: 12 }}>{suffix}</span>
        </div>
        {caption ? (
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.12em", color: C.white, marginTop: 14, opacity: prog(t, countB - 0.3, countB + 0.2) }}>
            {caption}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

/** Hook / end-card wordmark with a light sweep across the letters */
export const NameReveal: React.FC<{ text: string; at: number; size?: number; color?: string }> = ({ text, at, size = 118, color = C.gold }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = prog(t, at, at + 0.9);
  const sweep = interpolate(t, [at + 0.3, at + 1.5], [-30, 130], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.02,
          letterSpacing: `${0.02 + (1 - p) * 0.12}em`,
          color,
          opacity: p,
          filter: `blur(${(1 - p) * 10}px)`,
          textShadow: "0 6px 30px rgba(0,0,0,0.55)",
          WebkitMaskImage: `linear-gradient(100deg, rgba(0,0,0,1) ${sweep - 20}%, rgba(0,0,0,0.75) ${sweep}%, rgba(0,0,0,1) ${sweep + 20}%)`,
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </div>
  );
};
