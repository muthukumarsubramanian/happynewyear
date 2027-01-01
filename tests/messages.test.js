import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCAL, MESSAGES, RTL, ZONES, localLanguage, matchLanguage, pickDifferent } from '../js/messages.js';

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
  for (const code of [...Object.values(ZONES), ...RTL]) assert.ok(LOCAL[code], code);
});

test('device language wins over time zone', () => {
  assert.equal(localLanguage(['en-US', 'ta-IN'], 'Europe/Paris'), 'ta');
  assert.equal(localLanguage(['en-IN', 'hi-IN'], 'Asia/Kolkata'), 'hi');
});

test('English devices use the time zone when it has one clear language', () => {
  assert.equal(localLanguage(['en-US'], 'Asia/Tokyo'), 'ja');
  assert.equal(localLanguage(['en-GB'], 'America/Argentina/Buenos_Aires'), 'es');
});

test('no clear language means English only', () => {
  for (const zone of ['Asia/Kolkata', 'Asia/Calcutta', 'Asia/Singapore', 'Europe/Zurich', 'America/New_York', 'UTC']) {
    assert.equal(localLanguage(['en-US'], zone), undefined, zone);
  }
  assert.equal(localLanguage(['en-IN'], 'Asia/Dubai'), undefined);
  assert.equal(localLanguage(undefined, undefined), undefined);
});

test('language tags are matched safely', () => {
  assert.equal(matchLanguage('zh-TW'), 'zh-Hant');
  assert.equal(matchLanguage('zh-Hans-CN'), 'zh');
  assert.equal(matchLanguage('tl-PH'), 'fil');
  for (const tag of ['en-US', 'constructor', '', null]) assert.equal(matchLanguage(tag), undefined);
});
