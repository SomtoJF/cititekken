import React, { useEffect, useRef } from "react";
import { arenas } from "./arenas/index.js";
import { faceoffTrack } from "./faceoff.js";

export function MusicCredits() {
  const heading = useRef(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <main
      className="mx-auto max-h-dvh max-w-2xl overflow-auto px-5 py-[clamp(24px,7vw,64px)] leading-normal"
      aria-labelledby="music-credits-title"
    >
      <a className="text-(--gold) underline-offset-[0.2em]" href="#">
        Back to fighter select
      </a>
      <h1
        id="music-credits-title"
        className="my-5 font-display text-[clamp(36px,8vw,56px)]/none font-extrabold"
        ref={heading}
        tabIndex={-1}
      >
        Music Credits
      </h1>
      <div className="space-y-6">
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
      </div>
    </main>
  );
}

function TrackCredits({ label, tracks }) {
  return (
    <section>
      <h2 className="mt-0 mb-2 text-lg/[1.5]">{label}</h2>
      <ul className="m-0 list-none space-y-6 p-0">
        {tracks.map((track) => (
          <li key={track.url}>
            <p className="m-0">
              <cite>{track.title}</cite> by {track.creator} (
              <a
                className="text-(--gold) underline-offset-[0.2em]"
                href={track.sourceUrl}
              >
                {track.sourceName}
              </a>
              )
            </p>
            <p className="m-0">
              Licensed under{" "}
              <a
                className="text-(--gold) underline-offset-[0.2em]"
                href={track.licenseUrl}
              >
                {track.licenseName}
              </a>
              .
            </p>
            {track.usage && <p className="m-0">{track.usage}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
