import { useState } from 'react';
import {
  Check,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Wrench,
  Flame,
  CalendarClock,
  MessageCircle,
  QrCode,
  ExternalLink,
} from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { SectionHeader } from './SectionHeader';
import { useSiteSettings } from '../config/siteConfig';

export type BillingCycle = '1m' | '6m' | '1y';

interface PricingSectionProps {
  onSelectPackage: (needValue: string, prefillNote?: string) => void;
  onOpenPaymentUpgrade?: (
    tier: 'pro' | 'svip' | 'ssvip',
    cycle: BillingCycle,
    method?: 'zalo' | 'bank',
  ) => void;
}

const CYCLE_OPTIONS: Array<{
  id: BillingCycle;
  label: string;
  mobileLabel: string;
  badge?: string;
}> = [
  { id: '1m', label: '1 tháng', mobileLabel: '1 tháng' },
  { id: '6m', label: '6 tháng', mobileLabel: '6 tháng', badge: 'Tiết kiệm' },
  { id: '1y', label: '1 năm', mobileLabel: '1 năm', badge: 'Hời nhất + Tên miền' },
];

export function PricingSection({
  onSelectPackage,
  onOpenPaymentUpgrade,
}: PricingSectionProps) {
  const { brand, promo, promoActive } = useSiteSettings();
  // Default to 6 months so all 4 tiers show clear pricing immediately on load
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('6m');
  const [mobilePlanIdx, setMobilePlanIdx] = useState<number>(1); // Default to featured Pro plan

  const proPriceMeta = {
    '1m': {
      price: `${promo.regularProPrice.toLocaleString('vi-VN')}đ`,
      unit: '/ tháng',
      original: null as string | null,
      note: 'Chỉ ~5.000đ/ngày · Gia hạn thủ công từng kỳ, không ràng buộc',
      formSummary: promoActive
        ? `Chu kỳ 1 tháng (${promo.regularProPrice.toLocaleString('vi-VN')}đ/tháng · Suất Tiên Phong ${promo.promoPrice.toLocaleString('vi-VN')}đ tháng đầu)`
        : `Chu kỳ 1 tháng (${promo.regularProPrice.toLocaleString('vi-VN')}đ/tháng)`,
      mobileTab: `${Math.round(promo.regularProPrice / 1000)}K`,
    },
    '6m': {
      price: '790.000đ',
      unit: '/ 6 tháng',
      original: '894.000đ',
      note: 'Chỉ ~132.000đ/tháng · Tiết kiệm 104.000đ',
      formSummary: 'Chu kỳ 6 tháng (790.000đ / 6 tháng — Tiết kiệm 104.000đ)',
      mobileTab: '790K',
    },
    '1y': {
      price: '1.490.000đ',
      unit: '/ năm',
      original: '1.788.000đ',
      note: 'Tặng miễn phí tên miền .com năm đầu (gia hạn năm 2 theo giá gốc nhà cung cấp)',
      formSummary: 'Chu kỳ 1 năm (1.490.000đ / năm — Tặng tên miền .com năm đầu)',
      mobileTab: '1,49Tr',
    },
  }[billingCycle];

  const growthPriceMeta = {
    '1m': {
      price: '249.000đ',
      unit: '/ tháng',
      original: null as string | null,
      note: 'Linh hoạt theo tháng · Mở khóa toàn bộ tính năng chuyên sâu',
      formSummary: 'Chu kỳ 1 tháng (249.000đ / tháng)',
      mobileTab: '249K',
    },
    '6m': {
      price: '1.290.000đ',
      unit: '/ 6 tháng',
      original: '1.494.000đ',
      note: 'Chỉ ~215.000đ/tháng · Tiết kiệm 204.000đ + Hỗ trợ 50% tên miền',
      formSummary: 'Chu kỳ 6 tháng (1.290.000đ / 6 tháng — Hỗ trợ 50% tên miền)',
      mobileTab: '1,29Tr',
    },
    '1y': {
      price: '2.390.000đ',
      unit: '/ năm',
      original: '2.988.000đ',
      note: 'Chỉ ~199.000đ/tháng · Tiết kiệm 598.000đ + Tặng tên miền .com năm đầu',
      formSummary: 'Chu kỳ 1 năm (2.390.000đ / năm — Tặng tên miền .com năm đầu)',
      mobileTab: '2,39Tr',
    },
  }[billingCycle];

  const enterprisePriceMeta = {
    '1m': {
      price: null as string | null,
      unit: '',
      original: null as string | null,
      note: 'Từ 2.390.000đ / 6 tháng (bao trọn thiết kế riêng & tên miền)',
      formSummary: 'Chu kỳ 6 tháng (2.390.000đ / 6 tháng — Bao trọn thiết kế riêng & tên miền .com)',
      mobileTab: 'Từ 6T',
    },
    '6m': {
      price: '2.390.000đ',
      unit: '/ 6 tháng',
      original: null as string | null,
      note: 'Chỉ ~398.000đ/tháng · Bao trọn tên miền .com',
      formSummary: 'Chu kỳ 6 tháng (2.390.000đ / 6 tháng — Bao trọn tên miền .com)',
      mobileTab: '2,39Tr',
    },
    '1y': {
      price: '3.990.000đ',
      unit: '/ năm',
      original: '4.780.000đ',
      note: 'Chỉ ~332.000đ/tháng · Tiết kiệm 790.000đ + Bao trọn tên miền .com hoặc .vn',
      formSummary: 'Chu kỳ 1 năm (3.990.000đ / năm — Bao trọn tên miền .com hoặc .vn)',
      mobileTab: '3,99Tr',
    },
  }[billingCycle];

  const mobilePlanTabs = [
    { id: 0, shortLabel: '0đ', subLabel: 'Free' },
    { id: 1, shortLabel: proPriceMeta.mobileTab, subLabel: 'Pro' },
    { id: 2, shortLabel: growthPriceMeta.mobileTab, subLabel: 'SVIP' },
    { id: 3, shortLabel: enterprisePriceMeta.mobileTab, subLabel: 'SSVIP' },
  ] as const;

  const tier0Card = (
    <div className="surface-card h-full rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base sm:text-[17px] font-bold text-[#141A17] leading-snug">
            Hạng Free (Khởi Đầu)
          </h3>
          <span className="text-[11px] font-semibold text-[#14532D] bg-[#ECFDF5] border border-[#166534]/20 px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
            3 mẫu cơ bản 0đ
          </span>
        </div>
        <p className="mt-2 text-xs text-[#4A5550] leading-relaxed">
          Dùng ngay 3 mẫu cơ bản (F1–F3) và chạy thử tương tác miễn phí trọn bộ 14 mẫu.
        </p>

        <div className="mt-4 pb-4 border-b border-[#EAE2D7]">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-2xl sm:text-[2rem] font-bold tracking-tight text-[#14532D] tabular-nums">
              0đ
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-[#14532D]">
            Miễn phí · Không cần thẻ
          </p>
        </div>

        <ul className="mt-4 space-y-2 text-xs sm:text-[13px] text-[#2E3833]">
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span>Sử dụng 3 mẫu cơ bản: F1 (Portfolio), F2 (Gia sư), F3 (Menu nhỏ)</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span>Chạy thử Demo tương tác toàn bộ 14 mẫu thực tế</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span>
              Link phụ <span className="font-mono font-semibold text-[#141A17]">tenshop.{brand.subdomainSuffix}</span> + SSL
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span>Chốt tư vấn &amp; nhận đơn trực tiếp qua Zalo</span>
          </li>
        </ul>
      </div>

      <button
        type="button"
        onClick={() =>
          onSelectPackage(
            'Gói Khởi Đầu (Free · 0đ)',
            `Đăng ký Gói Khởi Đầu (Hạng Free 0đ — 3 mẫu cơ bản F1–F3) — Link phụ tenshop.${brand.subdomainSuffix}`,
          )
        }
        className="mt-5 sm:mt-7 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-xs"
      >
        <span>Bắt đầu miễn phí 0đ</span>
        <ArrowRight className="w-4 h-4 shrink-0 text-[#FDE68A]" />
      </button>
    </div>
  );

  const tier1Card = (
    <div className="h-full p-[1.5px] rounded-2xl tier-frame-pro">
      <div className="h-full rounded-[14.5px] bg-white p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base sm:text-[17px] font-bold text-[#141A17] leading-snug">
              Hạng Pro (Tiêu Chuẩn)
            </h3>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#9F1239] bg-[#FFF5F5] border border-[#E11D48]/30 px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
              <Sparkles className="w-3 h-3 text-[#BE123C]" />
              <span>Phổ biến · Pro</span>
            </span>
          </div>
          <p className="mt-2 text-xs text-[#4A5550] leading-relaxed">
            Mở khóa toàn bộ 14 mẫu (gồm Flagship P6 &amp; P7), giỏ hàng &amp; VietQR 0% phí sàn.
          </p>

          <div className="mt-4 pb-4 border-b border-rose-100">
            <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
              <span className="text-2xl sm:text-[1.85rem] font-bold tracking-tight text-[#9F1239]">
                {proPriceMeta.price}
              </span>
              <span className="text-xs sm:text-sm font-medium text-[#5C6661]">
                {proPriceMeta.unit}
              </span>
              {proPriceMeta.original && (
                <span className="text-xs text-[#8A837A] line-through">{proPriceMeta.original}</span>
              )}
            </div>
            <p className="mt-1 text-[11px] font-medium text-[#4A5550] tabular-nums">
              {proPriceMeta.note}
            </p>

            {/* Real Founding Shop Counter — auto-hides when 0 remaining or disabled */}
            {promoActive && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFF5F5] border border-[#E11D48]/30 text-[11px] font-semibold text-[#9F1239] tabular-nums">
                <Flame className="w-3.5 h-3.5 shrink-0 text-[#BE123C]" />
                <span>
                  Suất Shop Tiên Phong: Còn {promo.promoRemainingSlots}/{promo.promoTotalSlots} suất —{' '}
                  {promo.promoPrice.toLocaleString('vi-VN')}đ tháng đầu
                </span>
              </div>
            )}
          </div>

          <ul className="mt-4 space-y-2 text-xs sm:text-[13px] text-[#2E3833]">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#BE123C] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span>Mở khóa trọn bộ 14 mẫu gồm 9 mẫu Pro &amp; 2 mẫu Flagship P6, P7</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#BE123C] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span>Giỏ hàng &amp; VietQR tự động — 0% phí sàn</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#BE123C] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span>Kết nối tên miền riêng (Gói 1 năm tặng .com năm đầu, năm 2 gia hạn theo giá gốc)</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#BE123C] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span>Nhập sản phẩm hàng loạt bằng AI &amp; nén ảnh WebP tự động</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#BE123C] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span>Huy hiệu Ruby Minimal &amp; quản lý đơn hàng tập trung</span>
            </li>
          </ul>
        </div>

        <button
          type="button"
          onClick={() =>
            onOpenPaymentUpgrade
              ? onOpenPaymentUpgrade('pro', billingCycle, 'bank')
              : onSelectPackage(
                  'Gói Pro (Tiêu Chuẩn · 149k/tháng)',
                  `Đăng ký Hạng Pro (Tiêu Chuẩn) — ${proPriceMeta.formSummary}`,
                )
          }
          className="btn-shine mt-5 sm:mt-7 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#9F1239] hover:bg-[#881337] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-sm"
        >
          <span>Nâng hạng Pro ngay</span>
          <ArrowRight className="w-4 h-4 shrink-0 text-[#FDE68A]" />
        </button>
      </div>
    </div>
  );

  const tier2Card = (
    <div className="h-full p-[1.5px] rounded-2xl tier-frame-svip">
      <div className="h-full rounded-[14.5px] bg-white p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base sm:text-[17px] font-bold text-[#09090B] leading-snug">
              Hạng SVIP (Chuyên Ngành)
            </h3>
            <span className="text-[10px] sm:text-[11px] font-bold text-white bg-[#09090B] border border-zinc-700 px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
              Khung Đen · SVIP
            </span>
          </div>
          <p className="mt-2 text-xs text-[#4A5550] leading-relaxed">
            Cho shop ra đơn đều — khung Đen Tuyền sang gọn &amp; cài đặt A–Z.
          </p>

          <div className="mt-4 pb-4 border-b border-zinc-200">
            <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
              <span className="text-2xl sm:text-[1.85rem] font-bold tracking-tight text-[#09090B]">
                {growthPriceMeta.price}
              </span>
              <span className="text-xs sm:text-sm font-medium text-[#52525B]">
                {growthPriceMeta.unit}
              </span>
              {growthPriceMeta.original && (
                <span className="text-xs text-[#8A837A] line-through">
                  {growthPriceMeta.original}
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] font-medium text-[#4A5550] tabular-nums">
              {growthPriceMeta.note}
            </p>
          </div>

          <ul className="mt-4 space-y-2 text-xs sm:text-[13px] text-[#27272A]">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#09090B] shrink-0 mt-0.5" strokeWidth={2.5} />
              <span>Mọi quyền lợi Pro (mở P6 &amp; P7) + giá sỉ bậc, IMEI</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#09090B] shrink-0 mt-0.5" strokeWidth={2.5} />
              <span>Hạ tầng tối ưu &amp; sao lưu tự động 24/7</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#09090B] shrink-0 mt-0.5" strokeWidth={2.5} />
              <span>Làm trọn gói A–Z &amp; nhập sẵn 20 sản phẩm</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#09090B] shrink-0 mt-0.5" strokeWidth={2.5} />
              <span>Tặng tên miền .com (1 năm) / hỗ trợ 50% (6T)</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#09090B] shrink-0 mt-0.5" strokeWidth={2.5} />
              <span>Khung hồ sơ &amp; huy hiệu Đen Tuyền Obsidian cao cấp</span>
            </li>
          </ul>
        </div>

        <button
          type="button"
          onClick={() =>
            onOpenPaymentUpgrade
              ? onOpenPaymentUpgrade('svip', billingCycle, 'bank')
              : onSelectPackage(
                  'Gói SVIP (Chuyên Ngành · 249k/tháng)',
                  `Đăng ký Hạng SVIP (Chuyên Ngành) — ${growthPriceMeta.formSummary}`,
                )
          }
          className="mt-5 sm:mt-7 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#09090B] hover:bg-[#1C1C22] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-sm"
        >
          <span>Nâng hạng SVIP</span>
          <ArrowRight className="w-4 h-4 shrink-0 text-zinc-300" />
        </button>
      </div>
    </div>
  );

  const tier3Card = (
    <div className="h-full p-[2.5px] rounded-2xl tier-frame-ssvip">
      <div className="h-full rounded-[13.5px] bg-gradient-to-b from-[#0C0B09] via-[#13100A] to-[#09090B] text-white p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base sm:text-[17px] font-bold text-[#FEF3C7] leading-snug">
              Hạng SSVIP (Doanh Nghiệp)
            </h3>
            <span className="text-[10px] sm:text-[11px] font-bold text-[#09090B] bg-gradient-to-r from-[#FDE68A] via-[#D4A03E] to-[#F6D365] px-2 py-0.5 rounded-md whitespace-nowrap shrink-0 shadow-xs">
              Gold · Đen SSVIP
            </span>
          </div>
          <p className="mt-2 text-xs text-zinc-300 leading-relaxed">
            Thiết kế thương hiệu riêng — khung Đen Vàng Gold đẳng cấp &amp; chịu tải lớn.
          </p>

          <div className="mt-4 pb-4 border-b border-[#D4A03E]/25">
            {billingCycle === '1m' ? (
              <div className="rounded-xl bg-white/5 border border-[#D4A03E]/40 p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#FDE68A]">
                  <CalendarClock className="w-4 h-4 text-[#D4A03E] shrink-0" />
                  <span>Áp dụng từ chu kỳ 6 tháng</span>
                </div>
                <p className="text-[11px] text-zinc-300">
                  Từ <strong className="text-[#FDE68A] tabular-nums">2.390.000đ / 6 tháng</strong>
                </p>
                <button
                  type="button"
                  onClick={() => setBillingCycle('6m')}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#FDE68A] underline underline-offset-2 cursor-pointer"
                >
                  <span>Xem gói 6 tháng</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
                  <span className="text-2xl sm:text-[1.85rem] font-bold tracking-tight bg-gradient-to-r from-[#FEF3C7] via-[#FDE68A] to-[#D4A03E] bg-clip-text text-transparent">
                    {enterprisePriceMeta.price}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-zinc-400">
                    {enterprisePriceMeta.unit}
                  </span>
                  {enterprisePriceMeta.original && (
                    <span className="text-xs text-zinc-500 line-through">
                      {enterprisePriceMeta.original}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[11px] font-medium text-zinc-400 tabular-nums">
                  {enterprisePriceMeta.note}
                </p>
              </>
            )}
          </div>

          <ul className="mt-4 space-y-2 text-xs sm:text-[13px] text-zinc-200">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#FDE68A] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span>Tùy chỉnh giao diện riêng đến khi ưng ý</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#FDE68A] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span>Server chịu tải cao (Ads, Livestream, Flash Sale)</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#FDE68A] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span>Bao trọn tên miền riêng (.com / .vn) &amp; nhập 30 SP</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#FDE68A] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span>Kỹ thuật viên đồng hành 1:1 qua Zalo / Hotline</span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#FDE68A] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span>Khung hồ sơ &amp; huy hiệu Đen + Vàng Gold sang trọng</span>
            </li>
          </ul>
        </div>

        <button
          type="button"
          onClick={() =>
            onOpenPaymentUpgrade
              ? onOpenPaymentUpgrade('ssvip', billingCycle === '1m' ? '6m' : billingCycle, 'bank')
              : onSelectPackage(
                  'Gói SSVIP (Doanh Nghiệp · Từ 6 tháng)',
                  `Tư vấn Hạng SSVIP (Doanh Nghiệp) — ${enterprisePriceMeta.formSummary}`,
                )
          }
          className="btn-shine mt-5 sm:mt-7 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4A03E] via-[#FDE68A] to-[#C6922D] hover:brightness-105 text-[#09090B] text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-[0_10px_28px_-10px_rgba(212,160,62,0.55)]"
        >
          <span>Nâng hạng SSVIP</span>
          <ArrowRight className="w-4 h-4 shrink-0 text-[#09090B]" />
        </button>
      </div>
    </div>
  );

  const mobilePlanCards = [tier0Card, tier1Card, tier2Card, tier3Card];

  return (
    <section
      id="bang-gia"
      className="section-band-light scroll-mt-14 pt-11 pb-24 sm:pt-24 sm:pb-28 lg:pt-32 lg:pb-32"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SectionHeader
            index="04"
            label="Bảng giá minh bạch"
            title={
              <>
                Từ 0đ trải nghiệm —{' '}
                <span className="font-holiday-serif italic holiday-text-gradient">
                  Gói Pro 149k/tháng
                </span>
              </>
            }
            description="Chọn chu kỳ 1 tháng, 6 tháng hoặc 1 năm để xem ngay mức tiết kiệm & tặng tên miền."
          />

          {/* 3-Cycle Segmented Selector: 1 tháng | 6 tháng (Mặc định) | 1 năm */}
          <div className="mt-6 sm:mt-8 flex justify-start sm:justify-center">
            <div
              role="group"
              aria-label="Chọn chu kỳ thanh toán 1 tháng, 6 tháng hoặc 1 năm"
              className="grid grid-cols-3 sm:inline-flex items-center p-1 sm:p-1.5 rounded-2xl bg-white border border-[#E5DDD2] shadow-xs w-full sm:w-auto gap-1"
            >
              {CYCLE_OPTIONS.map((opt) => {
                const active = billingCycle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setBillingCycle(opt.id)}
                    aria-pressed={active}
                    className={`min-h-[42px] sm:min-h-[46px] px-2 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 ${
                      active
                        ? 'bg-[#0F291E] text-[#FDE68A] shadow-sm'
                        : 'text-[#4A5550] hover:text-[#141A17] hover:bg-[#FBF9F5]'
                    }`}
                  >
                    <span className="whitespace-nowrap">{opt.label}</span>
                    {opt.badge && (
                      <span
                        className={`text-[9px] sm:text-[11px] font-semibold px-1.5 py-0.5 rounded-md whitespace-nowrap leading-tight ${
                          active
                            ? 'bg-white/15 text-emerald-200'
                            : opt.id === '1y'
                              ? 'bg-[#FEF2F2] text-[#991B1B]'
                              : 'bg-[#ECFDF5] text-[#166534]'
                        }`}
                      >
                        {opt.id === '1y' ? (
                          <>
                            <span className="sm:hidden">Hời nhất</span>
                            <span className="hidden sm:inline">Hời nhất + Tặng tên miền</span>
                          </>
                        ) : (
                          opt.badge
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* MOBILE: Interactive 4-Plan Tab Switcher */}
        <div className="mt-5 md:hidden space-y-3">
          <div
            role="tablist"
            aria-label="Chọn gói dịch vụ để xem chi tiết"
            className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white border border-[#E5DDD2] shadow-2xs"
          >
            {mobilePlanTabs.map((tab) => {
              const active = mobilePlanIdx === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMobilePlanIdx(tab.id)}
                  className={`py-2 px-1 rounded-lg text-center transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0F291E] text-white shadow-xs'
                      : 'text-[#4A5550] hover:text-[#141A17]'
                  }`}
                >
                  <p className="text-[11px] font-bold tabular-nums leading-none">
                    {tab.shortLabel}
                  </p>
                  <p
                    className={`text-[9px] mt-1 font-medium truncate ${
                      active ? 'text-[#FDE68A]' : 'text-[#5C6661]'
                    }`}
                  >
                    {tab.subLabel}
                  </p>
                </button>
              );
            })}
          </div>

          <div key={`${mobilePlanIdx}-${billingCycle}`} className="animate-panel-enter">
            {mobilePlanCards[mobilePlanIdx]}
          </div>
        </div>

        {/* DESKTOP: Full 4 Subscription Pricing Cards */}
        <div className="hidden md:grid mt-10 xl:mt-12 md:grid-cols-2 xl:grid-cols-4 gap-5 lg:gap-6 items-stretch">
          <ScrollReveal delay={0}>{tier0Card}</ScrollReveal>
          <ScrollReveal delay={70}>{tier1Card}</ScrollReveal>
          <ScrollReveal delay={140}>{tier2Card}</ScrollReveal>
          <ScrollReveal delay={210}>{tier3Card}</ScrollReveal>
        </div>

        {/* 2 Clear Payment Methods Guide: Zalo Direct vs Direct Bank Transfer (VietQR) */}
        <ScrollReveal delay={80}>
          <div className="mt-7 sm:mt-10 rounded-2xl bg-[#FCF9F4] border border-[#E5DDD2] p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAE2D7]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#991B1B]">
                  Hướng dẫn thanh toán nâng hạng Pro · SVIP · SSVIP
                </p>
                <h3 className="text-base sm:text-lg font-bold text-[#141A17] mt-0.5">
                  2 cách thanh toán nhanh &amp; minh bạch
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#14532D]">
                Admin duyệt kích hoạt hạng trong 5–15 phút
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Method 1: Zalo */}
              <div className="rounded-2xl bg-white border border-[#E5DDD2] p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#0068FF] text-white inline-flex items-center justify-center shrink-0">
                      <MessageCircle className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#141A17]">
                        Cách 1: Thanh toán qua Zalo trực tiếp
                      </p>
                      <p className="text-xs text-[#5C6661]">
                        Zalo kỹ thuật: <strong className="font-mono text-[#0068FF]">{brand.hotlineDisplay}</strong>
                      </p>
                    </div>
                  </div>
                  <ol className="space-y-1.5 text-xs text-[#4A5550] leading-relaxed list-decimal list-inside">
                    <li>Nhắn Zalo <strong>{brand.hotlineDisplay}</strong> kèm email tài khoản &amp; gói Pro / SVIP / SSVIP.</li>
                    <li>Nhận tư vấn 1:1, xác nhận ưu đãi tháng đầu &amp; nhận thông tin thanh toán.</li>
                    <li>Admin kích hoạt hạng tài khoản ngay sau khi xác nhận giao dịch.</li>
                  </ol>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={brand.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0068FF] hover:bg-blue-700 text-white text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    <span>Nhắn Zalo ngay</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {onOpenPaymentUpgrade && (
                    <button
                      type="button"
                      onClick={() => onOpenPaymentUpgrade('pro', billingCycle, 'zalo')}
                      className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5EFE6] hover:bg-[#EAE1D3] text-[#141A17] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Tạo tin nhắn mẫu</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Method 2: Direct Bank Transfer on Web */}
              <div className="rounded-2xl bg-white border border-[#E5DDD2] p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#0F291E] text-[#FDE68A] inline-flex items-center justify-center shrink-0">
                      <QrCode className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#141A17]">
                        Cách 2: Chuyển khoản trực tiếp trên Web
                      </p>
                      <p className="text-xs text-[#5C6661]">
                        Quét mã VietQR tự động điền số tiền &amp; nội dung
                      </p>
                    </div>
                  </div>
                  <ol className="space-y-1.5 text-xs text-[#4A5550] leading-relaxed list-decimal list-inside">
                    <li>Chọn hạng <strong>Pro / SVIP / SSVIP</strong> &amp; chu kỳ thanh toán ngay trên web.</li>
                    <li>Quét mã <strong>VietQR</strong> hoặc sao chép số tài khoản, nội dung chuyển khoản chuẩn.</li>
                    <li>Bấm <strong>“Tôi đã chuyển khoản”</strong> — phiếu gửi thẳng về trang Admin duyệt ngay.</li>
                  </ol>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onOpenPaymentUpgrade
                      ? onOpenPaymentUpgrade('pro', billingCycle, 'bank')
                      : onSelectPackage(
                          'Gói Pro (Tiêu Chuẩn · 149k/tháng)',
                          'Yêu cầu chuyển khoản trực tiếp VietQR trên Web',
                        )
                  }
                  className="btn-shine w-full min-h-[40px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <QrCode className="w-4 h-4 text-[#FDE68A]" />
                  <span>Mở mã QR chuyển khoản trên Web</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FDE68A]" />
                </button>
              </div>
            </div>

            {/* Prominent Non-Recurring Payment Trust Guarantee right under VietQR */}
            <div className="rounded-xl bg-[#F4F8F5] border border-[#166534]/25 px-4 py-3 flex items-start gap-2.5 text-xs text-[#14532D]">
              <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
              <p className="leading-relaxed font-medium">
                <strong>Cam kết minh bạch:</strong> Thanh toán thủ công từng kỳ qua VietQR — Không
                lưu thẻ, không tự động trừ tiền. Hoàn tiền 100% trong 7 ngày nếu có lỗi kỹ thuật từ{' '}
                {brand.brandName}.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Clean Secondary Strip: Rescue & Fix Existing Website */}
        <ScrollReveal delay={100}>
          <div className="mt-5 sm:mt-7 rounded-2xl bg-white border border-[#E5DDD2] p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 shadow-2xs">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FDF6E7] border border-[#E5C687] text-[#991B1B] inline-flex items-center justify-center shrink-0 mt-0.5">
                <Wrench className="w-4 h-4 sm:w-5 sm:h-5" />
              </span>
              <div>
                <p className="text-xs sm:text-base font-bold text-[#141A17] leading-snug">
                  Web cũ bị lỗi hoặc tải chậm?{' '}
                  <span className="text-[#991B1B] tabular-nums">
                    Cứu hộ &amp; sửa web từ 300.000đ
                  </span>
                </p>
                <p className="text-[11px] sm:text-sm text-[#4A5550] mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>Sửa vỡ khung mobile, tăng tốc 4G, gắn VietQR/Zalo.</span>
                  <span className="inline-flex items-center gap-1 text-[#14532D] font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Kiểm tra &amp; báo giá miễn phí
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onSelectPackage(
                  'Sửa web cũ',
                  'Cần kiểm tra & báo giá cứu hộ / sửa web cũ (từ 300.000đ)',
                )
              }
              className="min-h-[40px] sm:min-h-[44px] inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Gửi link kiểm tra</span>
              <ArrowRight className="w-4 h-4 text-[#FDE68A]" />
            </button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
