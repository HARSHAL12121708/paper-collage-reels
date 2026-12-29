#!/usr/bin/env bash
# Render in short pieces that survive a call time limit. Run inside the project folder, again and again, until it prints ALL DONE.
#   bash render_pieces.sh "Final name.mp4" [seconds_per_piece=4] [time_budget=165]
# Finished pieces are kept, so a repeat call only does what is missing.
set -u; OUT="$1"; P="${2:-4}"; BUDGET="${3:-165}"; T0=$SECONDS; mkdir -p pieces
[ -f mix.wav ] || { echo "mix.wav is missing: run make_audio.py first"; exit 1; }
CHROME_PATH="${CHROME_PATH:-$(command -v google-chrome || command -v chromium || find ~/.cache/ms-playwright -name chrome-headless-shell -type f 2>/dev/null | head -1)}"; export CHROME_PATH
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 mix.wav); SIZE=1080x1920; grep -q "FORMAT = 'wide'" index.html && SIZE=1920x1080
N=$(awk -v d="$D" -v p="$P" 'BEGIN{n=int(d/p); if(n*p<d-0.04)n++; print n}'); LAST=0; : > pieces/list.txt
for i in $(seq 0 $((N-1))); do
  f=pieces/$(printf %03d "$i").mp4; echo "file '$(basename "$f")'" >> pieces/list.txt; [ -f "$f" ] && continue
  LEFT=$((BUDGET-(SECONDS-T0))); [ "$LEFT" -lt $((LAST+8)) ] && { echo "$(ls pieces/*.mp4 2>/dev/null | wc -l)/$N pieces done, run again"; exit 0; }
  a=$((i*P)); b=$(awk -v x=$((a+P)) -v d="$D" 'BEGIN{print (x<d)?x:sprintf("%.3f",d)}'); s=$SECONDS; rm -rf pieces/tmp*
  if timeout "$LEFT" node render.mjs index.html --out pieces/tmp.mp4 --width "${SIZE%x*}" --height "${SIZE#*x}" --fps 30 --crf 19 --workers "$(nproc)" --start "$a" --end "$b" > pieces/log.txt 2>&1 && [ -f pieces/tmp.mp4 ]; then mv pieces/tmp.mp4 "$f"; LAST=$((SECONDS-s)); else echo "piece $i did not finish in ${LEFT}s; run again, or use shorter pieces after deleting the pieces folder"; tail -2 pieces/log.txt; exit 0; fi
done
ffmpeg -y -v error -f concat -safe 0 -i pieces/list.txt -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart "$OUT" || exit 1
V=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "$OUT")
awk -v v="$V" -v d="$D" 'BEGIN{exit !(v>d-0.2 && v<d+0.2)}' && echo "ALL DONE: $OUT ${V}s" || { echo "LENGTH WRONG: video ${V}s, sound ${D}s"; exit 1; }
