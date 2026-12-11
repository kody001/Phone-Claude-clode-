#!/bin/bash
# Wait for the three render workers, then: join segments + mix audio -> master; master -> <=50 MB phone copy.
set -e
cd "$(dirname "$0")/.."
while true; do
  n=$(grep -l ": done " out/r0.log out/r1.log out/r2.log 2>/dev/null | wc -l)
  [ "$n" = 3 ] && break
  if ! pgrep -f "tools/render.mjs seg" >/dev/null; then echo "render workers stopped before finishing"; tail -n3 out/r*.log; exit 1; fi
  sleep 30
done
printf "file 'seg0.mp4'\nfile 'seg1.mp4'\nfile 'seg2.mp4'\n" > out/list.txt
M=out/what_if_you_could_understand_every_animal_1080p60.mp4
ffmpeg -y -loglevel error -f concat -safe 0 -i out/list.txt -i data/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$M"
echo "master: $(du -h "$M" | cut -f1)"
P=out/what_if_animals_phone.mp4
VF="fps=30,scale=960:540:flags=lanczos,hqdn3d=2:2:4:4"
ffmpeg -y -loglevel error -i "$M" -vf "$VF" -c:v libx264 -preset slow -tune animation -b:v 215k -pass 1 -passlogfile out/p2 -an -f mp4 /dev/null
ffmpeg -y -loglevel error -i "$M" -vf "$VF" -c:v libx264 -preset slow -tune animation -b:v 215k -pass 2 -passlogfile out/p2 -c:a aac -b:a 56k -ac 2 -movflags +faststart "$P"
echo "phone: $(du -h "$P" | cut -f1)"
# full quality 1080p60 that still fits under 500 MB (two-pass, about 2.5 Mbps)
F=out/what_if_animals_full_1080p60.mp4
ffmpeg -y -loglevel error -i "$M" -c:v libx264 -preset fast -tune animation -b:v 2400k -pass 1 -passlogfile out/p3 -an -f mp4 /dev/null
ffmpeg -y -loglevel error -i "$M" -c:v libx264 -preset fast -tune animation -b:v 2400k -pass 2 -passlogfile out/p3 -c:a aac -b:a 160k -movflags +faststart "$F"
echo "full: $(du -h "$F" | cut -f1)"
for f in "$M" "$P" "$F"; do ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact "$f"; done
