import { pathToFileURL } from 'node:url';

export const APPLICATION_ID = '1587996832737263752';
export const GUILD_NAME = 'Meta Code';
const P = bit => 1n << BigInt(bit);
const VIEW = P(10), SEND = P(11), HISTORY = P(16);
const ADMIN = P(3), MANAGE_CHANNELS = P(4), MANAGE_ROLES = P(28);
const THREADS = P(35) | P(36) | P(38), MENTIONS = P(17);
// Fixed bootstrap permissions intentionally do not expand when the bot receives additional grants.
const BASE = VIEW | SEND | HISTORY;
export const REQUIRED_PERMISSIONS = BASE | MANAGE_CHANNELS | MANAGE_ROLES;
const staffNames = ['Administrator', 'Moderator', 'Support Team'];
export const roles = [
  ['Founder', 0xf4c95d, BASE | MANAGE_CHANNELS | MANAGE_ROLES],
  ['Administrator', 0x8d9dff, BASE | MANAGE_CHANNELS],
  ['Moderator', 0x70c7a1, BASE],
  ['Support Team', 0x8ad7e8, BASE], ['Mentor', 0xb8a1f4, BASE],
  ['Developer', 0xb3d9a1, 0n], ['Community Member', 0xd7dce4, 0n],
];
const languages = ['python', 'javascript', 'typescript', 'html-css', 'java', 'c', 'cpp', 'csharp', 'go', 'rust', 'sql', 'ruby'];
const text = (name, topic, policy = 'public', seed) => ({ name, type: 0, topic, policy, seed });
const voice = name => ({ name, type: 2, policy: 'public' });
export const categories = [
  { name: '📍 GET STARTED', policy: 'public', channels: [
    text('welcome', 'Start here before joining the conversation.', 'readOnly', 'Welcome to **Meta Code**! Learn the idea, then the code. Read #rules, introduce yourself, pick a language in the learning areas, and share your projects safely.'),
    text('rules', 'Community rules and safety standards.', 'readOnly', '**Community rules**\n1. Treat everyone with respect. No harassment, hate speech, threats or bullying.\n2. Keep discussions relevant; do not spam, scam, impersonate or distribute malware.\n3. Never share passwords, tokens, private account details, or personal information.\n4. Share code responsibly and give credit to its authors. Do not cheat, exploit, or misrepresent your work.\n5. Help learners patiently; explain ideas instead of just giving answers.\n6. Follow Discord’s terms and moderator directions. Report concerns privately to staff.'),
    text('announcements', 'Official announcements and site updates.', 'readOnly'),
    text('official-links', 'Website and repository links from staff.', 'readOnly', 'Official website: https://discord-bot-ms-08f1.vercel.app/\nOfficial source: https://github.com/tayven772-pixel/meta-codelearn\nNever enter account information on unofficial sites.'),
  ]},
  { name: '💬 COMMUNITY', policy: 'public', channels: [text('general-chat', 'Talk about coding, learning and the community.'), text('introductions', 'Introduce yourself without sharing private details.'), text('ideas-and-feedback', 'Suggest improvements to Meta Code.'), text('project-showcase', 'Show what you built and give constructive feedback.')] },
  { name: '💻 LEARN AND BUILD', policy: 'public', channels: [text('learning-resources', 'Useful learning guides; cite original sources.', 'public', 'Start from the appropriate language course, work through its lessons, then try the final playground challenge. Share only non-sensitive snippets when asking for help.'), text('coding-challenges', 'Practice exercises and problem solving.'), text('github-and-projects', 'Version control, open-source collaboration and project questions.')] },
  { name: '📚 LANGUAGE HELP', policy: 'public', channels: languages.map(name => text(`${name}-help`, `Ask questions and discuss the ${name} course. Include a minimal example and expected behavior.`)) },
  { name: '🛠️ LANGUAGE PROJECTS', policy: 'public', channels: languages.map(name => text(`${name}-projects`, `Share ${name} projects and seek feedback. Credit contributors and omit secrets.`)) },
  { name: '🛟 META SUPPORT', policy: 'public', channels: [text('general-help', 'General site or learning help; never share private account details.', 'public', 'Describe the issue without posting passwords, emails, account tokens, payment details or other private information. For sensitive issues, ask staff for a private conversation.'), text('bug-reports', 'Public reproducible bugs, with sensitive data removed.'), text('suggestions', 'Share suggestions for courses and site features.')] },
  { name: '🔐 STAFF HQ', policy: 'staff', channels: [text('staff-chat', 'Private staff coordination.', 'staff'), text('ticket-logs', 'Private support follow-up records; avoid unnecessary private data.', 'staff'), text('moderation-logs', 'Private moderation records.', 'moderators'), text('staff-applications', 'Private staff application discussion.', 'moderators')] },
  { name: '🔊 VOICE LOUNGE', policy: 'public', channels: [voice('Community Lounge'), voice('Coding Together')] },
];
const snowflake = val => typeof val === 'string' && /^\d{17,20}$/.test(val);
const bits = val => BigInt(val ?? 0);
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
export function makeApi(token, { fetcher = globalThis.fetch, pause = sleep } = {}) {
  if (typeof token !== 'string' || !token.trim() || /\s/.test(token)) throw new Error('Missing or invalid bot token.');
  return async (method, path, body) => {
    if (!(method==='PATCH' && /^\/channels\/\d{17,20}$/.test(path)) && !/^\/(?:users\/@me(?:\/guilds(?:\?[^ ]*)?)?|oauth2\/applications\/@me|guilds\/\d+(?:\/(?:roles|channels|members\/\d+))?|channels\/\d+\/messages(?:\?[^ ]*)?)$/.test(path)) throw new Error('Unexpected API route.');
    for (let attempt = 0; attempt < 6; attempt++) {
      let response;
      try { response = await fetcher(`https://discord.com/api/v10${path}`, { method, headers: { Authorization: `Bot ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'DiscordBot (https://github.com/tayven772-pixel/meta-codelearn, 1.0.0)' }, body: body === undefined ? undefined : JSON.stringify(body), redirect: 'error', signal: AbortSignal.timeout(20000) }); }
      catch { throw new Error(`Discord request failed (${method}); operation may have partially completed. Re-run dry run.`); }
      if (response.status === 429) {
        const retry = await response.json().catch(() => ({}));
        const seconds = Number(retry.retry_after ?? response.headers.get('retry-after'));
        if (!Number.isFinite(seconds) || seconds < 0 || seconds > 120 || attempt === 5) throw new Error('Discord rate limit exceeded; retry later.');
        await pause(Math.max(250, Math.ceil(seconds * 1000) + 100)); continue;
      }
      if (!response.ok) throw new Error(`Discord returned HTTP ${response.status} (${method}); stop and review permissions or dry run.`);
      if (response.status === 204) return null;
      try { return await response.json(); } catch { throw new Error(`Invalid Discord response (${method}); stop and re-run dry run.`); }
    }
  };
}
function exactOne(items, predicate, label) {
  const matches = items.filter(predicate);
  if (matches.length > 1) throw new Error(`Ambiguous existing ${label}; no changes made.`);
  return matches[0];
}
function overwrite(id, type, allow = 0n, deny = 0n) { return { id, type, allow: String(allow), deny: String(deny) }; }
function desiredOverwrites(policy, guild, bot, roleMap, readOnlyDeny) {
  if (policy === 'public') return [];
  const staff = policy === 'moderators' ? ['Founder', 'Administrator', 'Moderator'] : ['Founder', ...staffNames];
  if (staff.some(name => !roleMap.get(name))) throw new Error('Existing protected channel requires all intended staff roles; no changes made.');
  const result = [overwrite(guild, 0, policy === 'readOnly' ? VIEW | HISTORY : 0n, policy === 'readOnly' ? readOnlyDeny : VIEW), overwrite(bot, 1, VIEW | SEND | HISTORY)];
  for (const name of staff) result.push(overwrite(roleMap.get(name), 0, VIEW | SEND | HISTORY));
  return result;
}
const normalizedOverwrites = rows => JSON.stringify((rows ?? []).map(row => overwrite(row.id, Number(row.type), bits(row.allow), bits(row.deny))).sort((a,b) => a.id.localeCompare(b.id) || a.type-b.type));
async function guildList(api) {
  const result = []; let previous;
  for (let i = 0; i < 100; i++) {
    const page = await api('GET', `/users/@me/guilds?limit=200${previous ? `&after=${previous}` : ''}`);
    if (!Array.isArray(page) || page.some(g => !snowflake(g.id))) throw new Error('Unexpected guild list.');
    result.push(...page);
    if (page.length < 200) return result;
    const next = page.at(-1).id;
    if (next === previous) throw new Error('Guild list pagination failed.'); previous = next;
  }
  throw new Error('Guild list pagination limit exceeded.');
}
export async function provision(api, { mode, guildId } = {}) {
  if (!['dry-run','apply'].includes(mode)) throw new Error('Explicit dry-run or apply mode is required.');
  if (guildId && !snowflake(guildId)) throw new Error('Invalid exact guild ID.');
  const identity = await api('GET','/users/@me');
  const app = await api('GET','/oauth2/applications/@me');
  if (!identity?.bot || identity.id !== APPLICATION_ID || app?.id !== APPLICATION_ID) throw new Error('Token does not belong to the designated Meta Code bot/application.');
  const guilds = await guildList(api);
  const target = exactOne(guilds, g => g.name === GUILD_NAME && (!guildId || g.id === guildId), 'Meta Code guild');
  if (!target) throw new Error('Designated Meta Code guild was not found.');
  const guild = target.id, prefix = `/guilds/${guild}`;
  const [detail, existingRoles, channels, member] = await Promise.all([api('GET',prefix), api('GET',`${prefix}/roles`), api('GET',`${prefix}/channels`), api('GET',`${prefix}/members/${identity.id}`)]);
  if (detail.id !== guild || detail.name !== GUILD_NAME || member.user?.id !== identity.id || !Array.isArray(existingRoles) || !Array.isArray(channels) || !Array.isArray(member.roles)) throw new Error('Guild identity could not be verified.');
  const ownRoles = existingRoles.filter(r => r.id === guild || member.roles.includes(r.id));
  const permissions = ownRoles.reduce((all,r) => all | bits(r.permissions), 0n);
  const highest = Math.max(0,...ownRoles.map(r => r.position));
  const required = REQUIRED_PERMISSIONS;
  if (!(permissions & ADMIN) && (permissions & required) !== required) throw new Error('Bot lacks required Manage Roles, Manage Channels, View Channel, Send Messages or Read Message History permissions.');
  // Discord permits a bot to set only permission bits it currently holds. Deny every
  // optional write capability that an existing human role could actually exercise;
  // absent capabilities cannot be exercised and granting the bot more later will
  // not change the manifest or produce spurious mismatches on reruns.
  const publicPermissions = existingRoles.filter(r => r.id === guild || !member.roles.includes(r.id) || !r.managed).reduce((all,r) => all | bits(r.permissions), 0n);
  const readOnlyDeny = SEND | (publicPermissions & (THREADS | MENTIONS));
  if (!(permissions & ADMIN) && (permissions & readOnlyDeny) !== readOnlyDeny) throw new Error('Bot lacks thread or mention permissions already available to other roles; cannot safely make read-only channels.');
  if (highest <= 0) throw new Error('Bot role must be above provisioned roles.');
  const roleMap = new Map(); const actions = []; let previousRole, seenMissing = false;
  for (const [name,color,perms] of roles) {
    const existing = exactOne(existingRoles, r => r.name === name, `role ${name}`);
    if (existing) {
      if (existing.managed || bits(existing.permissions) !== perms || existing.position >= highest) throw new Error(`Existing role ${name} has different permissions or hierarchy; no changes made. ${JSON.stringify(roleDiagnostics(existingRoles,ownRoles))}`);
      if (seenMissing || (previousRole && (previousRole.position < existing.position || (previousRole.position === existing.position && BigInt(previousRole.id) > BigInt(existing.id))))) throw new Error(`Existing role ${name} has an unexpected hierarchy; no changes made.`);
      roleMap.set(name, existing.id); previousRole = existing;
    } else {
      seenMissing = true;
      if (!(permissions & ADMIN) && (permissions & perms) !== perms) throw new Error(`Bot cannot grant intended permissions for ${name}; no changes made.`);
      actions.push({ kind: 'role', name, color, perms });
    }
  }
  // Find and validate every existing managed object before any writes. Reject collisions rather than making changes.
  for (const category of categories) {
    const other = exactOne(channels, c => c.type === 4 && c.name === category.name, `category ${category.name}`);
    if (other) {
      if (normalizedOverwrites(other.permission_overwrites) !== normalizedOverwrites(desiredOverwrites(category.policy,guild,identity.id,roleMap,readOnlyDeny))) throw new Error(`Existing category ${category.name} has different access policy; no changes made.`);
    } else actions.push({kind:'category',category});
    for (const channel of category.channels) {
      const existing = other && exactOne(channels, c => c.parent_id === other.id && c.name === channel.name, `channel ${channel.name}`);
      if (existing) {
        if (existing.type !== channel.type || normalizedOverwrites(existing.permission_overwrites) !== normalizedOverwrites(desiredOverwrites(channel.policy,guild,identity.id,roleMap,readOnlyDeny))) throw new Error(`Existing channel ${channel.name} has different access policy/type; no changes made.`);
        if (channel.seed) actions.push({kind:'seed',channel,id:existing.id});
      } else actions.push({kind:'channel',category,channel});
    }
  }
  const summary = { guildId: guild, mode, profile: 'bootstrap', createdRoles:0, createdChannels:0, postedMessages:0, plannedRoles:0, plannedChannels:0, plannedMessages:0 };
  const categoryMap = new Map(channels.filter(c=>c.type===4).map(c=>[c.name,c.id]));
  const pendingSeeds = [];
  const channelIds = new Map();
  for (const category of categories) {
    const parent = categoryMap.get(category.name);
    if (parent) for (const channel of category.channels) { const existing=channels.find(c=>c.parent_id===parent&&c.name===channel.name); if(existing)channelIds.set(channel.name,existing.id); }
  }
  const seedMarker = channel => `[meta-code:provision:v1:${channel.name}]`;
  async function seedOnce(channel,id) {
    const marker = seedMarker(channel); let before;
    for (let page=0; page<100; page++) {
      const messages = await api('GET',`/channels/${id}/messages?limit=100${before ? `&before=${before}`:''}`);
      if (!Array.isArray(messages)) throw new Error('Unexpected message history.');
      if (messages.some(m=>m.author?.id === identity.id && m.content?.endsWith(marker))) return;
      if (messages.length < 100) {
        summary.plannedMessages++;
        if(mode==='apply') { await api('POST',`/channels/${id}/messages`,{content:`${channel.seed.replace(/#rules\b/g,channelIds.has('rules')?`<#${channelIds.get('rules')}>`:'#rules')}\n\n${marker}`,allowed_mentions:{parse:[],replied_user:false}}); summary.postedMessages++; }
        return;
      }
      const next=messages.at(-1).id; if (!snowflake(next) || next===before) throw new Error('Message history pagination failed.'); before=next;
    }
    throw new Error('Could not verify welcome message history; no duplicate posted.');
  }
  for (const item of actions) {
    if (item.kind==='role') {
      summary.plannedRoles++;
      if(mode==='apply') {
        const role=await api('POST',`${prefix}/roles`,{name:item.name,color:item.color,permissions:String(item.perms),hoist:['Founder','Administrator','Moderator','Support Team','Mentor'].includes(item.name),mentionable:false});
        if(!snowflake(role.id)) throw new Error('Unexpected new role response.');
        roleMap.set(item.name,role.id); summary.createdRoles++;
      }
    } else if(item.kind==='category') {
      summary.plannedChannels++;
      if(mode==='apply') {
        const entry=await api('POST',`${prefix}/channels`,{name:item.category.name,type:4,permission_overwrites:desiredOverwrites(item.category.policy,guild,identity.id,roleMap,readOnlyDeny)});
        if(!snowflake(entry.id)) throw new Error('Unexpected new category response.');
        categoryMap.set(item.category.name,entry.id); summary.createdChannels++;
      }
    } else if(item.kind==='channel') {
      summary.plannedChannels++;
      if(mode==='apply') {
        const {channel,category}=item;
        const entry=await api('POST',`${prefix}/channels`,{name:channel.name,type:channel.type,parent_id:categoryMap.get(category.name),...(channel.topic?{topic:channel.topic}:{}),permission_overwrites:desiredOverwrites(channel.policy,guild,identity.id,roleMap,readOnlyDeny)});
        if(!snowflake(entry.id)) throw new Error('Unexpected new channel response.');
        summary.createdChannels++;
        channelIds.set(channel.name,entry.id);
        if(channel.seed) pendingSeeds.push({channel,id:entry.id});
      } else if(item.channel.seed) summary.plannedMessages++;
    } else pendingSeeds.push({channel:item.channel,id:item.id});
  }
  for (const seed of pendingSeeds) await seedOnce(seed.channel,seed.id);
  return summary;
}
export function roleDiagnostics(existingRoles, ownRoles) {
  const highest=ownRoles.reduce((best,r)=>!best || r.position>best.position || (r.position===best.position && BigInt(r.id)<BigInt(best.id)) ? r:best,null);
  return roles.map(([name,,expected])=>{const matches=existingRoles.filter(r=>r.name===name);return {name,expectedPermissions:String(expected),botPosition:highest?.position??null,matchingCount:matches.length,actual:matches.map(r=>({permissions:String(bits(r.permissions)),position:r.position,managed:!!r.managed,belowBot:!!highest&&(r.position<highest.position || (r.position===highest.position && BigInt(r.id)>BigInt(highest.id)))}))};});
}
export async function simplify(api,{mode,guildId}={}) {
  if(!['dry-run','apply'].includes(mode)||guildId!=='1587998531606679645')throw new Error('Explicit mode and verified Meta Code guild ID required.');
  const identity=await api('GET','/users/@me'),app=await api('GET','/oauth2/applications/@me');
  if(!identity?.bot||identity.id!==APPLICATION_ID||app?.id!==APPLICATION_ID)throw new Error('Unexpected bot identity.');
  const prefix='/guilds/'+guildId;
  const [detail,existingRoles,channels,member]=await Promise.all([api('GET',prefix),api('GET',prefix+'/roles'),api('GET',prefix+'/channels'),api('GET',prefix+'/members/'+APPLICATION_ID)]);
  if(detail.id!==guildId||detail.name!==GUILD_NAME||member.user?.id!==APPLICATION_ID||!Array.isArray(member.roles)||!Array.isArray(existingRoles)||!Array.isArray(channels))throw new Error('Target or bot membership invalid.');
  const ownRoles=existingRoles.filter(r=>r.id===guildId||member.roles.includes(r.id));
  const permissions=ownRoles.reduce((all,r)=>all|bits(r.permissions),0n);
  if(!(permissions&ADMIN)&&(permissions&REQUIRED_PERMISSIONS)!==REQUIRED_PERMISSIONS)throw new Error('Insufficient bot permissions.');
  const diagnostics=roleDiagnostics(existingRoles,ownRoles),roleMap=new Map();
  for(const [name,,expected] of roles) {const existing=exactOne(existingRoles,r=>r.name===name,'role '+name);if(!existing||existing.managed||bits(existing.permissions)!==expected)throw new Error('Unexpected bootstrap role '+name+'; no changes made. '+JSON.stringify(diagnostics));roleMap.set(name,existing.id);}
  const privateRows=desiredOverwrites('staff',guildId,APPLICATION_ID,roleMap,0n);
  const privateKey=normalizedOverwrites(privateRows),publicKey=normalizedOverwrites([]);
  const managedCategory=name=>{const c=exactOne(channels,c=>c.type===4&&c.name===name,'category '+name);if(!c)throw new Error('Missing category '+name);return c;};
  const managedChannel=(category,name)=>{const c=exactOne(channels,c=>c.parent_id===category.id&&c.name===name,'channel '+name);if(!c||c.type!==0)throw new Error('Missing or unexpected channel '+name);return c;};
  const staff=managedCategory('🔐 STAFF HQ');
  if(normalizedOverwrites(staff.permission_overwrites)!==privateKey)throw new Error('Staff category policy differs; no changes made.');
  for(const spec of categories.find(c=>c.name==='🔐 STAFF HQ').channels) {const c=managedChannel(staff,spec.name);if(normalizedOverwrites(c.permission_overwrites)!==normalizedOverwrites(desiredOverwrites(spec.policy,guildId,APPLICATION_ID,roleMap,0n)))throw new Error('Staff channel policy differs; no changes made.');}
  const targets=[],archiveCategories=[];
  for(const name of ['📚 LANGUAGE HELP','🛠️ LANGUAGE PROJECTS']) {const category=managedCategory(name),spec=categories.find(c=>c.name===name);if(channels.filter(c=>c.parent_id===category.id).length!==spec.channels.length)throw new Error('Unexpected children in '+name+'; no changes made.');for(const channel of spec.channels)targets.push(managedChannel(category,channel.name));archiveCategories.push(category);}
  for(const [category,name] of [['💻 LEARN AND BUILD','github-and-projects'],['🛟 META SUPPORT','suggestions']])targets.push(managedChannel(managedCategory(category),name));
  targets.push(...archiveCategories);
  const plan=targets.map(c=>{const current=normalizedOverwrites(c.permission_overwrites);if(![publicKey,privateKey].includes(current))throw new Error('Unexpected existing access policy for '+c.name+'; no changes made.');return {id:c.id,name:c.name,needsArchive:current===publicKey};});
  if(mode==='apply')for(const target of plan.filter(p=>p.needsArchive)){const updated=await api('PATCH','/channels/'+target.id,{permission_overwrites:privateRows});if(updated.id!==target.id||normalizedOverwrites(updated.permission_overwrites)!==privateKey)throw new Error('Archive verification failed. Re-run dry run.');}
  return {guildId,mode,diagnostics,planned:plan.filter(p=>p.needsArchive).length,archived:plan.filter(p=>!p.needsArchive).length,targets:plan.map(({name,needsArchive})=>({name,needsArchive}))};
}
// Only prepares the private container; runtime ticket authorization remains independent.
export async function prepareTickets(api, { mode, guildId } = {}) {
  if (!['dry-run', 'apply'].includes(mode) || guildId !== '1587998531606679645') throw new Error('Explicit ticket mode and verified Meta Code guild ID required.');
  const identity = await api('GET', '/users/@me');
  const app = await api('GET', '/oauth2/applications/@me');
  if (!identity?.bot || identity.id !== APPLICATION_ID || app?.id !== APPLICATION_ID) throw new Error('Unexpected bot identity.');
  const prefix = '/guilds/' + guildId;
  const [detail, existingRoles, channels, member] = await Promise.all([api('GET', prefix), api('GET', prefix+'/roles'), api('GET', prefix+'/channels'), api('GET', prefix+'/members/'+APPLICATION_ID)]);
  if (detail?.id !== guildId || detail.name !== GUILD_NAME || member?.user?.id !== APPLICATION_ID || !Array.isArray(member.roles) || !Array.isArray(existingRoles) || !Array.isArray(channels)) throw new Error('Target or bot membership invalid.');
  const everyone = exactOne(existingRoles, r => r.id === guildId, 'everyone role');
  const ownRoles = existingRoles.filter(r => r.id === guildId || member.roles.includes(r.id));
  if (!everyone || member.roles.some(id => ownRoles.filter(r => r.id === id).length !== 1)) throw new Error('Bot role membership could not be verified.');
  const permissions = ownRoles.reduce((all, r) => all | bits(r.permissions), 0n);
  const support = exactOne(existingRoles, r => r.name === 'Support Team', 'Support Team role');
  const expectedSupport = roles.find(([name]) => name === 'Support Team')[2];
  if (!support || support.managed || !snowflake(support.id) || support.id === guildId || member.roles.includes(support.id) || bits(support.permissions) !== expectedSupport) throw new Error('Support Team role is missing or has unexpected permissions; no changes made.');
  const ATTACH = P(15);
  const required = REQUIRED_PERMISSIONS | ATTACH | THREADS;
  const missing = required & ~permissions;
  const requiredNames = [['Manage Roles',MANAGE_ROLES],['Manage Channels',MANAGE_CHANNELS],['View Channels',VIEW],['Send Messages',SEND],['Read Message History',HISTORY],['Attach Files',ATTACH],['Create Public Threads',P(35)],['Create Private Threads',P(36)],['Send Messages in Threads',P(38)]];
  const rows = [overwrite(guildId,0,0n,VIEW), overwrite(support.id,0,VIEW|SEND|HISTORY), overwrite(APPLICATION_ID,1,VIEW|SEND|HISTORY|ATTACH)];
  const name = '🎫 SUPPORT TICKETS';
  let category = exactOne(channels, c => c.name === name, 'support tickets category');
  function validCategory(c) {
    return c && snowflake(c.id) && c.guild_id === guildId && c.type === 4 && c.name === name && !c.parent_id && Array.isArray(c.permission_overwrites) && normalizedOverwrites(c.permission_overwrites) === normalizedOverwrites(rows);
  }
  if (category && !validCategory(category)) throw new Error('Existing support tickets category has unexpected access policy/type; no changes made.');
  const ready = missing === 0n && !(permissions & ADMIN);
  const summary = { guildId, mode, supportRoleId: support.id, categoryId: category?.id ?? null, guildBotPermissionBits: String(permissions), requiredPermissionBits: String(required), missingPermissionBits: String(missing), missingPermissions: requiredNames.filter(([,bit]) => (missing & bit) !== 0n).map(([label]) => label), administratorPresent: !!(permissions & ADMIN), ready, planned: ready && !category, created: false };
  if (mode === 'apply' && !ready) throw new Error('Bot lacks exact required ticket permissions or already has Administrator; no changes made. '+JSON.stringify(summary));
  if (mode === 'apply' && !category) {
    category = await api('POST',prefix+'/channels',{name,type:4,permission_overwrites:rows});
    if (!validCategory(category)) throw new Error('New ticket category could not be privacy-verified. Re-run dry run.');
    summary.categoryId = category.id;
    summary.created = true;
  }
  if (summary.categoryId) {
    // Explicit bot member allow restores VIEW/SEND/HISTORY/ATTACH after everyone VIEW deny.
    summary.categoryBotPermissionBits = String((permissions & ~VIEW) | VIEW | SEND | HISTORY | ATTACH);
  }
  return summary;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [mode,guildId,...extra]=process.argv.slice(2);
    if(mode==='ticket-prepare-dry-run'||mode==='ticket-prepare-apply') {
      if(extra.length||(mode==='ticket-prepare-apply'&&process.env.META_CODE_DISCORD_CONFIRM!=='PREPARE_META_TICKETS'))throw new Error('Ticket apply requires explicit PREPARE_META_TICKETS confirmation.');
      console.log(JSON.stringify(await prepareTickets(makeApi(process.env.META_CODE_DISCORD_BOT_TOKEN),{mode:mode.slice(15),guildId})));
    }else if(mode==='simplify-dry-run'||mode==='simplify-apply') {
      if(extra.length||(mode==='simplify-apply'&&process.env.META_CODE_DISCORD_CONFIRM!=='SIMPLIFY_META_CODE'))throw new Error('Archive apply requires explicit SIMPLIFY_META_CODE confirmation.');
      console.log(JSON.stringify(await simplify(makeApi(process.env.META_CODE_DISCORD_BOT_TOKEN),{mode:mode.slice(9),guildId})));
    }else {
      if(extra.length||(mode==='apply'&&process.env.META_CODE_DISCORD_CONFIRM!=='PROVISION_META_CODE'))throw new Error('Apply requires explicit PROVISION_META_CODE confirmation.');
      console.log(JSON.stringify(await provision(makeApi(process.env.META_CODE_DISCORD_BOT_TOKEN),{mode,guildId})));
    }
  }catch(error){console.error(error instanceof Error?error.message.replaceAll(process.env.META_CODE_DISCORD_BOT_TOKEN||'\0','[redacted]'):'Provisioning stopped.');process.exitCode=1;}
}
