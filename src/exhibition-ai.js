import { specialMove } from "./fighters/specials.js";
import { arenaLimit } from "./fighters/combat.js";

function evade(fighter, opponent, shots) {
  for (const s of shots) {
    if (s.target !== fighter || s.hit) continue;
    const dx = (s.x - fighter.x) * fighter.direction;
    if (s.kind === "rain") {
      if (Math.abs(dx) > 1.8 || s.age < 14) continue;
      const rear = arenaLimit + fighter.x * fighter.direction;
      const front = Math.abs(opponent.x - fighter.x) - 1.35;
      const forward = front > dx + 1.6 && (dx < 0 || rear < 1.6 - dx);
      fighter.walk(forward ? 1 : -1, opponent);
      fighter.aiHold = 0;
      return true;
    }
    if (Math.abs(dx) > 3 || dx < 0 !== Boolean(s.returning) || Math.random() > 0.1) continue;
    if (s.kind === "umbrella") fighter.dash(-1);
    else if (s.y < 1.8) fighter.jump(0);
    else {
      fighter.pose(s.y > 2.65 ? "crouch" : "block");
      fighter.aiHold = 16;
    }
    return true;
  }
  return false;
}

function strike(fighter, moves) {
  if (!moves.length) return false;
  const move = moves[Math.floor(Math.random() * moves.length)];
  fighter.startAttack(move);
  fighter.cooldown = move.duration + 8 + Math.floor(Math.random() * 15);
  return true;
}

export function controlExhibitionFighter(fighter, opponent, shots = []) {
  const distance = Math.abs(fighter.x - opponent.x);
  const options = fighter.moveset.filter(
    (move) => fighter.canStart(move) && move.reach + 0.5 >= distance,
  );
  if (fighter.busy) {
    if (fighter.confirmed && Math.random() < 0.14) return strike(fighter, options);
    return false;
  }
  if (!fighter.flight && evade(fighter, opponent, shots)) return false;
  if (fighter.aiHold > 0) {
    fighter.aiHold--;
    return false;
  }
  if (
    distance > 2.8 &&
    fighter.cooldown <= 0 &&
    !fighter.specialCooldown &&
    Math.random() < 0.035
  ) {
    const move = specialMove(fighter, Math.random() < 0.3);
    if (move && fighter.canStart(move)) return strike(fighter, [move]);
  }
  if (fighter.flight) {
    if (fighter.flight.age >= 16) return strike(fighter, options);
    return false;
  }
  if (opponent.move && distance < 2.9 && fighter.cooldown <= 0 && Math.random() < 0.08) {
    if (opponent.move.top < 1) fighter.jump(0);
    else {
      fighter.pose(opponent.move.bottom > 2.4 ? "crouch" : "block");
      fighter.aiHold = 16;
    }
    return false;
  }
  if (fighter.cooldown <= 0 && Math.random() < 0.025) {
    if (distance > 3 && Math.random() < 0.55) fighter.dash(1);
    else fighter.jump(distance > 2 ? 1 : -1);
    fighter.cooldown = 14;
    return false;
  }
  if (fighter.cooldown <= 0 && options.length) {
    if (opponent.flight && distance < 2)
      return strike(
        fighter,
        options.filter((m) => m.id === "uppercut"),
      );
    if (distance < 2.05 || Math.random() < 0.055)
      return strike(
        fighter,
        options.filter((m) => !opponent.crouched || m.bottom < 2.35),
      );
  }
  if (distance > 1.65) fighter.walk(1, opponent);
  else fighter.pose("idle");
  return false;
}
