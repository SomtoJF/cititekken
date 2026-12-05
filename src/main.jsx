import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { FighterSelect } from "./fighter-select.jsx";
import { Match } from "./match.jsx";
import { MusicCredits } from "./music-credits.jsx";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "./style.css";

function App() {
  const [picks, setPicks] = useState(["", ""]);
  const [match, setMatch] = useState(null);
  const [showCredits, setShowCredits] = useState(() => location.hash === "#music-credits");

  useEffect(() => {
    const onHashChange = () => setShowCredits(location.hash === "#music-credits");
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function startMatch(arenaId) {
    const [leftFighterId, rightFighterId] = picks;
    setMatch({ leftFighterId, rightFighterId, arenaId, mode: "spectate" });
  }

  if (match) {
    return <Match config={match} onChangeFighters={() => setMatch(null)} />;
  }

  if (showCredits) return <MusicCredits />;

  return (
    <FighterSelect
      picks={picks}
      onChangePicks={setPicks}
      onStart={startMatch}
    />
  );
}

createRoot(document.getElementById("root")).render(<App />);
