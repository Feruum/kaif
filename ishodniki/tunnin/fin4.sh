# fin4.sh 9x16|16x9: полный рендер, звук, лёгкая версия
cd "$(dirname "$0")"; PY="${PY:-python3}"; O="${OUT:-out}"; mkdir -p "$O"; f=$1
node engine/render.mjs film4 $f 1 raw4-$f.mp4 || exit 1
"$PY" sound_loop.py raw4-$f.mp4 "$O"/tunnin-kamera-$f.mp4 --song loop.wav --start 0 --whoosh 6.9,7.95,8.4,11.2,14.62,16.6,18.35,20.2,22.45,24.4,25.65,27 --hit 8.95,9.3,9.78,10.24,11,16,18.5,24,26 2>&1 | grep -v Warn
ffmpeg -v error -y -i "$O"/tunnin-kamera-$f.mp4 -c:v libx264 -preset slow -crf 23 -maxrate 6500k -bufsize 13M -pix_fmt yuv420p -c:a copy -movflags +faststart "$O"/tunnin-kamera-$f-lite.mp4; ls -la "$O"/tunnin-kamera-$f*
