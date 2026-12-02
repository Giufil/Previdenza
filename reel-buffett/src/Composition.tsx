import { Composition } from "remotion";
import { Reel } from "./Reel";
import { DURATION_S, FPS, H, LayoutCtx, W, WIDE } from "./theme";

const ReelWide: React.FC = () => (
  <LayoutCtx.Provider value="h">
    <Reel />
  </LayoutCtx.Provider>
);

export const MyComposition = () => {
  return (
    <>
      {/* 9:16 master (Instagram Reels; the LinkedIn 4:5 version is a crop of this render) */}
      <Composition id="ReelBuffett" component={Reel} durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={W} height={H} />
      {/* 16:9 YouTube version */}
      <Composition id="ReelBuffettWide" component={ReelWide} durationInFrames={Math.round(DURATION_S * FPS)} fps={FPS} width={WIDE.W} height={WIDE.H} />
    </>
  );
};
