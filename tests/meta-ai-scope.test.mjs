import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/MetaAIPage.tsx', import.meta.url), 'utf8');

test('Meta AI account-scope changes synchronously invalidate approval, cancel both pending requests and clear private state', () => {
  assert.match(src, /window\.addEventListener\(ACCOUNT_SCOPE_EVENT, invalidateAndRecheck\)/);
  const invalidation = src.slice(src.indexOf('function invalidateAndRecheck'), src.indexOf('useEffect(', src.indexOf('function invalidateAndRecheck')));
  for (const check of [/\+\+generation\.current/, /statusAbort\.current\?\.abort\(\)/, /chatAbort\.current\?\.abort\(\)/, /clearPrivateState\(\)/, /setAttempt\(/]) assert.match(invalidation, check);
  const clear = src.slice(src.indexOf('function clearPrivateState'), src.indexOf('function invalidateAndRecheck'));
  for (const check of [/approvedScope\.current = null/, /setProjects\(\[\]\)/, /setMessages\(\[\]\)/, /setConnection\(null\)/, /setInput\(''\)/]) assert.match(clear, check);
});
test('Meta AI verifies the exact account scope and generation before processing status and chat replies or submitting context', () => {
  assert.match(src,/request === generation\.current && scope === currentAccountScope\(\)/);
  assert.match(src,/approvedScope\.current !== scope \|\| chatAbort\.current/);
  assert.match(src,/approvedScope\.current === scope && currentAccountScope\(\) === scope/);
  assert.match(src,/setProjects\(data\.enabled \? loadProjects\(scope\) : \[\]\)/);
  assert.match(src,/const data = await response\.json\(\)\.catch\(\(\) => null\);\s*if \(!isCurrent\(\)\) return;/g);
});
