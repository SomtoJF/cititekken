# Aso Arena design

## Current direction
A viewport-filling fighting game with keyboard controls for Player 1 and a CPU opponent. Combat shows health, fighter names, the round timer, win markers, and a pause button. The pause menu opens a separate Move List with controls, combos and the selected fighter’s special.

## Location
Simple empty grassland, requested in the latest user correction. Soft green meadow, distant rolling hills, and natural daylight. No crowd, bus stop, buildings, or props. Static illustrated backdrop with Three.js fighter sprites, contact shadows and live impact particles composited over it.

## Characters
Retain the detailed fighter artwork the user approved: emerald/gold sleeveless agbada and fila for Tinubu; charcoal/silver senator tunic and wrapped hands for Obi. Sixteen painted cells per fighter drive 120 timed combat poses plus three casting sequences. 2.5D characters rather than fully rigged 3D meshes.

Sowore wears an orange beret and indigo with copper trim. Geh Geh wears amber-tinted glasses and a black-and-cream sleeveless jacket. Portable has multicolored curls and a black quilted vest with petrol teal panels and orange piping. Fighter select uses the same portraits as the face-off.

## Match flow
A 3.8-second close-up face-off between the selected fighters opens each match, followed by Round 1 / Fight. Intro is skippable. Subsequent rounds go directly to the round call. The face-off references the user's fighting-game VS-screen example in composition, with original generated portraits. The menu uses a dimmed, softly blurred live stage and a focused Resume/Restart panel. Sound, slow motion and fullscreen settings live in this pause menu. Space and Escape toggle pause. No navigation or website footer during matches.

## Typography and colors
Locally bundled Barlow for controls; Barlow Condensed for fighter names, timer, VS and round calls. Warm cream/gold text, green versus amber health, strong dark contrast over the stage. Mobile uses a compact HUD and contains both portraits during the face-off; the game never scrolls.
