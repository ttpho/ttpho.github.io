#!/bin/sh
# One command: Giả thuyết Riemann · Riemann Pips (Blob Simulation style)
#   sh build.sh            voice check, events, picture, mix, master, subtitles, readcheck, poster
#   VOICE=1 sh build.sh    regenerate the narration first (edge-tts, needs the internet)
# On macOS 13 the Playwright headless shell is unsupported: set PLAYWRIGHT_CHROME to a Chrome binary (default below).
set -e
LIB=${LIB:-/Users/vulcan/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
PUB=$(dirname "$HERE")   # viewer folder: mp4, poster, srt
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
[ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ] && export PLAYWRIGHT_CHROME="${PLAYWRIGHT_CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PY="$LIB/.venv/bin/python"
NAME=riemann-pips
WORKERS=${WORKERS:-3}
cd "$LIB"
mkdir -p "$HERE/out"
"$PY" core/audio/sampler.py --need "$HERE/mix.py"
if [ "${VOICE:-0}" = "1" ] || [ ! -f "$HERE/voice/v11.wav" ]; then
  "$PY" core/tts/tts_zh.py "$HERE/voice/lines.json" "$HERE/voice" --voice vi-VN-HoaiMyNeural --rate +8%
fi
"$PY" core/tts/asr_check.py "$HERE/voice/asr_lines.json" "$HERE/voice" --lang vi --model small || echo "asr: see mismatches above (listen before re-generating)"
rm -f "$HERE/voice/words.json"
node core/render/events.mjs "$HERE" --out "$HERE/out/events.json"
node core/render/video.mjs "$HERE" --fps 24 --workers "$WORKERS" --out "$HERE/out/video.mp4"
"$PY" "$HERE/mix.py" "$HERE/out/events.json" "$HERE/out/mix.wav"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$PUB/$NAME.mp4" 24 1
node "$HERE/subs.mjs" "$HERE/out/subs.json"
"$PY" core/render/srt.py "$HERE/out/subs.json" "$PUB/subtitles_vi.srt"
node core/render/readcheck.mjs "$HERE" > "$HERE/out/readcheck.txt" 2>&1 && echo "readcheck ok" || { echo "readcheck: see out/readcheck.txt"; tail -12 "$HERE/out/readcheck.txt"; }
ffmpeg -v error -y -ss 53.5 -i "$PUB/$NAME.mp4" -frames:v 1 -q:v 3 "$PUB/poster.jpg"
echo "done: $PUB/$NAME.mp4"
