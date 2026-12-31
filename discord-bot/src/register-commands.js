import 'dotenv/config';
import { ticketCommand } from './lib/ticket-commands.js';
import { serverSetupCommand } from './lib/server-setup.js';
import { REST, Routes, SlashCommandBuilder } from 'discord.js';

const token = process.env.DISCORD_BOT_TOKEN;
const clientId = process.env.DISCORD_CLIENT_ID;
const legacyGuildId = process.env.DISCORD_GUILD_ID;

if (!token || !clientId) {
  console.error('Missing DISCORD_BOT_TOKEN or DISCORD_CLIENT_ID in .env');
  process.exit(1);
}

import { commands } from './lib/command-registry.js';

const rest = new REST({ version: '10' }).setToken(token);

try {
  await rest.put(
    Routes.applicationCommands(clientId),
    { body: commands }
  );
  // Clean up the old guild-only command copies left by previous versions.
  if (legacyGuildId) {
    await rest.put(
      Routes.applicationGuildCommands(clientId, legacyGuildId),
      { body: [] }
    ).catch(error => console.warn('Could not clear legacy server-only commands:', error.message));
  }
  console.log(`Registered ${commands.length} global slash commands for every server the bot joins.`);
} catch (error) {
  console.error('Command registration failed:', error.message);
  process.exitCode = 1;
}
