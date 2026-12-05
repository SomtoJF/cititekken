import React, { useEffect, useRef } from "react";
import { arenas } from "./arenas/index.js";
import { faceoffTrack } from "./faceoff.js";

export function MusicCredits() {
  const heading = useRef(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <main className="music-credits" aria-labelledby="music-credits-title">
      <a href="#">Back to fighter select</a>
      <h1 id="music-credits-title" ref={heading} tabIndex={-1}>
        Music Credits
      </h1>
      <TrackCredits label="Faceoff music" tracks={[faceoffTrack]} />
      {arenas
        .filter((arena) => arena.soundtracks.length > 0)
        .map((arena) => (
          <TrackCredits
            key={arena.id}
            label={arena.name}
            tracks={arena.soundtracks}
          />
        ))}
    </main>
  );
}

function TrackCredits({ label, tracks }) {
  return (
    <section>
      <h2>{label}</h2>
      <ul>
        {tracks.map((track) => (
          <li key={track.url}>
            <p>
              <cite>{track.title}</cite> by {track.creator} (
              <a href={track.sourceUrl}>{track.sourceName}</a>)
            </p>
            <p>
              Licensed under <a href={track.licenseUrl}>{track.licenseName}</a>.
            </p>
            {track.usage && <p>{track.usage}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
