import { Composition, Sequence } from "remotion";
import { COVER_S, Cover } from "./components/Cover";
import { Reel } from "./Reel";
import { DURATION_S, FPS, H, LayoutCtx, W, WIDE } from "./theme";

const ReelWide: React.FC = () => (
  <LayoutCtx.Provider value="h">
    <Reel />
  </LayoutCtx.Provider>
);

// LinkedIn: cover (still + title) before the edit; cropped to 4:5 after rendering
const ReelLinkedIn: React.FC = () => (
  <>
    <Sequence durationInFrames={Math.round(COVER_S * FPS)}>
      <Cover />
    </Sequence>
    <Sequence from={Math.round(COVER_S * FPS)}>
      <Reel />
    </Sequence>
  </>
);

export const MyComposition = () => {
  return (
    <>
      {/* 9:16 master (Instagram Reels; the LinkedIn 4:5 version is a crop of this render) */}
      <Composition id="ReelBuffett" component={Reel} durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={W} height={H} />
      {/* 16:9 YouTube version */}
      <Composition id="ReelBuffettWide" component={ReelWide} durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={WIDE.W} height={WIDE.H} />
      {/* LinkedIn version (render at 9:16, then crop 1080x1350 at y=190) */}
      <Composition id="ReelBuffettLinkedIn" component={ReelLinkedIn} durationInFrames={Math.round((DURATION_S + COVER_S) * FPS)} fps={FPS} width={W} height={H} />
    </>
  );
};
