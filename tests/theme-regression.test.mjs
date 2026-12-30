import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));

test('regular appearance no longer activates or renders a Christmas season', () => {
  assert.doesNotMatch(app, /dataset\.season|holiday-banner|Christmas season/i);
  assert.doesNotMatch(css, /data-season|holiday-banner|holiday-badge|❄|Christmas|snowflake/i);
});

test('the installed app and browser chrome use the regular blue accent', () => {
  assert.match(html, /name="theme-color" content="#087cf0"/i);
  assert.equal(manifest.theme_color, '#087cf0');
});
