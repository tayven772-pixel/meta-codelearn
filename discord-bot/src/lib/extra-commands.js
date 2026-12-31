import { SlashCommandBuilder, PermissionFlagsBits, MessageFlags, ChannelType } from 'discord.js';

const docs = Object.freeze({
  javascript: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
  typescript: 'https://www.typescriptlang.org/docs/',
  python: 'https://docs.python.org/3/',
  java: 'https://dev.java/learn/',
  csharp: 'https://learn.microsoft.com/en-us/dotnet/csharp/',
  html: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
  css: 'https://developer.mozilla.org/en-US/docs/Web/CSS',
  sql: 'https://www.postgresql.org/docs/current/tutorial.html',
  go: 'https://go.dev/doc/',
  rust: 'https://doc.rust-lang.org/book/',
  ruby: 'https://www.ruby-lang.org/en/documentation/'
});
const languages = Object.keys(docs).map(name => ({name,value:name}));
const guides = {
  debug: 'Reproduce the smallest failing case. Read the exact error and the first relevant stack frame. Check the input and expected output, then change one thing at a time.',
  git: 'Use git status before editing, git diff to review changes, git add to stage files and git commit to save a checkpoint. Never commit secrets.',
  review: 'Check correctness, edge cases, input validation, error handling, and test coverage before making a pull request.'
};
export const extraCommands = [
  new SlashCommandBuilder().setName('code').setDescription('Coding learning and troubleshooting tools')
    .addSubcommand(s=>s.setName('docs').setDescription('Find official language documentation').addStringOption(o=>o.setName('language').setDescription('Language').setRequired(true).addChoices(...languages)))
    .addSubcommand(s=>s.setName('guide').setDescription('Get a practical coding checklist').addStringOption(o=>o.setName('topic').setDescription('Topic').setRequired(true).addChoices(...Object.keys(guides).map(x=>({name:x,value:x})))))
    .addSubcommand(s=>s.setName('snippet').setDescription('Format code for sharing without executing it').addStringOption(o=>o.setName('source').setDescription('Code (never include secrets)').setRequired(true).setMaxLength(1200))),
  new SlashCommandBuilder().setName('support').setDescription('Find the private ticket and learning help tools'),
  new SlashCommandBuilder().setName('permissions').setDescription('Check your effective channel permissions'),
  new SlashCommandBuilder().setName('channelinfo').setDescription('Show information about a channel you can view').addChannelOption(o=>o.setName('channel').setDescription('Channel (defaults to current)').setRequired(false)),
  new SlashCommandBuilder().setName('timestamp').setDescription('Format a UTC date and time for everyone’s local timezone').addStringOption(o=>o.setName('utc').setDescription('ISO UTC date e.g. 2027-01-01T12:30:00Z').setRequired(true).setMaxLength(24)),
  new SlashCommandBuilder().setName('modcheck').setDescription('Audit a member’s visible moderation status').setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers).addUserOption(o=>o.setName('member').setDescription('Member to inspect').setRequired(true)),
].map(c=>c.toJSON());

const names = new Set(extraCommands.map(c=>c.name));
export async function handleExtraCommand(i) {
  if (!names.has(i.commandName)) return false;
  const reply = content => i.reply({content,flags:MessageFlags.Ephemeral,allowedMentions:{parse:[]}});
  if (i.commandName === 'code') {
    const sub=i.options.getSubcommand();
    if(sub==='docs') await reply(docs[i.options.getString('language')] || 'No documentation option found.');
    else if(sub==='guide') await reply(guides[i.options.getString('topic')] || 'Unknown guide.');
    else await reply('Formatted snippet (not executed):\n```\n'+i.options.getString('source',true).replaceAll('```','`\u200b``')+'\n```');
  } else if(i.commandName==='support') {
    await reply('Use **/ticket open** for private support, **/ticket status** inside a ticket, or **/code docs** for learning resources. Never share passwords, API tokens or verification codes.');
  } else if(i.commandName==='timestamp') {
    const value=i.options.getString('utc',true);
    const date=new Date(value);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value) || !Number.isFinite(+date) || date.toISOString().replace('.000Z','Z')!==value) await reply('Enter a valid UTC date, for example 2027-01-01T12:30:00Z.');
    else { const unix=Math.floor(+date/1000); await reply(`<t:${unix}:F> · <t:${unix}:R>\nCopy: \x60<t:${unix}:F>\x60`); }
  } else if (!i.inGuild()) await reply('Use this command inside a server.');
  else if(i.commandName==='permissions') {
    const names=['ViewChannel','SendMessages','ReadMessageHistory','AttachFiles','ManageMessages','ManageChannels','ModerateMembers'];
    await reply(names.map(name=>`${i.memberPermissions?.has(PermissionFlagsBits[name])?'✓':'✗'} ${name}`).join('\n'));
  } else if(i.commandName==='channelinfo') {
    const channel=i.options.getChannel('channel') || i.channel;
    if(!channel?.permissionsFor(i.member)?.has(PermissionFlagsBits.ViewChannel)) await reply('That channel is not available to you.');
    else await reply(`Channel: ${channel.name || 'Current channel'}\nID: ${channel.id}\nType: ${ChannelType[channel.type] || 'Unknown'}`);
  } else if(i.commandName==='modcheck') {
    if(!i.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) {await reply('Only moderators can inspect moderation status.');return true;}
    await i.deferReply({flags:MessageFlags.Ephemeral});
    const member=await i.guild.members.fetch(i.options.getUser('member',true).id).catch(()=>null);
    await i.editReply({content:member?`Member: ${member.user.tag}\nTimeout: ${member.isCommunicationDisabled()?'Active':'None'}\nBot: ${member.user.bot?'Yes':'No'}`:'Member not found in this server.',allowedMentions:{parse:[]}});
  }
  return true;
}
