import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { family, lanterns } from '../js/characters.js';

const svg = family();
const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');

test('the family is four people and a dog', () => {
  assert.equal(svg.match(/class="person"/g).length, 4);
  assert.equal(svg.match(/class="dog"/g).length, 1);
});

test('the drawing has balanced tags and no missing values', () => {
  assert.doesNotMatch(svg, /undefined|NaN|null|--/);
  const open = [];
  for (const [, close, name, self] of svg.matchAll(/<(\/?)(\w+)[^>]*?(\/?)>/g)) {
    if (close) assert.equal(open.pop(), name);
    else if (!self) open.push(name);
  }
  assert.deepEqual(open, []);
});

test('every moving part has an animation in the stylesheet', () => {
  for (const part of ['leg', 'bob', 'wave', 'tail', 'spark']) {
    assert.ok(svg.includes(`class="${part}`), part);
    assert.match(css, new RegExp(`^\\.${part} \\{ animation:`, 'm'), part);
  }
});

test('lanterns keep clear of the middle of the screen', () => {
  const lefts = [...lanterns().matchAll(/left:(\d+)%/g)].map((m) => Number(m[1]));
  assert.ok(lefts.length >= 4);
  for (const left of lefts) assert.ok(left < 20 || left > 70);
});
