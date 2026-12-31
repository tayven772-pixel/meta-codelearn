import test from 'node:test';
import assert from 'node:assert/strict';
import { APPLICATION_ID, categories, roles, makeApi, provision, simplify, prepareTickets, REQUIRED_PERMISSIONS } from './provision.mjs';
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

test('simplification dry run, conflict refusal, apply, and no-op rerun with tied role positions',async()=>{
 const guildId='1587998531606679645',botId=APPLICATION_ID,botRole='1587996832737263753';let next=1587998531606679700n;
 const V=1n<<10n,S=1n<<11n,H=1n<<16n;
 const roleList=[{id:guildId,name:'@everyone',permissions:'0',position:0},{id:botRole,name:'Meta',permissions:String(REQUIRED_PERMISSIONS),position:1,managed:true},...roles.map(([name,,permissions])=>({id:String(next++),name,permissions:String(permissions),position:1,managed:false}))];
 const roleMap=new Map(roleList.map(r=>[r.name,r.id]));
 const ow=(id,type,allow=0n,deny=0n)=>({id,type,allow:String(allow),deny:String(deny)});
 const rows=policy=>policy==='public'?[]:[ow(guildId,0,policy==='readOnly'?V|H:0n,policy==='readOnly'?S:V),ow(botId,1,V|S|H),...['Founder','Administrator','Moderator',...(policy==='moderators'?[]:['Support Team'])].map(name=>ow(roleMap.get(name),0,V|S|H))];
 const channels=[];for(const category of categories){const cat={id:String(next++),name:category.name,type:4,permission_overwrites:rows(category.policy)};channels.push(cat);for(const spec of category.channels)channels.push({...spec,id:String(next++),parent_id:cat.id,permission_overwrites:rows(spec.policy)});}
 const calls=[];const api=async(method,path,body)=>{calls.push({method,path,body});if(path==='/users/@me')return{id:botId,bot:true};if(path==='/oauth2/applications/@me')return{id:botId};if(path.endsWith('/roles'))return roleList;if(path.endsWith('/channels'))return channels;if(path.endsWith('/members/'+botId))return{user:{id:botId},roles:[botRole]};if(path==='/guilds/'+guildId)return{id:guildId,name:'Meta Code'};if(method==='PATCH'){const c=channels.find(c=>path==='/channels/'+c.id);Object.assign(c,body);return c;}throw new Error('unexpected route');};
 const staffBefore=JSON.stringify(channels.filter(c=>c.name==='🔐 STAFF HQ'||['staff-chat','ticket-logs','moderation-logs','staff-applications'].includes(c.name)));
 let r=await simplify(api,{mode:'dry-run',guildId});assert.equal(r.planned,28);assert.equal(r.diagnostics.length,7);assert.ok(r.diagnostics.every(r=>r.actual[0].belowBot));assert.ok(calls.every(c=>c.method==='GET'));
 const founder=roleList.find(r=>r.name==='Founder'),old=founder.permissions;founder.permissions='0';calls.length=0;await assert.rejects(simplify(api,{mode:'apply',guildId}),/Unexpected bootstrap role Founder/);assert.ok(calls.every(c=>c.method==='GET'));founder.permissions=old;
 const bad=channels.find(c=>c.name==='python-help');bad.permission_overwrites=[{id:guildId,type:0,allow:'1',deny:'0'}];calls.length=0;await assert.rejects(simplify(api,{mode:'apply',guildId}));assert.ok(calls.every(c=>c.method==='GET'));bad.permission_overwrites=[];
 r=await simplify(api,{mode:'apply',guildId});assert.equal(r.planned,28);assert.equal(calls.filter(c=>c.method==='PATCH').length,28);assert.equal(channels.filter(c=>c.type!==4&&c.permission_overwrites.length===0).length,10);assert.ok(channels.find(c=>c.name==='general-chat').permission_overwrites.length===0);assert.equal(JSON.stringify(channels.filter(c=>c.name==='🔐 STAFF HQ'||['staff-chat','ticket-logs','moderation-logs','staff-applications'].includes(c.name))),staffBefore);
 calls.length=0;r=await simplify(api,{mode:'dry-run',guildId});assert.equal(r.planned,0);assert.equal(r.archived,28);assert.ok(calls.every(c=>c.method==='GET'));
});


function ticketFixture({botPermissions=REQUIRED_PERMISSIONS|(1n<<15n)|(1n<<35n)|(1n<<36n)|(1n<<38n),supportPermissions=V|S|(1n<<16n),botId=APPLICATION_ID,guildName='Meta Code'}={}) {
  const guildId='1587998531606679645',supportId='1587998531606679646',categoryId='1587998531606679648';
  const roles=[{id:guildId,name:'@everyone',permissions:'0',position:0},{id:BOTROLE,name:'Meta',permissions:String(botPermissions),position:1,managed:true},{id:supportId,name:'Support Team',permissions:String(supportPermissions),position:1,managed:false}];
  const channels=[{id:'1587998531606679649',guild_id:guildId,type:0,name:'general-chat',permission_overwrites:[]}],calls=[];
  const api=async(method,path,body)=>{
    calls.push({method,path,body});
    if(method==='GET'&&path==='/users/@me')return{id:botId,bot:true};
    if(method==='GET'&&path==='/oauth2/applications/@me')return{id:APPLICATION_ID};
    if(method==='GET'&&path==='/guilds/'+guildId)return{id:guildId,name:guildName};
    if(method==='GET'&&path==='/guilds/'+guildId+'/roles')return roles;
    if(method==='GET'&&path==='/guilds/'+guildId+'/members/'+APPLICATION_ID)return{user:{id:APPLICATION_ID},roles:[BOTROLE]};
    if(path==='/guilds/'+guildId+'/channels'){
      if(method==='GET')return channels;
      assert.equal(method,'POST');assert.equal(body.type,4);
      for(const row of body.permission_overwrites){assert.equal((BigInt(row.allow)|BigInt(row.deny))&~botPermissions,0n);assert.equal(BigInt(row.allow)&A,0n);}
      const category={...body,id:categoryId,guild_id:guildId};channels.push(category);return category;
    }
    assert.fail('Unexpected request '+method+' '+path);
  };
  return {api,calls,roles,channels,guildId,supportId,categoryId,botPermissions};
}
test('ticket preview, create and rerun verify exact privacy and retain existing channels',async()=>{
  const f=ticketFixture(), opts={guildId:f.guildId};
  const preview=await prepareTickets(f.api,{...opts,mode:'dry-run'});
  assert.equal(preview.ready,true);assert.equal(preview.planned,true);assert.equal(preview.supportRoleId,f.supportId);assert.equal(preview.categoryId,null);assert.equal(preview.guildBotPermissionBits,String(f.botPermissions));assert.ok(f.calls.every(c=>c.method==='GET'));
  const old=JSON.stringify(f.channels[0]);f.calls.length=0;
  const apply=await prepareTickets(f.api,{...opts,mode:'apply'});assert.equal(apply.created,true);assert.equal(apply.categoryId,f.categoryId);assert.equal(apply.categoryBotPermissionBits,String(f.botPermissions));assert.equal(f.calls.filter(c=>c.method==='POST').length,1);assert.equal(JSON.stringify(f.channels[0]),old);
  const category=f.channels[1];assert.deepEqual(category.permission_overwrites,[{id:f.guildId,type:0,allow:'0',deny:String(V)},{id:f.supportId,type:0,allow:String(V|S|(1n<<16n)),deny:'0'},{id:APPLICATION_ID,type:1,allow:String(V|S|(1n<<16n)|(1n<<15n)),deny:'0'}]);
  f.calls.length=0;const rerun=await prepareTickets(f.api,{...opts,mode:'apply'});assert.equal(rerun.created,false);assert.equal(rerun.planned,false);assert.equal(rerun.categoryId,f.categoryId);assert.ok(f.calls.every(c=>c.method==='GET'));
  category.permission_overwrites.push({id:OTHER,type:0,allow:String(V),deny:'0'});f.calls.length=0;await assert.rejects(prepareTickets(f.api,{...opts,mode:'apply'}),/unexpected access policy/);assert.ok(f.calls.every(c=>c.method==='GET'));
});
test('ticket preparation fails closed for wrong guild, bot, support role and missing permissions',async()=>{
  for(const [fixture,opts,pattern] of [[ticketFixture(),{guildId:OTHER},/verified Meta Code guild/],[ticketFixture({botId:OTHER}),{},/Unexpected bot/],[ticketFixture({guildName:'Other'}),{},/Target or bot membership/],[ticketFixture({supportPermissions:A}),{},/Support Team/],[ticketFixture({botPermissions:A}),{},/lacks exact required ticket permissions/],[ticketFixture({botPermissions:REQUIRED_PERMISSIONS}),{},/lacks exact required ticket permissions/]]){
    await assert.rejects(prepareTickets(fixture.api,{guildId:fixture.guildId,mode:'apply',...opts}),pattern);assert.ok(fixture.calls.every(c=>c.method==='GET'));
  }
  const f=ticketFixture({botPermissions:REQUIRED_PERMISSIONS});const r=await prepareTickets(f.api,{guildId:f.guildId,mode:'dry-run'});assert.equal(r.ready,false);assert.equal(r.planned,false);assert.deepEqual(r.missingPermissions,['Attach Files','Create Public Threads','Create Private Threads','Send Messages in Threads']);assert.ok(f.calls.every(c=>c.method==='GET'));
});
