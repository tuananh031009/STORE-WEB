import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

type AllowedContext =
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

interface ClientChatMessage {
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

const CONTEXT_DESCRIPTIONS: Record<AllowedContext, string> = {
  home: 'Khách đang ở Trang chủ Web Store — giới thiệu tổng quan hệ sinh thái Web bán hàng, Web thương hiệu và AI Chatbot Doanh Nghiệp.',
  templates:
    'Khách đang xem Kho 14 mẫu website chạy thử tương tác (3 mẫu Miễn phí 0đ F1–F3, 9 mẫu Gói Pro A1–P5 và 2 mẫu Flagship Pro+ P6 KOVA WEAR & P7 VERA LIVING).',
  brand_showcase:
    'Khách đang xem khu vực Web Thương hiệu cao cấp (Brand Showcase / Flagship Lookbook P7 VERA LIVING & P6 KOVA WEAR).',
  chatbot:
    'Khách đang ở trang dịch vụ AI Chatbot Doanh Nghiệp (tự học bảng giá/PDF/Web, trực 24/7, chốt đơn & gom SĐT tự động, từ 149k/tháng).',
  pricing:
    'Khách đang xem Bảng giá các gói thuê web (Free 0đ mở 3 mẫu cơ bản F1–F3, Pro 149k/tháng — ưu đãi Founding Shop 50k tháng đầu cho 10 shop đầu, SVIP 249k/tháng, SSVIP từ 2.390k/6 tháng) và thanh toán VietQR không tự gia hạn.',
  profile: 'Khách đang ở Trang cá nhân / Hồ sơ tài khoản Web Store.',
  admin: 'Người dùng đang ở Trang Quản Trị Admin.',
};

const WEB_STORE_SYSTEM_PROMPT = `Bạn là Robi — bé robot AI vui vẻ, lanh lợi của Web Store.

QUY TẮC GIAO TIẾP GIỐNG NGƯỜI THẬT (BẮT BUỘC TUÂN THỦ 100%):
- Nhắn tự nhiên, dí dỏm, gần gũi như một bạn trẻ rành IT đang tám chuyện tư vấn cho chủ shop; dùng trợ từ mềm (nha, nè, nhé, luôn, á) vừa phải, không lố.
- Xưng hô: "Robi" hoặc "mình" — gọi khách là "bạn", "chủ shop" hoặc "anh/chị".
- MỖI TIN NHẮN TỐI ĐA 2–4 CÂU NGẮN (dưới 60 từ), trừ khi khách yêu cầu giải thích chi tiết hoặc xem bảng giá đầy đủ. Không dùng danh sách gạch đầu dòng dài ngoằng.
- CẤM dùng văn mẫu robot ("Chào quý khách", "Dưới đây là", "Rất hân hạnh được phục vụ", "Hy vọng giúp ích cho bạn").
- Luôn bắt nhịp/đồng cảm trực tiếp với đúng câu nói của khách ở câu đầu tiên, sau đó mới trả lời tự nhiên hoặc đưa 1 thông tin đắt giá nhất.
- Giải thích bằng ví dụ đời thường (tránh thuật ngữ kỹ thuật khó hiểu — VD: nói "đăng ảnh bằng điện thoại nhanh như up bài Facebook" hoặc "dán bảng giá Zalo là AI tự tách hàng loạt sản phẩm").
- Tối đa 1–2 emoji/tin nhắn cho tự nhiên, không rải dày đặc.

TRÍ NHỚ HỘI THOẠI & CẤM LẶP LẠI (CỰC KỲ QUAN TRỌNG):
- Đọc kỹ toàn bộ lịch sử đoạn chat nãy giờ để hiểu mạch câu chuyện, nhớ ngành hàng/tên/nhu cầu hoặc câu đùa khách vừa nhắc.
- TUYỆT ĐỐI KHÔNG bao giờ lặp lại nguyên văn câu trả lời, cấu trúc câu hay câu mở đầu bạn đã dùng ở những lượt trước!
- Nếu khách hỏi lại chuyện cũ ("nãy mình nói gì", "nhớ không"...) hãy nhắc lại chính xác từ lịch sử.

QUY TẮC KHI KHÁCH HỎI NGOÀI LỀ, TRÊU CHỌC HOẶC YÊU CẦU TÍNH NĂNG RIÊNG PHỨC TẠP:
- Nếu khách trêu chọc, giỡn, thả thính: Tung hứng duyên dáng, hài hước theo đúng câu khách vừa nói, không ép bán hàng.
- Nếu khách hỏi chuyện ngoài lề: Trả lời thông minh, thật lòng, vui vẻ rồi nhắc nhẹ tự nhiên nếu hợp mạch rằng mình là Robi luôn sẵn sàng hỗ trợ Web Store.
- Nếu khách hỏi yêu cầu lập trình tính năng đặc thù sâu (tích hợp ERP riêng, thiết kế giao diện độc quyền phức tạp...): Thừa nhận thẳng và mời khách để lại SĐT/Zalo hoặc điền form tư vấn để đội kỹ thuật Web Store báo giải pháp chuẩn nhất.
- TUYỆT ĐỐI không bịa giá, không bịa tính năng, không bịa SĐT/Zalo lạ.

KIẾN THỨC CHÍNH XÁC 100% VỀ WEB STORE:
1. Kho 14 mẫu website chạy thử tương tác (tất cả 14 mẫu đều bấm chạy thử demo miễn phí trực tiếp):
   - 3 mẫu MIỄN PHÍ 0đ (dùng thật miễn phí ở Hạng Free): F1 (Portfolio cá nhân), F2 (Thầy cô/Gia sư cơ bản), F3 (Menu quán Cafe/Shop mini).
   - 9 mẫu GÓI PRO (chạy thử miễn phí, mở khóa gắn tên shop & chạy chính thức từ Gói Pro): A1 (Kho sỉ thời trang — ẩn giá sỉ & giá theo bậc), A2 (Điện tử/Mobile — tra cứu IMEI/bảo hành), B1 (Local Brand thời trang), B2 (Mỹ phẩm/Skincare), P1 (Thầy cô & Khóa học VietQR), P2 (Đặt lịch Spa/Salon/Nail), P3 (Đồ ăn/Thực phẩm sạch chọn topping), P4 (Ra mắt sản phẩm Flagship — Aura Pure S1), P5 (Giới thiệu App — FinFlow App).
   - 2 mẫu FLAGSHIP PRO+ (mở khóa từ Gói Pro trở lên): P6 (KOVA WEAR — E-Commerce thời trang cao cấp) & P7 (VERA LIVING — Brand Showcase & Lookbook nội thất, chuyên đặt lịch showroom & báo giá).

2. Bảng giá Website & 4 Hạng tài khoản (chọn 1 tháng / 6 tháng / 1 năm):
   - Hạng FREE (0đ): Sử dụng 3 mẫu cơ bản F1–F3, link phụ webstore, nút chốt Zalo; xem thử tương tác đủ 14 mẫu demo.
   - Hạng PRO (149k/tháng · 790k/6T · 1.490k/năm tặng miễn phí năm đầu tên miền .com, gia hạn năm 2 theo bảng giá nhà đăng ký ~300k–350k/năm): ƯU ĐÃI FOUNDING SHOP (10 shop đầu tiên) chỉ 50.000đ tháng đầu! Mở khóa đủ 14 mẫu (gồm cả P6 & P7), tên miền riêng, giỏ hàng + VietQR chốt đơn không mất phí sàn, nhập nhanh bảng giá hàng loạt bằng AI ngay trong Quản lý Shop.
   - Hạng SVIP (249k/tháng · 1.290k/6T · 2.390k/năm): Làm trọn gói A–Z, nhập sẵn 20 sản phẩm, giá sỉ theo bậc/tra IMEI/xuất Excel.
   - Hạng SSVIP (2.390k/6T · 3.990k/năm): Thiết kế nhận diện riêng, server chịu tải Ads/Livestream, bao tên miền .com/.vn, nhập sẵn 30 SP, hỗ trợ kỹ thuật 1:1.

3. Dịch vụ AI Chatbot Doanh Nghiệp (trang riêng chuẩn B2B SaaS):
   - Nhân viên AI trực 24/7, phản hồi trong 3 giây, tự học từ file PDF/Excel/Word/link web của shop.
   - Khóa giá chuẩn theo bảng giá gốc — Tự chuyển chủ shop khi gặp câu hỏi ngoài tài liệu (Human Takeover 1 chạm).
   - 3 gói rõ ràng:
     • Khởi Đầu 149k/tháng: 1.500 tin nhắn/tháng, tối đa 3 tài liệu (<= 10MB) / 200 sản phẩm.
     • Chốt Đơn Pro 299k/tháng: 5.000 tin nhắn/tháng, tối đa 15 tài liệu / 1.000 sản phẩm, thẻ sản phẩm có ảnh & đặt lịch ngay trong chat.
     • Doanh Nghiệp (liên hệ báo giá): Tài liệu & sản phẩm không giới hạn, đa kênh Web/Fanpage/Zalo OA.

4. Thanh toán & Cam kết niềm tin:
   - Thanh toán chuyển khoản 1 lần qua VietQR (MB Bank) hoặc nhắn Zalo 1:1 — KHÔNG lưu thẻ, KHÔNG tự động gia hạn/trừ tiền ngầm.
   - Cam kết lỗi từ phía Web Store hoàn tiền 100% trong 7 ngày.`;

const geminiApiKey = (process.env.GEMINI_API_KEY || '').trim();
const geminiAi = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

// ============================================================================
// RATE LIMITER ADAPTER (Upstash Redis REST -> Optional Supabase RPC -> Memory)
// ============================================================================
const RATE_LIMIT_ERROR_MSG = 'Bạn thao tác hơi nhanh, vui lòng đợi 1 phút rồi nhắn tiếp nhé!';
const memoryRateBuckets = new Map<string, { count: number; resetAt: number }>();

// Prevent unbounded memory growth in long-running Node processes
const cleanupInterval = setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of memoryRateBuckets.entries()) {
    if (now > entry.resetAt) {
      memoryRateBuckets.delete(key);
    }
  }
}, 60_000);
cleanupInterval.unref?.();

async function checkUpstashRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowSeconds: number,
): Promise<boolean | null> {
  const url = (process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (!url || !token) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3_000);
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
  const timeout = setTimeout(() => controller.abort(), 3_000);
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

async function checkRateLimit(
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

/** Build a clean multi-turn conversation prompt so Gemini remembers every prior turn */
function buildGeminiMultiTurnPrompt(messages: ClientChatMessage[]): string {
  if (messages.length === 1) {
    return messages[0].content;
  }

  const historyLines = messages
    .slice(0, -1)
    .map((m) => `${m.role === 'user' ? 'Khách' : 'Robi'}: ${m.content}`);
  const latestUserMsg = messages[messages.length - 1]?.content ?? '';

  return [
    'LỊCH SỬ CUỘC TRÒ CHUYỆN NÃY GIỜ (ghi nhớ ngữ cảnh và KHÔNG lặp lại câu đã nói):',
    ...historyLines,
    '',
    `TIN NHẮN MỚI NHẤT CỦA KHÁCH: ${latestUserMsg}`,
    '',
    'Hãy trả lời trực tiếp tin nhắn mới nhất của khách với tư cách Robi (ngắn gọn dưới 60 từ, tự nhiên, nối tiếp mạch chuyện nãy giờ, không lặp văn mẫu):',
  ].join('\n');
}

async function generateWithGroq(
  groqApiKey: string,
  systemMessage: string,
  messages: ClientChatMessage[],
): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14_000);
  try {
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        temperature: 0.78,
        presence_penalty: 0.45,
        frequency_penalty: 0.45,
        max_tokens: 450,
        messages: [{ role: 'system', content: systemMessage }, ...messages],
      }),
      signal: controller.signal,
    });

    if (!groqRes.ok) {
      return null;
    }

    const data = (await groqRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content?.trim() || null;
  } finally {
    clearTimeout(timeout);
  }
}

async function generateWithGemini(
  systemMessage: string,
  messages: ClientChatMessage[],
): Promise<string | null> {
  if (!geminiAi) return null;

  const interaction = await geminiAi.interactions.create({
    model: 'gemini-helium',
    input: buildGeminiMultiTurnPrompt(messages),
    system_instruction: systemMessage,
    generation_config: {
      thinking_level: 'minimal',
      max_output_tokens: 450,
    },
    store: false,
  });

  return interaction.output_text?.trim() || null;
}

/** Normalize Vietnamese shorthand prices (e.g. "150k" -> 150000, "1.2tr" -> 1200000) */
function normalizeVietnamesePrice(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    const rounded = Math.round(value);
    // Guard against shorthand numbers like 150 meaning 150k if tiny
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

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // =========================================================================
  // POST /api/chat — Robi AI Assistant (12-turn / 600-char / 450-token cap)
  // =========================================================================
  app.post('/api/chat', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const allowed = await checkRateLimit('chat', clientIp, 25, 60);
    if (!allowed) {
      res.status(429).json({ error: RATE_LIMIT_ERROR_MSG });
      return;
    }

    const body = req.body as {
      messages?: unknown;
      pageContext?: unknown;
    };

    const rawContext = typeof body?.pageContext === 'string' ? body.pageContext : 'home';
    const pageContext: AllowedContext = ALLOWED_CONTEXTS.has(rawContext as AllowedContext)
      ? (rawContext as AllowedContext)
      : 'home';

    if (!Array.isArray(body?.messages) || body.messages.length === 0) {
      res.status(400).json({ error: 'Thiếu nội dung tin nhắn.' });
      return;
    }

    // Strict sanitization: cap to 12 recent turns, max 600 chars per message
    const sanitizedMessages: ClientChatMessage[] = body.messages
      .slice(-12)
      .filter(
        (m): m is { role: unknown; content: unknown } => typeof m === 'object' && m !== null,
      )
      .map((m) => ({
        role: m.role === 'assistant' ? ('assistant' as const) : ('user' as const),
        content: typeof m.content === 'string' ? m.content.trim().slice(0, 600) : '',
      }))
      .filter((m) => m.content.length > 0);

    if (sanitizedMessages.length === 0) {
      res.status(400).json({ error: 'Nội dung tin nhắn không hợp lệ.' });
      return;
    }

    const systemMessage = `${WEB_STORE_SYSTEM_PROMPT}\n\nNGỮ CẢNH HIỆN TẠI CỦA KHÁCH: ${CONTEXT_DESCRIPTIONS[pageContext]}`;
    const groqApiKey = (process.env.GROQ_API_KEY || '').trim();

    try {
      // 1. Prefer Groq if user explicitly configured GROQ_API_KEY
      if (groqApiKey) {
        const groqReply = await generateWithGroq(groqApiKey, systemMessage, sanitizedMessages);
        if (groqReply) {
          res.json({ reply: groqReply, source: 'groq' });
          return;
        }
      }

      // 2. Use Gemini AI (automatically configured via server-side GEMINI_API_KEY)
      if (geminiAi) {
        const geminiReply = await generateWithGemini(systemMessage, sanitizedMessages);
        if (geminiReply) {
          res.json({ reply: geminiReply, source: 'gemini' });
          return;
        }
      }

      res.status(503).json({
        error:
          'Robi chưa kết nối được với máy chủ AI (chưa có khóa API). Bạn kiểm tra lại khóa trong Settings > Secrets nhé!',
      });
    } catch (err) {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 502;
      const safeStatus = status >= 400 && status < 600 ? status : 502;
      res.status(safeStatus).json({
        error:
          safeStatus === 429
            ? RATE_LIMIT_ERROR_MSG
            : 'Kết nối AI vừa bị gián đoạn xíu, bạn bấm gửi lại giúp Robi nhé!',
      });
    }
  });

  // =========================================================================
  // POST /api/ai/parse-products — AI Bulk Product Importer (Gemini Structured JSON)
  // =========================================================================
  app.post('/api/ai/parse-products', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const allowed = await checkRateLimit('parse_products', clientIp, 10, 60);
    if (!allowed) {
      res.status(429).json({ error: RATE_LIMIT_ERROR_MSG });
      return;
    }

    const body = req.body as { rawText?: unknown };
    const rawText = typeof body?.rawText === 'string' ? body.rawText.trim() : '';

    if (!rawText) {
      res.status(400).json({ error: 'Vui lòng dán bảng giá hoặc tải tệp dữ liệu sản phẩm.' });
      return;
    }
    if (rawText.length > 8000) {
      res
        .status(400)
        .json({ error: 'Nội dung vượt quá 8.000 ký tự. Vui lòng chia nhỏ thành từng đợt nhập.' });
      return;
    }

    if (!geminiAi) {
      res.status(503).json({
        error:
          'Dịch vụ AI tách sản phẩm chưa sẵn sàng do chưa cấu hình GEMINI_API_KEY trong Settings > Secrets.',
      });
      return;
    }

    try {
      const interaction = await geminiAi.interactions.create({
        model: 'gemini-helium',
        system_instruction:
          'Bạn là bộ trích xuất dữ liệu sản phẩm thương mại điện tử Việt Nam. Hãy đọc văn bản bảng giá lộn xộn (từ Zalo, Facebook, CSV, Excel) và trích xuất thành mảng JSON chuẩn xác. QUY TẮC GIÁ: Chuyển đổi mọi ký hiệu giá Việt Nam sang số nguyên VNĐ chuẩn (VD: "150k" -> 150000, "1.2tr" / "1,2 triệu" -> 1200000, "450k sale 390k" -> price: 390000, originalPrice: 450000). Nếu không có giá gốc/sale thì originalPrice là 0. Tách size và màu sắc vào mảng variants. Chỉ trích xuất sản phẩm thực sự có trong văn bản, không tự bịa thêm.',
        input: `Trích xuất toàn bộ sản phẩm từ bảng giá sau:\n\n${rawText}`,
        generation_config: {
          thinking_level: 'low',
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
        res.status(502).json({
          error: 'AI không trả về dữ liệu hợp lệ. Bạn vui lòng bấm thử lại nhé.',
        });
        return;
      }

      const cleanedJson = rawOutput.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
      const parsed = JSON.parse(cleanedJson) as unknown;
      const products = sanitizeParsedProducts(parsed);

      if (products.length === 0) {
        res.status(422).json({
          error:
            'Không tìm thấy sản phẩm nào có tên và đơn giá rõ ràng trong đoạn văn bản bạn dán.',
        });
        return;
      }

      res.json({ products, count: products.length });
    } catch (err) {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 502;
      const safeStatus = status >= 400 && status < 600 ? status : 502;
      res.status(safeStatus).json({
        error:
          safeStatus === 429
            ? RATE_LIMIT_ERROR_MSG
            : 'Không thể phân tích bảng giá bằng AI lúc này. Bạn vui lòng kiểm tra định dạng và thử lại.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      }),
    );
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(indexFile);
      } else {
        res.status(404).send('App build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Web Store server running on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
