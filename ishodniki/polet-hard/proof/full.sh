# full renders with sound
cd "$(dirname "$0")"
OUT="${OUT:-out}"; mkdir -p "$OUT"
for f in 16x9 9x16; do
  CHROME_FLAGS="--use-angle=gl --enable-gpu --ignore-gpu-blocklist" node render.mjs $f 1 v-$f.mp4 || exit 1
  ffmpeg -v error -y -i v-$f.mp4 -i mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"/polet-hard-$f.mp4 && echo muxed $f
done
