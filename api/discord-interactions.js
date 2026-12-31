import { waitUntil } from '@vercel/functions';
import { createDiscordInteractionHandler } from '../lib/discord-http-interactions.js';

export const maxDuration = 30;
export default { fetch: createDiscordInteractionHandler({waitUntil}) };
