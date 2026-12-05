---
name: add-fighter
description: Add an Aso Arena fighter. Use for roster additions, fighter face-off portraits, combat pose atlases, movesets, or Fighter subclasses in this repository.
---

# Add an Aso Arena fighter

## Design

Read [DESIGN.md](../../../DESIGN.md) and [PRODUCT.md](../../../PRODUCT.md) first from the repo root. Inspect the existing Tinubu and Obi portraits in `public/faceoff/fighters/`, atlases and announcements in `public/fighters/<id>/`, and subclasses in `src/fighters/characters/`. Match the detailed 2.5D style, warm lighting, proportions, and fabric detail. Keep depictions fictional and use original imagery. For unfamiliar public figures, look up reliable public photos, verify the subject, and use them as likeness references.

Choose a stable lowercase ID, display name, short name, title, distinctive silhouette, and one costume for both assets. Keep source images out of the game assets.

## Generate the artwork

1. Use ImageGen to create one transparent source PNG. Ship it as `public/faceoff/fighters/<id>.webp` with `cwebp -z 9 -exact -metadata icc source.png -o public/faceoff/fighters/<id>.webp`. Match the nearly square portrait proportions (existing canvases are 1182 × 1330). Show a three-quarter, right-facing, waist-up fighter with the entire head visible and warm rim lighting. Leave the background transparent. The game mirrors the right portrait, and fighter select crops the same image inside a card. Inspect both crops.
2. Use the approved portrait as the atlas identity and costume reference. Generate a transparent 1024 × 1536 PNG with 4 × 4 fixed 256 × 384 cells, then encode it as lossless WebP at `public/fighters/<id>/atlas.webp`. Use the same right-facing full-body camera, costume, scale, and ground anchor in every cell. Keep the floor line 95% down each cell (about pixel 365 from the top); leave transparent gutters around fists, boots, and headwear. Keep text, grid lines, shadows, borders, props, and scenery out of the atlas.
3. Inspect the atlas one cell at a time. Confirm real alpha, every pose, consistent facing, a stable pivot, and clear gaps at cell boundaries. If a generated sheet drifts, regenerate the affected poses against the same portrait and pack them into exact cells with transparent padding. Preserve aspect ratio. Check the grounded foot across attack transitions and the whole silhouette in knockout.
4. Encode the fighter’s name recording as mono Opus with `ffmpeg -i input.mp3 -ac 1 -c:a libopus -b:a 48k public/fighters/<id>/announcement.opus`.
5. Record the final assets, generation prompts or prompt set, and likeness references in `public/fighters/PROVENANCE.md`.

| Row | Frames in order |
| --- | --- |
| 1 | 0 guarded stance, 1 alternate stance, 2 jab windup, 3 jab extension |
| 2 | 4 punch recovery, 5 cross windup, 6 cross extension, 7 raised knee |
| 3 | 8 extended side kick, 9 kick recovery, 10 guard, 11 crouching guard |
| 4 | 12 hit recoil, 13 stagger, 14 victory, 15 grounded knockout |

## Implement and verify

- Add `src/fighters/characters/<id>.js` extending `Fighter`. Set the static profile fields `id`, `name`, `shortName`, `title`, `portrait`, `atlas`, `announcement`, `avatarTop`, and `atlasDirection` (1 for right-facing). Tune `avatarTop` by inspecting the HUD. Keep the default frame bounds for a correctly packed sheet.
- Return `exhibitionMoves` from the subclass's `moveset` getter by default. If a custom moveset is requested, derive its data from `src/fighters/moves.js`. Map each move's pose keyframes to the generated frames and verify damage, reach, timing, lunge, and impact behavior. Reuse the base combat methods.
- Register the class in `src/fighters/roster.js`. Start one match on each side. Check the roster, face-off, HUD crop, grounded stance, attacks, block, hit, victory, knockout, result names, and transparent edges. Test mouse, keyboard, and random selection. Confirm each name plays once, random picks differ, and mute persists after reload. Run `npm run build` and `git diff --check`.
