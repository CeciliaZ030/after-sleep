# The world plan

The standard is Journey, Gris, Inside and Monument Valley. One idea, light, and motion that answers the body. We do not add quantity. We add depth.

## The story, never written on screen

A lullaby came apart. Each shore keeps one part of it asleep. A shore wakes when a person does the one thing that only a body can do there. It stays awake, and it can be seen from every other shore. When all eight are awake, the night can end.

## Four depths for every shore

1. **Far.** One silhouette that makes you walk. It is readable from the lagoon, 100 metres away.
2. **Body.** One thing to do that changes how you move. You climb, ride, shrink, dive or are lifted. It takes 20 to 60 seconds. It is never a puzzle and it cannot be failed.
3. **Near.** One detail that rewards standing still at arm's length. Stitching, engraving, a tiny inhabitant.
4. **Awake.** One change you cause. It is slow, 6 to 12 seconds, and it is permanent. One part of it is visible from everywhere.

## The eight

| Shore | Body | Near | Awake |
|---|---|---|---|
| Terminal | Walk up the wave. Gravity follows the keys until the lagoon hangs behind you like a wall. Every key is a note | Keys keep a coral memory of your steps for a while. The letters you walked can be read back | At the crest, one pearl key. Press it. A wave of light runs down every key, the whole wall breathes, and it never stops |
| Archive | Walk in between the pages. The gap opens for you and becomes a corridor of daylight. Step through a picture and stand inside it | Handwriting in thread along the margins. Perforations that let real light through | The pages let go of small folded birds. They circle over this coast for good |
| Observatory | Step on the moon. It carries you around the great ring, slowly, over the sea | The engraved scale is real, and a hairline shadow moves along it | You bring the moon in front of the evening. An eclipse. The corona stays, and everyone can see it |
| Garden | The closer you come to the drop, the smaller you are. Grass becomes a forest. Then you are inside the drop, and the world is upside down | A dew drop on a stem holds the sky you are standing in, inverted | The drop falls. Where it lands, pearl flowers open outward in a ring until the whole garden is in bloom |
| Exchange | Take hold of a thread. It carries you like a pulse, through the eye of the needle and out over the coast | Threads part around your hand and hum at the pitch of their length | One line reaches out from the eye to every shore that is awake |
| Pool | Climb to the pinched peak and let go. You slide down the inside of the water and fall through it, into the other side | Drops rise and hold tiny suns | The water lifts and stays in the air as a floating lens. Light moves under it |
| Cathedral | Walk the nave and each bay sings as you pass. Pluck the hair and the cloth lifts you, once, to the height of the rose | The lace is really stitched. Pearls are knots, tied where threads agree | The drapes let go and one long veil leaves the vault and moves in the sky like weather |
| Waiting Room | Lie down on the pearl at the end of the walk, and it rises with you | Your reflection is a small coral light | Only when the other seven are awake. The eye opens, and it is morning everywhere |

## The world between

- **The other side.** Under the sea is the second sky. Everything is the same coast at the opposite hour. It is quiet, and lost things are there.
- **The Tide.** One living thing. It is very large, made of thread and pearl, and it swims in the sky at a distance. It comes lower as more shores wake. It is never explained.
- **Weather.** Wind has one direction at a time, and grass, silk, pearls, sand and sound all agree on it.

## Laws

1. **Everything drawn is one of our materials.** Pearl, porcelain, chrome, coral, dew, thread, silk, lace, water. Use `matter.js`. A new material needs a reason.
2. **Hard holds soft.** Every new object has a precise part and a living part.
3. **One thing made of lines per view.** Do not add a second. Do not put lines on surfaces.
4. **Colour comes from the palette.** Neighbours take different colours. Shade keeps its hue. No violet, no navy fields, no black. Use the named tones, never a raw hex in a shader.
5. **Coral is the hand.** It appears where a person acts and turns to pearl when it settles.
6. **Pearl is lit from inside.** No mirror, no hard white dots.
7. **Fast answer, slow consequence.** Something responds within 120 ms. The change takes its time.
8. **No game language.** No score, arrow, marker, tutorial, inventory or quest. One short prompt verb. At most one short sentence, once.
9. **No filler.** If an object can be removed and nobody notices, remove it.
10. **Never lose control for long.** A person can always look around, even while carried. They can always leave.
11. **Motion eases.** Nothing starts or stops at full speed. The camera never shakes and never rolls faster than 40 degrees a second.

## Budget

A frame costs what it costs today. Each life adds at most 12 draw calls near and 3 far, at most 60,000 triangles, and no new full-screen pass. Instance repeated things. Move them in the vertex shader. Allocate nothing per frame. The whole game stays one HTML file under 1.2 MB.
