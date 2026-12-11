import * as THREE from "three";
import { fightAnnouncement } from "./announcer.js";
import { getArena } from "./arenas/index.js";
import { controlExhibitionFighter } from "./exhibition-ai.js";
import {
  faceoffBackground,
  faceoffDuration,
  faceoffFade,
  faceoffTrack,
} from "./faceoff.js";
import { randomBetween as rand } from "./fighters/fighter.js";
import { roster } from "./fighters/roster.js";
import { MatchMusic } from "./match-music.js";
import { PlayerControls } from "./player-controls.js";

function mesh(geo, mat, parent, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function loadArtwork(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = resolve;
    image.onerror = () =>
      reject(
        new Error(
          "The scene artwork could not load. Try starting the match again.",
        ),
      );
    image.src = url;
  });
}

export class Arena {
  constructor(
    container,
    { leftFighterId, rightFighterId, arenaId },
    announcer,
    onUpdate,
    onError,
  ) {
    this.onUpdate = onUpdate;
    this.paused = false;
    this.speed = 1;
    this.cameraMode = "Broadcast";
    this.sound = false;
    this.announcer = announcer;
    this.playerControls = new PlayerControls();
    this.arena = getArena(arenaId);
    this.music = new MatchMusic();
    this.openingId = 0;
    this.particles = [];
    this.elapsed = 0;
    this.shake = 0;
    this.disposed = false;
    this.scene = new THREE.Scene();
    this.scene.background = null;
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.shadowMap.enabled = false;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    container.appendChild(this.renderer.domElement);
    this.camera = new THREE.PerspectiveCamera(37, 1, 0.1, 140);
    this.camera.position.set(0, 4.5, 12.7);
    const LeftFighter = roster[leftFighterId];
    const RightFighter = roster[rightFighterId];
    this.fighters = [
      new LeftFighter(this.scene, 0),
      new RightFighter(this.scene, 1),
    ];
    this.resize = () => {
      const w = container.clientWidth,
        h = container.clientHeight;
      this.renderer.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    };
    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(container);
    this.resize();
    this.ready = false;
    this.round = 1;
    this.wins = [0, 0];
    this.hits = [0, 0];
    this.attacks = [0, 0];
    this.phase = "loading";
    this.phaseTime = 0;
    this.time = 60;
    this.banner = "ENTER THE ARENA";
    this.log = "Loading fighter artwork…";
    this.publish();
    const artwork = [
      this.arena.image,
      faceoffBackground,
      ...this.fighters.map((fighter) => fighter.profile.portrait),
    ];
    Promise.all([
      ...this.fighters.map((f) => f.ready),
      ...artwork.map(loadArtwork),
    ])
      .then(() => {
        if (!this.disposed) {
          this.ready = true;
          this.reset();
        }
      })
      .catch((error) => {
        if (!this.disposed) onError?.(error.message);
      });
    this.last = performance.now();
    this.frame = this.frame.bind(this);
    this.raf = requestAnimationFrame(this.frame);
  }
  reset() {
    if (!this.ready) return;
    this.announcer.stop();
    this.hitStop = 0;
    this.paused = false;
    this.round = 1;
    this.wins = [0, 0];
    this.hits = [0, 0];
    this.attacks = [0, 0];
    this.phase = "intro";
    this.phaseTime = 0;
    this.time = 60;
    this.banner = "ROUND 1";
    this.log = "The contenders enter the arena.";
    this.newRound();
    this.phase = "faceoff";
    this.phaseTime = 0;
    this.banner = "";
    this.openingId++;
    this.arenaMusicStarted = false;
    this.last = performance.now();
    this.music.preload(this.arena.soundtracks);
    this.music.play([faceoffTrack]);
    this.music.fadeOut(faceoffFade, faceoffDuration);
    this.syncMusic();
    this.publish();
  }
  skipIntro() {
    if (this.phase === "faceoff") {
      this.last = performance.now();
      this.music.fadeOut(faceoffFade);
      this.newRound();
      this.publish();
    }
  }
  newRound() {
    this.playerControls.clear();
    for (const fighter of this.fighters) fighter.resetRound();
    this.time = 60;
    this.phase = "intro";
    this.phaseTime = 0;
    this.banner = `ROUND ${this.round}`;
  }
  setSound(on) {
    this.sound = on;
    this.audio = this.announcer.context;
    this.syncMusic();
  }
  setPaused(paused) {
    this.paused = paused;
    this.playerControls.clear();
    if (paused) this.announcer.stop();
    this.last = performance.now();
    this.syncMusic();
  }
  syncMusic() {
    this.music.setOutput(this.audio, this.sound && !this.paused);
    const firstTrack = this.arena.soundtracks[0];
    if (this.ready && this.sound && this.audio && firstTrack) {
      this.music.getBuffer(firstTrack.url);
    }
  }
  updateFaceoff() {
    if (this.phaseTime >= faceoffDuration) {
      this.music.stop();
      this.newRound();
      this.publish();
    }
  }
  updateRoundIntro() {
    if (this.phaseTime >= 1.05 && this.banner !== "FIGHT") {
      this.banner = "FIGHT";
      if (this.sound) this.announcer.enqueue([fightAnnouncement]);
      this.publish();
    }
    if (this.phaseTime > 1.9) this.startFight();
  }
  startFight() {
    this.phase = "fight";
    this.phaseTime = 0;
    this.banner = "";
    this.log = "Combat begins.";
    if (!this.arenaMusicStarted) {
      this.arenaMusicStarted = true;
      this.music.play(this.arena.soundtracks, 0.5);
    }
  }
  tone(type) {
    if (!this.sound || this.paused || this.audio?.state !== "running") return;
    const ctx = this.audio,
      osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type === "block" ? "triangle" : "sawtooth";
    osc.frequency.setValueAtTime(
      type === "bell" ? 640 : type === "block" ? 180 : 95,
      ctx.currentTime,
    );
    osc.frequency.exponentialRampToValueAtTime(
      type === "bell" ? 320 : 35,
      ctx.currentTime + 0.13,
    );
    gain.gain.setValueAtTime(type === "bell" ? 0.1 : 0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.21);
    osc.start();
    osc.stop(ctx.currentTime + 0.22);
  }
  publish() {
    this.onUpdate({
      hp: this.fighters.map((f) => Math.max(0, f.hp)),
      wins: [...this.wins],
      round: this.round,
      time: this.time,
      phase: this.phase,
      openingId: this.openingId,
      banner: this.banner,
      hits: [...this.hits],
      attacks: [...this.attacks],
      log: this.log,
      move: this.fighters.map((f) =>
        f.state === "attack"
          ? f.move.name
          : f.state === "block"
            ? "GUARDING"
            : f.state === "hit"
              ? "STAGGERED"
              : f.hp < 25
                ? "RAGE ACTIVE"
                : f.slot === 0 ? "READY" : "AI ACTIVE",
      ),
    });
  }
  burst(x, y, color) {
    for (let i = 0; i < 22; i++) {
      const p = mesh(
        new THREE.BoxGeometry(0.018, rand(0.12, 0.3), 0.012),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
        this.scene,
        x,
        y,
        0.5,
      );
      const angle = rand(0, Math.PI * 2);
      p.rotation.z = angle;
      const life = rand(0.18, 0.4);
      this.particles.push({
        mesh: p,
        vel: new THREE.Vector3(
          Math.sin(angle) * rand(2, 5),
          Math.cos(angle) * rand(2, 5),
          rand(-0.2, 0.8),
        ),
        life,
        maxLife: life,
      });
    }
    const flash = mesh(
      new THREE.RingGeometry(0.12, 0.18, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffefc1,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      this.scene,
      x,
      y,
      0.55,
    );
    this.particles.push({
      mesh: flash,
      vel: new THREE.Vector3(),
      life: 0.14,
      maxLife: 0.14,
      flash: true,
    });
  }
  updateFighter(fighter, opponent, dt) {
    const wasBusy = fighter.busy;
    const isPlayer = fighter.slot === 0;
    const impact = fighter.advance(dt, opponent, isPlayer);
    if (impact) this.presentAttack(fighter, opponent, impact);
    if (!isPlayer && !wasBusy && controlExhibitionFighter(fighter, opponent, dt)) {
      this.attacks[fighter.slot]++;
    }
  }

  updateFight(dt) {
    this.time = Math.max(0, this.time - dt);
    const [player, opponent] = this.fighters;
    if (this.playerControls.update(player, opponent, dt)) this.attacks[player.slot]++;

    // Alternate impact order so neither side wins simultaneous attacks consistently.
    const order = Math.floor(this.elapsed * 60) % 2 ? [0, 1] : [1, 0];
    for (const i of order) {
      if (this.fighters.some((fighter) => fighter.hp <= 0)) break;
      this.updateFighter(this.fighters[i], this.fighters[1 - i], dt);
    }
    if (this.time <= 0 || player.hp <= 0 || opponent.hp <= 0) this.endRound();
  }

  endRound() {
    const [player, opponent] = this.fighters;
    const winner = player.hp === opponent.hp ? -1 : player.hp > opponent.hp ? 0 : 1;
    if (winner >= 0) this.wins[winner]++;
    this.playerControls.clear();
    this.phase = "roundEnd";
    this.phaseTime = 0;
    this.banner = winner < 0 ? "DRAW" : this.time <= 0 ? "TIME UP" : "K.O.";
    this.log = winner < 0
      ? "Evenly matched. The round will be replayed."
      : `${this.fighters[winner].profile.name} takes round ${this.round}.`;
    this.roundWinner = winner;
    this.tone("bell");
  }

  presentAttack(fighter, opponent, { outcome, move, x }) {
    if (outcome === "miss") {
      this.log = `${fighter.profile.shortName} swings. Just out of range.`;
      return;
    }

    const blocked = outcome === "block";
    const hitColor = fighter.slot === 0 ? 0x90ffca : 0xffc678;
    this.burst(x, move.impactHeight ?? 2.6, blocked ? 0xa9d9f2 : hitColor);
    this.tone(blocked ? "block" : "hit");
    this.shake = blocked ? 0.035 : 0.11;
    this.hitStop = blocked ? 0.025 : (move.hitStop ?? 0.065);

    if (blocked) {
      this.log = `${opponent.profile.shortName} reads the attack. Guard holds.`;
      return;
    }
    this.hits[fighter.slot]++;
    const suffix =
      fighter.combo > 1 ? ` — ${fighter.combo} clean hits in a row!` : ".";
    this.log = `${fighter.profile.shortName} lands ${move.name.toLowerCase()}${suffix}`;
  }

  frame(now) {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.frame);
    const realDt = Math.max(0, (now - this.last) / 1000);
    const dt =
      Math.min(realDt, 0.05) *
      (this.phase === "fight" ? this.speed : 1);
    this.last = now;
    const frozen = this.hitStop > 0;
    if (frozen && !this.paused) this.hitStop = Math.max(0, this.hitStop - dt);
    if (!this.paused && !frozen) {
      this.elapsed += dt;
      this.phaseTime += this.phase === "faceoff" ? realDt : dt;
      this.music.advance(realDt);
      if (this.phase === "faceoff") {
        this.updateFaceoff();
      } else if (this.phase === "intro") {
        this.updateRoundIntro();
      } else if (this.phase === "fight") {
        this.updateFight(dt);
      } else if (this.phase === "roundEnd" && this.phaseTime > 3.5) {
        if (this.wins.some((w) => w >= 2)) {
          this.phase = "matchEnd";
          this.music.stop();
          const winner = this.fighters[this.roundWinner];
          this.banner = `${winner.profile.shortName.toUpperCase()} WINS`;
          this.log = "That’s the match. Run it back for a new showdown.";
        } else {
          if (this.roundWinner >= 0) this.round++;
          this.newRound();
        }
      }
      for (const fighter of this.fighters) fighter.animate(this);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        p.vel.y -= dt * 6;
        p.mesh.position.addScaledVector(p.vel, dt);
        p.mesh.scale.multiplyScalar(
          p.flash ? Math.pow(1.16, dt * 60) : Math.pow(0.97, dt * 60),
        );
        p.mesh.material.opacity = p.life / p.maxLife;
        if (p.life <= 0) {
          this.scene.remove(p.mesh);
          p.mesh.geometry.dispose();
          p.mesh.material.dispose();
          this.particles.splice(i, 1);
        }
      }
      this.shake *= Math.exp(-dt * 18);
    }
    const mid = (this.fighters[0].x + this.fighters[1].x) / 2;
    const portrait = this.camera.aspect < 1.15,
      spread = Math.abs(this.fighters[0].x - this.fighters[1].x),
      distance = Math.max(11.6, (spread + 3.4) / (0.64 * this.camera.aspect));
    let target = new THREE.Vector3(
      mid + Math.sin(this.elapsed * 0.17) * 0.2,
      3.1,
      distance,
    );
    if (this.cameraMode === "Ringside")
      target.set(mid + 0.3, 2.6, Math.max(distance - 0.5, 11.1));
    if (this.cameraMode === "Wide") target.set(mid, 4.1, distance + 3);
    if (!this.paused) {
      this.camera.position.lerp(target, 0.035);
      this.camera.position.x += (Math.random() - 0.5) * this.shake;
      this.camera.position.y += (Math.random() - 0.5) * this.shake;
    }
    this.camera.lookAt(mid, 1.85, 0);
    this.renderer.render(this.scene, this.camera);
    if (now - (this.lastPublish || 0) > 90) {
      this.publish();
      this.lastPublish = now;
    }
  }
  dispose() {
    this.disposed = true;
    this.playerControls.clear();
    this.announcer.stop();
    this.music.stop();
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
    for (const fighter of this.fighters) fighter.dispose();
    this.scene.traverse((obj) => {
      obj.geometry?.dispose();
      if (obj.material) {
        for (const mat of Array.isArray(obj.material)
          ? obj.material
          : [obj.material]) {
          mat.map?.dispose();
          mat.dispose();
        }
      }
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
