import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {createDiscordInteractionHandler} from '../lib/discord-http-interactions.js';
import {httpCommands} from '../lib/discord-http-commands.js';
const app='100000000000000001',guild='100000000000000002',staff='100000000000000003',category='100000000000000004',owner='100000000000000005',staffUser='100000000000000006',channel='100000000000000007';
const pair=crypto.generateKeyPairSync('ed25519');
const publicKey=pair.publicKey.export({type:'spki',format:'der'}).subarray(-32).toString('hex');
const env={DISCORD_HTTP_APPLICATION_ID:app,DISCORD_HTTP_GUILD_ID:guild,DISCORD_HTTP_PUBLIC_KEY:publicKey,DISCORD_HTTP_SUPPORT_ROLE_ID:staff,DISCORD_HTTP_TICKET_CATEGORY_ID:category,DISCORD_HTTP_BOT_TOKEN:'test-token-not-real-long',DISCORD_HTTP_TICKET_SECRET:'test-only-hmac-key-long-enough-to-sign'};
let serial=100000000000001000n;
const interaction=(name,options=[],member=owner,roles=[])=>({type:2,application_id:app,guild_id:guild,id:String(++serial),channel_id:channel,member:{user:{id:member},roles,permissions:'0'},token:'test-interaction-token',data:{name,options}});
function signed(i,{stamp=String(Math.floor(Date.now()/1000)),body=JSON.stringify(i),alter=false}={}){
 const sig=crypto.sign(null,Buffer.from(stamp+body),pair.privateKey).toString('hex');return new Request('https://example.invalid/api/discord-interactions',{method:'POST',headers:{'x-signature-timestamp':stamp,'x-signature-ed25519':sig,'content-type':'application/json'},body:alter?body+' ':body});
}
const sub=(name,options=[])=>[{name,type:1,options}];
const fixture=()=>{
 let current=null;const tasks=[],calls=[],edits=[];let exposed=false;
 const fetcher=async(url,opt)=>{
  calls.push([url,opt.method]);assert.equal(opt.redirect,'error');
  const path=new URL(url).pathname.replace('/api/v10','');
  const data=opt.body?JSON.parse(opt.body):null;
  if(path==='/users/@me')return Response.json({id:app,bot:true});
  if(path==='/guilds/'+guild+'/roles')return Response.json([{id:staff,managed:false}]);
  if(path==='/channels/'+category)return Response.json({id:category,guild_id:guild,type:4});
  if(path==='/guilds/'+guild+'/channels'&&opt.method==='GET')return Response.json(current?[current]:[]);
  if(path==='/guilds/'+guild+'/channels'&&opt.method==='POST'){current={...data,id:channel,guild_id:guild};if(exposed)current.permission_overwrites.push({id:'111111111111111111',type:0,allow:'1024',deny:'0'});return Response.json(current);}
  if(path==='/channels/'+channel&&opt.method==='GET')return Response.json(current);
  if(path==='/channels/'+channel&&opt.method==='PATCH'){current={...current,...data};return Response.json(current);}
  if(path==='/channels/'+channel+'/messages'){assert.equal(current.permission_overwrites.length,4);assert.deepEqual(data.allowed_mentions,{parse:[]});return Response.json({id:'100000000000000008'});}
  if(path.includes('/webhooks/')){assert.equal(opt.headers.Authorization,undefined);edits.push(data.content);return Response.json({id:'100000000000000009'});}
  throw Error('unexpected fixture path');
 };
 const handler=createDiscordInteractionHandler({env,fetcher,waitUntil:p=>tasks.push(p)});
 const run=async i=>{const response=await handler(signed(i));const data=await response.json();if(tasks.length)await Promise.all(tasks.splice(0));return data;};
 return{handler,run,tasks,calls,edits,get channel(){return current;},expose:()=>{exposed=true;}};
};
test('actual signed request entry: PING, malformed signature, stale signature, altered raw bytes and wrong application',async()=>{
 const f=fixture();
 assert.deepEqual(await (await f.handler(signed({type:1,application_id:app}))).json(),{type:1});
 assert.equal((await f.handler(signed({type:1},{alter:true}))).status,401);
 assert.equal((await f.handler(signed({type:1},{stamp:'1000000000'}))).status,401);
 assert.equal((await f.handler(signed({type:1,application_id:guild}))).status,401);
 assert.equal(f.calls.length,0);
});
test('wrong guild, duplicate interaction, local commands and no REST',async()=>{
 const f=fixture();let i=interaction('ping');let wrong={...i,guild_id:app};
 assert.match((await f.run(wrong)).data.content,/outside/);assert.match((await f.run(i)).data.content,/responding/);assert.match((await f.run(i)).data.content,/already/);assert.equal(f.calls.length,0);
 assert.equal(new Set(httpCommands.map(x=>x.name)).size,httpCommands.length);
 assert.equal((await f.run(interaction('code',sub('docs',[{name:'language',value:'python'}])))).data.content,'https://docs.python.org/3/');
});
test('deferred entry returns before a blocked Discord network call finishes',async()=>{
 let resolve;const stalled=new Promise(r=>{resolve=r;});const tasks=[];
 const handler=createDiscordInteractionHandler({env,waitUntil:p=>tasks.push(p),fetcher:()=>stalled});
 const res=await Promise.race([handler(signed(interaction('ticket',sub('open')))),new Promise((_,r)=>setTimeout(()=>r(Error('response not deferred')),400))]);
 assert.deepEqual(await res.json(),{type:5,data:{flags:64}});assert.equal(tasks.length,1);resolve(Response.json({id:'bad'}));await Promise.all(tasks);
});
test('ticket open and duplicate, requester status, nonstaff claim denied, staff claim, close and reopen',async()=>{
 const f=fixture();
 assert.equal((await f.run(interaction('ticket',sub('open')))).type,5);
 assert.match(f.edits.at(-1),/private ticket is ready/);
 assert.equal(f.channel.permission_overwrites.length,4);
 assert.deepEqual(f.channel.permission_overwrites.map(x=>x.id),[guild,owner,staff,app]);
 assert.equal(f.channel.permission_overwrites[0].deny,'1024');
 const count=f.calls.filter(x=>x[1]==='POST'&&x[0].endsWith('/channels')).length;
 await f.run(interaction('ticket',sub('open')));assert.match(f.edits.at(-1),/already/);
 assert.equal(f.calls.filter(x=>x[1]==='POST'&&x[0].endsWith('/channels')).length,count);
 await f.run(interaction('ticket',sub('status')));assert.match(f.edits.at(-1),/open/);
 await f.run(interaction('ticket',sub('claim')));assert.match(f.edits.at(-1),/Only configured/);
 await f.run(interaction('ticket',sub('claim'),staffUser,[staff]));assert.match(f.edits.at(-1),/claimed/);
 await f.run(interaction('ticket',sub('close',[{name:'confirm',value:true}])));assert.match(f.edits.at(-1),/closed and retained/);
 assert.ok((BigInt(f.channel.permission_overwrites[1].deny)&2048n)!==0n);
 await f.run(interaction('ticket',sub('open')));assert.match(f.edits.at(-1),/reopened/);
 assert.ok(!f.calls.some(x=>x[1]==='DELETE'));
});
test('unexpected channel overwrite fails closed and never posts ticket content',async()=>{
 const f=fixture();f.expose();await f.run(interaction('ticket',sub('open')));
 assert.match(f.edits.at(-1),/could not be privacy-verified/);
 assert.ok(!f.calls.some(x=>x[0].endsWith('/messages')&&x[1]==='POST'));
});
