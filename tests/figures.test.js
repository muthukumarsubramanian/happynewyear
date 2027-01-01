import test from 'node:test';
import assert from 'node:assert/strict';
import { PEOPLE, familySvg, lanterns, pose, skylineSvg } from '../js/figures.js';

const svg = familySvg();
const [, , father] = PEOPLE;

test('the drawings have balanced tags and no missing values', () => {
  for (const drawing of [svg, skylineSvg()]) {
    assert.doesNotMatch(drawing, /undefined|NaN|null|--/);
    const open = [];
    for (const [, close, name, self] of drawing.matchAll(/<(\/?)(\w+)[^>]*?(\/?)>/g)) {
      if (close) assert.equal(open.pop(), name);
      else if (!self) open.push(name);
    }
    assert.deepEqual(open, []);
  }
});

test('every joint in the drawing gets a finite angle', () => {
  for (const person of PEOPLE) {
    const angles = pose(person, { distance: 123, walk: 0.5, look: 0.5, point: 0.5, cheer: 0.5, time: 9 });
    for (const [, name] of svg.matchAll(/data-part="(\w+)"/g)) {
      for (const value of Object.values(angles[name])) assert.ok(Number.isFinite(value), name);
    }
  }
});

test('legs swing opposite ways while walking and rest when standing', () => {
  const walking = pose(father, { distance: 20, walk: 1 });
  assert.ok(Math.abs(walking.legFront.rotate + walking.legBack.rotate) < 1e-9);
  const a = pose(father, { distance: 0 }), b = pose(father, { distance: 500 });
  assert.equal(a.legFront.rotate, b.legFront.rotate);
});

test('knees only bend backwards', () => {
  for (let d = 0; d < 300; d += 5) {
    const p = pose(father, { distance: d, walk: 1 });
    assert.ok(p.legFrontKnee.rotate >= 0 && p.legBackKnee.rotate >= 0);
  }
});

test('looking up tilts the head back and pointing raises the arm', () => {
  assert.ok(pose(father, { look: 1 }).head.rotate < -15);
  assert.ok(pose(father, { point: 1 }).armFront.rotate < -120);
});

test('lanterns keep clear of the middle of the screen', () => {
  const lefts = [...lanterns().matchAll(/left:(\d+)%/g)].map((m) => Number(m[1]));
  assert.ok(lefts.length >= 4);
  for (const left of lefts) assert.ok(left < 20 || left > 70);
});
