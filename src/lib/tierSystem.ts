import { OWNER_DEMO_EMAIL } from './leadEmail';

export type AccountTier = 'free' | 'pro' | 'svip' | 'ssvip';

export const ACCOUNT_TIERS: AccountTier[] = ['free', 'pro', 'svip', 'ssvip'];

export const ADMIN_EMAILS: string[] = [
  OWNER_DEMO_EMAIL.toLowerCase(),
];

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export function normalizeAccountTier(raw: string | null | undefined): AccountTier {
  const val = (raw ?? '').trim().toLowerCase();
  if (val === 'ssvip' || val === 'enterprise') return 'ssvip';
  if (val === 'svip' || val === 'growth') return 'svip';
  if (val === 'pro') return 'pro';
  return 'free';
}

export function canAccessProTemplates(tier: AccountTier, isAdmin: boolean): boolean {
  return isAdmin || tier === 'pro' || tier === 'svip' || tier === 'ssvip';
}

export interface TierMetaInfo {
  id: AccountTier;
  name: string;
  shortLabel: string;
  planName: string;
  priceMonthly: number;
  price6m: number;
  price1y: number;
  priceDisplay: string;
  badgeClass: string;
  accentGradient: string;
  frameClass: string;
  avatarFrameClass: string;
  coverGradientClass: string;
  frameLabel: string;
  description: string;
  perks: string[];
}

export const TIER_META: Record<AccountTier, TierMetaInfo> = {
  free: {
    id: 'free',
    name: 'Hạng Free',
    shortLabel: 'FREE',
    planName: 'Gói Khởi Đầu (Trải Nghiệm 0đ)',
    priceMonthly: 0,
    price6m: 0,
    price1y: 0,
    priceDisplay: '0đ · Miễn phí',
    badgeClass: 'bg-emerald-50/90 text-emerald-900 border-emerald-200/90',
    accentGradient: 'from-[#14532D] to-[#0F291E]',
    frameClass: 'tier-frame-free',
    avatarFrameClass: 'tier-avatar-free',
    coverGradientClass: 'from-[#0F291E] via-[#143527] to-[#1D4031]',
    frameLabel: 'Tiêu Chuẩn · Free',
    description: 'Sử dụng miễn phí 3 mẫu cơ bản (F1–F3) và chạy thử tương tác toàn bộ 14 mẫu.',
    perks: [
      'Sử dụng miễn phí 3 mẫu cơ bản (F1 Portfolio, F2 Gia sư, F3 Menu nhỏ)',
      'Chạy thử tương tác toàn bộ 14 mẫu website thực tế',
      'Link phụ tenshop.webdepshop.vn + SSL + Chốt đơn qua Zalo',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Hạng Pro',
    shortLabel: 'PRO',
    planName: 'Gói Pro (Tiêu Chuẩn · 149k/tháng)',
    priceMonthly: 149000,
    price6m: 790000,
    price1y: 1490000,
    priceDisplay: '149.000đ / tháng',
    badgeClass: 'bg-[#FFF5F5] text-[#9F1239] border-[#E11D48]/35',
    accentGradient: 'from-[#9F1239] via-[#B91C1C] to-[#881337]',
    frameClass: 'tier-frame-pro',
    avatarFrameClass: 'tier-avatar-pro',
    coverGradientClass: 'from-[#2A0E14] via-[#4C131F] to-[#1F0B10]',
    frameLabel: 'Ruby Minimal · Pro',
    description: 'Mở khóa trọn bộ 14 mẫu (gồm 9 mẫu Pro + 2 mẫu Flagship P6 & P7), giỏ hàng & VietQR.',
    perks: [
      'Mở khóa trọn bộ 14 giao diện (gồm 2 mẫu Flagship P6 KOVA WEAR & P7 VERA LIVING)',
      'Giỏ hàng & thanh toán VietQR tự động — 0% phí sàn',
      'Kết nối tên miền riêng & nhập sản phẩm nhanh bằng AI',
    ],
  },
  svip: {
    id: 'svip',
    name: 'Hạng SVIP',
    shortLabel: 'SVIP',
    planName: 'Gói SVIP (Chuyên Ngành · 249k/tháng)',
    priceMonthly: 249000,
    price6m: 1290000,
    price1y: 2390000,
    priceDisplay: '249.000đ / tháng',
    badgeClass: 'bg-[#18181B] text-[#FAFAFA] border-[#3F3F46]',
    accentGradient: 'from-[#18181B] via-[#27272A] to-[#09090B]',
    frameClass: 'tier-frame-svip',
    avatarFrameClass: 'tier-avatar-svip',
    coverGradientClass: 'from-[#0D0D10] via-[#18181B] to-[#111114]',
    frameLabel: 'Obsidian · SVIP',
    description: 'Dành cho shop ra đơn đều — làm trọn gói A–Z & tính năng chuyên sâu.',
    perks: [
      'Toàn bộ quyền lợi Hạng Pro (mở khóa trọn bộ 14 mẫu & Flagship P6, P7)',
      'Giá sỉ bậc, tra cứu IMEI, combo & xuất Excel dữ liệu',
      'Cài đặt A–Z, nhập sẵn 20 sản phẩm & ưu tiên hỗ trợ Zalo',
    ],
  },
  ssvip: {
    id: 'ssvip',
    name: 'Hạng SSVIP',
    shortLabel: 'SSVIP',
    planName: 'Gói SSVIP (Doanh Nghiệp · Từ 6 tháng)',
    priceMonthly: 398000,
    price6m: 2390000,
    price1y: 3990000,
    priceDisplay: '2.390.000đ / 6 tháng',
    badgeClass: 'bg-[#16130E] text-[#E7C675] border-[#D4A03E]/60',
    accentGradient: 'from-[#16130E] via-[#2A2214] to-[#110F0B]',
    frameClass: 'tier-frame-ssvip',
    avatarFrameClass: 'tier-avatar-ssvip',
    coverGradientClass: 'from-[#110F0B] via-[#1D1810] to-[#12100C]',
    frameLabel: 'Champagne Gold · SSVIP',
    description: 'Đặc quyền Thương hiệu riêng — thiết kế theo yêu cầu & hỗ trợ kỹ thuật 1:1.',
    perks: [
      'Toàn bộ quyền lợi Hạng SVIP + mở khóa mọi mẫu mới',
      'Tùy chỉnh giao diện thương hiệu riêng & hạ tầng chịu tải cao',
      'Hỗ trợ tên miền .com/.vn năm đầu, nhập sẵn 30 SP & kỹ thuật 1:1',
    ],
  },
};

// =========================================================================
// PERSISTENT AVATAR CACHE (Instant reload + fallback when Storage is restricted)
// =========================================================================
const AVATAR_CACHE_PREFIX = 'webstore_avatar_v2_';

export function saveCachedUserAvatar(userId: string, url: string | null): void {
  if (typeof window === 'undefined' || !userId) return;
  try {
    const key = `${AVATAR_CACHE_PREFIX}${userId}`;
    if (url && url.trim()) {
      window.localStorage.setItem(key, url.trim());
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore quota errors
  }
}

export function getCachedUserAvatar(userId: string): string | null {
  if (typeof window === 'undefined' || !userId) return null;
  try {
    const val = window.localStorage.getItem(`${AVATAR_CACHE_PREFIX}${userId}`);
    return val?.trim() || null;
  } catch {
    return null;
  }
}

/**
 * Compresses and center-crops an uploaded image into a tiny square data URL (~12-25KB)
 * so avatar saving NEVER fails even if Supabase Storage bucket policies reject uploads.
 */
export async function compressAvatarToDataUrl(file: File, size = 240, quality = 0.8): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp ảnh hợp lệ (JPG, PNG, WebP).');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Ảnh quá lớn (tối đa 10MB). Vui lòng chọn ảnh nhẹ hơn.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc tệp ảnh này. Vui lòng thử ảnh khác.'));
      el.src = objectUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh.');

    // Center-crop to 1:1 square
    const minSide = Math.min(img.width, img.height);
    const sx = Math.round((img.width - minSide) / 2);
    const sy = Math.round((img.height - minSide) / 2);

    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp')) {
      return webp;
    }
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// =========================================================================
// MANAGED ACCOUNTS REGISTRY & TIER APPROVALS (Synced with Supabase + localStorage)
// =========================================================================
export interface ManagedAccountRecord {
  id: string;
  email: string;
  full_name: string;
  shop_name: string;
  phone: string;
  avatar_url: string | null;
  tier: AccountTier;
  is_admin: boolean;
  provider: 'google' | 'email';
  created_at: string;
  last_sign_in_at: string;
  source?: 'supabase' | 'local';
}

const ACCOUNTS_STORAGE_KEY = 'webstore_managed_accounts_v1';
const TIER_OVERRIDES_STORAGE_KEY = 'webstore_tier_overrides_v1';
const LOCAL_REQUESTS_STORAGE_KEY = 'webstore_local_requests_v1';

export function getLocalTierOverrides(): Record<string, AccountTier> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(TIER_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    const normalized: Record<string, AccountTier> = {};
    for (const [k, v] of Object.entries(parsed)) {
      normalized[k] = normalizeAccountTier(v);
    }
    return normalized;
  } catch {
    return {};
  }
}

export function setLocalAccountTier(userIdOrEmail: string, tier: AccountTier): void {
  if (typeof window === 'undefined' || !userIdOrEmail) return;
  try {
    const current = getLocalTierOverrides();
    current[userIdOrEmail.toLowerCase()] = tier;
    window.localStorage.setItem(TIER_OVERRIDES_STORAGE_KEY, JSON.stringify(current));

    // Also update matching record in local accounts registry
    const accounts = getLocalAccountRegistry();
    const updated = accounts.map((acc) => {
      if (
        acc.id.toLowerCase() === userIdOrEmail.toLowerCase() ||
        acc.email.toLowerCase() === userIdOrEmail.toLowerCase()
      ) {
        return { ...acc, tier };
      }
      return acc;
    });
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}

export function getLocalAccountTier(userId?: string, email?: string | null): AccountTier | null {
  const overrides = getLocalTierOverrides();
  if (userId && overrides[userId.toLowerCase()]) {
    return overrides[userId.toLowerCase()];
  }
  if (email && overrides[email.toLowerCase()]) {
    return overrides[email.toLowerCase()];
  }
  return null;
}

export function getLocalAccountRegistry(): ManagedAccountRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ManagedAccountRecord[]) : [];
  } catch {
    return [];
  }
}

export function syncLocalAccountRecord(record: ManagedAccountRecord): void {
  if (typeof window === 'undefined' || !record.id) return;
  try {
    const list = getLocalAccountRegistry();
    const existingIdx = list.findIndex(
      (item) =>
        item.id === record.id ||
        (record.email && item.email.toLowerCase() === record.email.toLowerCase()),
    );
    if (existingIdx >= 0) {
      const existing = list[existingIdx];
      list[existingIdx] = {
        ...existing,
        ...record,
        avatar_url: record.avatar_url || existing.avatar_url,
        tier: record.tier || existing.tier,
      };
    } else {
      list.unshift(record);
    }
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(list.slice(0, 200)));
  } catch {
    // Ignore storage errors
  }
}

export interface LocalPaymentRequestRecord {
  id: string;
  shop_name: string;
  phone_zalo: string;
  industry: string;
  service_type: string;
  note: string;
  status: string;
  created_at: string;
}

export function getLocalRequests(): LocalPaymentRequestRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_REQUESTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalPaymentRequestRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveLocalRequest(req: LocalPaymentRequestRecord): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getLocalRequests();
    const next = [req, ...current.filter((item) => item.id !== req.id)].slice(0, 150);
    window.localStorage.setItem(LOCAL_REQUESTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

export function updateLocalRequestStatus(id: string, status: string): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getLocalRequests();
    const next = current.map((item) => (item.id === id ? { ...item, status } : item));
    window.localStorage.setItem(LOCAL_REQUESTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

export function deleteLocalRequest(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getLocalRequests();
    const next = current.filter((item) => item.id !== id);
    window.localStorage.setItem(LOCAL_REQUESTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
}

// =========================================================================
// BANK TRANSFER / VIETQR CONFIGURATION (Editable by Admin)
// =========================================================================
export interface BankTransferConfig {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branchNote: string;
}

const BANK_CONFIG_KEY = 'webstore_bank_config_v1';

export const DEFAULT_BANK_CONFIG: BankTransferConfig = {
  bankCode: 'MB',
  bankName: 'MB Bank (Quân Đội)',
  accountNumber: '0343758848',
  accountHolder: 'TRAN LE TUAN ANH',
  branchNote: 'Chuyển khoản nhanh 24/7 — Admin kích hoạt hạng trong 5–15 phút',
};

export function getBankConfig(): BankTransferConfig {
  if (typeof window === 'undefined') return DEFAULT_BANK_CONFIG;
  try {
    const raw = window.localStorage.getItem(BANK_CONFIG_KEY);
    if (!raw) return DEFAULT_BANK_CONFIG;
    const parsed = JSON.parse(raw) as Partial<BankTransferConfig>;
    const rawHolder = parsed.accountHolder?.trim() || '';
    const normalizedHolder =
      !rawHolder || rawHolder.toUpperCase() === 'NGUYEN TUAN ANH'
        ? DEFAULT_BANK_CONFIG.accountHolder
        : rawHolder;
    return {
      bankCode: parsed.bankCode?.trim() || DEFAULT_BANK_CONFIG.bankCode,
      bankName: parsed.bankName?.trim() || DEFAULT_BANK_CONFIG.bankName,
      accountNumber: parsed.accountNumber?.trim() || DEFAULT_BANK_CONFIG.accountNumber,
      accountHolder: normalizedHolder,
      branchNote: parsed.branchNote?.trim() || DEFAULT_BANK_CONFIG.branchNote,
    };
  } catch {
    return DEFAULT_BANK_CONFIG;
  }
}

export function saveBankConfig(config: BankTransferConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BANK_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // Ignore
  }
}

export function buildVietQrImageUrl(
  config: BankTransferConfig,
  amount: number,
  transferNote: string,
): string {
  const bank = encodeURIComponent(config.bankCode.trim() || 'MB');
  const acc = encodeURIComponent(config.accountNumber.replace(/\s+/g, ''));
  const params = new URLSearchParams({
    amount: String(Math.max(0, Math.round(amount))),
    addInfo: transferNote,
    accountName: config.accountHolder,
  });
  return `https://img.vietqr.io/image/${bank}-${acc}-compact2.png?${params.toString()}`;
}

/**
 * Helper to extract an email or target tier from a request's note/service_type text
 * so Admin can 1-click approve both the request AND the user's account tier.
 */
export function detectTierFromRequestText(serviceType: string, note: string | null): AccountTier {
  const combined = `${serviceType} ${note ?? ''}`.toLowerCase();
  if (combined.includes('ssvip') || combined.includes('doanh nghiệp')) return 'ssvip';
  if (combined.includes('svip') || combined.includes('chuyên ngành') || combined.includes('tăng trưởng')) {
    return 'svip';
  }
  if (combined.includes('pro') || combined.includes('tiêu chuẩn') || combined.includes('149k') || combined.includes('50k')) {
    return 'pro';
  }
  return 'free';
}

export function extractEmailFromNote(note: string | null): string | null {
  if (!note) return null;
  const match = note.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  return match ? match[0].toLowerCase() : null;
}

export const SUPABASE_ADMIN_SQL_SCRIPT = `-- Chạy đoạn SQL này 1 lần trong Supabase SQL Editor để đồng bộ đa thiết bị cho Trang Admin & Avatar:
alter table public.profiles
  add column if not exists email text,
  add column if not exists avatar_url text,
  add column if not exists tier text default 'free',
  add column if not exists updated_at timestamptz default now();

-- Cho phép Admin (${OWNER_DEMO_EMAIL}) xem & cập nhật hạng mọi tài khoản
create or replace function public.is_webstore_admin()
returns boolean
language sql
security definer
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('${OWNER_DEMO_EMAIL}')
      or exists (
        select 1 from public.profiles
        where id = auth.uid() and lower(coalesce(role, '')) = 'admin'
      );
$$;

drop policy if exists "Admin read all profiles" on public.profiles;
create policy "Admin read all profiles" on public.profiles
  for select using (auth.uid() = id or public.is_webstore_admin());

drop policy if exists "Admin update all profiles" on public.profiles;
create policy "Admin update all profiles" on public.profiles
  for update using (auth.uid() = id or public.is_webstore_admin());

drop policy if exists "Admin manage demo_requests" on public.demo_requests;
create policy "Admin manage demo_requests" on public.demo_requests
  for all using (public.is_webstore_admin()) with check (true);
`;
