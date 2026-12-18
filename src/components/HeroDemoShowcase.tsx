import {
  ArrowRight,
  CalendarCheck2,
  Check,
  Clock,
  Coffee,
  Download,
  GraduationCap,
  MessageCircle,
  PlayCircle,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
  Wind,
} from 'lucide-react';
import { formatVND, IMAGES, type StoreTemplate } from '../data/templates';
import { SafeImage } from './SafeImage';
import { getStoreVisualSystem } from './preview/storeVisualSystems';

interface HeroDemoShowcaseProps {
  template: StoreTemplate;
}

/**
 * Full-scale, edge-to-edge browser showcase for the Homepage Hero Carousel.
 * Mirrors the exact color palette, typography, photography, and layout architecture
 * of each upgraded interactive demo website — with zero wasted side margins and
 * crisp, legible desktop-scale visuals.
 */
export function HeroDemoShowcase({ template }: HeroDemoShowcaseProps) {
  const isDarkSite =
    template.id === 'tech-store' ||
    template.id === 'portfolio-free' ||
    template.id === 'wholesale-fashion' ||
    template.id === 'local-brand';

  const isFree = template.tier === 'free';

  return (
    <div
      className={`w-full h-full flex flex-col overflow-hidden select-none ${
        template.id === 'tech-store' ? 'bg-[#090D16]' : 'bg-white'
      }`}
    >
      {/* Crisp Browser Window Chrome Bar */}
      <div
        className={`shrink-0 h-8 sm:h-9 px-3 sm:px-4 border-b flex items-center justify-between gap-3 ${
          isDarkSite
            ? 'bg-[#0F141F] border-white/10 text-slate-300'
            : 'bg-[#F5F2EC] border-[#E4DDD2] text-slate-600'
        }`}
      >
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-400/90" />
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400/90" />
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/90" />
        </div>

        <div
          className={`flex-1 max-w-md mx-auto h-5 sm:h-6 rounded-md px-3 flex items-center justify-center gap-1.5 border ${
            isDarkSite
              ? 'bg-[#080C14] border-white/10 text-slate-300'
              : 'bg-white border-[#DFD7CA] text-slate-600'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              template.id === 'tech-store' ? 'bg-[#38BDF8]' : 'bg-emerald-500'
            }`}
          />
          <span className="text-[10px] sm:text-xs font-mono font-medium truncate">
            https://{template.storeDomain}
          </span>
        </div>

        <span
          className={`px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-mono font-bold shrink-0 ${
            template.id === 'tech-store'
              ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
              : isFree
                ? 'bg-emerald-100 text-emerald-800'
                : isDarkSite
                  ? 'bg-white/12 text-[#FDE68A]'
                  : 'bg-[#991B1B]/10 text-[#991B1B]'
          }`}
        >
          {template.code}
        </span>
      </div>

      {/* Full-Scale Website Viewport */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {renderFullDemoHero(template)}
      </div>
    </div>
  );
}

function renderFullDemoHero(template: StoreTemplate) {
  const firstSlide = template.heroSlides[0];
  const visual = getStoreVisualSystem(template.id, template.brandTheme.storeHotline);

  switch (template.id) {
    /* =========================================================================
     * B1: LOCAL BRAND — FULL-BLEED CINEMATIC EDITORIAL MAGAZINE LOOKBOOK
     * ========================================================================= */
    case 'local-brand': {
      const slideImg = firstSlide?.image ?? template.heroImage;
      const slides = template.heroSlides;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#FAF7F2] text-[#171513]">
          {/* Editorial Top Header */}
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-[#FAF7F2] border-b border-[#E6DFD5] flex items-center justify-between gap-4">
            <span className="font-holiday-serif italic font-bold tracking-[0.12em] text-sm sm:text-lg text-[#171513]">
              MỘC STUDIO
            </span>
            <div className="hidden md:flex items-center gap-6 text-xs uppercase tracking-[0.14em] font-semibold text-[#6E655E]">
              <span className="text-[#171513] border-b-2 border-[#881337] pb-0.5">Lookbook</span>
              {template.storeCategories.slice(1, 4).map((cat) => (
                <span key={cat}>{cat}</span>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#171513] text-[#FAF7F2] text-[11px] sm:text-xs font-semibold">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Giỏ hàng (1)</span>
            </span>
          </div>

          {/* Full-Bleed Magazine Hero Stage */}
          <div className="relative flex-1 min-h-0 bg-[#171513] overflow-hidden">
            <SafeImage
              src={slideImg}
              alt={firstSlide?.title ?? template.name}
              className="w-full h-full object-cover object-[center_20%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#12100E]/88 via-[#12100E]/42 to-[#12100E]/10" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#12100E]/85 via-transparent to-[#12100E]/20" />

            <div className="absolute inset-0 p-5 sm:p-8 lg:p-10 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[10px] sm:text-xs uppercase tracking-[0.22em] text-[#FAF7F2]/85">
                <span>{visual.carouselPillLabel}</span>
                <span className="font-mono tabular-nums">NO. 01 / 0{slides.length || 3}</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="max-w-xl space-y-2 sm:space-y-2.5">
                  <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#E8D5C4] font-semibold">
                    {firstSlide?.kicker ?? 'BST Thu Đông 2026'}
                  </p>
                  <h3 className="font-holiday-serif italic font-semibold text-2xl sm:text-4xl lg:text-[2.6rem] leading-[1.08] text-white">
                    {firstSlide?.title ?? 'Sắc Thu Trên Từng Đường Cắt'}
                  </h3>
                  <p className="hidden sm:block text-sm text-[#EAE2D9] leading-relaxed max-w-lg line-clamp-2">
                    {firstSlide?.subtitle}
                  </p>
                </div>

                {/* Featured Product Glass Card on Right (Desktop) */}
                {template.products[0] && (
                  <div className="hidden lg:flex items-center gap-3 p-3 bg-[#FAF7F2]/95 backdrop-blur-md text-[#171513] border border-[#E5DDD2] max-w-[290px] shrink-0 shadow-xl">
                    <div className="w-16 h-16 overflow-hidden bg-[#EFE8DD] shrink-0">
                      <SafeImage
                        src={template.products[0].image}
                        alt={template.products[0].name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider font-bold text-[#881337]">
                        Thiết kế nổi bật
                      </p>
                      <p className="text-xs font-bold text-[#171513] line-clamp-1 mt-0.5">
                        {template.products[0].name}
                      </p>
                      <p className="text-sm font-extrabold text-[#171513] tabular-nums mt-0.5">
                        {formatVND(template.products[0].price)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Magazine Chapter Rail */}
          <div className="shrink-0 bg-[#FAF7F2] border-t border-[#E6DFD5] px-4 sm:px-7 py-2.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-5 overflow-hidden">
              {slides.slice(0, 3).map((s, idx) => (
                <span
                  key={s.id}
                  className={`text-[11px] sm:text-xs whitespace-nowrap pb-0.5 border-b-2 ${
                    idx === 0
                      ? 'border-[#881337] text-[#171513] font-bold'
                      : 'border-transparent text-[#877E75]'
                  }`}
                >
                  <span className="font-mono mr-1.5 text-[10px]">0{idx + 1}</span>
                  {s.kicker}
                </span>
              ))}
            </div>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-[#881337] uppercase tracking-wider shrink-0">
              <span>{firstSlide?.ctaLabel ?? 'Khám phá BST'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * A1: WHOLESALE FASHION — ASYMMETRIC ESPRESSO & FULL-HEIGHT LOOKBOOK SPLIT
     * ========================================================================= */
    case 'wholesale-fashion': {
      const slideImg = firstSlide?.image ?? template.heroImage;
      const slides = template.heroSlides;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F6F2EA] text-[#1E1915]">
          {/* Header */}
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-[#FFFDF9] border-b border-[#E2D8C8] flex items-center justify-between gap-4">
            <span className="text-xs sm:text-base font-extrabold tracking-[0.06em] uppercase text-[#1E1915]">
              {template.storeBrandName}
            </span>
            <div className="hidden md:flex items-center gap-5 text-xs font-semibold text-[#6E6053]">
              {template.storeCategories.slice(0, 4).map((cat, i) => (
                <span
                  key={cat}
                  className={i === 0 ? 'text-[#1E1915] font-bold border-b-2 border-[#9A4B16] pb-0.5' : ''}
                >
                  {cat}
                </span>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E1915] text-[#FAF5EC] text-[11px] sm:text-xs font-bold">
              <ShoppingBag className="w-3.5 h-3.5 text-[#D9A76A]" />
              <span>Giỏ sỉ (5)</span>
            </span>
          </div>

          {/* 50/50 Asymmetric Split Lookbook */}
          <div className="flex-1 min-h-0 grid grid-cols-12 bg-[#1E1915] text-[#FAF5EC]">
            {/* Left Editorial Espresso Panel */}
            <div className="col-span-7 sm:col-span-6 p-4 sm:p-8 lg:p-10 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between text-[10px] sm:text-xs font-mono text-[#D9A76A]">
                <span className="truncate">XƯỞNG MAY TRỰC TIẾP · SỈ TỪ 5 SP</span>
                <span className="shrink-0 font-bold tabular-nums">01 / 0{slides.length || 3}</span>
              </div>

              <div className="space-y-2 sm:space-y-3">
                <p className="text-[10px] sm:text-xs uppercase tracking-[0.18em] text-[#C8B9A6] font-semibold">
                  {firstSlide?.kicker ?? 'Bảng sỉ Thu Đông 2026'}
                </p>
                <h3 className="font-holiday-serif font-bold text-xl sm:text-3xl lg:text-4xl leading-[1.12] text-[#FFFDF9]">
                  {firstSlide?.title ?? 'Kho Sỉ Thời Trang Chuẩn Form'}
                </h3>
                <p className="hidden sm:block text-xs sm:text-sm text-[#D5C9BA] leading-relaxed line-clamp-2 max-w-md">
                  {firstSlide?.subtitle}
                </p>
              </div>

              {/* Live 3-Tier Wholesale Price Strip */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 max-w-md">
                  {[
                    { qty: 'Từ 5 bộ', price: '345k', active: false },
                    { qty: 'Từ 20 bộ', price: '310k', active: true },
                    { qty: 'Từ 50 bộ', price: '279k', active: false },
                  ].map((tier) => (
                    <div
                      key={tier.qty}
                      className={`rounded-lg px-2 py-1.5 sm:py-2 text-center border ${
                        tier.active
                          ? 'bg-[#D97706]/20 border-[#D97706] text-[#FDE68A]'
                          : 'bg-white/5 border-white/12 text-[#D5C9BA]'
                      }`}
                    >
                      <p className="text-[9px] sm:text-[11px] font-medium">{tier.qty}</p>
                      <p className="text-xs sm:text-base font-extrabold tabular-nums">
                        {tier.price}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="hidden sm:flex items-center gap-3 pt-1">
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D97706] text-white text-xs font-bold">
                    <span>{firstSlide?.ctaLabel ?? 'Xem bảng giá sỉ'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-mono text-[#D9A76A]">Mã mở sỉ: SI2026</span>
                </div>
              </div>
            </div>

            {/* Right Full-Bleed Lookbook Photography */}
            <div className="col-span-5 sm:col-span-6 relative overflow-hidden bg-[#2B231D]">
              <SafeImage
                src={slideImg}
                alt={firstSlide?.title ?? template.name}
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1915]/55 via-transparent to-transparent" />

              {/* Real Thumbnail Rail */}
              {slides.length > 1 && (
                <div className="hidden sm:flex absolute bottom-4 right-4 items-center gap-2 p-1.5 rounded-xl bg-[#1E1915]/82 backdrop-blur-md border border-white/15">
                  {slides.slice(0, 3).map((s, idx) => (
                    <div
                      key={s.id}
                      className={`w-14 h-10 rounded-lg overflow-hidden border-2 ${
                        idx === 0 ? 'border-[#D97706]' : 'border-transparent opacity-65'
                      }`}
                    >
                      <SafeImage
                        src={s.image}
                        alt={s.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * A2: TECH STORE — DARK OBSIDIAN HARDWARE SHOWROOM
     * ========================================================================= */
    case 'tech-store': {
      const slideImg = firstSlide?.image ?? template.heroImage;
      const slides = template.heroSlides;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#090D16] text-white">
          {/* Top Electric Cobalt Hairline */}
          <div className="h-[2px] w-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-transparent shrink-0" />

          {/* Dark Showroom Header */}
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-[#0D1321] border-b border-[#1E293B] flex items-center justify-between gap-4">
            <span className="text-xs sm:text-base font-extrabold tracking-[0.08em] uppercase text-white">
              MINH KHÔI <span className="text-[#38BDF8]">TECH</span>
            </span>
            <div className="hidden md:flex items-center gap-5 text-xs font-semibold text-[#94A3B8]">
              <span className="text-[#38BDF8] border-b-2 border-[#38BDF8] pb-0.5">Điện thoại</span>
              <span>Âm thanh</span>
              <span>So sánh máy</span>
              <span>Bảo hành IMEI</span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7] text-white text-[11px] sm:text-xs font-bold">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Giỏ (1)</span>
            </span>
          </div>

          {/* Obsidian Hardware Stage */}
          <div className="relative flex-1 min-h-0 grid grid-cols-12 items-center px-4 sm:px-8 lg:px-10 py-4 gap-4 sm:gap-8 overflow-hidden bg-[#0B1220]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-12 w-80 h-80 rounded-full bg-[#0284C7]/20 blur-3xl"
            />

            <div className="col-span-7 relative z-10 space-y-2.5 sm:space-y-3.5">
              <p className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#38BDF8]">
                {firstSlide?.kicker ?? 'FLAGSHIP CHÍNH HÃNG VN/A'}
              </p>
              <h3 className="text-xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-[1.1] text-white">
                {firstSlide?.title ?? 'ProPhone 14 Pro — Hiệu Năng Đỉnh Cao'}
              </h3>
              <p className="hidden sm:block text-xs sm:text-sm text-[#94A3B8] leading-relaxed max-w-lg line-clamp-2">
                {firstSlide?.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] sm:text-xs font-mono text-[#CBD5E1]">
                <span>VN/A NGUYÊN SEAL</span>
                <span className="text-[#38BDF8]">·</span>
                <span>TRẢ GÓP 0%</span>
                <span className="text-[#38BDF8]">·</span>
                <span>IMEI ĐIỆN TỬ</span>
              </div>

              <div className="pt-1 flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0284C7] text-white text-xs sm:text-sm font-bold shadow-lg shadow-sky-900/40">
                  <span>{firstSlide?.ctaLabel ?? 'Xem cấu hình'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
                {template.products[0] && (
                  <span className="hidden sm:inline-block text-sm sm:text-base font-extrabold text-[#38BDF8] tabular-nums">
                    {formatVND(template.products[0].price)}
                  </span>
                )}
              </div>
            </div>

            {/* Right Framed Hardware Stage */}
            <div className="col-span-5 relative z-10 h-full max-h-[290px] flex items-center justify-center">
              <div className="w-full h-full rounded-2xl overflow-hidden border border-[#243654] bg-[#0F172A] shadow-2xl">
                <SafeImage
                  src={slideImg}
                  alt={firstSlide?.title ?? template.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Bottom Tech Chapter Strip */}
          <div className="shrink-0 border-t border-[#1B2740] bg-[#080E1A] px-4 sm:px-8 py-2.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-hidden">
              {slides.slice(0, 3).map((s, idx) => (
                <span
                  key={s.id}
                  className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 ${
                    idx === 0
                      ? 'bg-[#0284C7]/20 text-[#38BDF8] border border-[#38BDF8]/40'
                      : 'text-[#64748B]'
                  }`}
                >
                  <span className="font-mono text-[10px]">0{idx + 1}</span>
                  <span className="max-w-[160px] truncate">{s.title}</span>
                </span>
              ))}
            </div>
            <span className="hidden sm:inline text-[11px] font-mono text-[#38BDF8] shrink-0">
              1 ĐỔI 1 · 30 NGÀY
            </span>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * B2: COSMETICS — APOTHECARY SAGE BOTANICAL SPLIT
     * ========================================================================= */
    case 'cosmetics': {
      const slideImg = firstSlide?.image ?? template.heroImage;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F2F6F3] text-[#123127]">
          {/* Botanical Header */}
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-[#FCFDFC] border-b border-[#D6E3DB] flex items-center justify-between gap-4">
            <span className="font-holiday-serif font-bold tracking-wider text-sm sm:text-lg text-[#123127]">
              LÀNG DA BOTANICAL
            </span>
            <div className="hidden md:flex items-center gap-5 text-xs font-semibold text-[#527063]">
              <span className="text-[#123127] border-b-2 border-[#2E6B53] pb-0.5">Tinh chất</span>
              <span>Chống nắng</span>
              <span>Combo Routine</span>
              <span>Soi da</span>
            </div>
            <span className="px-3 py-1.5 rounded-full bg-[#123127] text-white text-[11px] sm:text-xs font-semibold">
              Tư vấn da Zalo
            </span>
          </div>

          {/* Soft Sage Apothecary Split */}
          <div className="flex-1 min-h-0 grid grid-cols-12 bg-[#E6F0EA]">
            <div className="col-span-7 sm:col-span-6 p-4 sm:p-8 lg:p-10 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#2E6B53]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">BOTANICAL LAB · CHUẨN DA LIỄU · THUẦN CHAY</span>
              </div>

              <div className="space-y-2 sm:space-y-2.5">
                <p className="text-xs font-semibold text-[#527063]">
                  {firstSlide?.kicker ?? 'Phác đồ phục hồi da 28 ngày'}
                </p>
                <h3 className="font-holiday-serif font-bold text-xl sm:text-3xl lg:text-[2.15rem] leading-[1.14] text-[#123127]">
                  {firstSlide?.title ?? 'Tinh Chất Sáng Da & Phục Hồi Thuần Chay'}
                </h3>
                <p className="hidden sm:block text-xs sm:text-sm text-[#39574B] leading-relaxed line-clamp-2 max-w-md">
                  {firstSlide?.subtitle}
                </p>
              </div>

              {/* 2 Real Product Highlight Chips */}
              <div className="space-y-2.5">
                <div className="hidden sm:grid grid-cols-2 gap-2.5 max-w-md">
                  {template.products.slice(0, 2).map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl bg-white/95 border border-[#CFE0D5] p-2 flex items-center gap-2.5"
                    >
                      <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 bg-[#EDF3EF]">
                        <SafeImage
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#123127] truncate">{p.name}</p>
                        <p className="text-xs font-extrabold text-[#1E6B4F] tabular-nums">
                          {formatVND(p.price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#123127] text-white text-xs font-semibold">
                    <span>{firstSlide?.ctaLabel ?? 'Khám phá Routine'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="hidden sm:inline text-xs font-semibold text-[#2E6B53]">
                    Combo tiết kiệm 140k
                  </span>
                </div>
              </div>
            </div>

            {/* Right Sunlit Botanical Photo Frame */}
            <div className="col-span-5 sm:col-span-6 p-3 sm:p-5 flex items-center justify-center">
              <div className="w-full h-full rounded-2xl overflow-hidden border border-white/90 shadow-xl">
                <SafeImage
                  src={slideImg}
                  alt={firstSlide?.title ?? template.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P3: FOOD ORDER — FULL-BLEED CULINARY SHOWCASE + LIVE TOPPING CARD
     * ========================================================================= */
    case 'food-order': {
      const slideImg = firstSlide?.image ?? template.heroImage;
      const featuredDish = template.products[0];
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#FFFBF2] text-[#163A28]">
          {/* Kitchen Header */}
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-[#163A28] text-[#FFFBF2] flex items-center justify-between gap-4">
            <span className="text-xs sm:text-base font-extrabold tracking-wide text-[#FDE6B8]">
              BẾP NHÀ MỘC · EAT CLEAN
            </span>
            <div className="hidden md:flex items-center gap-5 text-xs font-semibold text-[#C5DFD0]">
              <span className="text-white border-b-2 border-[#D95D24] pb-0.5">Món chính</span>
              <span>Combo tuần</span>
              <span>Nước ép sạch</span>
              <span>0% phí sàn</span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D95D24] text-white text-[11px] sm:text-xs font-bold">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Giỏ (2)</span>
            </span>
          </div>

          {/* Full-Bleed Culinary Photo Stage */}
          <div className="relative flex-1 min-h-0 bg-[#102B1D] overflow-hidden">
            <SafeImage
              src={slideImg}
              alt={firstSlide?.title ?? template.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#102B1D]/94 via-[#102B1D]/68 to-[#102B1D]/20" />

            <div className="absolute inset-0 p-5 sm:p-8 lg:p-10 flex items-center justify-between gap-6">
              <div className="max-w-lg space-y-2.5 sm:space-y-3.5 text-white">
                <span className="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#FBBF24]">
                  {firstSlide?.kicker ?? 'BẾP TƯƠI MỖI NGÀY · GIAO NÓNG 30 PHÚT'}
                </span>
                <h3 className="text-xl sm:text-3xl lg:text-4xl font-extrabold leading-[1.12] text-[#FFFDF7]">
                  {firstSlide?.title ?? 'Thực Đơn Eat Clean Chuẩn Calo & Macro'}
                </h3>
                <p className="hidden sm:block text-sm text-[#DCECE2] leading-relaxed line-clamp-2">
                  {firstSlide?.subtitle}
                </p>
                <div className="pt-1 flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D95D24] text-white text-xs sm:text-sm font-bold shadow-lg">
                    <span>{firstSlide?.ctaLabel ?? 'Đặt món ngay'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </span>
                  <span className="hidden sm:inline text-xs font-semibold text-[#FDE6B8]">
                    Thanh toán VietQR · Không chiết khấu app
                  </span>
                </div>
              </div>

              {/* Live Dish & Topping Card on Right (Desktop) */}
              {featuredDish && (
                <div className="hidden lg:flex flex-col w-[275px] rounded-2xl bg-[#FFFBF2] text-[#163A28] p-4 shadow-2xl border border-[#EFE2CE] shrink-0 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-[#163A28] text-[#FDE6B8] text-[10px] font-bold">
                      {featuredDish.caloriesLabel ?? '465 kcal'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {featuredDish.rating ?? 4.9}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-extrabold leading-snug">{featuredDish.name}</p>
                    <p className="text-base font-black text-[#D95D24] tabular-nums mt-0.5">
                      {formatVND(featuredDish.price)}
                    </p>
                  </div>
                  <div className="space-y-1 text-[11px] text-[#4C5F54] border-t border-[#EFE2CE] pt-2">
                    <p className="flex items-center gap-1.5 font-semibold text-[#163A28]">
                      <Check className="w-3.5 h-3.5 text-[#D95D24]" />
                      + Thêm trứng lòng đào (+10k)
                    </p>
                    <p className="flex items-center gap-1.5 font-semibold text-[#163A28]">
                      <Check className="w-3.5 h-3.5 text-[#D95D24]" />
                      + Thêm bơ sáp tươi (+15k)
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * F1: PORTFOLIO — SWISS GALLERY MONOGRAPH EXHIBITION STAGE
     * ========================================================================= */
    case 'portfolio-free': {
      const data = template.portfolioData;
      const featuredProj = data?.projects[0];
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F5F3EE] text-[#0A0A0A]">
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-[#F5F3EE] border-b border-[#0A0A0A]/15 flex items-center justify-between">
            <span className="text-sm sm:text-base font-black tracking-[0.16em] uppercase">
              MINH ANH<span className="text-[#E11D48]">.</span>
            </span>
            <div className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-neutral-500">
              <span className="text-[#0A0A0A] border-b-2 border-[#E11D48] pb-0.5">Triển lãm</span>
              <span>Kỹ năng</span>
              <span>Dự án (04)</span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0A] text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider">
              <MessageCircle className="w-3.5 h-3.5 text-[#E11D48]" />
              <span>Liên hệ Zalo</span>
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12 bg-[#0A0A0A] text-white">
            {/* Left Swiss Editorial Canvas */}
            <div className="col-span-7 sm:col-span-6 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-2 text-[10px] sm:text-xs font-mono uppercase tracking-widest text-neutral-400">
                <span className="text-[#E11D48] font-bold">01 / 04</span>
                <span>·</span>
                <span>{featuredProj?.category ?? 'Brand Identity'}</span>
              </div>

              <div className="space-y-2 sm:space-y-3">
                <p className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.18em] text-neutral-400">
                  {data?.roleTitle ?? 'Creative Designer & Art Director'}
                </p>
                <h3 className="text-2xl sm:text-4xl font-black tracking-tight leading-[1.06] text-white">
                  {featuredProj?.title ?? 'Bộ Nhận Diện Thương Hiệu'}
                </h3>
                <p className="hidden sm:block text-sm text-neutral-300 leading-relaxed line-clamp-2 max-w-md">
                  {featuredProj?.summary ?? data?.bio}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/15">
                <div>
                  <p className="text-[10px] font-mono uppercase text-neutral-400">Hiệu quả dự án</p>
                  <p className="text-xs sm:text-sm font-bold text-[#F5F3EE]">
                    {featuredProj?.resultMetric ?? '+180% nhận diện thương hiệu'}
                  </p>
                </div>
                <span className="px-3.5 py-2 bg-[#E11D48] text-white text-xs font-bold uppercase tracking-wider shrink-0">
                  Xem Lightbox
                </span>
              </div>
            </div>

            {/* Right Full-Bleed Exhibition Photo */}
            <div className="col-span-5 sm:col-span-6 relative overflow-hidden bg-neutral-900">
              <SafeImage
                src={featuredProj?.image ?? template.heroImage}
                alt={featuredProj?.title ?? template.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-4 right-4 px-2.5 py-1 bg-[#0A0A0A]/90 text-white text-[10px] font-mono font-bold border border-white/20">
                CASE 01 · {featuredProj?.year ?? '2026'}
              </span>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * F2: TEACHER BASIC — OXFORD ACADEMIC IVORY & DEEP EMERALD
     * ========================================================================= */
    case 'teacher-free': {
      const data = template.teacherBasicData;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F9F7F1] text-[#17231E]">
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-[#F9F7F1] border-b border-[#0D4A3E]/15 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-holiday-serif text-sm sm:text-lg font-bold text-[#0D4A3E]">
              <GraduationCap className="w-4 h-4 text-[#B68D34]" />
              <span>{data?.teacherName ?? 'Cô Thu Hà IELTS'}</span>
            </span>
            <div className="hidden md:flex items-center gap-5 text-xs font-semibold text-[#4B5E57]">
              <span className="text-[#0D4A3E] font-bold">Lịch khai giảng</span>
              <span>Bảng vàng 7.5+</span>
              <span>Kho PDF 0đ</span>
            </div>
            <span className="px-3 py-1.5 rounded-lg bg-[#0D4A3E] text-[#F9F7F1] text-[11px] sm:text-xs font-bold">
              Đăng ký học thử
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12 bg-[#0D4A3E] text-[#F9F7F1]">
            <div className="col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-3">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] text-[#E8C170]">
                {data?.experienceBadge ?? 'IELTS 8.0 Overall · 6 năm giảng dạy'}
              </span>

              <div className="space-y-2">
                <h3 className="font-holiday-serif text-xl sm:text-3xl lg:text-4xl font-bold leading-[1.12] text-white">
                  {data?.headline ?? 'Gia Sư IELTS & Giao Tiếp Thực Chiến'}
                </h3>
                <p className="hidden sm:block text-sm text-[#D1E5DE] leading-relaxed line-clamp-2 max-w-lg">
                  {data?.bio}
                </p>
              </div>

              {/* Band-Score Results Card */}
              <div className="grid grid-cols-2 gap-2.5 max-w-md pt-1">
                {(data?.testimonials ?? []).slice(0, 2).map((t) => (
                  <div
                    key={t.student}
                    className="rounded-xl bg-white/10 border border-[#E8C170]/35 px-3 py-2"
                  >
                    <p className="text-xs sm:text-sm font-extrabold text-[#E8C170] tabular-nums">
                      {t.achievement}
                    </p>
                    <p className="text-[11px] text-[#E6F1ED] font-semibold truncate">{t.student}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-5 relative overflow-hidden">
              <SafeImage
                src={template.heroImage}
                alt={data?.teacherName ?? template.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D4A3E]/65 via-transparent to-transparent" />
              <div className="hidden sm:block absolute bottom-4 left-4 right-4 rounded-xl bg-[#F9F7F1]/95 text-[#17231E] p-3 shadow-lg">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#0D4A3E]">
                  Lớp gần nhất khai giảng
                </p>
                <p className="text-xs font-extrabold mt-0.5 truncate">
                  {data?.schedule[0]?.className ?? 'Pre-IELTS 5.0 → 6.0'}
                </p>
                <p className="text-[11px] text-[#4B5E57]">
                  {data?.schedule[0]?.days} · {data?.schedule[0]?.time}
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * F3: CAFE MENU — ROASTED ESPRESSO PHOTO + PARCHMENT BROADSHEET MENU
     * ========================================================================= */
    case 'cafe-menu-free': {
      const data = template.menuBasicData;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F7F1E5] text-[#1B120C]">
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-[#1B120C] text-[#F7F1E5] flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-holiday-serif text-sm sm:text-lg font-bold text-[#F3D5A5]">
              <Coffee className="w-4 h-4 text-[#D48B4B]" />
              <span>{data?.shopName ?? 'TIỆM CÀ PHÊ GÓC PHỐ'}</span>
            </span>
            <span className="hidden sm:inline text-xs text-[#C8B8A6]">
              {data?.openHours ?? '07:00 – 22:00'} · Menu quét QR tại bàn
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-[#A44A16] text-white text-[11px] sm:text-xs font-bold">
              Gọi / Zalo
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12">
            {/* Left Full-Bleed Coffee Ambience Photo */}
            <div className="col-span-6 relative bg-[#1B120C] overflow-hidden">
              <SafeImage
                src={template.heroImage}
                alt={data?.shopName ?? template.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B120C]/90 via-[#1B120C]/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-7 text-white space-y-1.5">
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#E6B17A]">
                  SIGNATURE ROAST · ĐÀ LẠT
                </span>
                <h3 className="font-holiday-serif text-xl sm:text-3xl font-bold leading-tight">
                  Cà Phê Rang Mộc &amp; Trà Trái Cây Tươi
                </h3>
              </div>
            </div>

            {/* Right Authentic Parchment Broadsheet Menu */}
            <div className="col-span-6 p-4 sm:p-7 bg-[#F7F1E5] flex flex-col justify-between border-l border-[#1B120C]/10">
              <div className="flex items-center justify-between border-b-2 border-[#1B120C] pb-2">
                <span className="font-holiday-serif text-sm sm:text-lg font-bold uppercase tracking-wide">
                  Thực Đơn Nổi Bật
                </span>
                <span className="text-[10px] sm:text-xs font-mono font-bold text-[#A44A16]">
                  QUÉT QR TẠI BÀN
                </span>
              </div>

              <div className="space-y-2.5 sm:space-y-3.5 my-auto">
                {(data?.items ?? []).slice(0, 5).map((item) => (
                  <div key={item.id} className="space-y-0.5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs sm:text-sm font-extrabold text-[#1B120C] shrink-0">
                        {item.name}
                      </span>
                      <span className="flex-1 border-b border-dotted border-[#1B120C]/35 min-w-[12px]" />
                      <span className="text-xs sm:text-sm font-extrabold text-[#A44A16] tabular-nums shrink-0">
                        {formatVND(item.price)}
                      </span>
                    </div>
                    <p className="hidden sm:block text-[11px] text-[#6E5949] line-clamp-1">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-[#1B120C]/15 flex items-center justify-between text-[10px] sm:text-xs text-[#6E5949]">
                <span className="truncate">{data?.address}</span>
                <span className="font-bold text-[#A44A16] shrink-0">Miễn phí 0đ</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P1: TEACHER PRO — DEEP NAVY ACADEMIC PLATFORM & VIETQR
     * ========================================================================= */
    case 'teacher-pro': {
      const data = template.teacherProData;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F3F5FA] text-[#0C1A38]">
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-white border-b border-slate-200 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm sm:text-base font-extrabold text-[#0C1A38]">
              <GraduationCap className="w-4 h-4 text-[#2563EB]" />
              <span>{data?.academyName ?? 'Toán Thầy Hoàng Nam'}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0C1A38] text-[#FCD34D] text-[11px] sm:text-xs font-bold">
              <QrCode className="w-3.5 h-3.5" />
              <span>Thu học phí VietQR tự động</span>
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12 bg-gradient-to-br from-[#0C1A38] via-[#13295A] to-[#0C1A38] text-white">
            <div className="col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold">
                <span className="px-2 py-0.5 rounded bg-[#FCD34D] text-[#0C1A38] uppercase">
                  Nền tảng Khóa học Pro
                </span>
                <span className="text-blue-200">2.200+ Học sinh</span>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl sm:text-3xl lg:text-[2.15rem] font-extrabold leading-[1.12] text-white">
                  Luyện Thi Toán THPT &amp; Đánh Giá Năng Lực
                </h3>
                <p className="hidden sm:block text-sm text-blue-100/90 leading-relaxed line-clamp-2 max-w-lg">
                  {data?.bio}
                </p>
              </div>

              {/* 3 Real Courses Strip */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1">
                {(data?.courses ?? []).slice(0, 3).map((course) => (
                  <div
                    key={course.id}
                    className="rounded-xl bg-white/10 border border-white/15 p-2.5 flex flex-col justify-between gap-1.5"
                  >
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#FCD34D]">
                      <PlayCircle className="w-3 h-3 shrink-0" />
                      <span className="truncate">{course.type}</span>
                    </span>
                    <p className="text-[11px] sm:text-xs font-bold text-white line-clamp-2 leading-snug">
                      {course.title}
                    </p>
                    <p className="text-xs sm:text-sm font-extrabold text-[#FCD34D] tabular-nums">
                      {formatVND(course.price)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-5 relative overflow-hidden">
              <SafeImage
                src={template.heroImage}
                alt={data?.academyName ?? template.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-[#0C1A38]/55" />
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P2: SPA BOOKING — FULL-BLEED SANCTUARY PHOTO + LIVE TIME-SLOT PICKER
     * ========================================================================= */
    case 'spa-booking': {
      const data = template.bookingData;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#FAF4F2] text-[#2D141D]">
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-[#2D141D] text-[#FAF4F2] flex items-center justify-between">
            <span className="inline-flex items-center gap-2 font-holiday-serif text-sm sm:text-lg font-bold tracking-wider text-[#F4D8D2]">
              <Sparkles className="w-4 h-4 text-[#E295A6]" />
              <span>{data?.spaName ?? 'AN YÊN SPA & BEAUTY'}</span>
            </span>
            <span className="hidden md:inline text-xs text-[#DFC4C9]">
              Chăm sóc da · Gội đầu dưỡng sinh · Nail Hàn Quốc
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-[#9F2B48] text-white text-[11px] sm:text-xs font-bold">
              Đặt lịch 1 phút
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12">
            {/* Left Full-Bleed Spa Sanctuary Photo */}
            <div className="col-span-6 sm:col-span-7 relative bg-[#2D141D] overflow-hidden">
              <SafeImage
                src={template.heroImage}
                alt={data?.spaName ?? template.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2D141D]/92 via-[#2D141D]/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 text-white space-y-2">
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#F4C7D0] inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{data?.openHours ?? '09:00 – 21:00 hàng ngày'}</span>
                </p>
                <h3 className="font-holiday-serif text-xl sm:text-3xl lg:text-4xl font-bold leading-tight">
                  Giữ Chỗ Liệu Trình &amp; Chọn Chuyên Viên Riêng
                </h3>
                <p className="hidden sm:block text-sm text-[#F0DCE0] line-clamp-2 max-w-md">
                  {data?.tagline}
                </p>
              </div>
            </div>

            {/* Right Clean Rose Silk Booking Panel */}
            <div className="col-span-6 sm:col-span-5 p-4 sm:p-6 bg-[#FAF4F2] flex flex-col justify-between gap-3 border-l border-[#EEDAD5]">
              <div className="space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#9F2B48]">
                  Chọn dịch vụ phổ biến
                </p>
                {(data?.services ?? []).slice(0, 3).map((svc, idx) => {
                  const checked = idx < 2;
                  return (
                    <div
                      key={svc.id}
                      className={`rounded-xl px-3 py-2 border flex items-center justify-between gap-2 text-xs ${
                        checked
                          ? 'bg-[#F5E6E4] border-[#9F2B48] font-bold text-[#2D141D]'
                          : 'bg-white border-[#EEDAD5] text-[#5C3A45]'
                      }`}
                    >
                      <span className="truncate">
                        {checked ? '☑' : '☐'} {svc.name}
                      </span>
                      <span className="font-extrabold text-[#9F2B48] tabular-nums shrink-0">
                        {formatVND(svc.price)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#2D141D]">
                  Khung giờ còn trống hôm nay
                </p>
                <div className="grid grid-cols-4 gap-1.5 text-[11px] font-bold">
                  {['09:00', '14:00', '15:30', '17:00'].map((slot) => (
                    <span
                      key={slot}
                      className={`py-1.5 text-center rounded-lg border tabular-nums ${
                        slot === '14:00'
                          ? 'bg-[#2D141D] text-white border-[#2D141D]'
                          : 'bg-white border-[#EEDAD5] text-[#4E2A35]'
                      }`}
                    >
                      {slot}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-[#EEDAD5] flex items-center justify-between gap-2">
                <div>
                  <p className="text-[10px] text-[#785560]">Tạm tính 2 dịch vụ</p>
                  <p className="text-sm sm:text-base font-extrabold text-[#2D141D] tabular-nums">
                    570.000đ
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9F2B48] text-white text-xs font-bold shrink-0">
                  <CalendarCheck2 className="w-3.5 h-3.5" />
                  <span>Xác nhận lịch</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P4: PRODUCT LAUNCH — NORDIC DAYLIGHT 2-SIDED FLAGSHIP SHOWCASE (AURA PURE S1)
     * ========================================================================= */
    case 'product-launch': {
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-gradient-to-br from-[#F8FBFF] via-white to-[#F0F9FF] text-slate-900">
          {/* Bright Nordic Glass Header */}
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-white/95 border-b border-sky-100 flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-xs sm:text-base font-extrabold tracking-tight text-slate-900">
              <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-500 text-white inline-flex items-center justify-center shadow-xs">
                <Wind className="w-3.5 h-3.5" />
              </span>
              <span>AURA PURE <span className="text-sky-600">S1</span></span>
            </span>

            <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-500">
              <span className="text-sky-600 border-b-2 border-sky-500 pb-0.5">Thiết kế</span>
              <span>Lõi lọc HEPA H14</span>
              <span>Chế độ gió 18 dB</span>
              <span>Đặt trước</span>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 text-white text-[11px] sm:text-xs font-bold shadow-xs">
              <span>Đặt trước · 8.990.000đ</span>
            </span>
          </div>

          {/* 2-Sided Bright Flagship Split */}
          <div className="flex-1 min-h-0 grid grid-cols-12 items-center px-4 sm:px-8 lg:px-10 py-4 gap-4 sm:gap-8 overflow-hidden">
            {/* Left Copy, Finish Swatches & Specs */}
            <div className="col-span-6 space-y-2.5 sm:space-y-4">
              <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-[0.16em] text-sky-600">
                <span>FLAGSHIP 2026</span>
                <span>·</span>
                <span className="text-emerald-600">HEPA H14 Y TẾ</span>
              </div>

              <h3 className="text-xl sm:text-3xl lg:text-[2.35rem] font-extrabold tracking-tight leading-[1.1] text-slate-950">
                Hít Thở Khí Sạch{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-emerald-500">
                  99,995%
                </span>{' '}
                Mỗi Giây
              </h3>

              <p className="hidden sm:block text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md line-clamp-2">
                Máy lọc không khí chuẩn Bắc Âu vận hành siêu êm 18 dB, tự động quét laser bụi mịn PM0.3 và bảo vệ giấc ngủ cả gia đình.
              </p>

              {/* 3 Interactive Finish Swatches */}
              <div className="flex items-center gap-2.5 text-[11px] sm:text-xs text-slate-600 font-semibold">
                <span>Màu sắc:</span>
                <span className="w-5 h-5 rounded-full bg-slate-50 border-2 border-sky-500 ring-2 ring-sky-200 inline-block" />
                <span className="w-4 h-4 rounded-full bg-slate-300 border border-slate-400 inline-block" />
                <span className="w-4 h-4 rounded-full bg-emerald-200 border border-emerald-400 inline-block" />
                <span className="hidden sm:inline text-slate-800">Trắng Sứ Tuyết</span>
              </div>

              {/* Crisp Metric Strip */}
              <div className="grid grid-cols-3 gap-2 max-w-md pt-0.5">
                {[
                  { val: '18 dB', label: 'Siêu êm ban đêm' },
                  { val: '620 m³/h', label: 'Lưu lượng CADR' },
                  { val: '85 m²', label: 'Phủ rộng phòng' },
                ].map((m) => (
                  <div
                    key={m.val}
                    className="rounded-xl bg-white border border-sky-100 px-2.5 py-2 shadow-2xs"
                  >
                    <p className="text-xs sm:text-sm font-extrabold text-slate-950 tabular-nums">
                      {m.val}
                    </p>
                    <p className="text-[9px] sm:text-[10px] text-slate-500 truncate">{m.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Sunlit Hero Product Photography + Secondary Filter Card */}
            <div className="col-span-6 h-full max-h-[340px] relative flex items-center justify-center">
              <div className="w-full h-full rounded-2xl overflow-hidden border border-sky-100 bg-white shadow-[0_24px_60px_-24px_rgba(2,132,199,0.28)] relative">
                <SafeImage
                  src={IMAGES.p4ProductHero}
                  alt="Aura Pure S1 Máy Lọc Không Khí"
                  className="w-full h-full object-cover"
                />
                {/* Floating Air Quality HUD Card */}
                <div className="hidden sm:flex items-center gap-2.5 absolute bottom-3 left-3 px-3 py-2 rounded-xl bg-white/95 backdrop-blur-md border border-sky-100 shadow-lg">
                  <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 inline-flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                      AQI 04 · Tinh khiết
                    </p>
                    <p className="text-xs font-extrabold text-slate-900">
                      Lọc 3 lớp HEPA H14 + Than hoạt tính
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P5: APP SHOWCASE — BRIGHT MODERN FINTECH 2-SIDED MOBILE APP (FINFLOW)
     * ========================================================================= */
    case 'app-showcase': {
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-gradient-to-br from-[#F5F9FF] via-white to-[#ECFEFF] text-slate-900">
          {/* Bright App Header */}
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-7 bg-white/95 border-b border-blue-100 flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-xs sm:text-base font-extrabold tracking-tight text-slate-950">
              <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 text-white inline-flex items-center justify-center shadow-xs">
                <Smartphone className="w-3.5 h-3.5" />
              </span>
              <span>Fin<span className="text-blue-600">Flow</span></span>
            </span>

            <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-500">
              <span className="text-blue-600 border-b-2 border-blue-600 pb-0.5">Tính năng</span>
              <span>Phân tích chi tiêu</span>
              <span>Quỹ tiết kiệm</span>
              <span>4.9★ App Store</span>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 text-white text-[11px] sm:text-xs font-bold shadow-xs">
              <Download className="w-3.5 h-3.5" />
              <span>Tải miễn phí</span>
            </span>
          </div>

          {/* 2-Sided Bright Mobile App Hero */}
          <div className="flex-1 min-h-0 grid grid-cols-12 items-center px-4 sm:px-8 lg:px-10 py-4 gap-4 sm:gap-8 overflow-hidden">
            {/* Left Copy & Metrics */}
            <div className="col-span-7 sm:col-span-6 space-y-2.5 sm:space-y-4">
              <div className="flex items-center gap-2 text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-blue-600">
                <span>ỨNG DỤNG TÀI CHÍNH #1</span>
                <span>·</span>
                <span className="text-orange-500">250K+ NGƯỜI DÙNG</span>
              </div>

              <h3 className="text-xl sm:text-3xl lg:text-[2.3rem] font-extrabold tracking-tight leading-[1.1] text-slate-950">
                Kiểm Soát Mọi Khoản Chi{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-cyan-500 to-orange-500">
                  Trong 3 Giây
                </span>
              </h3>

              <p className="hidden sm:block text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md line-clamp-2">
                Tự động đồng bộ giao dịch ngân hàng, cảnh báo vượt ngân sách và tích lũy quỹ mục tiêu thông minh ngay trên điện thoại.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-md shadow-blue-600/20">
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Quét QR tải App</span>
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-700">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>4.9/5 · iOS &amp; Android</span>
                </span>
              </div>
            </div>

            {/* Right Interactive-Look Phone Frame + Sunlit Lifestyle Card */}
            <div className="col-span-5 sm:col-span-6 h-full flex items-center justify-center gap-4">
              {/* Crisp Bright iPhone UI Preview */}
              <div className="w-full max-w-[230px] rounded-[26px] border-[5px] border-slate-900 bg-white shadow-[0_24px_55px_-20px_rgba(37,99,235,0.35)] overflow-hidden">
                <div className="bg-gradient-to-r from-blue-600 to-cyan-500 p-3 text-white">
                  <div className="flex items-center justify-between text-[9px] text-blue-100 font-semibold">
                    <span>Tổng số dư ví</span>
                    <span>+18,4%</span>
                  </div>
                  <p className="text-base sm:text-lg font-extrabold tabular-nums mt-0.5">
                    48.650.000đ
                  </p>
                </div>
                <div className="p-3 space-y-2 bg-slate-50/70">
                  <div className="flex items-center justify-between text-[10px] font-bold text-slate-700">
                    <span>Chi tiêu tháng 12</span>
                    <span className="text-blue-600 inline-flex items-center gap-0.5">
                      <TrendingUp className="w-3 h-3" /> Tối ưu
                    </span>
                  </div>
                  {[
                    { name: 'Ăn uống & Cafe', pct: 'w-[68%]', color: 'bg-blue-500', amt: '3,2tr' },
                    { name: 'Quỹ du lịch Nhật', pct: 'w-[84%]', color: 'bg-cyan-500', amt: '12,5tr' },
                    { name: 'Tiết kiệm tự động', pct: 'w-[54%]', color: 'bg-orange-400', amt: '5,0tr' },
                  ].map((bar) => (
                    <div key={bar.name} className="space-y-0.5">
                      <div className="flex justify-between text-[9px] font-semibold text-slate-600">
                        <span>{bar.name}</span>
                        <span className="font-bold text-slate-900 tabular-nums">{bar.amt}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                        <div className={`h-full rounded-full ${bar.color} ${bar.pct}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Companion Lifestyle Photo Card (Desktop) */}
              <div className="hidden lg:block w-[175px] h-[230px] rounded-2xl overflow-hidden border border-blue-100 shadow-lg shrink-0 relative">
                <SafeImage
                  src={IMAGES.p5AppLifestyle}
                  alt="Người dùng FinFlow App"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-2 bottom-2 rounded-xl bg-white/95 backdrop-blur-sm px-2.5 py-1.5 text-[10px] font-bold text-slate-900 shadow-sm">
                  Tiết kiệm +4,2tr/tháng
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P6: FLAGSHIP LUXURY — EDITORIAL MINIMALIST FLAGSHIP STORE (KOVA WEAR)
     * ========================================================================= */
    case 'flagship-luxury': {
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-white text-[#111111]">
          {/* Slim Announcement Strip */}
          <div className="shrink-0 bg-[#111111] text-white text-[9px] sm:text-[10px] py-1 px-4 text-center tracking-wider">
            Miễn phí vận chuyển cho đơn từ 499.000đ · Đổi trả trong 30 ngày
          </div>

          {/* Minimalist Editorial Header */}
          <div className="shrink-0 h-10 sm:h-12 px-4 sm:px-8 bg-white border-b border-[#EAEAEA] flex items-center justify-between gap-4">
            <span className="text-xs sm:text-base font-bold tracking-[0.22em] uppercase text-[#111111]">
              KOVA WEAR
            </span>
            <div className="hidden md:flex items-center gap-6 text-[11px] font-medium uppercase tracking-[0.12em] text-[#555555]">
              <span className="text-[#111111] border-b border-[#111111] pb-0.5">Hàng mới về</span>
              <span>Bộ sưu tập</span>
              <span>Bán chạy</span>
              <span>Tra cứu đơn</span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-[#111111]">
              <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.7} />
              <span className="tabular-nums">Giỏ (2)</span>
            </span>
          </div>

          {/* Full-Bleed Architectural Campaign Hero + 2 Editorial Lookbook Cards */}
          <div className="relative flex-1 min-h-0 bg-[#111111] overflow-hidden">
            <SafeImage
              src={IMAGES.p6KovaHero}
              alt="KOVA WEAR New Collection 2026"
              className="w-full h-full object-cover object-[center_22%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/32 to-black/15" />

            <div className="absolute inset-0 p-5 sm:p-8 lg:p-10 flex items-end justify-between gap-6">
              {/* Strictly 3 Editorial Hero Elements */}
              <div className="max-w-lg space-y-2 sm:space-y-3 text-white">
                <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.24em] text-white/85">
                  NEW COLLECTION 2026
                </p>
                <h3 className="font-holiday-serif text-2xl sm:text-4xl lg:text-[2.55rem] font-normal leading-[1.1] text-white">
                  Kiến Trúc Tối Giản Trong Từng Đường Cắt
                </h3>
                <div className="pt-1">
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#111111] text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em]">
                    <span>Khám phá ngay</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* 2 Crisp 3:4 Editorial Cards on Right (Desktop) */}
              <div className="hidden lg:grid grid-cols-2 gap-3 shrink-0 w-[300px]">
                {[
                  { img: IMAGES.p6KovaCoat, title: 'Măng Tô Cashmere', price: '2.890.000đ' },
                  { img: IMAGES.p6KovaBlazer, title: 'Blazer Linen Ý', price: '1.950.000đ' },
                ].map((card) => (
                  <div key={card.title} className="bg-white/95 backdrop-blur-sm p-2 shadow-xl">
                    <div className="aspect-[3/4] overflow-hidden bg-[#F5F5F5]">
                      <SafeImage
                        src={card.img}
                        alt={card.title}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] font-medium text-[#111111] truncate">
                      {card.title}
                    </p>
                    <p className="text-[11px] font-semibold text-[#555555] tabular-nums">
                      {card.price}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P7: BRAND SHOWCASE — LUXURY ARCHITECTURAL LOOKBOOK (VERA LIVING — NO CART)
     * ========================================================================= */
    case 'brand-showcase': {
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F8F6F2] text-[#141414]">
          {/* Minimalist Gallery Header (No Cart, Inquiry List + Consultation CTA) */}
          <div className="shrink-0 h-11 sm:h-12 px-4 sm:px-8 bg-[#F8F6F2] border-b border-[#E5DED3] flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-2">
              <span className="font-holiday-serif text-xs sm:text-base tracking-[0.2em] uppercase text-[#141414]">
                VERA LIVING
              </span>
              <span className="hidden sm:inline text-[9px] uppercase tracking-[0.2em] text-[#A67C52]">
                Atelier · Est. 2011
              </span>
            </div>
            <div className="hidden md:flex items-center gap-6 text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E6E6E]">
              <span className="text-[#141414] border-b border-[#A67C52] pb-0.5">Bộ sưu tập</span>
              <span>Sản phẩm</span>
              <span>Câu chuyện</span>
              <span>Showroom</span>
              <span>Tạp chí</span>
            </div>
            <div className="flex items-center gap-2.5 text-[10px] uppercase tracking-[0.16em] font-semibold">
              <span className="hidden sm:inline text-[#6E6E6E]">VN / EN</span>
              <span className="px-2.5 py-1 border border-[#141414] text-[#141414]">
                Đặt lịch tư vấn
              </span>
            </div>
          </div>

          {/* Cinematic Full-Bleed Architectural Living Room + Curated Material Lookbook Cards */}
          <div className="relative flex-1 min-h-0 bg-[#141414] overflow-hidden">
            <SafeImage
              src={IMAGES.p7VeraHero}
              alt="VERA LIVING Architectural Showcase 2026"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#141414]/82 via-[#141414]/38 to-[#141414]/15" />

            <div className="absolute inset-0 p-5 sm:p-8 lg:p-10 flex items-end justify-between gap-6">
              <div className="max-w-lg space-y-2.5 sm:space-y-3 text-[#F8F6F2]">
                <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.26em] text-[#E6C9A2]">
                  FLAGSHIP LOOKBOOK 2026 · BRAND SHOWCASE
                </p>
                <h3 className="font-holiday-serif text-2xl sm:text-4xl lg:text-[2.45rem] font-normal leading-[1.12] text-[#F8F6F2]">
                  Sự Tĩnh Tại Từ Đá Travertine &amp; Gỗ Nguyên Bản
                </h3>
                <p className="text-[11px] sm:text-xs text-[#F8F6F2]/80 max-w-md hidden sm:block">
                  Website trưng bày thương hiệu chuẩn Gallery — Không giỏ hàng, tối ưu đặt lịch Showroom &amp; nhận báo giá dự án.
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <span className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-[#F8F6F2] text-[#141414] text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em]">
                    <span>Khám phá Bộ sưu tập</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 border border-white/50 text-[#F8F6F2] text-[10px] uppercase tracking-[0.16em] font-semibold">
                    <CalendarCheck2 className="w-3.5 h-3.5 text-[#E6C9A2]" />
                    <span>Đặt lịch Showroom</span>
                  </span>
                </div>
              </div>

              {/* 2 Curated Architectural Piece Cards (NO Prices — Spec & Collection Only) */}
              <div className="hidden lg:grid grid-cols-2 gap-3 shrink-0 w-[305px]">
                {[
                  { img: IMAGES.p7VeraDining, code: 'VL-01 · MONOLITH', title: 'Bàn Ăn Sola Travertine' },
                  { img: IMAGES.p7VeraLounge, code: 'VL-02 · ATELIER', title: 'Ghế Thư Giãn Aura' },
                ].map((card) => (
                  <div key={card.code} className="bg-[#F8F6F2]/95 backdrop-blur-sm p-2 shadow-xl border border-[#E5DED3]">
                    <div className="aspect-[3/3.8] overflow-hidden bg-[#EFEBE4]">
                      <SafeImage
                        src={card.img}
                        alt={card.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="mt-1.5 text-[9px] uppercase tracking-[0.16em] text-[#A67C52] font-semibold truncate">
                      {card.code}
                    </p>
                    <p className="font-holiday-serif text-[11px] text-[#141414] truncate">
                      {card.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }
  }
}

