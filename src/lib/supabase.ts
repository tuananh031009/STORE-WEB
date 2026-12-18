import { createClient } from '@supabase/supabase-js';
import type { StoreProduct, StoreTemplate, WholesaleTier } from '../data/templates';

const FALLBACK_SUPABASE_URL = 'https://mjdrvsuafrtwltrdzxnq.supabase.co';
const FALLBACK_SUPABASE_ANON_KEY = 'sb_publishable_tmYMtCpDMRfMP1oxx1BsBg_7XPWuuiC';

const envUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const envAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();

export const SUPABASE_URL = envUrl || FALLBACK_SUPABASE_URL;
export const SUPABASE_ANON_KEY = envAnonKey || FALLBACK_SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export type ProductCategoryDb =
  | 'wholesale_fashion'
  | 'tech_store'
  | 'local_brand'
  | 'cosmetics'
  | 'food_order'
  | 'teacher_pro';

export interface ProfileRow {
  id: string;
  email?: string | null;
  full_name: string | null;
  phone: string | null;
  shop_name: string | null;
  role: string | null;
  tier?: string | null;
  avatar_url?: string | null;
  created_at: string;
  updated_at?: string | null;
}

export interface ProductRow {
  id: string;
  user_id: string;
  template_category: ProductCategoryDb;
  name: string;
  price: number;
  wholesale_price: number | null;
  min_wholesale_qty: number | null;
  image_url: string | null;
  description: string | null;
  specs: Record<string, string> | null;
  is_active: boolean;
  created_at: string;
}

export interface DemoRequestRow {
  id: string;
  shop_name: string;
  phone_zalo: string;
  industry: string;
  service_type: string;
  note: string | null;
  status: string;
  created_at: string;
}

export interface OrderItemPayload {
  productId: string;
  name: string;
  image: string;
  variantLabel: string;
  unitPrice: number;
  qty: number;
}

export interface OrderRow {
  id: string;
  order_code: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  items: OrderItemPayload[] | null;
  total_amount: number;
  payment_method: string;
  status: string;
  created_at: string;
}

export const PRODUCT_CATEGORY_OPTIONS: {
  value: ProductCategoryDb;
  templateId: StoreTemplate['id'];
  label: string;
  shortLabel: string;
  defaultStoreCategory: string;
}[] = [
  {
    value: 'wholesale_fashion',
    templateId: 'wholesale-fashion',
    label: 'A1 · Kho Sỉ Thời Trang (Xưởng sỉ)',
    shortLabel: 'Kho Sỉ Thời Trang',
    defaultStoreCategory: 'Set Linen',
  },
  {
    value: 'tech_store',
    templateId: 'tech-store',
    label: 'A2 · Cửa Hàng Điện Tử & Mobile',
    shortLabel: 'Điện Tử & Mobile',
    defaultStoreCategory: 'Điện thoại',
  },
  {
    value: 'local_brand',
    templateId: 'local-brand',
    label: 'B1 · Local Brand / Thời Trang Thiết Kế',
    shortLabel: 'Local Brand',
    defaultStoreCategory: 'Outerwear',
  },
  {
    value: 'cosmetics',
    templateId: 'cosmetics',
    label: 'B2 · Mỹ Phẩm & Chăm Sóc Da',
    shortLabel: 'Mỹ Phẩm',
    defaultStoreCategory: 'Tinh chất',
  },
  {
    value: 'teacher_pro',
    templateId: 'teacher-pro',
    label: 'P1 · Thầy Cô & Khóa Học Chuyên Nghiệp',
    shortLabel: 'Khóa Học Pro',
    defaultStoreCategory: 'Khóa Video',
  },
  {
    value: 'food_order',
    templateId: 'food-order',
    label: 'P3 · Đồ Ăn / Thực Phẩm Sạch (F&B Pro)',
    shortLabel: 'Đồ Ăn F&B Pro',
    defaultStoreCategory: 'Món chính',
  },
];

export function templateIdToDbCategory(
  templateId: StoreTemplate['id'],
): ProductCategoryDb | null {
  switch (templateId) {
    case 'wholesale-fashion':
      return 'wholesale_fashion';
    case 'tech-store':
      return 'tech_store';
    case 'local-brand':
      return 'local_brand';
    case 'cosmetics':
      return 'cosmetics';
    case 'teacher-pro':
      return 'teacher_pro';
    case 'food-order':
      return 'food_order';
    default:
      return null;
  }
}

export function dbCategoryToLabel(category: ProductCategoryDb): string {
  return (
    PRODUCT_CATEGORY_OPTIONS.find((item) => item.value === category)?.shortLabel ??
    category
  );
}

/**
 * Validates that a URL uses http(s) or a safe local relative path, blocking javascript:/data: injection.
 */
export function isSafeImageUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Converts a live Supabase ProductRow into a StoreProduct compatible with InteractivePreviewModal.
 */
export function mapProductRowToStoreProduct(
  row: ProductRow,
  template: StoreTemplate,
): StoreProduct {
  const safeImage = isSafeImageUrl(row.image_url)
    ? (row.image_url as string).trim()
    : template.heroImage;

  const defaultCategory =
    template.storeCategories.find((c) => c !== 'Tất cả') ?? 'Mới đăng';

  const retailPrice = Math.max(0, Number(row.price) || 0);
  const wholesalePrice =
    row.wholesale_price !== null && Number(row.wholesale_price) > 0
      ? Number(row.wholesale_price)
      : null;
  const minQty = Math.max(2, Number(row.min_wholesale_qty) || 5);

  let wholesaleTiers: WholesaleTier[] | undefined;
  if (wholesalePrice && wholesalePrice < retailPrice) {
    const midQty = Math.max(minQty * 2, 20);
    const bulkQty = Math.max(minQty * 5, 50);
    const tier2Price = Math.max(1000, Math.round(wholesalePrice * 0.94));
    const tier3Price = Math.max(1000, Math.round(wholesalePrice * 0.88));
    wholesaleTiers = [
      {
        minQty,
        label: `Từ ${minQty} cái`,
        unitPrice: wholesalePrice,
        discountLabel: 'Giá sỉ mở đầu',
      },
      {
        minQty: midQty,
        label: `Từ ${midQty} cái`,
        unitPrice: tier2Price,
        discountLabel: 'Ưu đãi đại lý',
      },
      {
        minQty: bulkQty,
        label: `Từ ${bulkQty} cái`,
        unitPrice: tier3Price,
        discountLabel: 'Giá tận xưởng',
      },
    ];
  }

  const shortSku = `SP-${row.id.replace(/-/g, '').slice(0, 6).toUpperCase()}`;

  return {
    id: `sb-${row.id}`,
    sku: shortSku,
    name: row.name,
    category: defaultCategory,
    price: retailPrice,
    image: safeImage,
    shortDesc:
      row.description?.trim() ||
      `Sản phẩm chính hãng được đăng trực tiếp từ hệ thống quản trị shop ${template.storeBrandName}.`,
    soldCount: 18,
    stockCount: 50,
    specs:
      row.specs && typeof row.specs === 'object' && Object.keys(row.specs).length > 0
        ? row.specs
        : undefined,
    wholesaleTiers,
    rating: 5.0,
    reviewCount: 6,
    badgeText: 'Shop mới đăng',
  };
}

/**
 * Compresses an uploaded image file to WebP format on the client via HTMLCanvasElement.
 * Validates MIME type and raw file size (<= 10MB) before processing.
 */
export async function compressImageToWebP(
  file: File,
  maxDimension = 1200,
  quality = 0.82,
): Promise<Blob> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn tệp hình ảnh hợp lệ (JPG, PNG, WebP...).');
  }

  const MAX_BYTES = 10 * 1024 * 1024;
  if (file.size > MAX_BYTES) {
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

    const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
    const targetWidth = Math.max(1, Math.round(img.width * scale));
    const targetHeight = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Trình duyệt không hỗ trợ nén ảnh Canvas.');
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), 'image/webp', quality);
    });

    if (!blob) {
      // Fallback to JPEG if browser cannot encode WebP
      const jpegBlob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((result) => resolve(result), 'image/jpeg', quality);
      });
      if (!jpegBlob) {
        throw new Error('Không thể nén ảnh trước khi tải lên.');
      }
      return jpegBlob;
    }

    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Uploads a compressed WebP image to the public `product-images` Supabase Storage bucket.
 */
export async function uploadProductImageToSupabase(
  file: File,
  userId: string,
): Promise<string> {
  const compressedBlob = await compressImageToWebP(file);
  const ext = compressedBlob.type === 'image/webp' ? 'webp' : 'jpg';
  const rand = Math.random().toString(36).slice(2, 8);
  const safeUserFolder = userId.replace(/[^a-zA-Z0-9_-]/g, '');
  const filePath = `${safeUserFolder}/${Date.now()}-${rand}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('product-images')
    .upload(filePath, compressedBlob, {
      contentType: compressedBlob.type,
      cacheControl: '3600',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      `Tải ảnh lên thất bại: ${uploadError.message}. Bạn có thể dán link ảnh trực tiếp ở ô bên dưới.`,
    );
  }

  const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('Không lấy được đường dẫn ảnh sau khi tải lên.');
  }

  return data.publicUrl;
}

/**
 * Uploads a user avatar to Supabase Storage `product-images` bucket (`avatars/` folder),
 * with automatic fallback to a compact compressed Data URL if Storage upload is blocked by RLS.
 */
export async function uploadAvatarWithFallback(
  file: File,
  userId: string,
  compressToDataUrl: (file: File) => Promise<string>,
): Promise<{ url: string; storageMode: 'supabase' | 'embedded' }> {
  try {
    const compressedBlob = await compressImageToWebP(file, 480, 0.84);
    const ext = compressedBlob.type === 'image/webp' ? 'webp' : 'jpg';
    const rand = Math.random().toString(36).slice(2, 8);
    const safeUserFolder = userId.replace(/[^a-zA-Z0-9_-]/g, '');
    const filePath = `avatars/${safeUserFolder}/${Date.now()}-${rand}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, compressedBlob, {
        contentType: compressedBlob.type,
        cacheControl: '3600',
        upsert: true,
      });

    if (!uploadError) {
      const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
      if (data?.publicUrl) {
        return { url: data.publicUrl, storageMode: 'supabase' };
      }
    }
  } catch {
    // Fall through to compact embedded Data URL so avatar saving never fails
  }

  const embeddedUrl = await compressToDataUrl(file);
  return { url: embeddedUrl, storageMode: 'embedded' };
}

/**
 * Translates common Supabase Auth API errors into clear, friendly Vietnamese.
 */
export function translateAuthError(rawMessage: string | undefined): string {
  const msg = (rawMessage ?? '').toLowerCase();

  if (msg.includes('invalid login credentials') || msg.includes('invalid credentials')) {
    return 'Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.';
  }
  if (
    msg.includes('user already registered') ||
    msg.includes('already been registered') ||
    msg.includes('already exists')
  ) {
    return 'Email này đã được đăng ký tài khoản. Vui lòng chuyển sang tab Đăng nhập.';
  }
  if (msg.includes('password should be at least') || msg.includes('at least 6')) {
    return 'Mật khẩu phải có tối thiểu 6 ký tự.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Tài khoản chưa được xác nhận email. Vui lòng kiểm tra hộp thư (kể cả mục Spam) và bấm liên kết xác nhận.';
  }
  if (msg.includes('invalid email') || msg.includes('unable to validate email')) {
    return 'Địa chỉ email chưa đúng định dạng hợp lệ.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Bạn thao tác quá nhanh. Vui lòng đợi khoảng 1 phút rồi thử lại.';
  }
  if (msg.includes('missing oauth secret')) {
    return 'Bạn đã bật Google trên Supabase nhưng còn thiếu Client ID và Client Secret từ Google Cloud. Hãy điền đủ 2 mã này trong Supabase → Authentication → Providers → Google (hoặc đăng nhập bằng Email bên dưới).';
  }
  if (msg.includes('provider is not enabled') || msg.includes('unsupported provider')) {
    return 'Đăng nhập Google chưa được cấu hình đầy đủ trên Supabase. Bạn hãy dùng Email & Mật khẩu bên dưới nhé.';
  }
  if (msg.includes('network') || msg.includes('failed to fetch')) {
    return 'Không thể kết nối máy chủ xác thực. Vui lòng kiểm tra đường truyền mạng.';
  }

  return rawMessage || 'Có lỗi xảy ra khi xác thực tài khoản. Vui lòng thử lại.';
}
