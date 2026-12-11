import * as THREE from "three";

const clamp = THREE.MathUtils.clamp;
export const arenaLimit = 5.5;
const jumpDuration = 0.56;
export const randomBetween = (min, max) => min + Math.random() * (max - min);

function contactShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  gradient.addColorStop(0, "rgba(0,0,0,.7)");
  gradient.addColorStop(0.45, "rgba(0,0,0,.4)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export class Fighter {
  constructor(scene, slot) {
    this.profile = this.constructor.profile;
    this.slot = slot;
    this.direction = slot === 0 ? 1 : -1;
    this.resetRound(0.2);
    this.frame = -1;
    this.createArtwork(scene);
  }

  createArtwork(scene) {
    const root = new THREE.Group();
    let resolveReady, rejectReady;
    const ready = new Promise((resolve, reject) => {
      resolveReady = resolve;
      rejectReady = reject;
    });
    const texture = new THREE.TextureLoader().load(
      this.profile.atlas,
      () => resolveReady(),
      undefined,
      () =>
        rejectReady(
          new Error("The fighter artwork could not load. Try starting the match again."),
        ),
    );
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    const spriteMaterial = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      alphaTest: 0.035,
      toneMapped: false,
    });
    const sprite = new THREE.Sprite(spriteMaterial);
    // The atlas gives every cell a shared floor line, 95% down the image.
    sprite.center.set(0.5, 0.055);
    sprite.scale.set(2.8, 4.2, 1);
    sprite.position.y = 0.035;
    sprite.renderOrder = 2;
    root.add(sprite);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.3, 1.05),
      new THREE.MeshBasicMaterial({
        map: contactShadow(),
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    root.add(shadow);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.69, 0.72, 64),
      new THREE.MeshBasicMaterial({
        color: this.slot === 0 ? 0x79e7be : 0xffbb69,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.visible = false;
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.018;
    root.add(ring);
    Object.assign(this, { root, sprite, texture, shadow, ring, ready });
    this.setFrame(0);
    scene.add(root);
  }

  resetRound(cooldown = randomBetween(0.3, 0.8)) {
    this.x = -2.3 * this.direction;
    this.hp = 100;
    this.state = "idle";
    this.elapsed = 0;
    this.cooldown = cooldown;
    this.move = null;
    this.resolved = false;
    this.stun = 0;
    this.combo = 0;
  }

  frameBounds(frame) {
    const { columns, sheetWidth, frameBounds } = this.profile.atlasLayout;
    const cellWidth = sheetWidth / columns;
    const { leftOffset = 0, width = cellWidth, pivot = cellWidth / 2 - leftOffset } =
      frameBounds?.[frame] ?? {};
    return { left: (frame % columns) * cellWidth + leftOffset, width, pivot };
  }

  setFrame(frame) {
    if (this.frame === frame) return;
    this.frame = frame;
    const { columns, rows, sheetWidth } = this.profile.atlasLayout;
    // Keep the inset proportional to a cell to avoid sampling adjacent poses.
    const insetX = 0.004 / columns;
    const insetY = 0.004 / rows;
    const { left, width, pivot } = this.frameBounds(frame);
    this.frameWidth = width / (sheetWidth / columns);
    const mirrored = this.profile.atlasDirection !== this.direction;
    const repeatX = width / sheetWidth - insetX * 2;
    this.sprite.center.x = mirrored ? 1 - pivot / width : pivot / width;
    this.texture.repeat.set(mirrored ? -repeatX : repeatX, 1 / rows - insetY * 2);
    this.texture.offset.set(
      left / sheetWidth + insetX + (mirrored ? repeatX : 0),
      1 - (Math.floor(frame / columns) + 1) / rows + insetY,
    );
  }

  get busy() {
    return this.state === "hit" || this.state === "attack" || this.state === "block";
  }

  walk(distance) {
    const x = clamp(this.x + this.direction * distance, -arenaLimit, arenaLimit);
    if (x !== this.x && this.state !== "jump") this.state = "walk";
    this.x = x;
  }

  jump() {
    this.state = "jump";
    this.elapsed = 0;
  }

  guard() {
    this.state = "block";
    this.elapsed = 0;
  }

  startAttack(move) {
    this.move = move;
    this.state = "attack";
    this.elapsed = 0;
    this.resolved = false;
  }

  recover(cooldown = this.cooldown) {
    this.state = "idle";
    this.elapsed = 0;
    this.cooldown = cooldown;
  }

  advance(dt, opponent, holdGuard = false) {
    this.cooldown -= dt;
    this.elapsed += dt;

    if (this.state === "hit") {
      this.stun -= dt;
      if (this.stun <= 0) this.recover();
    } else if (this.state === "block" && !holdGuard && this.elapsed > 0.55) {
      this.recover(0.08);
    } else if (this.state === "jump" && this.elapsed >= jumpDuration) {
      this.recover();
    } else if (this.state === "attack") {
      return this.advanceAttack(opponent);
    }
    return null;
  }

  advanceAttack(opponent) {
    const move = this.move;
    const progress = this.elapsed / move.duration;
    let impact = null;
    if (progress >= (move.impactAt ?? 0.48) && !this.resolved) {
      this.resolved = true;
      impact = this.resolveAttack(move, opponent);
    }
    if (progress >= 1) this.recover(randomBetween(0.15, 0.52));
    return impact;
  }

  resolveAttack(move, opponent) {
    if (Math.abs(this.x - opponent.x) >= move.range) {
      this.combo = 0;
      return { outcome: "miss" };
    }

    const blocked = opponent.state === "block";
    let damage = move.damage * (blocked ? 0.12 : 1);
    if (this.hp < 25) damage *= 1.2;
    const x = (this.x + opponent.x) / 2;
    opponent.takeHit(damage, move, blocked);
    if (!blocked) this.combo++;
    return { outcome: blocked ? "block" : "hit", move, x };
  }

  takeHit(damage, move, blocked) {
    this.hp = Math.max(0, this.hp - damage);
    if (blocked) return;
    this.combo = 0;
    this.state = "hit";
    this.stun = move.stun ?? 0.34;
    this.elapsed = 0;
    this.walkBack(0.22);
  }

  walkBack(distance) {
    this.x = clamp(this.x - this.direction * distance, -arenaLimit, arenaLimit);
  }

  dispose() {
    this.root.removeFromParent();
    this.sprite.material.dispose();
    this.texture.dispose();
    this.shadow.geometry.dispose();
    this.shadow.material.map.dispose();
    this.shadow.material.dispose();
    this.ring.geometry.dispose();
    this.ring.material.dispose();
  }

  animate(arena) {
    const t = arena.elapsed;
    const direction = this.direction;
    const idle = Math.sin(t * 3.8 + this.slot);
    let frame = 0,
      lunge = 0,
      lift = 0,
      lean = 0;
    let stretchX = 1,
      stretchY = 1;
    this.root.position.set(this.x, 0, 0);
    this.sprite.material.color.setHex(0xffffff);
    if (this.state === "idle" || this.state === "walk") {
      // Keep one grounded silhouette while breathing; alternate stance only
      // on steps so the head doesn't pop between unrelated idle poses.
      stretchY = 1 + idle * 0.008;
      if (this.state === "walk") {
        lift = Math.abs(Math.sin(t * 9)) * 0.045;
        lean = Math.sin(t * 9) * 0.012;
      }
    }
    if (this.state === "block") {
      frame = this.elapsed > 0.24 ? 11 : 10;
      stretchY = 0.985;
    }
    if (this.state === "crouch") frame = 11;
    if (this.state === "jump") {
      frame = 7;
      lift = Math.sin(Math.PI * this.elapsed / jumpDuration) * 0.95;
    }
    if (this.state === "hit") {
      frame = this.elapsed < 0.19 ? 12 : 13;
      lean = direction * Math.sin(clamp(this.elapsed / 0.4, 0, 1) * Math.PI) * 0.07;
      this.sprite.material.color.setHex(
        arena.phase === "fight" && this.elapsed < 0.065 ? 0xffc8a5 : 0xffffff,
      );
    }
    if (this.state === "attack") {
      const p = clamp(this.elapsed / this.move.duration, 0, 1);
      const thrust = Math.sin(clamp((p - 0.18) / 0.42, 0, 1) * Math.PI);
      frame = poseAt(p, this.move.poses);
      lunge = thrust * this.move.lunge;
      lift = thrust * (this.move.lift ?? 0);
      stretchX = 1 + thrust * (this.move.stretch ?? 0);
    }
    if (this.hp <= 0) {
      frame = arena.phaseTime < 0.25 ? 12 : arena.phaseTime < 0.5 ? 13 : 15;
      lunge = 0;
      lift = 0;
      lean = 0;
    } else if (arena.phase === "roundEnd" || arena.phase === "matchEnd") {
      frame = 14;
      lift = 0;
    }
    this.setFrame(frame);
    this.sprite.position.set(direction * lunge, 0.035 + lift, 0);
    this.sprite.material.rotation = lean;
    this.sprite.scale.set(2.8 * stretchX * this.frameWidth, 4.2 * stretchY, 1);
    this.shadow.material.opacity = 0.85 - lift * 0.7;
    this.ring.material.opacity = this.hp < 25 ? 0.25 + Math.sin(t * 8) * 0.13 : 0.14;
  }
}

function poseAt(p, keys) {
  for (let i = keys.length - 1; i >= 0; i--)
    if (p >= keys[i][0]) return keys[i][1];
  return keys[0][1];
}
