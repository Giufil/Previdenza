import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SANS, SERIF, env, prog, easeOut, easeInOut } from "../theme";
import { OMAHA, US_H, US_STATES, US_W } from "../data/usmap";
import { NameReveal } from "./Text";

const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

const DarkBg: React.FC<{ grid?: boolean }> = ({ grid }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(120% 80% at 50% 35%, #1d1e22 0%, ${C.black} 70%)`,
    }}
  >
    {grid ? (
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
        }}
      />
    ) : null}
  </AbsoluteFill>
);

/* ------------------------------------------------------------------ HOOK */
export const HookTitle: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const t = useT();
  if (t < start || t > end) return null;
  const o = env(t, start, end, 0.12, 0.3);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.35) 30%, rgba(0,0,0,0) 46%)" }} />
      <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center" }}>
        <div
          style={{
            fontFamily: SANS,
            fontWeight: 700,
            fontSize: 38,
            letterSpacing: "0.42em",
            color: C.white,
            opacity: prog(t, start + 0.05, start + 0.45),
            transform: `translateY(${(1 - prog(t, start + 0.05, start + 0.5)) * 20}px)`,
          }}
        >
          CI HA LASCIATO
        </div>
        <div style={{ marginTop: 10 }}>
          <NameReveal text="WARREN BUFFETT" at={0.85} size={112} />
        </div>
        <div
          style={{
            margin: "18px auto 0",
            width: 300 * prog(t, 1.2, 1.8),
            height: 3,
            background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`,
          }}
        />
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 34, letterSpacing: "0.3em", color: C.white, marginTop: 14, opacity: prog(t, 1.35, 1.8) }}>
          1930 – 2026
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ MAP */
export const MapScene: React.FC<{ start: number; end: number; omahaAt: number; nebraskaAt: number }> = ({ start, end, omahaAt, nebraskaAt }) => {
  const t = useT();
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.25, 0.25);
  const mapW = 960;
  const s = mapW / US_W;
  const mapTop = 700;
  const zoom = interpolate(t, [start, end], [1, 1.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const neb = prog(t, nebraskaAt - 0.2, nebraskaAt + 0.4);
  const om = prog(t, omahaAt, omahaAt + 0.5);
  const pulse = ((t - omahaAt) % 1.1) / 1.1;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <DarkBg />
      <div style={{ position: "absolute", top: 270, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: "0.4em", color: C.white, opacity: prog(t, start + 0.1, start + 0.5) }}>
          LO CHIAMAVANO
        </div>
        <div style={{ marginTop: 8 }}>
          <NameReveal text="L'Oracolo di Omaha" at={start + 0.25} size={96} />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: (1080 - mapW) / 2,
          top: mapTop,
          width: mapW,
          height: US_H * s,
          transform: `scale(${zoom})`,
          transformOrigin: `${OMAHA.x * s}px ${OMAHA.y * s}px`,
        }}
      >
        <svg width={mapW} height={US_H * s} viewBox={`0 0 ${US_W} ${US_H}`}>
          {US_STATES.map((st, i) => {
            const isNeb = st.name === "Nebraska";
            const appear = prog(t, start + 0.1 + (i % 12) * 0.03, start + 0.6 + (i % 12) * 0.03);
            return (
              <path
                key={st.name}
                d={st.d}
                fill={isNeb ? `rgba(227,194,129,${0.12 + 0.75 * neb})` : "#1c1d21"}
                stroke={isNeb ? C.gold : "rgba(255,255,255,0.22)"}
                strokeWidth={isNeb ? 2.2 : 1}
                opacity={appear}
              />
            );
          })}
          <circle cx={OMAHA.x} cy={OMAHA.y} r={7 * om} fill={C.white} />
          {t > omahaAt ? <circle cx={OMAHA.x} cy={OMAHA.y} r={8 + 40 * pulse} fill="none" stroke={C.white} strokeWidth={2} opacity={(1 - pulse) * om} /> : null}
        </svg>
        <div
          style={{
            position: "absolute",
            left: OMAHA.x * s + 22,
            top: OMAHA.y * s - 70,
            opacity: om,
            transform: `translateX(${(1 - om) * -20}px)`,
          }}
        >
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: C.white, letterSpacing: "0.08em" }}>OMAHA</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.gold, letterSpacing: "0.14em", opacity: neb }}>NEBRASKA · USA</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ HOLDINGS LIST */
export const HoldingsList: React.FC<{ start: number; end: number; items: { text: string; at: number }[] }> = ({ start, end, items }) => {
  const t = useT();
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.25, 0.25);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.55) 100%)" }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 1010, display: "flex", flexDirection: "column", gap: 18 }}>
        {items.map((it, i) => {
          const p = prog(t, it.at, it.at + 0.45);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22,
                opacity: p,
                transform: `translateX(${(1 - p) * -60}px)`,
                background: "rgba(20,20,22,0.78)",
                border: "1px solid rgba(227,194,129,0.45)",
                borderRadius: 16,
                padding: "18px 26px",
                backdropFilter: "blur(6px)",
              }}
            >
              <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 40, color: C.gold, width: 56 }}>{`0${i + 1}`}</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: C.white, letterSpacing: "0.04em" }}>{it.text}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ COMPOUNDING */
export const CompoundScene: React.FC<{ start: number; end: number; beats: number[] }> = ({ start, end, beats }) => {
  const t = useT();
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.25, 0.25);
  const N = 14;
  const baseY = 1280;
  const maxH = 640;
  const bw = 46;
  const gap = 14;
  const totalW = N * bw + (N - 1) * gap;
  const left = (1080 - totalW) / 2;
  const growEnd = end - 0.5;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <DarkBg grid />
      <div style={{ position: "absolute", top: 270, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.36em", color: C.white, opacity: prog(t, start, start + 0.4) }}>
          IL MOTORE
        </div>
        <NameReveal text="Interesse composto" at={start + 0.15} size={88} />
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,0.8)", marginTop: 16, opacity: prog(t, start + 0.6, start + 1) }}>
          utili → reinvestiti → più utili
        </div>
      </div>
      {Array.from({ length: N }).map((_, i) => {
        const appear = start + 0.4 + (i / (N - 1)) * (growEnd - start - 0.4);
        const p = prog(t, appear, appear + 0.35);
        const h = (maxH * Math.pow(1.24, i)) / Math.pow(1.24, N - 1);
        const isBeat = beats.some((b) => Math.abs(t - b) < 0.15);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: left + i * (bw + gap),
              top: baseY - h * p,
              width: bw,
              height: Math.max(h * p, 0),
              borderRadius: "8px 8px 2px 2px",
              background: `linear-gradient(180deg, ${C.gold} 0%, ${C.goldDeep} 100%)`,
              opacity: 0.35 + 0.65 * (i / (N - 1)),
              boxShadow: isBeat && i > N - 4 ? `0 0 30px ${C.gold}` : "none",
            }}
          />
        );
      })}
      <div style={{ position: "absolute", left, top: baseY + 8, width: totalW, height: 2, background: "rgba(255,255,255,0.25)" }} />
      <div style={{ position: "absolute", left, width: totalW, top: baseY + 22, display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.grey }}>
        <span>ANNO 1</span>
        <span>ANNO DOPO ANNO</span>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ TIMELINE 1965 → 2024 */
export const YearRange: React.FC<{ start: number; end: number; aAt: number; bAt: number }> = ({ start, end, aAt, bAt }) => {
  const t = useT();
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.2, 0.25);
  const line = prog(t, aAt + 0.2, bAt, easeInOut);
  const years = Math.round(interpolate(line, [0, 1], [1965, 2024]));
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 26%, rgba(0,0,0,0) 40%)" }} />
      <div style={{ position: "absolute", top: 260, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.36em", color: C.white }}>
        IL RISULTATO
      </div>
      <div style={{ position: "absolute", top: 330, left: 110, right: 110, height: 160 }}>
        <div style={{ position: "absolute", left: 0, top: 0, fontFamily: SERIF, fontWeight: 700, fontSize: 76, color: C.gold, opacity: prog(t, aAt - 0.1, aAt + 0.3) }}>1965</div>
        <div style={{ position: "absolute", right: 0, top: 0, fontFamily: SERIF, fontWeight: 700, fontSize: 76, color: C.gold, opacity: prog(t, bAt - 0.2, bAt + 0.2) }}>2024</div>
        <div style={{ position: "absolute", left: 0, top: 112, width: `${line * 100}%`, height: 4, background: C.gold, borderRadius: 2 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 113, height: 2, background: "rgba(255,255,255,0.25)" }} />
        <div style={{ position: "absolute", left: `calc(${line * 100}% - 70px)`, top: 128, width: 140, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 28, color: C.white, opacity: line > 0.02 && line < 0.98 ? 1 : 0 }}>
          {years}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ PERFORMANCE CHART */
// Simulation: growth of 1 USD at the constant compounded annual rates reported by Berkshire Hathaway
// (2024 shareholder letter: 19.9% vs 10.4% for the S&P 500 with dividends, 1965-2024). NOT the year-by-year history.
const BRK = 0.199;
const SPX = 0.104;
const YEARS = 60;
export const brkEnd = Math.pow(1 + BRK, YEARS);
export const spxEnd = Math.pow(1 + SPX, YEARS);

export const ChartScene: React.FC<{
  start: number;
  end: number;
  brkDraw: [number, number];
  spxDraw: [number, number];
  brkCount: [number, number];
  spxCount: [number, number];
  doubleAt: number;
  sixtyAt: number;
}> = ({ start, end, brkDraw, spxDraw, brkCount, spxCount, doubleAt, sixtyAt }) => {
  const t = useT();
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.3, 0.3);
  const cx = 120;
  const cw = 820;
  const cy = 700;
  const ch = 400;
  const maxLog = 5; // 1 → 100.000 USD
  const X = (yr: number) => cx + (yr / YEARS) * cw;
  const Y = (v: number) => cy + ch - (Math.log10(v) / maxLog) * ch;
  const path = (r: number, p: number) => {
    const n = Math.max(1, Math.round(YEARS * p));
    let d = `M${X(0)},${Y(1)}`;
    for (let i = 1; i <= n; i++) d += ` L${X(i)},${Y(Math.pow(1 + r, i))}`;
    return { d, x: X(n), y: Y(Math.pow(1 + r, n)) };
  };
  const pb = prog(t, brkDraw[0], brkDraw[1], easeInOut);
  const ps = prog(t, spxDraw[0], spxDraw[1], easeInOut);
  const b = path(BRK, pb);
  const s = path(SPX, ps);
  const brkPct = interpolate(t, brkCount, [0, 19.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  const spxPct = interpolate(t, spxCount, [0, 10.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  const fmt = (v: number) => v.toLocaleString("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const big = prog(t, doubleAt, doubleAt + 0.45);
  const sixty = prog(t, sixtyAt, sixtyAt + 0.45);
  const statBox = (label: string, value: string, color: string, appear: number) => (
    <div style={{ flex: 1, opacity: appear, transform: `translateY(${(1 - appear) * 30}px)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: "0.14em", color: C.white }}>{label}</div>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 104, lineHeight: 1.05, color, fontVariantNumeric: "tabular-nums" }}>+{value}%</div>
      <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 22, color: C.grey, letterSpacing: "0.05em" }}>rendimento medio annuo</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <DarkBg grid />
      <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.32em", color: C.gold }}>
        1965 – 2024
      </div>
      <div style={{ position: "absolute", top: 320, left: 110, right: 90, display: "flex", gap: 30 }}>
        {statBox("BERKSHIRE HATHAWAY", fmt(brkPct), C.gold, prog(t, start + 0.1, start + 0.5))}
        {statBox("S&P 500", fmt(spxPct), C.white, prog(t, spxDraw[0] - 0.3, spxDraw[0] + 0.2))}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <g key={k}>
            <line x1={cx} x2={cx + cw} y1={Y(Math.pow(10, k))} y2={Y(Math.pow(10, k))} stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
            <text x={cx - 12} y={Y(Math.pow(10, k)) + 8} fill={C.grey} fontFamily={SANS} fontWeight={600} fontSize={20} textAnchor="end">
              {Math.pow(10, k).toLocaleString("it-IT")}$
            </text>
          </g>
        ))}
        <path d={s.d} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <path d={b.d} fill="none" stroke={C.gold} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 10px rgba(227,194,129,0.6))` }} />
        {pb > 0 ? <circle cx={b.x} cy={b.y} r={11} fill={C.gold} /> : null}
        {ps > 0 ? <circle cx={s.x} cy={s.y} r={9} fill={C.white} /> : null}
        <text x={cx} y={cy + ch + 40} fill={C.grey} fontFamily={SANS} fontWeight={600} fontSize={22}>1965</text>
        <text x={cx + cw} y={cy + ch + 40} fill={C.grey} fontFamily={SANS} fontWeight={600} fontSize={22} textAnchor="end">2024</text>
        {pb > 0.98 ? (
          <text x={b.x - 14} y={b.y - 22} fill={C.gold} fontFamily={SANS} fontWeight={800} fontSize={28} textAnchor="end" opacity={prog(t, brkDraw[1] - 0.1, brkDraw[1] + 0.3)}>
            1$ → {Math.round(brkEnd / 100) * 100 > 0 ? (Math.round(brkEnd / 100) * 100).toLocaleString("it-IT") : ""}$
          </text>
        ) : null}
        {ps > 0.98 ? (
          <text x={s.x - 14} y={s.y + 44} fill={C.white} fontFamily={SANS} fontWeight={800} fontSize={28} textAnchor="end" opacity={prog(t, spxDraw[1] - 0.1, spxDraw[1] + 0.3)}>
            1$ → {Math.round(spxEnd).toLocaleString("it-IT")}$
          </text>
        ) : null}
      </svg>
      <div style={{ position: "absolute", top: cy + ch + 62, left: 110, right: 110, fontFamily: SANS, fontWeight: 500, fontSize: 19, lineHeight: 1.35, color: "rgba(255,255,255,0.6)", textAlign: "center" }}>
        Simulazione: crescita di 1$ ai rendimenti medi annui composti (scala logaritmica). Non è l'andamento storico anno per anno.
        Fonte rendimenti: Berkshire Hathaway, lettera agli azionisti 2024 (S&P 500 con dividendi).
      </div>
      <div style={{ position: "absolute", top: 1250, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.white, opacity: big, transform: `scale(${0.85 + 0.15 * big})`, letterSpacing: "0.02em" }}>
          QUASI IL DOPPIO.
        </div>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 60, color: C.gold, opacity: sixty, transform: `translateY(${(1 - sixty) * 20}px)` }}>
          Per sessant'anni.
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ LESSON HEADER */
export const LessonHeader: React.FC<{ n: string; title: string[]; start: number; end: number; titleAt?: number }> = ({ n, title, start, end, titleAt }) => {
  const t = useT();
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.15, 0.3);
  const num = prog(t, start, start + 0.5);
  const ta = titleAt ?? start + 0.25;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.45) 28%, rgba(0,0,0,0) 44%)" }} />
      <div style={{ position: "absolute", top: 225, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: "0.5em", color: C.white, opacity: num }}>LEZIONE</div>
        <div
          style={{
            fontFamily: SERIF,
            fontWeight: 700,
            fontSize: 190,
            lineHeight: 1,
            color: C.gold,
            opacity: num,
            transform: `scale(${1.25 - 0.25 * num})`,
            textShadow: "0 10px 50px rgba(0,0,0,0.6)",
          }}
        >
          {n}
        </div>
        {title.map((line, i) => {
          const p = prog(t, ta + i * 0.12, ta + 0.5 + i * 0.12);
          return (
            <div
              key={i}
              style={{
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: 54,
                lineHeight: 1.12,
                color: C.white,
                opacity: p,
                transform: `translateY(${(1 - p) * 24}px)`,
                textShadow: "0 4px 24px rgba(0,0,0,0.6)",
                padding: "0 60px",
              }}
            >
              {line}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ VERSUS (lesson 1 & 2) */
type Side = { title: string; sub: string; icon: React.ReactNode; at: number; dimAt?: number; glowAt?: number; glowColor?: string };
export const Versus: React.FC<{ start: number; end: number; left: Side; right: Side; centerY?: number; symbol?: string }> = ({ start, end, left, right, centerY = 1150, symbol = "≠" }) => {
  const t = useT();
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.2, 0.25);
  const card = (s: Side, dir: number) => {
    const p = prog(t, s.at, s.at + 0.45);
    const dim = s.dimAt ? prog(t, s.dimAt, s.dimAt + 0.35) : 0;
    const glow = s.glowAt ? prog(t, s.glowAt, s.glowAt + 0.35) : 0;
    const gc = s.glowColor ?? C.gold;
    return (
      <div
        style={{
          width: 400,
          height: 300,
          borderRadius: 24,
          background: "rgba(16,16,18,0.86)",
          border: `2px solid ${glow > 0 ? gc : "rgba(227,194,129,0.5)"}`,
          boxShadow: glow > 0 ? `0 0 ${50 * glow}px ${gc}` : "0 20px 60px rgba(0,0,0,0.5)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          opacity: p * (1 - 0.6 * dim),
          transform: `translateX(${(1 - p) * 80 * dir}px) scale(${1 + 0.06 * glow - 0.04 * dim})`,
          position: "relative",
        }}
      >
        <div style={{ height: 92, display: "flex", alignItems: "center" }}>{s.icon}</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 40, letterSpacing: "0.04em", color: glow > 0.5 ? gc : C.white }}>{s.title}</div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 24, color: C.grey }}>{s.sub}</div>
        {dim > 0 ? (
          <div style={{ position: "absolute", left: 40, top: "50%", height: 5, width: 320 * dim, background: C.red, borderRadius: 3, transform: "rotate(-8deg)" }} />
        ) : null}
      </div>
    );
  };
  const mid = prog(t, Math.max(left.at, right.at), Math.max(left.at, right.at) + 0.4);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 58%, rgba(0,0,0,0.6) 100%)" }} />
      <div style={{ position: "absolute", top: centerY - 150, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 40 }}>
        {card(left, -1)}
        {card(right, 1)}
      </div>
      <div style={{ position: "absolute", top: centerY - 46, width: "100%", textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 80, color: C.gold, opacity: mid, textShadow: "0 0 20px rgba(0,0,0,0.9)" }}>
        {symbol}
      </div>
    </AbsoluteFill>
  );
};

export const IconTag: React.FC = () => (
  <svg width="92" height="92" viewBox="0 0 64 64" fill="none" stroke={C.gold} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M34 6H56V28L30 54L10 34Z" />
    <circle cx="45" cy="17" r="4" />
    <text x="25" y="40" fill={C.gold} stroke="none" fontFamily={SANS} fontWeight="800" fontSize="16">$</text>
  </svg>
);
export const IconBuilding: React.FC = () => (
  <svg width="92" height="92" viewBox="0 0 64 64" fill="none" stroke={C.gold} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M6 58H58" />
    <path d="M10 58V26L32 12L54 26V58" />
    <path d="M20 58V34M32 58V34M44 58V34" />
  </svg>
);
export const IconBook: React.FC = () => (
  <svg width="92" height="92" viewBox="0 0 64 64" fill="none" stroke={C.gold} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M32 14C24 8 14 8 6 10V52C14 50 24 50 32 56C40 50 50 50 58 52V10C50 8 40 8 32 14Z" />
    <path d="M32 14V56" />
  </svg>
);
export const IconDice: React.FC = () => (
  <svg width="92" height="92" viewBox="0 0 64 64" fill="none" stroke={C.red} strokeWidth="3.5" strokeLinejoin="round">
    <rect x="10" y="10" width="44" height="44" rx="9" />
    <circle cx="22" cy="22" r="3.5" fill={C.red} />
    <circle cx="32" cy="32" r="3.5" fill={C.red} />
    <circle cx="42" cy="42" r="3.5" fill={C.red} />
  </svg>
);

/* ------------------------------------------------------------------ MARKET CURVE (lesson 3, illustrative) */
export const MarketCurve: React.FC<{ start: number; end: number; fearAt: number; oppAt: number }> = ({ start, end, fearAt, oppAt }) => {
  const t = useT();
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.25, 0.25);
  // illustrative shape: rally (greed) → crash (fear) → recovery (opportunity)
  const pts: [number, number][] = [
    [0, 0.45], [0.06, 0.5], [0.12, 0.47], [0.18, 0.58], [0.24, 0.62], [0.3, 0.7], [0.34, 0.66], [0.38, 0.74],
    [0.42, 0.55], [0.46, 0.42], [0.5, 0.3], [0.53, 0.2], [0.56, 0.14], [0.59, 0.18], [0.63, 0.27], [0.68, 0.36],
    [0.74, 0.47], [0.8, 0.58], [0.86, 0.7], [0.92, 0.8], [1, 0.92],
  ];
  const cx = 90, cw = 900, cy = 560, ch = 640;
  const P = ([x, y]: [number, number]) => [cx + x * cw, cy + ch - y * ch] as const;
  const draw = prog(t, start + 0.2, end - 0.25, (x) => x);
  // build partial polyline
  const total = pts.length - 1;
  const upto = draw * total;
  let d = "";
  let tip = P(pts[0]);
  for (let i = 0; i <= Math.floor(upto); i++) {
    const [x, y] = P(pts[i]);
    d += `${i === 0 ? "M" : " L"}${x},${y}`;
    tip = [x, y];
  }
  const fi = Math.floor(upto);
  if (fi < total) {
    const f = upto - fi;
    const a = P(pts[fi]);
    const b = P(pts[fi + 1]);
    tip = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    d += ` L${tip[0]},${tip[1]}`;
  }
  const trough = P(pts[12]);
  const peak = P(pts[7]);
  const fear = prog(t, fearAt, fearAt + 0.4);
  const opp = prog(t, oppAt, oppAt + 0.45);
  const lineColor = upto < 7 ? C.white : upto < 12 ? C.red : C.gold;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <DarkBg grid />
      <div style={{ position: "absolute", top: 255, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.32em", color: C.white }}>
        QUANDO TUTTI SCAPPANO
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={d} fill="none" stroke={lineColor} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={tip[0]} cy={tip[1]} r={12} fill={lineColor} />
        {upto > 7.2 ? (
          <text x={peak[0]} y={peak[1] - 34} fill={C.white} fontFamily={SANS} fontWeight={800} fontSize={34} textAnchor="middle" opacity={prog(t, start + 1.0, start + 1.3)}>
            AVIDITÀ
          </text>
        ) : null}
        {fear > 0 ? (
          <text x={trough[0]} y={trough[1] + 70} fill={C.red} fontFamily={SANS} fontWeight={900} fontSize={52} textAnchor="middle" opacity={fear}>
            PAURA
          </text>
        ) : null}
        {opp > 0 ? (
          <>
            <circle cx={trough[0]} cy={trough[1]} r={18 + 26 * opp} fill="none" stroke={C.gold} strokeWidth={4} opacity={opp} />
            <text x={trough[0] + 10} y={trough[1] - 60} fill={C.gold} fontFamily={SANS} fontWeight={900} fontSize={52} textAnchor="start" opacity={opp}>
              OPPORTUNITÀ
            </text>
          </>
        ) : null}
      </svg>
      <div style={{ position: "absolute", top: cy + ch + 30, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 19, color: "rgba(255,255,255,0.55)" }}>
        Grafico illustrativo, non riferito a dati di mercato reali
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ LESSON 4 KINETIC QUOTE */
export const PatienceQuote: React.FC<{ start: number; end: number; parts: { text: string; at: number; gold?: boolean; serif?: boolean }[] }> = ({ start, end, parts }) => {
  const t = useT();
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.2, 0.35);
  const last = parts[parts.length - 1];
  const glow = prog(t, last.at, last.at + 0.8);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.72) 58%, rgba(0,0,0,0.8) 100%)" }} />
      <div style={{ position: "absolute", top: 1030, left: 70, right: 70, textAlign: "center", display: "flex", flexDirection: "column", gap: 4 }}>
        {parts.map((p, i) => {
          const a = prog(t, p.at - 0.05, p.at + 0.45);
          const isLast = i === parts.length - 1;
          return (
            <div
              key={i}
              style={{
                fontFamily: p.serif ? SERIF : SANS,
                fontWeight: p.serif ? 700 : 900,
                fontSize: isLast ? 108 : 52,
                lineHeight: 1.12,
                letterSpacing: isLast ? `${0.04 + 0.06 * glow}em` : "0.03em",
                color: p.gold ? C.gold : C.white,
                opacity: a,
                filter: `blur(${(1 - a) * 8}px)`,
                transform: `translateY(${(1 - a) * 20}px)`,
                textShadow: isLast ? `0 0 ${40 * glow}px rgba(227,194,129,0.55), 0 6px 30px rgba(0,0,0,0.6)` : "0 4px 22px rgba(0,0,0,0.6)",
              }}
            >
              {p.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ THE OFFICE PAINTING */
export const PaintingScene: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const t = useT();
  if (t < start - 0.05 || t > end + 0.05) return null;
  const o = env(t, start, end, 0.45, 0.4);
  const p = interpolate(t, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
  // painting 1105x1600 shown full-width (1080 x 1564), never cropped, never covered
  const ph = 1080 * (1600 / 1105);
  const top = (1920 - ph) / 2 - 40;
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: C.black }}>
      <AbsoluteFill style={{ transform: "scale(1.25)", filter: "blur(40px) brightness(0.35)" }}>
        <Img src={staticFile("img/quadro_ufficio_hd.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          top,
          width: 1080,
          height: ph,
          transform: `scale(${1 + 0.05 * p})`,
          transformOrigin: "50% 45%",
          boxShadow: "0 40px 120px rgba(0,0,0,0.7)",
        }}
      >
        <Img src={staticFile("img/quadro_ufficio_hd.jpg")} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
      </div>
      <div
        style={{
          position: "absolute",
          top: top + ph + 26,
          width: "100%",
          textAlign: "center",
          fontFamily: SERIF,
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 30,
          color: C.gold,
          opacity: prog(t, start + 0.8, start + 1.4),
        }}
      >
        Il quadro nel mio ufficio
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ END CARD */
export const EndCard: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const t = useT();
  if (t < start - 0.05) return null;
  const o = prog(t, start, start + 0.6, easeInOut);
  const out = 1 - prog(t, end - 0.9, end, easeInOut);
  const zoom = interpolate(t, [start, end], [1.04, 1.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: C.black }}>
      <AbsoluteFill style={{ opacity: out }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1250, overflow: "hidden" }}>
          <Img
            src={staticFile("img/buffett_ku_2005.jpg")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 20%",
              transform: `scale(${zoom})`,
              filter: "grayscale(0.85) contrast(1.05) brightness(0.9)",
            }}
          />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,12,0.25) 0%, rgba(11,11,12,0) 30%, rgba(11,11,12,0.6) 75%, #0B0B0C 100%)" }} />
        </div>
        <div style={{ position: "absolute", top: 1170, width: "100%", textAlign: "center" }}>
          <NameReveal text="WARREN BUFFETT" at={start + 0.3} size={104} />
          <div style={{ margin: "20px auto 0", width: 320 * prog(t, start + 0.8, start + 1.4), height: 3, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)` }} />
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, letterSpacing: "0.3em", color: C.white, marginTop: 22, opacity: prog(t, start + 0.9, start + 1.4) }}>
            1930 – 2026
          </div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 52, color: C.gold, marginTop: 40, opacity: prog(t, start + 0.15, start + 0.7) }}>
            Grazie, Warren.
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 360, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 17, color: "rgba(255,255,255,0.45)", opacity: prog(t, start + 1.4, start + 2) }}>
          Foto: Mark Hirschey, CC BY-SA 2.0 (Wikimedia Commons)
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ FINISHING: vignette + grain */
export const Finish: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "radial-gradient(130% 90% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
      <AbsoluteFill style={{ opacity: 0.045, mixBlendMode: "overlay" }}>
        <Img src={staticFile(`img/grain${frame % 4}.png`)} style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
