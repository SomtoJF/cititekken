function strike(fighter, moves) {
  if (!moves.length) return false;
  const move = moves[Math.floor(Math.random() * moves.length)];
  fighter.startAttack(move);
  fighter.cooldown = move.duration + 8 + Math.floor(Math.random() * 15);
  return true;
}

export function controlExhibitionFighter(fighter, opponent) {
  const distance = Math.abs(fighter.x - opponent.x);
  const options = fighter.moveset.filter(
    (move) => fighter.canStart(move) && move.reach + 0.5 >= distance,
  );
  if (fighter.busy) {
    if (fighter.confirmed && Math.random() < 0.14) return strike(fighter, options);
    return false;
  }
  if (fighter.flight) {
    if (fighter.flight.age >= 16) return strike(fighter, options);
    return false;
  }
  if (fighter.aiHold > 0) {
    fighter.aiHold--;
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
