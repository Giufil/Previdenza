import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { easeInOut } from "../theme";

/**
 * Digital camera moves on the original take.
 * Each shot: [start, end, scaleFrom, scaleTo, originX, originY, easeSeconds?]
 * A change of scale between consecutive shots reads as a "punch-in" cut;
 * inside a shot the scale glides slowly (natural push-in).
 * Face is around (530, 760) in the 1080x1920 source.
 */
type Shot = [number, number, number, number, number, number, number?];
export const SHOTS: Shot[] = [
  [0, 2.3, 1.2, 1.26, 540, 760], // HOOK tight
  [2.3, 4.25, 1.0, 1.04, 540, 960], // wide: picks up the book
  [4.25, 5.45, 1.08, 1.75, 600, 1190, 0.55], // smooth zoom onto the cover
  [5.45, 6.0, 1.08, 1.1, 540, 900],
  [6.0, 7.3, 1.45, 1.5, 560, 1290], // pages being flipped
  [7.3, 9.5, 1.0, 1.04, 540, 960],
  [9.5, 13.4, 1.14, 1.22, 540, 780],
  [13.4, 23.6, 1.0, 1.05, 540, 900],
  [23.6, 25.8, 1.18, 1.24, 540, 760], // 1965
  [25.8, 31.0, 1.0, 1.04, 540, 900],
  [31.0, 39.3, 1.06, 1.12, 540, 820],
  [39.3, 41.6, 1.22, 1.28, 540, 760],
  [41.6, 48.6, 1.0, 1.05, 540, 900],
  [48.6, 61.3, 1.08, 1.1, 540, 820],
  [61.3, 65.15, 1.2, 1.27, 540, 760], // mille miliardi
  [65.15, 68.6, 1.0, 1.04, 540, 900],
  [68.6, 71.6, 1.12, 1.16, 540, 800], // L1
  [71.6, 76.4, 1.22, 1.27, 540, 760],
  [76.4, 79.7, 1.06, 1.1, 540, 860], // L2
  [79.7, 81.6, 1.24, 1.28, 540, 760],
  [81.6, 86.5, 1.1, 1.14, 540, 820], // L3
  [86.5, 90.4, 1.0, 1.04, 540, 900],
  [90.4, 96.05, 1.05, 1.24, 540, 760], // L4 slow emotional push-in
  [96.05, 103.45, 1.0, 1.06, 540, 880],
  [103.45, 107.0, 1.12, 1.18, 540, 780], // finale
  [107.0, 116, 1.0, 1.12, 540, 760],
];

export const Talk: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const shot = SHOTS.find(([a, b]) => t >= a && t < b) ?? SHOTS[SHOTS.length - 1];
  const [a, b, s0, s1, ox, oy, easeS] = shot;
  const scale = easeS
    ? interpolate(t, [a, a + easeS], [s0, s1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut })
    : interpolate(t, [a, b], [s0, s1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <OffthreadVideo
        src={staticFile("media/talk.mp4")}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale})`,
          transformOrigin: `${ox}px ${oy}px`,
        }}
      />
    </AbsoluteFill>
  );
};
