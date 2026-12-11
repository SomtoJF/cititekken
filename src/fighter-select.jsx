import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, Check, Shuffle, Volume2, VolumeX } from "lucide-react";
import { fightAnnouncement } from "./announcer.js";
import { ArenaSelect } from "./arena-select.jsx";
import { defaultArena } from "./arenas/index.js";
import { fighterIds, roster } from "./fighters/roster.js";
import { Kbd, KbdGroup } from "./components/ui/kbd.jsx";

const sides = ["P1", "CPU"];
const rosterColumns = 3;

export function FighterSelect({
  picks, onChangePicks, onStart, announcer, soundEnabled, onSoundChange,
}) {
  const [selectingArena, setSelectingArena] = useState(false);
  const [arenaId, setArenaId] = useState(defaultArena.id);
  const [cursor, setCursor] = useState(() => fighterIds.find((id) => !picks.includes(id)));
  const fighterPanel = useRef(null);
  const arenaPanel = useRef(null);
  const continueButton = useRef(null);
  const activeSide = picks.findIndex((id) => !id);
  const canStart = activeSide === -1;

  useEffect(() => {
    announcer.preload([
      ...fighterIds.map((id) => roster[id].profile.announcement),
      fightAnnouncement,
    ]);
    return () => announcer.stop();
  }, [announcer]);

  function announce(ids) {
    if (!soundEnabled) return;
    announcer.unlock();
    announcer.enqueue(ids.map((id) => roster[id].profile.announcement));
  }

  function focusCard(id) {
    fighterPanel.current
      ?.querySelector(`[data-fighter="${id}"]`)
      ?.focus({ preventScroll: true });
  }

  useLayoutEffect(() => {
    if (selectingArena) {
      arenaPanel.current?.querySelector("input:checked")?.focus({ preventScroll: true });
    } else if (canStart) {
      continueButton.current?.focus({ preventScroll: true });
    } else {
      fighterPanel.current
        ?.querySelector('[data-preview="true"]')
        ?.focus({ preventScroll: true });
    }
  }, [selectingArena, activeSide, canStart]);

  function lockFighter(id) {
    if (!id || canStart || picks.includes(id)) return;
    const next = [...picks];
    next[activeSide] = id;
    onChangePicks(next);
    announce([id]);
    if (activeSide === 0) {
      const index = fighterIds.indexOf(id);
      setCursor(fighterIds[(index + 1) % fighterIds.length]);
    }
  }

  function undoPick() {
    const side = canStart ? 1 : activeSide - 1;
    if (side < 0) return;
    announcer.stop();
    const next = [...picks];
    setCursor(next[side]);
    next[side] = "";
    onChangePicks(next);
  }

  function pickRandom() {
    const left = fighterIds[Math.floor(Math.random() * fighterIds.length)];
    const remaining = fighterIds.filter((id) => id !== left);
    const right = remaining[Math.floor(Math.random() * remaining.length)];
    onChangePicks([left, right]);
    announcer.stop();
    announce([left, right]);
  }

  function continueToArena() {
    announcer.stop();
    setSelectingArena(true);
  }

  useEffect(() => {
    function handleKey(event) {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (event.repeat) return;
        if (selectingArena) setSelectingArena(false);
        else undoPick();
        return;
      }

      if (event.key === "Enter") {
        if (event.repeat) {
          event.preventDefault();
          return;
        }
        const control = event.target instanceof Element && event.target.closest("a, button");
        if (control && !control.matches("[data-fighter]")) return;
        event.preventDefault();
        if (selectingArena) onStart(arenaId);
        else if (canStart) continueToArena();
        else lockFighter(cursor);
        return;
      }

      if (!selectingArena && !canStart && event.key.startsWith("Arrow")) {
        event.preventDefault();
        const next = moveCursor(cursor, picks, event.key);
        setCursor(next);
        focusCard(next);
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  return (
    <div className="game fighter-select">
      <div className="field-backdrop" aria-hidden="true" />
      <main
        className="selection-content"
        aria-labelledby={selectingArena ? "arena-selection-title" : "fighter-selection-title"}
      >
        <p className="selection-status" role="status">
          {picks.map((id, index) => `${sides[index]}: ${id ? roster[id].profile.name : "Open"}. `)}
          {!selectingArena && (canStart ? "Both fighters locked." : `Picking ${sides[activeSide]}.`)}
        </p>
        {sides.map((side, index) => (
          <FighterPortrait
            key={side}
            side={side}
            profile={roster[picks[index] || (index === activeSide ? cursor : "")]?.profile}
          />
        ))}
        <div className="selection-panels">
          <section
            ref={fighterPanel}
            className="selection-panel"
            data-active={!selectingArena}
            inert={selectingArena}
          >
            <h1 id="fighter-selection-title">Select fighters</h1>
            <ul className="fighter-roster" aria-label="Fighter roster">
              {fighterIds.map((id) => {
                const pickedSide = picks.indexOf(id);
                const preview = !canStart && pickedSide === -1 && cursor === id;
                return (
                  <li key={id}>
                    <FighterCard
                      profile={roster[id].profile}
                      side={sides[preview ? activeSide : pickedSide]}
                      locked={pickedSide !== -1}
                      preview={preview}
                      disabled={canStart || pickedSide !== -1}
                      onFocus={() => setCursor(id)}
                      onPick={() => lockFighter(id)}
                    />
                  </li>
                );
              })}
            </ul>
            <div className="selection-actions">
              <button
                type="button"
                className="secondary-action"
                aria-label={soundEnabled ? "Mute sound" : "Enable sound"}
                title={soundEnabled ? "Mute sound" : "Enable sound"}
                onClick={() => onSoundChange(!soundEnabled)}
              >
                {soundEnabled ? <Volume2 size={19} aria-hidden="true" /> : <VolumeX size={19} aria-hidden="true" />}
              </button>
              <button className="secondary-action" onClick={pickRandom} disabled={fighterIds.length < 2}>
                <Shuffle size={18} aria-hidden="true" /> Pick random
              </button>
              <button
                ref={continueButton}
                className="action-button"
                onClick={continueToArena}
                disabled={!canStart}
              >
                Select Arena <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </section>
          <ArenaSelect
            ref={arenaPanel}
            active={selectingArena}
            arenaId={arenaId}
            onSelect={setArenaId}
            onBack={() => setSelectingArena(false)}
            onStart={onStart}
          />
        </div>
      </main>
      <footer className="selection-footer">
        <SelectionKeys
          arrowLabel={selectingArena ? "Choose arena" : "Move"}
          enterLabel={selectingArena ? "Start fight" : canStart ? "Select arena" : "Lock in"}
          escapeLabel={selectingArena ? "Back" : "Undo"}
        />
        <div className="selection-legal">
          <span>Fictional fights. Political satire.</span>
          <a href="#music-credits">Music Credits</a>
          <a href="terms.html">Terms &amp; Conditions</a>
        </div>
      </footer>
    </div>
  );
}

function moveCursor(cursor, picks, key) {
  const index = fighterIds.indexOf(cursor);
  const column = index % rosterColumns;
  if (key === "ArrowLeft" || key === "ArrowRight") {
    const direction = key === "ArrowLeft" ? -1 : 1;
    for (let step = 1; step < fighterIds.length; step++) {
      const next = (index + direction * step + fighterIds.length) % fighterIds.length;
      if (!picks.includes(fighterIds[next])) return fighterIds[next];
    }
    return cursor;
  }

  const row = Math.floor(index / rosterColumns);
  const direction = key === "ArrowUp" ? -1 : 1;
  for (let start = (row + direction) * rosterColumns;
    start >= 0 && start < fighterIds.length;
    start += direction * rosterColumns) {
    const candidates = fighterIds.slice(start, start + rosterColumns);
    const nearest = candidates
      .map((id, col) => ({ id, distance: Math.abs(col - column) }))
      .filter(({ id }) => !picks.includes(id))
      .sort((first, second) => first.distance - second.distance)[0];
    if (nearest) return nearest.id;
  }
  return cursor;
}

function FighterPortrait({ side, profile }) {
  return (
    <div className="fighter-portrait" data-side={side} aria-hidden="true">
      {profile && <img src={profile.portrait} alt="" />}
      <div className="fighter-portrait-label">
        <span>{side}</span>
        <strong>{profile?.name ?? "Open"}</strong>
      </div>
    </div>
  );
}

function FighterCard({ profile, side, locked, preview, disabled, onFocus, onPick }) {
  return (
    <button
      type="button"
      className="fighter-card"
      data-fighter={profile.id}
      data-side={side}
      data-locked={locked}
      data-preview={preview}
      aria-label={side ? `${profile.name}, ${side}${locked ? " locked" : " preview"}` : profile.name}
      disabled={disabled}
      tabIndex={preview ? 0 : -1}
      onFocus={onFocus}
      onClick={onPick}
    >
      <img src={profile.portrait} alt="" />
      {side && (
        <span className="fighter-card-side" aria-hidden="true">
          {locked && <Check size={12} />} {side}
        </span>
      )}
      <span className="fighter-card-name">{profile.name}</span>
    </button>
  );
}

function SelectionKeys({ arrowLabel, enterLabel, escapeLabel }) {
  return (
    <ul className="selection-keys" aria-label="Keyboard controls">
      <li>
        <KbdGroup aria-label="Arrow keys">
          <Kbd aria-hidden="true">←</Kbd><Kbd aria-hidden="true">↑</Kbd>
          <Kbd aria-hidden="true">↓</Kbd><Kbd aria-hidden="true">→</Kbd>
        </KbdGroup>
        {arrowLabel}
      </li>
      <li><Kbd>Enter</Kbd> {enterLabel}</li>
      <li><Kbd>Esc</Kbd> {escapeLabel}</li>
    </ul>
  );
}
