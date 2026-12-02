#!/bin/bash
# Join rendered segments, add the voiceover (no music / SFX), and write a phone-friendly MP4 (H.264 + AAC, faststart).
set -e
cd "$(dirname "$0")"
(cd out && ls seg_*.mp4 | sort | sed "s/^/file '/; s/$/'/" > list.txt)
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -c copy out/video_only.mp4
ffmpeg -v error -y -i out/video_only.mp4 -i ../engine/assets/voiceover.mp3 -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart \
  -metadata title="The Google AI Secrets Case" "$1"
ffprobe -v error -show_entries format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate,channels -of compact "$1"
