import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize,
  X,
} from "lucide-react";
import { Arena } from "./arena.js";
import { getArena } from "./arenas/index.js";
import { faceoffBackground, faceoffDuration, faceoffTrack } from "./faceoff.js";
import { roster } from "./fighters/roster.js";

const initialFight = {
  hp: [100, 100],
  wins: [0, 0],
  round: 1,
  time: 60,
  phase: "loading",
  banner: "",
  move: ["READY", "READY"],
};
export function Match({ config, onChangeFighters }) {
  const arena = getArena(config.arenaId);
  const left = roster[config.leftFighterId].profile;
  const right = roster[config.rightFighterId].profile;
  const matchScreen = useRef(null);
  const mount = useRef(null),
    engine = useRef(null),
    resumeButton = useRef(null),
    pauseButton = useRef(null);
  const [fight, setFight] = useState(initialFight),
    [paused, setPaused] = useState(false),
    [sound, setSound] = useState(false),
    [slow, setSlow] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    matchScreen.current?.focus();
    try {
      engine.current = new Arena(mount.current, config, setFight, setError);
    } catch {
      setError(
        "The arena could not start. Enable hardware acceleration and try again.",
      );
    }
    return () => {
      engine.current?.dispose();
      engine.current = null;
    };
  }, [config]);
  function togglePause() {
    const current = engine.current;
    if (!current?.ready) return;
    current.setPaused(!current.paused);
    setPaused(current.paused);
  }
  function rematch() {
    engine.current?.reset();
    setPaused(false);
  }
  function toggleSound() {
    const current = engine.current;
    if (current) setSound(current.setSound(!current.sound));
  }
  function toggleSlow() {
    setSlow((s) => {
      if (engine.current) engine.current.speed = s ? 1 : 0.45;
      return !s;
    });
  }
  function fullscreen() {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }
  useEffect(() => {
    const key = (e) => {
      if (
        e.code === "Escape" ||
        (e.code === "Space" &&
          !["BUTTON", "SELECT", "INPUT"].includes(
            document.activeElement.tagName,
          ))
      ) {
        e.preventDefault();
        togglePause();
      }
      if (e.code === "Tab" && engine.current?.paused) {
        const buttons = [
          ...document.querySelectorAll(".pause-screen button:not(:disabled)"),
        ];
        if (e.shiftKey && document.activeElement === buttons[0]) {
          e.preventDefault();
          buttons.at(-1)?.focus();
        } else if (!e.shiftKey && document.activeElement === buttons.at(-1)) {
          e.preventDefault();
          buttons[0]?.focus();
        }
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (paused) resumeButton.current?.focus();
    else if (document.activeElement === document.body)
      pauseButton.current?.focus({ preventScroll: true });
  }, [paused]);
  const opening = fight.phase === "faceoff",
    loading = fight.phase === "loading",
    finished = fight.phase === "matchEnd";
  return (
    <main
      className="game"
      ref={matchScreen}
      tabIndex={-1}
      aria-label={`${left.name} versus ${right.name}, AI fighting exhibition`}
    >
      <div
        className="field-backdrop"
        style={{ "--field-image": `url(${arena.image})` }}
      />
      <div ref={mount} className="canvas-host" />
      <div className="game-shade" />
      {!opening && !loading && (
        <div className="scoreboard" aria-hidden={paused || undefined}>
          <FighterHUD
            side="left"
            fighter={left}
            hp={fight.hp[0]}
            wins={fight.wins[0]}
          />
          <div className="timer">
            <span>ROUND {fight.round}</span>
            <strong>{Math.ceil(fight.time).toString().padStart(2, "0")}</strong>
          </div>
          <FighterHUD
            side="right"
            fighter={right}
            hp={fight.hp[1]}
            wins={fight.wins[1]}
          />
        </div>
      )}
      {loading && !error && (
        <div className="loading-screen" role="status">
          <div className="loader" />
          <p>SETTING THE STAGE</p>
        </div>
      )}
      {opening && (
        <Faceoff
          key={fight.openingId}
          arena={arena}
          fighters={[left, right]}
          paused={paused}
          onSkip={() => engine.current?.skipIntro()}
        />
      )}
      {!opening && !loading && !paused && fight.banner && (
        <div
          className={"round-call " + (finished ? "match-result" : "")}
          key={fight.banner}
        >
          {finished && <span>MATCH COMPLETE</span>}
          <strong>{fight.banner}</strong>
          {finished && (
            <div className="result-actions">
              <button className="action-button" onClick={rematch}>
                <RotateCcw size={18} /> Run it back
              </button>
              <button className="secondary-action" onClick={onChangeFighters}>
                Change fighters
              </button>
            </div>
          )}
        </div>
      )}
      {!loading && !paused && (
        <div className={opening ? "quick-controls faceoff-controls" : "quick-controls"}>
          {slow && !opening && <span className="speed-indicator">½×</span>}
          <button
            onClick={toggleSound}
            aria-label={sound ? "Mute sound" : "Enable sound"}
            title={sound ? "Mute" : "Sound"}
          >
            {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </button>
          <button
            ref={pauseButton}
            onClick={togglePause}
            aria-label="Pause fight"
            title="Pause · Space / Esc"
          >
            <Pause size={20} />
          </button>
        </div>
      )}
      {paused && (
        <div
          className="pause-screen"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-title"
        >
          <button
            className="close-pause"
            onClick={togglePause}
            aria-label="Close pause menu"
          >
            <X size={22} />
          </button>
          <div className="pause-content">
            <span className="pause-location">{arena.name.toUpperCase()}</span>
            <h2 id="pause-title">PAUSED</h2>
            <button
              ref={resumeButton}
              className="action-button"
              onClick={togglePause}
            >
              <Play size={19} /> Resume fight
            </button>
            <div className="pause-secondary-actions">
              <button onClick={rematch}>
                <RotateCcw size={17} aria-hidden="true" /> Restart match
              </button>
              <button onClick={onChangeFighters}>
                <ArrowLeft size={17} aria-hidden="true" /> Back to fighter
                select
              </button>
            </div>
            <div className="pause-settings">
              <button onClick={toggleSound} aria-pressed={sound}>
                {sound ? <Volume2 size={20} /> : <VolumeX size={20} />}
                <span>Sound {sound ? "on" : "off"}</span>
              </button>
              <button onClick={toggleSlow} aria-pressed={slow}>
                <b>½×</b>
                <span>{slow ? "Slow motion" : "Normal speed"}</span>
              </button>
              <button onClick={fullscreen}>
                <Maximize size={20} />
                <span>Fullscreen</span>
              </button>
            </div>
            <p className="pause-note">Fictional exhibition · AI vs AI</p>
          </div>
        </div>
      )}
      {error && (
        <div className="error-screen" role="alert">
          <h2>THE ARENA NEEDS A RESTART</h2>
          <p>{error}</p>
          <button className="action-button" onClick={onChangeFighters}>
            Change fighters
          </button>
        </div>
      )}
    </main>
  );
}
function Faceoff({ arena, fighters, paused, onSkip }) {
  const [left, right] = fighters;
  return (
    <section
      className={"faceoff " + (paused ? "animation-paused" : "")}
      style={{ "--faceoff-duration": `${faceoffDuration}s` }}
      aria-label={`${left.name} versus ${right.name}`}
    >
      <div className="faceoff-art" aria-hidden="true">
        <img className="faceoff-background" src={faceoffBackground} alt="" />
        <div className="faceoff-portraits">
          {fighters.map((fighter, slot) => (
            <img key={slot} src={fighter.portrait} alt="" />
          ))}
        </div>
      </div>
      <div className="faceoff-shade" />
      <div className="versus-mark" aria-hidden="true">
        VS
      </div>
      <div className="contender contender-left">
        <span>{left.title}</span>
        <h1>{left.name}</h1>
      </div>
      <div className="contender contender-right">
        <span>{right.title}</span>
        <h1>{right.name}</h1>
      </div>
      <div className="faceoff-caption">
        <div className="faceoff-credits">
          <FaceoffCredit label="Faceoff music" track={faceoffTrack} />
          {arena.soundtracks[0] && (
            <FaceoffCredit label="Arena music" track={arena.soundtracks[0]} />
          )}
        </div>
        <div className="stage-title">
          {arena.name}
          <span>EXHIBITION MATCH</span>
        </div>
      </div>
      <button
        className="skip-intro"
        onClick={onSkip}
        tabIndex={paused ? -1 : 0}
      >
        Skip intro <Play size={13} />
      </button>
      <div className="intro-progress" />
    </section>
  );
}
function FaceoffCredit({ label, track }) {
  return (
    <p className="faceoff-credit">
      <strong>{label}</strong>
      <span>{track.title} · {track.creator} · {track.licenseName}</span>
    </p>
  );
}
function FighterHUD({ side, fighter, hp, wins }) {
  return (
    <div className={"fighter-hud " + side}>
      <div className="fighter-heading">
        <div className="avatar">
          <img
            src={fighter.atlas}
            style={{ top: fighter.avatarTop, width: 160 * fighter.atlasLayout.columns }}
            alt=""
          />
        </div>
        <h2>{fighter.name.toUpperCase()}</h2>
      </div>
      <div
        className="health-track"
        role="progressbar"
        aria-label={`${fighter.name} health`}
        aria-valuenow={Math.round(hp)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="health-fill"
          style={{ transform: `scaleX(${hp / 100})` }}
        />
      </div>
      <div className="round-pips" aria-label={`${wins} rounds won`}>
        {[0, 1].map((i) => (
          <i key={i} className={wins > i ? "won" : ""} />
        ))}
      </div>
    </div>
  );
}
