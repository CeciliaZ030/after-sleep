# Two Skies

A visual grammar derived from After Sleep, Phase III. It extends the approved direction, Orbital Romanticism × Humanist Futurism. "Human intent. Machine precision."

## The idea

Every place holds two hours. One is above you. The other is in every surface. The machine keeps the second sky. The hand is the only thing that can join them.

In the game this is literal. Eight shores are eight hours, from 23:12 to 06:12. Water, pearls, glass and chrome reflect the hour of the opposite shore. When six voices agree in the Choir, or the lullaby is remembered, the reflection shows the true sky for the first time.

In the product it is a structure. What you asked for is above the line. What the system will do is below it. A good transaction is the moment both halves match.

## Eight rules

1. **One seam.** A composition has one horizon. Two states meet there. If there are two seams, there are two compositions.
2. **Hard holds soft.** A precise structure carries something soft and alive. Pearl in fine rings. Cloth in a geometric vault. Either one alone is incomplete.
3. **One thing made of lines.** A line must build the object. It is never added to a surface as decoration. Everything around that object stays quiet, and land gets its shape from light.
4. **Colour is a place.** Cyan, blush, coral and pearl fill whole scenes. Dark blue is for shade, text and fine edges. It is never the ground of a page or a sky. Neighbours never share a colour: sky, land, water and object each take a different one.
5. **Coral can fill a scene, but only one coral thing can be pressed.** In a product, coral marks the one action. When it is settled, coral becomes pearl.
6. **Light comes from inside.** Pearl has no mirror and no hard white dots. Milk, sea green, rose, apricot and steel sit in layers without edges, inside a warm rim.
7. **The machine is slow. The hand is quick.** Response starts at once. Consequence arrives in its own time. Rings in the sand appear only where a person walks.
8. **A place wakes when a body does something.** It is one thing: climb, step in, hold still, let go, lie down. The answer is slow, it is permanent, and every other place can see it.

Film grain is part of every picture. It is not used in product UI.

## Six primitives, six verbs

| Primitive | Verb | In the game | In the product |
|---|---|---|---|
| Pearl | settles | Two satellites close into a pair | A confirmed result. Calm, final, inspectable |
| Thread | carries | Straight lines agree on a curve | A route or a stream. Pulses move only while work moves |
| Orbit | measures | Three rings turn into one plane | Simulation and checks. Aligned means verified |
| Veil | permits | The cloth lifts and shows the pearl behind | Consent. The outcome is visible, dimly, before permission |
| Ripple | answers | One drop, one set of rings | Acknowledgement of an input at the place of input |
| Horizon | joins | The water stops disagreeing with the sky | Before and after. Intent and outcome as two halves |

Use one primitive per surface. The verb is the reason to use it. A Veil that never lifts is decoration.

## Motion

| Token | Value | Use |
|---|---|---|
| `touch` | 120 ms, ease-out | First response, coral, at the point of contact |
| `ripple` | 620 ms, exponential decay | The acknowledgement travels outward and fades |
| `settle` | 1700 ms, exponential approach | Coral becomes pearl, rings align, veils lift |
| `seam` | 1550 ms, smoothstep | One view parts along its horizon and the next is behind it |
| `tide` | 8 to 19 s | Ambient machine motion. Never faster |
| Reduced motion | seam 350 ms, no light persistence | Order and meaning are kept |

Light persists and darkness never smears. A moving highlight leaves a short phosphor trail. Shadows stay clean, so text and edges stay readable.

## Colour

Tokens are in `tokens.json`. Names are roles before they are hexes. The film grade is inverted for each colour, so a hex named in the source is the hex on the screen.

Three rules keep the palette clear without making it loud.

- **Objects keep their hue in shade.** Shade gets deeper. It does not turn everything blue or grey.
- **Distance softens contrast, not colour.** Haze is thin, so a far object is still its own colour.
- **No violet.** Blue and blush meet through pearl. Lilac is what appears when they mix by accident.

The proportion is set by the hour and not by a fixed law. The film measures 44% blue, 52% warm and neutral, 0% dark and 4% coral. Almost all of the blue is mid blue or cyan.

## What crosses into product, and what does not

| Crosses | Stays in showcase surfaces |
|---|---|
| Coral only at the point of action | Giant objects, lace, water |
| Coral to pearl when settled | Grain, halation, light persistence |
| Above and below one line for intent and outcome | The two skies as pictures |
| Blue shade, pearl light in elevation and focus | Reflections and refraction |
| Touch, ripple and settle timings | The full-screen seam, except between major views |

Inline chat components keep their structure and density. The grammar appears there as timing, colour role and one line. It does not appear as illustration. The logo mark is never altered.

## Retail to pro

Disclosure moves downward through the seam. The top half never changes size or position.

1. **Retail.** Above: the intent in one sentence. Below: the outcome in one sentence.
2. **Curious.** The lower half opens to route, cost and limits.
3. **Pro.** The lower half opens again to calls, simulation and raw data.

A person can stop at any depth and still be able to act. The coral point stays in the same place at every depth.

## Asset guidance

Eight stills are in `stills/` and six loops are in `loops/`. All are rendered by the game, with no outside imagery.

- **Stills.** Prefer Director presets 1 to 8, or a frame of The night. Keep the horizon between 38% and 62% of the height. Leave the upper third quiet for type.
- **Type on image.** PT Serif Italic for a place or a feeling. Geist for an instruction. Geist Mono for an hour, an amount or an index.
- **Loops.** Three to six seconds. One verb each. The supplied loops run from rest to complete, so fade or hold between repeats.
- **Cropping.** Crop the giant. Never crop the coral point.
- **Do not.** No striped suns, neon tubes, magenta gradients or coin imagery. No second accent. No glow without a source.

## Reuse

| Module | What it gives you |
|---|---|
| `sky.js` | The analytic sky, nine hours, grade inversion `ink(hex)`, and the two-sky blend |
| `matter.js` | Pearl, chrome, porcelain, coral, dew, thread, silk, lace, doily, water skin and door |
| `atelier.js` | The six primitives at human size with their completed states |
| `places.js` | Eight compositions, one primitive each |

`threads()` draws hairlines that keep a stable width at any distance or resolution. `lace()` accepts any parametric surface. `door()` shows a chosen hour through any shape.
