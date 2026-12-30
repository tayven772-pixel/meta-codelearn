import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');

test('both headings use one shared typewriter instead of overlapping animated words', () => {
  assert.doesNotMatch(app, /className="hero-typewriter-word typewriter-/);
  assert.equal((app.match(/<Typewriter\s*\/>/g) || []).length, 2);
  assert.doesNotMatch(css, /@keyframes hero-typewriter-(games|websites|apps|ai-tools|roblox|minecraft)/);
});

test('typewriter types and deletes complete characters, holding each complete word', async () => {
  const { createTypingFrames } = await import('../src/lib/typewriter.ts');
  const frames = createTypingFrames(['games', 'apps']);
  assert.deepEqual(frames.map(frame => frame.text), [
    '', 'g', 'ga', 'gam', 'game', 'games', 'game', 'gam', 'ga', 'g',
    '', 'a', 'ap', 'app', 'apps', 'app', 'ap', 'a'
  ]);
  assert.ok(frames.find(frame => frame.text === 'games').delayMs >= 1000);
  assert.ok(frames.find(frame => frame.text === 'apps').delayMs >= 1000);
  assert.ok(frames.every(frame => frame.delayMs > 0));
});
