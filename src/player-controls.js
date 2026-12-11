import { specialMove } from "./fighters/specials.js";

const keys = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "jump",
  KeyW: "jump",
  ArrowDown: "down",
  KeyS: "down",
  KeyJ: "jab",
  KeyI: "cross",
  KeyK: "front-kick",
  KeyL: "roundhouse",
  KeyU: "special",
  KeyO: "block",
};

function attackFor(action, down, forward, airborne) {
  if (airborne) return { jab: "jump-punch", roundhouse: "jump-kick" }[action];
  if (down)
    return (
      { jab: "crouching-punch", "front-kick": "crouching-kick", cross: "uppercut" }[action] ??
      action
    );
  return forward && action === "cross" ? "power-strike" : action;
}

export class PlayerControls {
  constructor() {
    this.clear();
  }

  clear() {
    this.held = new Map();
    this.queue = [];
    this.tick = 0;
    this.tap = null;
  }

  holds(action) {
    return [...this.held.values()].includes(action);
  }

  get horizontal() {
    return Number(this.holds("right")) - Number(this.holds("left"));
  }

  press(code, repeat, facing) {
    const action = keys[code];
    if (!action) return false;
    if (repeat || this.held.has(code)) return true;
    const alreadyHeld = this.holds(action);
    this.held.set(code, action);
    if (alreadyHeld || action === "block" || action === "down") return true;
    const sign = this.horizontal * facing;
    const input = { action, sign, down: this.holds("down"), expires: this.tick + 6 };
    if (action === "left" || action === "right") {
      if (this.tap?.action !== action || this.tick - this.tap.tick > 12) {
        this.tap = { action, tick: this.tick };
        return true;
      }
      this.tap = null;
      input.action = "dash";
    }
    this.queue.push(input);
    return true;
  }

  release(code) {
    this.held.delete(code);
  }

  update(fighter, opponent) {
    this.queue = this.queue.filter((input) => input.expires > this.tick);
    this.tick++;
    if (!fighter.busy && !fighter.flight && this.holds("block")) {
      fighter.pose("block");
      return false;
    }
    const sign = this.horizontal * fighter.direction;
    for (const input of this.queue) {
      const { action, down } = input;
      if (action === "jump" || action === "dash") {
        if (fighter.busy || fighter.flight) continue;
        fighter[action](input.sign || sign);
      } else {
        const id = attackFor(action, down, input.sign > 0, fighter.flight);
        const move =
          action === "special"
            ? specialMove(fighter, down)
            : fighter.moveset.find((move) => move.id === id);
        if (!move || !fighter.canStart(move)) continue;
        fighter.startAttack(move);
      }
      this.queue.splice(this.queue.indexOf(input), 1);
      return fighter.state === "attack";
    }
    if (!fighter.busy && !fighter.flight) {
      if (this.holds("down")) fighter.pose("crouch");
      else if (sign) fighter.walk(sign, opponent);
      else fighter.pose("idle");
    }
    return false;
  }
}
