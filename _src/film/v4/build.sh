#!/bin/sh
# Makes the clip in both shapes with its music and still pictures. Serve the repo on :8100 first.
set -e; cd "$(dirname "$0")"; O=${OUT:-/tmp/oosclip}; A=../../../assets/film; mkdir -p "$O" "$A"
python3 music.py "$O/m.wav"; node render.js wide; node render.js tall
for s in wide tall; do n=oos-clip; [ $s = tall ] && n=oos-clip-tall
  ffmpeg -v error -y -i "$O/$s.mp4" -i "$O/m.wav" -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=9 -ar 48000 -c:a aac -b:a 160k -shortest -movflags +faststart "$A/$n.mp4"
  [ $s = wide ] && ffmpeg -v error -y -i "$A/$n.mp4" -vn -c:a libmp3lame -b:a 160k "$A/oos-clip.mp3"
  ffmpeg -v error -y -ss 20.5 -i "$A/$n.mp4" -frames:v 1 -q:v 3 "$A/$n.jpg"; done
python3 live.py   # the version the page plays live, inside its own background
