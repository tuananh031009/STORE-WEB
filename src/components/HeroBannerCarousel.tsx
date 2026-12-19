import { useEffect, useState, type MouseEvent } from 'react';
import {
  ArrowRight,
  Check,
  UserPlus,
  Snowflake,
  Phone,
  Copy,
  ExternalLink,
  Bot,
  Sparkles,
} from 'lucide-react';
import {
  STORE_TEMPLATES,
  type StoreTemplate,
  type TemplateTier,
} from '../data/templates';
import { ChristmasTreePet } from './ChristmasTreePet';
import { ChatbotLiveDemo } from './chatbot/ChatbotLiveDemo';
import { SafeImage } from './SafeImage';
import { useSiteSettings, type ThemeMode } from '../config/siteConfig';

interface HeroBannerCarouselProps {
  themeMode?: ThemeMode;
  onOpenPreview: (template: StoreTemplate) => void;
  onSelectTemplateForForm: (
    industry: string,
    templateCode?: string,
    tier?: TemplateTier,
  ) => void;
  onOpenRegister: () => void;
  onOpenChatbot: () => void;
  snowEnabled: boolean;
  onToggleSnow: () => void;
}

// Order hero conveyor belt with Brand Showcase & Flagship Luxury first, then Pro stores & Free templates
const HERO_CAROUSEL_ORDER: StoreTemplate['id'][] = [
  'brand-showcase',
  'flagship-luxury',
  'product-launch',
  'app-showcase',
  'wholesale-fashion',
  'tech-store',
  'food-order',
  'spa-booking',
  'teacher-pro',
  'local-brand',
  'cosmetics',
  'portfolio-free',
  'teacher-free',
  'cafe-menu-free',
];

const HERO_TEMPLATES: StoreTemplate[] = HERO_CAROUSEL_ORDER.map(
  (id) => STORE_TEMPLATES.find((t) => t.id === id)!,
).filter(Boolean);

const QUICK_JUMP_LINKS = [
  { href: '#kho-mau', label: 'Kho mẫu' },
  { href: '#diem-khac-biet', label: 'Ưu điểm' },
  { href: '#hieu-qua', label: 'Tính tiết kiệm' },
  { href: '#so-sanh', label: 'So sánh' },
  { href: '#bang-gia', label: 'Bảng giá 0đ–149k' },
  { href: '#quy-trinh', label: 'Quy trình 48h' },
  { href: '#faq', label: 'Hỏi đáp' },
];

export function HeroBannerCarousel({
  themeMode = 'evergreen',
  onOpenRegister,
  onOpenChatbot,
  snowEnabled,
  onToggleSnow,
}: HeroBannerCarouselProps) {
  const { brand, promo, promoActive } = useSiteSettings();
  const [copiedZalo, setCopiedZalo] = useState(false);
  const [headlineState, setHeadlineState] = useState<{
    active: number;
    prev: number | null;
  }>({ active: 0, prev: null });

  const rotatingHeadlines = [
    'Từ 0đ, gói Pro 149k/tháng.',
    'Hỗ trợ Chatbot cho doanh nghiệp.',
    `Liên hệ ngay: ${brand.hotlineRaw} (Zalo)`,
    '10 suất đầu tiên chỉ còn 50k cho gói 149k.',
  ];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeadlineState((curr) => ({
        active: (curr.active + 1) % 4,
        prev: curr.active,
      }));
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const keyMetrics = [
    { value: '3 mẫu 0đ', label: 'Dùng miễn phí F1–F3 trọn đời' },
    { value: '14 mẫu thật', label: 'Chạy thử tương tác miễn phí 100%' },
    {
      value: `${(promo.regularProPrice / 1000).toFixed(0)}k/tháng`,
      label: promoActive
        ? `Suất Tiên Phong còn ${promo.promoRemainingSlots}/${promo.promoTotalSlots} · ${(promo.promoPrice / 1000).toFixed(0)}k tháng đầu`
        : 'Mở khóa trọn bộ 14 mẫu & VietQR',
    },
    { value: brand.hotlineDisplay, label: 'Zalo tư vấn thuê & làm web' },
  ];

  const handleCopyZalo = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(brand.hotlineRaw).catch(() => {});
    }
    setCopiedZalo(true);
    window.setTimeout(() => setCopiedZalo(false), 2000);
  };

  const handleScrollToGallery = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const galleryEl = document.getElementById('kho-mau');
    if (galleryEl) {
      galleryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.location.hash = 'kho-mau';
    }
  };

  return (
    <section
      aria-label="Web Store — Dịch vụ cho thuê website và tạo web riêng cho cửa hàng, doanh nghiệp. Liên hệ Zalo 0343 758 848"
      className="relative overflow-hidden"
    >
      {/* Ambient GPU Floating Warm Champagne & Pine Winter Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#14532D]/10 blur-3xl animate-gemini-float"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-32 -right-24 w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full bg-[#D4A03E]/14 blur-3xl animate-gemini-float"
        style={{ animationDelay: '-6s' }}
      />

      {/* Mobile-Only Quick Jump Strip — Smooth Slow Horizontal Conveyor Belt */}
      <div className="md:hidden border-b border-[#E5DDD2] bg-[#FBF9F5]/95 backdrop-blur-sm">
        <div className="marquee-viewport marquee-edge-fade py-2">
          <div className="marquee-track-nav">
            {[0, 1].map((copyIdx) => (
              <div
                key={copyIdx}
                aria-hidden={copyIdx === 1}
                className="flex items-center gap-2 pr-2 shrink-0"
              >
                <button
                  type="button"
                  onClick={onOpenChatbot}
                  tabIndex={copyIdx === 1 ? -1 : undefined}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F291E] text-[#FDE68A] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>AI Chatbot</span>
                </button>
                {QUICK_JUMP_LINKS.map((item) => (
                  <a
                    key={`${copyIdx}-${item.href}`}
                    href={item.href}
                    tabIndex={copyIdx === 1 ? -1 : undefined}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E5DDD2] active:bg-[#0F291E] active:text-white text-[11px] font-semibold text-[#2E3833] whitespace-nowrap shrink-0 transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FULL-BLEED CHRISTMAS PINE-GREEN HERO SECTION — Edge-to-Edge Top, Left & Right (Separated from Carousel Below) */}
      <div className="relative w-full overflow-hidden bg-gradient-to-br from-[#082417] via-[#103D27] to-[#071D13] border-b border-[#D4A03E]/40 shadow-[0_18px_48px_-24px_rgba(8,36,23,0.45)]">
        {/* Subtle Festive Pine & Golden Starlight Ambient Accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 w-80 h-80 sm:w-[460px] sm:h-[460px] rounded-full bg-[#FDE68A]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-16 w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full bg-[#22C55E]/10 blur-3xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 320 180"
          fill="none"
          className="pointer-events-none absolute top-0 right-0 w-56 sm:w-96 h-auto opacity-20"
        >
          <path
            d="M320 0C272 22 238 56 218 96M320 26C282 42 254 68 238 106M282 0C254 24 234 48 220 74"
            stroke="#FDE68A"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle cx="242" cy="48" r="2.5" fill="#FEF08A" />
          <circle cx="278" cy="34" r="3.5" fill="#FDE047" />
          <circle cx="218" cy="96" r="2" fill="#FEF08A" />
          <circle cx="294" cy="72" r="2.2" fill="#FDE68A" />
          <path
            d="M262 66L264.5 72L270.5 74.5L264.5 77L262 83L259.5 77L253.5 74.5L259.5 72L262 66Z"
            fill="#FEF08A"
          />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-6 pb-8 sm:pt-12 sm:pb-14 lg:pt-14 lg:pb-16 animate-hero-rise">
          {/* Top Eyebrow: Founding Shop Counter & Optional Seasonal Snow Toggle */}
          <div className="mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
            <div className="inline-flex flex-wrap items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-white/10 border border-[#FDE68A]/30 backdrop-blur-xs">
              {themeMode === 'christmas_2026' ? (
                <>
                  <span className="font-bold text-[#FDE68A]">Mùa Giáng Sinh 2026</span>
                  <span aria-hidden="true" className="text-[#FDE68A]/60">
                    ·
                  </span>
                </>
              ) : (
                <>
                  <span className="font-bold text-[#FDE68A]">{brand.brandName}</span>
                  <span aria-hidden="true" className="text-[#FDE68A]/60">
                    ·
                  </span>
                </>
              )}

              {promoActive ? (
                <span className="text-[#ECFDF5] font-semibold tabular-nums">
                  Suất Shop Tiên Phong: Còn {promo.promoRemainingSlots}/{promo.promoTotalSlots} suất —{' '}
                  <span className="text-[#FEF08A]">
                    {promo.promoPrice.toLocaleString('vi-VN')}đ tháng đầu
                  </span>
                </span>
              ) : (
                <span className="text-[#ECFDF5] font-medium tabular-nums">
                  Gói Pro tiêu chuẩn chỉ {promo.regularProPrice.toLocaleString('vi-VN')}đ/tháng ·
                  Mở khóa trọn bộ 14 mẫu
                </span>
              )}
            </div>

            {themeMode === 'christmas_2026' && (
              <button
                type="button"
                onClick={onToggleSnow}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/12 hover:bg-white/20 border border-[#FDE68A]/35 text-[11px] font-semibold text-[#FEF3C7] transition-colors cursor-pointer"
              >
                <Snowflake className="w-3.5 h-3.5 text-[#FDE68A]" />
                <span>{snowEnabled ? 'Tuyết rơi: Bật' : 'Tuyết rơi: Tắt'}</span>
              </button>
            )}
          </div>

          {/* Hero Main Copy + Action Buttons Inside Full-Bleed Pine-Green Banner */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-10">
            <div className="max-w-2xl space-y-3 sm:space-y-4">
              <h1 className="text-[1.45rem] sm:text-[clamp(2.05rem,3.35vw,2.9rem)] font-bold tracking-[-0.015em] leading-[1.22] text-white text-balance">
                <span>Cho thuê web &amp; tạo web riêng cho cửa hàng, doanh nghiệp —</span>
                <span className="relative mt-1 grid overflow-hidden py-1" aria-live="off">
                  {rotatingHeadlines.map((line, idx) => {
                    const isActive = idx === headlineState.active;
                    const isExiting = idx === headlineState.prev;
                    const animClass = isActive
                      ? headlineState.prev !== null
                        ? 'hero-line-enter'
                        : 'opacity-100'
                      : isExiting
                        ? 'hero-line-exit pointer-events-none select-none'
                        : 'opacity-0 pointer-events-none select-none';

                    return (
                      <span
                        key={idx}
                        aria-hidden={!isActive}
                        className={`col-start-1 row-start-1 px-0.5 font-holiday-serif italic font-bold bg-gradient-to-r from-[#FEF08A] via-[#FDE047] to-[#FBBF24] bg-clip-text text-transparent ${animClass}`}
                      >
                        {line}
                      </span>
                    );
                  })}
                </span>
              </h1>

              <p className="text-xs sm:text-[15px] text-[#DCEFE4] leading-[1.65] max-w-xl">
                Trọn bộ <strong className="text-white font-semibold">14 mẫu web đa ngành</strong> sẵn giỏ hàng, trưng bày thương hiệu, đặt lịch, VietQR — cùng dịch vụ{' '}
                <strong className="text-[#FEF08A] font-semibold">tạo AI Chatbot trực đơn 24/7</strong> bàn giao nhanh trong 48h.
              </p>

              {/* Compact AI Chatbot Doanh Nghiệp Service Highlight Card */}
              <button
                type="button"
                onClick={onOpenChatbot}
                className="group w-full max-w-xl text-left rounded-xl sm:rounded-2xl bg-white hover:bg-[#F8FAFC] border border-white/80 hover:border-[#FDE68A] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.4)] px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3 transition-all cursor-pointer"
              >
                <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                  <span className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0EA5E9] text-white inline-flex items-center justify-center shrink-0 shadow-xs">
                    <Bot className="w-5 h-5" />
                    <Sparkles className="w-3 h-3 text-[#FEF08A] absolute -top-1 -right-1 drop-shadow-xs" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-bold text-[#141A17] group-hover:text-[#1D4ED8] transition-colors">
                        AI Chatbot Doanh Nghiệp
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#2563EB] text-white text-[10px] font-bold leading-none">
                        Mới ✨
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-[#4A5550] leading-snug mt-0.5">
                      Trợ lý AI trực 24/7, tự học bảng giá &amp; chốt đơn, gom SĐT khách tự động.
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8]">
                      <span>Từ 149k/tháng • Miễn phí dùng thử</span>
                    </p>
                  </div>
                </div>
                <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] group-hover:bg-[#2563EB] text-[#2563EB] group-hover:text-white inline-flex items-center justify-center shrink-0 transition-colors">
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </button>

              {/* Prominent Direct Zalo Contact Strip */}
              <div className="rounded-xl sm:rounded-2xl bg-white border border-white/85 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.4)] px-3 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 max-w-xl">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#0068FF] text-white inline-flex items-center justify-center shrink-0 shadow-xs">
                    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" aria-hidden="true">
                      <path
                        d="M6.5 7.5H17.2L6.8 16.5H17.5"
                        stroke="#FFFFFF"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] sm:text-xs font-semibold text-[#4A5550] leading-tight">
                      Zalo tư vấn thuê web &amp; tạo AI Chatbot:
                    </p>
                    <a
                      href={brand.zaloUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-base sm:text-xl font-extrabold font-mono tabular-nums tracking-tight text-[#0055D4] hover:text-[#003FA3] leading-snug"
                    >
                      <span>{brand.hotlineDisplay}</span>
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <a
                    href={brand.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0068FF] hover:bg-[#0052CC] text-white text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    <span>Nhắn Zalo</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyZalo}
                    className="min-h-[36px] inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F0F6FF] hover:bg-[#E1EEFF] border border-[#0068FF]/20 text-[#0055D4] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copiedZalo ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="text-emerald-700">Đã chép</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 shrink-0" />
                        <span>Chép số</span>
                      </>
                    )}
                  </button>
                  <a
                    href={`tel:${brand.hotlineRaw}`}
                    aria-label={`Gọi điện ${brand.hotlineDisplay}`}
                    title={`Gọi ngay ${brand.hotlineDisplay}`}
                    className="hidden sm:inline-flex w-9 h-9 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-emerald-200 text-emerald-800 items-center justify-center transition-colors shrink-0"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right CTA Column: Primary Register & Secondary Demo Showcase */}
            <div className="flex flex-col sm:items-end gap-2.5 sm:gap-3.5 shrink-0">
              {themeMode === 'christmas_2026' ? (
                <div className="hidden lg:flex w-full flex-col items-center">
                  <ChristmasTreePet />
                  <a
                    href="#bang-gia"
                    className="-mt-1.5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/15 hover:bg-white/25 backdrop-blur-xs border border-[#FDE68A]/55 text-[#FEF9E7] text-xs font-bold tracking-wide shadow-[0_8px_18px_-8px_rgba(0,0,0,0.4)] transition-all hover:-translate-y-0.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FDE68A]" />
                    <span>Bảng giá</span>
                    <span className="text-[#FEF08A] font-mono text-[11px]">0đ – 149k ↓</span>
                  </a>
                </div>
              ) : (
                <div className="hidden lg:flex w-full justify-end">
                  <a
                    href="#bang-gia"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/14 hover:bg-white/22 backdrop-blur-xs border border-[#FDE68A]/50 text-[#FEF9E7] text-xs font-bold tracking-wide shadow-2xs transition-all hover:-translate-y-0.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#6EE7B7]" />
                    <span>Xem bảng giá minh bạch</span>
                    <span className="text-[#FEF08A] font-mono text-[11px]">0đ – 149k ↓</span>
                  </a>
                </div>
              )}

              <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="btn-shine min-h-[42px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-[#C81E1E] hover:bg-[#A61414] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all shadow-[0_14px_30px_-10px_rgba(0,0,0,0.45)] border border-[#FDE68A]/55 whitespace-nowrap cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#FEF08A]" />
                  <span className="sm:hidden">Dùng thử 0đ</span>
                  <span className="hidden sm:inline">Tạo bản dùng thử 0đ</span>
                </button>
                <a
                  href="#kho-mau"
                  onClick={handleScrollToGallery}
                  className="min-h-[42px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white hover:bg-[#FEF9EE] active:scale-[0.98] text-[#0A291B] border border-white/85 hover:border-[#FDE68A] text-xs sm:text-sm font-semibold transition-all shadow-[0_12px_26px_-12px_rgba(0,0,0,0.38)] whitespace-nowrap"
                >
                  <span>Chạy thử web mẫu</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-3.5 sm:gap-x-4 gap-y-1 text-[11px] sm:text-xs text-[#DCEFE4]">
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#6EE7B7] shrink-0" strokeWidth={2.5} />
                  <span>Không cần thẻ</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#6EE7B7] shrink-0" strokeWidth={2.5} />
                  <span>Hoàn tiền 100% trong 7 ngày</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* LOWER HERO CONTENT ON CLEAN BACKGROUND: Pure-Photo Conveyor Belt & AI Chatbot Live Demo */}
      <div className="relative max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-6 pb-9 sm:pt-10 sm:pb-20">
        {/* PURE-PHOTO HORIZONTAL CONVEYOR BELT CAROUSEL — Full Unobstructed Images, Zero Text Inside, Click → #kho-mau */}
        <div
          aria-label="Băng chuyền ảnh giao diện mẫu web — bấm vào ảnh để xem kho mẫu"
          className="animate-hero-rise"
          style={{ animationDelay: '140ms' }}
        >
          <div className="marquee-viewport marquee-edge-fade py-2">
            <div className="marquee-track-images">
              {[0, 1].map((trackIdx) => (
                <div
                  key={trackIdx}
                  aria-hidden={trackIdx === 1}
                  className="flex items-center gap-3.5 sm:gap-5 pr-3.5 sm:pr-5 shrink-0"
                >
                  {HERO_TEMPLATES.map((tpl) => (
                    <a
                      key={`${trackIdx}-${tpl.id}`}
                      href="#kho-mau"
                      onClick={handleScrollToGallery}
                      tabIndex={trackIdx === 1 ? -1 : undefined}
                      aria-label={`Đi tới kho mẫu web — ${tpl.name}`}
                      className="group block shrink-0 rounded-2xl overflow-hidden bg-white border border-[#DFD6C7] shadow-[0_14px_32px_-16px_rgba(10,41,27,0.26)] hover:border-[#D4A03E] hover:shadow-[0_20px_42px_-14px_rgba(10,41,27,0.36)] transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                    >
                      <SafeImage
                        src={tpl.showcaseBanner || tpl.heroImage}
                        alt={tpl.name}
                        loading="eager"
                        className="h-[175px] sm:h-[235px] lg:h-[285px] w-auto max-w-none block object-contain"
                      />
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* INTERACTIVE AI CHATBOT DOANH NGHIỆP SHOWCASE — Visible immediately on Mobile & Desktop */}
        <div id="ai-chatbot-preview" className="mt-8 sm:mt-14 scroll-mt-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
            <div>
              <p className="text-xs font-semibold text-[#2563EB]">
                Trợ lý AI 24/7 cho Shop &amp; Doanh nghiệp · Phản hồi &lt; 3s · Khóa giá chuẩn theo bảng giá gốc — Tự chuyển chủ shop khi ngoài tài liệu
              </p>
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-[#141A17] mt-1">
                Bấm thử AI Chatbot trực đơn ngay tại đây
              </h2>
            </div>

            <button
              type="button"
              onClick={onOpenChatbot}
              className="btn-shine inline-flex items-center justify-center gap-2 min-h-[42px] px-4 sm:px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 shadow-sm self-start md:self-auto"
            >
              <Bot className="w-4 h-4 text-blue-100 shrink-0" />
              <span>Xem chi tiết &amp; Bảng giá AI Chatbot</span>
              <ArrowRight className="w-4 h-4 text-blue-100 shrink-0" />
            </button>
          </div>

          <ChatbotLiveDemo />
        </div>
      </div>

      {/* Crisp Metrics Strip — Compact 2x2 on Mobile */}
      <div className="border-t border-[#E5DDD2] bg-white/88 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-9">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-7 lg:gap-0 lg:divide-x lg:divide-[#E5DDD2]">
            {keyMetrics.map((metric) => (
              <div
                key={metric.value}
                className="rounded-xl bg-[#FBF9F5] sm:bg-transparent border border-[#E5DDD2] sm:border-0 px-3 py-2.5 sm:p-0 lg:px-9 first:lg:pl-0 last:lg:pr-0 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <p className="text-sm sm:text-2xl lg:text-[1.75rem] font-bold text-[#0F291E] tabular-nums leading-tight">
                  {metric.value}
                </p>
                <p className="mt-0.5 sm:mt-1.5 text-[11px] sm:text-sm text-[#4A5550] leading-snug sm:leading-relaxed">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
