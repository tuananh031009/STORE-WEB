import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type TouchEvent,
  type MouseEvent,
} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  ArrowRight,
  Check,
  UserPlus,
  Snowflake,
  Phone,
  Copy,
  ExternalLink,
  Lock,
  Bot,
  Sparkles,
} from 'lucide-react';
import {
  STORE_TEMPLATES,
  type StoreTemplate,
  type TemplateTier,
} from '../data/templates';
import { useAuth } from '../contexts/AuthContext';
import { HeroDemoShowcase } from './HeroDemoShowcase';
import { Magnetic, StoreBrandLogoMark } from './MagneticLogoItem';
import { ChristmasTreePet } from './ChristmasTreePet';
import { ChatbotLiveDemo } from './chatbot/ChatbotLiveDemo';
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

const SLIDE_GLOW_RINGS: Record<StoreTemplate['id'], string> = {
  'portfolio-free': 'from-indigo-700 via-[#D4A03E] to-[#0F291E]',
  'teacher-free': 'from-teal-700 via-[#D4A03E] to-[#14532D]',
  'cafe-menu-free': 'from-amber-800 via-[#D4A03E] to-[#0F291E]',
  'wholesale-fashion': 'from-[#991B1B] via-[#D4A03E] to-[#14532D]',
  'tech-store': 'from-[#0F291E] via-[#D4A03E] to-[#991B1B]',
  'local-brand': 'from-[#881337] via-[#D4A03E] to-[#0F291E]',
  cosmetics: 'from-[#14532D] via-[#D4A03E] to-[#B91C1C]',
  'teacher-pro': 'from-blue-800 via-[#D4A03E] to-[#0F291E]',
  'spa-booking': 'from-rose-800 via-[#D4A03E] to-[#14532D]',
  'food-order': 'from-green-800 via-[#D4A03E] to-[#991B1B]',
  'product-launch': 'from-sky-500 via-cyan-400 to-emerald-500',
  'app-showcase': 'from-blue-600 via-cyan-400 to-orange-400',
  'flagship-luxury': 'from-[#111111] via-[#9A7B4F] to-[#24342B]',
  'brand-showcase': 'from-[#1B3B2B] via-[#A67C52] to-[#141414]',
};

// Order hero carousel with Brand Showcase & Flagship Luxury first, then Pro stores & Free templates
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

export function HeroBannerCarousel({
  themeMode = 'evergreen',
  onOpenPreview,
  onSelectTemplateForForm,
  onOpenRegister,
  onOpenChatbot,
  snowEnabled,
  onToggleSnow,
}: HeroBannerCarouselProps) {
  const { canAccessPro } = useAuth();
  const { brand, promo, promoActive } = useSiteSettings();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [copiedZalo, setCopiedZalo] = useState(false);
  const [bannerGlow, setBannerGlow] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });
  const touchStartX = useRef<number | null>(null);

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

  const total = HERO_TEMPLATES.length;
  const activeTemplate = HERO_TEMPLATES[activeIndex] ?? HERO_TEMPLATES[0];

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(goNext, 5400);
    return () => window.clearInterval(timer);
  }, [isPaused, goNext]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 40) {
      if (delta < 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  const handleBannerMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setBannerGlow({ x, y, active: true });
  };

  return (
    <section
      aria-label="Web Store — Dịch vụ cho thuê website và tạo web riêng cho cửa hàng, doanh nghiệp. Liên hệ Zalo 0343 758 848"
      className="relative overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        setBannerGlow((prev) => ({ ...prev, active: false }));
      }}
    >
      {/* Ambient GPU Floating Warm Champagne & Cranberry Winter Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#991B1B]/10 blur-3xl animate-gemini-float"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-32 -right-24 w-72 h-72 sm:w-[420px] sm:h-[420px] rounded-full bg-[#D4A03E]/14 blur-3xl animate-gemini-float"
        style={{ animationDelay: '-6s' }}
      />

      {/* Mobile-Only Quick Jump Strip */}
      <div className="md:hidden border-b border-[#E5DDD2] bg-[#FBF9F5]/90 backdrop-blur-sm">
        <div className="px-3 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={onOpenChatbot}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F291E] text-[#FDE68A] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>AI Chatbot</span>
          </button>
          {[
            { href: '#kho-mau', label: 'Kho mẫu' },
            { href: '#diem-khac-biet', label: 'Ưu điểm' },
            { href: '#hieu-qua', label: 'Tính tiết kiệm' },
            { href: '#so-sanh', label: 'So sánh' },
            { href: '#bang-gia', label: 'Bảng giá 0đ–149k' },
            { href: '#quy-trinh', label: 'Quy trình 48h' },
            { href: '#faq', label: 'Hỏi đáp' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="px-2.5 py-1 rounded-lg bg-white border border-[#E5DDD2] active:bg-[#0F291E] active:text-white text-[11px] font-semibold text-[#2E3833] whitespace-nowrap shrink-0 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-5 pb-9 sm:pt-14 sm:pb-20">
        {/* Quiet Unboxed Founding Shop Counter & Optional Seasonal Toggle */}
        <div className="mb-3.5 sm:mb-6 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-[#5C6661] animate-hero-rise">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {themeMode === 'christmas_2026' ? (
              <>
                <span className="font-semibold text-[#991B1B]">Mùa Giáng Sinh 2026</span>
                <span aria-hidden="true">·</span>
              </>
            ) : (
              <>
                <span className="font-semibold text-[#14532D]">{brand.brandName}</span>
                <span aria-hidden="true">·</span>
              </>
            )}

            {promoActive ? (
              <span className="text-[#14532D] font-semibold tabular-nums">
                Suất Shop Tiên Phong: Còn {promo.promoRemainingSlots}/{promo.promoTotalSlots} suất —{' '}
                {promo.promoPrice.toLocaleString('vi-VN')}đ tháng đầu
              </span>
            ) : (
              <span className="text-[#14532D] font-medium tabular-nums">
                Gói Pro tiêu chuẩn chỉ {promo.regularProPrice.toLocaleString('vi-VN')}đ/tháng ·
                Mở khóa trọn bộ 14 mẫu
              </span>
            )}
          </div>

          {themeMode === 'christmas_2026' && (
            <button
              type="button"
              onClick={onToggleSnow}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 hover:bg-white border border-[#E5DDD2] text-[11px] font-semibold text-[#14532D] transition-colors cursor-pointer"
            >
              <Snowflake className="w-3.5 h-3.5 text-[#B7791F]" />
              <span>{snowEnabled ? 'Tuyết rơi: Bật' : 'Tuyết rơi: Tắt'}</span>
            </button>
          )}
        </div>

        {/* Hero Header — Tighter, Scannable Editorial Copy */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-10 mb-5 sm:mb-10">
          <div className="max-w-2xl space-y-3 sm:space-y-3.5 animate-hero-rise">
            <h1 className="text-[1.4rem] sm:text-[clamp(2.05rem,3.35vw,2.9rem)] font-bold tracking-[-0.015em] leading-[1.22] text-[#141A17] text-balance">
              Cho thuê web &amp; tạo web riêng cho cửa hàng, doanh nghiệp —{' '}
              <span className="font-holiday-serif italic holiday-text-gradient block sm:inline mt-0.5 sm:mt-0 font-bold">
                Từ 0đ, gói Pro 149k/tháng.
              </span>
            </h1>

            <p className="text-xs sm:text-[15px] text-[#4A5550] leading-[1.65] max-w-xl">
              Trọn bộ <strong className="text-[#141A17] font-semibold">14 mẫu web đa ngành</strong> sẵn giỏ hàng, trưng bày thương hiệu, đặt lịch, VietQR — cùng dịch vụ{' '}
              <strong className="text-[#0F291E] font-semibold">tạo AI Chatbot trực đơn 24/7</strong> bàn giao nhanh trong 48h.
            </p>

            {/* Compact AI Chatbot Doanh Nghiệp Service Highlight Card */}
            <button
              type="button"
              onClick={onOpenChatbot}
              className="group w-full max-w-xl text-left rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#F8FAFC] via-white to-[#EFF6FF]/85 hover:from-white hover:to-[#DBEAFE]/70 border border-[#2563EB]/25 hover:border-[#2563EB]/55 shadow-[0_10px_28px_-16px_rgba(37,99,235,0.28)] px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3 transition-all cursor-pointer"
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
            <div className="rounded-xl sm:rounded-2xl bg-white/95 border border-[#0068FF]/25 shadow-[0_10px_28px_-14px_rgba(0,104,255,0.28)] px-3 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 max-w-xl">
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

          {/* Desktop Primary Register CTA & Secondary Demo Showcase CTA (Seasonal Tree Pet only in Christmas 2026 mode) */}
          <div
            className="flex flex-col sm:items-end gap-2.5 sm:gap-3.5 shrink-0 animate-hero-rise"
            style={{ animationDelay: '100ms' }}
          >
            {themeMode === 'christmas_2026' ? (
              <div className="hidden lg:flex w-full flex-col items-center">
                <ChristmasTreePet />
                <a
                  href="#bang-gia"
                  className="-mt-1.5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/95 hover:bg-[#FDF6E7] border border-[#D4A03E]/65 text-[#0F291E] hover:text-[#991B1B] text-xs font-bold tracking-wide shadow-[0_8px_18px_-8px_rgba(15,41,30,0.28)] transition-all hover:-translate-y-0.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#991B1B]" />
                  <span>Bảng giá</span>
                  <span className="text-[#991B1B] font-mono text-[11px]">0đ – 149k ↓</span>
                </a>
              </div>
            ) : (
              <div className="hidden lg:flex w-full justify-end">
                <a
                  href="#bang-gia"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/95 hover:bg-[#FDF6E7] border border-[#D4A03E]/60 text-[#0F291E] text-xs font-bold tracking-wide shadow-2xs transition-all hover:-translate-y-0.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#14532D]" />
                  <span>Xem bảng giá minh bạch</span>
                  <span className="text-[#14532D] font-mono text-[11px]">0đ – 149k ↓</span>
                </a>
              </div>
            )}

            <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={onOpenRegister}
                className="btn-shine min-h-[42px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] active:scale-[0.98] text-white text-xs sm:text-sm font-semibold transition-all shadow-[0_14px_30px_-10px_rgba(153,27,27,0.48)] border border-[#D4A03E]/35 whitespace-nowrap cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 text-[#FDE68A]" />
                <span className="sm:hidden">Dùng thử 0đ</span>
                <span className="hidden sm:inline">Tạo bản dùng thử 0đ</span>
              </button>
              <a
                href="#kho-mau"
                className="min-h-[42px] sm:min-h-[48px] inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white/95 hover:bg-white active:scale-[0.98] text-[#0F291E] border border-[#D8CEBF] hover:border-[#0F291E]/50 text-xs sm:text-sm font-semibold transition-all shadow-2xs whitespace-nowrap"
              >
                <span>Chạy thử web mẫu</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-3.5 sm:gap-x-4 gap-y-1 text-[11px] sm:text-xs text-[#4A5550]">
              <span className="inline-flex items-center gap-1">
                <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#14532D] shrink-0" strokeWidth={2.5} />
                <span>Không cần thẻ</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#14532D] shrink-0" strokeWidth={2.5} />
                <span>Hoàn tiền 100% trong 7 ngày</span>
              </span>
            </div>
          </div>
        </div>

        {/* HERO BANNER CAROUSEL STAGE WITH BRUSHED GOLD & VELVET HOLIDAY FRAME */}
        <div
          className={`animate-hero-rise relative p-[1.5px] sm:p-[2px] rounded-[18px] sm:rounded-[28px] bg-gradient-to-r ${SLIDE_GLOW_RINGS[activeTemplate.id]} shadow-[0_24px_64px_-28px_rgba(153,27,27,0.3)] transition-all duration-500`}
          style={{ animationDelay: '180ms' }}
          onMouseMove={handleBannerMouseMove}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="relative rounded-[16.5px] sm:rounded-[26px] overflow-hidden bg-white">
            {/* Full-Scale, Unobstructed Website Showcase Viewport (Zero Dark Fog Overlay) */}
            <div className="relative h-[300px] sm:h-[460px] lg:h-[520px] w-full overflow-hidden bg-[#0F291E]">
              {HERO_TEMPLATES.map((tpl, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <div
                    key={tpl.id}
                    aria-hidden={!isCurrent}
                    className={`absolute inset-0 transition-all duration-700 ease-out ${
                      isCurrent
                        ? 'opacity-100 scale-100 pointer-events-auto z-10'
                        : 'opacity-0 scale-[1.02] pointer-events-none z-0'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenPreview(tpl)}
                      aria-label={`Mở demo tương tác ${tpl.name}`}
                      className="w-full h-full block text-left cursor-pointer focus-visible:outline-none"
                    >
                      <HeroDemoShowcase template={tpl} />
                    </button>

                    {/* Subtle Cursor-Reactive Sheen (Never Obscures Photography) */}
                    {isCurrent && bannerGlow.active && (
                      <div
                        aria-hidden="true"
                        className="hidden sm:block pointer-events-none absolute inset-0 transition-opacity duration-200"
                        style={{
                          background: `radial-gradient(420px circle at ${bannerGlow.x}% ${bannerGlow.y}%, rgba(254,243,199,0.14), rgba(212,160,62,0.06) 40%, transparent 72%)`,
                        }}
                      />
                    )}
                  </div>
                );
              })}

              {/* Floating High-Contrast Prev / Next Arrows */}
              <button
                type="button"
                onClick={goPrev}
                aria-label="Mẫu trước"
                className="hidden sm:inline-flex absolute left-3 lg:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#0F291E] border border-[#DFD6C7] shadow-[0_10px_25px_-6px_rgba(0,0,0,0.35)] items-center justify-center transition-all hover:scale-105 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Mẫu tiếp theo"
                className="hidden sm:inline-flex absolute right-3 lg:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#0F291E] border border-[#DFD6C7] shadow-[0_10px_25px_-6px_rgba(0,0,0,0.35)] items-center justify-center transition-all hover:scale-105 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Mobile Compact Counter */}
              <div className="sm:hidden absolute top-10 right-2.5 z-20 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-mono text-[#FDE68A] tabular-nums">
                {activeIndex + 1}/{total}
              </div>
            </div>

            {/* Dedicated Studio Action Dock Bar Below Viewport (Desktop + Mobile, 100% Unobstructed) */}
            <div className="bg-[#0F291E] text-white border-t border-[#D4A03E]/30 px-3.5 py-3 sm:px-6 sm:py-4 lg:px-7">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center justify-between sm:justify-start gap-3 min-w-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <Magnetic strength={9}>
                      <button
                        type="button"
                        onClick={() => onOpenPreview(activeTemplate)}
                        aria-label={`Mở demo ${activeTemplate.storeBrandName}`}
                        className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE68A] rounded-xl shrink-0"
                      >
                        <StoreBrandLogoMark
                          templateId={activeTemplate.id}
                          className="w-9 h-9 sm:w-11 sm:h-11 ring-1 ring-[#FDE68A]/35"
                        />
                      </button>
                    </Magnetic>
                    <div className="min-w-0">
                      <p className="text-[11px] sm:text-xs text-[#C7D7CE] font-medium truncate flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-[#FDE68A]/18 text-[#FDE68A] font-mono text-[10px] sm:text-[11px] font-bold shrink-0">
                          Mã {activeTemplate.code}
                        </span>
                        <span className="truncate">
                          {activeTemplate.categoryLabel} · {activeTemplate.storeDomain}
                        </span>
                      </p>
                      <h2 className="text-sm sm:text-lg lg:text-xl font-bold text-white leading-snug truncate mt-0.5">
                        {activeTemplate.name}
                      </h2>
                    </div>
                  </div>

                  {/* Mobile Compact Prev/Next */}
                  <div className="sm:hidden flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Mẫu trước"
                      className="w-8 h-8 rounded-lg bg-white/10 active:bg-white/20 text-white inline-flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Mẫu tiếp theo"
                      className="w-8 h-8 rounded-lg bg-white/10 active:bg-white/20 text-white inline-flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-3 shrink-0">
                  <span className="hidden lg:inline-block text-xs font-semibold text-[#FDE68A] mr-1 tabular-nums">
                    {activeTemplate.tier === 'free'
                      ? 'Miễn phí 0đ · Dùng ngay'
                      : activeTemplate.tier === 'flagship'
                        ? canAccessPro
                          ? 'Flagship Pro+ · Đã mở'
                          : 'Flagship Pro+ · Chạy thử miễn phí'
                        : canAccessPro
                          ? 'Gói Pro · Đã mở'
                          : 'Gói Pro · Chạy thử miễn phí'}
                  </span>
                  <Magnetic strength={6}>
                    <button
                      type="button"
                      onClick={() => onOpenPreview(activeTemplate)}
                      className="w-full sm:w-auto min-h-[38px] sm:min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-white hover:bg-[#FAF6EF] text-[#0F291E] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer shadow-sm"
                    >
                      <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span>Chạy thử demo</span>
                    </button>
                  </Magnetic>
                  <Magnetic strength={6}>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectTemplateForForm(
                          activeTemplate.formIndustryValue,
                          activeTemplate.code,
                          activeTemplate.tier,
                        )
                      }
                      className="btn-shine w-full sm:w-auto min-h-[38px] sm:min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#14532D] via-[#0F291E] to-[#14532D] hover:brightness-110 text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer shadow-md border border-[#D4A03E]/45"
                    >
                      {activeTemplate.tier !== 'free' && !canAccessPro && (
                        <Lock className="w-3.5 h-3.5 text-[#FDE68A]" />
                      )}
                      <span>Chọn mẫu {activeTemplate.code}</span>
                      <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FDE68A]" />
                    </button>
                  </Magnetic>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Interactive Slide Dots */}
        <div className="mt-3.5 sm:mt-5 flex items-center justify-center gap-1.5 sm:gap-2">
          {HERO_TEMPLATES.map((tpl, idx) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Chuyển đến slide ${tpl.name}`}
              className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 cursor-pointer ${
                idx === activeIndex
                  ? themeMode === 'christmas_2026'
                    ? 'w-8 sm:w-10 bg-gradient-to-r from-[#991B1B] via-[#D4A03E] to-[#14532D]'
                    : 'w-8 sm:w-10 bg-gradient-to-r from-[#14532D] via-[#D4A03E] to-[#0F291E]'
                  : 'w-1.5 sm:w-2 bg-[#D6CEC2] hover:bg-[#B8AE9F]'
              }`}
            />
          ))}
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
