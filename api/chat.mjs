import { getAiHealthSummary, handleChatRequest } from './_aiCore.mjs';

async function readRequestBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        return {};
      }
    }
    return req.body;
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function getClientIp(req) {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0]?.trim() || 'unknown';
  }
  if (Array.isArray(fwd) && fwd[0]) {
    return fwd[0].split(',')[0]?.trim() || 'unknown';
  }
  return req.socket?.remoteAddress || 'unknown';
}

function sendJson(res, status, payload) {
  res.setHeader('Cache-Control', 'no-store');
  if (typeof res.status === 'function') {
    const nextRes = res.status(status);
    if (typeof nextRes.json === 'function') {
      nextRes.json(payload);
      return;
    }
  }
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export default async function handler(req, res) {
  try {
    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (req.method === 'GET') {
      sendJson(res, 200, getAiHealthSummary());
      return;
    }

    if (req.method !== 'POST') {
      sendJson(res, 405, { error: 'Method not allowed' });
      return;
    }

    const body = await readRequestBody(req);
    const clientIp = getClientIp(req);
    const result = await handleChatRequest(body, clientIp);
    sendJson(res, result.status, result.body);
  } catch (err) {
    console.error('[api/chat] unhandled error:', err);
    sendJson(res, 500, {
      error: 'Máy chủ AI vừa gặp sự cố tạm thời, bạn bấm gửi lại giúp Robi nhé!',
    });
  }
}
