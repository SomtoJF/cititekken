# Aso Arena
React + Three.js fighting game with original fictional Tinubu, Peter Obi, Sowore, Geh Geh, and Portable character art. Political satire with no affiliation or endorsement.

## Run
```sh
npm install
npm run dev
```
Open the Vite URL, choose your fighter and the CPU opponent or use Pick random, then select Start Fight. Skip Intro jumps to round one.

Use WASD or the arrow keys to move, jump, and crouch. Press J for Jab, I for Cross, K for Front Kick, and L for Roundhouse. Hold down and press I for Uppercut, or hold toward the opponent and press I for Power Strike. Hold O to block. Press U standing or airborne, or hold down and press U for a crouching special. All three share the cooldown beneath your health bar. Open Move List from pause for attacks, combos and your fighter’s special. Escape returns to pause.

The game fills the screen. Use the bottom-right pause button, Space or Escape to open the pause menu. Resume, restart, sound, slow motion and fullscreen are available there. The fighter-select sound button shares the same setting, which is saved across page loads. Matches are first to two round wins. Use Run it back for a rematch or Change fighters to return to selection.

## Build
```sh
node --test
npm run build
npm run preview
```

## Rendering
Detailed sixteen-pose RGBA fighter atlases are composited with Three.js over a simple illustrated grassland backdrop, with no spectators or buildings. Fighter movement, contact shadows, recoil and hit effects animate live. This is a 2.5D presentation, not rigged 3D character meshes. The face-off uses separately generated close-up portraits matching the fighter costumes. All fonts and artwork are bundled locally.

Combat uses probabilistic rule-based AI (distance, reach, guard, cooldowns, hit reactions), with 60-second rounds. No runtime AI service is required. WebGL is required.

- src/main.jsx: fighter selection and match setup.
- src/match.jsx: HUD, face-off, pause and match-result screens.
- src/arena.js: simulation, round flow and WebGL rendering.
- src/fighters/: shared fighter behavior, character subclasses, and roster.
- public/fighters/PROVENANCE.md and public/scene/PROVENANCE.md: artwork provenance.

## Fighter assets

Store each fighter's combat atlas and name announcement in `public/fighters/<id>/` as `atlas.webp` and `announcement.opus`. Set the `atlas` and `announcement` URLs on the fighter's static profile. Encode announcements with `ffmpeg -i input.mp3 -ac 1 -c:a libopus -b:a 48k announcement.opus`.
