#!/bin/bash
# Join the rendered parts, add the voiceover + SFX mix, and make the phone copy.
# usage: tools/finish.sh <parts dir> <out dir>
set -euo pipefail
P=$1; O=$2
cd "$(dirname "$0")/.."
: > "$P/list.txt"
for f in "$P"/p0.mp4 "$P"/p1.mp4 "$P"/p2.mp4 "$P"/p3.mp4; do echo "file '$f'" >> "$P/list.txt"; done
ffmpeg -y -v error -f concat -safe 0 -i "$P/list.txt" -i build/mix.m4a -map 0:v -map 1:a \
  -c:v copy -c:a copy -shortest -movflags +faststart "$O/what_if_1080p60.mp4"
ffmpeg -y -v error -i "$O/what_if_1080p60.mp4" -vf scale=1280:720:flags=lanczos \
  -c:v libx264 -preset medium -crf 26 -profile:v high -level 4.2 -pix_fmt yuv420p -r 60 \
  -c:a aac -b:a 128k -movflags +faststart "$O/what_if_phone_720p.mp4"
ls -la "$O"/*.mp4
