/**
 * طبيعي — Cloudflare Worker
 * بيخلي المفاتيح بعيد عن المتصفح. كل الأسرار بتتحط من غير ما تلمس الكود:
 *   wrangler secret put SAPLING_API_KEY
 *   wrangler secret put AIORNOT_API_KEY
 *   wrangler secret put OPENAI_API_KEY   (اختياري)
 *   wrangler secret put GROQ_API_KEY     (اختياري)
 */

const LIMIT = { detect: 200000, humanize: 12000 };
const hits = new Map();

function corsHeaders(env, req) {
  const allow = (env.ALLOWED_ORIGIN || '*').trim();
  const origin = req.headers.get('Origin') || '';
  let value = allow;
  if (allow !== '*') value = origin && origin.startsWith(allow) ? origin : allow;
  return {
    'access-control-allow-origin': value,
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '86400',
    vary: 'Origin'
  };
}
const json = (body, cors, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...cors } });

function rateLimited(ip, bucket) {
  const key = bucket + ':' + ip;
  const now = Date.now();
  const rec = hits.get(key) || { n: 0, t: now };
  if (now - rec.t > 60000) { rec.n = 0; rec.t = now; }
  rec.n++;
  hits.set(key, rec);
  return rec.n > 40;
}

async function detect(text, env) {
  if (env.SAPLING_API_KEY) {
    const r = await fetch('https://api.sapling.ai/api/v1/aidetect', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.SAPLING_API_KEY },
      body: JSON.stringify({ text, sent_scores: false })
    });
    if (r.ok) {
      const j = await r.json();
      if (typeof j.score === 'number') return { score: j.score * 100, provider: 'sapling', confidence: 0.75 };
    }
  }
  if (env.AIORNOT_API_KEY) {
    const r = await fetch('https://api.aiornot.com/v1/reports/text', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.AIORNOT_API_KEY },
      body: JSON.stringify({ text })
    });
    if (r.ok) {
      const j = await r.json();
      const v = j?.report?.ai?.generated ?? j?.ai?.generated ?? j?.score ?? j?.report?.score;
      if (typeof v === 'number') return { score: v <= 1 ? v * 100 : v, provider: 'aiornot', confidence: 0.7 };
    }
  }
  return null;
}

const TONES = {
  natural: 'natural and clear, the way a thoughtful person writes',
  academic: 'formal academic prose with precise wording',
  simple: 'plain, short and easy to read',
  friendly: 'warm, conversational and direct',
  short: 'tighter: same meaning in fewer words'
};

async function humanize(text, tone, lang, env) {
  const style = TONES[tone] || TONES.natural;
  const ar = lang === 'ar' || /[\u0600-\u06FF]/.test(text);
  const system = [
    'You rewrite text so it reads as if a person wrote it.',
    'Keep the language exactly as given (' + (ar ? 'Arabic' : 'English') + ').',
    'Style: ' + style + '.',
    'Never change names, numbers, dates, quotes, links or citations.',
    'Do not add facts, opinions or filler. Keep the meaning identical.',
    'Vary sentence length and openings. Remove stock phrases and em dashes.',
    'Return only the rewritten text, with no preface and no explanation.'
  ].join(' ');

  if (env.AI) {
    const out = await env.AI.run(env.AI_MODEL || '@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
      messages: [{ role: 'system', content: system }, { role: 'user', content: text }],
      max_tokens: 2048, temperature: 0.7
    });
    const t = out?.response || out?.result?.response;
    if (t) return { text: String(t).trim(), provider: 'workers-ai' };
  }
  const oa = env.OPENAI_API_KEY ? { url: 'https://api.openai.com/v1/chat/completions', key: env.OPENAI_API_KEY, model: 'gpt-4o-mini' } : null;
  const gq = env.GROQ_API_KEY ? { url: 'https://api.groq.com/openai/v1/chat/completions', key: env.GROQ_API_KEY, model: 'llama-3.3-70b-versatile' } : null;
  const p = oa || gq;
  if (p) {
    const r = await fetch(p.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + p.key },
      body: JSON.stringify({ model: p.model, temperature: 0.7, messages: [{ role: 'system', content: system }, { role: 'user', content: text }] })
    });
    if (r.ok) {
      const j = await r.json();
      const t = j?.choices?.[0]?.message?.content;
      if (t) return { text: String(t).trim(), provider: oa ? 'openai' : 'groq' };
    }
  }
  return null;
}

export default {
  async fetch(req, env) {
    const cors = corsHeaders(env, req);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    const url = new URL(req.url);
    const ip = req.headers.get('cf-connecting-ip') || 'unknown';
    try {
      if (url.pathname === '/health') {
        return json({ ok: true, providers: {
          detect: !!(env.SAPLING_API_KEY || env.AIORNOT_API_KEY),
          humanize: !!(env.AI || env.OPENAI_API_KEY || env.GROQ_API_KEY)
        } }, cors);
      }
      if (url.pathname === '/detect' && req.method === 'POST') {
        if (rateLimited(ip, 'd')) return json({ error: 'rate_limited' }, cors, 429);
        const body = await req.json().catch(() => ({}));
        const text = String(body.text || '');
        if (text.trim().length < 40) return json({ error: 'text_too_short' }, cors, 400);
        if (text.length > LIMIT.detect) return json({ error: 'text_too_long' }, cors, 413);
        const res = await detect(text, env);
        if (!res) return json({ error: 'not_configured' }, cors, 501);
        return json({ ...res, score: Math.max(0, Math.min(100, res.score)) }, cors);
      }
      if (url.pathname === '/humanize' && req.method === 'POST') {
        if (rateLimited(ip, 'h')) return json({ error: 'rate_limited' }, cors, 429);
        const body = await req.json().catch(() => ({}));
        const text = String(body.text || '');
        if (!text.trim()) return json({ error: 'empty' }, cors, 400);
        if (text.length > LIMIT.humanize) return json({ error: 'text_too_long' }, cors, 413);
        const res = await humanize(text, String(body.tone || 'natural'), String(body.lang || ''), env);
        if (!res) return json({ error: 'not_configured' }, cors, 501);
        return json(res, cors);
      }
      return json({ error: 'not_found' }, cors, 404);
    } catch (e) {
      return json({ error: 'server_error' }, cors, 500);
    }
  }
};
