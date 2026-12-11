function attack(id, startup, active, recovery, reach, bottom, top, damage, stun, chains = []) {
  return {
    id,
    name: id.replaceAll("-", " ").toUpperCase(),
    startup,
    active,
    recovery,
    duration: startup + active + recovery,
    reach,
    bottom,
    top,
    damage,
    stun,
    chains,
    air: id.startsWith("jump-"),
    low: id.startsWith("crouching-"),
  };
}

// Reach measured from the attacker's pivot. Heights relative to their feet.
export const exhibitionMoves = [
  attack("jab", 4, 3, 8, 1.6, 2.75, 3.2, 6, 11, ["jab", "cross"]),
  attack("cross", 7, 3, 12, 1.85, 2.65, 3.1, 10, 19, ["roundhouse", "power-strike"]),
  attack("front-kick", 6, 3, 10, 1.95, 1.45, 2, 8, 15, ["roundhouse"]),
  attack("roundhouse", 12, 4, 17, 2.3, 2.5, 3, 15, 19),
  attack("uppercut", 8, 5, 20, 1.55, 1.25, 4.65, 13, 21),
  attack("power-strike", 16, 4, 22, 2.05, 1.85, 2.55, 19, 24),
  attack("crouching-punch", 5, 3, 9, 1.55, 1, 1.55, 5, 13, ["uppercut"]),
  attack("crouching-kick", 8, 4, 14, 2, 0.15, 0.6, 9, 15),
  attack("jump-punch", 4, 5, 9, 1.7, 1.6, 2.4, 7, 16),
  attack("jump-kick", 6, 6, 10, 2.1, 0.85, 1.65, 10, 21),
];
