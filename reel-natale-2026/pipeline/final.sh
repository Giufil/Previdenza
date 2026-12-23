set -e
cd /tmp/claude-0/s/492255976298/scratchpad
for i in 0 882 1764 2646; do echo "file '$PWD/rem/v2/c$i.mp4'"; done > w/fl.txt
ffmpeg -v error -y -f concat -safe 0 -i w/fl.txt -i w/mix.wav -map 0:v -map 1:a -r 30 -c:v libx264 -preset fast -profile:v high -level 4.2 -pix_fmt yuv420p -b:v 11M -maxrate 16M -bufsize 22M -g 60 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -c:a aac -b:a 256k -ar 48000 -movflags +faststart -shortest reel_natale_2026_v2.mp4
ffprobe -v error -count_packets -show_entries stream=codec_name,profile,width,height,r_frame_rate,nb_read_packets,sample_rate,duration:format=size,bit_rate -of default=nw=1 reel_natale_2026_v2.mp4
