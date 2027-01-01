import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createStroll } from '../js/stroll.js';

// GSAP keeps a clock running; unref it so the tests can finish.
const browser = { setTimeout: (...args) => setTimeout(...args).unref(), clearTimeout, console };
browser.window = browser.self = browser;
vm.runInNewContext(readFileSync(new URL('../js/gsap.min.js', import.meta.url), 'utf8'), browser);
const { gsap } = browser;

function setup() {
  globalThis.innerWidth = 1000;
  globalThis.innerHeight = 800;
  const transforms = {};
  const part = (name) => ({ dataset: { part: name, at: '0 0' }, querySelectorAll: () => [], setAttribute: (_, v) => { transforms[name] = v; } });
  const stage = { style: {}, clientHeight: 200, querySelector: () => ({ ...part('body'), querySelectorAll: () => [part('head')] }) };
  return { stage, transforms, stroll: createStroll(stage, { style: {} }, gsap) };
}

test('before the story starts, the family stands in the middle looking up', () => {
  const { stage, transforms } = setup();
  assert.equal(stage.style.transform, 'translateX(0px)');
  assert.match(transforms.head, /rotate\(-2\d/);
});

test('starting the story brings them in from off screen', () => {
  const { stage, stroll } = setup();
  stroll.start();
  assert.ok(parseFloat(stage.style.transform.slice(11)) < -500, stage.style.transform);
  gsap.globalTimeline.clear();
  gsap.ticker.sleep();
});
