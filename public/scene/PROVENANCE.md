# Scene artwork
Generated for Aso Arena with OpenAI image generation on 2026-11-22.

- grassland.png: original simple empty meadow background. Brief: short muted green grass, distant low hills, soft blue sky, natural afternoon light; no people, buildings, vehicles or props. Replaces the discarded bus-stop artwork at the user’s request.
- versus.png: original close-up face-off artwork, generated with the existing Tinubu and Obi atlases as identity and costume references. The brief specified huge chest-up opposing portraits, emerald/gold versus charcoal/silver costumes, dramatic lighting, central space for the VS label, and no baked-in UI or text.

Original generated files are retained in the Codex generated_images directory. The game ships the current scene and face-off assets. The original `versus.png` was removed from the project.

The current face-off uses two transparent portraits and a shared backdrop under `public/faceoff/`. OpenAI image generation used `versus.png` as the reference for the portraits' costumes and lighting and the backdrop's setting.

## Zuma Rock

`zuma-rock.png` was generated with built-in OpenAI ImageGen. The original Open Field artwork guided the style and framing. [Zuma Rock reference](https://commons.wikimedia.org/wiki/File:Zume_Rock_-_Sunrise.jpg)

### Generation prompt

```text
Use case: stylized-concept
Asset type: opaque 16:9 2.5D fighting-game stage backdrop for Aso Arena
Input image: grassland.png is a style and camera-framing reference for a new illustration.
Scene: Zuma Rock at sunrise in Niger State, Nigeria. Depict the recognizable single broad granite monolith, with a rounded crown, steep flanks and subtle face-like weathering high on its front. A wide, flat short-grass savanna extends from the foreground to the rock.
Style: match the reference's softly painterly, semi-realistic game environment, muted olive and ochre grasses, natural surface texture, soft atmospheric depth and pale blue sky. Use gentle warm side light and pale peach morning haze.
Composition: level, side-on stage view, same ground perspective as the reference. Place the rock centrally in the distance, with its crown and characteristic face readable in a narrow center crop. Keep distant hills low and secondary. The lower 60 percent of the frame is open, level, low-detail short grass for live fighter sprites and contact shadows. Preserve tonal separation for dark green and charcoal fighters.
Constraints: one continuous landscape. Empty foreground and background, free of people, fighters, buildings, roads, props, text, logos, HUD and baked-in effects.
```

### Refinement prompt

```text
Use case: precise-object-edit
Asset type: opaque 16:9 fighting-game background for Aso Arena
Input image: the generated Zuma Rock sunrise landscape is the edit target.
Refine only the exposed granite surface. Replace the sculptural human face in the center with natural continuous gray-brown granite, uneven mineral streaks, subtle erosion grooves and irregular shadowed depressions. The markings should look geological at a glance and only faintly suggest a face on closer inspection. Preserve the broad rounded summit, steep flanks, scale, centered placement, distant shrub line, soft sunrise lighting, painterly style and empty short-grass foreground exactly. Keep the same 16:9 framing.
```

## Lagos Marina and Computer Village

Both backdrops were generated with built-in OpenAI ImageGen using the approved Zuma Rock backdrop as a style and framing reference.

### Lagos Marina generation prompt

[LagFerry Marina terminal reference](https://lagferry.gov.ng/our-terminals/)

```text
Use case: stylized-concept. Create a new opaque 16:9 static 2.5D arena backdrop illustration for Aso Arena. Image 1 is the approved Zuma Rock stage, a reference for art style, horizontal stage geometry, and foreground detail. Match its softly painterly semi-realistic rendering, natural materials, muted color, and soft atmospheric depth. Use a side-on, nearly level camera. An uninterrupted, evenly lit, low-detail combat surface fills the lower 55 percent from edge to edge and remains clear for dark green and charcoal fighter sprites. Set all visual landmarks behind that floor and place a distinctive cue within the center quarter so it survives a narrow portrait center crop. No fighters, people, crowds, HUD, logos, or watermark.
Scene: Lagos Marina, Lagos Island, Nigeria, just after sunset in blue hour. Use a broad, empty concrete waterfront promenade as the combat floor, gently lit from the waterfront and sky. Beyond a low quay edge, a passenger ferry with warm cabin windows crosses the Lagos Lagoon. The waterfront curves toward the Marina skyline with a mix of Lagos Island office towers and shorter masonry buildings, amber windows reflecting softly in the water. Frame a ferry and part of the skyline near center. Deep slate blue, dusty indigo and amber, with a clear midtone foreground and soft reflections. Show a grounded Lagos waterfront with modest ferry infrastructure. Keep bollards, railings, and street furniture outside the combat floor.
```

### Computer Village generation prompt

[Otigba Street electronics shop reference](https://uphixgadgets.com/)

```text
Use case: stylized-concept. Create a new opaque 16:9 static 2.5D arena backdrop illustration for Aso Arena. Image 1 is the approved Zuma Rock stage, a reference for art style, horizontal stage geometry, and foreground detail. Match its softly painterly semi-realistic rendering, natural materials, muted color, and soft atmospheric depth. Use a side-on, nearly level camera. An uninterrupted, evenly lit, low-detail combat surface fills the lower 55 percent from edge to edge and remains clear for dark green and charcoal fighter sprites. Set all visual landmarks behind that floor and place a distinctive cue within the center quarter so it survives a narrow portrait center crop. No fighters, people, crowds, HUD, logos, or watermark.
Scene: an Otigba Street-inspired section of Computer Village in Ikeja, Lagos, in warm late-afternoon light. Look side-on across an empty paved street toward a continuous row of compact electronics and phone-repair shops in low-rise concrete commercial buildings. Show overlapping faded awnings, louvered windows, window AC units, and restrained overhead power lines. Set modest displays of boxed phones, refurbished laptops and coiled cables behind shop thresholds. Center an electronics storefront under a muted blue awning. Use only a few small generic storefront words where helpful, such as PHONE REPAIRS, with no real brands. Warm dusty neutrals, faded cyan and muted red accents, gentle light across the whole asphalt floor. Keep vehicles, merchandise, and sidewalk fixtures off the road.
```
