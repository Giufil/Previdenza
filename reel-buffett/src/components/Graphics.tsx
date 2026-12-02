import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile } from "remotion";
import { BAND, C, SANS, SERIF, WIDE, env, prog, easeOut, easeInOut, useOrigT, useWide } from "../theme";
import { OMAHA, US_H, US_STATES, US_W } from "../data/usmap";
import { NameReveal } from "./Text";

type Fades = { fadeIn?: number; fadeOut?: number };

/** In the 16:9 version graphics are drawn on a scaled "stage": the backdrop then bleeds far beyond it
 *  so it fills the whole frame without visible edges. */
const bleed = (wide: boolean): React.CSSProperties => (wide ? { position: "absolute", left: -3000, right: -3000, top: -3000, bottom: -3000, width: "auto", height: "auto" } : {});
const DarkBg: React.FC<{ grid?: boolean }> = ({ grid }) => {
  const wide = useWide();
  return (
  <AbsoluteFill style={{ background: wide ? C.black : `radial-gradient(120% 80% at 50% 35%, #1d1e22 0%, ${C.black} 70%)`, ...bleed(wide) }}>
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
};

// Text drawn directly on the talking head: no darkening layer, only a tight shadow behind the letters
const TS = "0 2px 6px rgba(0,0,0,0.85), 0 0 22px rgba(0,0,0,0.55)";

const Kicker: React.FC<{ text: string; o: number; top: number; color?: string }> = ({ text, o, top, color = C.white }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.32em", color, opacity: o, textShadow: TS }}>
    {text}
  </div>
);

/* ------------------------------------------------------------------ HOOK (in the torso band) */
export const HookTitle: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, 0.12, 0.3);
  const med = prog(t, 0.55, 1.1);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", top: BAND.top - 20, width: "100%", textAlign: "center" }}>
        <div
          style={{
            width: 150,
            height: 150,
            margin: "0 auto 10px",
            borderRadius: "50%",
            overflow: "hidden",
            border: `3px solid ${C.gold}`,
            opacity: med,
            transform: `scale(${0.8 + 0.2 * med})`,
            boxShadow: "0 10px 40px rgba(0,0,0,0.6)",
          }}
        >
          <Img src={staticFile("img/buffett_selectusa_2015.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "48% 28%", filter: "grayscale(1) contrast(1.08)" }} />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: "0.4em", color: C.white, textShadow: TS, opacity: prog(t, start + 0.05, start + 0.45) }}>CI HA LASCIATO</div>
        <div style={{ marginTop: 4 }}>
          <NameReveal text="WARREN BUFFETT" at={0.85} size={100} />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.3em", color: C.white, marginTop: 6, textShadow: TS, opacity: prog(t, 1.35, 1.8) }}>1930 – 2026</div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ MAP */
export const MapScene: React.FC<{ start: number; end: number; omahaAt: number; nebraskaAt: number } & Fades> = ({ start, end, omahaAt, nebraskaAt, fadeIn = 0.25, fadeOut = 0.25 }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, fadeIn, fadeOut);
  const mapW = 960;
  const s = mapW / US_W;
  const mapTop = 640;
  const zoom = interpolate(t, [start, end], [1, 1.1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const neb = prog(t, nebraskaAt - 0.2, nebraskaAt + 0.4);
  const om = prog(t, omahaAt, omahaAt + 0.5);
  const pulse = (((t - omahaAt) % 1.1) + 1.1) % 1.1 / 1.1;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <DarkBg />
      <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.4em", color: C.white, opacity: prog(t, start + 0.1, start + 0.5) }}>LO CHIAMAVANO</div>
        <div style={{ marginTop: 8 }}>
          <NameReveal text="L'Oracolo di Omaha" at={start + 0.25} size={92} />
        </div>
      </div>
      <div style={{ position: "absolute", left: (1080 - mapW) / 2, top: mapTop, width: mapW, height: US_H * s, transform: `scale(${zoom})`, transformOrigin: `${OMAHA.x * s}px ${OMAHA.y * s}px` }}>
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
        <div style={{ position: "absolute", left: OMAHA.x * s + 22, top: OMAHA.y * s - 70, opacity: om }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: C.white, letterSpacing: "0.08em" }}>OMAHA</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.gold, letterSpacing: "0.14em", opacity: neb }}>NEBRASKA · USA</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ BERKSHIRE PORTFOLIO INFOGRAPHIC */

const IconRail: React.FC = () => (
  <svg width="54" height="54" viewBox="0 0 64 64" fill="none" stroke={C.gold} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
    <rect x="12" y="10" width="40" height="34" rx="8" />
    <path d="M12 30H52M22 54L28 44M42 54L36 44" />
    <circle cx="22" cy="37" r="2.5" fill={C.gold} />
    <circle cx="42" cy="37" r="2.5" fill={C.gold} />
  </svg>
);
const IconPie: React.FC = () => (
  <svg width="54" height="54" viewBox="0 0 64 64" fill="none" stroke={C.gold} strokeWidth="3.5" strokeLinejoin="round">
    <circle cx="32" cy="32" r="22" />
    <path d="M32 10V32H54" />
  </svg>
);
const IconShield: React.FC = () => (
  <svg width="54" height="54" viewBox="0 0 64 64" fill="none" stroke={C.gold} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M32 6L52 14V30C52 44 42 53 32 58C22 53 12 44 12 30V14Z" />
    <path d="M23 32L30 39L42 25" />
  </svg>
);

export const PortfolioScene: React.FC<{ start: number; end: number; cokeAt: number } & Fades> = ({ start, end, cokeAt, fadeIn = 0.25, fadeOut = 0.25 }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, fadeIn, fadeOut);
  // holding structure: Berkshire at the top, three branches revealed with the voice
  const cols: { title: string[]; at: number; icon: React.ReactNode; items: { name: string; year: string; hl?: number }[] }[] = [
    { title: ["AZIENDE", "INTERE"], at: 32.1, icon: <IconRail />, items: [{ name: "BNSF", year: "2010" }, { name: "See's Candies", year: "1972" }, { name: "Dairy Queen", year: "1998" }] },
    { title: ["QUOTE IN", "SOCIETÀ"], at: 33.7, icon: <IconPie />, items: [{ name: "Coca-Cola", year: "1988", hl: cokeAt }, { name: "Bank of America", year: "2011" }, { name: "Apple", year: "2016" }] },
    { title: ["ASSICU-", "RAZIONI"], at: 35.2, icon: <IconShield />, items: [{ name: "GEICO", year: "1996" }, { name: "National Indemnity", year: "1967" }, { name: "General Re", year: "1998" }] },
  ];
  const colW = 316;
  const gap = 20;
  const x0 = (1080 - (3 * colW + 2 * gap)) / 2;
  const cx = (i: number) => x0 + i * (colW + gap) + colW / 2;
  const rootY = 350;
  const busY = 560;
  const top = prog(t, start, start + 0.5);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <DarkBg />
      {/* root */}
      <div style={{ position: "absolute", top: rootY - 60, left: 190, right: 190, height: 140, borderRadius: 24, border: `2px solid ${C.gold}`, background: "rgba(227,194,129,0.1)", textAlign: "center", opacity: top, transform: `scale(${0.92 + 0.08 * top})` }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: "0.3em", color: C.white, marginTop: 22 }}>CON I PROFITTI DI</div>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 54, color: C.gold, lineHeight: 1.15 }}>Berkshire Hathaway</div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <line x1={540} x2={540} y1={rootY + 80} y2={rootY + 80 + (busY - rootY - 80) * prog(t, start + 0.4, start + 0.8)} stroke={C.gold} strokeWidth={3} />
        {cols.map((c, i) => {
          const p = prog(t, c.at - 0.35, c.at + 0.1);
          const x = cx(i);
          return (
            <g key={i} opacity={p > 0 ? 1 : 0}>
              <line x1={540} y1={busY} x2={540 + (x - 540) * p} y2={busY} stroke={C.gold} strokeWidth={3} />
              {p >= 1 ? <line x1={x} y1={busY} x2={x} y2={busY + 40} stroke={C.gold} strokeWidth={3} /> : null}
            </g>
          );
        })}
      </svg>
      {cols.map((c, i) => {
        const p = prog(t, c.at, c.at + 0.45);
        return (
          <div key={i} style={{ position: "absolute", left: cx(i) - colW / 2, top: busY + 40, width: colW, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "22px 0 20px", borderRadius: 20, background: "#1a1a1d", border: "1.5px solid rgba(227,194,129,0.55)" }}>
              {c.icon}
              {c.title.map((l, k) => (
                <div key={k} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, lineHeight: 1.0, color: C.gold, letterSpacing: "0.04em" }}>{l}</div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 18 }}>
              {c.items.map((it, k) => {
                const ip = prog(t, c.at + 0.25 + k * 0.15, c.at + 0.6 + k * 0.15);
                const hl = it.hl ? prog(t, it.hl - 0.15, it.hl + 0.25) : 0;
                return (
                  <div
                    key={k}
                    style={{
                      opacity: ip,
                      transform: `translateX(${(1 - ip) * 20}px) scale(${1 + 0.05 * hl})`,
                      borderRadius: 16,
                      padding: "22px 12px",
                      background: hl > 0 ? `rgba(227,194,129,${0.25 * hl})` : "rgba(255,255,255,0.06)",
                      border: `1px solid ${hl > 0.3 ? C.gold : "rgba(255,255,255,0.12)"}`,
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: it.name.length > 14 ? 27 : 33, color: C.white, lineHeight: 1.15 }}>{it.name}</div>
                    <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 30, color: C.gold, marginTop: 4 }}>{it.year}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1240, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 17, color: "rgba(255,255,255,0.5)" }}>
        Selezione di partecipazioni Berkshire: anno di acquisizione (aziende) o del primo investimento (quote)
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ COMPOUNDING */
export const CompoundScene: React.FC<{ start: number; end: number; beats: number[] } & Fades> = ({ start, end, beats, fadeIn = 0.25, fadeOut = 0.25 }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, fadeIn, fadeOut);
  const N = 14;
  const baseY = 1180;
  const maxH = 620;
  const bw = 46;
  const gap = 14;
  const totalW = N * bw + (N - 1) * gap;
  const left = (1080 - totalW) / 2;
  const growEnd = end - 0.4;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <DarkBg grid />
      <div style={{ position: "absolute", top: 260, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.36em", color: C.white, opacity: prog(t, start, start + 0.4) }}>IL MOTORE</div>
        <NameReveal text="Interesse composto" at={start + 0.15} size={88} />
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,0.8)", marginTop: 14, opacity: prog(t, start + 0.5, start + 0.9) }}>
          utili → reinvestiti → più utili
        </div>
      </div>
      {Array.from({ length: N }).map((_, i) => {
        const appear = start + 0.3 + (i / (N - 1)) * (growEnd - start - 0.3);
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

/* ------------------------------------------------------------------ TIMELINE 1965 → 2024 (band) */
export const YearRange: React.FC<{ start: number; end: number; aAt: number; bAt: number }> = ({ start, end, aAt, bAt }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, 0.2, 0.25);
  const line = prog(t, aAt + 0.2, bAt, easeInOut);
  const years = Math.round(interpolate(line, [0, 1], [1965, 2024]));
  const top = BAND.top + 20;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <Kicker text="IL RISULTATO" o={1} top={top} />
      <div style={{ position: "absolute", top: top + 60, left: 110, right: 110, height: 200 }}>
        <div style={{ position: "absolute", left: 0, top: 0, fontFamily: SERIF, fontWeight: 700, fontSize: 84, color: C.gold, textShadow: TS, opacity: prog(t, aAt - 0.1, aAt + 0.3) }}>1965</div>
        <div style={{ position: "absolute", right: 0, top: 0, fontFamily: SERIF, fontWeight: 700, fontSize: 84, color: C.gold, textShadow: TS, opacity: prog(t, bAt - 0.2, bAt + 0.2) }}>2024</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 125, height: 3, background: "rgba(255,255,255,0.5)", boxShadow: "0 0 8px rgba(0,0,0,0.6)" }} />
        <div style={{ position: "absolute", left: 0, top: 124, width: `${line * 100}%`, height: 4, background: C.gold, borderRadius: 2 }} />
        <div style={{ position: "absolute", left: `calc(${line * 100}% - 70px)`, top: 140, width: 140, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, color: C.white, textShadow: TS, opacity: line > 0.02 && line < 0.98 ? 1 : 0 }}>
          {years}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ PERFORMANCE CHART: 1.000 € invested */
// Simulation at the constant compounded annual rates reported by Berkshire Hathaway (2024 letter):
// 19.9% vs 10.4% for the S&P 500 incl. dividends, 1965-2024 (60 years). Not the year-by-year history.
const BRK = 0.199;
const SPX = 0.104;
const YEARS = 60;
const CAPITAL = 1000;
export const brkEnd = CAPITAL * Math.pow(1 + BRK, YEARS);
export const spxEnd = CAPITAL * Math.pow(1 + SPX, YEARS);
const eurAxis = (k: number) => ["1.000 €", "10.000 €", "100.000 €", "1 mln €", "10 mln €", "100 mln €"][k - 3];
const fmtBig = (v: number) =>
  v >= 1e6 ? `${(v / 1e6).toLocaleString("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} mln €` : `${Math.round(v / 1000).toLocaleString("it-IT")} mila €`;

export const ChartScene: React.FC<
  { start: number; end: number; brkDraw: [number, number]; spxDraw: [number, number]; brkCount: [number, number]; spxCount: [number, number]; doubleAt: number; sixtyAt: number } & Fades
> = ({ start, end, brkDraw, spxDraw, brkCount, spxCount, doubleAt, sixtyAt, fadeIn = 0.3, fadeOut = 0.3 }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, fadeIn, fadeOut);
  const cx = 200;
  const cw = 760;
  const cy = 370;
  const ch = 330;
  const minLog = 3;
  const maxLog = 8;
  const X = (yr: number) => cx + (yr / YEARS) * cw;
  const Y = (v: number) => cy + ch - ((Math.log10(v) - minLog) / (maxLog - minLog)) * ch;
  const path = (r: number, p: number) => {
    const n = Math.max(1, Math.round(YEARS * p));
    let d = `M${X(0)},${Y(CAPITAL)}`;
    for (let i = 1; i <= n; i++) d += ` L${X(i)},${Y(CAPITAL * Math.pow(1 + r, i))}`;
    return { d, x: X(n), y: Y(CAPITAL * Math.pow(1 + r, n)), v: CAPITAL * Math.pow(1 + r, n) };
  };
  const pb = prog(t, brkDraw[0], brkDraw[1], easeInOut);
  const ps = prog(t, spxDraw[0], spxDraw[1], easeInOut);
  const b = path(BRK, pb);
  const s = path(SPX, ps);
  const brkPct = interpolate(t, brkCount, [0, 19.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  const spxPct = interpolate(t, spxCount, [0, 10.4], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeOut });
  const pct = (v: number) => v.toLocaleString("it-IT", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const big = prog(t, doubleAt, doubleAt + 0.45);
  const sixty = prog(t, sixtyAt, sixtyAt + 0.45);
  const startP = prog(t, start + 0.1, start + 0.6);
  const result = (label: string, rate: string, value: number, color: string, appear: number, done: number, bg: string) => (
    <div style={{ flex: 1, opacity: appear, transform: `translateY(${(1 - appear) * 30}px)`, borderRadius: 22, padding: "14px 16px 16px", background: bg, border: `2px solid ${color}`, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, letterSpacing: "0.08em", color: C.white }}>{label}</div>
      {/* the rate is what the voice talks about: largest element of the card */}
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 84, lineHeight: 1.05, color, fontVariantNumeric: "tabular-nums" }}>+{rate}%</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, color: C.white, letterSpacing: "0.12em" }}>ALL'ANNO</div>
      <div style={{ margin: "12px auto 10px", width: "70%", height: 1, background: "rgba(255,255,255,0.25)" }} />
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 19, color: C.grey, letterSpacing: "0.08em" }}>1.000 € DIVENTANO NEL 2024</div>
      <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 44, lineHeight: 1.15, color, fontVariantNumeric: "tabular-nums", transform: `scale(${0.92 + 0.08 * done})` }}>≈ {fmtBig(value)}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <DarkBg grid />
      {/* initial investment, made explicit */}
      <div style={{ position: "absolute", top: 232, width: "100%", display: "flex", justifyContent: "center", opacity: startP, transform: `scale(${0.9 + 0.1 * startP})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 30px", borderRadius: 999, background: C.gold }}>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 64, lineHeight: 1, color: C.black }}>1.000 €</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, lineHeight: 1.1, color: C.black, textAlign: "left" }}>
            INVESTITI
            <br />
            NEL 1965
          </div>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {[3, 4, 5, 6, 7, 8].map((k) => (
          <g key={k}>
            <line x1={cx} x2={cx + cw} y1={Y(Math.pow(10, k))} y2={Y(Math.pow(10, k))} stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
            <text x={cx - 14} y={Y(Math.pow(10, k)) + 7} fill={k === 3 ? C.gold : C.grey} fontFamily={SANS} fontWeight={k === 3 ? 800 : 600} fontSize={20} textAnchor="end">
              {eurAxis(k)}
            </text>
          </g>
        ))}
        <path d={s.d} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <path d={b.d} fill="none" stroke={C.gold} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 0 10px rgba(227,194,129,0.6))" }} />
        {/* start point */}
        <circle cx={X(0)} cy={Y(CAPITAL)} r={14 * startP} fill={C.gold} stroke={C.black} strokeWidth={3} />
        {pb > 0 ? <circle cx={b.x} cy={b.y} r={12} fill={C.gold} /> : null}
        {ps > 0 ? <circle cx={s.x} cy={s.y} r={10} fill={C.white} /> : null}
        <text x={cx} y={cy + ch + 34} fill={C.grey} fontFamily={SANS} fontWeight={700} fontSize={22}>1965</text>
        <text x={cx + cw} y={cy + ch + 34} fill={C.grey} fontFamily={SANS} fontWeight={700} fontSize={22} textAnchor="end">2024</text>
      </svg>
      {/* final values: large, in boxes */}
      <div style={{ position: "absolute", top: 762, left: 60, right: 60, display: "flex", gap: 22 }}>
        {result("BERKSHIRE", pct(brkPct), b.v, C.gold, prog(t, brkDraw[0], brkDraw[0] + 0.4), prog(t, brkDraw[1] - 0.2, brkDraw[1] + 0.3), "rgba(227,194,129,0.12)")}
        {result("S&P 500", pct(spxPct), ps > 0 ? s.v : CAPITAL, C.white, prog(t, spxDraw[0] - 0.2, spxDraw[0] + 0.2), prog(t, spxDraw[1] - 0.2, spxDraw[1] + 0.3), "rgba(255,255,255,0.06)")}
      </div>
      <div style={{ position: "absolute", top: 1085, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, color: C.white, opacity: big, transform: `scale(${0.85 + 0.15 * big})` }}>RENDIMENTO QUASI DOPPIO.</div>
        <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 40, color: C.gold, opacity: sixty, transform: `translateY(${(1 - sixty) * 20}px)` }}>Per sessant'anni.</div>
      </div>
      <div style={{ position: "absolute", top: 1200, left: 90, right: 90, fontFamily: SANS, fontWeight: 500, fontSize: 15, lineHeight: 1.3, color: "rgba(255,255,255,0.5)", textAlign: "center" }}>
        Simulazione ai rendimenti medi annui composti 1965-2024 (scala logaritmica), senza cambio, tasse e costi; non è l'andamento anno per anno.
        Fonte: Berkshire Hathaway, lettera agli azionisti 2024 (S&P 500 con dividendi).
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ LESSON HEADER (compact, torso band) */
export const LessonHeader: React.FC<{ n: string; title: string[]; start: number; end: number; titleAt?: number; withScrim?: boolean }> = ({ n, title, start, end, titleAt, withScrim = false }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, 0.15, 0.3);
  const num = prog(t, start, start + 0.45);
  const ta = titleAt ?? start + 0.2;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", top: BAND.top, left: 70, right: 60, display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ textAlign: "center", opacity: num, transform: `scale(${1.2 - 0.2 * num})`, background: "rgba(11,11,12,0.55)", borderRadius: 18, padding: "10px 16px 4px" }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, letterSpacing: "0.4em", color: C.white, textShadow: TS }}>LEZIONE</div>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 118, lineHeight: 1, color: C.gold, textShadow: TS }}>{n}</div>
        </div>
        <div style={{ width: 3, alignSelf: "stretch", background: C.gold, opacity: num, margin: "10px 0" }} />
        <div>
          {title.map((line, i) => {
            const p = prog(t, ta + i * 0.12, ta + 0.5 + i * 0.12);
            return (
              <div key={i} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 46, lineHeight: 1.1, color: C.white, opacity: p, transform: `translateX(${(1 - p) * 30}px)`, textShadow: TS }}>
                {line}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ VERSUS (lessons 1 & 2), lower part of the band */
type Side = { title: string; sub: string; icon: React.ReactNode; at: number; dimAt?: number; glowAt?: number; glowColor?: string };
export const Versus: React.FC<{ start: number; end: number; left: Side; right: Side; top?: number; symbol?: string }> = ({ start, end, left, right, top = BAND.top + 150, symbol = "≠" }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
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
          height: 200,
          borderRadius: 22,
          background: "rgba(16,16,18,0.9)",
          border: `2px solid ${glow > 0 ? gc : "rgba(227,194,129,0.5)"}`,
          boxShadow: glow > 0 ? `0 0 ${40 * glow}px ${gc}` : "0 20px 60px rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "0 22px",
          opacity: p * (1 - 0.6 * dim),
          transform: `translateX(${(1 - p) * 70 * dir}px) scale(${1 + 0.05 * glow - 0.04 * dim})`,
          position: "relative",
        }}
      >
        <div style={{ flexShrink: 0 }}>{s.icon}</div>
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: glow > 0.5 ? gc : C.white }}>{s.title}</div>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 22, color: C.grey }}>{s.sub}</div>
        </div>
        {dim > 0 ? <div style={{ position: "absolute", left: 30, top: "50%", height: 5, width: 340 * dim, background: C.red, borderRadius: 3, transform: "rotate(-6deg)" }} /> : null}
      </div>
    );
  };
  const mid = prog(t, Math.max(left.at, right.at), Math.max(left.at, right.at) + 0.4);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 36 }}>
        {card(left, -1)}
        {card(right, 1)}
      </div>
      <div style={{ position: "absolute", top: top + 52, width: "100%", textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 72, color: C.gold, opacity: mid, textShadow: "0 0 20px rgba(0,0,0,0.9)" }}>
        {symbol}
      </div>
    </AbsoluteFill>
  );
};

export const IconTag: React.FC = () => (
  <svg width="76" height="76" viewBox="0 0 64 64" fill="none" stroke={C.gold} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M34 6H56V28L30 54L10 34Z" />
    <circle cx="45" cy="17" r="4" />
    <text x="24" y="40" fill={C.gold} stroke="none" fontFamily={SANS} fontWeight="800" fontSize="16">€</text>
  </svg>
);
export const IconBuilding: React.FC = () => (
  <svg width="76" height="76" viewBox="0 0 64 64" fill="none" stroke={C.gold} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M6 58H58" />
    <path d="M10 58V26L32 12L54 26V58" />
    <path d="M20 58V34M32 58V34M44 58V34" />
  </svg>
);
export const IconBook: React.FC = () => (
  <svg width="76" height="76" viewBox="0 0 64 64" fill="none" stroke={C.gold} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M32 14C24 8 14 8 6 10V52C14 50 24 50 32 56C40 50 50 50 58 52V10C50 8 40 8 32 14Z" />
    <path d="M32 14V56" />
  </svg>
);
export const IconDice: React.FC = () => (
  <svg width="76" height="76" viewBox="0 0 64 64" fill="none" stroke={C.red} strokeWidth="3.5" strokeLinejoin="round">
    <rect x="10" y="10" width="44" height="44" rx="9" />
    <circle cx="22" cy="22" r="3.5" fill={C.red} />
    <circle cx="32" cy="32" r="3.5" fill={C.red} />
    <circle cx="42" cy="42" r="3.5" fill={C.red} />
  </svg>
);

/* ------------------------------------------------------------------ MARKET CURVE (lesson 3, illustrative) */
export const MarketCurve: React.FC<{ start: number; end: number; fearAt: number; oppAt: number } & Fades> = ({ start, end, fearAt, oppAt, fadeIn = 0.25, fadeOut = 0.25 }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, fadeIn, fadeOut);
  const pts: [number, number][] = [
    [0, 0.45], [0.06, 0.5], [0.12, 0.47], [0.18, 0.58], [0.24, 0.62], [0.3, 0.7], [0.34, 0.66], [0.38, 0.74],
    [0.42, 0.55], [0.46, 0.42], [0.5, 0.3], [0.53, 0.2], [0.56, 0.14], [0.59, 0.18], [0.63, 0.27], [0.68, 0.36],
    [0.74, 0.47], [0.8, 0.58], [0.86, 0.7], [0.92, 0.8], [1, 0.92],
  ];
  const cx = 90, cw = 900, cy = 470, ch = 640;
  const P = ([x, y]: [number, number]) => [cx + x * cw, cy + ch - y * ch] as const;
  const draw = prog(t, start + 0.2, end - 0.25, (x) => x);
  const total = pts.length - 1;
  const upto = draw * total;
  let d = "";
  let tip: readonly [number, number] = P(pts[0]);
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
      <Kicker text="QUANDO TUTTI SCAPPANO" o={1} top={270} />
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={d} fill="none" stroke={lineColor} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={tip[0]} cy={tip[1]} r={12} fill={lineColor} />
        {upto > 7.2 ? (
          <text x={peak[0]} y={peak[1] - 34} fill={C.white} fontFamily={SANS} fontWeight={800} fontSize={34} textAnchor="middle" opacity={prog(t, start + 1.0, start + 1.3)}>
            AVIDITÀ
          </text>
        ) : null}
        {fear > 0 ? (
          <text x={trough[0] - 20} y={trough[1] + 76} fill={C.red} fontFamily={SANS} fontWeight={900} fontSize={52} textAnchor="middle" opacity={fear}>
            PAURA
          </text>
        ) : null}
        {opp > 0 ? (
          <>
            <circle cx={trough[0]} cy={trough[1]} r={18 + 26 * opp} fill="none" stroke={C.gold} strokeWidth={4} opacity={opp} />
            <text x={trough[0] + 40} y={trough[1] - 60} fill={C.gold} fontFamily={SANS} fontWeight={900} fontSize={52} textAnchor="start" opacity={opp}>
              OPPORTUNITÀ
            </text>
          </>
        ) : null}
      </svg>
      <div style={{ position: "absolute", top: cy + ch + 40, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 18, color: "rgba(255,255,255,0.5)" }}>
        Grafico illustrativo, non riferito a dati di mercato reali
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ LESSON 4: money flows from the impatient to the patient */
const IconStopwatch: React.FC<{ color: string }> = ({ color }) => (
  <svg width="70" height="70" viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth="3.5" strokeLinecap="round">
    <circle cx="32" cy="36" r="22" />
    <path d="M32 36L42 26M26 6H38M32 6V14" />
  </svg>
);
const IconHourglass: React.FC<{ color: string }> = ({ color }) => (
  <svg width="70" height="70" viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth="3.5" strokeLinejoin="round">
    <path d="M16 6H48M16 58H48M20 6C20 22 44 26 44 32C44 38 20 42 20 58M44 6C44 22 20 26 20 32C20 38 44 42 44 58" />
  </svg>
);

export const PatienceScene: React.FC<{ start: number; end: number; flowA: number; flowB: number; impAt: number; patAt: number } & Fades> = ({ start, end, flowA, flowB, impAt, patAt, fadeIn = 0.3, fadeOut = 0.3 }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, fadeIn, fadeOut);
  const flow = prog(t, flowA, flowB, (x) => x);
  const imp = prog(t, impAt - 0.1, impAt + 0.4);
  const pat = prog(t, patAt - 0.1, patAt + 0.5);
  const L = { x: 250, y: 830 };
  const R = { x: 830, y: 830 };
  const levelL = 1 - 0.75 * flow;
  const levelR = 0.25 + 0.75 * flow;
  const coins = Array.from({ length: 12 });
  // jittery line (impatient: buy/sell) vs calm rising line (patient)
  const jag = Array.from({ length: 16 }, (_, i) => `${i === 0 ? "M" : "L"}${-120 + i * 16},${Math.sin(i * 2.3) * 26 + (i % 2 ? 14 : -14)}`).join(" ");
  const calm = Array.from({ length: 16 }, (_, i) => `${i === 0 ? "M" : "L"}${-120 + i * 16},${30 - i * 4 + Math.sin(i * 0.9) * 4}`).join(" ");
  const col = (x: number, label: string, sub: string, level: number, color: string, hl: number, icon: React.ReactNode, line: string) => (
    <div style={{ position: "absolute", left: x - 210, top: 540, width: 420, textAlign: "center" }}>
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>{icon}</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 44, color, transform: `scale(${1 + 0.12 * hl})`, textShadow: hl > 0 ? `0 0 ${30 * hl}px ${color}` : "none" }}>{label}</div>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 22, color: C.grey, marginTop: 2 }}>{sub}</div>
      <svg width="260" height="90" viewBox="-130 -45 260 90" style={{ marginTop: 10 }}>
        <path d={line} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      {/* wallet level */}
      <div style={{ margin: "16px auto 0", width: 150, height: 300, borderRadius: 20, border: `2px solid ${color}`, position: "relative", overflow: "hidden", background: "rgba(255,255,255,0.03)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${level * 100}%`, background: `linear-gradient(180deg, ${color} 0%, ${color}88 100%)`, opacity: 0.85 }} />
        <div style={{ position: "absolute", width: "100%", top: 12, fontFamily: SERIF, fontWeight: 700, fontSize: 42, color: C.white, textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}>€</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <DarkBg />
      <div style={{ position: "absolute", top: 240, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.45em", color: C.white, opacity: prog(t, start, start + 0.4) }}>LEZIONE 04</div>
        <NameReveal text="La pazienza" at={start + 0.1} size={96} />
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.85)", marginTop: 6, opacity: prog(t, flowA - 0.3, flowA + 0.2) }}>
          il mercato trasferisce denaro
        </div>
      </div>
      {col(L.x, "IMPAZIENTI", "comprano e vendono di continuo", levelL, C.red, imp, <IconStopwatch color={C.red} />, jag)}
      {col(R.x, "PAZIENTI", "restano investiti nel tempo", levelR, C.gold, pat, <IconHourglass color={C.gold} />, calm)}
      {/* coins flying left -> right along an arc */}
      {coins.map((_, i) => {
        const a = flowA + (i / coins.length) * (flowB - flowA - 0.6);
        const p = prog(t, a, a + 0.75, easeInOut);
        if (p <= 0 || p >= 1) return null;
        const x = L.x + (R.x - L.x) * p;
        const y = 900 - Math.sin(Math.PI * p) * 230;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 26,
              top: y - 26,
              width: 52,
              height: 52,
              borderRadius: "50%",
              background: `radial-gradient(circle at 35% 30%, #fff3d0 0%, ${C.gold} 45%, ${C.goldDeep} 100%)`,
              boxShadow: "0 6px 18px rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SERIF,
              fontWeight: 700,
              fontSize: 30,
              color: "#5a4313",
            }}
          >
            €
          </div>
        );
      })}
      <div style={{ position: "absolute", top: 1235, width: "100%", textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 17, color: "rgba(255,255,255,0.45)" }}>
        Rappresentazione illustrativa
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ THE OFFICE PAINTING (framed, smaller, captions stay visible) */
export const PaintingScene: React.FC<{ start: number; end: number } & Fades> = ({ start, end, fadeIn = 0.45, fadeOut = 0.4 }) => {
  const t = useOrigT();
  const wide = useWide();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, fadeIn, fadeOut);
  const p = interpolate(t, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut });
  const pw = 620;
  const ph = pw * (1600 / 1105);
  const frame = 30;
  const top = 250;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {/* warm, softly lit wall */}
      <AbsoluteFill style={{ backgroundColor: "#0d0c0b", ...bleed(wide) }} />
      <AbsoluteFill style={{ background: "radial-gradient(70% 55% at 50% 38%, #3a3631 0%, #1c1a18 55%, #0d0c0b 100%)" }} />
      <div
        style={{
          position: "absolute",
          left: (1080 - pw) / 2 - frame,
          top: top - frame,
          width: pw + frame * 2,
          height: ph + frame * 2,
          transform: `scale(${1 + 0.035 * p})`,
          transformOrigin: "50% 45%",
          background: "linear-gradient(145deg, #2a2a2a 0%, #0a0a0a 40%, #000 60%, #1d1d1d 100%)",
          boxShadow: "0 50px 90px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.06) inset",
          padding: frame,
          boxSizing: "border-box",
        }}
      >
        <div style={{ width: "100%", height: "100%", boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.9), 0 0 0 2px #333", overflow: "hidden" }}>
          <Img src={staticFile("img/quadro_ufficio_hd.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: top + ph + frame + 26, width: "100%", textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 30, color: C.gold, opacity: prog(t, start + 0.6, start + 1.2) }}>
        Il quadro nel mio ufficio
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ END CARD */
export const EndCard: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const t = useOrigT();
  const wide = useWide();
  if (t < start) return null;
  const o = prog(t, start, start + 0.6, easeInOut);
  const out = 1 - prog(t, end - 0.9, end, easeInOut);
  const zoom = interpolate(t, [start, end], [1.04, 1.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (wide)
    return (
      <AbsoluteFill style={{ opacity: o, backgroundColor: C.black }}>
        <AbsoluteFill style={{ opacity: out }}>
          <div style={{ position: "absolute", left: 0, top: 0, width: WIDE.panelW + 120, height: WIDE.H, overflow: "hidden" }}>
            <Img
              src={staticFile("img/buffett_ku_2005.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%", transform: `scale(${zoom})`, filter: "grayscale(0.85) contrast(1.05) brightness(0.9)" }}
            />
            <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(11,11,12,0) 55%, rgba(11,11,12,0.7) 85%, #0B0B0C 100%)" }} />
          </div>
          <div style={{ position: "absolute", left: WIDE.panelW, right: 0, top: 330, textAlign: "center" }}>
            <NameReveal text="WARREN BUFFETT" at={start + 0.3} size={92} />
            <div style={{ margin: "18px auto 0", width: 320 * prog(t, start + 0.8, start + 1.4), height: 3, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)` }} />
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, letterSpacing: "0.3em", color: C.white, marginTop: 20, opacity: prog(t, start + 0.9, start + 1.4) }}>1930 – 2026</div>
            <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 50, color: C.gold, marginTop: 34, opacity: prog(t, start + 0.15, start + 0.7) }}>Grazie, Warren.</div>
          </div>
          <div style={{ position: "absolute", top: 24, right: 30, fontFamily: SANS, fontWeight: 500, fontSize: 17, color: "rgba(255,255,255,0.5)", opacity: prog(t, start + 1.0, start + 1.6) }}>
            Foto: Mark Hirschey, CC BY-SA 2.0 (Wikimedia Commons)
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{ opacity: o, backgroundColor: C.black }}>
      <AbsoluteFill style={{ opacity: out }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1150, overflow: "hidden" }}>
          <Img
            src={staticFile("img/buffett_ku_2005.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 20%", transform: `scale(${zoom})`, filter: "grayscale(0.85) contrast(1.05) brightness(0.9)" }}
          />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,12,0.25) 0%, rgba(11,11,12,0) 30%, rgba(11,11,12,0.6) 75%, #0B0B0C 100%)" }} />
        </div>
        <div style={{ position: "absolute", top: 1060, width: "100%", textAlign: "center" }}>
          <NameReveal text="WARREN BUFFETT" at={start + 0.3} size={104} />
          <div style={{ margin: "18px auto 0", width: 320 * prog(t, start + 0.8, start + 1.4), height: 3, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)` }} />
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, letterSpacing: "0.3em", color: C.white, marginTop: 20, opacity: prog(t, start + 0.9, start + 1.4) }}>1930 – 2026</div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 52, color: C.gold, marginTop: 34, opacity: prog(t, start + 0.15, start + 0.7) }}>Grazie, Warren.</div>
        </div>
        <div style={{ position: "absolute", top: 226, right: 40, fontFamily: SANS, fontWeight: 500, fontSize: 17, color: "rgba(255,255,255,0.5)", opacity: prog(t, start + 1.0, start + 1.6) }}>
          Foto: Mark Hirschey, CC BY-SA 2.0 (Wikimedia Commons)
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ CLOSING: the four rules recap (covers the last sentence) */
export const RulesRecap: React.FC<{ start: number; end: number; rulesAt: number; missionAt: number } & Fades> = ({ start, end, rulesAt, missionAt, fadeIn = 0.3, fadeOut = 0.3 }) => {
  const t = useOrigT();
  if (t < start || t >= end) return null;
  const o = env(t, start, end, fadeIn, fadeOut);
  const rules = ["Investi solo in ciò che capisci", "Il prezzo non è il valore", "Prudente quando gli altri sono avidi", "La pazienza viene premiata"];
  const m = prog(t, missionAt, missionAt + 0.5);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <DarkBg />
      <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.4em", color: C.white, opacity: prog(t, start, start + 0.4) }}>LE SUE REGOLE</div>
        <NameReveal text="restano." at={start + 0.1} size={96} />
      </div>
      <div style={{ position: "absolute", top: 470, left: 90, right: 90, display: "flex", flexDirection: "column", gap: 20 }}>
        {rules.map((r, i) => {
          const p = prog(t, rulesAt + i * 0.35, rulesAt + 0.45 + i * 0.35);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, opacity: p, transform: `translateX(${(1 - p) * 40}px)`, padding: "16px 22px", borderRadius: 18, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(227,194,129,0.35)" }}>
              <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 52, color: C.gold, width: 70 }}>{String(i + 1).padStart(2, "0")}</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: C.white, lineHeight: 1.15 }}>{r}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1050, left: 80, right: 80, textAlign: "center", opacity: m, transform: `translateY(${(1 - m) * 20}px)` }}>
        <div style={{ margin: "0 auto 22px", width: 260, height: 3, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)` }} />
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontWeight: 600, fontSize: 44, color: C.gold, lineHeight: 1.25 }}>nelle scelte di chi si affida a me</div>
      </div>
    </AbsoluteFill>
  );
};
