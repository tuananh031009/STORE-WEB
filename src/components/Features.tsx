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
    loadTime: '0.6s',
  },
  {
    id: 'tech',
    title: 'ProPhone 14 Pro 256GB',
    price: '21.490.000đ',
    image: IMAGES.techSmartphone,
    rawSize: '3.4 MB',
    webpSize: '135 KB',
    savingPercent: '-96%',
    loadTime: '0.6s',
  },
  {
    id: 'serum',
    title: 'Serum Vitamin C 15%',
    price: '420.000đ',
    image: IMAGES.cosmeticSerum,
    rawSize: '2.6 MB',
    webpSize: '108 KB',
    savingPercent: '-95%',
    loadTime: '0.5s',
  },
] as const;

const FEATURE_TABS = [
  {
    id: 0,
    code: '01',
    icon: Zap,
    title: 'Đăng hàng 30 giây · Tự nén WebP',
    shortDesc: 'Chọn ảnh từ điện thoại, tự nén nhẹ 96%, mở 4G dưới 1 giây.',
  },
  {
    id: 1,
    code: '02',
    icon: PackageCheck,
    title: 'Làm trọn gói A–Z · Bàn giao 48h',
    shortDesc: 'Cài tên miền, SSL, giao diện và nhập sẵn mẫu cho bạn bán ngay.',
  },
  {
    id: 2,
    code: '03',
    icon: Smartphone,
    title: 'Quản lý ngay trên điện thoại',
    shortDesc: 'Xem đơn mới, đổi giá và bật tắt hết hàng chỉ với 1 chạm.',
  },
  {
    id: 3,
    code: '04',
    icon: QrCode,
    title: 'VietQR tự động & Chốt đơn Zalo',
    shortDesc: 'Đặt hàng không cần đăng nhập, tự điền tiền & mở thẳng Zalo shop.',
  },
] as const;

export function Features() {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [selectedDemoIdx, setSelectedDemoIdx] = useState(0);
  const [demoPrice, setDemoPrice] = useState<'345.000' | '319.000'>('345.000');
  const [inStock, setInStock] = useState(true);

  const activeDemoItem = UPLOAD_DEMO_ITEMS[selectedDemoIdx];

  const renderInteractiveStage = () => {
    if (activeTab === 0) {
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#14532D]">
              <ImageDown className="w-4 h-4" />
              <span>Thử nén ảnh WebP thực tế</span>
            </span>
            <div className="flex items-center gap-1.5">
              {UPLOAD_DEMO_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedDemoIdx(idx)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedDemoIdx === idx
                      ? 'bg-[#0F291E] text-[#FDE68A]'
                      : 'bg-[#FBF9F5] border border-[#E5DDD2] text-[#4A5550] hover:text-[#0F291E]'
                  }`}
                >
                  Mẫu {idx + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[#FBF9F5] border border-[#E5DDD2] p-3.5 flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-[#E5DDD2] shrink-0">
              <SafeImage
                src={activeDemoItem.image}
                alt={activeDemoItem.title}
                className={`w-full h-full ${
                  activeDemoItem.id === 'tech' ? 'object-contain p-0.5' : 'object-cover'
                }`}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#141A17] truncate">{activeDemoItem.title}</p>
              <p className="text-sm font-bold text-[#991B1B] tabular-nums mt-0.5">
                {activeDemoItem.price}
              </p>
              <span className="inline-block mt-1 px-2 py-0.5 rounded bg-[#ECFDF5] text-[#166534] font-mono text-[10px] font-bold">
                Nhẹ hơn {activeDemoItem.savingPercent}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2 rounded-xl bg-[#0F291E] text-white px-4 py-3.5 text-center tabular-nums">
            <div>
              <p className="text-[10px] text-white/65">Ảnh gốc</p>
              <p className="font-mono text-sm font-semibold line-through text-white/70">
                {activeDemoItem.rawSize}
              </p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#FDE68A]" />
            <div>
              <p className="text-[10px] text-[#FDE68A]">WebP nhẹ</p>
              <p className="font-mono text-sm font-bold">{activeDemoItem.webpSize}</p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#FDE68A]" />
            <div>
              <p className="text-[10px] text-emerald-300">Tải 4G</p>
              <p className="font-mono text-sm font-bold text-emerald-300">{activeDemoItem.loadTime}</p>
            </div>
          </div>
        </div>
      );
    }

    if (activeTab === 1) {
      return (
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#991B1B]">
            Đội kỹ thuật làm trọn gói cho bạn
          </p>
          <div className="divide-y divide-[#EFE8DE] rounded-xl bg-[#FBF9F5] border border-[#E5DDD2] px-4">
            {[
              'Đăng ký & gắn tên miền riêng + bảo mật SSL',
              'Cài đặt giao diện chuẩn màu sắc thương hiệu',
              'Nhập sẵn sản phẩm mẫu, gắn VietQR & Zalo',
              'Bàn giao hoàn chỉnh trong 48h — sẵn sàng bán',
            ].map((task) => (
              <div key={task} className="flex items-center gap-3 py-3">
                <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" />
                <span className="text-xs sm:text-sm font-medium text-[#141A17]">{task}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeTab === 2) {
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs pb-2.5 border-b border-[#EAE2D7] tabular-nums">
            <span className="font-bold text-[#141A17]">Quản trị nhanh trên điện thoại</span>
            <span className="px-2 py-0.5 rounded bg-[#ECFDF5] text-[#166534] font-semibold">
              12 đơn mới
            </span>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#FBF9F5] border border-[#E5DDD2]">
            <div className="w-14 h-16 rounded-lg overflow-hidden bg-white shrink-0">
              <SafeImage
                src={IMAGES.wholesaleLinen}
                alt="Set Blazer Linen"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#141A17] truncate">Set Blazer Linen Kem</p>
              <p className="text-base font-extrabold text-[#991B1B] tabular-nums mt-0.5">
                {demoPrice}đ
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                inStock
                  ? 'bg-[#ECFDF5] text-[#166534]'
                  : 'bg-[#EFECE7] text-[#6E675F]'
              }`}
            >
              {inStock ? 'Đang bán' : 'Hết hàng'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                setDemoPrice((prev) => (prev === '345.000' ? '319.000' : '345.000'))
              }
              className="py-2.5 px-3 rounded-xl border border-[#D8CEC0] bg-white hover:bg-[#FBF9F5] text-xs font-bold text-[#141A17] transition-colors cursor-pointer"
            >
              {demoPrice === '345.000' ? 'Thử đổi giá 319k' : 'Về lại giá 345k'}
            </button>
            <button
              type="button"
              onClick={() => setInStock((prev) => !prev)}
              className="py-2.5 px-3 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-[#FDE68A] text-xs font-bold transition-colors cursor-pointer"
            >
              {inStock ? 'Báo tạm hết' : 'Mở bán lại'}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4 p-4 rounded-xl bg-[#FBF9F5] border border-[#E5DDD2]">
          <div className="w-16 h-16 rounded-xl bg-white border border-[#E5DDD2] flex items-center justify-center shrink-0">
            <QrCode className="w-11 h-11 text-[#0F291E]" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#991B1B]">
              VietQR Tự Động
            </p>
            <p className="text-lg font-extrabold text-[#141A17] tabular-nums">1.650.000đ</p>
            <p className="text-xs font-mono text-[#5C6660]">Nội dung: WS8492</p>
          </div>
        </div>

        <div className="space-y-2.5 text-xs sm:text-sm text-[#37423C]">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" />
            <span>Tự điền sẵn số tiền &amp; mã đơn, khách quét 3 giây xong</span>
          </div>
          <div className="flex items-center gap-2.5">
            <MessageCircle className="w-4 h-4 text-[#0068FF] shrink-0" />
            <span>Mở thẳng Zalo shop kèm tên sản phẩm &amp; phân loại đã chọn</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      id="diem-khac-biet"
      className="section-band-light scroll-mt-14 py-12 sm:py-20 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SectionHeader
            index="02"
            label="Ưu điểm nổi bật"
            title={
              <>
                Nhàn vận hành —{' '}
                <span className="holiday-text-gradient font-holiday-serif italic">
                  Chốt đơn gọn
                </span>
              </>
            }
            description="Bấm từng mục để trải nghiệm nhanh 4 tính năng chủ shop dùng nhiều nhất mỗi ngày."
          />
        </ScrollReveal>

        {/* Distinct Asymmetric 2-Column Interactive Split (Desktop & Mobile Unified) */}
        <div className="mt-7 sm:mt-11 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
          {/* Left: Crisp 4-Row Interactive Selector List */}
          <div className="lg:col-span-6 space-y-2">
            {FEATURE_TABS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full text-left rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 transition-all cursor-pointer flex items-start gap-3.5 border ${
                    active
                      ? 'bg-[#0F291E] text-white border-[#0F291E] shadow-[0_14px_34px_-16px_rgba(15,41,30,0.5)]'
                      : 'bg-white/90 hover:bg-white text-[#141A17] border-[#E5DDD2] hover:border-[#D4A03E]/70'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0 mt-0.5 ${
                      active
                        ? 'bg-white/12 text-[#FDE68A]'
                        : 'bg-[#FDF6E7] text-[#991B1B] border border-[#E5C687]/60'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-[15px] font-bold leading-snug">
                        {item.title}
                      </h3>
                      <span
                        className={`font-mono text-[11px] font-semibold shrink-0 ${
                          active ? 'text-[#FDE68A]' : 'text-[#991B1B]'
                        }`}
                      >
                        {item.code}
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-xs leading-relaxed ${
                        active ? 'text-white/78' : 'text-[#5C6660]'
                      }`}
                    >
                      {item.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Live Interactive Preview Stage */}
          <div className="lg:col-span-6">
            <div className="p-[1.5px] rounded-2xl holiday-border-gradient shadow-[0_20px_50px_-24px_rgba(15,41,30,0.22)]">
              <div
                key={activeTab}
                className="animate-panel-enter rounded-[14.5px] bg-white p-5 sm:p-7 min-h-[260px] flex flex-col justify-center"
              >
                {renderInteractiveStage()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
