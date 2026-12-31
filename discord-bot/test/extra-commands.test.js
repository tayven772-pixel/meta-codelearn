import test from 'node:test';
import assert from 'node:assert/strict';
import { PermissionFlagsBits, ChannelType } from 'discord.js';
import { extraCommands, handleExtraCommand } from '../src/lib/extra-commands.js';
import { commands } from '../src/lib/command-registry.js';
import { ticketCommand } from '../src/lib/ticket-commands.js';
import { safeStaffRole, safeLogChannel, privateOverwrites, runPendingTicketDeletions, handleTicketCommand } from '../src/lib/tickets.js';

test('one registration registry includes all additions exactly once and ticket panel works', () => {
  const names=commands.map(c=>c.name);
  assert.equal(new Set(names).size,names.length);
  for(const name of ['ticket','ticket-panel',...extraCommands.map(c=>c.name)]) assert.ok(names.includes(name));
  const subs=ticketCommand.toJSON().options.map(o=>o.name);
  assert.ok(subs.includes('open') && subs.includes('status'));
  assert.ok(!subs.includes('add') && !subs.includes('remove'));
});
test('ticket access is explicitly denied to everyone, granted only requester/staff/bot',()=>{
  const guild={id:'everyone',roles:{everyone:{id:'everyone'}},members:{me:{id:'bot'}}};
  assert.equal(safeStaffRole(guild,{id:'everyone'}),false);
  assert.equal(safeStaffRole(guild,{id:'support'}),true);
  const open=privateOverwrites(guild,'requester','support','bot');
  assert.deepEqual(open.map(o=>o.id),['everyone','requester','support','bot']);
  assert.ok(open[0].deny.includes(PermissionFlagsBits.ViewChannel));
  const closed=privateOverwrites(guild,'requester','support','bot',true);
  assert.ok(closed[1].deny.includes(PermissionFlagsBits.SendMessages));
  assert.ok(closed[1].allow.includes(PermissionFlagsBits.ReadMessageHistory));
  const permission=(has)=>({has:()=>has});
  const channel={type:ChannelType.GuildText,permissionsFor:role=>permission(role==='support'),permissionOverwrites:{cache:new Map([['support',{id:'support',allow:permission(true)}]])}};
  assert.ok(safeLogChannel(guild,channel,'support'));
  channel.permissionOverwrites.cache.set('other',{id:'other',allow:permission(true)});
  assert.equal(safeLogChannel(guild,channel,'support'),false);
});
test('legacy ticket deletion dates are cancelled, never deleting any channels',async()=>{
  let statement; await runPendingTicketDeletions({guilds:{cache:{get(){throw new Error('must never delete')}}}},{prepare(sql){statement=sql;return{run(){}}}});
  assert.match(statement,/delete_at = NULL/);
});
test('new code and timestamp commands are local, private and do not mention users',async()=>{
  let result; const i={commandName:'code',options:{getSubcommand:()=> 'snippet',getString:()=> '@everyone\n```'},reply:async p=>{result=p}};
  assert.equal(await handleExtraCommand(i),true);
  assert.deepEqual(result.allowedMentions,{parse:[]});
  assert.match(result.content,/not executed/);
  assert.equal(await handleExtraCommand({commandName:'ping'}),false);
});
test('modcheck rejects non-moderators without fetching members',async()=>{
  let result; await handleExtraCommand({commandName:'modcheck',inGuild:()=>true,memberPermissions:{has:()=>false},reply:async p=>{result=p}});
  assert.match(result.content,/Only moderators/);
});

test('ticket form entry point defers before network operations, creates a private ticket and blocks double creation', async()=>{
  const { handleTicketButton }=await import('../src/lib/tickets.js');
  const {setSetting}=await import('../src/lib/database.js');
  const guildId='100000000000000001', requester='100000000000000002', support='100000000000000003', category='100000000000000004', bot='100000000000000005';
  setSetting(guildId,'ticket_category_id',category);setSetting(guildId,'ticket_staff_role_id',support);
  let deferred=false, createCount=0, row=null, reply='';
  const channel={id:'100000000000000006',send:async()=>{}};
  const guild={id:guildId,roles:{everyone:{id:guildId},fetch:async()=>{assert.ok(deferred);return{id:support};}},members:{me:{id:bot}},channels:{
    fetch:async id=>{assert.ok(deferred);return id===category?{id:category,type:ChannelType.GuildCategory}:id===channel.id?channel:null;},
    create:async opts=>{createCount++;assert.ok(deferred);assert.deepEqual(opts.permissionOverwrites.map(o=>o.id),[guildId,requester,support,bot]);return channel;}
  }};
  const database={prepare(sql){return{get:()=>row,run(...args){row={channel_id:args[1]};return{lastInsertRowid:1,changes:1}}}}};
  const i={customId:'ticket_form_submit_0',isButton:()=>false,guild,guildId,user:{id:requester,username:'tester',tag:'tester'},client:{user:{id:bot}},fields:{getTextInputValue:()=> 'local test'},
    deferReply:async()=>{deferred=true;i.deferred=true;}, editReply:async p=>{reply=typeof p==='string'?p:p.content;}, reply:async()=>{throw Error('unexpected late reply')}};
  assert.equal(await handleTicketButton(i,database),true);
  assert.equal(createCount,1);assert.match(reply,/private/);
  deferred=false;i.deferred=false;
  assert.equal(await handleTicketButton(i,database),true);assert.equal(createCount,1);assert.match(reply,/already have/);
});
