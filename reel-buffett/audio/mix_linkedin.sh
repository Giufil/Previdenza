#!/bin/bash
# LinkedIn mix: voice + sound effects + LOW melancholic music bed (ducked under the voice),
# everything delayed by the cover length. -14 LUFS / -1.5 dBTP.
# usage: audio/mix_linkedin.sh <voice_edit_raw.wav> [cover_seconds=1.2]
# run first: python3 audio/compose.py audio/out && python3 audio/compose_melancholic.py audio/out <cover_seconds>
set -e
cd "$(dirname "$0")"
OFF=${2:-1.2}; MS=$(python3 -c "print(int(round($OFF*1000)))")
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 out/music_melancholic.wav)
ffmpeg -v error -y -i "$1" -af "highpass=f=75,equalizer=f=220:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.0:g=2,equalizer=f=10000:t=h:w=0.7:g=1.5,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=2,adelay=${MS}|${MS},apad=whole_dur=$D,loudnorm=I=-16:TP=-2:LRA=8" -ar 48000 out/li_voice.wav
# music bed: about 13 LU under the voice before ducking
MI=$(ffmpeg -i out/music_melancholic.wav -af ebur128 -f null - 2>&1 | grep -E '^\s+I:' | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round(-29 - ($MI), 2))")
ffmpeg -v error -y -i out/li_voice.wav -i out/music_melancholic.wav -i out/sfx.wav -filter_complex "[0:a]asplit=2[v][key];[1:a]volume=${G}dB[m];[m][key]sidechaincompress=threshold=0.04:ratio=2.5:attack=40:release=600:makeup=1[md];[2:a]adelay=${MS}|${MS},volume=4dB[s];[v][md][s]amix=inputs=3:normalize=0:duration=longest,atrim=0:$D[mix]" -map "[mix]" -ar 48000 out/li_premix.wav
J=$(ffmpeg -i out/li_premix.wav -af loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -v error -y -i out/li_premix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=9:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.84:attack=3:release=50:level=disabled" -ar 48000 out/final_mix_linkedin.wav
echo "music gain ${G} dB (music alone ${MI} LUFS)"
ffmpeg -i out/final_mix_linkedin.wav -af ebur128=peak=true -f null - 2>&1 | grep -E '^\s+(I:|Peak:)'
