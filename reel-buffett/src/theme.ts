import { loadFont } from "@remotion/fonts";
import { Easing, interpolate, staticFile } from "remotion";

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
export const DURATION_S = 115.5;

// Instagram safe zones (approx.): top UI ~210px, bottom UI ~330px, right action rail ~130px
export const SAFE = { top: 220, bottom: 330, side: 80 };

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
  Math.min(prog(t, start, start + fadeIn), 1 - prog(t, end - fadeOut, end, easeInOut));

export const between = (t: number, a: number, b: number) => t >= a && t < b;
