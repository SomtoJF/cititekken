const leftKeys = ["KeyA", "ArrowLeft"];
const rightKeys = ["KeyD", "ArrowRight"];
const upKeys = ["KeyW", "ArrowUp"];
const downKeys = ["KeyS", "ArrowDown"];
const attackKeys = {
  KeyJ: "jab",
  KeyI: "cross",
  KeyL: "roundhouse",
};
const guardKey = "KeyO";
const combatKeys = new Set([
  ...leftKeys, ...rightKeys, ...upKeys, ...downKeys,
  ...Object.keys(attackKeys), guardKey,
]);

const walkSpeed = 2.4;
const fighterSpacing = 1.4;

export class PlayerControls {
  held = new Set();
  attack = null;
  jump = false;

  holds(keys) {
    return keys.some((key) => this.held.has(key));
  }

  get horizontal() {
    return Number(this.holds(rightKeys)) - Number(this.holds(leftKeys));
  }

  press(code, repeat, facing) {
    if (!combatKeys.has(code)) return false;
    if (repeat || this.held.has(code)) return true;

    if (upKeys.includes(code) && !this.holds(upKeys)) this.jump = true;
    this.held.add(code);
    this.attack ??= this.attackFor(code, facing);
    return true;
  }

  attackFor(code, facing) {
    if (code === "KeyI") {
      if (this.holds(downKeys)) return "uppercut";
      if (this.horizontal === facing) return "power-strike";
    }
    return attackKeys[code] ?? null;
  }

  release(code) {
    this.held.delete(code);
  }

  clear() {
    this.held.clear();
    this.attack = null;
    this.jump = false;
  }

  update(fighter, opponent, dt) {
    const { attack, jump } = this;
    this.attack = null;
    this.jump = false;

    if (fighter.state === "block" && !this.held.has(guardKey)) fighter.recover();
    if (fighter.busy) return false;
    if (fighter.state === "jump") {
      this.move(fighter, opponent, dt);
      return false;
    }

    if (this.held.has(guardKey)) {
      fighter.guard();
      return false;
    }
    if (attack) {
      const move = fighter.moveset.find(({ id }) => id === attack);
      if (move) {
        fighter.startAttack(move);
        return true;
      }
    }
    if (jump) {
      fighter.jump();
      this.move(fighter, opponent, dt);
    } else if (this.holds(downKeys)) {
      fighter.state = "crouch";
    } else {
      fighter.state = "idle";
      this.move(fighter, opponent, dt);
    }
    return false;
  }

  move(fighter, opponent, dt) {
    const distance = this.horizontal * fighter.direction * walkSpeed * dt;
    const space = Math.max(0, Math.abs(opponent.x - fighter.x) - fighterSpacing);
    const step = Math.min(distance, space);
    if (step) fighter.walk(step);
  }
}
