import React from "react";
import { Audio, staticFile, useVideoConfig, interpolate } from "remotion";

/**
 * Nasheed-only background audio (no music/instruments per campaign rules).
 * Starts from the clean vocal opening, loops to cover the full video, and
 * fades in at the start / out at the end so it never cuts mid-word.
 */
export const NasheedAudio: React.FC<{ src: string }> = ({ src }) => {
  const { durationInFrames, fps } = useVideoConfig();
  const fadeIn = Math.round(0.8 * fps);
  const fadeOut = Math.round(1.4 * fps);

  return (
    <Audio
      src={staticFile(src)}
      loop
      volume={(f) =>
        interpolate(
          f,
          [0, fadeIn, durationInFrames - fadeOut, durationInFrames],
          [0, 1, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      }
    />
  );
};
