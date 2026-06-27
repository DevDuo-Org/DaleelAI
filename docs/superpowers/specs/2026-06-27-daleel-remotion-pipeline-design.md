# Daleel AI — Remotion Video Pipeline (Design)

Date: 2026-06-27

## Goal
Replace the flat ffmpeg-rendered campaign videos with higher-quality, more
creative Remotion-rendered videos that follow the Daleel AI Campaign Guidelines
(UGC reaction stitch + hook overlay + app demo, nasheed-only audio).

## Key problems with the old pipeline (`build/build.sh`)
1. App demos are **landscape 1920x1080**; output is vertical 1080x1920. The old
   pipeline letterboxed them into a thin centered strip with thick black bars —
   the main reason quality looked cheap.
2. `drawtext` overlay is a flat black box + white text. No animation, no polish.
3. `libopenh264` re-encode = lower quality than achievable.

## Creative direction
- **Overlay:** bold, highly-readable TikTok caption (heavy white, soft shadow +
  stroke) with a **warm gold accent** and a subtle Islamic corner ornament /
  vignette for a reverent tone. Hook animates **word-by-word with a gentle
  spring**, positioned in the upper third.
- **Blurred-fill background** for landscape app demos: a zoomed/blurred copy of
  the demo fills the full vertical frame behind a crisp contained copy. Premium
  TikTok look instead of black bars. Vertical reaction clips use object-fit cover.

## Structure (per video)
`[reaction clip + hook overlay]` → **immediate hard cut (no padding)** →
`[app demo with blurred fill]`. Output 1080x1920, 30fps, high-bitrate H.264.

## Audio (nasheed only)
- Original audio of reaction and demo clips is **muted** (any non-nasheed audio
  = auto-reject).
- Nasheed starts from its clean vocal opening, **fades in** at start and **fades
  out** at end, and is looped/trimmed to exactly match each video's duration so
  it never cuts mid-word.

## Config-driven
`src/videos.json` drives everything: **13 videos** covering every approved hook
category (sheikh, imam, ustadh, mufti, qari, hafiz, kiss-hand-of-sheikh; brother,
mother, father, dad, grandfather, grandmother) across both features, with varied
reactions, demos, and nasheeds. Fields: id, feature, hook, reaction, demo,
nasheed, variant.

## Overlay variants (visual variety)
Two tasteful, brand-consistent treatments rotated across the batch so videos
don't look identical:
- **open** — gold ornament rules above/below the caption.
- **card** — translucent dark rounded card with a gold border behind the caption.
Both keep bold white text, word-by-word spring animation, and gold emphasis on
the devotion verb (kiss/hug).

## Rendering
- Remotion project in `remotion/`. Inline styles (no Tailwind) for precise
  layout and minimal deps.
- `remotion/public/assets` is a symlink to the repo `assets/` (no 1.2 GB copy).
- `render.mjs` bundles once, probes each clip's duration via ffprobe, then renders
  all 5 videos with per-video input props into the repo `videos/` folder.
- Old `videos/` outputs are deleted; old `build/` ffmpeg scripts are left in place
  but superseded.

## Compliance checklist
- [x] Reaction → app demo, no padding
- [x] Approved hooks verbatim, within boundaries
- [x] Feature identifiable in first 15s (reaction ~4-6s + demo immediately)
- [x] Nasheed-only audio, no music/silence
- [x] Vertical 1080x1920
