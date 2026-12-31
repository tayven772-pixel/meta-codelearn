import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const section=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)+1));

test('desktop sign-in, loading state, and mobile dock remain reachable',()=>{
  const header=section('function Header(', 'function AppShell(');
  assert.match(header,/className="header-signin-link"/);
  assert.match(header,/className="header-auth-loading"/);
  assert.match(app,/data-testid="button-playground"/);
  assert.match(app,/function isActiveDestination\(location: string, href: string\)/);
  assert.match(app,/path="\/ai" component=\{\(\) => <ProtectedRoute><AppShell><MetaAIPage \/><\/AppShell><\/ProtectedRoute>\}/);
});
test('pricing has honest unavailable paid checkout and no Stripe test checkout links',()=>{
  assert.doesNotMatch(app,/buy\.stripe\.com\/test_/i);
  const pricing=section('function PricingPage()', 'function LoginPage()');
  assert.match(pricing,/Paid checkout is not available/);
  assert.match(pricing,/Monthly checkout unavailable/);
  assert.match(pricing,/Annual checkout unavailable/);
  assert.match(app,/Progress saved in this browser/);
});
test('each build track has its own hero sample and language label',()=>{
  const examples=section('const playTrackExamples', 'type MetaProjectMessage');
  assert.ok(examples.includes('collect_coin.luau'));
  assert.ok(examples.includes('item.json'));
  assert.ok(examples.includes('tick.mcfunction'));
  assert.ok(examples.includes('ExampleMod.java'));
  assert.match(app,/trackExample\.lines\.map\(/);
});
test('unavailable legacy backends do not send the learner back to sign-in or switch account',()=>{
  const settings=section('function SettingsPage()', 'function PricingTeaser()');
  assert.doesNotMatch(settings,/Go to sign in/);
  assert.match(settings,/Legacy profile editing is currently unavailable/);
  assert.match(settings,/<FirebaseDisplayName \/>/);
  assert.doesNotMatch(settings,/fetch\('\/api\/auth\/profile/);
  const bot=section('function BotControlPage()', 'function ProtectedRoute(');
  assert.match(bot,/ownerResponse\.status === 503/);
  assert.doesNotMatch(bot,/Switch Meta account/);
  assert.match(bot,/Bot management is unavailable/);
  assert.match(app,/Content publishing is unavailable/);
  const login=section('function LoginPage()', 'function AccountSettingsPage()');
  assert.doesNotMatch(login,/Discord sign-in unavailable<\/span><\/button>/);
  assert.doesNotMatch(login,/<span aria-hidden="true">\.<\/span>/);
});
