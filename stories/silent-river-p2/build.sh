#!/usr/bin/env bash
# Silent River P2: voice -> word timings -> mix -> picture (parallel) -> two-pass loudnorm to -14 LUFS
#   bash build.sh            full build      AUDIO_ONLY=1 bash build.sh   remix only     VOICE=1 bash build.sh   new voice take
set -euo pipefail
cd "$(dirname "$0")"; ROOT=../..; PY=$ROOT/kit/.venv/bin/python; ENGINE=$ROOT/skills/stick-figure/engine
WORKERS=${WORKERS:-4}; NAME=silent-river-p2
if [ "${VOICE:-0}" = 1 ] || [ ! -f audio/vo.wav ]; then
  "$PY" tts.py
  "$PY" "$ENGINE/tools/align.py" audio/vo.wav
  rm -f web/warp.js
  "$PY" -c "import json;print('const LINES='+json.dumps([[m['start'],round(m['start']+m['dur'],3)] for m in json.load(open('audio/lines.json'))])+';')" > web/timing.js
fi
"$PY" audio.py
if [ "${AUDIO_ONLY:-0}" != 1 ] || [ ! -f silent.mp4 ]; then
  rm -rf seg; mkdir -p seg
  N=$(grep -c "^SHOTS.push" web/shots.js); pids=()
  for ((w = 0; w < WORKERS; w++)); do
    ids=""; for ((i = w; i < N; i += WORKERS)); do ids="${ids:+$ids,}$i"; done
    [ -n "$ids" ] && { node "$ENGINE/tools/render.js" segments "$ids" > "seg/log$w.txt" 2>&1 & pids+=($!); }
  done
  for p in "${pids[@]}"; do wait "$p"; done
  [ "$(ls seg/shot_??.mp4 | wc -l)" -eq "$N" ] || { echo "a shot failed, see seg/log*.txt"; exit 1; }
  for f in seg/shot_??.mp4; do echo "file '$PWD/$f'"; done > seg/list.txt
  ffmpeg -v error -y -f concat -safe 0 -i seg/list.txt -c copy silent.mp4
fi
# loudness: measure, then apply linear loudnorm to -14 LUFS / -1.5 dBTP
M=$(ffmpeg -hide_banner -i audio/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
AF="loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
ffmpeg -v error -y -i silent.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy -af "$AF" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$NAME.part.mp4"
ffmpeg -v error -y -i "$NAME.part.mp4" -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart "$NAME.mp4" && rm "$NAME.part.mp4"
ffmpeg -hide_banner -i "$NAME.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -A12 "Summary" | grep -E "I:|Peak:"
echo "done: $PWD/$NAME.mp4"
