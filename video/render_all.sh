#!/usr/bin/env bash
# Render the full video in parallel segments, then join and add the voiceover (no music, no SFX).
set -euo pipefail
cd "$(dirname "$0")"
OUT=${1:-out/final.mp4}; JOBS=${JOBS:-4}; mkdir -p out/seg
DUR=$(node -e "console.log(JSON.parse(require('fs').readFileSync('data/words.json')).dur)")
END=$(python3 -c "import math;print(math.ceil($DUR+2.5))")
STEP=$(python3 -c "import math;print(math.ceil($END/$JOBS))")
rm -f out/seg/*.mp4 out/seg/list.txt
pids=()
for ((i=0;i<JOBS;i++)); do
  S=$((i*STEP)); E=$(((i+1)*STEP)); [ $E -gt $END ] && E=$END
  THREADS=1 node render.mjs $S $E out/seg/part_$i.mp4 & pids+=($!)
  echo "file 'part_$i.mp4'" >> out/seg/list.txt
done
for p in "${pids[@]}"; do wait $p; done
ffmpeg -v error -y -f concat -safe 0 -i out/seg/list.txt -i assets/voiceover.mp3 -map 0:v -map 1:a -c:v copy \
  -af apad -c:a aac -b:a 192k -ar 48000 -t $(python3 -c "print($DUR+2.5)") -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact "$OUT"
