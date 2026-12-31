// Browser session mutations only: require an explicitly configured canonical
// origin, the browser-generated Origin header, and a non-simple request header.
// Do not enable CORS on these endpoints. SameSite cookies are defense in depth.
export function appOrigin(env = process.env) {
  try {
    const value = new URL(env.APP_ORIGIN || '');
    if (value.username || value.password || value.pathname !== '/' || value.search || value.hash) return null;
    if (value.protocol !== 'https:' &&
        !(value.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(value.hostname))) return null;
    return value.origin;
  } catch {
    return null;
  }
}

export function sameOriginMutation(req, env = process.env) {
  const origin = appOrigin(env);
  return Boolean(origin && req.headers.origin === origin &&
    req.headers['x-meta-csrf'] === '1' &&
    (!req.headers['sec-fetch-site'] || req.headers['sec-fetch-site'] === 'same-origin'));
}

export function noStore(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Vary', 'Cookie, Origin');
}

export function methodNotAllowed(res, methods) {
  res.setHeader('Allow', methods.join(', '));
  return res.status(405).json({ error: 'Method not allowed.' });
}

// Reject duplicate names instead of silently using the first or last cookie.
export function readUniqueCookie(req, name) {
  const values = String(req.headers.cookie || '').split(';').flatMap(part => {
    const index = part.indexOf('=');
    if (index < 0 || part.slice(0, index).trim() !== name) return [];
    return [part.slice(index + 1).trim()];
  });
  return values.length === 1 ? values[0] || null : null;
}

export function safeReturnPath(value, origin, fallback = '/user-portal') {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f\u007f]/.test(value)) return fallback;
  try {
    const target = new URL(value, origin);
    return target.origin === origin && !target.pathname.startsWith('//') ? target.pathname + target.search + target.hash : fallback;
  } catch {
    return fallback;
  }
}
