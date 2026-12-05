# Aso Arena
React + Three.js AI spectator fighting game with original fictional Tinubu, Peter Obi, Sowore, Geh Geh, and Portable character art. Political satire; no affiliation or endorsement.

## Run
```sh
npm install
npm run dev
```
Open the Vite URL, choose two fighters or use Pick random, then select Watch Fight. A short face-off introduces the match, followed by automatic combat. Skip Intro jumps to round one.

The game fills the screen. Use the bottom-right pause button, Space or Escape to open the pause menu. Resume, restart, sound, slow motion and fullscreen are available there. The fighter-select sound button shares the same setting, which is saved across page loads. Matches are first to two round wins. Use Run it back for a rematch or Change fighters to return to selection.

## Build
```sh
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
