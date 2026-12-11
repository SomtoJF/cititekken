import test from "node:test";
import assert from "node:assert/strict";
import { Arena } from "../src/arena.js";
import { Combatant } from "../src/fighters/combat.js";
import { sequences } from "../src/fighters/animation.js";
import { exhibitionMoves } from "../src/fighters/moves.js";
import { PlayerControls } from "../src/player-controls.js";
import { controlExhibitionFighter } from "../src/exhibition-ai.js";
import { roster } from "../src/fighters/roster.js";
import * as THREE from "three";

function pair(distance = 1.45) {
  return [0, 1].map((slot) => {
    const fighter = new Combatant(slot);
    fighter.moveset = exhibitionMoves;
    fighter.x = (-fighter.direction * distance) / 2;
    return fighter;
  });
}
function move(id) {
  return exhibitionMoves.find((m) => m.id === id);
}
function tick(a, b, controls) {
  a.advance(b);
  b.advance(a);
  controls?.update(a, b);
  a.advanceDash(b);
  return a.resolve(b);
}

test("120 timed poses, attack sequences match simulation", () => {
  assert.equal(Object.values(sequences).flat().length, 120);
  for (const m of exhibitionMoves) {
    assert.equal(
      sequences[m.id].reduce((n, p) => n + p.ticks, 0),
      m.duration,
      m.id,
    );
    const [a, b] = pair();
    if (m.air) a.jump(0);
    a.startAttack(m);
    for (let frame = 0; frame < m.duration; frame++) {
      assert.equal(a.age, frame);
      if (frame === m.startup + m.active - 1) b.x = 1;
      else b.x = 5;
      const impact = a.resolve(b);
      assert.equal(Boolean(impact), frame === m.startup + m.active - 1, m.id);
      a.advance(b);
    }
    assert.equal(a.move, null);
  }
});

test("six opportunities for queued inputs", () => {
  for (const remaining of [6, 7]) {
    const [a, b] = pair(),
      c = new PlayerControls();
    a.pose("hit");
    a.stun = remaining;
    c.press("KeyJ", false, 1);
    c.release("KeyJ");
    for (let i = 0; i < remaining; i++) tick(a, b, c);
    assert.equal(a.move?.id, remaining === 6 ? "jab" : undefined);
  }
});

test("arrow dash, jump direction locked and back arc shorter", () => {
  const [a, b] = pair(9),
    c = new PlayerControls();
  c.press("KeyD", false, 1);
  c.release("KeyD");
  c.press("ArrowRight", false, 1);
  tick(a, b, c);
  assert.equal(a.state, "dash");
  for (let i = 0; i < 10; i++) tick(a, b, c);
  c.press("ArrowUp", false, 1);
  tick(a, b, c);
  const x = a.x;
  c.release("ArrowRight");
  c.press("KeyA", false, 1);
  for (let i = 0; i < 40; i++) tick(a, b, c);
  assert.ok(a.x - x > 3.4);
  a.jump(-1);
  assert.ok(a.flight.duration < 40 && Math.abs(a.flight.distance) < 3.4);
});

test("high, low, anti-air and block", () => {
  const [a, b] = pair();
  a.startAttack(move("jab"));
  b.pose("crouch");
  assert.equal(a.contact(b), null);
  b.jump(0);
  b.flight.age = 20;
  a.startAttack(move("crouching-kick"));
  assert.equal(a.contact(b), null);
  a.startAttack(move("uppercut"));
  assert.ok(a.contact(b) > 2);
  b.resetRound();
  b.x = 0.8;
  b.pose("block");
  a.combo = 2;
  a.age = a.move.startup;
  assert.equal(a.resolve(b).outcome, "block");
  assert.equal(a.combo, 0);
  assert.equal(a.fade, 57);
  assert.equal(a.canStart(move("cross")), false);
});

for (const chain of [
  ["jab", "jab", "cross"],
  ["jab", "cross", "roundhouse"],
  ["crouching-punch", "uppercut"],
  ["jump-kick", "jab", "cross", "power-strike"],
])
  test(chain.join(" → "), () => {
    const [a, b] = pair();
    if (chain[0] === "jump-kick") {
      a.jump(0);
      a.flight.age = 29;
    }
    for (const [index, id] of chain.entries()) {
      const m = move(id);
      if (a.flight && !m.air) while (a.flight) tick(a, b);
      assert.ok(a.canStart(m), id);
      a.startAttack(m);
      const health = b.hp;
      for (let i = 0; i < m.startup; i++) tick(a, b);
      assert.equal(a.combo, index + 1);
      assert.ok(Math.abs(health - b.hp - m.damage * (1 - index * 0.12)) < 1e-6);
    }
    while (b.stun) tick(a, b);
    assert.equal(a.combo, 0);
    assert.equal(a.lastCombo, chain.length);
    for (let i = 0; i < 48; i++) tick(a, b);
    assert.equal(a.fade, 9);
    for (let i = 0; i < 9; i++) tick(a, b);
    assert.equal(a.fade, 0);
  });

test("CPU counters airborne opponent and chains confirmed attacks", (t) => {
  const [a, b] = pair();
  t.mock.method(Math, "random", () => 0.5);
  b.jump(0);
  a.cooldown = 0;
  assert.ok(controlExhibitionFighter(a, b));
  assert.equal(a.move.id, "uppercut");
  a.startAttack(move("jab"));
  a.confirmed = true;
  Math.random.mock.mockImplementation(() => 0.05);
  assert.ok(controlExhibitionFighter(a, b));
  assert.equal(a.move.id, "jab");
});

test("fixed steps and stable camera for both orientations at 30, 60 and 144Hz", () => {
  for (const fps of [30, 60, 144])
    for (const order of [Object.values(roster), Object.values(roster).reverse()]) {
      const fighters = pair(9);
      fighters.forEach((f, i) => Object.setPrototypeOf(f, order[i].prototype));
      const camera = new THREE.PerspectiveCamera(37, 1.6, 0.1, 140);
      const arena = Object.assign(Object.create(Arena.prototype), {
        fighters,
        camera,
        cameraDistance: 13,
        phase: "fight",
        accumulator: 0,
        speed: 1,
        step() {
          tick(...fighters);
          this.ticks++;
        },
        ticks: 0,
      });
      arena.updateCamera();
      const position = camera.position.clone();
      fighters[0].jump(1);
      for (let i = 0; i < fps; i++) arena.simulate(1 / fps);
      arena.updateCamera();
      assert.equal(arena.ticks, 60);
      assert.ok(Math.abs(fighters[0].x + 0.95) < 1e-6);
      assert.ok(camera.position.equals(position));
    }
});

test("keyboard variants select standing, crouching, forward and aerial moves", () => {
  for (const [chord, id] of [
    ["KeyJ", "jab"],
    ["KeyK", "front-kick"],
    ["KeyL", "roundhouse"],
    ["KeyI", "cross"],
    ["KeyS KeyI", "uppercut"],
    ["ArrowDown KeyJ", "crouching-punch"],
    ["KeyS KeyK", "crouching-kick"],
    ["ArrowRight KeyI", "power-strike"],
    ["KeyW KeyJ", "jump-punch"],
    ["ArrowUp KeyL", "jump-kick"],
  ]) {
    const [a, b] = pair();
    const c = new PlayerControls();
    for (const key of chord.split(" ")) c.press(key, false, 1);
    tick(a, b, c);
    tick(a, b, c);
    assert.equal(a.move?.id, id);
    c.clear();
    assert.equal(c.queue.length, 0);
  }
});

test("switching sheets keeps each layout, mirrored UVs and local pivot", () => {
  for (const Fighter of Object.values(roster)) {
    const first = new THREE.Texture(),
      second = new THREE.Texture();
    const f = Object.assign(Object.create(Fighter.prototype), {
      profile: Fighter.profile,
      rig: { bindCell() {} },
      sprite: { material: {} },
      sheets: [
        { texture: first, columns: 4, rows: 4 },
        { texture: second, columns: 2, rows: 3, pivots: [0, 12] },
      ],
    });
    f.setFrame(17);
    assert.equal(f.sprite.material.map, second);
    assert.equal(f.pivot, 12);
    assert.equal(Math.sign(second.repeat.x), f.profile.atlasDirection);
    f.setFrame(0);
    assert.equal(f.sprite.material.map, first);
    assert.equal(first.repeat.x * 2, second.repeat.x);
    assert.ok(first.repeat.y < second.repeat.y);
  }
});

test("Tinubu kick and recovery share a gutter and retain full cell height", () => {
  const texture = new THREE.Texture();
  const f = Object.assign(Object.create(roster.tinubu.prototype), {
    profile: roster.tinubu.profile,
    direction: 1,
    rig: { bindCell() {} },
    sprite: { material: {}, scale: new THREE.Vector3() },
    sheets: [{ texture, columns: 4, rows: 4 }],
  });
  f.setFrame(8);
  assert.equal(texture.repeat.y, (1 - 0.006) / 4);
  assert.equal(texture.repeat.x, (280 / 256 - 0.006) / 4);
  assert.equal(f.pivot, 62);
  f.setFrame(9);
  assert.equal(texture.repeat.y, (1 - 0.006) / 4);
  assert.equal(texture.offset.x, (1 + 24 / 256 + 0.003) / 4);
  assert.equal(f.pivot, 12);
  f.setFrame(0);
  assert.equal(f.sprite.scale.x, 2.8 / 256);
});
