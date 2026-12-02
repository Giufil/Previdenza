#!/bin/bash
# Render in 4 blocchi paralleli (60 fps) e concatenazione senza ricodifica.
cd "$(dirname "$0")/.." || exit 1
mkdir -p output/chunks
N=2160   # 36,0 s x 60 fps
B=$((N/4))
for i in 0 1 2 3; do
  node src/render.js video $((i*B)) $(((i+1)*B)) output/chunks/c$i.mp4 > output/chunks/c$i.log 2>&1 &
done
wait
printf "file 'c0.mp4'\nfile 'c1.mp4'\nfile 'c2.mp4'\nfile 'c3.mp4'\n" > output/chunks/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i output/chunks/list.txt -c copy output/video_noaudio.mp4
echo "concat done"
