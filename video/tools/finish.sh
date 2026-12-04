#!/bin/bash
# Build the soundtrack (voiceover + low SFX + soft background music), join the
# rendered parts, and make the phone copies.
# usage: tools/finish.sh <parts dir> <out dir> <voiceover file>
set -euo pipefail
P=$1; O=$2; VO=$3
cd "$(dirname "$0")/.."
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$VO")
ffmpeg -y -v error -i "$VO" -ac 2 -ar 44100 -f wav build/vo.wav
python3 tools/sfx.py build/sfx.wav "$D"
python3 tools/music.py build/music.wav "$D"
python3 tools/mix.py build/vo.wav build/sfx.wav build/music.wav build/mix.wav
ffmpeg -y -v error -i build/mix.wav -c:a aac -b:a 192k build/mix.m4a
: > "$P/list.txt"
for f in "$P"/p0.mp4 "$P"/p1.mp4 "$P"/p2.mp4 "$P"/p3.mp4; do echo "file '$f'" >> "$P/list.txt"; done
ffmpeg -y -v error -f concat -safe 0 -i "$P/list.txt" -i build/mix.m4a -map 0:v -map 1:a \
  -c:v copy -c:a copy -shortest -movflags +faststart "$O/what_if_1080p60.mp4"
ffmpeg -y -v error -i "$O/what_if_1080p60.mp4" -vf scale=1280:720:flags=lanczos \
  -c:v libx264 -preset medium -crf 26 -profile:v high -level 4.2 -pix_fmt yuv420p -r 60 \
  -c:a aac -b:a 128k -movflags +faststart "$O/what_if_phone_720p.mp4"
ffmpeg -y -v error -i "$O/what_if_1080p60.mp4" -vf scale=854:480:flags=lanczos -r 30 \
  -c:v libx264 -preset slow -crf 27 -profile:v main -level 3.1 -pix_fmt yuv420p \
  -c:a aac -b:a 96k -movflags +faststart "$O/what_if_phone_small.mp4"
ls -la "$O"/*.mp4
