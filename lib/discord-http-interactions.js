import crypto from 'node:crypto';
import { guides,languages } from './discord-http-commands.js';

const snow=value=>typeof value==='string' && /^\d{17,20}$/.test(value);
const TOKEN=/^[A-Za-z0-9._-]{10,512}$/;
const META_PREFIX='meta-ticket-v1';
const VIEW=1n<<10n, SEND=1n<<11n, HISTORY=1n<<16n, ATTACH=1n<<15n, ADMIN=1n<<3n;
const THREADS=(1n<<35n)|(1n<<36n)|(1n<<38n);
const PRIVATE_DENY=SEND|ATTACH|THREADS;
const own=(obj,key)=>Object.hasOwn(obj,key)?obj[key]:null;
const flags=64;
const privateData=content=>({content:String(content).slice(0,1900),flags,allowed_mentions:{parse:[]}});
const reply=content=>Response.json({type:4,data:privateData(content)},{headers:{'Cache-Control':'no-store'}});
const noStore=(status)=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
function settings(env) {
  const app=env.DISCORD_HTTP_APPLICATION_ID, guild=env.DISCORD_HTTP_GUILD_ID, key=env.DISCORD_HTTP_PUBLIC_KEY;
  if(!snow(app)||!snow(guild)||typeof key!=='string'||!/^([0-9a-f]{64})$/i.test(key)) return null;
  const staff=env.DISCORD_HTTP_SUPPORT_ROLE_ID,category=env.DISCORD_HTTP_TICKET_CATEGORY_ID,botToken=env.DISCORD_HTTP_BOT_TOKEN;
  const secret=env.DISCORD_HTTP_TICKET_SECRET;
  return {app,guild,key,staff,category,botToken,secret,tickets:snow(staff)&&staff!==guild&&snow(category)&&typeof botToken==='string'&&botToken.length>=20&&typeof secret==='string'&&secret.length>=32};
}
async function rawBody(req) {
  const len=req.headers.get('content-length');
  if(len && (!/^\d+$/.test(len)||Number(len)>32768)) throw Error('size');
  const reader=req.body?.getReader();
  if(!reader) throw Error('missing');
  const chunks=[];let size=0;
  try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>32768){await reader.cancel();throw Error('size');}chunks.push(Buffer.from(value));}}finally{reader.releaseLock();}
  return Buffer.concat(chunks,size);
}
function validSignature(config,req,body,now) {
  const stamp=req.headers.get('x-signature-timestamp'), sig=req.headers.get('x-signature-ed25519');
  if(!stamp||!/^\d{10}$/.test(stamp)||Math.abs(Math.floor(now/1000)-Number(stamp))>180||!sig||!/^([a-f0-9]{128})$/i.test(sig))return false;
  try{
    const publicKey=crypto.createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),Buffer.from(config.key,'hex')]),format:'der',type:'spki'});
    return crypto.verify(null,Buffer.concat([Buffer.from(stamp),body]),publicKey,Buffer.from(sig,'hex'));
  }catch{return false;}
}
function option(data,name){return Array.isArray(data?.options)?data.options.find(o=>o?.name===name)?.value:undefined;}
function subcommand(data){const a=data?.options;return Array.isArray(a)&&a.length===1&&a[0]?.type===1?a[0]:null;}
function bits(value){try{return /^\d{1,25}$/.test(String(value))?BigInt(value):0n;}catch{return 0n;}}
function isStaff(i,c){return Array.isArray(i.member?.roles)&&i.member.roles.includes(c.staff);}
const ticketName=id=>'support-'+id;
function metadata(c,id,owner,state,claim='none'){
  const payload=[META_PREFIX,owner,state,claim].join(':');
  const signature=crypto.createHmac('sha256',c.secret).update(c.guild+':'+id+':'+payload).digest('hex');
  return payload+':'+signature;
}
function parseTicket(c,ch){
  if(!ch||!snow(ch.id)||ch.type!==0||ch.parent_id!==c.category||typeof ch.topic!=='string')return null;
  const m=ch.topic.match(/^meta-ticket-v1:(\d{17,20}):(open|closed):(none|\d{17,20}):([a-f0-9]{64})$/);
  if(!m||ch.name!==ticketName(m[1]))return null;
  const expected=metadata(c,ch.id,m[1],m[2],m[3]).split(':').at(-1);
  if(!crypto.timingSafeEqual(Buffer.from(expected,'hex'),Buffer.from(m[4],'hex')))return null;
  const ticket={owner:m[1],state:m[2],claim:m[3]};
  return privateChannel(c,ch,ticket.owner,ticket.state)?ticket:null;
}
function overwrites(c,owner,state='open'){
  const str=x=>String(x);
  return [
    {id:c.guild,type:0,allow:'0',deny:str(VIEW)},
    {id:owner,type:1,allow:str(VIEW|HISTORY|(state==='open'?SEND|ATTACH:0n)),deny:str(THREADS|(state==='closed'?SEND|ATTACH:0n))},
    {id:c.staff,type:0,allow:str(VIEW|SEND|HISTORY),deny:'0'},
    {id:c.app,type:1,allow:str(VIEW|SEND|HISTORY|ATTACH),deny:'0'}
  ];
}
function privateChannel(c,ch,owner,state='open'){
  if(!Array.isArray(ch.permission_overwrites)||ch.permission_overwrites.length!==4)return false;
  const expected=overwrites(c,owner,state);
  return expected.every(o=>ch.permission_overwrites.some(x=>x.id===o.id&&x.type===o.type&&String(x.allow)===o.allow&&String(x.deny)===o.deny));
}
async function readJSON(res){
  if(!res.ok)throw Error('Discord API unavailable');
  if(res.status===204)return null;
  const length=Number(res.headers.get('content-length')||0);
  if(length>2_000_000)throw Error('Discord API response too large');
  const r=res.body?.getReader();if(!r)throw Error('Missing response');
  let size=0;const parts=[];
  try{while(true){const {done,value}=await r.read();if(done)break;size+=value.length;if(size>2_000_000){await r.cancel();throw Error('Response too large');}parts.push(Buffer.from(value));}}finally{r.releaseLock();}
  return JSON.parse(Buffer.concat(parts,size).toString('utf8'));
}
function rest(c,fetcher,deadline,now){
  return async (path,method='GET',body,webhook=false)=>{
    const left=deadline-now();if(left<=100)throw Error('Deadline');
    const res=await fetcher('https://discord.com/api/v10'+path,{
      method,redirect:'error',signal:AbortSignal.timeout(Math.min(3500,left)),
      headers:{'Content-Type':'application/json', ...(webhook?{}:{Authorization:'Bot '+c.botToken})},
      ...(body===undefined?{}:{body:JSON.stringify(body)})
    });
    return readJSON(res);
  };
}
async function checkConfig(c,api){
  const bot=await api('/users/@me');
  if(bot?.id!==c.app||bot.bot!==true)throw Error('Bot application mismatch');
  const roles=await api('/guilds/'+c.guild+'/roles');
  if(!Array.isArray(roles)||!roles.some(r=>r.id===c.staff&&!r.managed))throw Error('Support role unavailable');
  const cat=await api('/channels/'+c.category);
  if(cat?.id!==c.category||cat.guild_id!==c.guild||cat.type!==4)throw Error('Ticket category unavailable');
}
async function ticketOperation(i,c,api){
  const sub=subcommand(i.data),owner=i.member.user.id;
  if(!c.tickets)return 'Private support is not configured. Ask a server administrator.';
  if(!sub||!['open','status','claim','close'].includes(sub.name))return 'Unsupported ticket action.';
  if(sub.name==='claim'&&!isStaff(i,c))return 'Only configured support staff can claim a ticket.';
  if(sub.name==='close'&&option(sub,'confirm')!==true)return 'Ticket not closed. Set confirm to true to retain it privately.';
  await checkConfig(c,api);
  if(sub.name==='open'){
    const channels=await api('/guilds/'+c.guild+'/channels');
    if(!Array.isArray(channels)||channels.length>500)return 'Could not verify ticket availability.';
    const existing=channels.filter(ch=>ch.parent_id===c.category&&ch.name===ticketName(owner));
    if(existing.length>1)return 'More than one ticket channel exists. Staff must resolve them; nothing was changed.';
    if(existing.length===1){
      const old=existing[0],ticket=parseTicket(c,old);
      if(!ticket||ticket.owner!==owner)return 'An existing ticket channel could not be safely verified. Ask support staff to inspect it.';
      if(ticket.state==='open')return 'You already have a private ticket: <#'+old.id+'>';
      const reopened=await api('/channels/'+old.id,'PATCH',{topic:metadata(c,old.id,owner,'open'),permission_overwrites:overwrites(c,owner,'open')});
      if(!parseTicket(c,reopened))return 'Could not confirm your ticket reopened. Ask staff.';
      return 'Private ticket reopened: <#'+old.id+'>';
    }
    const ch=await api('/guilds/'+c.guild+'/channels','POST',{name:ticketName(owner),type:0,parent_id:c.category,topic:'Meta support provisioning',permission_overwrites:overwrites(c,owner)});
    if(!snow(ch?.id)||ch.guild_id!==c.guild||ch.parent_id!==c.category||ch.name!==ticketName(owner)||!privateChannel(c,ch,owner))return 'Ticket creation could not be privacy-verified. Ask staff; the channel was not deleted.';
    const confirmed=await api('/channels/'+ch.id,'PATCH',{topic:metadata(c,ch.id,owner,'open')});
    if(!parseTicket(c,confirmed))return 'Ticket was created but could not be verified. Ask staff; no channel was deleted.';
    const after=await api('/guilds/'+c.guild+'/channels');
    if(!Array.isArray(after)||after.filter(x=>x.parent_id===c.category&&x.name===ticketName(owner)).length!==1)return 'Ticket channel created, but uniqueness could not be confirmed. Ask support staff.';
    // No sensitive ticket content in the interaction or public channel.
    await api('/channels/'+ch.id+'/messages','POST',{content:'Private support ticket. Explain your issue here; never share passwords, access tokens or verification codes.',allowed_mentions:{parse:[]}});
    return 'Your private ticket is ready: <#'+ch.id+'>';
  }
  if(!snow(i.channel_id))return 'Use this command inside a private ticket.';
  const ch=await api('/channels/'+i.channel_id);
  if(ch?.guild_id!==c.guild)return 'Use this command inside a private ticket.';
  const ticket=parseTicket(c,ch);
  if(!ticket)return 'This ticket or its permissions could not be verified. Ask staff to inspect it.';
  if(ticket.owner!==owner&&!isStaff(i,c))return 'Only the requester or support staff can access this ticket.';
  if(sub.name==='status')return 'Ticket: '+ticket.state+(ticket.claim==='none'?' · Unclaimed':' · Claimed');
  if(ticket.state!=='open')return 'Ticket already closed.';
  if(sub.name==='claim'){
    if(ticket.claim!=='none'&&ticket.claim!==owner)return 'Already claimed by another staff member.';
    const updated=await api('/channels/'+ch.id,'PATCH',{topic:metadata(c,ch.id,ticket.owner,'open',owner)});
    if(parseTicket(c,updated)?.claim!==owner)return 'Claim could not be verified.';
    return 'You claimed this ticket.';
  }
  const updated=await api('/channels/'+ch.id,'PATCH',{topic:metadata(c,ch.id,ticket.owner,'closed',ticket.claim),permission_overwrites:overwrites(c,ticket.owner,'closed')});
  if(parseTicket(c,updated)?.state!=='closed')return 'Closure could not be verified. No channel was deleted.';
  return 'Ticket closed and retained privately. The requester can read it and reopen using /ticket open.';
}
function pureCommand(i){
  const d=i.data;
  if(d.name==='ping')return 'Meta on-demand bot is responding.';
  if(d.name==='support')return 'Use /ticket open for private support. Never share passwords, access tokens or verification codes.';
  if(d.name==='lessons')return 'Explore coding courses: https://discord-bot-ms-08f1.vercel.app/courses';
  if(d.name==='permissions')return [['ViewChannel',VIEW],['SendMessages',SEND],['ReadMessageHistory',HISTORY],['AttachFiles',ATTACH],['Administrator',ADMIN]].map(([name,v])=>((bits(i.member.permissions)&v)!==0n?'✓ ':'✗ ')+name).join('\n');
  if(d.name==='code'){
    const s=subcommand(d);
    if(s?.name==='docs')return own(languages,option(s,'language'))||'Choose a supported language.';
    if(s?.name==='guide')return own(guides,option(s,'topic'))||'Choose a supported topic.';
    if(s?.name==='snippet'){const source=option(s,'source');return typeof source==='string'&&source.length<=1200?'Snippet (not executed):\n```\n'+source.replaceAll('```','`\u200b``')+'\n```':'Invalid snippet.';}
  }
  if(d.name==='timestamp'){const x=option(d,'utc');const date=new Date(x);if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(x)||!Number.isFinite(+date)||date.toISOString().replace('.000Z','Z')!==x)return 'Enter a valid UTC timestamp.';return '<t:'+Math.floor(+date/1000)+':F>';}
  if(d.name==='roll'){const min=option(d,'min')??1,max=option(d,'max')??100;return Number.isSafeInteger(min)&&Number.isSafeInteger(max)&&min>=-1000000&&max<=1000000&&min<=max?'Result: '+crypto.randomInt(min,max+1):'Invalid number range.';}
  if(d.name==='choose'){const x=option(d,'options');const values=typeof x==='string'&&x.length<=500?x.split(',').map(v=>v.trim()).filter(Boolean):[];return values.length>=2?'Choice: '+values[crypto.randomInt(values.length)]:'Provide at least two choices.';}
  return 'This command is not available in on-demand mode.';
}
export function createDiscordInteractionHandler({env=process.env,fetcher=fetch,waitUntil,now=Date.now}={}){
  const recent=new Map(), pending=new Set();
  return async req=>{
    if(req.method!=='POST')return noStore(405);
    const c=settings(env);if(!c)return noStore(503);
    let body;try{body=await rawBody(req);}catch{return noStore(413);}
    if(!validSignature(c,req,body,now()))return noStore(401);
    let i;try{i=JSON.parse(body.toString('utf8'));}catch{return noStore(400);}
    if(i?.type===1 && (i.application_id===undefined||i.application_id===c.app))return Response.json({type:1});
    if(i?.application_id!==c.app)return noStore(401);
    if(i.type!==2||i.guild_id!==c.guild||!snow(i.id)||!snow(i.member?.user?.id)||i.member.user.bot||!TOKEN.test(i.token||'')||!i.data||typeof i.data.name!=='string')return reply('This command is unavailable outside the configured server.');
    for(const [key,time] of recent)if(now()-time>180000)recent.delete(key);
    if(recent.has(i.id))return reply('This interaction was already received.');
    if(recent.size>=10000)return reply('Meta is busy. Try again shortly.');
    recent.set(i.id,now());
    if(i.data.name!=='ticket')return reply(pureCommand(i));
    if(!c.tickets||typeof waitUntil!=='function')return reply('Private support is not configured yet.');
    const sub=subcommand(i.data);
    const lockKey=sub?.name==='open'?'owner:'+i.member.user.id:'channel:'+i.channel_id;
    if(pending.has(lockKey))return reply('A ticket action is already in progress. Try again shortly.');
    pending.add(lockKey);
    // Defer immediately; do not await Discord REST before acknowledgement.
    // Vercel holds the task via waitUntil.
    const deadline=now()+22000;
    waitUntil((async()=>{
      let result;
      try{result=await ticketOperation(i,c,rest(c,fetcher,deadline,now));}
      catch{result='Ticket operation could not be verified. Ask support staff to inspect the ticket; nothing was deleted.';}
      try{
        const api=rest(c,fetcher,now()+4500,now);
        let delivered=false;
        for(let attempt=0;attempt<2&&!delivered;attempt++){
          try{await api('/webhooks/'+c.app+'/'+i.token+'/messages/@original','PATCH',{content:result,allowed_mentions:{parse:[]}},true);delivered=true;}
          catch{if(attempt===0)await new Promise(resolve=>setTimeout(resolve,150));}
        }
        if(!delivered)console.warn('Discord interaction response delivery failed.');
      }finally{pending.delete(lockKey);}
    })());
    return Response.json({type:5,data:{flags}},{headers:{'Cache-Control':'no-store'}});
  };
}
