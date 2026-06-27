import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Series,
  staticFile,
} from "remotion";
import { HookOverlay, HookVariant } from "./HookOverlay";
import { NasheedAudio } from "./NasheedAudio";

export type DaleelVideoProps = {
  feature: "chat" | "verify";
  hook: string;
  reaction: string;
  demo: string;
  nasheed: string;
  reactionFrames: number;
  demoFrames: number;
  variant?: HookVariant;
};

/** Subtle dark vignette so the bright caption always reads on busy footage. */
const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(120% 75% at 50% 30%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)",
      pointerEvents: "none",
    }}
  />
);

/** Reaction clip: vertical, scaled to cover the full frame. Original audio muted. */
const ReactionSegment: React.FC<{
  src: string;
  hook: string;
  variant?: HookVariant;
}> = ({ src, hook, variant }) => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <OffthreadVideo
      src={staticFile(src)}
      muted
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    />
    {/* darken top third behind the caption for guaranteed legibility */}
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 38%)",
        pointerEvents: "none",
      }}
    />
    <HookOverlay hook={hook} variant={variant} />
  </AbsoluteFill>
);

/**
 * App demo: landscape footage placed in a vertical frame with a premium
 * blurred-fill background (zoomed/blurred copy behind a crisp contained copy)
 * instead of black bars. Original audio muted.
 */
const DemoSegment: React.FC<{ src: string }> = ({ src }) => {
  const file = staticFile(src);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {/* blurred fill background */}
      <OffthreadVideo
        src={file}
        muted
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scale(1.15)",
          filter: "blur(38px) brightness(0.7)",
        }}
      />
      {/* crisp contained foreground */}
      <AbsoluteFill
        style={{ alignItems: "center", justifyContent: "center" }}
      >
        <OffthreadVideo
          src={file}
          muted
          style={{
            width: "100%",
            height: "auto",
            maxHeight: "100%",
            objectFit: "contain",
            transform: "scale(1.28)",
            filter: "brightness(1.08) contrast(1.03)",
            boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
          }}
        />
      </AbsoluteFill>
      <Vignette />
    </AbsoluteFill>
  );
};

export const DaleelVideo: React.FC<DaleelVideoProps> = ({
  hook,
  reaction,
  demo,
  nasheed,
  reactionFrames,
  demoFrames,
  variant,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Series>
        <Series.Sequence durationInFrames={reactionFrames}>
          <ReactionSegment src={reaction} hook={hook} variant={variant} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={demoFrames}>
          <DemoSegment src={demo} />
        </Series.Sequence>
      </Series>
      <NasheedAudio src={nasheed} />
    </AbsoluteFill>
  );
};
