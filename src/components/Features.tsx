import { useState } from 'react';
import {
  CheckCircle2,
  QrCode,
  MessageCircle,
  Smartphone,
  Zap,
  PackageCheck,
  ImageDown,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';
import { IMAGES } from '../data/templates';
import { SafeImage } from './SafeImage';
import { ScrollReveal } from './ScrollReveal';
import { SectionHeader } from './SectionHeader';

const UPLOAD_DEMO_ITEMS = [
  {
    id: 'linen',
    title: 'Set Blazer Linen Kem',
    price: '345.000đ',
    image: IMAGES.wholesaleLinen,
    rawSize: '3.2 MB',
    webpSize: '120 KB',
    savingPercent: '-96%',
    loadTime: '0.6s trên 4G',
  },
  {
    id: 'tech',
    title: 'ProPhone 14 Pro 256GB Tím Đậm',
    price: '21.490.000đ',
    image: IMAGES.techSmartphone,
    rawSize: '3.4 MB',
    webpSize: '135 KB',
    savingPercent: '-96%',
    loadTime: '0.6s trên 4G',
  },
  {
    id: 'serum',
    title: 'Serum Vitamin C 15% Sáng Da',
    price: '420.000đ',
    image: IMAGES.cosmeticSerum,
    rawSize: '2.6 MB',
    webpSize: '108 KB',
    savingPercent: '-95%',
    loadTime: '0.5s trên 4G',
  },
] as const;

const MOBILE_FEATURE_TABS = [
  { id: 0, code: '01', label: 'Đăng hàng 30s' },
  { id: 1, code: '02', label: 'Trọn gói A–Z' },
  { id: 2, code: '03', label: 'Quản lý ĐT' },
  { id: 3, code: '04', label: 'VietQR & Zalo' },
] as const;

export function Features() {
  const [mobileTab, setMobileTab] = useState<number>(0);
  const [selectedDemoIdx, setSelectedDemoIdx] = useState(0);
  const [demoPrice, setDemoPrice] = useState<'345.000' | '319.000'>('345.000');
  const [inStock, setInStock] = useState(true);

  const activeDemoItem = UPLOAD_DEMO_ITEMS[selectedDemoIdx];

  const card1Content = (
    <div className="surface-card h-full rounded-2xl p-4 sm:p-7 flex flex-col justify-between gap-4 sm:gap-5">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.04em] text-[#5C6660]">
          <Zap className="w-4 h-4 text-[#991B1B]" />
          <span>01 · Đăng hàng siêu tốc</span>
        </div>
        <h3 className="text-base sm:text-xl font-bold text-[#141A17] leading-snug">
          Đăng hàng trong 30 giây — Tự nén ảnh siêu nhẹ, tải mượt dưới 1s
        </h3>
        <p className="text-xs sm:text-[14.5px] text-[#4A5550] leading-[1.68]">
          Không cần biết kỹ thuật hay chỉnh ảnh rườm rà — chọn ảnh trực tiếp từ điện thoại, hệ thống
          tự tối ưu dung lượng WebP siêu nhẹ giúp khách mở web bằng 4G lướt mượt tức thì.
        </p>
      </div>

      {/* Interactive Real WebP Compression Pipeline Preview */}
      <div className="rounded-xl bg-[#FBF9F5] border border-[#E5DDD2] p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-semibold text-[#5C6660]">
            Quy trình nén ảnh WebP thực tế:
          </span>
          <div className="flex items-center gap-1">
            {UPLOAD_DEMO_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedDemoIdx(idx)}
                className={`px-2 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                  selectedDemoIdx === idx
                    ? 'bg-[#0F291E] text-white shadow-2xs'
                    : 'bg-white border border-[#E5DDD2] text-[#4A5550] hover:text-[#0F291E]'
                }`}
              >
                Mẫu {idx + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5 rounded-xl bg-white border border-[#E5DDD2] p-2.5 flex items-center gap-3 shadow-2xs">
            <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#F6F1EA] shrink-0">
              <SafeImage
                src={activeDemoItem.image}
                alt={activeDemoItem.title}
                className={`w-full h-full ${
                  activeDemoItem.id === 'tech' ? 'object-contain bg-white p-0.5' : 'object-cover'
                }`}
              />
            </div>
            <div className="min-w-0 flex-1 text-xs">
              <p className="font-semibold text-[#141A17] truncate">{activeDemoItem.title}</p>
              <p className="font-bold text-[#991B1B] tabular-nums mt-0.5">{activeDemoItem.price}</p>
              <p className="text-[10px] text-[#5C6660] font-mono mt-0.5">
                Tự tối ưu ngay trên trình duyệt
              </p>
            </div>
          </div>

          <div className="sm:col-span-7 rounded-xl bg-white border border-[#D4A03E]/45 p-3 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-[#14532D]">
                <ImageDown className="w-3.5 h-3.5" />
                <span>Tự nén WebP siêu nhẹ</span>
              </span>
              <span className="px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#166534] font-mono text-[10px] font-bold">
                Giảm {activeDemoItem.savingPercent}
              </span>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 text-[11px] bg-[#FBF9F5] rounded-lg px-2.5 py-2 border border-[#EFE8DE] tabular-nums text-center">
              <div>
                <p className="text-[9px] text-[#5C6660]">Ảnh gốc</p>
                <p className="font-mono font-semibold text-[#5C6660] line-through">
                  {activeDemoItem.rawSize}
                </p>
              </div>
              <ArrowRight className="w-3 h-3 text-[#991B1B] shrink-0" />
              <div>
                <p className="text-[9px] text-[#14532D] font-semibold">Tự nén WebP</p>
                <p className="font-mono font-bold text-[#141A17]">{activeDemoItem.webpSize}</p>
              </div>
              <ArrowRight className="w-3 h-3 text-[#991B1B] shrink-0" />
              <div>
                <p className="text-[9px] text-[#991B1B] font-semibold">Tải tức thì</p>
                <p className="font-mono font-bold text-[#991B1B]">{activeDemoItem.loadTime}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const card2Content = (
    <div className="surface-card h-full rounded-2xl p-4 sm:p-7 flex flex-col justify-between gap-4 sm:gap-5">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.04em] text-[#5C6660]">
          <PackageCheck className="w-4 h-4 text-[#B47B1A]" />
          <span>02 · Trọn gói A – Z</span>
        </div>
        <h3 className="text-base sm:text-xl font-bold text-[#141A17] leading-snug">
          Làm trọn gói từ A – Z — Bạn chỉ việc nhận web của riêng mình
        </h3>
        <p className="text-xs sm:text-[14.5px] text-[#4A5550] leading-[1.68]">
          Đội ngũ kỹ thuật xử lý toàn bộ khâu phức tạp từ tên miền, cấu hình giao diện, gắn thanh
          toán đến nhập sản phẩm mẫu. Bạn chỉ việc nhận web hoàn chỉnh và bán hàng.
        </p>
      </div>

      <div className="space-y-2.5">
        <div className="rounded-xl bg-[#FBF9F5] border border-[#E5DDD2] p-3.5 sm:p-4 space-y-1.5">
          {[
            'Thiết lập tên miền riêng & bảo mật SSL trọn gói',
            'Cài đặt giao diện chuẩn thương hiệu của riêng bạn',
            'Nhập sẵn sản phẩm mẫu, gắn VietQR & chốt đơn Zalo',
            'Bàn giao web hoàn chỉnh trong 48h — sẵn sàng bán ngay',
          ].map((task) => (
            <div
              key={task}
              className="flex items-center gap-2.5 py-1.5 border-b border-[#E5DDD2]/75 last:border-0"
            >
              <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" />
              <span className="text-xs sm:text-[13px] text-[#37423C] font-medium leading-snug">
                {task}
              </span>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-[#5C6660] leading-relaxed italic px-0.5">
          * Dịch vụ cài tên miền riêng &amp; nhập sẵn sản phẩm áp dụng trọn gói từ gói Chuyên Ngành
          / Doanh Nghiệp (từ 6 tháng).
        </p>
      </div>
    </div>
  );

  const card3Content = (
    <div className="surface-card h-full rounded-2xl p-4 sm:p-7 flex flex-col justify-between gap-4 sm:gap-5">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.04em] text-[#5C6660]">
          <Smartphone className="w-4 h-4 text-[#166534]" />
          <span>03 · Quản trị di động</span>
        </div>
        <h3 className="text-base sm:text-xl font-bold text-[#141A17] leading-snug">
          Quản lý web ngay trên điện thoại tiện lợi
        </h3>
        <p className="text-xs sm:text-[14.5px] text-[#4A5550] leading-[1.68]">
          Không cần mở máy tính rườm rà — theo dõi đơn hàng mới, đổi giá, thêm sản phẩm hay bật tắt
          tồn kho trực tiếp ngay trên điện thoại mọi lúc mọi nơi.
        </p>
      </div>

      <div className="rounded-xl bg-[#FBF9F5] border border-[#E5DDD2] p-3.5 sm:p-4 space-y-3">
        <div className="flex items-center justify-between text-[11px] sm:text-xs text-[#5C6660] pb-2 border-b border-[#E5DDD2]/75 tabular-nums">
          <span className="font-semibold text-[#2E3833]">Bảng điều khiển điện thoại</span>
          <span className="font-semibold text-[#166534]">12 đơn mới hôm nay</span>
        </div>

        <div className="flex items-center gap-3 p-2.5 rounded-lg bg-white border border-[#E5DDD2] shadow-2xs">
          <div className="w-11 h-12 rounded-md overflow-hidden bg-[#F6F1EA] shrink-0">
            <SafeImage
              src={IMAGES.wholesaleLinen}
              alt="Set Blazer Linen"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="text-xs sm:text-sm font-semibold text-[#141A17] truncate">
              Set Blazer Linen Kem
            </p>
            <p className="text-xs sm:text-sm font-bold text-[#991B1B] tabular-nums">
              {demoPrice}đ
            </p>
          </div>
          <span
            className={`text-[11px] sm:text-xs font-semibold whitespace-nowrap ${
              inStock ? 'text-[#166534]' : 'text-[#8C8378]'
            }`}
          >
            {inStock ? 'Đang bán' : 'Tạm ẩn'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setDemoPrice((prev) => (prev === '345.000' ? '319.000' : '345.000'))
            }
            className="flex-1 py-2 px-3 rounded-lg border border-[#D8CEC0] bg-white hover:bg-[#FBF9F5] text-xs font-semibold text-[#141A17] transition-colors cursor-pointer"
          >
            {demoPrice === '345.000' ? 'Đổi giá 319k' : 'Về giá 345k'}
          </button>
          <button
            type="button"
            onClick={() => setInStock((prev) => !prev)}
            className="py-2 px-3 rounded-lg bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {inStock ? 'Báo hết hàng' : 'Mở bán lại'}
          </button>
        </div>
      </div>
    </div>
  );

  const card4Content = (
    <div className="surface-card h-full rounded-2xl p-4 sm:p-7 flex flex-col justify-between gap-4 sm:gap-5">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold tracking-[0.04em] text-[#5C6660]">
          <QrCode className="w-4 h-4 text-[#991B1B]" />
          <span>04 · VietQR &amp; Zalo</span>
        </div>
        <h3 className="text-base sm:text-xl font-bold text-[#141A17] leading-snug">
          Chốt đơn nhanh chuẩn thói quen khách Việt
        </h3>
        <p className="text-xs sm:text-[14.5px] text-[#4A5550] leading-[1.68]">
          Khách đặt hàng không cần tạo tài khoản — tự điền sẵn số tiền VietQR, nội dung chuyển khoản
          và mở thẳng Zalo shop để xác nhận.
        </p>
      </div>

      <div className="rounded-xl bg-[#FBF9F5] border border-[#E5DDD2] p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
        <div className="sm:col-span-5 flex items-center gap-3 p-3 rounded-xl bg-white border border-[#E5DDD2] text-[#141A17] shadow-2xs">
          <div className="w-12 h-12 rounded-lg bg-[#FBF9F5] border border-[#E5DDD2] p-1 flex items-center justify-center shrink-0">
            <QrCode className="w-9 h-9 text-[#0F291E]" strokeWidth={1.5} />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="text-[11px] font-semibold text-[#991B1B]">VietQR Tự Động</p>
            <p className="text-sm font-bold text-[#141A17] tabular-nums">1.650.000đ</p>
            <p className="text-[11px] font-mono text-[#5C6660] truncate">WS8492</p>
          </div>
        </div>

        <div className="sm:col-span-7 space-y-2.5 text-xs sm:text-[13px] text-[#37423C] leading-relaxed">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
            <span>Quét mã chuyển khoản không cần gõ tay số tiền &amp; nội dung</span>
          </div>
          <div className="flex items-start gap-2">
            <MessageCircle className="w-4 h-4 text-[#0068FF] shrink-0 mt-0.5" />
            <span>Bấm Zalo tự gửi kèm tên sản phẩm và phân loại khách đã chọn</span>
          </div>
        </div>
      </div>
    </div>
  );

  const mobileCards = [card1Content, card2Content, card3Content, card4Content];

  return (
    <section
      id="diem-khac-biet"
      className="section-band-light scroll-mt-14 py-11 sm:py-24 lg:py-32"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SectionHeader
            index="02"
            label="Ưu điểm nổi bật"
            title={
              <>
                4 lý do chủ shop chọn Web Store:{' '}
                <span className="holiday-text-gradient font-holiday-serif italic">
                  Nhàn vận hành — Chốt đơn gọn
                </span>
              </>
            }
            description="Tối ưu sát nhu cầu thực tế từ đăng hàng nén ảnh siêu nhẹ trong 30 giây, cài đặt trọn gói A–Z, quản lý ngay trên điện thoại đến chốt đơn nhanh qua VietQR và Zalo."
          />
        </ScrollReveal>

        {/* MOBILE: Compact 2x2 Interactive Tabbed Experience */}
        <div className="mt-5 lg:hidden space-y-3">
          <div
            role="tablist"
            aria-label="Chọn xem 4 ưu điểm nổi bật"
            className="grid grid-cols-2 gap-1.5 p-1.5 rounded-xl bg-white border border-[#E5DDD2] shadow-2xs"
          >
            {MOBILE_FEATURE_TABS.map((tab) => {
              const active = mobileTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMobileTab(tab.id)}
                  className={`min-h-[38px] px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0F291E] text-white shadow-xs'
                      : 'text-[#4A5550] hover:text-[#0F291E] bg-[#FBF9F5]'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] ${active ? 'text-[#F6E2B3]' : 'text-[#991B1B]'}`}
                  >
                    {tab.code}
                  </span>
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div key={mobileTab} className="animate-panel-enter">
            {mobileCards[mobileTab]}
          </div>

          <div className="flex items-center justify-between px-1 text-xs">
            <span className="text-[#5C6660] font-medium tabular-nums">
              Lý do {mobileTab + 1} / 4
            </span>
            <button
              type="button"
              onClick={() => setMobileTab((prev) => (prev + 1) % 4)}
              className="inline-flex items-center gap-1 font-semibold text-[#991B1B] cursor-pointer"
            >
              <span>Xem lý do tiếp theo</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* DESKTOP: Balanced 12-Col Bento Grid */}
        <div className="hidden lg:grid mt-12 grid-cols-12 gap-6 items-stretch">
          <ScrollReveal delay={40} className="col-span-7">
            {card1Content}
          </ScrollReveal>
          <ScrollReveal delay={110} className="col-span-5">
            {card2Content}
          </ScrollReveal>
          <ScrollReveal delay={80} className="col-span-5">
            {card3Content}
          </ScrollReveal>
          <ScrollReveal delay={150} className="col-span-7">
            {card4Content}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
