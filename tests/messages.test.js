import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL, MESSAGES, RTL, ZONES, localLanguages, matchLanguage, pickDifferent } from '../js/messages.js';

test('wishes are unique, mention family and fit the card', () => {
  assert.equal(new Set(MESSAGES).size, MESSAGES.length);
  for (const m of MESSAGES) {
    assert.match(m, /family/);
    assert.ok(m.length <= 150, m);
  }
});

test('the same wish never appears twice in a row, and all can appear', () => {
  const seen = new Set();
  let previous;
  for (let i = 0; i < 1000; i++) {
    const next = pickDifferent(MESSAGES.length, previous);
    assert.notEqual(next, previous);
    assert.ok(MESSAGES[next]);
    seen.add(previous = next);
  }
  assert.equal(seen.size, MESSAGES.length);
});

test('a bad remembered value still gives a valid wish', () => {
  for (const bad of [NaN, -1, 99, undefined, 1.5]) assert.ok(MESSAGES[pickDifferent(MESSAGES.length, bad)]);
});

test('every language used by a time zone has a greeting', () => {
  for (const code of [...Object.values(ZONES).flat(), ...RTL]) assert.ok(LOCAL[code], code);
});

test('device language wins over time zone', () => {
  assert.deepEqual(localLanguages(['en-US', 'ta-IN'], 'Europe/Paris'), ['ta']);
});

test('English devices fall back to region, then time zone', () => {
  assert.ok(localLanguages(['en-IN'], 'America/New_York').includes('ta'));
  assert.ok(localLanguages(['en-US'], 'Asia/Calcutta').includes('hi'));
  assert.deepEqual(localLanguages(['en-GB'], 'America/Argentina/Buenos_Aires'), ['es']);
  assert.deepEqual(localLanguages(['en-US'], 'America/New_York'), []);
  assert.deepEqual(localLanguages(undefined, undefined), []);
});

test('language tags are matched safely', () => {
  assert.equal(matchLanguage('zh-TW'), 'zh-Hant');
  assert.equal(matchLanguage('zh-Hans-CN'), 'zh');
  assert.equal(matchLanguage('tl-PH'), 'fil');
  for (const tag of ['en-US', 'constructor', '', null]) assert.equal(matchLanguage(tag), undefined);
});
