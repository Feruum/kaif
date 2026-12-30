# all renders with sound: hard through full.sh, the other two songs through song.html
cd "$(dirname "$0")"
OUT="${OUT:-out}"; mkdir -p "$OUT"
for s in ${1:-epic poster}; do
  for f in 16x9 9x16; do
    CHROME_FLAGS="--use-angle=gl --enable-gpu --ignore-gpu-blocklist" node render-song.mjs $s $f 1 v-$s-$f.mp4 || exit 1
    ffmpeg -v error -y -i v-$s-$f.mp4 -i mix-$s.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"/polet-$s-$f.mp4 && echo muxed $s $f
  done
done
