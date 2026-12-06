#!/usr/bin/env bash
# Render the whole video in parallel segments, then mux the audio and make a phone-size copy.
# Usage: tools/render_all.sh <workers> <mix.m4a> <outdir>
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
W=${1:-3}; AUDIO=$2; OUT=$3
mkdir -p "$OUT/seg"
FRAMES=$(node -e "
const fs=require('fs'),vm=require('vm');const c={};c.window=c;vm.createContext(c);
for(const f of ['js/data/words.js','js/engine.js','js/shots.js'])vm.runInContext(fs.readFileSync('$ROOT/'+f,'utf8'),c);
vm.runInContext('E.initWords(WORDS)',c);console.log(Math.round(vm.runInContext('buildShots()',c).duration*60));")
echo "frames: $FRAMES, workers: $W"
SEGS=$(( W * 4 ))                      # small segments so finished workers pick up the rest
PER=$(( (FRAMES + SEGS - 1) / SEGS ))
: > "$OUT/seg/list.txt"
jobs_list=()
for ((k=0; k<SEGS; k++)); do
  s=$(( k * PER )); e=$(( s + PER )); (( e > FRAMES )) && e=$FRAMES
  f=$(printf "%s/seg/seg_%03d.mp4" "$OUT" "$k")
  echo "file '$(basename "$f")'" >> "$OUT/seg/list.txt"
  [[ -s "$f" ]] && continue
  jobs_list+=("$s $e $f")
done
printf '%s\n' "${jobs_list[@]}" | xargs -P "$W" -L 1 bash -c 'X264_PRESET=faster node "'"$ROOT"'/tools/render.mjs" "'"$ROOT"'" "$0" "$1" "$2.part.mp4" 19 && mv "$2.part.mp4" "$2"'
ffmpeg -v error -y -f concat -safe 0 -i "$OUT/seg/list.txt" -i "$AUDIO" -map 0:v -map 1:a -c:v copy -c:a copy -shortest -movflags +faststart "$OUT/WhatIf_Crush_Next_Door_1080p60.mp4"
ffmpeg -v error -y -i "$OUT/WhatIf_Crush_Next_Door_1080p60.mp4" -vf scale=1280:720:flags=lanczos -r 60 \
  -c:v libx264 -preset medium -profile:v high -level 4.2 -crf 23 -maxrate 2200k -bufsize 4400k -pix_fmt yuv420p \
  -c:a aac -b:a 160k -movflags +faststart "$OUT/WhatIf_Crush_Next_Door_PHONE_720p60.mp4"
ls -la "$OUT"/*.mp4
