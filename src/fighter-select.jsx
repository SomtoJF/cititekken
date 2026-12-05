import React, { useState } from "react";
import { ArrowRight, Check, Shuffle } from "lucide-react";
import { defaultArena } from "./arenas/index.js";
import { fighterIds, roster } from "./fighters/roster.js";

const sides = ["Left", "Right"];

export function FighterSelect({ picks, onPick, onRandom, onContinue }) {
  const [activeSide, setActiveSide] = useState(0);
  const canStart = picks.every(Boolean) && picks[0] !== picks[1];
  const names = picks.map((id) => (id ? roster[id].profile.name : "Open"));

  function pickFighter(id) {
    const otherSide = 1 - activeSide;
    const otherWillBeEmpty =
      !picks[otherSide] || (!picks[activeSide] && picks[otherSide] === id);
    onPick(activeSide, id);
    if (otherWillBeEmpty) setActiveSide(otherSide);
  }

  return (
    <div className="game fighter-select">
      <div
        className="field-backdrop"
        style={{ "--field-image": `url(${defaultArena.image})` }}
      />
      <main className="selection-content" aria-labelledby="selection-title">
        <h1 id="selection-title">Select fighters</h1>
        <div
          className="selection-slots"
          role="group"
          aria-label="Choose a side to fill"
        >
          {sides.map((side, index) => (
            <button
              key={side}
              className="selection-slot"
              aria-pressed={activeSide === index}
              onClick={() => setActiveSide(index)}
              autoFocus={index === 0 && canStart}
            >
              <span>{side}</span>
              <strong>{names[index]}</strong>
            </button>
          ))}
        </div>
        <p className="selection-status" role="status">
          Left fighter: {names[0]}. Right fighter: {names[1]}. Picking{" "}
          {sides[activeSide].toLowerCase()}.
        </p>
        <ul className="fighter-roster" aria-label="Fighter roster">
          {fighterIds.map((id) => (
            <li key={id}>
              <FighterCard
                profile={roster[id].profile}
                pickedSide={picks.indexOf(id)}
                onPick={() => pickFighter(id)}
              />
            </li>
          ))}
        </ul>
        <div className="selection-actions">
          <button
            className="secondary-action"
            onClick={onRandom}
            disabled={fighterIds.length < 2}
          >
            <Shuffle size={18} /> Pick random
          </button>
          <button
            className="action-button"
            onClick={onContinue}
            disabled={!canStart}
          >
            Select Arena <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      </main>
      <footer className="selection-footer">
        <span>Fictional fights. Political satire.</span>
        <a href="#music-credits">Music Credits</a>
        <a href="terms.html">Terms &amp; Conditions</a>
      </footer>
    </div>
  );
}

function FighterCard({ profile, pickedSide, onPick }) {
  const side = sides[pickedSide];
  return (
    <button
      className="fighter-card"
      data-side={side}
      aria-label={
        side
          ? `${profile.name}, picked for ${side.toLowerCase()}`
          : profile.name
      }
      onClick={onPick}
    >
      <img src={profile.portrait} alt="" />
      {side && (
        <span className="fighter-card-side" aria-hidden="true">
          <Check size={13} /> {side}
        </span>
      )}
      <span className="fighter-card-name">{profile.name}</span>
    </button>
  );
}
