import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { ticketCommand, ticketPanelCommand } from './ticket-commands.js';
import { serverSetupCommand } from './server-setup.js';
import { moderationCommands } from './moderation.js';
import { autoPartnerCommands } from './autopartner.js';
import { communityCommands } from './community-features.js';
import { staffApplicationCommands } from './applications.js';
import { rulesCommands } from './rules.js';
import { extraCommands } from './extra-commands.js';
export const commands = [
 new SlashCommandBuilder().setName('meta').setDescription('Open Meta CodeLearn and explore coding lessons'),
 new SlashCommandBuilder().setName('lessons').setDescription('Get Meta CodeLearn learning links'),
 new SlashCommandBuilder().setName('ping').setDescription('Check whether the Meta bot is online'),
 new SlashCommandBuilder().setName('security-test').setDescription('Send a security alert test DM to the bot owner'),
 new SlashCommandBuilder().setName('membercount').setDescription('Show this server’s member count'),
 new SlashCommandBuilder().setName('avatar').setDescription('Show a member’s avatar')
  .addUserOption(option => option.setName('user').setDescription('Member (defaults to you)').setRequired(false)),
 new SlashCommandBuilder().setName('roleinfo').setDescription('Show details about a server role')
  .addRoleOption(option => option.setName('role').setDescription('Role to inspect').setRequired(true)),
 new SlashCommandBuilder().setName('slowmode').setDescription('Set this channel’s slowmode (staff only)')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
  .addIntegerOption(option => option.setName('seconds').setDescription('Seconds between messages (0–21600)').setMinValue(0).setMaxValue(21600).setRequired(true)),
 new SlashCommandBuilder().setName('lock').setDescription('Lock this text channel for @everyone (staff only)')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
 new SlashCommandBuilder().setName('unlock').setDescription('Unlock this text channel for @everyone (staff only)')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
 new SlashCommandBuilder().setName('embed').setDescription('Post a formatted announcement embed (admin only)')
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addStringOption(option => option.setName('title').setDescription('Announcement title').setMaxLength(200).setRequired(true))
  .addStringOption(option => option.setName('message').setDescription('Announcement text').setMaxLength(3500).setRequired(true))
  .addStringOption(option => option.setName('color').setDescription('Hex color such as #42B883').setRequired(false)),
 new SlashCommandBuilder().setName('thread').setDescription('Start a focused public discussion thread')
  .addStringOption(option => option.setName('name').setDescription('Thread title').setMaxLength(100).setRequired(true))
  .addStringOption(option => option.setName('message').setDescription('Opening message').setMaxLength(1500).setRequired(false)),
 new SlashCommandBuilder().setName('topic').setDescription('Update this channel topic (staff only)')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
  .addStringOption(option => option.setName('text').setDescription('New channel topic (leave empty to clear)').setMaxLength(1024).setRequired(false)),
 new SlashCommandBuilder().setName('randomcolor').setDescription('Generate a random color and hex code'),
 new SlashCommandBuilder().setName('remindme').setDescription('Send yourself a reminder by DM')
  .addIntegerOption(option => option.setName('minutes').setDescription('When to remind you (1–1440 minutes)').setMinValue(1).setMaxValue(1440).setRequired(true))
  .addStringOption(option => option.setName('reminder').setDescription('What should I remind you about?').setMaxLength(180).setRequired(true)),
 new SlashCommandBuilder().setName('help').setDescription('Show Meta bot commands and community tools'),
 new SlashCommandBuilder().setName('rules').setDescription('Post the current Meta Code community rules in this channel'),
 ...rulesCommands,
 new SlashCommandBuilder().setName('serverinfo').setDescription('Show useful information about this server'),
 new SlashCommandBuilder().setName('userinfo').setDescription('Show information about a server member')
  .addUserOption(option => option.setName('user').setDescription('Member to look up (defaults to you)').setRequired(false)),
 new SlashCommandBuilder().setName('poll').setDescription('Create a quick reaction poll')
  .addStringOption(option => option.setName('question').setDescription('What are you asking?').setMaxLength(250).setRequired(true))
  .addStringOption(option => option.setName('option1').setDescription('First option').setMaxLength(80).setRequired(true))
  .addStringOption(option => option.setName('option2').setDescription('Second option').setMaxLength(80).setRequired(true))
  .addStringOption(option => option.setName('option3').setDescription('Third option (optional)').setMaxLength(80).setRequired(false))
  .addStringOption(option => option.setName('option4').setDescription('Fourth option (optional)').setMaxLength(80).setRequired(false))
  .addStringOption(option => option.setName('option5').setDescription('Fifth option (optional)').setMaxLength(80).setRequired(false)),
 new SlashCommandBuilder().setName('suggest').setDescription('Post a suggestion for the community')
  .addStringOption(option => option.setName('idea').setDescription('Your suggestion for the server or Meta').setMaxLength(1000).setRequired(true)),
 new SlashCommandBuilder().setName('coinflip').setDescription('Flip a coin'),
 new SlashCommandBuilder().setName('roll').setDescription('Roll a number between two limits')
  .addIntegerOption(option => option.setName('min').setDescription('Lowest possible number').setMinValue(-1000000).setMaxValue(1000000).setRequired(false))
  .addIntegerOption(option => option.setName('max').setDescription('Highest possible number').setMinValue(-1000000).setMaxValue(1000000).setRequired(false)),
 new SlashCommandBuilder().setName('choose').setDescription('Choose one item from a comma-separated list')
  .addStringOption(option => option.setName('options').setDescription('Items separated by commas').setMaxLength(1000).setRequired(true)),
 new SlashCommandBuilder().setName('8ball').setDescription('Ask the magic 8-ball a question')
  .addStringOption(option => option.setName('question').setDescription('Your question').setMaxLength(250).setRequired(true)),
 new SlashCommandBuilder().setName('announce').setDescription('Post an official server announcement').setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addStringOption(option => option.setName('message').setDescription('Announcement text').setMaxLength(1800).setRequired(true)),
 ticketCommand,
 ticketPanelCommand,
 ...extraCommands.map(command => ({ toJSON: () => command })),
 serverSetupCommand,
 ...moderationCommands.map(command => ({ toJSON: () => command })),
 ...autoPartnerCommands.map(command => ({ toJSON: () => command })),
 ...communityCommands.map(command => ({ toJSON: () => command })),
 ...staffApplicationCommands.map(command => ({ toJSON: () => command })),
].map(command => command.toJSON());
