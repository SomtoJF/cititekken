import React, { useState } from "react";
import { ArrowLeft, Play } from "lucide-react";
import { arenas, defaultArena } from "./arenas/index.js";

export function ArenaSelect({ onBack, onStart }) {
  const [selected, setSelected] = useState(defaultArena);

  function startMatch(event) {
    event.preventDefault();
    onStart(selected.id);
  }

  return (
    <main className="game arena-select" aria-labelledby="arena-selection-title">
      <div
        className="field-backdrop"
        style={{ "--field-image": `url(${selected.image})` }}
        aria-hidden="true"
      />
      <form className="selection-content" onSubmit={startMatch}>
        <h1 id="arena-selection-title">Select arena</h1>
        <div className="arena-controls">
          <div className="arena-options" role="radiogroup" aria-label="Arenas">
            {arenas.map((arena) => (
              <label className="arena-option" key={arena.id}>
                <input
                  type="radio"
                  name="arena"
                  value={arena.id}
                  checked={selected.id === arena.id}
                  onChange={() => setSelected(arena)}
                  autoFocus={arena === defaultArena}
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
        </div>
      </form>
    </main>
  );
}
