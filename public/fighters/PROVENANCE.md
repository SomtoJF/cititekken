# Fighter artwork

Created specifically for Aso Arena using OpenAI image generation on 2026-11-22.
These are fictional political-satire depictions, not photographs or licensed Tekken/Street Fighter assets.

## Files
All five combat pose atlases ship as lossless WebP with their original RGBA pixels. The source PNGs and their metadata are preserved in Git history.

- `tinubu/atlas.webp` and `obi/atlas.webp` are 1024 × 1536 RGBA combat pose atlases with a 4 × 4 grid.

All five face-off portraits ship as lossless WebP with the original RGBA pixels. The source PNGs and their metadata are preserved in Git history.

## Art direction
Recognizable older Nigerian political figures interpreted as powerful, realistic-proportioned fighting game characters. Detailed painted skin, muscular anatomy, embroidered clothing, dramatic warm lighting. Tinubu: green fila cap with cream infinity embroidery, round glasses, emerald/gold sleeveless agbada-inspired tunic, dark trousers and leather wraps. Obi: rectangular glasses, close-cropped hair, fitted charcoal senator-style tunic with silver embroidery, wrapped hands and combat boots.

## Frame layout (row-major)
0 guarded stance; 1 alternate stance; 2 jab windup; 3 jab extension;
4 punch recovery; 5 cross windup; 6 cross extension; 7 raised knee;
8 extended side kick; 9 kick recovery; 10 guard; 11 crouching guard;
12 hit recoil; 13 stagger; 14 victory; 15 knockout.

Generated as individual atlas images, followed by an image-generation editing pass requesting alpha-background removal with pose positions and costume detail preserved. Original generated files retained in the Codex generated_images directory. The game loads the self-contained copies here.

## Sowore and Geh Geh

- `sowore/atlas.webp` and `gehgeh/atlas.webp` use the same 1024 × 1536 RGBA layout and frame order. The poses were packed into fixed cells with a shared ground line and transparent gutters.
- `../faceoff/fighters/sowore.webp` and `../faceoff/fighters/gehgeh.webp` are original 1182 × 1330 transparent portraits also used on the roster cards. Sowore's portrait uses transparent side padding to match the existing face-off framing.
- Both characters were generated with the built-in OpenAI ImageGen tool. Public likeness references were used for inspiration. [Sowore in Premium Times](https://opinion.premiumtimesng.com/2019/12/11/omoyele-sowore-portrait-of-a-life-in-protest-by-reuben-abati/), [Geh Geh in Legit.ng](https://www.legit.ng/entertainment/celebrities/1670317-comedian-gehgeh-clears-air-jokes-women-funny-confession/).

### Portrait prompts

Use the shared prompt followed by the brief for the selected fighter. Supply the corresponding photo as image 1 and Tinubu's existing face-off portrait as image 2.

```text
Create an original fictional Aso Arena arcade fighter versus-screen portrait. Reference image 1 is the public figure likeness only; reference image 2 is project art for scale, crop, medium and warm rim light only. One man, 3/4 profile facing right toward the opponent, head fully in frame, from top of head to bottom edge at waist, left-side near shoulder and a guarded fist toward camera. Fill the image across the width and down to the bottom like the style reference, with enough clearance above the head to survive a card crop. Realistic muscular adult proportions, detailed painted 3D-render look, dark luminous skin with natural texture, crisp fabric weave and leather, warm copper rim light, subtle cool fill, confident focused expression. Real transparent background with an isolated clean silhouette. Portrait canvas close to 1182 × 1330. No text, logos, microphones, crowd, borders, ground or backdrop. This is a fictional game costume.
```

**Sowore**

```text
Use the center foreground man in image 1, Omoyele Sowore, for facial likeness. His original arena costume has a vivid burnt-orange unlettered cloth beret, a sleeveless deep indigo waxed-fabric West African tunic with fine copper piping and narrow woven stripes, dark ink trousers, dark leather wrist wraps with copper stitching, and boots.
```

**Geh Geh**

```text
Use image 1's split reference for Geh Geh's facial likeness and glasses. His original arena costume has close-shaved hair, amber-tinted gold-rim aviator-style eyewear, a fitted black-and-cream sleeveless leather track jacket with cream chest panels and bold charcoal shoulders, black trousers, dark wrapped fists, and black boots.
```

### Atlas prompts

Use the shared prompt followed by the brief for the selected fighter. Supply the new portrait as image 1 and Tinubu's atlas as image 2.

```text
Create one game-ready original transparent sprite atlas for Aso Arena. Image 1 is the exact approved character identity and costume; image 2 is a reference only for atlas grid layout, pose scale, detail and side-view camera. A portrait-oriented 1024 × 1536 transparent RGBA canvas. Exactly sixteen distinct full-body sprites, one inside each cell of a strict 4-column by 4-row regular image grid, each cell 256×384. Floor contact in every cell sits at 95% of the cell height. Equal scale throughout: standing sprites occupy about 80% of cell height to allow safe headroom in each row. Ground anchor centered. Right-facing 3/4 side view. Every pose fully inside its own cell with transparent gutters, especially the extended boot and the lying knockout. Scale the knockout within cell with foreshortening. Realistic detailed sculpted fighting-game render, warm highlights and natural texture. No grid lines, shadows, text, UI, numbers, effects, scenery, or background. The exact row-major order, four cells per row:
ROW 1: upright ready guard stance; alternate upright staggered-foot guard; jab windup with elbow pulled back; fast straight jab fully extended horizontally to the right.
ROW 2: arm retracting after jab; coiled cross windup with hips turned; fully extended rightward power cross with torso twisted; isolated rightward raised knee before kick.
ROW 3: fully extended rightward side kick, grounded support leg; side kick retracting with the knee still bent; upright tight high forearm guard; low crouching guard with fists raised.
ROW 4: flinching backward in light hit recoil; strong backwards stagger with arms out; upright victory with a fist raised overhead; character grounded in horizontal supine knockout with a foreshortened perspective, bottom aligned.
```

**Sowore**

```text
Sowore. Keep the clearly visible solid burnt-orange beret in all sixteen cells, indigo sleeveless tunic with narrow copper bands, waist sash, near-black pants, dark wrapped fists, and dark mid-calf fighting boots.
```

**Geh Geh**

```text
Geh Geh. Keep his close-shaved head and amber aviator glasses in all sixteen cells, black sleeveless leather jacket with prominent cream front panels, near-black pants, dark wrapped fists, and black fighting boots.
```

### Geh Geh replacement poses

Image 1 is Geh Geh's portrait. Image 2 is the initial atlas. The first pair supplied the reference for the foreshortened pass below. The foreshortened outputs are packed into frames 3 and 8.

```text
Generate an isolated transparent game sprite pair for Aso Arena, using the exact same face, amber aviator glasses, realistic build, black-and-cream sleeveless leather jacket, trousers and boots as portrait reference 1. Reference 2 is the current sprite sheet; match its character rendering, right-facing three-quarter fighting-game camera, warm lighting, dark hand wraps, and full figure proportions. On one wide landscape transparent canvas, place exactly two separate full-body figures with wide transparent gutters and generous space from all outer edges. Left pose: fully extended rightward straight jab, far arm in guard, bent knees, clear complete fist. Right pose: fully extended rightward waist-high side kick, complete boot, supporting leg planted, hands in guard and complete rear elbow. Equal grounded foot line and character scale. Keep both figures physically separate and fully visible, including hats or hair, elbows, fists, both boots. Pure transparent PNG; no backdrop, shadows, props, words, grid, borders or FX.
```

```text
Edit the two isolated full-body Geh Geh fighters into narrower, perspective-foreshortened poses for 256×384 sprite cells. Keep exact outfit, face, amber glasses, render quality, lighting and original standing figure HEIGHT, with both entire figures visible on transparent alpha. Change the perspective and pose width ONLY: each figure's visible bounds must be at most 72 percent as wide as it is tall. Left: draw the complete jab fist extended diagonally toward screen-right AND toward the camera (seen larger and overlapping the far shoulder), rather than sticking far out horizontally; bring rear foot under his body for a narrower stance. Right: draw the fully extended kick strongly toward camera and slightly right, to foreshorten the leg; emphasize the visible complete boot sole near his far shoulder and keep the rear elbow close. The two figures remain visual right-facing with separate, non-overlapping silhouettes and generous safe blank gutters on all sides. Equal head heights and one grounded foot line. Preserve transparent alpha, no background, shadows, captions, borders, visual effects or labels.
```

## Portable

- `portable/atlas.webp` uses the 1024 × 1536 RGBA layout and the same 16-pose frame order. The generated poses were packed into fixed cells with transparent gutters and a shared ground line. `../faceoff/fighters/portable.webp` is an original 1182 × 1330 transparent portrait shared by the face-off and roster.
- Both assets were created using built-in OpenAI ImageGen. The public photo supplied facial likeness and hair inspiration. The fictional quilted vest, petrol teal panels, orange piping, and wrapped hands were designed for Aso Arena. [Portable visual reference](https://www.thisdaylive.com/2025/02/22/portable-and-his-many-controversies/)

### Portrait prompt

Image 1 is the likeness photo. Image 2 is Tinubu's existing face-off portrait.

```text
Create an original fictional Aso Arena fighter face-off portrait of the Nigerian musician Portable (Habeeb Okikiola). Image 1 is for facial likeness: preserve his recognizable angular face, short pink, mint-green and blond dyed curls in separate patches, subtle cheek tattoos, short mustache and chin beard, and small gold earring. Image 2 is an existing Aso Arena portrait used only for composition, crop and rendering style. Create new costume: sleeveless black quilted leather street-fight vest with petrol teal panels and small orange piping, one short gold chain with no pendant, charcoal hand wraps, and dark trousers. Lean, athletic adult proportions. Warm amber rim lighting with cool front fill, crisp skin texture, realistic detailed painted game art. Three-quarter profile facing right toward opponent with raised guard fist, waist-up, full hairline with slight headroom, elbows and hands inside the portrait where possible, bottom of waist at lower edge. Transparent RGBA background, roughly 1182 × 1330 portrait aspect. One fighter, no text, logos, scenery, lighting glow beyond silhouette or borders.
```

### Atlas prompt

Image 1 is Portable's new portrait. Image 2 is Sowore's existing atlas.

```text
Generate one original combat pose atlas for the fictional Portable fighter in Aso Arena. Image 1 supplies the exact face, multicolored short dyed curls, facial tattoos, black sleeveless quilted vest with petrol teal panels and orange piping, short gold chain and charcoal wraps. Carry this costume through all poses, adding slim dark trousers and black lace-up boots. Image 2 is for cell layout, camera angle and pose gestures only. Match his lean, athletic build, detailed realistic painted materials and warm rim light.
Deliver an actual transparent 1024 × 1536 RGBA PNG, with exactly one complete full-body fighter in each of 16 cells of a clean 4 × 4 grid (256 × 384 cells). Each fighter faces right in the same three-quarter side view. All 16 frames use a fixed camera, the same body scale, and a floor at y=365 within each cell. Center grounded stances with around 320 px of visible height, preserving a clear transparent border in every cell. For extended attacks, foreshorten the limbs slightly toward the camera so silhouettes stay under 240 px wide at the same scale, with the whole fist, elbow, and boot visible. Keep the grounded knockout carefully foreshortened to fit its cell. Transparent background only, with clear transparent gaps between figures. No text, grid marks, shadows, effects or props.
Row 1: ready guarded stance, alternate upright staggered stance, jab windup, fully extended rightward jab.
Row 2: jab recovery, cross windup with hips coiled, rightward cross extension, raised right knee before kick.
Row 3: extended high right-facing side kick with other boot planted, knee retracting after kick, standing high forearm guard, crouching guard.
Row 4: light hit recoil, strong backward stagger, standing victory with a fist overhead, grounded knockout on his back.
```
