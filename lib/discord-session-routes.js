import { clearCookie, COOKIE_NAME, readSession as readDiscordSession } from './discord-auth.js';
import { appOrigin, methodNotAllowed, noStore, sameOriginMutation } from './auth-http.js';

export function discordConfigured(env = process.env) {
  const origin = appOrigin(env);
  if (!origin || !env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET ||
      !env.DISCORD_SESSION_SECRET || env.DISCORD_SESSION_SECRET.length < 32) return false;
  try {
    const redirect = new URL(env.DISCORD_REDIRECT_URI || origin + '/api/auth/callback');
    return redirect.origin === origin && redirect.pathname === '/api/auth/callback' && !redirect.search && !redirect.hash;
  } catch { return false; }
}

export function createDiscordHandlers({ env = process.env, isConfigured = () => discordConfigured(env), readSession = readDiscordSession } = {}) {
  return {
    me(req, res) {
      noStore(res);
      if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
      const configured = isConfigured();
      if (!configured) return res.status(200).json({ authenticated: false, configured: false, provider: 'discord' });
      let user;
      try { user = readSession(req); } catch { user = null; }
      if (!user) return res.status(200).json({ authenticated: false, configured: true, provider: 'discord' });
      const avatarUrl = user.avatar && /^\d{17,20}$/.test(user.id) && /^[A-Za-z0-9_]+$/.test(user.avatar)
        ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png` : null;
      return res.status(200).json({
        authenticated: true, configured: true, provider: 'discord',
        user: { id: user.id, username: user.username, displayName: user.global_name, avatar: user.avatar, avatarUrl },
      });
    },

    logout(req, res) {
      noStore(res);
      if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
      if (!sameOriginMutation(req, env)) return res.status(403).json({ error: 'Sign-out request was rejected. Please reload and try again.' });
      clearCookie(res, COOKIE_NAME);
      clearCookie(res, 'meta_discord_session');
      return res.status(200).json({ ok: true });
    },
  };
}

export const discordHandlers = createDiscordHandlers();
