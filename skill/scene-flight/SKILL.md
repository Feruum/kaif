---
name: scene-flight
description: Make short edits, music videos, intros and scroll sites in the "flight through worlds" style - one unbroken camera ride through layered scenes of real cut-out photographs, where every scene change is hidden inside the picture (a ring, a door, a wing, dust, a mouth, a sun). Holds an engine, transitions and finished works. Builds imitation 3D (a camera that flies through flat pictures with real distance), movement cut from real footage, scenes joined by objects, cuts on the beat. Use whenever the user wants an edit or video "like Barajatr / polet-hard / Көк Ту / Uıde / qonaqta", asks for beautiful or unusual transitions, a seamless one-take video, collage or parallax animation from photos, a TikTok/Reels edit to a song with words in the scene, or a new visual in "our style", even if they do not name the skill. Также по-русски - «сделай эдит», «ролик под песню», «такие же переходы», «в том же стиле», «анимация из фото», «как polet-hard», «имитация 3D», «камера летит сквозь».
---

# Scene flight

One camera, one breath: it flies from world to world and never visibly cuts. The user loved four things in these works: the **transitions**, the **living motion**, the **camera** that behaves like a body in the scene, and that **every picture is tied to the next**. Those get the effort.

Look at the works before planning anything. Reading the code does not tell you how it feels.

- `works/barajatr.jpg`, `uide.jpg`, `qonaqta.jpg`: whole films, 2 frames a second. Small silent videos lie beside them.
- `works/join-01..09-*.jpg`: every join of Barajatr at 15 frames a second. Open the ones close to what you are planning.
- `works/move-1..6-*.jpg`: how the eagle, player, rider, herd, fighters and leopard move, 15 frames a second.
- `works/uige.jpg`, `examples/uige.js`: a 12 s film made with this skill alone, 80 lines. The best model for size and for a chain; read it before writing your own.
- `references/works.md`: what each work does and what to take from it.

## The default way: polet-hard

Unless the user asks for something else, build the film as polet-hard is built. All four, always:

1. **Heroes move from real footage**, cut out frame by frame and repainted to look drawn: `scripts/clip2sheet.py … --loop --drawn`.
2. **The camera has distance.** `space()` puts flat pictures at distances: size = size / distance, things grow, rush past the lens, the ground runs under us. At least half of the scenes are flown through like this.
3. **Things join the scenes**, never effects (the next section).
4. **The beat rules.** `Film.bpm`, `beat(n)`, `pulse(t)`: words, jerks of the camera and joins fall on beats; whooshes, hoofbeats and one real recorded cry lie under the song.

`references/polet-hard.md` is the recipe with code and numbers. **Read it before planning.** `examples/depth.js` is the smallest film that does all four (`works/depth.jpg`, `depth.mp4`).

## The chain: everything grows out of what was there

This is the main rule, above any single trick. A row of pretty scenes with clever wipes is still a slideshow. In Barajatr each world hands something to the next: the ring in the felt is the crown of the yurt; the door of the yurt is the steppe; the riders' dust holds the herd; the eagle from the hunter's arm covers the lens with its wing; out of its dark feathers come gold plates that build the Golden Man; his enemy bursts into gold that turns to snow; out of the snow comes the leopard; its throat is the dark of the rock; the sun-headed man on the rock is the sun of the first sky.

Before any code write the chain, one line per join: `scene A -> THING -> scene B`. The thing must be visible in A before the join and have a role in B after it. Tie by form (ring, ring), by matter (gold, snow), by light (dark throat, dark rock), or by a hero who walks across. If you can swap two scenes and nothing breaks, the chain is missing. Then add one thread that returns through the whole film (tulips, petals, a colour) and let the end hand its thing to the beginning.

## What makes it work

1. **The scene changes while something covers the frame.** A ring, a door, a horse, a wing, dust, snow, darkness, light. If you can point at the frame where it cuts, the join is not finished.
2. **The cover belongs to the story.** The eagle that sat on the arm is the wing that closes the lens; the feathers go dark and gold plates fly out of that dark. A generic wipe has nothing to say. Ask of every join: what in scene A could swallow the camera, and what in B could come out of it?
3. **The next world is already there.** It is seen through the door before we go in, as shadows in the dust, as a glow in the head that becomes the sun.
4. **Speed is matched.** The camera accelerates into the join and is still moving as it leaves. Never stop before a join. Joins last 0.9-1.5 s and get motion blur (`Film.fast = shutter(10)`).
5. **No join twice in a row**, and the strongest one (burst, roar, blow) sits on the strongest beat.
6. **Light and colour jump between worlds** (gold steppe, black hall, violet lake), while one print pass over everything holds them together.
7. **The end returns to the beginning**, so the clip loops.

## Steps

1. **Material.** Real photographs or video frames of the actual subject, large and sharp, free licence (Wikimedia Commons, Pexels). Write author, licence and link down at once in `credits.md`. For a people or a place, check that the thing shown really is theirs. Details: `references/look.md`.
2. **Plan the ride** as a table before any code: time, scene, the one big figure and how it moves, the camera, the word, and the thing that carries us into the next scene. 1.5-3 s a scene, 8-12 scenes in 20-30 s. For a song, get beats with `scripts/sound.py --bpm song.mp3` and put join centres on them.
3. **Copy the starter** (or `examples/depth.js` with `cast/*.webp` in `a/`, when the film flies through distance): `cp -r starter/. <project>/film/` , then replace pictures, words and scenes. `starter/scene.js` uses every transition but `back` once and is the shortest way to learn the API.
4. **Moving heroes** come from real footage: `scripts/clip2sheet.py`, or the ready ones in `cast/` (eagle, saiga herd, snow leopard running and roaring; `cast/README.md`). See `references/motion.md`, also for the camera. **Cut out** stills: `scripts/cutout.py in.jpg a/name.webp [--box …] [--paint]`. Look at every cut-out on a coloured ground.
5. **Write scenes.** Each is a function of `t` alone: `draw(t)` gives the same frame every time. Then list them in `RIDE`.
6. **Stills first**, at the middle of every scene and at 5 points in every join, in both formats. Fix, then render.
7. **Render, then sound**, then look at the finished file as a sheet. See "Commands".

## The engine

`engine/film.html` draws, `engine/render.mjs` runs it in headless Chrome and pipes frames to ffmpeg. A film folder holds `scene.js` and `a/*.webp`.

```js
Object.assign(Film, { dur: 18, print: 'dusk', pics: ['tower', …] });  // print: 'clean' | 'dusk' | 'poster' | your GLSL
Film.fast = shutter(10);
RIDE = [
  [-1, dawn],                                                  // start second, draw(t)
  [2, wall, 'cover', 1.3, { pic: 'wing' }],                    // CENTRE of the join, draw, join into it, its length, options
  [4, room, 'through', 1.4, { x, y, w, h }],
];
Film.draw = ride;                                              // or your own function that calls ride(t)
```

- The frame is 1920x1080 or 1080x1920 units. `P(wide, tall)` picks a number per format; `W`, `H` are the frame. Compose each format on its own, do not crop one from the other.
- `pic(name, x, y, width, {ax, ay, r, a})`, `depth(zoom, m, cx, cy, fn)` for parallax (m 0 far, 1 subject, 2 at the lens), `text(…)`, `glow`, `fill`, `puff`, `sparks`, `shake`, `rnd(i)`, easings `io out inn smooth`, `seg(t, a, b)`.
- `rush([[second, place], …])` gives speed ramps: write the ride once, then retime it to any song.
- `[2, wall, 'cover', 1.3]` runs from 1.35 to 2.65: a scene's number is the middle of the join into it. Joins must not overlap; the first one wins silently.
- All names in `film.html` and `transitions.js` are taken (`word`, `text`, `at`, `seg`, `out`, `now`, `mix` …). A clash stops the render and says which.
- `pic` hangs by its middle (`ay` .5), `sprite` stands on its feet (`ay` 1). Height of a sprite = width × cell height / cell width; check it against `H` in the wide format, a leopard 650 wide is already taller than the frame.
- A scene is drawn for half a join before its start and after its end, so it must look right a second outside its own time.
- Time-synced words: `Film.words = [[from, to, 'WORD'], …]` or `Film.lrc` + `Film.start`, drawn with `sung(…)`.

## Living motion and camera

`references/motion.md` has the recipes; the helpers are in `transitions.js`.

- `sprite('herd', frameAt('herd', t), x, y, w)` plays a loop of real frames (`Film.sheets`). `stride('herd', w)` gives the ground speed at which the feet do not slide; `scroll()` runs the ground.
- `seen(camera, depth, draw)` draws one layer through a camera made of `CAM.run`, `hand`, `push`, `flee`, `punch`, added with `mix(...)`. Far layers hardly answer a jolt, near ones jump: that difference is what makes it feel filmed.
- `space({ x, z, hz, eye })` with `add`, `strew`, `floor`, `draw` is the flight through distance; `approach()` brings a hero at the lens. Put it inside `seen(c, 1, …)`, so the lens also has a body.
- Every scene gets a camera with a reason. A camera that only zooms evenly is the sign of a slideshow.

## Transitions

`T.name(k, A, B, options)`. How to choose, options and traps: `references/transitions.md`.

| Join | What covers the frame | Feels like |
|---|---|---|
| `through` / `back` | a ring, window, door / the same outwards | entering, leaving |
| `passBy` | a horse, a car, a person right by the lens | rush, street |
| `cover` | a wing, coat, mane, then dark | awe, before something big |
| `dust` | dust, snow, petals, smoke, with B's shadows inside | arrival, change of season |
| `shatter` | A or its hero in pieces | the blow, the drop |
| `gather` | pieces fly in and become the hero | birth, entrance of the hero |
| `swallow` | a mouth, an eye, a pot, a sleeve | fear, going inside |
| `iris` | a light in A that opens into B | dawn, the end that begins again |
| `whip` | nothing: the camera turns, both stand on one land | looking round, pace |

## Words

Words stand **in** the scene: at a depth, behind the figure or above it, lit by its colour. Large, one or two at a time, wiped on in 0.2-0.3 s. The user rejected subtitle-like lines and ornate fonts, so keep the thin capitals of `KokTuMin.ttf` (Kazakh and Russian letters; no Latin guarantee, check your text) or set `Film.font`. Never cover a face, and never let a word sink into a busy ground.

## Commands

```bash
node engine/render.mjs FILM 9x16 .5 stills:/tmp/look 1.4,1.7,2.0,2.3,2.6
node engine/render.mjs FILM 9x16 1 film.mp4            # and 16x9; scale .5 for a quick look
python scripts/sound.py film.mp4 out.mp4 --song s.mp3 --start 95.1 --whoosh 2,4,6 --hit 12 --hoofs 5-8:.41:by --cue eagle.mp3@2.4:.35
python scripts/sheet.py out.mp4 sheet.jpg 5 15         # fps, columns; add "from to" in seconds for one join
```

Needs Node 22+, Chrome, ffmpeg with ffprobe, Python with Pillow and numpy (`rembg`, `opencv` for cutting out). On this user's machine use `~/.cache/kaif-work/venv/bin/python`. Without a GPU set `CHROME_FLAGS="--use-angle=swiftshader"`; it is slower.

## Before showing it

Look at the sheet of the finished file, both formats, and answer honestly:

- Can you name the thing that carries us through each join?
- Do feet hold the ground, and does the camera react to steps and blows?
- Is there a frame where the cut can be seen, an edge of a picture inside the frame, a hole behind a zoom?
- Can the hero be recognised in half a second at phone size? Heads whole, nothing over faces?
- Does something pass right by the lens in the flying scenes, and do near things move faster than far ones?
- Does something move in every frame, and does every join sit on its beat?
- Are two scenes alike? Change one. The user noticed at once when two films shared a visual.
- Sound was measured, not heard: say so.

Give both formats, a sheet of frames, and the credits. A song belongs to its artist: fine in the user's own edit, not on a public website.

## A scroll site instead of a video

The same scenes run on scroll: position gives `t`. `examples/site-engine.js` is the engine of the three live sites (words, map of scroll to time, idle motion, reduced motion, fallback). Put scene code at `/*SCENES*/`. It has its own copy of the helpers and a `const g`; to use `transitions.js` there, change that to `let g` and paste the library before the scenes. Avoid `g.filter` (Safari).
