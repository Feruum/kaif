# Исходники роликов

Нужны Node 22+, Chrome, ffmpeg, Python с Pillow и numpy (путь к нему можно дать через `PY=...`).

## tunnin - «Túnniń bir uaģynda»
- `new4.js` - сцены последней версии, `scene3.src.js` - общие части, `film4/a/` - картинки
- `bash tunnin/mk4.sh "2,8.1" 9x16` - собрать `film4/scene.js` и снять кадры
- `bash tunnin/fin4.sh 9x16` - ролик целиком со звуком, в `tunnin/out/`
- `credits.json` - авторы фото и видео, `loop.wav` - отрезок песни

## polet-hard
- `engine/journey.js` - все сцены, `art/`, `blade/`, `petro/`, `font/` - картинки и шрифт
- `python polet-hard/proof/mix.py` - звук (`mix.wav`), потом `bash polet-hard/proof/full.sh` - оба формата, в `proof/out/`
- `songs.sh` и `mixsong.py` - те же сцены под две другие песни
- берёт ещё `assets/fig`, `edits/songs` и `edits/fonts` из этого репозитория

`tools/` - скрипты, которыми вырезались картинки. Это архив: в них остались старые пути, и им нужны исходные видео и фото, которых здесь нет. Для сборки роликов они не нужны.
