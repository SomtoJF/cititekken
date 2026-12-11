import * as THREE from "three";

import { Combatant } from "./combat.js";
import { animationFor } from "./animation.js";
import { createRig } from "./rig.js";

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

export class Fighter extends Combatant {
  constructor(scene, slot) {
    super(slot);
    this.profile = this.constructor.profile;
    this.createArtwork(scene);
  }

  createArtwork(scene) {
    const root = new THREE.Group();
    const loader = new THREE.TextureLoader();
    const sheets = this.profile.sheets ?? [
      { url: this.profile.atlas, ...this.profile.atlasLayout },
    ];
    this.sheets = [];
    this.ready = Promise.all(
      sheets.map(
        ({ url, columns, rows, pivots }, index) =>
          new Promise((resolve, reject) => {
            const texture = loader.load(
              url,
              () => resolve(),
              undefined,
              () =>
                reject(
                  new Error(
                    "The fighter artwork could not load. Try starting the match again.",
                  ),
                ),
            );
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.minFilter = THREE.LinearFilter;
            texture.generateMipmaps = false;
            this.sheets[index] = { texture, columns, rows, pivots };
          }),
      ),
    );
    this.rig = createRig(
      new THREE.MeshBasicMaterial({
        map: this.sheets[0].texture,
        transparent: true,
        depthWrite: false,
        alphaTest: 0.035,
        toneMapped: false,
        side: THREE.DoubleSide,
      }),
      this.profile.rig,
    );
    const { sprite } = this.rig;
    sprite.scale.set((this.direction * 2.8) / 256, 4.2 / 384, 1);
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
    Object.assign(this, { root, sprite, shadow, ring });
    scene.add(root);
  }

  setFrame(cell) {
    if (this.cell === cell) return;
    this.cell = cell;
    this.rig.bindCell(cell);
    // Sequence cells are numbered continuously across sheets.
    let local = cell;
    const { texture, columns, rows, pivots } = this.sheets.find((sheet) => {
      const count = sheet.columns * sheet.rows;
      if (local < count) return true;
      local -= count;
      return false;
    });
    const flipped = this.profile.atlasDirection < 0;
    const inset = 0.003;
    const bounds = this.profile.atlasLayout.frameBounds?.[cell];
    const width = bounds?.width ?? 256;
    const left = bounds?.leftOffset ?? 0;
    this.sprite.scale?.setX((this.direction * 2.8 * width) / (256 * 256));
    texture.repeat.set(
      ((flipped ? -1 : 1) * (width / 256 - 2 * inset)) / columns,
      (1 - 2 * inset) / rows,
    );
    texture.offset.set(
      ((local % columns) + left / 256 + (flipped ? width / 256 - inset : inset)) / columns,
      1 - (Math.floor(local / columns) + 1 - inset) / rows,
    );
    this.sprite.material.map = texture;
    this.pivot =
      pivots?.[local] ??
      width / 2 - (bounds?.pivot ?? 128) + (cell === 8 ? this.profile.rig.kickShift : 0);
  }

  animate(arena) {
    const key = animationFor(this, arena);
    this.root.position.set(this.x, 0, 0);
    if (key !== this.key) {
      this.setFrame(key.cell);
      this.rig.apply(key);
      this.key = key;
    }
    const height = arena.phase === "fight" ? this.height : 0;
    this.sprite.position.set(
      (this.direction * (key.shift + this.pivot) * 2.8) / 256,
      0.035 + height,
      0,
    );
    this.sprite.material.color.setHex(
      this.state === "hit" && this.age < 4 && arena.phase === "fight" ? 0xffc8a5 : 0xffffff,
    );
    this.shadow.material.opacity = 0.85 - height * 0.3;
  }

  dispose() {
    this.root.removeFromParent();
    this.sprite.material.dispose();
    this.sprite.geometry.dispose();
    this.sprite.skeleton.dispose();
    for (const sheet of this.sheets) sheet.texture.dispose();
    this.shadow.geometry.dispose();
    this.shadow.material.map.dispose();
    this.shadow.material.dispose();
    this.ring.geometry.dispose();
    this.ring.material.dispose();
  }
}
