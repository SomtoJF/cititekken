// Timings and velocities use the combat clock (60 steps per second).
export const specials = {
  tinubu: {
    name: "Subsidy Removal",
    kind: "rain",
    damage: 2,
    label: "2 × 7",
    cooldown: 240,
    description:
      "Marks the opponent’s position for 1s. Fuel rain bypasses guard for 1.75s. Move out to escape.",
  },
  portable: {
    name: "Political Tools",
    kind: "broom",
    damage: 12,
    cooldown: 120,
    description: "A spinning broom opens into an umbrella at the peak, then drifts down.",
  },
  obi: {
    name: "Go and Verify",
    kind: "calculator",
    damage: 10,
    cooldown: 90,
    description: "A fast calculator skims across the arena and shatters into numbers.",
  },
  gehgeh: {
    name: "Financial Mistake",
    kind: "cash",
    damage: 4,
    label: "4 × 3",
    cooldown: 150,
    description: "Throws three cash bundles four frames apart along different arcs.",
  },
  sowore: {
    name: "Revolution Now",
    kind: "beret",
    damage: 7,
    label: "7 per pass",
    cooldown: 180,
    description: "A spinning beret can strike once on the way out and once on return.",
  },
};

export function specialMove(fighter, down = false) {
  const special = specials[fighter.profile?.id];
  if (!special) return;
  const air = Boolean(fighter.flight);
  const low = !air && down;
  return {
    ...special,
    special: true,
    air,
    low,
    chains: [],
    startup: 10,
    duration: 30,
    id: air ? "jump-special" : low ? "crouching-special" : "special",
    stun: special.kind === "cash" ? 13 : 16,
  };
}

function launch(owner, target, move, index) {
  const { kind, low, air } = move;
  const x = owner.x + owner.direction * 0.86;
  const y = owner.height + (low ? 1.35 : air ? 2 : 2.55);
  const shot = { owner, target, move, kind, x, y, age: 0, radius: 0.23 };
  const angle = low ? 0.04 : air ? -0.052 : 0;
  const distance = Math.abs(target.x - x);
  switch (kind) {
    case "rain":
      return { ...shot, source: x, x: target.x };
    case "beret":
      return {
        ...shot,
        start: x,
        startY: y,
        arc: 0.7 + angle * 6,
        range: Math.min(9, distance + 1.8),
      };
    case "broom": {
      const vy = 0.185 + angle;
      const apex = Math.ceil(vy / 0.009);
      const drift = 0.032;
      const descent = (y + (vy * apex) / 2 - 2) / 0.055;
      const vx = Math.max(0.025, Math.min(0.22, (distance - drift * descent) / apex));
      return { ...shot, vx, vy, gravity: 0.009, drift };
    }
    case "calculator":
      return { ...shot, vx: 0.255, vy: 0.027 + angle, gravity: 0.004 };
    case "cash":
      return {
        ...shot,
        vx: 0.17 + index * 0.01,
        vy: 0.045 + index * 0.03 + angle,
        gravity: 0.008,
      };
  }
}

function fly(s) {
  if (s.kind === "beret") {
    const t = Math.min(1, s.age / 36);
    const arc = 4 * t * (1 - t);
    if (s.returning) {
      s.x += (s.owner.x - s.x) / (37 - s.age);
      s.y = 2 - arc * 0.75 + t * s.owner.height;
    } else {
      s.x = s.start + s.owner.direction * s.range * t;
      s.y = s.startY * (1 - t) + 2 * t + arc * s.arc;
    }
    if (t === 1 && s.returning) s.done = true;
    return;
  }
  s.x += s.owner.direction * s.vx;
  s.y += s.vy;
  s.vy -= s.gravity;
  if (s.kind === "broom" && s.vy <= 0) {
    Object.assign(s, { kind: "umbrella", vx: s.drift, vy: -0.055, gravity: 0, radius: 0.48 });
  }
}

function rain(s) {
  if (s.age <= 60) return;
  if (s.age % 15 === 0 && Math.abs(s.target.x - s.x) <= 1.6)
    s.target.hp = Math.max(0, s.target.hp - s.move.damage);
  s.done = s.age >= 165;
}

function overlaps(s, target) {
  return (
    Math.abs(s.x - target.x) <= 0.48 + s.radius &&
    s.y + s.radius >= target.height &&
    s.y - s.radius <= target.height + (target.crouched ? 2.35 : 3.6)
  );
}

export class SpecialField {
  shots = [];
  effects = [];

  release(owner, target) {
    const move = owner.move;
    if (!move?.special) return;
    const elapsed = owner.age - move.startup;
    if (elapsed < 0 || elapsed % 4 || elapsed > (move.kind === "cash" ? 8 : 0)) return;
    if (!elapsed) owner.specialCooldown = move.cooldown;
    this.shots.push(launch(owner, target, move, elapsed / 4));
  }

  breakShot(s) {
    s.done = true;
    this.effects.push({ kind: s.kind, x: s.x, y: s.y, age: 0 });
  }

  collide(s, present) {
    if (s.done || s.kind === "rain") return;
    const other = this.shots.find(
      (p) =>
        !p.done &&
        p.owner !== s.owner &&
        p.kind !== "rain" &&
        Math.hypot(s.x - p.x, s.y - p.y) <= s.radius + p.radius,
    );
    if (other) {
      this.breakShot(s);
      this.breakShot(other);
      return;
    }
    if (!s.hit && overlaps(s, s.target)) {
      present(s.owner, s.target, s.owner.impact(s.target, s.move, s.y));
      s.hit = true;
      if (s.kind !== "beret") this.breakShot(s);
    } else if (s.y <= 0 || Math.abs(s.x) > 8) this.breakShot(s);
    if (s.kind === "beret" && s.age === 36 && !s.returning)
      Object.assign(s, { returning: true, age: 0, hit: false });
  }

  advance(present) {
    this.effects = this.effects.filter((e) => ++e.age < 24);
    for (const shot of this.shots) {
      shot.age++;
      if (shot.kind === "rain") rain(shot);
      else fly(shot);
    }
    for (const shot of this.shots) this.collide(shot, present);
    this.shots = this.shots.filter((s) => !s.done);
  }
}
