import {
  useState,
  useEffect,
  useCallback,
  useMemo,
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
  Star,
  ShoppingBag,
  UserPlus,
  Snowflake,
  Phone,
  Copy,
  ExternalLink,
  Lock,
} from 'lucide-react';
import {
  formatVND,
  STORE_TEMPLATES,
  type StoreProduct,
  type StoreTemplate,
  type TemplateTier,
} from '../data/templates';
import { useAuth } from '../contexts/AuthContext';
import { SafeImage } from './SafeImage';
import { HeroDemoShowcase } from './HeroDemoShowcase';
import { Magnetic, StoreBrandLogoMark } from './MagneticLogoItem';
import { CONTACT_CHANNELS } from './FloatingZaloButton';
import { ChristmasTreePet } from './ChristmasTreePet';

interface HeroBannerCarouselProps {
  onOpenPreview: (template: StoreTemplate) => void;
  onOpenProductPreview: (template: StoreTemplate, productId: string) => void;
  onSelectTemplateForForm: (
    industry: string,
    templateCode?: string,
    tier?: TemplateTier,
  ) => void;
  onOpenRegister: () => void;
  snowEnabled: boolean;
  onToggleSnow: () => void;
}

const KEY_METRICS = [
  { value: '0đ', label: '12 mẫu miễn phí trải nghiệm' },
  { value: 'Pro · SVIP', label: 'Mở khóa P6 & P7 Flagship' },
  { value: '14 mẫu', label: 'Đa ngành · Chạy thử thật' },
  { value: '0343 758 848', label: 'Zalo tư vấn thuê & làm web' },
];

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

type SampleFilter =
  | 'all'
  | 'wholesale-fashion'
  | 'tech-store'
  | 'local-brand'
  | 'cosmetics'
  | 'food-order';

function formatSoldShort(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace('.0', '')}k`;
  }
  return String(count);
}

export function HeroBannerCarousel({
  onOpenPreview,
  onOpenProductPreview,
  onSelectTemplateForForm,
  onOpenRegister,
  snowEnabled,
  onToggleSnow,
}: HeroBannerCarouselProps) {
  const { canAccessPro } = useAuth();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [sampleFilter, setSampleFilter] = useState<SampleFilter>('all');
  const [copiedZalo, setCopiedZalo] = useState(false);
  const [bannerGlow, setBannerGlow] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });
  const touchStartX = useRef<number | null>(null);

  const handleCopyZalo = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(CONTACT_CHANNELS.phoneRaw).catch(() => {});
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

  const showcasedSamples = useMemo<Array<{ template: StoreTemplate; product: StoreProduct }>>(() => {
    const commerceTemplates = HERO_TEMPLATES.filter((t) =>
      ['wholesale-fashion', 'tech-store', 'local-brand', 'cosmetics', 'food-order'].includes(t.id),
    );
    if (sampleFilter === 'all') {
      return commerceTemplates
        .slice(0, 4)
        .filter((tpl) => tpl.products.length > 0)
        .map((tpl) => ({
          template: tpl,
          product: tpl.products[0],
        }));
    }
    const targetStore = HERO_TEMPLATES.find((t) => t.id === sampleFilter);
    if (!targetStore || targetStore.products.length === 0) return [];
    return targetStore.products.slice(0, 4).map((product) => ({
      template: targetStore,
      product,
    }));
  }, [sampleFilter]);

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
        {/* Quiet Unboxed Seasonal Metadata Row + Snow Toggle */}
        <div className="mb-3.5 sm:mb-6 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-[#5C6661] animate-hero-rise">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="font-semibold text-[#991B1B]">Mùa Giáng Sinh 2026</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#14532D] font-medium">
              Mở bán 10 suất đầu tiên gói Pro chỉ 50.000đ tháng đầu
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSnow}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/90 hover:bg-white border border-[#E5DDD2] text-[11px] font-semibold text-[#14532D] transition-colors cursor-pointer"
          >
            <Snowflake className="w-3.5 h-3.5 text-[#B7791F]" />
            <span>{snowEnabled ? 'Tuyết rơi: Bật' : 'Tuyết rơi: Tắt'}</span>
          </button>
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

            <p className="text-xs sm:text-[15px] text-[#4A5550] leading-[1.65] max-w-lg">
              Trọn bộ <strong className="text-[#141A17] font-semibold">14 mẫu đa ngành</strong> sẵn giỏ hàng, trưng bày thương hiệu, đặt lịch &amp; VietQR — bàn giao nhanh trong 48h.
            </p>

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
                    Zalo tư vấn thuê &amp; làm web riêng:
                  </p>
                  <a
                    href={CONTACT_CHANNELS.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-base sm:text-xl font-extrabold font-mono tabular-nums tracking-tight text-[#0055D4] hover:text-[#003FA3] leading-snug"
                  >
                    <span>{CONTACT_CHANNELS.phoneDisplay}</span>
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-1.5 sm:gap-2 shrink-0">
                <a
                  href={CONTACT_CHANNELS.zaloUrl}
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
                  href={`tel:${CONTACT_CHANNELS.phoneRaw}`}
                  aria-label={`Gọi điện ${CONTACT_CHANNELS.phoneDisplay}`}
                  title={`Gọi ngay ${CONTACT_CHANNELS.phoneDisplay}`}
                  className="hidden sm:inline-flex w-9 h-9 rounded-lg bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-emerald-200 text-emerald-800 items-center justify-center transition-colors shrink-0"
                >
                  <Phone className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Desktop Interactive Pet + Primary Register CTA & Secondary Demo Showcase CTA */}
          <div
            className="flex flex-col sm:items-end gap-2.5 sm:gap-3.5 shrink-0 animate-hero-rise"
            style={{ animationDelay: '100ms' }}
          >
            {/* Interactive Cartoon Christmas Tree Pet + "Bảng giá" Directly Under Tree's Feet (PC / Laptop Only) */}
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
                      ? 'Miễn phí trải nghiệm 0đ'
                      : canAccessPro
                        ? 'Đã mở khóa Hạng Pro+'
                        : 'Độc quyền Hạng Pro / SVIP / SSVIP'}
                  </span>
                  <Magnetic strength={6}>
                    <button
                      type="button"
                      onClick={() => onOpenPreview(activeTemplate)}
                      className="w-full sm:w-auto min-h-[38px] sm:min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-white hover:bg-[#FAF6EF] text-[#0F291E] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer shadow-sm"
                    >
                      {activeTemplate.tier === 'pro' && !canAccessPro ? (
                        <>
                          <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#991B1B]" />
                          <span>Mở khóa Pro+</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                          <span>Chạy thử demo</span>
                        </>
                      )}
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
                      className="btn-shine w-full sm:w-auto min-h-[38px] sm:min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#991B1B] via-[#B91C1C] to-[#7F1D1D] hover:brightness-110 text-white text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer shadow-md border border-[#FDE68A]/30"
                    >
                      <span>Nhận mẫu {activeTemplate.code}</span>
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
                  ? 'w-8 sm:w-10 bg-gradient-to-r from-[#991B1B] via-[#D4A03E] to-[#14532D]'
                  : 'w-1.5 sm:w-2 bg-[#D6CEC2] hover:bg-[#B8AE9F]'
              }`}
            />
          ))}
        </div>

        {/* FEATURED LIVE SAMPLE PRODUCTS — Crisp 2x2 Grid on Mobile, 4-Col on Desktop */}
        <div className="mt-7 sm:mt-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div>
              <p className="text-[11px] sm:text-xs font-medium text-[#5C6661]">
                Bấm sản phẩm để mở trực tiếp trên web bán hàng demo (tối ưu chuẩn điện thoại)
              </p>
              <h2 className="text-base sm:text-2xl font-bold text-[#141A17] mt-0.5 sm:mt-1">
                Sản phẩm mẫu chuẩn thương mại điện tử
              </h2>
            </div>

            {/* Interactive Niche Filter Segmented Control */}
            <div
              role="group"
              aria-label="Lọc sản phẩm mẫu theo ngành hàng"
              className="flex items-center gap-1 p-1 rounded-xl bg-white/95 border border-[#E5DDD2] shadow-2xs overflow-x-auto no-scrollbar"
            >
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'wholesale-fashion', label: 'Kho Sỉ (A1)' },
                  { id: 'tech-store', label: 'Điện Tử (A2)' },
                  { id: 'local-brand', label: 'Local Brand (B1)' },
                  { id: 'cosmetics', label: 'Mỹ Phẩm (B2)' },
                  { id: 'food-order', label: 'Đồ Ăn F&B (P3)' },
                ] as const
              ).map((tab) => {
                const isSelected = sampleFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setSampleFilter(tab.id);
                      if (tab.id !== 'all') {
                        const matchedIdx = HERO_TEMPLATES.findIndex((t) => t.id === tab.id);
                        if (matchedIdx !== -1) setActiveIndex(matchedIdx);
                      }
                    }}
                    className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F291E] text-[#FDE68A] shadow-xs'
                        : 'text-[#4A5550] hover:text-[#141A17]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Mobile App-Style Grid -> 4-Column Desktop Grid */}
          <div
            key={sampleFilter}
            className="animate-panel-enter grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5"
          >
            {showcasedSamples.map(({ template, product }) => (
              <article
                key={`${template.id}-${product.id}`}
                className="group rounded-xl sm:rounded-2xl bg-white border border-[#E5DDD2] hover:border-[#CA9438] overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_-22px_rgba(153,27,27,0.22)]"
              >
                {/* 4:3 Product Image */}
                <button
                  type="button"
                  onClick={() => onOpenProductPreview(template, product.id)}
                  className={`relative aspect-[4/3] w-full overflow-hidden text-left cursor-pointer focus-visible:outline-none ${
                    product.imageFit === 'contain' ? 'bg-white p-2 sm:p-3' : 'bg-[#F5EFE6]'
                  }`}
                >
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                      product.imageFit === 'contain' ? 'object-contain' : 'object-cover'
                    }`}
                  />
                  {product.badgeText && (
                    <span className="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded bg-white/94 backdrop-blur-sm text-[9px] sm:text-[11px] font-semibold text-[#141A17] shadow-xs border border-[#E5DDD2]">
                      {product.badgeText}
                    </span>
                  )}
                  <span className="absolute top-1.5 right-1.5 sm:top-3 sm:right-3 px-1.5 py-0.5 rounded bg-[#0F291E]/90 text-[#FDE68A] font-mono text-[9px] sm:text-[10px] font-bold">
                    {template.code}
                  </span>
                </button>

                {/* Compact Mobile Card Body, Full Desktop Body */}
                <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 sm:gap-3.5">
                  <div>
                    <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs text-[#5C6661]">
                      <span className="truncate font-medium text-[#4A5550]">
                        {template.storeBrandName}
                      </span>
                      <span className="inline-flex items-center gap-0.5 shrink-0 tabular-nums">
                        <Star className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 fill-[#D4A03E] text-[#D4A03E]" />
                        <span className="font-semibold text-[#141A17]">
                          {product.rating ?? 4.9}
                        </span>
                        <span className="hidden sm:inline" aria-hidden="true">·</span>
                        <span className="hidden sm:inline">{formatSoldShort(product.soldCount)}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenProductPreview(template, product.id)}
                      className="mt-1 sm:mt-1.5 text-left block w-full cursor-pointer"
                    >
                      <h3 className="text-[11px] sm:text-sm font-semibold text-[#141A17] line-clamp-2 leading-snug group-hover:text-[#991B1B] transition-colors">
                        {product.name}
                      </h3>
                    </button>

                    <p className="hidden sm:block mt-1 text-xs text-[#5C6661] line-clamp-1">
                      {product.category} · {template.storeDomain}
                    </p>
                  </div>

                  <div className="pt-2 sm:pt-3 border-t border-[#F0E9DF] space-y-2 sm:space-y-3">
                    <div className="flex flex-wrap items-baseline gap-1 sm:gap-2 tabular-nums">
                      <span className="text-xs sm:text-base font-bold text-[#991B1B]">
                        {formatVND(product.price)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-[10px] sm:text-xs text-[#8A837A] line-through">
                          {formatVND(product.originalPrice)}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProductPreview(template, product.id)}
                        className="min-h-[34px] sm:min-h-[38px] inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-[#0F291E] hover:bg-[#163B2B] active:scale-[0.97] text-white text-[11px] sm:text-xs font-semibold transition-all whitespace-nowrap cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 text-[#FDE68A]" />
                        <span>Xem sản phẩm</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenPreview(template)}
                        className="hidden sm:inline-flex min-h-[38px] items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#F5EFE6] hover:bg-[#ECE3D5] text-[#141A17] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>Vào shop</span>
                        <ArrowRight className="w-3 h-3 shrink-0" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Crisp Winter Frosted Metrics Strip — Compact 2x2 on Mobile */}
      <div className="border-t border-[#E5DDD2] bg-white/88 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-9">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-7 lg:gap-0 lg:divide-x lg:divide-[#E5DDD2]">
            {KEY_METRICS.map((metric) => (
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
