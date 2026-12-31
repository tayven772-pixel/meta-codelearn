import crypto from 'node:crypto';
import { readUniqueCookie } from './auth-http.js';

const COOKIE_NAME = '__Host-meta_discord_session';
const STATE_COOKIE = '__Host-meta_discord_oauth_state';

function secret() {
  const value = process.env.DISCORD_SESSION_SECRET;
  if (!value || value.length < 32) throw new Error('DISCORD_SESSION_SECRET must be set to a random value of at least 32 characters.');
  return value;
}

function sign(value) {
  return crypto.createHmac('sha256', secret()).update(value).digest('base64url');
}

export function setCookie(res, name, value, maxAge) {
  const cookie = `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
  const current = res.getHeader('Set-Cookie');
  res.setHeader('Set-Cookie', current ? [...(Array.isArray(current) ? current : [current]), cookie] : [cookie]);
}

export function clearCookie(res, name) {
  setCookie(res, name, '', 0);
}

export function createSession(user) {
  if (!user || user.verified !== true || !user.email || !/^\d{17,20}$/.test(user.id)) throw new Error('Verified Discord identity required.');
  const payload = Buffer.from(JSON.stringify({
    session_version: 3,
    id: user.id,
    username: user.username,
    global_name: user.global_name || user.username,
    avatar: user.avatar || null,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function readSession(req) {
  const token = readUniqueCookie(req, COOKIE_NAME);
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2 || token.length > 3800) return null;
  const [payload, signature] = parts;
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !crypto.timingSafeEqual(expected, actual)) return null;
  try {
    const user = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    // Reject legacy sessions that carried an OAuth access token.
    if (user.session_version !== 3 || !user.exp || user.exp < Date.now() || !user.id) return null;
    return user;
  } catch {
    return null;
  }
}

export { COOKIE_NAME, STATE_COOKIE };
