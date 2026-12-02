import { loadFont } from "@remotion/fonts";
import { Easing, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import EDL from "./data/edl.json";

// ---------- Palette (nero/carbone, bianco, oro champagne, antracite)
export const C = {
  black: "#0B0B0C",
  charcoal: "#141416",
  anthracite: "#2A2B2E",
  grey: "#8C8E93",
  white: "#FFFFFF",
  gold: "#E3C281",
  goldDeep: "#C9A15A",
  goldSoft: "rgba(227,194,129,0.18)",
  red: "#D9695F",
};

export const SANS = "Montserrat";
export const SERIF = "Playfair Display";

const fonts: [string, string, string, string?][] = [
  [SANS, "montserrat-latin-500-normal.woff2", "500"],
  [SANS, "montserrat-latin-600-normal.woff2", "600"],
  [SANS, "montserrat-latin-700-normal.woff2", "700"],
  [SANS, "montserrat-latin-800-normal.woff2", "800"],
  [SANS, "montserrat-latin-900-normal.woff2", "900"],
  [SERIF, "playfair-display-latin-600-normal.woff2", "600"],
  [SERIF, "playfair-display-latin-700-normal.woff2", "700"],
  [SERIF, "playfair-display-latin-600-italic.woff2", "600", "italic"],
];
for (const [family, file, weight, style] of fonts) {
  loadFont({
    family,
    url: staticFile(`fonts/${file}`),
    weight,
    style: style ?? "normal",
  });
}

export const W = 1080;
export const H = 1920;
export const FPS = 30;
// ---------- Time map. All creative timings in this project are written in ORIGINAL-take seconds.
// The edit (dead air removed, slow phrases sped up) is described by data/edl.json.
type Seg = { o0: number; o1: number; n0: number; n1: number };
const SEGS = EDL as Seg[];
const LAST = SEGS[SEGS.length - 1];
/** edited (output) seconds -> original seconds */
export const outToOrig = (t: number) => {
  if (t >= LAST.n1) return LAST.o1 + (t - LAST.n1);
  const s = SEGS.find((x) => t < x.n1) ?? LAST;
  if (t <= s.n0) return s.o0;
  return s.o0 + ((t - s.n0) / (s.n1 - s.n0)) * (s.o1 - s.o0);
};
/** original seconds -> edited (output) seconds (times inside removed gaps snap to the next kept frame) */
export const origToOut = (o: number) => {
  if (o >= LAST.o1) return LAST.n1 + (o - LAST.o1);
  const s = SEGS.find((x) => o < x.o1) ?? LAST;
  if (o <= s.o0) return s.n0;
  return s.n0 + ((o - s.o0) / (s.o1 - s.o0)) * (s.n1 - s.n0);
};
export const TALK_END_S = LAST.n1;
export const DURATION_S = Math.ceil((origToOut(115.0)) * 30) / 30;

/** Current time expressed on the ORIGINAL take clock */
export const useOrigT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return outToOrig(frame / fps);
};

// ---------- Layout (Instagram 9:16): face in the top third, graphics on the torso band, captions above the UI
export const SAFE = { top: 220, bottom: 330, side: 80 };
export const FACE_Y = 600; // target centre of the face
export const BAND = { top: 905, bottom: 1265 }; // graphics area between chin and captions
export const CAPTION_BOTTOM = 470; // px from the bottom edge (clear of username / description)

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** 0→1 between a and b (clamped, eased) */
export const prog = (t: number, a: number, b: number, ease = easeOut) =>
  interpolate(t, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** Visibility envelope: fades in at start, out at end */
export const env = (t: number, start: number, end: number, fadeIn = 0.25, fadeOut = 0.25) =>
  Math.min(
    fadeIn > 0 ? prog(t, start, start + fadeIn) : t >= start ? 1 : 0,
    fadeOut > 0 ? 1 - prog(t, end - fadeOut, end, easeInOut) : t < end ? 1 : 0,
  );

export const between = (t: number, a: number, b: number) => t >= a && t < b;

// ---------- Layout variants: "v" = 9:16 reel (Instagram / LinkedIn crop), "h" = 16:9 (YouTube)
import { createContext, useContext } from "react";
export type LayoutMode = "v" | "h";
export const LayoutCtx = createContext<LayoutMode>("v");
export const useWide = () => useContext(LayoutCtx) === "h";
// 16:9 geometry: talking head in a left panel, titles + captions in the right panel
export const WIDE = { W: 1920, H: 1080, panelW: 960 };
