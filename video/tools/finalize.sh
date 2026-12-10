#!/bin/bash
# join rendered segments, mux the mixed audio, and make the small phone version
set -e
cd "$(dirname "$0")/.."
OUT=output; mkdir -p $OUT
ls build/segs/[0-9]*.mp4 | sort | sed "s|^|file '$PWD/|; s|$|'|" > build/segs/list.txt
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i build/segs/list.txt -c copy build/video_only.mp4
# full quality: 1080p60 H.264 + AAC 192k
ffmpeg -hide_banner -loglevel error -y -i build/video_only.mp4 -i build/final_audio.wav -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT/what_if_1080p60.mp4"
# phone version: under 50 MB, 2-pass x264 at 720p
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 build/video_only.mp4)
ABR=${ABR:-64}; TARGET=${TARGET:-47000000}
VBR=$(python3 -c "print(int(($TARGET*8/$DUR - $ABR*1000)*0.975/1000))")
FPS=${FPS:-60}; SIZE=${SIZE:-1280:720}
echo "phone: ${VBR}k video, ${ABR}k audio, $FPS fps, $SIZE"
cd build
ffmpeg -hide_banner -loglevel error -y -i video_only.mp4 -vf "scale=$SIZE:flags=lanczos,fps=$FPS" -c:v libx264 -preset slower -tune animation \
  -b:v ${VBR}k -maxrate $((VBR*3))k -bufsize $((VBR*6))k -profile:v high -level 4.1 -pix_fmt yuv420p -pass 1 -passlogfile x264phone -an -f mp4 /dev/null
ffmpeg -hide_banner -loglevel error -y -i video_only.mp4 -i final_audio.wav -map 0:v -map 1:a -vf "scale=$SIZE:flags=lanczos,fps=$FPS" -c:v libx264 -preset slower -tune animation \
  -b:v ${VBR}k -maxrate $((VBR*3))k -bufsize $((VBR*6))k -profile:v high -level 4.1 -pix_fmt yuv420p -pass 2 -passlogfile x264phone \
  -c:a aac -b:a ${ABR}k -ar 48000 -shortest -movflags +faststart "../$OUT/what_if_phone_720p.mp4"
cd ..
ls -la $OUT
