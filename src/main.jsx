import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Announcer, fightAnnouncement } from "./announcer.js";
import { FighterSelect } from "./fighter-select.jsx";
import { Match } from "./match.jsx";
import { MusicCredits } from "./music-credits.jsx";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "./style.css";

const soundPreference = "aso-arena:sound-enabled";

function readSoundPreference() {
  try {
    return localStorage.getItem(soundPreference) !== "false";
  } catch {
    return true;
  }
}

function App() {
  const [picks, setPicks] = useState(["", ""]);
  const [match, setMatch] = useState(null);
  const [showCredits, setShowCredits] = useState(() => location.hash === "#music-credits");
  const [soundEnabled, setSoundEnabled] = useState(readSoundPreference);
  const [announcer] = useState(() => new Announcer());

  useEffect(() => {
    const onHashChange = () => setShowCredits(location.hash === "#music-credits");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function startMatch(arenaId) {
    announcer.stop();
    if (soundEnabled) {
      announcer.unlock();
      if (announcer.context) announcer.getBuffer(fightAnnouncement);
    }
    const [leftFighterId, rightFighterId] = picks;
    setMatch({ leftFighterId, rightFighterId, arenaId, mode: "spectate" });
  }

  function changeSound(enabled) {
    if (enabled) announcer.unlock();
    else announcer.stop();
    setSoundEnabled(enabled);
    try {
      localStorage.setItem(soundPreference, String(enabled));
    } catch {
      // Keep the in-memory setting if storage is unavailable.
    }
  }

  if (match) {
    return (
      <Match
        config={match}
        announcer={announcer}
        soundEnabled={soundEnabled}
        onSoundChange={changeSound}
        onChangeFighters={() => setMatch(null)}
      />
    );
  }

  if (showCredits) return <MusicCredits />;

  return (
    <FighterSelect
      picks={picks}
      announcer={announcer}
      soundEnabled={soundEnabled}
      onSoundChange={changeSound}
      onChangePicks={setPicks}
      onStart={startMatch}
    />
  );
}

createRoot(document.getElementById("root")).render(<App />);
