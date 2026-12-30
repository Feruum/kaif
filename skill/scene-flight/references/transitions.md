# Transitions

Source: `engine/transitions.js`. `k` runs 0..1 over the join, `A` and `B` draw whole scenes. Times below are in `works/barajatr.mp4`.

## through, back
`{x, y, w, h, round, light, burn, front}` - the opening in A, in frame units, x y its centre. Seen at 1.3 s (felt, ring, sky), 3.3 s (sky shrinks into the crown of the yurt: `back`), 6.6 s (out of the door).
- B fills the opening from the first frame of the join, small and burnt out. A light patch in A at that place before the join (a lit window) prepares it.
- `back` ends on what B itself draws in the opening. If the world outside should stay visible there (a herd through the crown of the yurt), B must draw it: `g.clip()` a circle, draw A through `onto('land', () => A(t))` inside it, then the ring on top. `examples/uige.js`, `roofLayer`, does the whole pull-back that way and is better than plain `back` when the view lives on.
- The zoom is exponential, so it feels even. A is enlarged up to ten times: draw what surrounds the opening as shapes, not as a small bitmap.
- `round: true` for rings. Spokes or a window frame inside the opening go into `front: () => pic(…)`; otherwise they vanish when the join begins.

## passBy
`{pic | draw, size, y, dir, soft, r}` - the seam runs behind the middle of the passing thing. Seen at 9.7 s (rider).
- It must be solid in the middle and taller than the frame there (`size` 1.6-2.2), or the seam shows above it. Tall thin or holed things need `cover` or a denser picture.
- 0.6-0.9 s. Let it be something that already lives in A or B.

## cover
`{pic, size, dir, dark, r}` - sweeps in, fills everything, goes dark, B rises from the dark. Seen at 15.7-16.3 s.
- Needs a picture that is texture to its edges: feathers, fur, cloth, leaves. Best when the same creature was in A a moment before.
- B should begin with light things flying or flaring out of the black.

## dust
`{rgb, light, ghost}` - colour of the cloud = the air of B. Seen at 10.3 s.
- `ghost: () => figuresOfB()` is what makes it: B's figures first appear as shadows inside. Give figures only, no background.
- White-blue for snow, pink for petals, grey-brown for smoke, warm sand for a steppe.

## shatter
`{subject, box, nx, ny, haze, rgb}` - seen at 19.3-20.2 s.
- With `subject` (draws only the hero, inside `box`) the hero bursts and the pieces become the weather of B: gold to snow, glass to rain. Draw A without the hero during the join, or he stands there twice.
- Without it the whole picture breaks. Good on a drop, once per film.
- Precede it with a blow: hold the pose 0.15-0.3 s, `sparks(x, y, since)`, `shake(since)`, then burst.

## gather
`{subject, ground, box, nx, ny, dark}` - pieces become the hero of B. Seen at 16.3-17 s.
- `ground` draws B without the hero. The pieces are bits of the real picture, so the hero locks together exactly.
- After `cover` or `swallow` it can start in the dark of the previous join, as in the starter at 13.4 s.

## swallow
`{x, y, zoom, dark}` - a dark place in A: mouth, eye, pot, sleeve, tunnel. Seen at 22.5-23.2 s (the leopard roars, we go into the throat).
- `dark` carries the tint of the place: a throat is red-black, a night eye blue-black. B then lights up out of it.

## iris
`{x, y, X, Y, r, zoom, rgb}` - x y is a light in A, X Y the same light in B. Seen at 24.9-25.4 s: the sun-headed man of the rock becomes the sun of the first scene.
- Use it to close the loop: B is the first scene again.

## whip
`{dir, gap, ground}` - the camera turns. Seen at 13 s (herd to hunter).
- With `ground(off)` both scenes stand on one land that scrolls once; then A and B draw figures only. Without it the join is a plain slide and looks cheap.

## Retiming to a song
`const place = rush([[0, 0], [2.1, 4], [2.6, 5.2], …])` and `Film.draw = t => ride(place(t))`. Rush through joins, linger on heroes. The shutter must follow: `Film.fast = t => shutter(10)(place(t))`. `examples/barajatr-cuts.js` holds two real maps.

## New joins
Write one when the story offers a better cover than these. Test it at k = 0, .25, .4, .5, .6, .75, 1. At 0 and 1 it must equal A and B exactly, or it jumps.
