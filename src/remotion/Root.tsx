import React from "react";
import { Composition } from "remotion";
import { MainStory, TOTAL_FRAMES } from "./MainStory";
import { TL } from "./perf";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="MainStory"
    component={MainStory}
    durationInFrames={TOTAL_FRAMES}
    fps={TL.fps}
    width={1920}
    height={1080}
    defaultProps={{ withAudio: true, subtitles: true }}
  />
);
