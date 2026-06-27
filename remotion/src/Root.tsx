import React from "react";
import { Composition } from "remotion";
import { DaleelVideo } from "./DaleelVideo";
import videos from "./videos.json";

const FPS = 30;
const WIDTH = 1080;
const HEIGHT = 1920;

/**
 * One composition per campaign video so they all appear in the Studio.
 * Real clip durations are injected at render time (render.mjs overrides
 * durationInFrames after probing the source files). The preview defaults
 * below are placeholders just so the Studio can scrub.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      {videos.map((v) => {
        const reactionFrames = 5 * FPS; // preview default
        const demoFrames = 40 * FPS; // preview default
        return (
          <Composition
            key={v.id}
            id={`Daleel-${v.id}`}
            component={DaleelVideo}
            durationInFrames={reactionFrames + demoFrames}
            fps={FPS}
            width={WIDTH}
            height={HEIGHT}
            defaultProps={{
              feature: v.feature as "chat" | "verify",
              hook: v.hook,
              reaction: v.reaction,
              demo: v.demo,
              nasheed: v.nasheed,
              reactionFrames,
              demoFrames,
              variant: (v.variant ?? "open") as "open" | "card",
            }}
          />
        );
      })}
    </>
  );
};
