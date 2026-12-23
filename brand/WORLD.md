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

## Day and night

The coast exists twice. A person changes it with one key, at any time, and the walk goes on. Neither is a filter on the other.

- **The land is engraved.** Banknotes, sea charts and star maps are drawn with one kind of line. So is this world. By day the lines are cut into it. By night the same lines carry light.
- **By day** surfaces are rich: bands like agate, engraving, inlay, lace, stitching. The sky is quiet, with the great dials barely visible.
- **By night** the universe is close: stars in three depths, a river of light, a ringed world, four great dials, eight star figures. Land and sea are deep blue, never black and never violet. The sea is full of small lights.
- **At night the day is kept inside things.** Drops, doors, pages and the great dial hold daylight. They are the brightest and warmest things on the coast. This is the surreal idea. Use it.
- **Pearls are lamps at night.** Threads, lace and coral glow. Porcelain and chrome are only lit by the moon.
- **A person draws at night.** A braided thread follows the feet.
- **Star figures.** One for each shore. Each brightens for good when its shore wakes.

## Every frame

Any frame, from any place a person can stand, must be good enough for a landing page. That is the test, and `dev/frames.mjs` runs it.

- **Three sizes of detail in every frame.** One giant. Several things the size of a person. Something fine at the size of a hand. An empty middle distance fails.
- **A clear shape.** The giant reads at thumbnail size. Fine detail gathers in one region and leaves another calm for type.
- **Lines build things.** They are ribs, veins, divisions, stitches, routes, orbits. Curves before straight lines. A bundle of parallel straight lines fails, and so does a line that belongs to nothing.
- **Intricate means made with care.** Look at an astrolabe, a banknote, a radiolarian, a lace pattern, a spiral shell. Order at every scale, and one irregular living part. It does not mean many things scattered about.
- **Finance is felt, not shown.** Ledgers, divisions, guilloche, balances, routes and clocks. Never coins, charts, currency signs or candlesticks.

## Laws

1. **Everything drawn is one of our materials.** Pearl, porcelain, chrome, coral, dew, thread, silk, lace, water. Use `matter.js`. A new material needs a reason.
2. **Hard holds soft.** Every new object has a precise part and a living part.
3. **Lines must build something.** Use `engrave.js` for lines on surfaces and `threads()` for lines in space.
4. **Colour comes from the palette.** Neighbours take different colours. Shade keeps its hue. No violet, no black. Dark blue fields belong to the night only. Use the named tones, never a raw hex in a shader.
5. **Coral is the hand.** It appears where a person acts and turns to pearl when it settles.
6. **Pearl is lit from inside.** No mirror, no hard white dots.
7. **Fast answer, slow consequence.** Something responds within 120 ms. The change takes its time.
8. **No game language.** No score, arrow, marker, tutorial, inventory or quest. One short prompt verb. At most one short sentence, once.
9. **No filler.** If an object can be removed and nobody notices, remove it.
10. **Never lose control for long.** A person can always look around, even while carried. They can always leave.
11. **Motion eases.** Nothing starts or stops at full speed. The camera never shakes and never rolls faster than 40 degrees a second.

## Budget

Each shore adds at most 24 draw calls and 150,000 triangles, and no full-screen pass. Instance repeated things. Move them in the vertex shader. Allocate nothing per frame. The whole game stays one HTML file under 1.4 MB.

## Making a surface work in both worlds

Everything is painted for the day, then `air(c,W)` lets night fall on it by multiplying with `dusk`. So:

- `shine(c)` keeps a colour at its day brightness through the night. Wrap whatever should glow: `c=mix(c,shine(c)*.6,night)`. By day it does nothing.
- `here(d,lod)` and `other(d,lod)` are skies seen in a surface. They are already correct in both worlds.
- `kept(d,lod)` is the day, held inside a thing. By day it is the other sky. By night it is daylight.
- `night` runs 0 to 1 in every painted shader. `U.night.value` is the same in JavaScript. It takes six seconds to change, so every value in between has to look right.
- Materials that do not call `air()`, such as `coral` and `threads()`, glow at night by themselves.
- `isolines`, `hair` and `guilloche` in `engrave.js` stay thin at any distance. Never draw a surface line with a fixed world width and no `fwidth`.
