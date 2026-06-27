import React from "react";
import { useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";

/**
 * Animated hook caption. Words spring in one-by-one in the upper third.
 * Bold white TikTok-readable text with a soft shadow + stroke, framed by a
 * warm gold rule for a reverent, premium Islamic tone.
 */
export type HookVariant = "open" | "card";

export const HookOverlay: React.FC<{ hook: string; variant?: HookVariant }> = ({
  hook,
  variant = "open",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = hook.split(" ");

  const gold = "#E8C46B";
  const isCard = variant === "card";

  // gentle fade for the gold rules / frame
  const frameIn = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: "13%",
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "0 70px",
      }}
    >
      {/* top gold ornament rule (open style only) */}
      {!isCard && (
        <div
          style={{
            width: 120,
            height: 4,
            background: gold,
            borderRadius: 4,
            marginBottom: 26,
            opacity: frameIn,
            boxShadow: `0 0 16px ${gold}AA`,
          }}
        />
      )}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "0 18px",
          ...(isCard
            ? {
                padding: "26px 34px",
                borderRadius: 28,
                background: "rgba(10,16,20,0.5)",
                border: `1.5px solid ${gold}66`,
                boxShadow: "0 12px 40px rgba(0,0,0,0.45)",
                backdropFilter: "blur(6px)",
                opacity: frameIn,
              }
            : {}),
        }}
      >
        {words.map((word, i) => {
          const delay = i * 2.5;
          const enter = spring({
            frame: frame - delay,
            fps,
            config: { damping: 16, stiffness: 120, mass: 0.6 },
          });
          const opacity = interpolate(enter, [0, 1], [0, 1]);
          const translateY = interpolate(enter, [0, 1], [34, 0]);
          const scale = interpolate(enter, [0, 1], [0.85, 1]);
          // gentle gold emphasis on the verb of devotion (kiss / hug)
          const emphasized = /^(kiss|hug)$/i.test(word);
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                opacity,
                transform: `translateY(${translateY}px) scale(${scale})`,
                fontFamily: 'Montserrat, "Arial Black", Arial, sans-serif',
                fontWeight: 800,
                fontSize: 66,
                lineHeight: 1.18,
                color: emphasized ? gold : "white",
                textShadow:
                  "0 4px 18px rgba(0,0,0,0.85), 0 1px 2px rgba(0,0,0,0.9)",
                WebkitTextStroke: "1.5px rgba(0,0,0,0.55)",
                letterSpacing: "-0.5px",
              }}
            >
              {word}
            </span>
          );
        })}
      </div>

      {/* bottom gold ornament rule (open style only) */}
      {!isCard && (
        <div
          style={{
            width: 120,
            height: 4,
            background: gold,
            borderRadius: 4,
            marginTop: 26,
            opacity: frameIn,
            boxShadow: `0 0 16px ${gold}AA`,
          }}
        />
      )}
    </div>
  );
};
