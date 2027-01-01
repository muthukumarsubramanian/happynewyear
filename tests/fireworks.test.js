import test from 'node:test';
import assert from 'node:assert/strict';
import { Show, SHAPES, MAX_SPARKS, burst, countdown, launchSpeed, makeStars } from '../js/fireworks.js';

test('countdown shows 3, 2, 1 with one second each', async () => {
  const shown = [], waits = [];
  await countdown(3, (n) => shown.push(n), async (ms) => waits.push(ms));
  assert.deepEqual(shown, [3, 2, 1]);
  assert.deepEqual(waits, [1000, 1000, 1000]);
});

test('every shape bursts into finite sparks from its centre', () => {
  for (const shape of SHAPES) {
    const sparks = burst(50, 60, { shape });
    assert.ok(sparks.length > 0);
    for (const s of sparks) {
      assert.deepEqual([s.x, s.y], [50, 60]);
      assert.ok(Number.isFinite(s.vx) && Number.isFinite(s.vy) && s.life > 0);
    }
  }
});

test('launch speed is zero for no height and grows with height', () => {
  assert.equal(launchSpeed(-5), 0);
  assert.ok(launchSpeed(400) > launchSpeed(100));
});

test('a rocket bursts near its target and the sparks burn out', () => {
  let bursts = 0;
  const show = new Show({ onBurst: () => bursts++ });
  show.resize(400, 800);
  show.launch(200, 200);
  let y;
  for (let i = 0; i < 600 && !bursts; i++) { y = show.rockets[0].y; show.step(1 / 60); }
  assert.equal(bursts, 1);
  assert.ok(Math.abs(y - 200) < 20, `burst at ${y}`);
  for (let i = 0; i < 300; i++) show.step(1 / 60);
  assert.equal(show.sparks.length, 0);
});

test('a tap at the very bottom still sends a rocket up', () => {
  const show = new Show();
  show.resize(400, 800);
  show.launch(200, 790);
  assert.ok(show.rockets[0].target < 800);
});

test('spark count stays capped', () => {
  const show = new Show();
  show.resize(400, 800);
  for (let i = 0; i < 60; i++) show.explode(100, 100);
  assert.ok(show.sparks.length <= MAX_SPARKS);
});

test('stars fill the sky without exceeding the cap', () => {
  const stars = makeStars(3000, 2000);
  assert.equal(stars.length, 130);
  for (const s of stars) assert.ok(s.x >= 0 && s.x <= 3000 && s.y >= 0 && s.y <= 2000);
  assert.ok(makeStars(375, 667).length > 20);
});
