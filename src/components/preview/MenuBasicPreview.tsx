import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
} from 'lucide-react';
import { formatVND, type StoreTemplate } from '../../data/templates';
import { SafeImage } from '../SafeImage';

interface MenuBasicPreviewProps {
  template: StoreTemplate;
  isMobileView: boolean;
  onShowToast: (msg: string) => void;
  onSwitchTemplateCode?: (code: StoreTemplate['code']) => void;
}

export function MenuBasicPreview({
  template,
  isMobileView,
  onShowToast,
  onSwitchTemplateCode,
}: MenuBasicPreviewProps) {
  const data = template.menuBasicData;
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const signatureSlides = data
    ? [
        {
          id: 'cafe-1',
          kicker: 'SIGNATURE BEST-SELLER',
          title: 'Cà Phê Muối Kem Béo Thủ Công',
          subtitle:
            'Phin Robusta Cầu Đất rang mộc kết hợp lớp kem muối đánh tay mịn nhẹ — hương vị làm nên tên tuổi Góc Phố.',
          price: '39.000đ',
          image: template.heroImage,
        },
        {
          id: 'cafe-2',
          kicker: 'COLD BREW Ủ LẠNH 18 GIỜ',
          title: 'Cold Brew Cam Sả Thanh Mát',
          subtitle:
            'Chiết xuất lạnh giữ trọn hương thơm hoa quả tự nhiên, không gắt đắng — tỉnh táo êm dịu suốt ngày làm việc.',
          price: '45.000đ',
          image: template.showcaseBanner,
        },
        {
          id: 'cafe-3',
          kicker: 'KHÔNG GIAN GÓC PHỐ',
          title: 'Ghé Quán Làm Việc Hoặc Nhắn Mang Đi',
          subtitle: `${data.openHours} · ${data.address}. Nhắn Zalo trước 10 phút để quán pha sẵn nóng/lạnh theo ý.`,
          price: 'Mở cửa mỗi ngày',
          image: template.heroImage,
        },
      ]
    : [];

  useEffect(() => {
    if (isPaused || signatureSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % signatureSlides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPaused, signatureSlides.length]);

  if (!data) return null;

  const categories = ['Tất cả', ...Array.from(new Set(data.items.map((item) => item.category)))];
  const visibleItems =
    selectedCategory === 'Tất cả'
      ? data.items
      : data.items.filter((item) => item.category === selectedCategory);

  return (
    <div className="bg-[#F7F1E5] text-[#1E140E] min-h-full">
      {/* Artisan Coffee House Header */}
      <header className="sticky top-0 z-20 bg-[#F7F1E5]/95 backdrop-blur-md border-b border-[#DFD2BC] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-full bg-[#2A1910] text-[#E6BE8A] inline-flex items-center justify-center shrink-0">
            <Coffee className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="font-holiday-serif text-sm sm:text-base font-bold text-[#1E140E] truncate">
              {data.shopName}
            </p>
            <p className="text-[10px] font-mono text-[#8A5A2B] truncate">{template.storeDomain}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`tel:${data.zaloPhone}`}
            onClick={() => onShowToast(`Gọi quán ${data.shopName}: ${data.hotlineDisplay}`)}
            className="inline-flex items-center gap-1 rounded-full border border-[#CBB89D] bg-white hover:bg-[#EFE5D4] text-[#2A1910] px-3 py-1.5 text-xs font-bold transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            Gọi quán
          </a>
          <a
            href={`https://zalo.me/${data.zaloPhone}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onShowToast(`Nhắn Zalo đặt bàn / mang đi: ${data.hotlineDisplay}`)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2A1910] hover:bg-[#1A0F0A] text-[#F9EEDB] px-3.5 py-1.5 text-xs font-bold transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#E6BE8A]" />
            Nhắn Zalo
          </a>
        </div>
      </header>

      {/* Interactive Signature Drinks & Ambience Photo Carousel */}
      <section
        className="relative bg-[#1B120C] text-[#FAF3E6]"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className={`relative w-full overflow-hidden ${isMobileView ? 'h-[260px]' : 'h-[350px]'}`}>
          {signatureSlides.map((slide, idx) => (
            <div
              key={slide.id}
              aria-hidden={idx !== slideIdx}
              className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ${
                idx === slideIdx ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <SafeImage
                src={slide.image}
                alt={slide.title}
                className="absolute inset-0 w-full h-full object-cover opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#1A110B]/95 via-[#1A110B]/70 to-[#1A110B]/25" />

              <div className="relative z-10 max-w-4xl mx-auto h-full px-4 sm:px-6 flex flex-col justify-center pb-10">
                <span className="text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#E6BE8A]">
                  {slide.kicker}
                </span>
                <h1
                  className={`mt-1.5 font-holiday-serif font-bold leading-tight text-white max-w-xl ${
                    isMobileView ? 'text-2xl' : 'text-4xl'
                  }`}
                >
                  {slide.title}
                </h1>
                <p className="mt-2 text-xs sm:text-sm text-[#DFD2C0] max-w-lg leading-relaxed line-clamp-2">
                  {slide.subtitle}
                </p>
                <div className="mt-3 flex items-center gap-3 text-xs font-bold text-[#F3D19C]">
                  <span className="font-mono text-sm sm:text-base">{slide.price}</span>
                  <span className="opacity-50">·</span>
                  <span className="text-[#DFD2C0] font-normal">Quét QR xem menu trực tiếp</span>
                </div>
              </div>
            </div>
          ))}

          {/* Carousel Controls Bar */}
          <div className="absolute inset-x-0 bottom-0 z-20 max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {signatureSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-7 bg-[#E6BE8A]' : 'w-2 bg-white/30 hover:bg-white/55'
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setSlideIdx((p) => (p - 1 + signatureSlides.length) % signatureSlides.length)
                }
                aria-label="Món trước"
                className="w-7 h-7 rounded-full border border-white/25 bg-black/30 hover:bg-black/60 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSlideIdx((p) => (p + 1) % signatureSlides.length)}
                aria-label="Món tiếp theo"
                className="w-7 h-7 rounded-full border border-white/25 bg-black/30 hover:bg-black/60 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Hours & Address Strip */}
        <div className="border-t border-white/10 bg-[#140D08]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#D8C9B5]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#E6BE8A]" />
              {data.openHours}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#E6BE8A]" />
              {data.address}
            </span>
          </div>
        </div>
      </section>

      {/* Authentic Printed Broadsheet Menu Layout */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#DFD2BC] p-5 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#E5D9C5]">
            <div>
              <p className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-[#A44A16]">
                THỰC ĐƠN ĐỒ UỐNG &amp; BÁNH NGỌT
              </p>
              <h2 className="mt-1 font-holiday-serif text-2xl font-bold text-[#1E140E]">
                Menu {data.shopName}
              </h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#2A1910] text-[#FAF3E6]'
                      : 'bg-[#F5EDE0] text-[#5C4636] hover:bg-[#EADBC4]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Broadsheet Dotted-Leader Menu Items */}
          <div className={`mt-6 grid ${isMobileView ? 'grid-cols-1' : 'grid-cols-2'} gap-x-8 gap-y-5`}>
            {visibleItems.map((item) => (
              <div key={item.id} className="pb-4 border-b border-dashed border-[#DFD2BC]">
                <div className="flex items-baseline gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-[#1E140E] shrink-0">
                    {item.name}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="flex-1 border-b border-dotted border-[#CBB89D] mb-1"
                  />
                  <span className="text-sm sm:text-base font-extrabold text-[#A44A16] font-mono tabular-nums shrink-0">
                    {formatVND(item.price)}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[#8A5A2B]">
                  <span>{item.category}</span>
                  {item.tag && (
                    <>
                      <span>·</span>
                      <span className="font-bold text-[#A44A16]">{item.tag}</span>
                    </>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-[#5E4E42] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          {/* Contact Order Bar */}
          <div className="mt-6 rounded-xl bg-[#F7EFE0] border border-[#E2D3BA] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-extrabold text-[#1E140E]">
                Đặt mang đi hoặc giữ bàn nhóm bạn?
              </p>
              <p className="mt-0.5 text-xs text-[#5E4E42]">
                Nhắn Zalo quán để pha trước, ghé lấy ngay không phải chờ đợi.
              </p>
            </div>
            <a
              href={`https://zalo.me/${data.zaloPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onShowToast(`Đang mở Zalo quán ${data.shopName}`)}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#2A1910] hover:bg-[#1A0F0A] text-[#FAF3E6] px-4 py-2 text-xs font-bold"
            >
              <MessageCircle className="w-4 h-4 text-[#E6BE8A]" />
              Nhắn Zalo quán
            </a>
          </div>
        </div>

        {/* Upgrade Promo to P3 Pro */}
        {onSwitchTemplateCode && (
          <div className="mt-5 rounded-2xl bg-[#143B28] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 inline-flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4 text-[#FBBF24]" />
              </span>
              <div>
                <p className="text-xs sm:text-sm font-extrabold">
                  Quán muốn khách tự chọn Size, thêm Topping, giỏ hàng &amp; quét VietQR?
                </p>
                <p className="mt-0.5 text-[11px] sm:text-xs text-[#CBE3D6]">
                  Xem thử ngay mẫu <span className="font-bold text-white">P3 — Bếp Nhà Mộc (F&amp;B Pro)</span> chốt đơn 0% phí sàn.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSwitchTemplateCode('P3')}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D95D24] hover:bg-[#BE4D1A] text-white px-4 py-2 text-xs font-extrabold transition-colors cursor-pointer"
            >
              Xem thử mẫu P3 Pro
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Required Free Footer Credit */}
      <footer className="border-t border-[#DFD2BC] bg-[#FFFDF8] px-4 sm:px-6 py-5 text-center">
        <p className="text-xs font-semibold text-[#6E5C4D]">
          Website miễn phí 0đ · Tạo bởi <span className="text-[#1E140E] font-bold">Web Store</span>
        </p>
      </footer>
    </div>
  );
}
