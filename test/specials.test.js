import test from "node:test";
import assert from "node:assert/strict";
import { Arena } from "../src/arena.js";
import { roster, fighterIds } from "../src/fighters/roster.js";
import { Combatant } from "../src/fighters/combat.js";
import { exhibitionMoves } from "../src/fighters/moves.js";
import { animationFor } from "../src/fighters/animation.js";
import { PlayerControls } from "../src/player-controls.js";
import { SpecialField, specialMove, specials } from "../src/fighters/specials.js";
import { controlExhibitionFighter } from "../src/exhibition-ai.js";

function duel(id, other = "obi") {
  const [a, b] = [id, other].map((name, slot) =>
    Object.assign(new Combatant(slot), {
      profile: roster[name].profile,
      moveset: exhibitionMoves,
    }),
  );
  const field = new SpecialField();
  const impacts = [];
  function step(count = 1) {
    for (let i = 0; i < count; i++) {
      a.advance(b);
      b.advance(a);
      field.advance((owner, target, impact) => impacts.push(impact));
      field.release(a, b);
      field.release(b, a);
    }
  }
  return { a, b, field, impacts, step };
}

test("20 ordered matches release on both sides and reset cleanly", () => {
  assert.equal(fighterIds.length, 5);
  for (const id of fighterIds)
    for (const other of fighterIds) {
      if (id === other) continue;
      const { a, b, field, step } = duel(id, other);
      for (const fighter of [a, b]) fighter.startAttack(specialMove(fighter));
      step(10);
      assert.deepEqual(
        field.shots.map((s) => s.owner.slot),
        [0, 1],
      );
      step(180);
      assert.equal(field.shots.length, 0);
      a.startAttack(specialMove(a));
      step(10);
      const arena = Object.assign(Object.create(Arena.prototype), {
        field,
        fighters: [a, b],
        playerControls: new PlayerControls(),
      });
      arena.newRound();
      assert.equal(arena.field.shots.length, 0);
      assert.equal(a.specialCooldown, 0);
    }
});

for (const id of fighterIds)
  for (const stance of ["special", "crouching-special", "jump-special"]) {
    test(id + " " + stance, () => {
      const { a, b, field, step } = duel(id);
      const controls = new PlayerControls();
      if (stance === "jump-special") {
        a.jump(-1);
        step(27);
      }
      if (stance === "crouching-special") controls.press("ArrowDown", false, 1);
      controls.press("KeyU", false, 1);
      controls.update(a, b);
      assert.equal(a.move.id, stance);
      for (let i = 0; i < 10; i++) {
        assert.ok(animationFor(a, { phase: "fight" }));
        assert.equal(field.shots.length, 0);
        step();
      }
      assert.equal(field.shots.length, 1);
      if (stance === "jump-special") assert.ok(Math.abs(a.x + 4.1) < 1e-6);
      assert.equal(a.specialCooldown, specials[id].cooldown);
      step(a.specialCooldown - 1);
      assert.equal(a.canStart(specialMove(a, true)), false);
      step();
      assert.equal(a.canStart(specialMove(a)), true);
    });
  }

test("rain locks at release, warns 60 frames, then ticks seven times through guard without stun", () => {
  const { a, b, field, step } = duel("tinubu");
  b.pose("block");
  a.startAttack(specialMove(a));
  b.x = 1;
  step(10);
  assert.equal(field.shots[0].x, 1);
  step(60);
  for (let i = 0; i < 7; i++) {
    step(14);
    assert.equal(b.hp, 100 - i * 2);
    step();
    assert.equal(b.hp, 98 - i * 2);
    assert.equal(b.state, "block");
    assert.equal(a.combo, 0);
  }
  assert.equal(field.shots.length, 0);
});

test("leaving rain stops damage instantly, reentry resumes on next tick", () => {
  const { a, b, step } = duel("tinubu");
  a.startAttack(specialMove(a));
  step(85);
  b.x += 1.61;
  step(45);
  assert.equal(b.hp, 98);
  b.x -= 0.02;
  step(45);
  assert.equal(b.hp, 92);
});

test("broom opens at apex, drifts down and collapses on contact", () => {
  const { a, b, field, step } = duel("portable");
  a.startAttack(specialMove(a));
  step(10);
  const shot = field.shots[0];
  assert.equal(shot.kind, "broom");
  step(21);
  assert.equal(shot.kind, "umbrella");
  const { x, y } = shot;
  step();
  assert.ok(shot.x > x && shot.y < y);
  step(20);
  assert.equal(b.hp, 88);
  assert.equal(field.effects[0].kind, "umbrella");
});

test("beret strikes once on each pass", () => {
  const { a, b, step, impacts } = duel("sowore");
  a.startAttack(specialMove(a));
  step(46);
  assert.equal(impacts.length, 1);
  step(36);
  assert.equal(impacts.length, 2);
  assert.equal(b.hp, 86);
});

test("cash releases every four frames and scales successive hits", () => {
  const { a, b, field, step } = duel("gehgeh");
  a.startAttack(specialMove(a));
  step(18);
  assert.deepEqual(
    field.shots.map((s) => s.age),
    [8, 4, 0],
  );
  step(25);
  assert.equal(a.combo, 3);
  assert.ok(Math.abs(100 - b.hp - 4 * (1 + 0.88 + 0.76)) < 1e-6);
});

test("startup interruption, projectile clash, and chip damage", () => {
  const { a, b, field, step } = duel("obi", "obi");
  a.startAttack(specialMove(a));
  step(9);
  a.takeHit(b, exhibitionMoves[0]);
  step(12);
  assert.equal(field.shots.length, 0);
  assert.equal(a.specialCooldown, 0);
  for (const f of [a, b]) f.startAttack(specialMove(f));
  step(20);
  assert.equal(field.shots.length, 0);
  assert.equal(field.effects.length, 2);
  assert.equal(a.hp + b.hp, 200);
  step(90);
  b.pose("block");
  a.startAttack(specialMove(a));
  step(30);
  assert.equal(b.hp, 98.8);
  assert.equal(a.combo, 0);
});

test("CPU escapes warning area, jumps low throws and casts at range", (t) => {
  const { a, b, field, step } = duel("tinubu");
  t.mock.method(Math, "random", () => 0);
  a.startAttack(specialMove(a));
  step(24);
  for (let i = 0; i < 45; i++) {
    controlExhibitionFighter(b, a, field.shots);
    step();
  }
  assert.ok(Math.abs(b.x - field.shots[0].x) > 1.6);
  b.resetRound();
  controlExhibitionFighter(b, a, [{ kind: "cash", target: b, x: b.x - 2, y: 1 }]);
  assert.ok(b.flight);
  b.resetRound();
  b.cooldown = 0;
  controlExhibitionFighter(b, a);
  assert.ok(b.move.special);
});
