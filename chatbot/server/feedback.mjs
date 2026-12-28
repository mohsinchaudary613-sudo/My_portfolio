// Saves a like or dislike in Netlify Blobs. To read them: Netlify, project daeictchatbot, Blobs, store 'feedback'.
import { getStore } from '@netlify/blobs';

export const config = { path: '/api/feedback', method: 'POST', rateLimit: { action: 'rate_limit', aggregateBy: ['ip', 'domain'], windowSize: 60, windowLimit: 10 } };

const text = (v, max) => String(v ?? '').slice(0, max).trim();

export default async req => {
  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) return Response.json({ ok: false }, { status: 403 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ ok: false }, { status: 400 }); }
  if (!['up', 'down'].includes(body?.vote)) return Response.json({ ok: false }, { status: 400 });
  const now = new Date().toISOString();
  const entry = { time: now, vote: body.vote };
  if (body.vote === 'down') Object.assign(entry, { reason: text(body.reason, 60), note: text(body.note, 500), question: text(body.question, 1000), answer: text(body.answer, 3000) });
  await getStore('feedback').setJSON(body.vote + '/' + now + '-' + crypto.randomUUID().slice(0, 8), entry);
  return Response.json({ ok: true });
};
