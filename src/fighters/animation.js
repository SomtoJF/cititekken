// Sheet cells provide the painted key art. Joint angles are in radians,
// offsets in source pixels, always in local forward-facing coordinates.
function pose(cell, ticks, shift = 0, sink = 0, lean = 0, arm = 0, leg = 0) {
  return { cell, ticks, shift, sink, lean, arm, leg };
}

function stride(sign) {
  return [-1, -0.7, 0, 0.7, 1, 0.7, 0, -0.7].map((s, i) => {
    const lift = Math.sin((i * Math.PI) / 4);
    return {
      ...pose(
        0,
        i % 2 ? 3 : 4,
        sign * 4,
        Math.abs(s) * 7,
        sign * 0.04,
        -0.1 * s * sign,
        s * sign * 0.19,
      ),
      frontLift: Math.max(0, lift) * 0.12,
      backLift: Math.max(0, -lift) * 0.12,
    };
  });
}

function flight(sign) {
  const ticks = sign < 0 ? [3, 4, 4, 5, 5, 4, 4, 3] : [4, 5, 5, 6, 6, 5, 5, 4];
  return ticks.map((n, i) =>
    pose(
      i < 4 ? 7 : 9,
      n,
      0,
      0,
      sign * (0.24 - i * 0.05),
      (i - 4) * 0.045,
      sign * (i - 3) * 0.055,
    ),
  );
}

const p = pose;
export const sequences = {
  idle: [
    p(0, 9),
    p(0, 8, 1, -2, 0.005, -0.03),
    p(0, 7, 2, -4, 0.01, -0.06),
    p(0, 9, 2, -5, 0.015, -0.07),
    p(0, 8, 1, -3, 0.01, -0.04),
    p(0, 7, 0, -1, 0, -0.01),
  ],
  forward: stride(1),
  backward: stride(-1),
  dashForward: [
    p(0, 2, 2, 14, 0.15),
    p(0, 3, 10, 19, 0.29, 0.3, 0.22),
    p(0, 3, 7, 13, 0.21, 0.19, -0.19),
    p(0, 2, 3, 7, 0.09),
  ],
  dashBack: [
    p(0, 2, -3, 8, -0.08),
    p(0, 3, -6, 10, -0.19, -0.1, -0.21),
    p(0, 3, -4, 7, -0.14, 0, 0.18),
    p(0, 2, -1, 3, -0.05),
  ],
  jump: [
    p(7, 5, 0, 0, 0.08),
    p(7, 7, 0, 0, 0.03, 0.1, 0.09),
    p(7, 8, 0, 0, -0.02, 0.15, 0.14),
    p(9, 8, 0, 0, -0.05, 0.1, 0.1),
    p(9, 7, 0, 0, -0.02, 0.05, 0.05),
    p(9, 5),
  ],
  jumpForward: flight(1),
  jumpBack: flight(-1),
  crouch: [
    p(11, 5, 0, 14, 0.1),
    p(11, 9, 1, 20, 0.14),
    p(11, 8, 2, 23, 0.16, -0.06),
    p(11, 8, 1, 18, 0.13, -0.02),
  ],
  jab: [p(2, 3, 3), p(3, 1, 10, 2, 0, 0.16), p(3, 3, 34, 0, 0.04), p(4, 8, 7)],
  cross: [
    p(5, 4, -6),
    p(5, 3, 6, 7, 0.12),
    p(6, 3, 38, 0, 0.07),
    p(6, 2, 21, 4, 0, 0.1),
    p(4, 4, 12),
    p(2, 6),
  ],
  "front-kick": [
    p(7, 4),
    p(7, 2, 5, 0, -0.06, 0, 0.14),
    p(8, 3, 28, 0, 0, 0, -0.21),
    p(8, 2, 17, 0, 0.04, 0, -0.26),
    p(9, 8),
  ],
  roundhouse: [
    p(2, 4, -4, 9),
    p(7, 5, 0, 0, -0.05),
    p(7, 3, 6, 0, -0.13, 0, 0.18),
    p(8, 4, 40, 0, -0.06, 0, 0.14),
    p(8, 4, 24, 0, -0.02, 0, 0.04),
    p(9, 6, 4),
    p(0, 7, 0, 8),
  ],
  uppercut: [
    p(11, 4, 0, 4),
    p(5, 4, 6, 34, 0.2),
    p(6, 2, 23, 5, 0.04, 0.57),
    p(14, 3, 34, 0, -0.08, -0.1),
    p(14, 4, 27, 0, -0.12),
    p(5, 7, 10),
    p(2, 9, 0, 7),
  ],
  "power-strike": [
    p(5, 7, -8, 7, -0.08),
    p(5, 6, -13, 18, -0.14, 0.2),
    p(5, 3, 9, 14, 0.18),
    p(6, 4, 55, 10, 0.13, -0.19),
    p(6, 5, 39, 9, 0.09, -0.14),
    p(4, 8, 17, 7),
    p(0, 9, 4, 4),
  ],
  "jump-punch": [
    p(5, 4, 0, 0, 0.14),
    p(6, 5, 23, 0, 0.2, -0.32),
    p(6, 2, 16, 0, 0.16, -0.25),
    p(4, 3, 4, 0, 0.1),
    p(9, 4, 0, 0, 0.06),
  ],
  "jump-kick": [
    p(7, 4, 0, 0, -0.1),
    p(7, 2, 0, 0, -0.14, 0, 0.21),
    p(8, 6, 17, 0, -0.08, 0, -0.47),
    p(8, 3, 6, 0, 0, 0, -0.35),
    p(9, 7, 0, 0, 0.09),
  ],
  "crouching-punch": [
    p(11, 5, 2, 17, 0.17),
    p(3, 3, 22, 77, 0.24, -0.32),
    p(11, 4, 12, 22, 0.22),
    p(11, 5, 2, 18, 0.14),
  ],
  "crouching-kick": [
    p(11, 8, 0, 24, 0.13),
    p(8, 4, 27, 88, -0.12, 0, -0.58),
    p(9, 6, 5, 63, 0.1),
    p(11, 8, 0, 19, 0.12),
  ],
  block: [p(10, 4), p(10, 6, -3, 5, -0.03), p(10, 6, -1, 3, -0.01)],
  hit: [p(12, 4, -6, 0, -0.1), p(12, 4, -4, 5, -0.03), p(13, 8)],
  victory: [p(14, 14, 0, 5, 0, 0.09), p(14, 18)],
  knockout: [p(13, 18, -8, 16, -0.17), p(15, 1)],
};

const casts = {
  special: [
    p(5, 5, -9, 10, -0.12),
    p(2, 5, -6, 14, -0.08, 0.42),
    p(6, 4, 19, 0, 0.07, 0.24),
    p(3, 5, 14, 0, 0.12, 0.08),
    p(4, 6, 6, 6),
    p(0, 5),
  ],
  "crouching-special": [
    p(11, 5, 0, 14),
    p(5, 5, -7, 85, 0.2),
    p(6, 4, 16, 94, 0.24, -0.24),
    p(3, 5, 13, 90, 0.2, -0.19),
    p(11, 6, 5, 22, 0.19),
    p(11, 5, 0, 14),
  ],
  "jump-special": [
    p(7, 5, 0, 0, -0.14),
    p(5, 5, -4, 0, -0.14, 0.3),
    p(6, 4, 12, 0, 0.29, -0.4),
    p(3, 5, 10, 0, 0.21, -0.35),
    p(4, 6, 4, 0, 0.15),
    p(9, 5),
  ],
};

export function sample(name, tick) {
  const sequence = sequences[name] ?? casts[name];
  if (name !== "hit" && name !== "knockout")
    tick %= sequence.reduce((total, key) => total + key.ticks, 0);
  for (const key of sequence) {
    if (tick < key.ticks) return key;
    tick -= key.ticks;
  }
  return sequence.at(-1);
}

export function animationFor(fighter, arena) {
  if (arena.phase === "roundEnd" || arena.phase === "matchEnd")
    return sample(
      fighter.hp ? "victory" : "knockout",
      arena.phase === "matchEnd" ? 31 : Math.floor(arena.phaseTime * 60),
    );
  if (fighter.move) return sample(fighter.move.id, fighter.age);
  if (fighter.state === "jump") {
    const { sign, age } = fighter.flight;
    return sample(sign > 0 ? "jumpForward" : sign < 0 ? "jumpBack" : "jump", age);
  }
  if (fighter.state === "dash")
    return sample(fighter.travel > 0 ? "dashForward" : "dashBack", fighter.age);
  return sample(fighter.state, fighter.age);
}
