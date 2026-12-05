import React from "react";
import { ArrowLeft, Play } from "lucide-react";
import { arenas } from "./arenas/index.js";

export function ArenaSelect({ ref, active, arenaId, onSelect, onBack, onStart }) {
  function startMatch(event) {
    event.preventDefault();
    if (active) onStart(arenaId);
  }

  return (
    <form
      ref={ref}
      className="selection-panel"
      data-active={active}
      inert={!active}
      onSubmit={startMatch}
    >
      <h1 id="arena-selection-title">Select arena</h1>
      <div className="arena-options" role="radiogroup" aria-label="Arenas">
        {arenas.map((arena) => (
          <label className="arena-option" key={arena.id}>
            <input
              type="radio"
              name="arena"
              value={arena.id}
              checked={arenaId === arena.id}
              onChange={() => onSelect(arena.id)}
            />
            <span className="arena-card">
              <img src={arena.image} alt="" />
              <span>{arena.name}</span>
            </span>
          </label>
        ))}
      </div>
      <div className="selection-actions">
        <button type="button" className="secondary-action" onClick={onBack}>
          <ArrowLeft size={18} aria-hidden="true" /> Back to Fighters
        </button>
        <button type="submit" className="action-button">
          <Play size={18} aria-hidden="true" /> Watch Fight
        </button>
      </div>
    </form>
  );
}
