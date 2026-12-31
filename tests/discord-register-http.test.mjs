import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHttp, EXPECTED_APPLICATION, EXPECTED_GUILD, EXPECTED_ENDPOINT } from '../scripts/register-discord-http.mjs';
import { httpCommands } from '../lib/discord-http-commands.js';
const env={DISCORD_HTTP_APPLICATION_ID:EXPECTED_APPLICATION,DISCORD_HTTP_GUILD_ID:EXPECTED_GUILD,DISCORD_HTTP_BOT_TOKEN:'fake-offline-token-not-a-credential',DISCORD_HTTP_REGISTER_CONFIRM:'REGISTER_META_HTTP'};
const base='https://discord.com/api/v10';
const mock=({app=EXPECTED_APPLICATION,guild=EXPECTED_GUILD,endpoint=EXPECTED_ENDPOINT,status=401,cache='no-store',body=null,bot=EXPECTED_APPLICATION,definitions=httpCommands}={})=>{
  const calls=[];
  const fetcher=async(url,options)=>{calls.push({url,options});assert.equal(options.redirect,'error');
    if(url===base+'/users/@me')return Response.json({id:bot,bot:true});
    if(url===base+'/oauth2/applications/@me')return Response.json({id:app,interactions_endpoint_url:endpoint});
    if(url===base+'/guilds/'+EXPECTED_GUILD)return Response.json({id:guild,name:'Meta Code'});
    if(url===EXPECTED_ENDPOINT){assert.equal(options.method,'POST');assert.deepEqual(options.headers,{'Content-Type':'application/json'});assert.equal(options.body,'{}');return new Response(body,{status,headers:{'cache-control':cache}});}
    if(url===base+'/applications/'+EXPECTED_APPLICATION+'/guilds/'+EXPECTED_GUILD+'/commands'){assert.equal(options.method,'PUT');assert.deepEqual(JSON.parse(options.body),httpCommands);return Response.json(definitions);}
    assert.fail('Unexpected URL or operation');};
  return {calls,fetcher};
};
test('approval and exact application/guild required before any request',async()=>{
  for(const changes of [{DISCORD_HTTP_REGISTER_CONFIRM:'true'},{DISCORD_HTTP_REGISTER_CONFIRM:''},{DISCORD_HTTP_APPLICATION_ID:'123456789012345678'},{DISCORD_HTTP_GUILD_ID:'123456789012345678'},{DISCORD_HTTP_BOT_TOKEN:''}]){const f=mock();await assert.rejects(registerHttp({env:{...env,...changes},fetcher:f.fetcher}),/not approved/);assert.equal(f.calls.length,0);}
});
test('verified app, guild and current production endpoint precede exactly one guild-only PUT',async()=>{
  const f=mock();assert.equal(await registerHttp({env,fetcher:f.fetcher}),httpCommands.length);
  assert.equal(f.calls.length,5);assert.equal(f.calls.filter(c=>c.options.method==='PUT').length,1);assert.equal(f.calls[4].url,base+'/applications/'+EXPECTED_APPLICATION+'/guilds/'+EXPECTED_GUILD+'/commands');assert.ok(f.calls.filter(c=>c.url.startsWith(base)).every(c=>c.options.headers.Authorization==='Bot '+env.DISCORD_HTTP_BOT_TOKEN));assert.equal(f.calls[3].url,EXPECTED_ENDPOINT);assert.equal(f.calls[3].options.headers.Authorization,undefined);
});
test('identity, guild or endpoint readiness mismatch prevents registration',async()=>{
  for(const changes of [{bot:'123456789012345678'},{app:'123456789012345678'},{guild:'123456789012345678'},{endpoint:'https://wrong.example/api'},{status:503},{status:200},{cache:'private'},{body:'auth challenge'}]){const f=mock(changes);await assert.rejects(registerHttp({env,fetcher:f.fetcher}));assert.ok(!f.calls.some(c=>c.options.method==='PUT'));}
});
test('wrong returned definitions never report success',async()=>{const f=mock({definitions:httpCommands.map((c,i)=>i===0?{...c,name:'different'}:c)});await assert.rejects(registerHttp({env,fetcher:f.fetcher}),/definition names/);assert.equal(f.calls.filter(c=>c.options.method==='PUT').length,1);});
