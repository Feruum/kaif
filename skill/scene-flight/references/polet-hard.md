# The polet-hard recipe

polet-hard is Barajatr cut to a hard 148 BPM song (`works/barajatr.mp4`, sheet `works/barajatr.jpg`). The user calls it the model: "make it exactly like this". Four things carry it, and a film needs all four. `examples/depth.js` (`works/depth.mp4`) shows them together in 60 lines made only of `cast/`; read it, then change the world, heroes and chain.

## 1. Movement is cut out of real footage

Nobody draws a gallop. Take a clip, cut the creature out of every frame, repaint, play as a loop.

1. Find a clip with a free licence: whole body in the frame, side view to run past, front view to attack, at least one full stride (two are better), little motion blur. Note author, licence and link at once.
2. `python scripts/clip2sheet.py clip.mp4 a/name.webp --from 3.2 --to 4.6 --fps 15 --loop --drawn`. `--drawn` turns footage into the painted look: flat colour patches, stronger colour, darker feet, a warm rim (`--light left|right`, the side of the sun in the scene). `--paint` is a lighter touch for good footage.
3. Open `name.check.jpg`. Look for a lost leg, scraps of ground at the feet, a jump between the last and the first cell. A printed difference over .12 means the loop will probably jump: try other seconds.
4. Paste the printed line into `Film.sheets`; draw with `sprite(name, frameAt(name, t, rate, shift), x, y, w)`.

Whoever stands still in the footage gets the same treatment (the dombra player's hands, a woman turning her head). A still photograph is for things, not for the living.

## 2. The camera has distance: imitation 3D

Everything is flat pictures on Canvas 2D. Depth comes from one rule: **size on screen = size / distance**, and place on screen follows the same division. A thing at distance 1 has its own size, at .5 twice, at .3 it tears past the lens. This is not the parallax of `seen()`: there layers slide, here we fly between things.

```js
const s = space({ x: camX, z: road(t), hz: H * .46, eye: H * .46, near: .26, far: 9 });  // hz = horizon, eye = how high the lens is
s.floor('grass', { size: 1500, haze: '255,206,128' });                                  // the ground runs under us
s.add(0, road(t) + 1.35, p => { contact(p.x, p.y, 700 * p.s); sprite('herd', frameAt('herd', t), p.x, p.y, 900 * p.s); });  // travels with us
s.add(W * .4, 12, p => pic('ring', p.x, p.y, 800 * p.s));                                // stands on the road: we reach it and pass it
s.strew(64, (p, i) => pic('tulip-1', p.x, p.y, 120 * p.s, { ay: 1 }), { lane: .2, wide: 1.5 });  // a field without end, the lane stays free
s.draw();                                                                               // far to near; haze far off, melts at the lens
```

- `add(x, z, fn, up)`: x in px from the middle at distance 1, z along the road, up = px above the ground. `p.x p.y` is its foot on screen, `p.s` the scale, `p.d` the distance.
- `strew` things need a constant `far`, `near` and seed, or they jump. In the air give `up: i => H * rnd(i)` (clouds, petals, snow, lanterns).
- `approach(t, t0, t1, from, to)` brings a hero at us evenly to the eye (each moment the same share of the way): a rider from 2.2 to .34, a leopard from 2.2 to .62. A linear distance seems to stand still and then jumps.
- Heroes that charge at us enter already large, from the sides (distance under 1). A row of tiny riders far off is empty, above all in the wide format, where each needs its own line across the picture.
- Behind the space, at `seen(c, .25, …)`: sky and mountains. They do not come nearer; that is what sells the distance. Their foot is hidden by the horizon.
- Wrap the space in `seen(c, 1, …)` with `CAM.run` or `hand`: the ride gives depth, the jolt gives a body. Sideways drift goes to `space({ x })`, so near things shift more than far ones.
- `floor` wants a texture seen from above that tiles (`cast/grass.webp`, sand, felt, snow). Kaleidoscope patterns mean `mirror: true` on strong shapes; make the texture tile instead.
- Something has to pass right by the lens every second or so. Without it no distance is felt.
- `Film.fast` at least 3 in such scenes, 10 in joins: near things move over 100 px a frame.

## 3. Scenes are joined by things

polet-hard, join by join, with its beat:

| From | Thing | To | How here |
|---|---|---|---|
| felt with tulips | the ring woven in the felt is a shanyrak | sky | `through`, round |
| sky, eagle | the eagle covers us, the sky shrinks into the crown | inside the yurt | `cover`, then `back` |
| yurt, dombra | its door | steppe, brides, riders | `through` |
| riders | their dust, with the herd already running in it as shadows | saiga | `dust` with `ghost` |
| hunter's eagle | its wing goes dark, gold plates fly out | Golden Man | `cover`, `gather` |
| the blow | he bursts, gold turns to snow | leopard | `shatter` |
| the roar | the dark of the throat is the dark of the rock | petroglyphs | `swallow` |
| the sun-headed man | his head is the sun | sky and eagle again | `iris`, the loop |

Write this table for your film first. In distance the thing can stand on the road from the start: the crown hangs far off, a dot, grows as a gate, and we go in. That is stronger than an opening that appears for the join. At the start of `through` its x, y, w must equal what the scene draws at that second.

## 4. Tempo

- Set `Film.bpm` and `Film.first` (second of the first beat). `beat(8)` is the time of the 8th beat, `pulse(t)` is 1 on a beat and dies before the next, `pulse(t, 4)` once a bar.
- Get bpm and beats with `sound.py --bpm song.mp3`; subtract the start of the excerpt.
- On beats: words appear, `CAM.punch(t - beat(n), .4)`, blows, landings, centres of the joins. The strongest join on the drop. Not every beat: a jerk on each one is a tremor. In a loud part one a bar, and one word a bar.
- Between beats everything flows. The stride need not be on the beat, but `rate` can bring `stride(...).T` near one beat, then feet, jolt and music agree.
- Another song: keep the scenes and map time with `rush([[second, place], …])`, points on its beats. Three songs were cut from one journey that way.

## Sound

Song, and under it quiet effects that belong to what is seen:

```bash
python scripts/sound.py film.mp4 out.mp4 --song s.mp3 --start 64.7 \
  --whoosh 2.4,6.1,9 --hit 8 --hoofs 2.6-6:.41:by,9-11:.41:come --cue eagle.mp3@2.4:.35
```

- whoosh: loudest at the centre of a join. Not on every one; three to six in a film.
- hoofs: only while hooves are seen. The stride in seconds is `stride('herd', w).T` or one beat; `come` grows, `go` fades, `by` passes from left to right.
- cue: one or two real recordings (the cry of an eagle, a string, a crowd), CC0 or CC BY from freesound.org, noted in the credits. One real sound does more than ten made ones.
- The result is measured at -14 LUFS with a song. You do not hear it: say so.

## Check against the original

Put the sheet of your film beside `works/barajatr.jpg`. Ask: does something fly past the lens in each scene; is the hero from footage and large; can the thing of each join be named; do the words and jerks fall on beats; does the last frame meet the first?
