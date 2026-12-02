import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import EDL from "../data/edl.json";
import { FACE } from "../data/face";
import { FACE_Y, easeInOut, outToOrig } from "../theme";

/**
 * Re-framing of the edited take (public/media/talk_edit.mp4, already cut + tone-mapped).
 * - The face is kept in the top third (FACE_Y) using smoothed face tracking.
 * - Scale alternates very slightly (1.27 / 1.30) at each jump cut to hide the cut, with a slow 1.5% drift.
 * - Only one deliberate zoom: the book cover when it is shown to camera.
 */
const segs = EDL as { o0: number; o1: number; n0: number; n1: number }[];

const faceAt = (o: number) => {
  const i = Math.min(FACE.length - 2, Math.max(0, Math.floor(o / 0.5)));
  const [t0, x0, y0] = FACE[i];
  const [t1, x1, y1] = FACE[i + 1];
  const k = Math.min(1, Math.max(0, (o - t0) / (t1 - t0)));
  return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k };
};

// book cover shown to camera (original seconds)
const COVER = { a: 4.2, b: 5.45, x: 600, y: 1190, s: 1.55 };

export const Talk: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const o = outToOrig(t);
  const segIdx = Math.max(0, segs.findIndex((s) => t < s.n1));
  const seg = segs[segIdx] ?? segs[segs.length - 1];
  const drift = interpolate(t, [seg.n0, seg.n1], [0, 0.015], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  let S = (segIdx % 2 === 0 ? 1.27 : 1.3) + drift;
  const f = faceAt(o);
  let fx = f.x;
  let fy = f.y;
  let tx = 540;
  let ty = FACE_Y;
  // cover zoom: blend from face framing to a centred view of the book, then back
  const w = Math.min(
    interpolate(o, [COVER.a, COVER.a + 0.45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut }),
    interpolate(o, [COVER.b - 0.35, COVER.b], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeInOut }),
  );
  if (w > 0) {
    S = S + (COVER.s - S) * w;
    fx = fx + (COVER.x - fx) * w;
    fy = fy + (COVER.y - fy) * w;
    ty = ty + (800 - ty) * w;
  }
  // translate so that (fx, fy) lands on (tx, ty); clamp so the frame is always fully covered
  let X = tx - fx * S;
  let Y = ty - fy * S;
  X = Math.min(0, Math.max(1080 - 1080 * S, X));
  Y = Math.min(0, Math.max(1920 - 1920 * S, Y));
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "black" }}>
      <OffthreadVideo
        src={staticFile("media/talk_edit.mp4")}
        muted
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 1080,
          height: 1920,
          transformOrigin: "0 0",
          transform: `translate(${X}px, ${Y}px) scale(${S})`,
        }}
      />
    </AbsoluteFill>
  );
};
