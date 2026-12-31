import test from 'node:test';
import assert from 'node:assert/strict';
import { APPLICATION_ID, categories, roles, makeApi, provision, REQUIRED_PERMISSIONS } from './provision.mjs';
const GUILD='100000000000000001', OTHER='100000000000000002', BOTROLE='100000000000000003';
const V=1n<<10n,S=1n<<11n,A=1n<<3n;
function fake({guilds=[{id:GUILD,name:'Meta Code'},{id:OTHER,name:'Unrelated'}], botId=APPLICATION_ID, failAt, initialRoles=[], initialChannels=[], botPermissions=A, everyonePermissions=V|S}={}) {
  const calls=[], roleList=[{id:GUILD,name:'@everyone',permissions:String(everyonePermissions),position:0},{id:BOTROLE,name:'Meta',permissions:String(botPermissions),position:100,managed:true},...initialRoles], channels=[...initialChannels], messages=new Map(); let id=100000000000000010n;
  const api=async(method,path,body)=>{
    calls.push({method,path,body});
    if(failAt?.(method,path,body)) throw new Error('mock failure');
    if(method==='GET'&&path==='/users/@me') return {id:botId,bot:true};
    if(method==='GET'&&path==='/oauth2/applications/@me') return {id:APPLICATION_ID};
    if(path.startsWith('/users/@me/guilds?')) return guilds;
    if(path===`/guilds/${GUILD}`) return {id:GUILD,name:'Meta Code'};
    if(path===`/guilds/${GUILD}/members/${APPLICATION_ID}`) return {user:{id:APPLICATION_ID},roles:[BOTROLE]};
    if(path===`/guilds/${GUILD}/roles`) {
      if(method==='GET') return roleList;
      assert.ok((botPermissions&A)!==0n || (BigInt(body.permissions)&(botPermissions|everyonePermissions))===BigInt(body.permissions));
      const role={...body,id:String(id++),position:1,managed:false}; for (const r of roleList) if(r.position>0)r.position++; roleList.push(role);return role;
    }
    if(path===`/guilds/${GUILD}/channels`) {
      if(method==='GET')return channels;
      for (const overwrite of body.permission_overwrites??[]) { const bits=BigInt(overwrite.allow)|BigInt(overwrite.deny); assert.ok((botPermissions&A)!==0n || (bits&(botPermissions|everyonePermissions))===bits); }
      const channel={...body,id:String(id++)}; channels.push(channel);return channel;
    }
    const match=path.match(/^\/channels\/(\d+)\/messages(?:\?.*)?$/);
    if(match){ assert.ok(channels.some(c=>c.id===match[1])); const list=messages.get(match[1])??[];if(method==='GET')return list;const msg={...body,id:String(id++),author:{id:APPLICATION_ID}};list.push(msg);messages.set(match[1],list);return msg; }
    assert.fail(`Unexpected ${method} ${path}`);
  };
  return {api,calls,roleList,channels,messages};
}
test('dry run lists complete layout with no mutations',async()=>{
  const f=fake();const result=await provision(f.api,{mode:'dry-run'});assert.equal(result.plannedRoles,7);assert.equal(result.plannedChannels,categories.length+categories.reduce((n,c)=>n+c.channels.length,0));assert.equal(result.plannedMessages,5);assert.ok(f.calls.every(c=>c.method==='GET'));
});
test('apply preserves unrelated guild, creates safe permissions and is idempotent',async()=>{
  const f=fake(); const result=await provision(f.api,{mode:'apply'});assert.equal(result.createdRoles,roles.length);assert.equal(result.postedMessages,5);assert.ok(f.calls.every(c=>!c.path.includes(OTHER)));assert.ok(f.calls.every(c=>['GET','POST'].includes(c.method)));
  assert.ok(f.roleList.filter(r=>!r.managed).every(r=>(BigInt(r.permissions)&A)===0n));
  for(const channel of f.channels.filter(c=>['staff-chat','ticket-logs','moderation-logs','staff-applications','🔐 STAFF HQ'].includes(c.name))){const everyone=channel.permission_overwrites.find(o=>o.id===GUILD);assert.ok(BigInt(everyone.deny)&V);assert.ok(channel.permission_overwrites.some(o=>o.id===APPLICATION_ID&&o.type===1));assert.ok(!channel.permission_overwrites.some(o=>o.id===f.roleList.find(r=>r.name==='Mentor').id));}
  const rules=f.channels.find(c=>c.name==='rules');assert.ok(BigInt(rules.permission_overwrites.find(o=>o.id===GUILD).deny)&S);
  for(const list of f.messages.values())assert.deepEqual(list[0].allowed_mentions.parse,[]);
  assert.equal(f.channels.filter(c=>c.name.endsWith('-help') && !c.name.startsWith('general')).length,12);assert.equal(f.channels.filter(c=>c.name.endsWith('-projects') && c.name!=='github-and-projects').length,12);
  f.calls.length=0;const rerun=await provision(f.api,{mode:'apply',guildId:GUILD});assert.equal(rerun.createdRoles+rerun.createdChannels+rerun.postedMessages,0);assert.ok(f.calls.every(c=>c.method==='GET'));
});
test('wrong bot or ambiguous/wrong guild fail closed',async()=>{
  for(const [f,opts] of [[fake({botId:OTHER}),{}],[fake({guilds:[{id:GUILD,name:'Meta Code'},{id:OTHER,name:'Meta Code'}]}),{}],[fake(),{guildId:OTHER}],[fake(),{guildId:'bad'}]]){
    await assert.rejects(provision(f.api,{mode:'apply',...opts}));assert.ok(f.calls.every(c=>c.method==='GET'));
  }
});
test('preexisting role conflict and unsafe staff channel fail before mutations',async()=>{
  let f=fake({initialRoles:[{id:OTHER,name:'Moderator',permissions:String(A),position:1}]});await assert.rejects(provision(f.api,{mode:'apply'}),/different permissions/);assert.ok(f.calls.every(c=>c.method==='GET'));
  f=fake();await provision(f.api,{mode:'apply'});f.channels.find(c=>c.name==='ticket-logs').permission_overwrites=[];f.calls.length=0;await assert.rejects(provision(f.api,{mode:'apply'}),/different access policy/);assert.ok(f.calls.every(c=>c.method==='GET'));
});
test('stops on ambiguous network/write failure and never deletes',async()=>{
  const f=fake({failAt:(method,path,body)=>method==='POST'&&body?.name==='Moderator'});await assert.rejects(provision(f.api,{mode:'apply'}),/mock failure/);assert.equal(f.roleList.filter(r=>r.name==='Founder').length,1);assert.ok(f.calls.every(c=>['GET','POST'].includes(c.method)));assert.equal(f.channels.length,0);
});
test('rate limit retry respects retry_after and sends only Bot auth to official Discord endpoint',async()=>{
  const calls=[],waits=[];const api=makeApi('test-secret',{fetcher:async(url,opts)=>{calls.push({url,opts});return calls.length===1?new Response(JSON.stringify({retry_after:0.5}),{status:429}):new Response(JSON.stringify({ok:true}),{status:200});},pause:async ms=>waits.push(ms)});
  assert.deepEqual(await api('GET','/users/@me'),{ok:true});assert.equal(calls.length,2);assert.ok(waits[0]>=500);assert.ok(calls.every(c=>c.url==='https://discord.com/api/v10/users/@me'&&c.opts.headers.Authorization==='Bot test-secret'&&c.opts.redirect==='error'));await assert.rejects(api('GET','/unexpected'),/Unexpected/);
});

test('bootstrap uses exactly the five expected bot grants plus defaults, never auto-escalates',async()=>{
  const threadBits=(1n<<35n)|(1n<<36n)|(1n<<38n), everyone=V|S|threadBits|(1n<<20n)|(1n<<21n);
  const f=fake({botPermissions:REQUIRED_PERMISSIONS,everyonePermissions:everyone});
  const result=await provision(f.api,{mode:'apply'});assert.equal(result.profile,'bootstrap');assert.equal(result.createdRoles,7);assert.equal(result.createdChannels,52);
  for (const role of f.roleList.filter(r=>r.id!==GUILD&&r.id!==BOTROLE)) assert.equal(BigInt(role.permissions)&~REQUIRED_PERMISSIONS,0n);
  const rules=f.channels.find(c=>c.name==='rules'), welcome=f.channels.find(c=>c.name==='welcome'), links=f.channels.find(c=>c.name==='official-links');
  assert.equal(BigInt(rules.permission_overwrites.find(o=>o.id===GUILD).deny)&threadBits,threadBits);
  assert.equal(BigInt(rules.permission_overwrites.find(o=>o.id===APPLICATION_ID).allow)&(1n<<13n),0n);
  assert.ok(f.messages.get(welcome.id)[0].content.includes(`<#${rules.id}>`));
  assert.ok(f.messages.get(links.id)[0].content.includes('https://discord-bot-ms-08f1.vercel.app/'));
  f.roleList.find(r=>r.id===BOTROLE).permissions=String(REQUIRED_PERMISSIONS|(1n<<13n)|(1n<<2n)|(1n<<17n));
  f.calls.length=0;const rerun=await provision(f.api,{mode:'apply'});assert.equal(rerun.createdRoles+rerun.createdChannels+rerun.postedMessages,0);assert.ok(f.calls.every(c=>c.method==='GET'));
});
test('optional writes not granted to anybody need no invalid overwrite; existing undisallowable writes fail closed',async()=>{
  const f=fake({botPermissions:REQUIRED_PERMISSIONS});await provision(f.api,{mode:'apply'});const rules=f.channels.find(c=>c.name==='rules');assert.equal(BigInt(rules.permission_overwrites.find(o=>o.id===GUILD).deny),S);
  const g=fake({botPermissions:REQUIRED_PERMISSIONS,initialRoles:[{id:OTHER,name:'Extra',position:1,permissions:String(1n<<35n)}]});await assert.rejects(provision(g.api,{mode:'apply'}),/cannot safely make read-only/);assert.ok(g.calls.every(c=>c.method==='GET'));
});
