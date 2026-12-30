# Motion and camera

Flying through distance (`space`), beats and sound: `polet-hard.md`.

## Figures that live
1. Find real footage: one animal or person, whole body in frame, steady camera, side view for running past, front view for an attack. Two full strides are enough.
2. `clip2sheet.py clip.mp4 a/name.webp --from 3.2 --to 4.6 --fps 15 --loop --box 0,.2,1,.9`. It cuts out each frame, picks the pair of moments that match for a loop, keeps heights above the ground, prints the `Film.sheets` line. Add `--drawn` for the painted look of polet-hard. Look at `name.check.jpg`: a missing leg in one frame flickers in the film.
3. Play it at 14-16 frames a second while the film runs at 30. That slightly stepped, print-like motion is part of the look; do not blend frames together (`frameAt` already holds the pose inside one shutter).
4. Feet: `const s = stride('herd', w)`, ground moves `s.speed` px a second. If they slide, change `reach`; it is a guess about the footage, not a measurement. Look at ten neighbouring stills and follow one planted hoof.
5. A group: the same sheet with different phase (`frameAt(name, t, rate, shift)`), size, depth and slightly different rate. Never two in step. One large in front at depth 1, smaller ones at .8-.9 behind, and one passing right by the lens at depth 1.4 now and then.
6. `contact(x, y, w)` under everything that stands. Add dust, spray or snow at the feet when they hit.
7. A clip that is not a loop (a leap, a roar, a blow) plays once by time: `frame = seg(t, a, b) * (n - 1)`. Hold the strongest pose 0.1-0.3 s.
8. Things without footage may move by law, not by hand: petals fall and turn, grass sways, a lamp swings. People and animals may not.

## The camera
It is somebody running, holding, backing away. Pick by what happens:

| Camera | When | In Barajatr |
|---|---|---|
| `CAM.run(u, T)` | beside a moving herd or rider. T is the length of a stride: two jolts a stride, a slow sway, starts too close and settles in a second | saiga herd, 10.6-12.7 s |
| `CAM.flee(u)` | something runs at us: back off, tilt, never quite fast enough | leopard, 20.3-22 s |
| `CAM.punch(u)` | a blow, a landing, a drop: zoom punch and a shake that dies in 1/3 s | sword blow, 18.6 s |
| `CAM.push(u, d)` | a hero stands: slow push while the horizon tilts through level | Golden Man |
| `CAM.hand(u)` | quiet scenes: breath of a hand | player, hunter |

Only the ground may run with the feet. A landscape photo has its mountains in it: clip `scroll` to the part below the horizon and draw the far part on its own, slowly, in the .3 layer.

```js
const w = P(1300, 1000), s = stride('herd', w);
const steppe = t => {
  const c = mix(CAM.run(t, s.T), CAM.punch(t - 1.8, .5));
  seen(c, .3, () => { /* sky, mountains */ });
  seen(c, 1, () => { g.save(); g.beginPath(); g.rect(-W, H * .56, W * 3, H); g.clip(); scroll('steppe', t * s.speed, -H * .4, 3200, H * 1.6); g.restore(); });
  seen(c, 1, () => sprite('herd', frameAt('herd', t), W / 2, H * .9, w));
  seen(c, 1.4, () => sprite('herd', frameAt('herd', t, 1.2, 4), lerp(-W, W * 2, seg(t, 1.2, 2.4)), H * 1.1, w * 1.7));
};
```

- The jolt must match the steps. A shake that has nothing to do with the feet reads as an error.
- Keep the shake in the picture, not in the words: draw words outside `seen`, or at depth .3.
- Leave a margin: with shifts of 40 px and a tilt of .02 the backgrounds need 6-8 % more than the frame on each side.
- The camera carries on through a join: enter with the same direction and speed it left with.
- After two loud scenes give one calm one, or nothing feels loud.
- Shutter: 2-4 samples in fast running scenes, 10 in joins (`Film.fast = t => Math.max(shutter(10)(t), running(t) ? 3 : 1)`).
