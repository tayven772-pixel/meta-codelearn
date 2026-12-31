// Explicitly approved guild-only registration. Ordinary imports and tests do not contact Discord.
import { pathToFileURL } from 'node:url';
import { httpCommands } from '../lib/discord-http-commands.js';
export const EXPECTED_APPLICATION='1587996832737263752';
export const EXPECTED_GUILD='1587998531606679645';
export const EXPECTED_ENDPOINT='https://discord-bot-ms-08f1.vercel.app/api/discord-interactions';
export async function registerHttp({env=process.env,fetcher=fetch}={}) {
  const app=env.DISCORD_HTTP_APPLICATION_ID,guild=env.DISCORD_HTTP_GUILD_ID,token=env.DISCORD_HTTP_BOT_TOKEN;
  if(env.DISCORD_HTTP_REGISTER_CONFIRM!=='REGISTER_META_HTTP'||app!==EXPECTED_APPLICATION||guild!==EXPECTED_GUILD||typeof token!=='string'||token.length<20||/\s/.test(token))throw Error('Registration not approved or exact server settings missing.');
  const headers={Authorization:'Bot '+token,'Content-Type':'application/json'};
  const discord=async(path,options={})=>{
    const response=await fetcher('https://discord.com/api/v10'+path,{...options,headers,redirect:'error',signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('Discord declined identity, readiness or registration request.');
    return response.json();
  };
  const bot=await discord('/users/@me');
  if(bot?.id!==app||bot.bot!==true)throw Error('Configured application does not match bot token.');
  const application=await discord('/oauth2/applications/@me');
  if(application?.id!==app||application.interactions_endpoint_url!==EXPECTED_ENDPOINT)throw Error('Discord application has not verified the expected production interaction endpoint.');
  const server=await discord('/guilds/'+guild);
  if(server?.id!==guild||server.name!=='Meta Code')throw Error('Exact Meta Code guild could not be verified.');
  // A genuine Discord-signed PING is checked by Discord when the owner saves the URL.
  // Confirm the current endpoint rejects an unsigned POST; never send Bot auth to the website.
  const probe=await fetcher(EXPECTED_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',redirect:'error',signal:AbortSignal.timeout(10000)});
  if(probe.status!==401||!/(?:^|,\s*)no-store(?:,|$)/i.test(probe.headers.get('cache-control')??'')||(await probe.text())!=='')throw Error('Production interaction endpoint did not reject an unsigned request as expected.');
  const returned=await discord('/applications/'+app+'/guilds/'+guild+'/commands',{method:'PUT',body:JSON.stringify(httpCommands)});
  const expected=httpCommands.map(c=>c.type+':'+c.name).sort();
  if(!Array.isArray(returned)||JSON.stringify(returned.map(c=>c?.type+':'+c?.name).sort())!==JSON.stringify(expected))throw Error('Registered definition names could not be verified.');
  return returned.length;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{const count=await registerHttp();console.log('Registered '+count+' on-demand command definitions in the verified Meta Code guild.');}
  catch{console.error('Registration stopped. Verify owner confirmation, exact bot/guild, production endpoint and secure configuration before retrying.');process.exitCode=1;}
}
