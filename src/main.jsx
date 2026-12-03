import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { ArenaSelect } from "./arena-select.jsx";
import { FighterSelect } from "./fighter-select.jsx";
import { fighterIds } from "./fighters/roster.js";
import { Match } from "./match.jsx";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow-condensed/500.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "./style.css";

function App() {
  const [picks, setPicks] = useState(["", ""]);
  const [selectingArena, setSelectingArena] = useState(false);
  const [match, setMatch] = useState(null);

  function pickFighter(slot, id) {
    setPicks((previous) => {
      const next = [...previous];
      const opposite = 1 - slot;
      if (id && id === previous[opposite]) next[opposite] = previous[slot];
      next[slot] = id;
      return next;
    });
  }

  function pickRandom() {
    if (fighterIds.length < 2) return;
    const left = fighterIds[Math.floor(Math.random() * fighterIds.length)];
    const remaining = fighterIds.filter((id) => id !== left);
    const right = remaining[Math.floor(Math.random() * remaining.length)];
    setPicks([left, right]);
  }

  function startMatch(arenaId) {
    const [leftFighterId, rightFighterId] = picks;
    setSelectingArena(false);
    setMatch({ leftFighterId, rightFighterId, arenaId, mode: "spectate" });
  }

  if (match) {
    return <Match config={match} onChangeFighters={() => setMatch(null)} />;
  }

  if (selectingArena) {
    return (
      <ArenaSelect onBack={() => setSelectingArena(false)} onStart={startMatch} />
    );
  }

  return (
    <FighterSelect
      picks={picks}
      onPick={pickFighter}
      onRandom={pickRandom}
      onContinue={() => setSelectingArena(true)}
    />
  );
}

createRoot(document.getElementById("root")).render(<App />);
