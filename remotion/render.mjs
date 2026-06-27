// Daleel AI — render all campaign videos with Remotion.
// Bundles once, probes each clip's real duration with ffprobe, then renders
// each video at its true length into ../videos/.
import { bundle } from "@remotion/bundler";
import { selectComposition, renderMedia } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const videos = require("./src/videos.json");

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const OUT_DIR = path.resolve(HERE, "../videos");
const ASSET_DIR = path.resolve(HERE, "../assets");

function probeSeconds(relFromPublicAssets) {
  // rel looks like "assets/reactions/A 1.MP4" -> file under ../assets/...
  const file = path.join(ASSET_DIR, relFromPublicAssets.replace(/^assets\//, ""));
  if (!fs.existsSync(file)) throw new Error(`Missing asset: ${file}`);
  const out = execFileSync(
    "ffprobe",
    [
      "-v", "error",
      "-select_streams", "v:0",
      "-show_entries", "format=duration",
      "-of", "default=noprint_wrappers=1:nokey=1",
      file,
    ],
    { encoding: "utf8" }
  );
  const secs = parseFloat(out.trim());
  if (!isFinite(secs) || secs <= 0) throw new Error(`Bad duration for ${file}`);
  return secs;
}

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  console.log("== Bundling Remotion project ==");
  const serveUrl = await bundle({
    entryPoint: path.resolve(HERE, "src/index.ts"),
    onProgress: (p) => process.stdout.write(`\r   bundling ${p}%   `),
  });
  console.log("\n   bundle ready");

  for (const v of videos) {
    const reactionFrames = Math.floor(probeSeconds(v.reaction) * FPS);
    const demoFrames = Math.floor(probeSeconds(v.demo) * FPS);
    const durationInFrames = reactionFrames + demoFrames;

    const inputProps = {
      feature: v.feature,
      hook: v.hook,
      reaction: v.reaction,
      demo: v.demo,
      nasheed: v.nasheed,
      reactionFrames,
      demoFrames,
      variant: v.variant ?? "open",
    };

    console.log(
      `\n== Video ${v.id} [${v.feature}] "${v.hook}"\n   reaction ${reactionFrames}f + demo ${demoFrames}f = ${durationInFrames}f (${(durationInFrames / FPS).toFixed(1)}s)`
    );

    const composition = await selectComposition({
      serveUrl,
      id: `Daleel-${v.id}`,
      inputProps,
    });

    const outName = `video_${v.id}_${v.feature}_${slug(v.hook)}.mp4`;
    const outputLocation = path.join(OUT_DIR, outName);
    if (fs.existsSync(outputLocation)) {
      console.log(`   already rendered, skipping -> videos/${outName}`);
      continue;
    }

    // render to a temp file first, then atomically rename so an interrupted
    // run never leaves a corrupt mp4 that a resume would mistake for finished.
    const tmpLocation = `${outputLocation}.tmp.mp4`;
    await renderMedia({
      composition: { ...composition, durationInFrames },
      serveUrl,
      codec: "h264",
      crf: 18,
      audioCodec: "aac",
      audioBitrate: "192k",
      pixelFormat: "yuv420p",
      inputProps,
      outputLocation: tmpLocation,
      onProgress: ({ progress }) =>
        process.stdout.write(`\r   rendering ${(progress * 100).toFixed(0)}%   `),
    });
    fs.renameSync(tmpLocation, outputLocation);
    console.log(`\n   -> videos/${outName}`);
  }

  console.log("\n== done. outputs in videos/ ==");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
