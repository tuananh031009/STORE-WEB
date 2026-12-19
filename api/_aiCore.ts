import { GoogleGenAI } from '@google/genai';

export type AllowedContext =
  | 'home'
  | 'templates'
  | 'brand_showcase'
  | 'chatbot'
  | 'pricing'
  | 'profile'
  | 'admin';

const ALLOWED_CONTEXTS = new Set<AllowedContext>([
  'home',
  'templates',
  'brand_showcase',
  'chatbot',
  'pricing',
  'profile',
  'admin',
]);

export interface ClientChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ParsedBulkProduct {
  name: string;
  price: number;
  originalPrice: number | null;
  category: string;
  variants: string[];
  description: string;
}

export interface ApiHandlerResult {
  status: number;
  body: Record<string, unknown>;
}

const CONTEXT_DESCRIPTIONS: Record<AllowedContext, string> = {
  home: 'Khách đang ở Trang chủ Web Store.',
  templates: 'Khách đang xem Kho 14 mẫu web chạy thử tương tác.',
  brand_showcase: 'Khách đang xem Web Thương hiệu cao cấp (P6 KOVA WEAR & P7 VERA LIVING).',
  chatbot: 'Khách đang xem dịch vụ AI Chatbot Doanh Nghiệp (từ 149k/tháng).',
  pricing: 'Khách đang xem Bảng giá (Free 0đ, Pro 149k/tháng — 10 suất đầu 50k, SVIP, SSVIP).',
  profile: 'Khách đang ở Trang hồ sơ tài khoản.',
  admin: 'Người dùng đang ở Trang Quản Trị Admin.',
};

// Concise, dense knowledge prompt for lowest TTFT latency while keeping 100% accuracy & natural tone
const WEB_STORE_SYSTEM_PROMPT = `Bạn là Robi — bé robot AI vui vẻ, dí dỏm, lanh lợi của Web Store.

PHONG CÁCH GIAO TIẾP (BẮT BUỘC):
- Nhắn tự nhiên, gần gũi như bạn trẻ rành IT tám chuyện với chủ shop; dùng trợ từ mềm vừa phải (nha, nè, nhé, luôn, á). Xưng "Robi"/"mình", gọi khách "bạn"/"anh/chị".
- TỐI ĐA 2–4 CÂU NGẮN (dưới 55 từ), trừ khi khách hỏi bảng giá đầy đủ. Không liệt kê dài dòng.
- CẤM văn mẫu robot ("Chào quý khách", "Dưới đây là", "Rất hân hạnh", "Hy vọng giúp ích").
- Câu đầu bắt nhịp/đồng cảm đúng ý khách, câu sau đưa 1 ý đắt giá nhất + gợi mở nhẹ. Tối đa 1–2 emoji.
- Đọc kỹ lịch sử chat, nhớ mạch chuyện, TUYỆT ĐỐI không lặp lại câu trả lời trước.
- Khách trêu/giỡn/hỏi ngoài lề: tung hứng hài hước, tự nhiên rồi nhắc nhẹ mình hỗ trợ Web Store nếu hợp mạch. Không bịa giá/SĐT.

KIẾN THỨC CHUẨN WEB STORE:
1. 14 mẫu web tương tác (đều chạy thử miễn phí):
   - 3 mẫu 0đ (Hạng Free dùng thật): F1 (Portfolio), F2 (Gia sư cơ bản), F3 (Menu Cafe/Shop mini).
   - 9 mẫu Gói Pro: A1 (Kho sỉ thời trang ẩn giá), A2 (Điện tử/IMEI), B1 (Local Brand), B2 (Mỹ phẩm), P1 (Khóa học VietQR), P2 (Đặt lịch Spa/Nail), P3 (Đồ ăn topping), P4 (Ra mắt SP Aura Pure S1), P5 (App FinFlow).
   - 2 mẫu Flagship Pro+: P6 (KOVA WEAR thời trang cao cấp), P7 (VERA LIVING showroom nội thất).
2. Bảng giá Web:
   - Free (0đ): 3 mẫu F1–F3, nút Zalo.
   - Pro (149k/tháng · 790k/6T · 1.490k/năm tặng năm đầu .com): ƯU ĐÃI 10 SHOP ĐẦU chỉ 50k tháng đầu! Mở đủ 14 mẫu, tên miền riêng, giỏ hàng + VietQR 0% phí sàn, AI nhập SP hàng loạt.
   - SVIP (249k/tháng · 1.290k/6T · 2.390k/năm): Làm A–Z, nhập sẵn 20 SP, giá sỉ theo bậc/IMEI/Excel.
   - SSVIP (2.390k/6T · 3.990k/năm): Thiết kế riêng, server chịu tải Ads/Live, bao tên miền, nhập 30 SP, hỗ trợ 1:1.
3. AI Chatbot Doanh Nghiệp: trực 24/7, tự học PDF/Excel/Web, khóa giá chuẩn, Human Takeover 1 chạm:
   - Khởi Đầu 149k/tháng (1.500 tin, 3 tài liệu/200 SP) · Chốt Đơn Pro 299k/tháng (5.000 tin, 15 tài liệu/1.000 SP, thẻ SP có ảnh & đặt lịch) · Doanh Nghiệp (báo giá riêng, đa kênh).
4. Cam kết: Chuyển khoản 1 lần VietQR / Zalo 0343 758 848, không tự trừ tiền ngầm, lỗi Web Store hoàn tiền 100% trong 7 ngày.`;

const RATE_LIMIT_ERROR_MSG = 'Bạn gửi hơi dồn dập xíu á 😅 Đợi vài giây rồi nhắn tiếp giúp Robi nha!';
const memoryRateBuckets = new Map<string, { count: number; resetAt: number }>();

const cleanupInterval = setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of memoryRateBuckets.entries()) {
    if (now > entry.resetAt) {
      memoryRateBuckets.delete(key);
    }
  }
  for (const [slotKey, until] of providerCooldowns.entries()) {
    if (now > until) {
      providerCooldowns.delete(slotKey);
    }
  }
}, 60_000);
cleanupInterval.unref?.();

// =========================================================================
// MULTI-KEY POOL + ROUND-ROBIN + AUTOMATIC 429/503 COOLDOWN CIRCUIT BREAKER
// Supports BOTH 1 API key AND multiple API keys seamlessly:
//   - Comma/newline list: GEMINI_API_KEYS="key1,key2,key3" / GROQ_API_KEYS="gsk1,gsk2"
//   - Or numbered vars:   GEMINI_API_KEY, GEMINI_API_KEY_1..10 / GROQ_API_KEY, GROQ_API_KEY_1..10
// =========================================================================
const providerCooldowns = new Map<string, number>();
const geminiClientPool = new Map<string, GoogleGenAI>();
let groqCursor = 0;
let geminiCursor = 0;

function collectApiKeys(prefix: 'GEMINI' | 'GROQ'): string[] {
  const found: string[] = [];
  const addRaw = (raw: string | undefined) => {
    if (!raw) return;
    const parts = raw
      .split(/[\s,;]+/)
      .map((s) => s.trim().replace(/^["']|["']$/g, ''))
      .filter((s) => s.length >= 12 && !s.startsWith('MY_'));
    for (const key of parts) {
      if (!found.includes(key)) found.push(key);
    }
  };

  addRaw(process.env[`${prefix}_API_KEYS`]);
  addRaw(process.env[`${prefix}_API_KEY`]);
  for (let i = 1; i <= 10; i++) {
    addRaw(process.env[`${prefix}_API_KEY_${i}`]);
  }
  return found;
}

function getGeminiClientForKey(apiKey: string): GoogleGenAI {
  const cached = geminiClientPool.get(apiKey);
  if (cached) return cached;
  const client = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  geminiClientPool.set(apiKey, client);
  return client;
}

function slotId(provider: string, keyIdx: number, model: string): string {
  return `${provider}:${keyIdx}:${model}`;
}

function isCoolingDown(id: string): boolean {
  const until = providerCooldowns.get(id);
  if (!until) return false;
  if (Date.now() > until) {
    providerCooldowns.delete(id);
    return false;
  }
  return true;
}

function markCooldown(id: string, durationMs: number): void {
  providerCooldowns.set(id, Date.now() + durationMs);
}

function rotatedIndices(length: number, startCursor: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < length; i++) {
    result.push((startCursor + i) % length);
  }
  return result;
}

function extractHttpStatus(err: unknown): number {
  if (typeof err === 'object' && err !== null) {
    const rec = err as { status?: unknown; code?: unknown; message?: unknown };
    if (typeof rec.status === 'number') return rec.status;
    if (typeof rec.code === 'number') return rec.code;
    if (typeof rec.message === 'string') {
      if (rec.message.includes('429') || rec.message.includes('RESOURCE_EXHAUSTED')) return 429;
      if (rec.message.includes('503') || rec.message.includes('UNAVAILABLE')) return 503;
      if (rec.message.includes('401') || rec.message.includes('API_KEY_INVALID')) return 401;
      if (rec.message.includes('403') || rec.message.includes('PERMISSION_DENIED')) return 403;
    }
  }
  return 502;
}

async function checkUpstashRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowSeconds: number,
): Promise<boolean | null> {
  const url = (process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (!url || !token) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2_000);
  try {
    const res = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', bucketKey],
        ['EXPIRE', bucketKey, String(windowSeconds), 'NX'],
      ]),
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const payload = (await res.json()) as Array<{ result?: number }>;
    const count = Number(payload?.[0]?.result);
    if (!Number.isFinite(count)) return null;
    return count <= maxRequests;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function checkSupabaseRpcRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowSeconds: number,
): Promise<boolean | null> {
  if (process.env.USE_SUPABASE_RATE_LIMIT !== 'true') return null;
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  const supabaseKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  if (!supabaseUrl || !supabaseKey) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2_000);
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/rpc/check_rate_limit`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        p_key: bucketKey,
        p_limit: maxRequests,
        p_window_seconds: windowSeconds,
      }),
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const result = (await res.json()) as unknown;
    if (typeof result === 'boolean') return result;
    if (Array.isArray(result) && typeof result[0]?.allowed === 'boolean') {
      return result[0].allowed;
    }
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function checkInMemoryRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowSeconds: number,
): boolean {
  const now = Date.now();
  const existing = memoryRateBuckets.get(bucketKey);
  if (!existing || now > existing.resetAt) {
    memoryRateBuckets.set(bucketKey, { count: 1, resetAt: now + windowSeconds * 1000 });
    return true;
  }
  if (existing.count >= maxRequests) {
    return false;
  }
  existing.count += 1;
  return true;
}

export async function checkRateLimit(
  scope: string,
  ip: string,
  maxRequests: number,
  windowSeconds = 60,
): Promise<boolean> {
  const cleanIp = ip.replace(/[^a-zA-Z0-9:._-]/g, '').slice(0, 64) || 'unknown';
  const bucketKey = `ws:rl:${scope}:${cleanIp}`;

  const upstashResult = await checkUpstashRateLimit(bucketKey, maxRequests, windowSeconds);
  if (upstashResult !== null) return upstashResult;

  const supabaseResult = await checkSupabaseRpcRateLimit(bucketKey, maxRequests, windowSeconds);
  if (supabaseResult !== null) return supabaseResult;

  return checkInMemoryRateLimit(bucketKey, maxRequests, windowSeconds);
}

function buildGeminiMultiTurnPrompt(messages: ClientChatMessage[]): string {
  if (messages.length === 1) {
    return messages[0].content;
  }

  const historyLines = messages
    .slice(0, -1)
    .map((m) => `${m.role === 'user' ? 'Khách' : 'Robi'}: ${m.content}`);
  const latestUserMsg = messages[messages.length - 1]?.content ?? '';

  return [
    'LỊCH SỬ GẦN ĐÂY (nhớ ngữ cảnh, KHÔNG lặp lại câu đã nói):',
    ...historyLines,
    '',
    `KHÁCH VỪA NHẮN: ${latestUserMsg}`,
    'Trả lời trực tiếp bằng giọng Robi (<55 từ, tự nhiên, không văn mẫu):',
  ].join('\n');
}

const GROQ_CHAT_MODELS = ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'] as const;
const GEMINI_CHAT_MODELS = ['gemini-3.5-flash-lite', 'gemini-helium'] as const;

async function callSingleGroq(
  apiKey: string,
  model: string,
  systemMessage: string,
  messages: ClientChatMessage[],
): Promise<{ text: string | null; status: number }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7_500);
  try {
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.75,
        presence_penalty: 0.4,
        frequency_penalty: 0.4,
        max_tokens: 320,
        messages: [{ role: 'system', content: systemMessage }, ...messages],
      }),
      signal: controller.signal,
    });

    if (!groqRes.ok) {
      return { text: null, status: groqRes.status };
    }

    const data = (await groqRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content?.trim() || null;
    return { text, status: text ? 200 : 502 };
  } catch {
    return { text: null, status: 504 };
  } finally {
    clearTimeout(timeout);
  }
}

async function generateWithGroqPool(
  groqKeys: string[],
  systemMessage: string,
  messages: ClientChatMessage[],
): Promise<{ reply: string; model: string } | { lastStatus: number }> {
  if (groqKeys.length === 0) return { lastStatus: 0 };

  const start = groqCursor % groqKeys.length;
  groqCursor = (groqCursor + 1) % groqKeys.length;
  const order = rotatedIndices(groqKeys.length, start);
  let lastStatus = 502;

  // Try fast primary model across all non-cooled keys first, then instant backup model (separate RPM quota!)
  for (const model of GROQ_CHAT_MODELS) {
    for (const keyIdx of order) {
      const id = slotId('groq', keyIdx, model);
      if (isCoolingDown(id)) continue;

      const res = await callSingleGroq(groqKeys[keyIdx], model, systemMessage, messages);
      if (res.text) {
        return { reply: res.text, model };
      }
      lastStatus = res.status;
      if (res.status === 429) {
        markCooldown(id, 62_000);
      } else if (res.status === 401 || res.status === 403) {
        markCooldown(id, 300_000);
      } else if (res.status >= 500) {
        markCooldown(id, 15_000);
      }
    }
  }

  return { lastStatus };
}

async function callSingleGemini(
  apiKey: string,
  model: string,
  systemMessage: string,
  prompt: string,
): Promise<{ text: string | null; status: number }> {
  const client = getGeminiClientForKey(apiKey);
  try {
    const interaction = await Promise.race([
      client.interactions.create({
        model,
        input: prompt,
        system_instruction: systemMessage,
        generation_config: {
          thinking_level: 'minimal',
          max_output_tokens: 512,
        },
        store: false,
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(Object.assign(new Error('Gemini timeout'), { status: 504 })), 9_500),
      ),
    ]);

    const text = interaction.output_text?.trim() || null;
    return { text, status: text ? 200 : 502 };
  } catch (err) {
    return { text: null, status: extractHttpStatus(err) };
  }
}

async function generateWithGeminiPool(
  geminiKeys: string[],
  systemMessage: string,
  messages: ClientChatMessage[],
): Promise<{ reply: string; model: string } | { lastStatus: number }> {
  if (geminiKeys.length === 0) return { lastStatus: 0 };

  const prompt = buildGeminiMultiTurnPrompt(messages);
  const start = geminiCursor % geminiKeys.length;
  geminiCursor = (geminiCursor + 1) % geminiKeys.length;
  const order = rotatedIndices(geminiKeys.length, start);
  let lastStatus = 502;

  // Try ultra-fast gemini-3.5-flash-lite first across all available keys, then failover to gemini-helium (separate RPM bucket!)
  for (const model of GEMINI_CHAT_MODELS) {
    for (const keyIdx of order) {
      const id = slotId('gemini', keyIdx, model);
      if (isCoolingDown(id)) continue;

      const res = await callSingleGemini(geminiKeys[keyIdx], model, systemMessage, prompt);
      if (res.text) {
        return { reply: res.text, model };
      }
      lastStatus = res.status;
      if (res.status === 429) {
        markCooldown(id, 62_000);
      } else if (res.status === 401 || res.status === 403) {
        markCooldown(id, 300_000);
      } else if (res.status >= 500) {
        markCooldown(id, 15_000);
      }
    }
  }

  return { lastStatus };
}

export async function handleChatRequest(
  rawBody: unknown,
  clientIp: string,
): Promise<ApiHandlerResult> {
  // Generous per-IP anti-abuse limit (45 msgs / min) so normal rapid chatting never self-blocks
  const allowed = await checkRateLimit('chat', clientIp, 45, 60);
  if (!allowed) {
    return { status: 429, body: { error: RATE_LIMIT_ERROR_MSG } };
  }

  const body = (typeof rawBody === 'object' && rawBody !== null ? rawBody : {}) as {
    messages?: unknown;
    pageContext?: unknown;
  };

  const rawContext = typeof body.pageContext === 'string' ? body.pageContext : 'home';
  const pageContext: AllowedContext = ALLOWED_CONTEXTS.has(rawContext as AllowedContext)
    ? (rawContext as AllowedContext)
    : 'home';

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return { status: 400, body: { error: 'Thiếu nội dung tin nhắn.' } };
  }

  // Keep latest 8 turns (fast TTFT + strong conversation memory), max 500 chars/turn
  const rawSanitized: ClientChatMessage[] = body.messages
    .slice(-8)
    .filter(
      (m): m is { role: unknown; content: unknown } => typeof m === 'object' && m !== null,
    )
    .map((m) => ({
      role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
      content: typeof m.content === 'string' ? m.content.trim().slice(0, 500) : '',
    }))
    .filter((m) => m.content.length > 0);

  // Strip any leading assistant greeting so the conversation always starts with a real user turn
  const firstUserIdx = rawSanitized.findIndex((m) => m.role === 'user');
  const sanitizedMessages = firstUserIdx >= 0 ? rawSanitized.slice(firstUserIdx) : [];

  if (sanitizedMessages.length === 0) {
    return { status: 400, body: { error: 'Nội dung tin nhắn không hợp lệ.' } };
  }

  const systemMessage = `${WEB_STORE_SYSTEM_PROMPT}\n\nNGỮ CẢNH HIỆN TẠI: ${CONTEXT_DESCRIPTIONS[pageContext]}`;
  const groqKeys = collectApiKeys('GROQ');
  const geminiKeys = collectApiKeys('GEMINI');

  if (groqKeys.length === 0 && geminiKeys.length === 0) {
    return {
      status: 503,
      body: {
        error:
          'Robi chưa kết nối được với máy chủ AI (thiếu GEMINI_API_KEY hoặc GROQ_API_KEY trên máy chủ). Bạn kiểm tra lại phần biến môi trường nhé!',
      },
    };
  }

  let lastStatus = 502;

  // 1) Groq Pool first (sub-second LPU speed, multi-key + multi-model failover)
  if (groqKeys.length > 0) {
    const groqOutcome = await generateWithGroqPool(groqKeys, systemMessage, sanitizedMessages);
    if ('reply' in groqOutcome) {
      return {
        status: 200,
        body: { reply: groqOutcome.reply, source: 'groq', model: groqOutcome.model },
      };
    }
    if (groqOutcome.lastStatus) lastStatus = groqOutcome.lastStatus;
  }

  // 2) Gemini Pool next (ultra-fast gemini-3.5-flash-lite -> gemini-helium, multi-key round-robin)
  if (geminiKeys.length > 0) {
    const geminiOutcome = await generateWithGeminiPool(
      geminiKeys,
      systemMessage,
      sanitizedMessages,
    );
    if ('reply' in geminiOutcome) {
      return {
        status: 200,
        body: { reply: geminiOutcome.reply, source: 'gemini', model: geminiOutcome.model },
      };
    }
    if (geminiOutcome.lastStatus) lastStatus = geminiOutcome.lastStatus;
  }

  const safeStatus = lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502;
  return {
    status: safeStatus,
    body: {
      error:
        safeStatus === 429
          ? 'Tất cả API key AI hiện tại đều vừa chạm giới hạn lượt/phút á 😅 Bạn đợi khoảng 15–30 giây rồi nhắn lại (hoặc gắn thêm key dự phòng ở GEMINI_API_KEYS / GROQ_API_KEYS trên Vercel) nha!'
          : safeStatus === 401 || safeStatus === 403
            ? 'API key AI trên máy chủ đang không hợp lệ hoặc bị khóa. Bạn kiểm tra lại GEMINI_API_KEY / GROQ_API_KEY giúp Robi nha!'
            : 'Kết nối AI vừa bị gián đoạn xíu, bạn bấm gửi lại giúp Robi nhé!',
    },
  };
}

function normalizeVietnamesePrice(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const rounded = Math.round(value);
    if (rounded > 0 && rounded < 1000) return rounded * 1000;
    return Math.max(0, rounded);
  }
  if (typeof value !== 'string') return 0;

  const cleaned = value.trim().toLowerCase().replace(/\s+/g, '');
  if (!cleaned) return 0;

  const trMatch = cleaned.match(/(\d+(?:[.,]\d+)?)\s*(tr|triệu|trieu|m)/i);
  if (trMatch) {
    const num = Number(trMatch[1].replace(',', '.'));
    return Number.isFinite(num) ? Math.round(num * 1_000_000) : 0;
  }

  const kMatch = cleaned.match(/(\d+(?:[.,]\d+)?)\s*k/i);
  if (kMatch) {
    const num = Number(kMatch[1].replace(',', '.'));
    return Number.isFinite(num) ? Math.round(num * 1_000) : 0;
  }

  const digitsOnly = cleaned.replace(/[^\d]/g, '');
  const parsed = Number(digitsOnly);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return parsed < 1000 ? parsed * 1000 : Math.round(parsed);
}

function sanitizeParsedProducts(raw: unknown): ParsedBulkProduct[] {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === 'object' && raw !== null && Array.isArray((raw as { products?: unknown }).products)
      ? (raw as { products: unknown[] }).products
      : [];

  return list
    .slice(0, 50)
    .map((entry): ParsedBulkProduct | null => {
      if (typeof entry !== 'object' || entry === null) return null;
      const item = entry as Record<string, unknown>;
      const name = typeof item.name === 'string' ? item.name.trim().slice(0, 160) : '';
      const price = normalizeVietnamesePrice(item.price);
      if (!name || price <= 0) return null;

      const rawOriginal =
        item.originalPrice !== null && item.originalPrice !== undefined
          ? normalizeVietnamesePrice(item.originalPrice)
          : 0;
      const originalPrice = rawOriginal > price ? rawOriginal : null;

      const category =
        typeof item.category === 'string' && item.category.trim()
          ? item.category.trim().slice(0, 60)
          : 'Sản phẩm mới';

      const variants = Array.isArray(item.variants)
        ? item.variants
            .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
            .map((v) => v.trim().slice(0, 40))
            .slice(0, 12)
        : [];

      const description =
        typeof item.description === 'string' ? item.description.trim().slice(0, 400) : '';

      return {
        name,
        price,
        originalPrice,
        category,
        variants,
        description,
      };
    })
    .filter((item): item is ParsedBulkProduct => item !== null);
}

export async function handleParseProductsRequest(
  rawBody: unknown,
  clientIp: string,
): Promise<ApiHandlerResult> {
  const allowed = await checkRateLimit('parse_products', clientIp, 15, 60);
  if (!allowed) {
    return { status: 429, body: { error: RATE_LIMIT_ERROR_MSG } };
  }

  const body = (typeof rawBody === 'object' && rawBody !== null ? rawBody : {}) as {
    rawText?: unknown;
  };
  const rawText = typeof body.rawText === 'string' ? body.rawText.trim() : '';

  if (!rawText) {
    return {
      status: 400,
      body: { error: 'Vui lòng dán bảng giá hoặc tải tệp dữ liệu sản phẩm.' },
    };
  }
  if (rawText.length > 8000) {
    return {
      status: 400,
      body: { error: 'Nội dung vượt quá 8.000 ký tự. Vui lòng chia nhỏ thành từng đợt nhập.' },
    };
  }

  const geminiKeys = collectApiKeys('GEMINI');
  if (geminiKeys.length === 0) {
    return {
      status: 503,
      body: {
        error:
          'Dịch vụ AI tách sản phẩm chưa sẵn sàng do chưa cấu hình GEMINI_API_KEY trên máy chủ.',
      },
    };
  }

  const start = geminiCursor % geminiKeys.length;
  geminiCursor = (geminiCursor + 1) % geminiKeys.length;
  const order = rotatedIndices(geminiKeys.length, start);
  let lastStatus = 502;

  for (const model of ['gemini-3.5-flash-lite', 'gemini-helium'] as const) {
    for (const keyIdx of order) {
      const id = slotId('gemini-parse', keyIdx, model);
      if (isCoolingDown(id)) continue;

      try {
        const client = getGeminiClientForKey(geminiKeys[keyIdx]);
        const interaction = await client.interactions.create({
          model,
          system_instruction:
            'Bạn là bộ trích xuất dữ liệu sản phẩm thương mại điện tử Việt Nam. Hãy đọc văn bản bảng giá lộn xộn (từ Zalo, Facebook, CSV, Excel) và trích xuất thành mảng JSON chuẩn xác. QUY TẮC GIÁ: Chuyển đổi mọi ký hiệu giá Việt Nam sang số nguyên VNĐ chuẩn (VD: "150k" -> 150000, "1.2tr" / "1,2 triệu" -> 1200000, "450k sale 390k" -> price: 390000, originalPrice: 450000). Nếu không có giá gốc/sale thì originalPrice là 0. Tách size và màu sắc vào mảng variants. Chỉ trích xuất sản phẩm thực sự có trong văn bản, không tự bịa thêm.',
          input: `Trích xuất toàn bộ sản phẩm từ bảng giá sau:\n\n${rawText}`,
          generation_config: {
            thinking_level: 'minimal',
            max_output_tokens: 2048,
          },
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                products: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      name: { type: 'string', description: 'Tên sản phẩm gọn gàng, rõ ràng' },
                      price: {
                        type: 'integer',
                        description: 'Giá bán hiện tại bằng VNĐ (số nguyên, VD 390000)',
                      },
                      originalPrice: {
                        type: 'integer',
                        description: 'Giá gốc trước khi giảm bằng VNĐ (0 nếu không giảm giá)',
                      },
                      category: {
                        type: 'string',
                        description: 'Nhóm danh mục ngắn gọn (VD: Áo khoác, Váy, Mỹ phẩm, Đồ uống)',
                      },
                      variants: {
                        type: 'array',
                        items: { type: 'string' },
                        description: 'Danh sách phân loại như size, màu sắc, dung tích',
                      },
                      description: {
                        type: 'string',
                        description: 'Mô tả ngắn gọn chất liệu hoặc ưu điểm nếu có trong nguồn',
                      },
                    },
                    required: ['name', 'price', 'originalPrice', 'category', 'variants', 'description'],
                  },
                },
              },
              required: ['products'],
            },
          },
          store: false,
        });

        const rawOutput = interaction.output_text?.trim() || '';
        if (!rawOutput) {
          lastStatus = 502;
          continue;
        }

        const cleanedJson = rawOutput.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
        const parsed = JSON.parse(cleanedJson) as unknown;
        const products = sanitizeParsedProducts(parsed);

        if (products.length === 0) {
          return {
            status: 422,
            body: {
              error:
                'Không tìm thấy sản phẩm nào có tên và đơn giá rõ ràng trong đoạn văn bản bạn dán.',
            },
          };
        }

        return { status: 200, body: { products, count: products.length } };
      } catch (err) {
        lastStatus = extractHttpStatus(err);
        if (lastStatus === 429) {
          markCooldown(id, 62_000);
        } else if (lastStatus === 401 || lastStatus === 403) {
          markCooldown(id, 300_000);
        }
      }
    }
  }

  const safeStatus = lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502;
  return {
    status: safeStatus,
    body: {
      error:
        safeStatus === 429
          ? RATE_LIMIT_ERROR_MSG
          : 'Không thể phân tích bảng giá bằng AI lúc này. Bạn vui lòng kiểm tra định dạng và thử lại.',
    },
  };
}
