import { STORE_TEMPLATES } from '../data/templates';

export const OWNER_DEMO_EMAIL = 'tuananhno031009@gmail.com';

const WEB3FORMS_ACCESS_KEY = (
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined
)?.trim();

export interface DemoLeadInput {
  ticketCode: string;
  shopName: string;
  phone: string;
  customerEmail?: string;
  templateCode: string;
  industry: string;
  need: string;
  note?: string;
  savedToSupabase: boolean;
}

export type EmailDispatchStatus = 'sent' | 'ready_gmail' | 'failed';

export interface EmailDispatchResult {
  status: EmailDispatchStatus;
  detailMessage: string;
}

/**
 * Generates a unique, readable lead ticket code (e.g. REQ-48K9M2).
 */
export function generateLeadTicketCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 6; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(bytes[i] % chars.length);
  }
  return `REQ-${suffix}`;
}

/**
 * Strips CR/LF control characters to prevent email header injection.
 */
function sanitizeSingleLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

/**
 * Normalizes a Vietnamese phone number to a 10-digit 0xxxxxxxxx string for Zalo/tel links.
 */
export function normalizeVnPhoneDigits(rawPhone: string): string {
  const digits = rawPhone.replace(/[^\d]/g, '');
  if (digits.startsWith('84') && digits.length >= 11) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

/**
 * Returns a clean Vietnamese timestamp string (HH:mm — DD/MM/YYYY).
 */
export function formatVietnamTimestamp(date = new Date()): string {
  try {
    const formatter = new Intl.DateTimeFormat('vi-VN', {
      timeZone: 'Asia/Ho_Chi_Minh',
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour12: false,
    });
    return `${formatter.format(date)} (Giờ VN)`;
  } catch {
    return date.toLocaleString('vi-VN');
  }
}

/**
 * Resolves full template label and domain from A1/A2/B1/B2 code.
 */
export function resolveTemplateSummary(templateCode: string): string {
  const matched = STORE_TEMPLATES.find((tpl) => tpl.code === templateCode);
  if (!matched) {
    return `${templateCode} (Cần kỹ thuật tư vấn chọn mẫu phù hợp)`;
  }
  return `Mã ${matched.code} — ${matched.name} (${matched.storeDomain})`;
}

/**
 * Builds the email subject line (CR/LF sanitized).
 */
export function buildLeadEmailSubject(lead: DemoLeadInput): string {
  return sanitizeSingleLine(
    `[WEB STORE DEMO #${lead.ticketCode}] ${lead.shopName} — Mã mẫu ${lead.templateCode} (${lead.industry})`,
  );
}

/**
 * Builds the thoroughly formatted plain-text ticket for Gmail compose, clipboard copy, and mailto.
 */
export function buildFormattedLeadTicketText(lead: DemoLeadInput, submittedAt: string): string {
  const phoneDigits = normalizeVnPhoneDigits(lead.phone);
  const templateSummary = resolveTemplateSummary(lead.templateCode);
  const zaloLink = phoneDigits ? `https://zalo.me/${phoneDigits}` : 'Chưa có';

  return [
    '══════════════════════════════════════════════════',
    `PHIẾU YÊU CẦU TẠO WEB DEMO — ${lead.ticketCode}`,
    '══════════════════════════════════════════════════',
    '',
    '1. THÔNG TIN KHÁCH HÀNG',
    `• Tên chủ shop / Thương hiệu : ${lead.shopName}`,
    `• Số điện thoại / Zalo       : ${lead.phone}`,
    `• Link nhắn Zalo nhanh       : ${zaloLink}`,
    `• Email khách hàng           : ${lead.customerEmail?.trim() || 'Khách không cung cấp'}`,
    '',
    '2. CHI TIẾT YÊU CẦU WEBSITE',
    `• Mã mẫu web quan tâm        : ${templateSummary}`,
    `• Ngành hàng kinh doanh      : ${lead.industry}`,
    `• Gói dịch vụ / Nhu cầu      : ${lead.need}`,
    `• Ghi chú riêng của khách    : ${lead.note?.trim() || 'Không có ghi chú thêm'}`,
    '',
    '3. THÔNG TIN XỬ LÝ',
    `• Thời gian gửi yêu cầu      : ${submittedAt}`,
    `• Lưu dữ liệu hệ thống       : ${lead.savedToSupabase ? 'Đã lưu bảng demo_requests (Supabase)' : 'Chưa lưu Supabase — xử lý qua Email'}`,
    `• Nguồn trang                : ${typeof window !== 'undefined' ? window.location.href : 'Web Store'}`,
    '',
    '4. QUY TRÌNH XỬ LÝ NHANH (GỢI Ý)',
    `→ Bước 1: Mở Zalo ${zaloLink} nhắn chào khách "${lead.shopName}" nhanh trong ngày.`,
    `→ Bước 2: Gửi link chạy thử mẫu ${lead.templateCode} gắn sẵn tên shop & ngành ${lead.industry}.`,
    `→ Bước 3: Tư vấn kích hoạt ${lead.need}.`,
    '══════════════════════════════════════════════════',
  ].join('\n');
}

/**
 * Builds a direct Gmail Web Compose URL pre-filled with recipient, subject, and formatted ticket.
 * Works immediately in any browser without requiring a configured desktop mail app or broken relays.
 */
export function buildGmailComposeHref(lead: DemoLeadInput, submittedAt: string): string {
  const subject = buildLeadEmailSubject(lead);
  const body = buildFormattedLeadTicketText(lead, submittedAt);
  const params = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: OWNER_DEMO_EMAIL,
    su: subject,
    body,
  });
  return `https://mail.google.com/mail/?${params.toString()}`;
}

/**
 * Builds a pre-filled mailto: URI pointing to OWNER_DEMO_EMAIL for mobile/native mail apps.
 */
export function buildFormattedMailtoHref(lead: DemoLeadInput, submittedAt: string): string {
  const subject = buildLeadEmailSubject(lead);
  const body = buildFormattedLeadTicketText(lead, submittedAt);
  return `mailto:${OWNER_DEMO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Dispatches a richly structured lead email via Web3Forms (Cloudflare edge, zero hanging activation links).
 * When VITE_WEB3FORMS_ACCESS_KEY is not configured, completes immediately with 'ready_gmail'
 * so the user never experiences hanging timeouts while the lead is safely stored in Supabase.
 */
export async function dispatchFormattedLeadEmail(
  lead: DemoLeadInput,
  submittedAt: string,
): Promise<EmailDispatchResult> {
  if (!WEB3FORMS_ACCESS_KEY) {
    return {
      status: 'ready_gmail',
      detailMessage: `Phiếu #${lead.ticketCode} đã lưu an toàn vào hệ thống Web Store (xem ngay trong mục Quản lý → Phiếu Demo). Bấm "Gửi ngay qua Gmail" bên dưới để mở thẳng hộp soạn thư gửi tới ${OWNER_DEMO_EMAIL} với đầy đủ định dạng.`,
    };
  }

  const phoneDigits = normalizeVnPhoneDigits(lead.phone);
  const templateSummary = resolveTemplateSummary(lead.templateCode);
  const zaloLink = phoneDigits ? `https://zalo.me/${phoneDigits}` : 'Không xác định';
  const safeSubject = buildLeadEmailSubject(lead);
  const formattedText = buildFormattedLeadTicketText(lead, submittedAt);

  const payload: Record<string, string> = {
    access_key: WEB3FORMS_ACCESS_KEY,
    subject: safeSubject,
    from_name: `Web Store — ${sanitizeSingleLine(lead.shopName)}`,
    '01_Ma_Phieu': lead.ticketCode,
    '02_Thoi_Gian_Gui': submittedAt,
    '03_Ten_Chu_Shop': sanitizeSingleLine(lead.shopName),
    '04_So_Dien_Thoai_Zalo': sanitizeSingleLine(lead.phone),
    '05_Link_Zalo_Nhanh': zaloLink,
    '06_Email_Khach_Hang': lead.customerEmail?.trim()
      ? sanitizeSingleLine(lead.customerEmail)
      : 'Khách không để lại email',
    '07_Ma_Mau_Web': templateSummary,
    '08_Nganh_Hang': lead.industry,
    '09_Goi_Dich_Vu': lead.need,
    '10_Ghi_Chu': lead.note?.trim() || 'Không có ghi chú thêm',
    '11_Luu_Supabase': lead.savedToSupabase ? 'Đã lưu demo_requests' : 'Chưa lưu Supabase',
    message: formattedText,
  };

  if (lead.customerEmail?.trim()) {
    payload.replyto = sanitizeSingleLine(lead.customerEmail);
  }

  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    window.clearTimeout(timeoutId);

    const parsed = (await response.json().catch(() => ({}))) as {
      success?: boolean;
      message?: string;
    };

    if (response.ok && parsed.success) {
      return {
        status: 'sent',
        detailMessage: `Phiếu yêu cầu #${lead.ticketCode} đã được định dạng chuẩn và gửi thẳng tới hộp thư ${OWNER_DEMO_EMAIL}.`,
      };
    }

    return {
      status: 'failed',
      detailMessage: `Chưa thể gửi email tự động lúc này. Phiếu #${lead.ticketCode} đã lưu an toàn vào hệ thống — bạn có thể bấm "Gửi ngay qua Gmail" bên dưới.`,
    };
  } catch {
    return {
      status: 'failed',
      detailMessage: `Kết nối gửi mail tự động bị gián đoạn. Phiếu #${lead.ticketCode} đã lưu an toàn — bạn có thể bấm "Gửi ngay qua Gmail" bên dưới.`,
    };
  }
}
