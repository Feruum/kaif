# The look

## Pictures
- **Real things.** Photographs and film frames, cut out and lightly repainted. The user rejected puppets, clip art, drawn animals and anything that looked generated or glued. If a photo is poor, find another; do not draw a replacement.
- **Large.** The hero takes 60-110 % of the frame height. Cropped by the edge is good, a small figure in the middle is not.
- **One in front, many behind.** One sharp hero, the same kind smaller and paler behind (the herd, the riders).
- **Moving creatures need real motion.** Take 8-16 frames of a real clip, cut out each, play them as a loop. Match ground speed to the step, or the feet slide. A still photo that only slides reads as fake.
- Resolution: at least the size it has on screen at its largest, joins included. For a sheet count one cell, not the whole file. Up to 1.5 times too small passes under the print; the figures in `cast/` are at that limit when they fill a full HD frame.
- `cutout.py --paint` for photos of mixed quality: strokes hide the differences. Do not paint faces hard, they lose their likeness.

## Layers
Back to front: sky, light, far clouds, mountains, **word**, middle ground, hero, near things blurred by speed (grass, petals, clouds) at depth 1.5-2. The near layer gives most of the feeling of flight.

Backgrounds should be full: a photographed landscape in parts, an ornament, a wall of windows. Empty gradients look unfinished. If a mountain photo is too narrow, mirror it, but hide the axis of the mirror behind something.

## Colour
Two or three strong colours per world, a different set for the next. Barajatr: red-cream felt, blue sky, red-gold yurt, gold-pink steppe, black-gold hall, violet-teal lake, black-orange rock. Bake light into a cut-out: warm from the light side, dark at the feet, a contact shadow under it.

## Print pass (`Film.print`)
- `clean` - contrast, vignette, fine grain. For rich photographic scenes (nearest to Barajatr, which had no pass).
- `dusk` - duotone violet-coral-cream with halftone. Warm, memory (Uıde).
- `poster` - shifted inks, dots, hard black. For flat colours and stickers (qonaqta).
Give each new film its own: change the three or four colours or the dot. Same pass on two films makes them look like one.

## Truth and rights
- A culture is shown by its own things: check ornament, clothes, breed, place against the photo's description. The user cares about this ("казахстанские, окей?").
- Keep `credits.md`: author, licence, link, "changed". CC BY-SA carries over to the result.
- Do not take photos or video from sites that forbid it, and do not hide a missing author.
