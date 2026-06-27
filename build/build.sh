#!/usr/bin/env bash
# Daleel AI clip builder.
# Stitches: [reaction clip + hook overlay]  ->  [app demo]  (NO padding between)
# swaps audio for nasheed, exports 1080x1920 vertical mp4 into ../videos/.
# Missing assets become clearly-labeled placeholders so the pipeline always renders.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONF="$ROOT/build/videos.conf"
TMP="$ROOT/build/tmp"
OUT="$ROOT/videos"
REACT_DIR="$ROOT/assets/reactions"
DEMO_DIR="$ROOT/assets/app-demos"
NASH_DIR="$ROOT/assets/nasheed"
FONT="/usr/share/fonts/julietaula-montserrat-fonts/Montserrat-Bold.otf"

W=1080; H=1920; FPS=30
mkdir -p "$TMP" "$OUT"

# normalize any source clip to 1080x1920 / 30fps / yuv420p, no audio
norm() { # $1 in  $2 out  [extra_vf]
  local extra="${3:-}"
  local vf="scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1,fps=${FPS},format=yuv420p"
  [ -n "$extra" ] && vf="${vf},${extra}"
  ffmpeg -y -loglevel error -nostdin -i "$1" -vf "$vf" -an -c:v libopenh264 "$2"
}

trim() { echo "$1" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//'; }

wrap() { fold -s -w 22 <<<"$1" | sed 's/[[:space:]]*$//'; }  # soft-wrap hook to ~22 chars/line

drawhook() { # writes drawtext filter string for hook textfile $1
  echo "drawtext=fontfile='${FONT}':textfile='${1}':fontcolor=white:fontsize=64:line_spacing=14:box=1:boxcolor=black@0.55:boxborderw=28:x=(w-text_w)/2:y=h*0.16"
}

build_one() {
  local id="$1" feature="$2" hook="$3" rfile="$4" dfile="$5" nfile="$6"
  echo ">> Video $id  [$feature]  \"$hook\""
  local hookf="$TMP/hook_${id}.txt"; wrap "$hook" > "$hookf"
  local rseg="$TMP/r_${id}.mp4" dseg="$TMP/d_${id}.mp4"

  # ---- reaction segment (with hook overlay) ----
  if [ -n "$rfile" ] && [ -f "$REACT_DIR/$rfile" ]; then
    norm "$REACT_DIR/$rfile" "$rseg" "$(drawhook "$hookf")"
  else
    echo "   ! no reaction clip -> placeholder (drop a file in assets/reactions/ and re-run)"
    ffmpeg -y -loglevel error -nostdin -f lavfi -i "color=c=0x10243a:s=${W}x${H}:d=4:r=${FPS}" \
      -vf "format=yuv420p,drawtext=fontfile='${FONT}':text='[ REACTION CLIP ]':fontcolor=white@0.5:fontsize=46:x=(w-text_w)/2:y=h*0.55,$(drawhook "$hookf")" \
      -c:v libopenh264 "$rseg"
  fi

  # ---- app demo segment (must appear immediately, within first 15s) ----
  local flabel="FEATURE 1 - Islamic chat"; [ "$feature" = "verify" ] && flabel="FEATURE 2 - hadith/video verification"
  if [ -n "$dfile" ] && [ -f "$DEMO_DIR/$dfile" ]; then
    norm "$DEMO_DIR/$dfile" "$dseg"
  else
    echo "   ! no app demo -> placeholder"
    ffmpeg -y -loglevel error -nostdin -f lavfi -i "color=c=0x0c0c0c:s=${W}x${H}:d=12:r=${FPS}" \
      -vf "format=yuv420p,drawtext=fontfile='${FONT}':text='[ APP DEMO ]':fontcolor=white:fontsize=58:x=(w-text_w)/2:y=h*0.42,drawtext=fontfile='${FONT}':text='${flabel}':fontcolor=0x39d0a0:fontsize=40:x=(w-text_w)/2:y=h*0.50,drawtext=fontfile='${FONT}':text='second-device recording goes here':fontcolor=white@0.5:fontsize=32:x=(w-text_w)/2:y=h*0.57" \
      -c:v libopenh264 "$dseg"
  fi

  # ---- concat (no gap) ----
  local silent="$TMP/v_${id}.mp4"
  ffmpeg -y -loglevel error -nostdin -i "$rseg" -i "$dseg" \
    -filter_complex "[0:v][1:v]concat=n=2:v=1:a=0[v]" -map "[v]" \
    -c:v libopenh264 -pix_fmt yuv420p "$silent"

  # ---- audio: nasheed only ----
  local fhook; fhook="$(tr 'A-Z ' 'a-z_' <<<"$hook" | tr -cd 'a-z0-9_' | cut -c1-40)"
  local out="$OUT/video_${id}_${feature}_${fhook}.mp4"
  if [ -n "$nfile" ] && [ -f "$NASH_DIR/$nfile" ]; then
    ffmpeg -y -loglevel error -nostdin -stream_loop -1 -i "$NASH_DIR/$nfile" -i "$silent" \
      -map 1:v -map 0:a -c:v copy -c:a aac -b:a 192k -shortest "$out"
  else
    echo "   ! no nasheed -> SILENT render (add nasheed before submitting; silence = auto-reject)"
    ffmpeg -y -loglevel error -nostdin -i "$silent" -f lavfi -i anullsrc=r=44100:cl=stereo \
      -map 0:v -map 1:a -c:v copy -c:a aac -shortest "$out"
  fi
  echo "   -> ${out#$ROOT/}"
}

echo "== Daleel AI clip builder =="
while IFS='|' read -r id feature hook rfile dfile nfile; do
  id="$(trim "$id")"; [[ -z "$id" || "$id" == \#* ]] && continue
  build_one "$(trim "$id")" "$(trim "$feature")" "$(trim "$hook")" \
            "$(trim "$rfile")" "$(trim "$dfile")" "$(trim "$nfile")"
done < "$CONF"
echo "== done. outputs in videos/ =="
