import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, UserPlus } from 'lucide-react';
import type { StoreHeroSlide, StoreTemplate } from '../../data/templates';
import { SafeImage } from '../SafeImage';
import type { StoreVisualSystem } from './storeVisualSystems';

interface StoreHeroCarouselProps {
  template: StoreTemplate;
  visual: StoreVisualSystem;
  slides: StoreHeroSlide[];
  activeIndex: number;
  isMobileUI: boolean;
  hasMember: boolean;
  onSelectIndex: (idx: number) => void;
  onPauseChange: (paused: boolean) => void;
  onPrimaryCta: () => void;
  onRegisterMember: () => void;
}

export function StoreHeroCarousel({
  template,
  visual,
  slides,
  activeIndex,
  isMobileUI,
  hasMember,
  onSelectIndex,
  onPauseChange,
  onPrimaryCta,
  onRegisterMember,
}: StoreHeroCarouselProps) {
  if (slides.length === 0) return null;
  const activeSlide = slides[activeIndex] ?? slides[0];
  const goPrev = () => onSelectIndex((activeIndex - 1 + slides.length) % slides.length);
  const goNext = () => onSelectIndex((activeIndex + 1) % slides.length);

  /* =========================================================================
   * VARIANT 1: A1 WHOLESALE — ASYMMETRIC SPLIT EDITORIAL LOOKBOOK CAROUSEL
   * ========================================================================= */
  if (visual.carouselVariant === 'split-lookbook') {
    return (
      <section
        aria-label={`Carousel chiến dịch ${template.storeBrandName}`}
        onMouseEnter={() => onPauseChange(true)}
        onMouseLeave={() => onPauseChange(false)}
        className="rounded-2xl overflow-hidden border border-[#DFD5C5] bg-[#1E1915] text-[#FAF5EC] shadow-[0_24px_60px_-28px_rgba(30,25,21,0.45)]"
      >
        <div className={`grid ${isMobileUI ? 'grid-cols-1' : 'grid-cols-12 min-h-[370px]'}`}>
          {/* Left Editorial Typographic Canvas */}
          <div
            className={`${
              isMobileUI ? 'p-4 order-2' : 'col-span-6 p-8 lg:p-10'
            } flex flex-col justify-between gap-4 relative`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#D9A76A]">
              <span className="truncate">{visual.carouselPillLabel}</span>
              <span className="shrink-0 tabular-nums font-bold">
                0{activeIndex + 1} / 0{slides.length}
              </span>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#C8B9A6] font-semibold">
                {activeSlide.kicker}
              </p>
              <h1
                className={`font-holiday-serif font-bold leading-[1.12] tracking-tight text-[#FFFDF9] ${
                  isMobileUI ? 'text-xl' : 'text-3xl lg:text-4xl'
                }`}
              >
                {activeSlide.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#D5C9BA] leading-relaxed max-w-md">
                {activeSlide.subtitle}
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onPrimaryCta}
                  className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${visual.carouselCtaClass} ${
                    isMobileUI ? 'px-3.5 py-2 text-xs' : 'px-5 py-2.5 text-sm'
                  }`}
                >
                  <span>{activeSlide.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {!hasMember && !isMobileUI && (
                  <button
                    type="button"
                    onClick={onRegisterMember}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#4A3D33] bg-[#2B231D] hover:bg-[#382E26] text-[#F5EBE0] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-[#D9A76A]" />
                    <span>Đăng ký đại lý -10%</span>
                  </button>
                )}
              </div>

              {/* Slide Progress Tabs + Arrows */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                <div className="flex items-center gap-1.5">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectIndex(idx)}
                      aria-label={`Xem slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === activeIndex
                          ? 'w-8 bg-[#D97706]'
                          : 'w-2 bg-white/25 hover:bg-white/45'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Slide trước"
                    className="w-8 h-8 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Slide tiếp theo"
                    className="w-8 h-8 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Lookbook Photography Canvas */}
          <div
            className={`relative overflow-hidden ${
              isMobileUI ? 'h-[185px] order-1' : 'col-span-6 min-h-[370px]'
            }`}
          >
            {slides.map((slide, idx) => (
              <div
                key={slide.id}
                aria-hidden={idx !== activeIndex}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  idx === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <SafeImage
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1E1915]/60 via-transparent to-transparent" />
              </div>
            ))}

            {/* Quick Mini Thumbnail Strip */}
            {!isMobileUI && slides.length > 1 && (
              <div className="absolute bottom-4 right-4 z-20 flex items-center gap-2 p-1.5 rounded-xl bg-[#1E1915]/80 backdrop-blur-md border border-white/15">
                {slides.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => onSelectIndex(idx)}
                    className={`w-12 h-9 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      idx === activeIndex
                        ? 'border-[#D97706] scale-105'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * VARIANT 2: A2 TECH — DARK OBSIDIAN HARDWARE SHOWCASE CAROUSEL
   * ========================================================================= */
  if (visual.carouselVariant === 'tech-hardware') {
    return (
      <section
        aria-label={`Carousel công nghệ ${template.storeBrandName}`}
        onMouseEnter={() => onPauseChange(true)}
        onMouseLeave={() => onPauseChange(false)}
        className="relative rounded-2xl overflow-hidden border border-[#1E2E4A] bg-[#0B1220] text-white shadow-[0_28px_70px_-28px_rgba(2,132,199,0.35)]"
      >
        {/* Top Cobalt Hairline */}
        <div className="h-[2px] w-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-transparent" />

        <div
          className={`relative grid items-center ${
            isMobileUI ? 'grid-cols-1 p-4 gap-4' : 'grid-cols-12 p-8 lg:p-10 gap-8 min-h-[360px]'
          }`}
        >
          {/* Ambient Tech Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-12 w-80 h-80 rounded-full bg-[#0284C7]/20 blur-3xl"
          />

          <div className={`${isMobileUI ? '' : 'col-span-7'} relative z-10 space-y-3`}>
            <p className="font-mono text-[10px] sm:text-xs font-semibold tracking-[0.16em] text-[#38BDF8] uppercase">
              {activeSlide.kicker}
            </p>
            <h1
              className={`font-extrabold tracking-tight leading-[1.1] text-white ${
                isMobileUI ? 'text-xl' : 'text-3xl lg:text-4xl'
              }`}
            >
              {activeSlide.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed max-w-lg">
              {activeSlide.subtitle}
            </p>

            {/* Technical Spec Telemetry Bar */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[11px] font-mono text-[#CBD5E1]">
              <span>VN/A CHÍNH HÃNG</span>
              <span className="text-[#38BDF8]">·</span>
              <span>TRẢ GÓP 0%</span>
              <span className="text-[#38BDF8]">·</span>
              <span>BẢO HÀNH IMEI ĐIỆN TỬ</span>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onPrimaryCta}
                className={`inline-flex items-center gap-1.5 rounded-xl font-bold transition-colors cursor-pointer shadow-lg shadow-sky-900/40 ${visual.carouselCtaClass} ${
                  isMobileUI ? 'px-3.5 py-2 text-xs' : 'px-5 py-2.5 text-sm'
                }`}
              >
                <span>{activeSlide.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              {!hasMember && !isMobileUI && (
                <button
                  type="button"
                  onClick={onRegisterMember}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#243654] bg-[#121D32] hover:bg-[#192742] text-[#E2E8F0] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>Tạo thẻ Tech Member</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Framed Hardware Visual */}
          <div className={`${isMobileUI ? '' : 'col-span-5'} relative z-10`}>
            <div
              className={`relative rounded-2xl overflow-hidden border border-[#243654] bg-[#0F172A] shadow-2xl ${
                isMobileUI ? 'h-[160px]' : 'aspect-[4/3]'
              }`}
            >
              {slides.map((slide, idx) => (
                <div
                  key={slide.id}
                  aria-hidden={idx !== activeIndex}
                  className={`absolute inset-0 transition-opacity duration-500 ${
                    idx === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <SafeImage
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Chapter Selector Strip */}
        <div className="border-t border-[#1B2740] bg-[#080E1A] px-4 sm:px-8 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                  idx === activeIndex
                    ? 'bg-[#0284C7]/20 text-[#38BDF8] border border-[#38BDF8]/40'
                    : 'text-[#64748B] hover:text-[#CBD5E1] border border-transparent'
                }`}
              >
                <span className="font-mono text-[10px]">0{idx + 1}</span>
                <span className="max-w-[140px] truncate">{s.title}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Banner trước"
              className="w-7 h-7 rounded-lg bg-[#111B2E] hover:bg-[#1C2A45] text-[#CBD5E1] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Banner tiếp theo"
              className="w-7 h-7 rounded-lg bg-[#111B2E] hover:bg-[#1C2A45] text-[#CBD5E1] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * VARIANT 3: B1 LOCAL BRAND — EDITORIAL MONOGRAPH FASHION MAGAZINE CAROUSEL
   * ========================================================================= */
  if (visual.carouselVariant === 'editorial-magazine') {
    return (
      <section
        aria-label={`Lookbook chiến dịch ${template.storeBrandName}`}
        onMouseEnter={() => onPauseChange(true)}
        onMouseLeave={() => onPauseChange(false)}
        className="relative rounded-sm overflow-hidden bg-[#171513] text-[#FAF7F2] border border-[#D8CFC2]"
      >
        <div className={`relative w-full ${isMobileUI ? 'h-[255px]' : 'h-[410px]'}`}>
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              aria-hidden={idx !== activeIndex}
              className={`absolute inset-0 transition-opacity duration-700 ${
                idx === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <SafeImage
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              {/* Bottom Editorial Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#12100E]/92 via-[#12100E]/42 to-[#12100E]/15" />

              <div
                className={`absolute inset-0 flex flex-col justify-between ${
                  isMobileUI ? 'p-4' : 'p-8 lg:p-10'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] sm:text-xs tracking-[0.22em] uppercase text-[#FAF7F2]/80">
                  <span>{visual.carouselPillLabel}</span>
                  <span className="font-mono tabular-nums">
                    NO. 0{activeIndex + 1} / 0{slides.length}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-xl space-y-2">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6D5C3]">
                      {slide.kicker}
                    </p>
                    <h1
                      className={`font-holiday-serif italic font-semibold leading-[1.08] tracking-tight text-white ${
                        isMobileUI ? 'text-2xl' : 'text-4xl lg:text-5xl'
                      }`}
                    >
                      {slide.title}
                    </h1>
                    {!isMobileUI && (
                      <p className="text-sm text-[#E8E1D9] leading-relaxed max-w-lg">
                        {slide.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={onPrimaryCta}
                      className={`inline-flex items-center gap-2 rounded-sm font-semibold tracking-wide transition-colors cursor-pointer ${visual.carouselCtaClass} ${
                        isMobileUI ? 'px-3.5 py-2 text-xs' : 'px-6 py-3 text-xs uppercase tracking-[0.12em]'
                      }`}
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Magazine Chapter Footer Rail */}
        <div className="bg-[#FAF7F2] text-[#171513] border-t border-[#E6DFD5] px-4 sm:px-8 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 overflow-x-auto no-scrollbar">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={`text-[11px] sm:text-xs whitespace-nowrap pb-0.5 border-b-2 transition-colors cursor-pointer ${
                  idx === activeIndex
                    ? 'border-[#881337] text-[#171513] font-bold'
                    : 'border-transparent text-[#877E75] hover:text-[#171513]'
                }`}
              >
                <span className="font-mono mr-1.5 text-[10px]">0{idx + 1}</span>
                {s.kicker}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Lookbook trước"
              className="w-7 h-7 border border-[#DFD6C9] hover:border-[#171513] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Lookbook tiếp theo"
              className="w-7 h-7 border border-[#DFD6C9] hover:border-[#171513] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * VARIANT 4: B2 COSMETICS — APOTHECARY SAGE BOTANICAL SPLIT CAROUSEL
   * ========================================================================= */
  if (visual.carouselVariant === 'botanical-split') {
    return (
      <section
        aria-label={`Câu chuyện thực vật ${template.storeBrandName}`}
        onMouseEnter={() => onPauseChange(true)}
        onMouseLeave={() => onPauseChange(false)}
        className="rounded-3xl overflow-hidden bg-[#E6F0EA] border border-[#CFE0D5] text-[#123127] shadow-[0_24px_60px_-32px_rgba(18,49,39,0.3)]"
      >
        <div className={`grid ${isMobileUI ? 'grid-cols-1' : 'grid-cols-12 min-h-[365px]'}`}>
          {/* Left Soft Sage Apothecary Surface */}
          <div
            className={`${
              isMobileUI ? 'p-4 order-2' : 'col-span-6 p-8 lg:p-10'
            } flex flex-col justify-between gap-4`}
          >
            <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#2E6B53]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{visual.carouselPillLabel}</span>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#527063]">{activeSlide.kicker}</p>
              <h1
                className={`font-holiday-serif font-bold leading-[1.14] text-[#123127] ${
                  isMobileUI ? 'text-xl' : 'text-3xl lg:text-[34px]'
                }`}
              >
                {activeSlide.title}
              </h1>
              <p className="text-xs sm:text-sm text-[#39574B] leading-relaxed max-w-md">
                {activeSlide.subtitle}
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onPrimaryCta}
                  className={`inline-flex items-center gap-1.5 rounded-full font-semibold transition-colors cursor-pointer shadow-sm ${visual.carouselCtaClass} ${
                    isMobileUI ? 'px-4 py-2 text-xs' : 'px-6 py-2.5 text-sm'
                  }`}
                >
                  <span>{activeSlide.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {!hasMember && !isMobileUI && (
                  <button
                    type="button"
                    onClick={onRegisterMember}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-[#F5FAF7] border border-[#BFD5C7] text-[#123127] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>Nhận phác đồ &amp; mã -10%</span>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#CBE0D3]">
                <div className="flex items-center gap-1.5">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectIndex(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === activeIndex
                          ? 'w-7 bg-[#123127]'
                          : 'w-2 bg-[#123127]/25 hover:bg-[#123127]/45'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Slide trước"
                    className="w-8 h-8 rounded-full bg-white border border-[#CFE0D5] hover:border-[#123127] text-[#123127] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Slide tiếp theo"
                    className="w-8 h-8 rounded-full bg-white border border-[#CFE0D5] hover:border-[#123127] text-[#123127] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sunlit Botanical Image Frame */}
          <div
            className={`${
              isMobileUI ? 'p-3 pb-0 order-1' : 'col-span-6 p-5'
            } flex items-center justify-center`}
          >
            <div
              className={`relative w-full overflow-hidden rounded-2xl border border-white/80 shadow-lg ${
                isMobileUI ? 'h-[175px]' : 'h-full min-h-[325px]'
              }`}
            >
              {slides.map((slide, idx) => (
                <div
                  key={slide.id}
                  aria-hidden={idx !== activeIndex}
                  className={`absolute inset-0 transition-opacity duration-700 ${
                    idx === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <SafeImage
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
   * VARIANT 5: P3 FOOD ORDER — WARM FRESH KITCHEN CULINARY CAROUSEL
   * ========================================================================= */
  return (
    <section
      aria-label={`Thực đơn nổi bật ${template.storeBrandName}`}
      onMouseEnter={() => onPauseChange(true)}
      onMouseLeave={() => onPauseChange(false)}
      className="rounded-3xl overflow-hidden border border-[#EBD8BC] bg-[#163A28] text-white shadow-[0_24px_60px_-28px_rgba(22,58,40,0.45)]"
    >
      <div className={`relative w-full ${isMobileUI ? 'h-[235px]' : 'h-[360px]'}`}>
        {slides.map((slide, idx) => (
          <div
            key={slide.id}
            aria-hidden={idx !== activeIndex}
            className={`absolute inset-0 transition-opacity duration-700 ${
              idx === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <SafeImage
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#102B1D]/95 via-[#102B1D]/72 to-[#102B1D]/20" />

            <div
              className={`absolute inset-0 flex flex-col justify-center ${
                isMobileUI ? 'p-4 pb-10' : 'p-9 lg:p-11'
              }`}
            >
              <div className="max-w-lg space-y-2.5">
                <span className="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#FBBF24]">
                  {slide.kicker}
                </span>
                <h1
                  className={`font-extrabold tracking-tight leading-[1.12] text-[#FFFDF7] ${
                    isMobileUI ? 'text-lg line-clamp-2' : 'text-3xl lg:text-4xl'
                  }`}
                >
                  {slide.title}
                </h1>
                <p
                  className={`text-[#DCECE2] leading-relaxed ${
                    isMobileUI ? 'text-[11px] line-clamp-2' : 'text-sm'
                  }`}
                >
                  {slide.subtitle}
                </p>
                <div className="pt-1.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={onPrimaryCta}
                    className={`inline-flex items-center gap-1.5 rounded-xl font-bold transition-colors cursor-pointer shadow-md ${visual.carouselCtaClass} ${
                      isMobileUI ? 'px-3.5 py-2 text-xs' : 'px-5 py-2.5 text-sm'
                    }`}
                  >
                    <span>{slide.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Bottom Culinary Slide Controls */}
        <div
          className={`absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-2 bg-gradient-to-t from-[#0D2418]/90 to-transparent ${
            isMobileUI ? 'px-4 py-2.5' : 'px-9 py-4'
          }`}
        >
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'bg-[#D95D24] text-white'
                    : 'bg-white/12 text-white/80 hover:bg-white/22'
                }`}
              >
                0{idx + 1} · {s.kicker}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Món nổi bật trước"
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Món nổi bật tiếp theo"
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
