export function controlExhibitionFighter(fighter, opponent, dt) {
  const distance = Math.abs(fighter.x - opponent.x);
  if (
    opponent.state === "attack" &&
    opponent.elapsed < 0.2 &&
    fighter.cooldown <= 0 &&
    distance < 2.8 &&
    Math.random() < dt * 4
  ) {
    fighter.guard();
    return false;
  }

  if (distance > 1.8) {
    fighter.walk(dt * (distance > 3 ? 1.65 : 0.85));
  } else {
    fighter.state = "idle";
    if (distance < 1.4) fighter.x -= fighter.direction * dt * 0.8;
  }

  if (fighter.cooldown > 0 || distance >= 2.8) return false;
  if (Math.random() < 0.18) {
    fighter.guard();
    return false;
  }

  const moves = fighter.moveset.filter((move) => move.range > distance - 0.25);
  if (!moves.length) {
    fighter.cooldown = 0.1;
    return false;
  }
  const move = moves[Math.floor(Math.random() * moves.length)];
  fighter.startAttack(move);
  return true;
}
