import { noStore } from '../../lib/auth-http.js';
export default function handler(req, res) {
  noStore(res);
  return res.status(503).json({
    error: 'This feature still depends on the retired Meta backend and is temporarily unavailable. No data has been changed.',
  });
}
