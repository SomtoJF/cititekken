---
name: add-soundtrack
description: Adds or replaces Aso Arena faceoff music or arena soundtracks. Use for new tracks, replacement recordings, or soundtrack playlist changes.
---

# Add a soundtrack

1. Verify the specific recording on the creator or rights holder’s primary source. Confirm CC0, public-domain status for the recording, or a CC BY license that permits commercial use. Check both composition and recording rights where they differ.
2. Record the source URL, creator, license name and version, license URL, required credit, and any edits. Include playback changes where relevant. Download from an authorized source. Always encode new or replacement audio to Ogg Opus with FFmpeg before adding it to `public/faceoff/audio/` or `public/scene/audio/`. Use 96 kb/s VBR for stereo music by default and record the conversion in Music Credits.

   ```sh
   ffmpeg -i "source-audio" -map 0:a:0 -c:a libopus -b:a 96k -vbr on -f opus "track.opus"
   ```
3. Update `src/faceoff.js` for faceoff music or the arena’s soundtrack array in `src/arenas/`. Reference the `.opus` file and preserve the intended playlist order.
4. Check the faceoff banner and the fighter-selection Music Credits page against the license terms. Verify the first arena track appears in the banner, all tracks appear in Music Credits, and the source and license links work.
5. Run `npm run build` and `git diff --check`. Play the new recording in-browser and check the transition, pause, mute, and rematch.
