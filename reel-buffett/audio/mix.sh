#!/bin/bash
# Final mix: voice (from the original take) + ducked music + sfx, loudness -14 LUFS / -1.5 dBTP
# usage: audio/mix.sh <voice_edit_raw.wav>   (edited voice from tools/apply_edl.py, 48 kHz); run compose.py first
set -e
cd "$(dirname "$0")"
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/music.wav)  # edited timeline length (set by compose.py)
ffmpeg -v error -y -i "$1" -af "highpass=f=75,equalizer=f=220:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.0:g=2,equalizer=f=10000:t=h:w=0.7:g=1.5,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=2,apad=whole_dur=$D,loudnorm=I=-16:TP=-2:LRA=8" -ar 48000 out/voice.wav
ffmpeg -v error -y -i out/voice.wav -i out/music.wav -i out/sfx.wav -filter_complex "[0:a]asplit=2[v][key];[1:a]volume=-9.5dB[m];[m][key]sidechaincompress=threshold=0.03:ratio=4:attack=25:release=450:makeup=1[md];[2:a]volume=4dB[s];[v][md][s]amix=inputs=3:normalize=0:duration=longest,atrim=0:$D[mix]" -map "[mix]" -ar 48000 out/premix.wav
J=$(ffmpeg -i out/premix.wav -af loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -v error -y -i out/premix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.84:attack=3:release=50:level=disabled" -ar 48000 out/final_mix.wav
ffmpeg -i out/final_mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -E '^\s+(I:|Peak:)'
