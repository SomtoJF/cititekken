export const arenaLimit = 5.5;
export const randomBetween = (min, max) => min + Math.random() * (max - min);
const spacing = 1.35;
const walkStep = 3.6 / 60;

export class Combatant {
  constructor(slot) {
    this.slot = slot;
    this.direction = slot === 0 ? 1 : -1;
    this.resetRound();
  }

  resetRound() {
    this.x = -2.3 * this.direction;
    this.hp = 100;
    this.state = "idle";
    this.age = this.stun = this.combo = this.lastCombo = this.fade = 0;
    this.flight = this.move = null;
    this.cooldown = 24;
    this.specialCooldown = 0;
    this.jabs = 0;
    this.aiHold = 0;
  }

  get height() {
    if (!this.flight) return 0;
    const t = this.flight.age / this.flight.duration;
    return 4 * this.flight.apex * t * (1 - t);
  }

  get crouched() {
    return this.state === "crouch" || this.move?.low;
  }

  get busy() {
    return ["hit", "attack", "dash"].includes(this.state);
  }

  pose(state) {
    if (this.state !== state) this.age = 0;
    this.state = state;
  }

  step(distance, opponent) {
    const space = (opponent.x - this.x) * this.direction - spacing;
    this.x = Math.max(
      -arenaLimit,
      Math.min(arenaLimit, this.x + this.direction * Math.min(distance, Math.max(0, space))),
    );
  }

  walk(sign, opponent) {
    this.pose(sign > 0 ? "forward" : "backward");
    this.step(sign * walkStep, opponent);
  }

  dash(sign) {
    this.pose("dash");
    this.travel = sign;
  }

  jump(sign) {
    this.pose("jump");
    this.flight = {
      age: 0,
      sign,
      duration: sign < 0 ? 32 : 40,
      apex: sign < 0 ? 1.48 : 1.95,
      distance: sign < 0 ? -1.8 : sign * 3.55,
      attacked: false,
    };
  }

  canStart(move) {
    if (move.special && this.specialCooldown) return false;
    if (move.air !== Boolean(this.flight) || this.flight?.attacked) return false;
    if (!this.busy) return true;
    return (
      this.state === "attack" &&
      this.confirmed &&
      this.move.chains.includes(move.id) &&
      (move.id !== "jab" || this.jabs < 2)
    );
  }

  startAttack(move) {
    this.pose("attack");
    this.age = 0;
    this.move = move;
    if (this.flight) this.flight.attacked = true;
    this.confirmed = this.resolved = false;
  }

  recover() {
    this.move = null;
    this.pose(this.flight ? "jump" : "idle");
  }

  advance(opponent) {
    this.age++;
    this.cooldown--;
    if (this.specialCooldown) this.specialCooldown--;
    if (this.fade > 0) this.fade--;
    if (this.flight) this.advanceFlight(opponent);
    if (this.state === "hit" && --this.stun <= 0) {
      this.recover();
      opponent.endCombo();
    } else if (this.state === "attack" && this.age >= this.move.duration) {
      this.recover();
    } else if (this.state === "dash" && this.age >= 10) {
      this.recover();
    }
  }

  advanceFlight(opponent) {
    const flight = this.flight;
    this.step(flight.distance / flight.duration, opponent);
    if (++flight.age < flight.duration) return;
    this.flight = null;
    if (this.state !== "hit" && !this.move?.special) this.recover();
  }

  endCombo() {
    if (this.combo >= 2) {
      this.lastCombo = this.combo;
      this.fade = 57;
    }
    this.combo = this.jabs = 0;
  }

  // Return the contact height or null if the boxes don't intersect.
  contact(opponent) {
    const distance = (opponent.x - this.x) * this.direction;
    if (distance > this.move.reach + 0.5 || distance < 0) return null;
    const bottom = Math.max(this.height + this.move.bottom, opponent.height);
    const top = Math.min(
      this.height + this.move.top,
      opponent.height + (opponent.crouched ? 2.35 : 3.6),
    );
    return bottom <= top ? (bottom + top) / 2 : null;
  }

  advanceDash(opponent) {
    if (this.state === "dash")
      this.step(this.travel * (this.travel > 0 ? 0.18 : 0.145), opponent);
  }

  resolve(opponent) {
    const move = this.move;
    if (
      !move || move.special ||
      this.resolved ||
      this.age < move.startup ||
      this.age >= move.startup + move.active
    )
      return;
    const y = this.contact(opponent);
    if (y === null) {
      if (this.age === move.startup + move.active - 1) return { outcome: "miss" };
      return;
    }
    this.resolved = true;
    return this.impact(opponent, move, y);
  }

  impact(opponent, move, y) {
    const blocked = opponent.state === "block";
    const scale = blocked ? 0.12 : Math.max(0.45, 1 - this.combo * 0.12);
    opponent.hp = Math.max(0, opponent.hp - move.damage * scale * (this.hp < 25 ? 1.2 : 1));
    if (blocked) this.endCombo();
    else {
      if (!move.special) this.confirmed = true;
      this.combo++;
      this.fade = 0;
      if (move.id === "jab") this.jabs++;
      opponent.takeHit(this, move);
    }
    return {
      outcome: blocked ? "block" : "hit",
      x: opponent.x - this.direction * 0.4,
      y,
      move,
    };
  }

  takeHit(attacker, move) {
    this.endCombo();
    this.move = null;
    this.pose("hit");
    this.age = this.aiHold = 0;
    this.stun = move.stun;
    this.step(move.chains.length || move.air ? -0.09 : -0.32, attacker);
  }
}
