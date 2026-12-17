import { useState } from 'react';
import { Check, ArrowRight, Sparkles, ShieldCheck, Wrench, Flame, CalendarClock } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { SectionHeader } from './SectionHeader';

export type BillingCycle = '1m' | '6m' | '1y';

interface PricingSectionProps {
  onSelectPackage: (needValue: string, prefillNote?: string) => void;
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

export function PricingSection({ onSelectPackage }: PricingSectionProps) {
  // Default to 6 months so all 4 tiers show clear pricing immediately on load
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('6m');
  const [mobilePlanIdx, setMobilePlanIdx] = useState<number>(1); // Default to featured Pro plan

  const proPriceMeta = {
    '1m': {
      price: '149.000đ',
      unit: '/ tháng',
      original: null as string | null,
      note: 'Chỉ ~5.000đ/ngày · Trải nghiệm trọn vẹn dịch vụ, không ràng buộc',
      formSummary: 'Chu kỳ 1 tháng (149.000đ/tháng · Ưu đãi mở bán 50.000đ tháng đầu)',
      mobileTab: '149K',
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
      note: 'Chỉ ~124.000đ/tháng · Tiết kiệm 298.000đ + Tặng tên miền .com năm đầu',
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
    { id: 0, shortLabel: '0đ', subLabel: 'Khởi Đầu' },
    { id: 1, shortLabel: proPriceMeta.mobileTab, subLabel: 'Pro' },
    { id: 2, shortLabel: growthPriceMeta.mobileTab, subLabel: 'Chuyên Ngành' },
    { id: 3, shortLabel: enterprisePriceMeta.mobileTab, subLabel: 'Doanh Nghiệp' },
  ] as const;

  const tier0Card = (
    <div className="surface-card h-full rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base sm:text-[17px] font-bold text-[#141A17] leading-snug">
            Khởi Đầu (Trải Nghiệm)
          </h3>
          <span className="text-[11px] font-semibold text-[#14532D] bg-[#ECFDF5] border border-[#166534]/20 px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
            Trải nghiệm thực tế
          </span>
        </div>
        <p className="mt-2 text-xs sm:text-[13px] text-[#4A5550] leading-[1.65]">
          Dành cho chủ shop muốn sở hữu ngay một trang trưng bày sản phẩm gọn đẹp để trải nghiệm
          thực tế và làm quen cách vận hành trước khi mở rộng.
        </p>

        <div className="mt-4 sm:mt-5 pb-4 sm:pb-5 border-b border-[#EAE2D7]">
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-2xl sm:text-[2rem] font-bold tracking-tight text-[#14532D] tabular-nums">
              0đ
            </span>
          </div>
          <p className="mt-1.5 text-xs font-medium text-[#14532D] leading-relaxed">
            Miễn phí trải nghiệm · Không cần thẻ ngân hàng
          </p>
        </div>

        <ul className="mt-4 sm:mt-5 space-y-2.5 text-xs sm:text-[13px] text-[#2E3833]">
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              Lựa chọn giao diện chuẩn đẹp trong{' '}
              <strong className="text-[#141A17]">bộ sưu tập mẫu Miễn phí</strong>
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              <strong className="text-[#141A17]">
                Hỗ trợ dựng giao diện cơ bản &amp; hướng dẫn chi tiết cách tự vận hành
              </strong>{' '}
              ngay trên điện thoại
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              Chạy sẵn trên đường dẫn phụ{' '}
              <span className="font-mono font-semibold text-[#141A17]">
                tenshop.webdepshop.vn
              </span>{' '}
              kèm bảo mật SSL{' '}
              <em className="not-italic text-[#6C7570]">(chưa bao gồm tên miền riêng)</em>
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              Phù hợp đăng sản phẩm mẫu trưng bày và nhận tin nhắn tư vấn trực tiếp qua Zalo
            </span>
          </li>
        </ul>
      </div>

      <button
        type="button"
        onClick={() =>
          onSelectPackage(
            'Gói Khởi Đầu (Trải Nghiệm 0đ)',
            'Đăng ký Gói Khởi Đầu (Trải Nghiệm 0đ) — Đường dẫn phụ tenshop.webdepshop.vn',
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
    <div className="h-full p-[2px] rounded-2xl holiday-border-gradient shadow-[0_24px_64px_-28px_rgba(153,27,27,0.34)]">
      <div className="h-full rounded-[14px] bg-white p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base sm:text-[17px] font-bold text-[#141A17] leading-snug">
              Tiêu Chuẩn (Pro)
            </h3>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#FDE68A] bg-gradient-to-r from-[#991B1B] to-[#7F1D1D] px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
              <Sparkles className="w-3 h-3" />
              <span>Dễ bắt đầu nhất</span>
            </span>
          </div>
          <p className="mt-2 text-xs sm:text-[13px] text-[#4A5550] leading-[1.65]">
            Mở khóa toàn bộ kho mẫu chuyên ngành và hệ thống lưu trữ dữ liệu bán hàng — lựa chọn gọn
            nhẹ nhất để vận hành shop online thực thụ.
          </p>

          <div className="mt-4 sm:mt-5 pb-4 sm:pb-5 border-b border-[#EAE2D7]">
            <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
              <span className="text-2xl sm:text-[1.85rem] font-bold tracking-tight text-[#991B1B]">
                {proPriceMeta.price}
              </span>
              <span className="text-xs sm:text-sm font-medium text-[#5C6661]">
                {proPriceMeta.unit}
              </span>
              {proPriceMeta.original && (
                <span className="text-xs text-[#8A837A] line-through">{proPriceMeta.original}</span>
              )}
            </div>
            <p className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#4A5550] tabular-nums leading-relaxed">
              {proPriceMeta.note}
            </p>

            {/* Opening Promo Banner */}
            <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FEF2F2] border border-[#991B1B]/25 text-[11px] font-semibold text-[#991B1B] leading-snug">
              <Flame className="w-3.5 h-3.5 shrink-0 text-[#DC2626]" />
              <span>Ưu đãi mở bán: 10 shop đầu tiên chỉ 50.000đ tháng đầu</span>
            </div>
          </div>

          <ul className="mt-4 sm:mt-5 space-y-2.5 text-xs sm:text-[13px] text-[#2E3833]">
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#991B1B] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span className="leading-[1.55]">
                <strong className="text-[#141A17]">
                  Tự do chọn không giới hạn toàn bộ kho giao diện
                </strong>{' '}
                của Web Store (Kho sỉ, Điện tử, Local Brand, Mỹ phẩm)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#991B1B] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span className="leading-[1.55]">
                <strong className="text-[#141A17]">Hỗ trợ kết nối tên miền riêng miễn phí</strong>{' '}
                <em className="not-italic text-[#5C6661]">
                  (Tặng luôn tên miền .com năm đầu khi chọn gói 1 năm)
                </em>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#991B1B] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span className="leading-[1.55]">
                <strong className="text-[#141A17]">
                  Tích hợp sẵn Database lưu trữ sản phẩm &amp; đơn hàng
                </strong>{' '}
                — Hạ tầng tiêu chuẩn vận hành mượt cho shop bán lẻ/sỉ lượng khách ổn định{' '}
                <em className="not-italic text-[#5C6661]">(phù hợp dưới 50 lượt truy cập cùng lúc)</em>
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#991B1B] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span className="leading-[1.55]">
                Bật sẵn giỏ hàng đặt không cần đăng nhập, mã{' '}
                <strong className="text-[#141A17]">VietQR tự động</strong> &amp; chốt đơn Zalo
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#991B1B] shrink-0 mt-0.5" strokeWidth={2.4} />
              <span className="leading-[1.55]">
                Tự do đăng sản phẩm, đổi giá và quản lý đơn ngay trên điện thoại
              </span>
            </li>
          </ul>
        </div>

        <button
          type="button"
          onClick={() =>
            onSelectPackage(
              'Gói Tiêu Chuẩn (Pro · 149k/tháng)',
              `Đăng ký Gói Tiêu Chuẩn (Pro) — ${proPriceMeta.formSummary}`,
            )
          }
          className="btn-shine mt-5 sm:mt-7 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer shadow-sm"
        >
          <span>Đăng ký gói Pro</span>
          <ArrowRight className="w-4 h-4 shrink-0 text-[#FDE68A]" />
        </button>
      </div>
    </div>
  );

  const tier2Card = (
    <div className="surface-card h-full rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base sm:text-[17px] font-bold text-[#141A17] leading-snug">
            Chuyên Ngành (Tăng Trưởng)
          </h3>
          <span className="text-[11px] font-semibold text-[#991B1B] bg-[#FDF6E7] border border-[#E5C687] px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
            Bán hàng chuyên sâu
          </span>
        </div>
        <p className="mt-2 text-xs sm:text-[13px] text-[#4A5550] leading-[1.65]">
          Tối ưu riêng cho shop đang ra đơn đều mỗi ngày, cần tính năng đặc thù theo ngành hàng và
          đội kỹ thuật làm trọn gói để tiết kiệm thời gian.
        </p>

        <div className="mt-4 sm:mt-5 pb-4 sm:pb-5 border-b border-[#EAE2D7]">
          <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
            <span className="text-2xl sm:text-[1.85rem] font-bold tracking-tight text-[#141A17]">
              {growthPriceMeta.price}
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#5C6661]">
              {growthPriceMeta.unit}
            </span>
            {growthPriceMeta.original && (
              <span className="text-xs text-[#8A837A] line-through">
                {growthPriceMeta.original}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#4A5550] tabular-nums leading-relaxed">
            {growthPriceMeta.note}
          </p>
        </div>

        <ul className="mt-4 sm:mt-5 space-y-2.5 text-xs sm:text-[13px] text-[#2E3833]">
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              Toàn bộ quyền lợi gói Tiêu Chuẩn +{' '}
              <strong className="text-[#141A17]">mở khóa tính năng chuyên ngành</strong> (bảng giá
              sỉ theo bậc, tra cứu bảo hành IMEI, gợi ý combo tiết kiệm)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              <strong className="text-[#141A17]">Hạ tầng dữ liệu tối ưu &amp; sao lưu định kỳ</strong>
              , đảm bảo web vận hành ổn định 24/7
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              <strong className="text-[#141A17]">
                Làm trọn gói A–Z &amp; nhập sẵn 20 sản phẩm đầu tiên
              </strong>{' '}
              <em className="not-italic text-[#5C6661]">(áp dụng chu kỳ từ 6 tháng)</em>
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              <strong className="text-[#141A17]">Tặng tên miền .com năm đầu</strong> ở gói 1 năm{' '}
              <em className="not-italic text-[#5C6661]">(hỗ trợ 50% phí tên miền ở gói 6 tháng)</em>
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              Hỗ trợ xuất toàn bộ dữ liệu sản phẩm/đơn hàng ra Excel bất cứ lúc nào &amp; ưu tiên hỗ
              trợ qua Zalo
            </span>
          </li>
        </ul>
      </div>

      <button
        type="button"
        onClick={() =>
          onSelectPackage(
            'Gói Chuyên Ngành (Tăng Trưởng · 249k/tháng)',
            `Đăng ký Gói Chuyên Ngành (Tăng Trưởng) — ${growthPriceMeta.formSummary}`,
          )
        }
        className="mt-5 sm:mt-7 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
      >
        <span>Chọn gói Chuyên Ngành</span>
        <ArrowRight className="w-4 h-4 shrink-0 text-[#FDE68A]" />
      </button>
    </div>
  );

  const tier3Card = (
    <div className="surface-card h-full rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base sm:text-[17px] font-bold text-[#141A17] leading-snug">
            Doanh Nghiệp (Thương Hiệu Riêng)
          </h3>
          <span className="text-[10px] sm:text-[11px] font-semibold text-[#B7791F] bg-[#FDF6E7] border border-[#E5C687] px-2 py-0.5 rounded-md whitespace-nowrap shrink-0">
            Trọn gói cao cấp · Từ 6 tháng
          </span>
        </div>
        <p className="mt-2 text-xs sm:text-[13px] text-[#4A5550] leading-[1.65]">
          Dành cho Local Brand, chuỗi cửa hàng hoặc shop chạy Ads/Livestream đông khách cần giao
          diện mang dấu ấn riêng và hệ thống chịu tải mạnh.
        </p>

        <div className="mt-4 sm:mt-5 pb-4 sm:pb-5 border-b border-[#EAE2D7]">
          {billingCycle === '1m' ? (
            <div className="rounded-xl bg-[#FDF6E7] border border-[#E5C687] p-3 space-y-2">
              <div className="flex items-center gap-1.5 text-sm font-bold text-[#7C2D12]">
                <CalendarClock className="w-4 h-4 text-[#991B1B] shrink-0" />
                <span>Chỉ áp dụng từ 6 tháng</span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#5C4630] leading-relaxed">
                Từ <strong className="text-[#141A17] tabular-nums">2.390.000đ / 6 tháng</strong>{' '}
                (bao trọn thiết kế riêng &amp; tên miền)
              </p>
              <button
                type="button"
                onClick={() => setBillingCycle('6m')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#991B1B] hover:text-[#7F1D1D] underline underline-offset-2 cursor-pointer"
              >
                <span>Xem giá gói 6 tháng</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
                <span className="text-2xl sm:text-[1.85rem] font-bold tracking-tight text-[#141A17]">
                  {enterprisePriceMeta.price}
                </span>
                <span className="text-xs sm:text-sm font-medium text-[#5C6661]">
                  {enterprisePriceMeta.unit}
                </span>
                {enterprisePriceMeta.original && (
                  <span className="text-xs text-[#8A837A] line-through">
                    {enterprisePriceMeta.original}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-[11px] sm:text-xs font-medium text-[#4A5550] tabular-nums leading-relaxed">
                {enterprisePriceMeta.note}
              </p>
            </>
          )}
        </div>

        <ul className="mt-4 sm:mt-5 space-y-2.5 text-xs sm:text-[13px] text-[#2E3833]">
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#B7791F] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              <strong className="text-[#141A17]">
                Chỉnh sửa giao diện từng phần theo yêu cầu đến khi ưng ý
              </strong>{' '}
              (bảng màu, bố cục trang chủ, banner chiến dịch chuẩn nhận diện riêng)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#B7791F] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              <strong className="text-[#141A17]">Hạ tầng Database &amp; máy chủ chịu tải cao</strong>
              , phục vụ mượt cho doanh nghiệp có{' '}
              <strong className="text-[#141A17]">đông khách truy cập cùng lúc</strong> (chạy Ads,
              Livestream, Flash Sale)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#B7791F] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              <strong className="text-[#141A17]">Bao trọn tên miền riêng</strong> (.com ở gói 6
              tháng; tùy chọn .com hoặc .vn ở gói 1 năm)
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#B7791F] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              Nhập sẵn <strong className="text-[#141A17]">30 sản phẩm đầu tiên</strong> tối ưu tốc
              độ tải ảnh &amp; tùy biến thêm tính năng riêng theo quy trình shop
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-[#B7791F] shrink-0 mt-0.5" strokeWidth={2.4} />
            <span className="leading-[1.55]">
              Kỹ thuật viên đồng hành trực tiếp <strong className="text-[#141A17]">1:1 qua Zalo / Hotline</strong>{' '}
              suốt quá trình vận hành
            </span>
          </li>
        </ul>
      </div>

      <button
        type="button"
        onClick={() =>
          onSelectPackage(
            'Gói Doanh Nghiệp (Thương Hiệu Riêng · Từ 6 tháng)',
            `Tư vấn Gói Doanh Nghiệp (Thương Hiệu Riêng) — ${enterprisePriceMeta.formSummary}`,
          )
        }
        className="mt-5 sm:mt-7 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#FDF6E7] border border-[#D8CEBF] hover:border-[#CA9438] text-[#141A17] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
      >
        <span>Nhận tư vấn gói Doanh Nghiệp</span>
        <ArrowRight className="w-4 h-4 shrink-0 text-[#991B1B]" />
      </button>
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
            index="05"
            label="Bảng giá minh bạch"
            title={
              <>
                Bắt đầu 0đ trải nghiệm —{' '}
                <span className="font-holiday-serif italic holiday-text-gradient">
                  Linh hoạt từ 149k/tháng
                </span>
              </>
            }
            description="4 gói dịch vụ rõ ràng cho từng giai đoạn phát triển của shop — chọn chu kỳ 1 tháng, 6 tháng hoặc 1 năm để xem ngay mức tiết kiệm và ưu đãi tặng tên miền."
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
