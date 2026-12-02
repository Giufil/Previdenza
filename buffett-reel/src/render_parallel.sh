#!/bin/bash
# Render in 3 blocchi paralleli e concatenazione senza ricodifica.
cd "$(dirname "$0")/.." || exit 1
N=$(node -e "console.log(1242)")
node src/render.js video 0 414 output/chunks/c0.mp4 > output/chunks/c0.log 2>&1 &
node src/render.js video 414 828 output/chunks/c1.mp4 > output/chunks/c1.log 2>&1 &
node src/render.js video 828 1242 output/chunks/c2.mp4 > output/chunks/c2.log 2>&1 &
wait
printf "file 'c0.mp4'\nfile 'c1.mp4'\nfile 'c2.mp4'\n" > output/chunks/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i output/chunks/list.txt -c copy output/video_noaudio.mp4
echo "concat done"
