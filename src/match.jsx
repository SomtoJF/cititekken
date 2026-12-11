import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  List,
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
import { Kbd } from "./components/ui/kbd.jsx";
import { faceoffBackground, faceoffDuration, faceoffTrack } from "./faceoff.js";
import { specials } from "./fighters/specials.js";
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
export function Match({ config, announcer, soundEnabled, onSoundChange, onChangeFighters }) {
  const arena = getArena(config.arenaId);
  const left = roster[config.leftFighterId].profile;
  const right = roster[config.rightFighterId].profile;
  const matchScreen = useRef(null);
  const mount = useRef(null),
    engine = useRef(null),
    moveButton = useRef(null),
    backButton = useRef(null),
    resumeButton = useRef(null),
    pauseButton = useRef(null);
  const [fight, setFight] = useState(initialFight),
    [guide, setGuide] = useState(false),
    [paused, setPaused] = useState(false),
    [slow, setSlow] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    matchScreen.current?.focus();
    try {
      engine.current = new Arena(mount.current, config, announcer, setFight, setError);
    } catch {
      setError("The arena could not start. Enable hardware acceleration and try again.");
    }
    return () => {
      engine.current?.dispose();
      engine.current = null;
    };
  }, [config, announcer]);
  useEffect(() => {
    engine.current?.setSound(soundEnabled);
  }, [config, announcer, soundEnabled]);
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
          !["BUTTON", "SELECT", "INPUT"].includes(document.activeElement.tagName))
      ) {
        e.preventDefault();
        if (!e.repeat) {
          if (guide) setGuide(false);
          else togglePause();
        }
        return;
      }
      if (e.code === "Tab" && engine.current?.paused) {
        const buttons = [...document.querySelectorAll(".pause-screen button:not(:disabled)")];
        if (e.shiftKey && document.activeElement === buttons[0]) {
          e.preventDefault();
          buttons.at(-1)?.focus();
        } else if (!e.shiftKey && document.activeElement === buttons.at(-1)) {
          e.preventDefault();
          buttons[0]?.focus();
        }
      }
      const current = engine.current;
      if (
        current?.phase === "fight" &&
        !current.paused &&
        !e.defaultPrevented &&
        !e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.target.closest?.("input, select, textarea, [contenteditable]") &&
        current.playerControls.press(e.code, e.repeat, current.fighters[0].direction)
      )
        e.preventDefault();
    };
    const release = (e) => engine.current?.playerControls.release(e.code);
    const clearInput = () => engine.current?.playerControls.clear();
    const onVisibilityChange = () => {
      if (document.hidden) clearInput();
    };
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", clearInput);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", clearInput);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [guide]);
  useEffect(() => {
    if (guide) backButton.current?.focus();
    else moveButton.current?.focus();
  }, [guide]);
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
      aria-label={`Player 1 ${left.name} versus CPU ${right.name}`}
    >
      <div className="field-backdrop" style={{ "--field-image": `url(${arena.image})` }} />
      <div ref={mount} className="canvas-host" />
      <div className="game-shade" />
      {!opening && !loading && (
        <div className="scoreboard" aria-hidden={paused || undefined}>
          <FighterHUD
            side="left"
            fighter={left}
            cooldown={fight.cooldowns?.[0]}
            hp={fight.hp[0]}
            wins={fight.wins[0]}
            combo={fight.combos?.[0]}
          />
          <div className="timer">
            <span>ROUND {fight.round}</span>
            <strong>{Math.ceil(fight.time).toString().padStart(2, "0")}</strong>
          </div>
          <FighterHUD
            side="right"
            fighter={right}
            cooldown={fight.cooldowns?.[1]}
            hp={fight.hp[1]}
            wins={fight.wins[1]}
            combo={fight.combos?.[1]}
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
        <div className={"round-call " + (finished ? "match-result" : "")} key={fight.banner}>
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
          {guide ? (
            <PlayerControlsGuide
              fighter={left}
              backButton={backButton}
              onBack={() => setGuide(false)}
            />
          ) : (
            <>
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
                <button ref={resumeButton} className="action-button" onClick={togglePause}>
                  <Play size={19} /> Resume fight
                </button>
                <div className="pause-secondary-actions">
                  <button ref={moveButton} onClick={() => setGuide(true)}>
                    <List size={17} /> Move List
                  </button>
                  <button onClick={rematch}>
                    <RotateCcw size={17} aria-hidden="true" /> Restart match
                  </button>
                  <button onClick={onChangeFighters}>
                    <ArrowLeft size={17} aria-hidden="true" /> Back to fighter select
                  </button>
                </div>
                <div className="pause-settings">
                  <button
                    onClick={() => onSoundChange(!soundEnabled)}
                    aria-pressed={soundEnabled}
                  >
                    {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                    <span>Sound {soundEnabled ? "on" : "off"}</span>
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
              </div>
            </>
          )}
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
const combos = [
  ["J", "J", "I"],
  ["J", "I", "L"],
  ["J", "I", "D + I"],
  ["K", "L"],
  ["S + J", "S + I"],
  ["Air L", "J", "I", "D + I"],
];

function PlayerControlsGuide({ fighter, backButton, onBack }) {
  const move = specials[fighter.id];
  return (
    <div className="pause-content move-list">
      <header>
        <button ref={backButton} className="secondary-action" onClick={onBack}>
          <ArrowLeft size={16} /> Back
        </button>
        <h2 id="pause-title">MOVE LIST</h2>
      </header>
      <div className="pause-guide signature">
        <section>
          <h3>
            {fighter.name} · {move.name}
          </h3>
          <p>{move.description}</p>
          <strong>
            {move.label ?? move.damage} damage · {move.cooldown / 60}s cooldown
          </strong>
        </section>
        <dl>
          <div>
            <dt>Standing special</dt>
            <dd>
              <Kbd>U</Kbd>
            </dd>
          </div>
          <div>
            <dt>Crouching special</dt>
            <dd>
              <Kbd>S / ↓</Kbd> + <Kbd>U</Kbd>
            </dd>
          </div>
          <div>
            <dt>Jumping special</dt>
            <dd>
              Air + <Kbd>U</Kbd>
            </dd>
          </div>
        </dl>
      </div>
      <div className="pause-guide">
        <section aria-labelledby="move-list-title">
          <h3 id="move-list-title">Attacks</h3>
          <dl>
            <div>
              <dt>Jab</dt>
              <dd>
                <Kbd>J</Kbd>
              </dd>
            </div>
            <div>
              <dt>Cross</dt>
              <dd>
                <Kbd>I</Kbd>
              </dd>
            </div>
            <div>
              <dt>Front kick</dt>
              <dd>
                <Kbd>K</Kbd>
              </dd>
            </div>
            <div>
              <dt>Roundhouse</dt>
              <dd>
                <Kbd>L</Kbd>
              </dd>
            </div>
            <div>
              <dt>Uppercut</dt>
              <dd>
                (<Kbd>S</Kbd> or <Kbd>↓</Kbd>) + <Kbd>I</Kbd>
              </dd>
            </div>
            <div>
              <dt>Power Strike</dt>
              <dd>
                (<Kbd>D</Kbd> or <Kbd>→</Kbd>) + <Kbd>I</Kbd>
              </dd>
            </div>
            <div>
              <dt>Crouching punch</dt>
              <dd>
                <Kbd>S / ↓</Kbd> + <Kbd>J</Kbd>
              </dd>
            </div>
            <div>
              <dt>Crouching kick</dt>
              <dd>
                <Kbd>S / ↓</Kbd> + <Kbd>K</Kbd>
              </dd>
            </div>
            <div>
              <dt>Jump punch</dt>
              <dd>
                Air + <Kbd>J</Kbd>
              </dd>
            </div>
            <div>
              <dt>Jump kick</dt>
              <dd>
                Air + <Kbd>L</Kbd>
              </dd>
            </div>
          </dl>
        </section>
        <section aria-labelledby="player-controls-title">
          <h3 id="player-controls-title">Player 1 controls</h3>
          <dl>
            <div>
              <dt>Move</dt>
              <dd>
                <Kbd>A</Kbd> / <Kbd>D</Kbd> or <Kbd>←</Kbd> / <Kbd>→</Kbd>
              </dd>
            </div>
            <div>
              <dt>Jump</dt>
              <dd>
                <Kbd>W</Kbd> or <Kbd>↑</Kbd>
              </dd>
            </div>
            <div>
              <dt>Forward dash</dt>
              <dd>
                Tap <Kbd>D / →</Kbd> twice
              </dd>
            </div>
            <div>
              <dt>Back dash</dt>
              <dd>
                Tap <Kbd>A / ←</Kbd> twice
              </dd>
            </div>
            <div>
              <dt>Forward jump</dt>
              <dd>
                <Kbd>W + D</Kbd> or <Kbd>↑ + →</Kbd>
              </dd>
            </div>
            <div>
              <dt>Back jump</dt>
              <dd>
                <Kbd>W + A</Kbd> or <Kbd>↑ + ←</Kbd>
              </dd>
            </div>
            <div>
              <dt>Crouch</dt>
              <dd>
                <Kbd>S</Kbd> or <Kbd>↓</Kbd>
              </dd>
            </div>
            <div>
              <dt>Block</dt>
              <dd>
                Hold <Kbd>O</Kbd>
              </dd>
            </div>
            <div>
              <dt>Pause</dt>
              <dd>
                <Kbd>Esc</Kbd> or <Kbd>Space</Kbd>
              </dd>
            </div>
          </dl>
        </section>
      </div>
      <section className="pause-guide combos">
        <h3>Combos · Chain on hit</h3>
        {combos.map((chain) => (
          <div key={chain.join()}>
            {chain.map((key, i) => (
              <React.Fragment key={i}>
                {i > 0 && " → "}
                <Kbd>{key}</Kbd>
              </React.Fragment>
            ))}
          </div>
        ))}
      </section>
    </div>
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
          <span>PLAYER 1 VS CPU</span>
        </div>
      </div>
      <button className="skip-intro" onClick={onSkip} tabIndex={paused ? -1 : 0}>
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
      <span>
        {track.title} · {track.creator} · {track.licenseName}
      </span>
    </p>
  );
}
function FighterHUD({ side, fighter, hp, wins, combo, cooldown = 0 }) {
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
        <h2>
          <span className="fighter-role">{side === "left" ? "P1" : "CPU"}</span>{" "}
          {fighter.name.toUpperCase()}
        </h2>
      </div>
      <div
        className="health-track"
        role="progressbar"
        aria-label={`${fighter.name} health`}
        aria-valuenow={Math.round(hp)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="health-fill" style={{ transform: `scaleX(${hp / 100})` }} />
      </div>
      <div className="special-meter" aria-label={specials[fighter.id].name}>
        <span style={{ width: 100 * (1 - cooldown / specials[fighter.id].cooldown) + "%" }} />
        <b>
          {side === "left" ? "U" : "CPU"} ·{" "}
          {cooldown ? (Math.ceil(cooldown / 6) / 10).toFixed(1) + "s" : "READY"}
        </b>
      </div>
      {combo?.count >= 2 && (
        <div className="combo" style={{ opacity: combo.opacity }}>
          <strong key={combo.count}>{combo.count}</strong>
          <span>HITS</span>
        </div>
      )}
      <div className="round-pips" aria-label={`${wins} rounds won`}>
        {[0, 1].map((i) => (
          <i key={i} className={wins > i ? "won" : ""} />
        ))}
      </div>
    </div>
  );
}
