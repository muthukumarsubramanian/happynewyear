import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const site = 'https://muthukumarsubramanian.github.io/happynewyear/';
const meta = (key) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];

test('link preview tags announce Happy New Year 2027', () => {
  for (const key of ['og:title', 'twitter:title']) assert.match(meta(key), /Happy New Year 2027/);
  for (const key of ['description', 'og:description', 'twitter:description']) {
    assert.match(meta(key), /Tap to open/);
    assert.match(meta(key), /Muthu &amp; Family/);
  }
  assert.equal(meta('og:url'), `${site}?v=2`);
  assert.equal(meta('twitter:card'), 'summary_large_image');
});

test('preview image is an absolute URL to a 1200x630 JPEG under 300 KB', () => {
  for (const key of ['og:image', 'twitter:image']) assert.ok(meta(key).startsWith(site));
  const file = new URL(meta('og:image').slice(site.length), root);
  assert.ok(statSync(file).size < 300_000);
  const b = readFileSync(file);
  let i = 2;
  while (!(b[i + 1] >= 0xc0 && b[i + 1] <= 0xc2)) i += 2 + b.readUInt16BE(i + 2);
  assert.deepEqual([b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)], [1200, 630]);
});

test('local files referenced by the page exist', () => {
  for (const [, path] of html.matchAll(/(?:src|href)="(?!https?:)([^"]+)"/g)) assert.ok(existsSync(new URL(path, root)), path);
});

test('the message greets families and is signed by Muthu & Family', () => {
  assert.match(html, /you and your family/);
  assert.match(html, /class="sign">Muthu &amp; Family</);
});

test('ids used by main.js exist in the page', () => {
  const js = readFileSync(new URL('js/main.js', root), 'utf8');
  for (const [, id] of js.matchAll(/\$\('([^']+)'\)/g)) assert.ok(html.includes(`id="${id}"`), id);
});

test('the Share button sends the same versioned link as the preview', () => {
  assert.equal(html.match(/rel="canonical" href="([^"]+)"/)[1], meta('og:url'));
  const js = readFileSync(new URL('js/main.js', root), 'utf8');
  assert.match(js, /shareUrl = document\.querySelector\('link\[rel=canonical\]'\)\.href/);
  assert.match(js, /url: shareUrl/);
  assert.match(js, /writeText\(shareUrl\)/);
});
