// Legacy backend forwarding is intentionally retired.
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(410).json({ ok: false, error: 'This legacy API is no longer available.' });
}
