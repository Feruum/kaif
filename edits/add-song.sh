#!/usr/bin/env bash
# Добавляет вашу песню к монтажу. Слова песни уже нарисованы в кадре (words/), сюда они не накладываются.
#   ./add-song.sh hard|epic|poster СЕКУНДА_ПЕСНИ
command -v python3 >/dev/null || { echo "Ошибка: не найден python3." >&2; exit 1; }
command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null || { echo "Ошибка: не найдены ffmpeg и ffprobe." >&2; exit 1; }
DIR="$(dirname "$(readlink -f "$0")")"
exec python3 -I - "$DIR" "$@" <<'PY'
import os, re, sys, shutil, subprocess, tempfile

def die(msg):
    sys.exit('Ошибка: ' + msg)

HELP = 'запуск: add-song.sh hard|epic|poster СЕКУНДА_ПЕСНИ\nпример: add-song.sh hard 22.731'
root, args = sys.argv[1], sys.argv[2:]
if len(args) != 2:
    die('нужны название монтажа и секунда начала песни.\n' + HELP)
name = args[0].lower()
if name not in ('hard', 'epic', 'poster'):
    die(f'нет монтажа «{args[0]}». Есть hard, epic и poster.\n' + HELP)

def number(s, what):
    m = re.fullmatch(r'(\d+):(\d+(?:[.,]\d+)?)', s)
    try:
        v = int(m[1]) * 60 + float(m[2].replace(',', '.')) if m else float(s.replace(',', '.'))
    except ValueError:
        v = float('nan')
    if v != v or abs(v) > 36000:
        die(f'{what}: «{s}» не число. Пишите секунды (61.5) или минуты и секунды (1:01.5).')
    return v

start = number(args[1], 'секунда песни')
if start < 0:
    die('секунда песни не может быть отрицательной.')

def run(cmd, what, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, errors='replace', **kw)
    if r.returncode:
        die(f'{what}.\n' + r.stderr.strip()[-600:])
    return r

def duration(path):
    r = run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], f'не удалось прочитать файл {path}')
    try:
        return float(r.stdout.strip())
    except ValueError:
        die(f'не удалось узнать длину файла {path}. Возможно, он повреждён.')

def find(exts):
    for e in exts:
        p = os.path.join(root, 'songs', f'{name}.{e}')
        if os.path.isfile(p):
            return p

song = find(['mp3', 'm4a', 'wav'])
if not song:
    die(f'нет песни. Положите в папку {os.path.join(root, "songs")} файл {name}.mp3, {name}.m4a или {name}.wav.')
videos = {f: os.path.join(root, f'{name}-{f}-sfx.mp4') for f in ('9x16', '16x9')}
for v in videos.values():
    if not os.path.isfile(v):
        die(f'нет исходного ролика {v}. Он должен лежать рядом со скриптом.')
# the same frames with the words drawn into them; without them the clean picture is used
words = {f: os.path.join(root, 'words', f'{name}-{f}.mp4') for f in videos}

D = duration(videos['9x16'])
song_len = duration(song)
if start >= song_len - 1:
    die(f'песня длится {song_len:.1f} с, а начать просят с {start:.1f} с.')

# ---- sound: the song leads, the effects duck under it, about -14 LUFS
def loudness(path, pre=()):
    r = run(['ffmpeg', '-nostats', '-hide_banner', *pre, '-i', path, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], f'не удалось разобрать звук в {path}')
    s = r.stderr[r.stderr.rfind('Summary:'):]
    i = re.search(r'I:\s+(-?[\d.]+) LUFS', s)
    return float(i[1]) if i else -70.0

with tempfile.TemporaryDirectory() as tmp:
    have = loudness(song, ('-ss', f'{start}', '-t', f'{D}'))
    if have < -55:
        die(f'в песне с {start:.1f} с тишина. Проверьте секунду начала.')
    gain = -14.5 - have
    mix = os.path.join(tmp, 'mix.wav')
    fade = 0.9
    def make_mix(master):
        graph = (f'[0:a]atrim=0:{D},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume={gain:.2f}dB,'
                 f'afade=t=in:d=0.03,apad,atrim=0:{D},asplit[s][key];'
                 f'[1:a]aresample=48000,volume=-7dB,apad,atrim=0:{D}[e0];'
                 f'[e0][key]sidechaincompress=threshold=0.12:ratio=3:attack=15:release=220[e];'
                 f'[s][e]amix=inputs=2:duration=first:normalize=0,volume={master:.2f}dB,alimiter=limit=0.79:attack=4:release=60:level=disabled,'
                 f'afade=t=out:st={D - fade:.3f}:d={fade}[a]')
        run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{start}', '-i', song, '-i', videos['9x16'], '-filter_complex', graph, '-map', '[a]', '-ar', '48000', '-c:a', 'pcm_s16le', mix], 'не удалось смешать звук')
    master = 0.0
    for _ in range(5):
        make_mix(master)
        now = loudness(mix)
        if abs(now + 14) < 0.3:
            break
        master += -14 - now

    for fmt, video in videos.items():
        part = os.path.join(tmp, 'out.mp4')
        print(f'Собираю {fmt}...', flush=True)
        if os.path.isfile(words[fmt]):
            video = words[fmt]
        else:
            print(f'Внимание: нет {words[fmt]}, ролик будет без слов песни.')
        run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-i', mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
             '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', part], 'не удалось собрать ролик', cwd=tmp)
        dst = os.path.join(root, f'{name}-{fmt}-song.mp4')
        shutil.move(part, dst)
        print('Готово:', dst)
    print(f'Громкость {now:.1f} LUFS.')
PY
