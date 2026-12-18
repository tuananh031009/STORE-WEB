import {
  CalendarCheck2,
  Clock,
  Coffee,
  GraduationCap,
  MessageCircle,
  PlayCircle,
  QrCode,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Wind,
} from 'lucide-react';
import { formatVND, IMAGES, type StoreTemplate } from '../data/templates';
import { SafeImage } from './SafeImage';

interface TemplateWebMockupProps {
  template: StoreTemplate;
  compact?: boolean;
}

/**
 * Renders a crisp, edge-to-edge full-website browser preview for the 10-template gallery cards
 * in `#kho-mau`, matching each live demo's authentic hero banner, color palette, and layout
 * without wasted outer margins or blank empty boxes.
 */
export function TemplateWebMockup({ template, compact = true }: TemplateWebMockupProps) {
  const isFree = template.tier === 'free';
  const isDarkSite =
    template.id === 'tech-store' ||
    template.id === 'portfolio-free' ||
    template.id === 'wholesale-fashion' ||
    template.id === 'local-brand';

  return (
    <div
      className={`relative w-full h-full flex flex-col overflow-hidden select-none transition-transform duration-500 ease-out group-hover:scale-[1.02] ${
        template.id === 'tech-store' ? 'bg-[#090D16]' : 'bg-white'
      }`}
      aria-label={`Toàn cảnh giao diện mẫu ${template.code} — ${template.name}`}
    >
      {/* Slim Realistic Browser Chrome */}
      <div
        className={`shrink-0 h-6 px-2.5 border-b flex items-center justify-between gap-2 ${
          isDarkSite
            ? 'bg-[#0F141F] border-white/10'
            : 'bg-[#F5F2EC] border-[#E4DDD2]'
        }`}
      >
        <div className="flex items-center gap-1 shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400/90" />
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400/90" />
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/90" />
        </div>

        <div
          className={`flex-1 max-w-[70%] mx-auto h-4 rounded px-2 flex items-center justify-center gap-1 overflow-hidden border ${
            isDarkSite
              ? 'bg-[#080C14] border-white/10'
              : 'bg-white border-[#DFD7CA]'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              template.id === 'tech-store' ? 'bg-[#38BDF8]' : 'bg-emerald-500'
            }`}
          />
          <span
            className={`text-[8.5px] font-mono font-medium truncate ${
              isDarkSite ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            {template.storeDomain}
          </span>
        </div>

        <span
          className={`px-1.5 py-0.2 rounded text-[8px] font-mono font-bold shrink-0 ${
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

      {/* Edge-to-Edge Website Mini Viewport */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {renderCompactWebsiteBody(template, compact)}
      </div>
    </div>
  );
}

function renderCompactWebsiteBody(template: StoreTemplate, _compact: boolean) {
  const firstSlide = template.heroSlides[0];

  switch (template.id) {
    /* =========================================================================
     * B1: LOCAL BRAND — FULL-BLEED EDITORIAL MAGAZINE LOOKBOOK
     * ========================================================================= */
    case 'local-brand': {
      const slideImg = firstSlide?.image ?? template.heroImage;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#FAF7F2] text-[#171513]">
          <div className="shrink-0 px-3 py-1.5 bg-[#FAF7F2] border-b border-[#E6DFD5] flex items-center justify-between">
            <span className="font-holiday-serif italic font-bold tracking-[0.14em] text-[10px] text-[#171513]">
              MỘC STUDIO
            </span>
            <span className="text-[7.5px] uppercase tracking-widest text-[#881337] font-bold">
              Lookbook · Outerwear
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#171513] text-[#FAF7F2] text-[7.5px] font-semibold">
              <ShoppingBag className="w-2.5 h-2.5" />
              (1)
            </span>
          </div>

          <div className="relative flex-1 min-h-0 bg-[#171513] overflow-hidden">
            <SafeImage
              src={slideImg}
              alt={firstSlide?.title ?? template.name}
              className="w-full h-full object-cover object-[center_20%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#12100E]/92 via-[#12100E]/35 to-transparent" />
            <div className="absolute inset-0 p-3 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[7px] uppercase tracking-[0.18em] text-white/85">
                <span>ATELIER CAPSULE</span>
                <span className="font-mono">NO. 01 / 03</span>
              </div>
              <div className="space-y-1">
                <p className="text-[7.5px] uppercase tracking-[0.16em] text-[#E6D5C3]">
                  {firstSlide?.kicker ?? 'BST Thu Đông 2026'}
                </p>
                <p className="font-holiday-serif italic font-bold text-[15px] leading-[1.1] text-white line-clamp-2">
                  {firstSlide?.title ?? 'Sắc Thu Trên Từng Đường Cắt'}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <span className="px-2 py-0.5 bg-[#FAF7F2] text-[#171513] text-[7.5px] font-bold uppercase tracking-wider">
                    Khám phá BST
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="w-3.5 h-0.5 bg-white" />
                    <span className="w-1.5 h-0.5 bg-white/45" />
                    <span className="w-1.5 h-0.5 bg-white/45" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * A1: WHOLESALE FASHION — ASYMMETRIC ESPRESSO & LOOKBOOK SPLIT
     * ========================================================================= */
    case 'wholesale-fashion': {
      const slideImg = firstSlide?.image ?? template.heroImage;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F6F2EA]">
          <div className="shrink-0 px-3 py-1.5 bg-[#FFFDF9] border-b border-[#E2D8C8] flex items-center justify-between">
            <span className="text-[10px] font-extrabold tracking-wide text-[#1E1915]">
              XƯỞNG SỈ AN NHIÊN
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1E1915] text-[#E6C58D] text-[7.5px] font-bold">
              <ShoppingBag className="w-2.5 h-2.5" />
              Giỏ sỉ (5)
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12 bg-[#1E1915] text-[#FAF5EC]">
            <div className="col-span-7 p-3 flex flex-col justify-between gap-2">
              <span className="text-[7px] font-mono text-[#D9A76A] uppercase">
                01/03 · SỈ TỪ 5 SP
              </span>
              <div className="space-y-1">
                <p className="font-holiday-serif font-bold text-[13px] leading-tight text-white line-clamp-2">
                  {firstSlide?.title ?? 'Kho Sỉ Thời Trang Chuẩn Form'}
                </p>
                <div className="grid grid-cols-3 gap-1 pt-1">
                  {[
                    { qty: '5 bộ', price: '345k', active: false },
                    { qty: '20 bộ', price: '310k', active: true },
                    { qty: '50 bộ', price: '279k', active: false },
                  ].map((t) => (
                    <div
                      key={t.qty}
                      className={`rounded px-1 py-0.5 text-center border ${
                        t.active
                          ? 'bg-[#D97706]/25 border-[#D97706] text-[#FDE68A]'
                          : 'bg-white/5 border-white/15 text-[#D5C9BA]'
                      }`}
                    >
                      <p className="text-[6.5px]">{t.qty}</p>
                      <p className="text-[8.5px] font-extrabold tabular-nums">{t.price}</p>
                    </div>
                  ))}
                </div>
              </div>
              <span className="self-start px-2 py-0.5 rounded bg-[#D97706] text-white text-[7.5px] font-bold">
                Mã sỉ SI2026 →
              </span>
            </div>

            <div className="col-span-5 relative overflow-hidden">
              <SafeImage
                src={slideImg}
                alt={template.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * A2: TECH STORE — DARK OBSIDIAN SHOWROOM
     * ========================================================================= */
    case 'tech-store': {
      const slideImg = firstSlide?.image ?? template.heroImage;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#090D16] text-white">
          <div className="h-[2px] w-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-transparent shrink-0" />
          <div className="shrink-0 px-3 py-1.5 bg-[#0D1321] border-b border-[#1E293B] flex items-center justify-between">
            <span className="text-[10px] font-extrabold tracking-wider text-white">
              MINH KHÔI <span className="text-[#38BDF8]">TECH</span>
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#0284C7] text-white text-[7.5px] font-bold">
              IMEI · Trả góp 0%
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-2 p-3 bg-[#0B1220]">
            <div className="col-span-7 space-y-1.5">
              <span className="text-[7px] font-mono font-bold uppercase text-[#38BDF8]">
                FLAGSHIP VN/A · 01/03
              </span>
              <p className="text-[13px] font-extrabold leading-tight text-white line-clamp-2">
                {firstSlide?.title ?? 'ProPhone 14 Pro 256GB'}
              </p>
              <p className="text-[11px] font-extrabold text-[#38BDF8] tabular-nums">
                {formatVND(template.products[0]?.price ?? 21490000)}
              </p>
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="px-2 py-0.5 rounded bg-[#0284C7] text-white text-[7.5px] font-bold">
                  Xem cấu hình
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-1 rounded-full bg-[#38BDF8]" />
                  <span className="w-1 h-1 rounded-full bg-slate-600" />
                </span>
              </div>
            </div>

            <div className="col-span-5 h-full rounded-xl overflow-hidden border border-[#243654] bg-[#0F172A]">
              <SafeImage
                src={slideImg}
                alt={template.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * B2: COSMETICS — APOTHECARY SAGE SPLIT
     * ========================================================================= */
    case 'cosmetics': {
      const slideImg = firstSlide?.image ?? template.heroImage;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#E6F0EA] text-[#123127]">
          <div className="shrink-0 px-3 py-1.5 bg-[#FCFDFC] border-b border-[#D6E3DB] flex items-center justify-between">
            <span className="font-holiday-serif font-bold tracking-wider text-[10px] text-[#123127]">
              LÀNG DA BOTANICAL
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-[#123127] text-white text-[7.5px] font-semibold">
              Soi da Zalo
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-2 p-3">
            <div className="col-span-7 space-y-1.5">
              <span className="inline-flex items-center gap-1 text-[7px] font-bold uppercase tracking-wider text-[#2E6B53]">
                <Sparkles className="w-2.5 h-2.5" />
                BOTANICAL LAB
              </span>
              <p className="font-holiday-serif font-bold text-[13px] leading-tight text-[#123127] line-clamp-2">
                {firstSlide?.title ?? 'Routine Sáng Da & Phục Hồi 28 Ngày'}
              </p>
              <p className="text-[8px] text-[#39574B] line-clamp-2">
                Lọc sản phẩm theo loại da · Combo tiết kiệm 140k
              </p>
              <span className="inline-block px-2 py-0.5 rounded-full bg-[#123127] text-white text-[7.5px] font-bold">
                Khám phá Routine
              </span>
            </div>

            <div className="col-span-5 h-full rounded-xl overflow-hidden border border-white/90 shadow-sm">
              <SafeImage
                src={slideImg}
                alt={template.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P3: FOOD ORDER — FULL-BLEED CULINARY SHOWCASE
     * ========================================================================= */
    case 'food-order': {
      const slideImg = firstSlide?.image ?? template.heroImage;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#FFFBF2]">
          <div className="shrink-0 px-3 py-1.5 bg-[#163A28] text-[#FFFBF2] flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-[#FDE6B8]">
              BẾP NHÀ MỘC · EAT CLEAN
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#D95D24] text-white text-[7.5px] font-bold">
              <ShoppingBag className="w-2.5 h-2.5" />
              Giỏ (2)
            </span>
          </div>

          <div className="relative flex-1 min-h-0 bg-[#102B1D] overflow-hidden">
            <SafeImage
              src={slideImg}
              alt={template.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#102B1D]/92 via-[#102B1D]/60 to-transparent" />
            <div className="absolute inset-0 p-3 flex flex-col justify-between text-white">
              <div className="flex items-center justify-between">
                <span className="text-[7px] font-bold uppercase tracking-wider text-[#FBBF24]">
                  GIAO NÓNG 30P · 0% PHÍ SÀN
                </span>
                <span className="px-1.5 py-0.5 rounded bg-black/50 text-[7px] font-bold inline-flex items-center gap-0.5">
                  <Star className="w-2 h-2 fill-amber-400 text-amber-400" />
                  4.9
                </span>
              </div>
              <div className="space-y-1 max-w-[75%]">
                <p className="text-[13.5px] font-extrabold leading-tight line-clamp-2">
                  {firstSlide?.title ?? 'Thực Đơn Eat Clean Chuẩn Calo'}
                </p>
                <div className="flex items-center gap-2 pt-0.5">
                  <span className="px-2 py-0.5 rounded bg-[#D95D24] text-white text-[7.5px] font-bold">
                    Đặt món + Topping
                  </span>
                  <span className="text-[8px] font-bold text-[#FDE6B8] tabular-nums">68.000đ</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * F1: PORTFOLIO — SWISS GALLERY MONOGRAPH
     * ========================================================================= */
    case 'portfolio-free': {
      const proj = template.portfolioData?.projects[0];
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F5F3EE] text-[#0A0A0A]">
          <div className="shrink-0 px-3 py-1.5 bg-[#F5F3EE] border-b border-[#0A0A0A]/15 flex items-center justify-between">
            <span className="text-[10px] font-black tracking-[0.14em] uppercase">
              MINH ANH<span className="text-[#E11D48]">.</span>
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#0A0A0A] text-white text-[7.5px] font-bold uppercase">
              <MessageCircle className="w-2.5 h-2.5 text-[#E11D48]" />
              Zalo
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12 bg-[#0A0A0A] text-white">
            <div className="col-span-6 p-3 flex flex-col justify-between">
              <span className="text-[7px] font-mono text-[#E11D48] font-bold">01 / 04 · WORK</span>
              <div className="space-y-1">
                <p className="text-[13px] font-black leading-tight line-clamp-2">
                  {proj?.title ?? 'Minh Anh Studio'}
                </p>
                <p className="text-[7.5px] text-neutral-300 line-clamp-2">
                  {proj?.resultMetric ?? 'Creative Designer & Art Director'}
                </p>
              </div>
              <span className="self-start px-2 py-0.5 bg-[#E11D48] text-white text-[7px] font-bold uppercase">
                Xem Lightbox
              </span>
            </div>

            <div className="col-span-6 relative overflow-hidden">
              <SafeImage
                src={proj?.image ?? IMAGES.f1PortfolioStudio}
                alt={template.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * F2: TEACHER BASIC — OXFORD IVORY & DEEP EMERALD
     * ========================================================================= */
    case 'teacher-free': {
      const data = template.teacherBasicData;
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F9F7F1]">
          <div className="shrink-0 px-3 py-1.5 bg-[#F9F7F1] border-b border-[#0D4A3E]/15 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-holiday-serif text-[10px] font-bold text-[#0D4A3E]">
              <GraduationCap className="w-3 h-3 text-[#B68D34]" />
              Cô Thu Hà · IELTS
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#0D4A3E] text-[#E8C170] text-[7.5px] font-bold">
              Test Zalo 0đ
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12 bg-[#0D4A3E] text-[#F9F7F1]">
            <div className="col-span-7 p-3 flex flex-col justify-between">
              <span className="text-[7px] font-bold uppercase text-[#E8C170]">
                IELTS 8.0 · LỚP KÈM 6 BẠN
              </span>
              <p className="font-holiday-serif text-[13px] font-bold leading-tight text-white line-clamp-2">
                {data?.headline ?? 'Gia Sư IELTS & Giao Tiếp Thực Chiến'}
              </p>
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded bg-white/12 border border-[#E8C170]/40 text-[7.5px] font-bold text-[#E8C170] tabular-nums">
                  5.0 → 7.5 IELTS
                </span>
                <span className="text-[7px] text-[#D1E5DE]">Kho PDF 0đ</span>
              </div>
            </div>

            <div className="col-span-5 relative overflow-hidden">
              <SafeImage
                src={IMAGES.f2TeacherIelts}
                alt={template.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * F3: CAFE MENU — ESPRESSO PHOTO + PARCHMENT BROADSHEET
     * ========================================================================= */
    case 'cafe-menu-free': {
      const items = template.menuBasicData?.items ?? [];
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F7F1E5] text-[#1B120C]">
          <div className="shrink-0 px-3 py-1.5 bg-[#1B120C] text-[#F7F1E5] flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-holiday-serif text-[10px] font-bold text-[#F3D5A5]">
              <Coffee className="w-3 h-3 text-[#D48B4B]" />
              TIỆM GÓC PHỐ
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#A44A16] text-white text-[7px] font-bold">
              QR Menu
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12">
            <div className="col-span-5 relative overflow-hidden bg-[#1B120C]">
              <SafeImage
                src={IMAGES.f3CafeGocPho}
                alt={template.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="col-span-7 p-2.5 bg-[#F7F1E5] flex flex-col justify-between">
              <span className="font-holiday-serif text-[9px] font-bold uppercase border-b border-[#1B120C]/25 pb-0.5">
                Thực Đơn Quét QR
              </span>
              <div className="space-y-1.5 my-auto">
                {items.slice(0, 4).map((item) => (
                  <div key={item.id} className="flex items-baseline gap-1 text-[8px]">
                    <span className="font-bold text-[#1B120C] truncate">{item.name}</span>
                    <span className="flex-1 border-b border-dotted border-[#1B120C]/35 min-w-[6px]" />
                    <span className="font-extrabold text-[#A44A16] tabular-nums shrink-0">
                      {formatVND(item.price)}
                    </span>
                  </div>
                ))}
              </div>
              <span className="text-[7px] text-[#7C5A3F] font-semibold">07:00 – 22:00 · Q.3</span>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P1: TEACHER PRO — DEEP NAVY ACADEMIC PLATFORM
     * ========================================================================= */
    case 'teacher-pro': {
      const courses = template.teacherProData?.courses ?? [];
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#0C1A38] text-white">
          <div className="shrink-0 px-3 py-1.5 bg-white text-[#0C1A38] border-b border-slate-200 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold">
              <GraduationCap className="w-3 h-3 text-[#2563EB]" />
              Toán Thầy Hoàng Nam
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#0C1A38] text-[#FCD34D] text-[7px] font-bold">
              <QrCode className="w-2.5 h-2.5" />
              VietQR
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12">
            <div className="col-span-7 p-3 flex flex-col justify-between">
              <span className="text-[7px] font-bold uppercase text-[#FCD34D]">
                2.200+ HỌC SINH · VIDEO HD
              </span>
              <p className="text-[12.5px] font-extrabold leading-tight line-clamp-2">
                Luyện Thi Toán THPT &amp; Đánh Giá Năng Lực
              </p>
              <div className="flex items-center gap-1.5">
                {courses.slice(0, 2).map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/12 text-[7.5px] font-bold text-[#FCD34D] tabular-nums"
                  >
                    <PlayCircle className="w-2.5 h-2.5" />
                    {formatVND(c.price)}
                  </span>
                ))}
              </div>
            </div>

            <div className="col-span-5 relative overflow-hidden">
              <SafeImage
                src={IMAGES.p1TeacherMathPro}
                alt={template.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P2: SPA BOOKING — SANCTUARY PHOTO + ROSE SILK SLOT PICKER
     * ========================================================================= */
    case 'spa-booking': {
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#FAF4F2] text-[#2D141D]">
          <div className="shrink-0 px-3 py-1.5 bg-[#2D141D] text-[#FAF4F2] flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-holiday-serif text-[10px] font-bold text-[#F4D8D2]">
              <Sparkles className="w-3 h-3 text-[#E295A6]" />
              AN YÊN SANCTUARY
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#9F2B48] text-white text-[7px] font-bold">
              Đặt lịch 1p
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12">
            <div className="col-span-6 relative overflow-hidden bg-[#2D141D]">
              <SafeImage
                src={IMAGES.p2SpaAnYen}
                alt={template.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2D141D]/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-2 text-white">
                <p className="font-holiday-serif text-[10px] font-bold leading-tight">
                  Giữ chỗ &amp; Chọn chuyên viên
                </p>
                <p className="text-[7px] text-[#F4C7D0] inline-flex items-center gap-0.5 mt-0.5">
                  <Clock className="w-2 h-2" /> 09:00 – 21:00
                </p>
              </div>
            </div>

            <div className="col-span-6 p-2.5 bg-[#FAF4F2] flex flex-col justify-between">
              <div className="space-y-1">
                <p className="text-[7.5px] font-extrabold text-[#9F2B48] uppercase">
                  Khung giờ trống
                </p>
                <div className="grid grid-cols-2 gap-1 text-[7.5px] font-bold tabular-nums">
                  <span className="py-0.5 text-center rounded bg-white border border-[#EEDAD5]">
                    09:00
                  </span>
                  <span className="py-0.5 text-center rounded bg-[#2D141D] text-white">
                    14:00 ✓
                  </span>
                  <span className="py-0.5 text-center rounded bg-white border border-[#EEDAD5]">
                    15:30
                  </span>
                  <span className="py-0.5 text-center rounded bg-white border border-[#EEDAD5]">
                    17:00
                  </span>
                </div>
              </div>

              <span className="w-full inline-flex items-center justify-center gap-1 rounded-md bg-[#9F2B48] text-white py-1 text-[7.5px] font-bold">
                <CalendarCheck2 className="w-2.5 h-2.5" />
                Xác nhận lịch
              </span>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P4: PRODUCT LAUNCH — NORDIC DAYLIGHT 2-SIDED SHOWCASE (AURA PURE S1)
     * ========================================================================= */
    case 'product-launch': {
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-gradient-to-br from-[#F8FBFF] via-white to-[#F0F9FF] text-slate-900">
          <div className="shrink-0 px-3 py-1.5 bg-white border-b border-sky-100 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-900">
              <Wind className="w-3 h-3 text-sky-500" />
              AURA PURE <span className="text-sky-600">S1</span>
            </span>
            <span className="px-1.5 py-0.5 rounded bg-sky-600 text-white text-[7px] font-bold">
              HEPA H14
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-2 p-3">
            <div className="col-span-6 space-y-1.5">
              <span className="text-[7px] font-bold uppercase tracking-wider text-sky-600">
                FLAGSHIP 2026 · 18 dB
              </span>
              <p className="text-[12.5px] font-extrabold leading-tight text-slate-950 line-clamp-2">
                Hít Thở Khí Sạch 99,995% Chuẩn Bắc Âu
              </p>
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-50 border border-sky-500" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-300 border border-slate-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-200 border border-emerald-400" />
                <span className="text-[7.5px] font-extrabold text-sky-700 ml-1 tabular-nums">
                  8.990.000đ
                </span>
              </div>
              <span className="inline-block px-2 py-0.5 rounded bg-sky-600 text-white text-[7px] font-bold">
                Đặt trước nhận quà →
              </span>
            </div>

            <div className="col-span-6 h-full rounded-xl overflow-hidden border border-sky-100 bg-white shadow-sm">
              <SafeImage
                src={IMAGES.p4ProductHero}
                alt={template.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P5: APP SHOWCASE — BRIGHT FINTECH 2-SIDED APP LANDING (FINFLOW)
     * ========================================================================= */
    case 'app-showcase': {
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-gradient-to-br from-[#F5F9FF] via-white to-[#ECFEFF] text-slate-900">
          <div className="shrink-0 px-3 py-1.5 bg-white border-b border-blue-100 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-950">
              <Smartphone className="w-3 h-3 text-blue-600" />
              Fin<span className="text-blue-600">Flow</span> App
            </span>
            <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[7px] font-bold">
              4.9★ iOS/Android
            </span>
          </div>

          <div className="flex-1 min-h-0 grid grid-cols-12 items-center gap-2 p-3">
            <div className="col-span-7 space-y-1.5">
              <span className="text-[7px] font-bold uppercase tracking-wider text-blue-600">
                250K+ NGƯỜI DÙNG
              </span>
              <p className="text-[12.5px] font-extrabold leading-tight text-slate-950 line-clamp-2">
                Quản Lý Chi Tiêu &amp; Tiết Kiệm Trong 3 Giây
              </p>
              <div className="space-y-1">
                <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-blue-600 to-cyan-400" />
                </div>
                <p className="text-[7.5px] font-bold text-slate-600 tabular-nums">
                  Số dư ví: <span className="text-blue-600">48.650.000đ</span>
                </p>
              </div>
              <span className="inline-block px-2 py-0.5 rounded bg-blue-600 text-white text-[7px] font-bold">
                Tải App miễn phí →
              </span>
            </div>

            <div className="col-span-5 h-full rounded-xl overflow-hidden border border-blue-100 bg-white shadow-sm">
              <SafeImage
                src={IMAGES.p5AppLifestyle}
                alt={template.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P6: FLAGSHIP LUXURY — EDITORIAL MINIMALIST STORE (KOVA WEAR)
     * ========================================================================= */
    case 'flagship-luxury': {
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-white text-[#111111]">
          <div className="shrink-0 bg-[#111111] text-white text-[6.5px] py-0.5 text-center tracking-wider">
            Freeship đơn từ 499.000đ · Đổi trả 30 ngày
          </div>
          <div className="shrink-0 px-3 py-1.5 bg-white border-b border-[#EAEAEA] flex items-center justify-between">
            <span className="text-[9.5px] font-bold tracking-[0.2em] uppercase text-[#111111]">
              KOVA WEAR
            </span>
            <span className="inline-flex items-center gap-1 text-[7.5px] font-semibold text-[#111111]">
              <ShoppingBag className="w-2.5 h-2.5" />
              (2)
            </span>
          </div>

          <div className="relative flex-1 min-h-0 bg-[#111111] overflow-hidden">
            <SafeImage
              src={IMAGES.p6KovaHero}
              alt="KOVA WEAR Flagship Store"
              className="w-full h-full object-cover object-[center_20%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/28 to-transparent" />
            <div className="absolute inset-0 p-3 flex flex-col justify-end text-white space-y-1">
              <span className="text-[6.5px] uppercase tracking-[0.22em] text-white/85">
                NEW COLLECTION 2026
              </span>
              <p className="font-holiday-serif text-[14px] leading-tight text-white line-clamp-2">
                Kiến Trúc Tối Giản Trong Từng Đường Cắt
              </p>
              <div className="flex items-center justify-between pt-1">
                <span className="px-2 py-0.5 bg-white text-[#111111] text-[7px] font-semibold uppercase tracking-wider">
                  Khám phá ngay
                </span>
                <span className="text-[7px] text-white/80 font-mono">VietQR · COD</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    /* =========================================================================
     * P7: BRAND SHOWCASE — LUXURY ARCHITECTURAL LOOKBOOK (VERA LIVING)
     * ========================================================================= */
    case 'brand-showcase': {
      return (
        <div className="flex-1 min-h-0 flex flex-col bg-[#F8F6F2] text-[#141414]">
          <div className="shrink-0 px-3 py-1.5 bg-[#F8F6F2] border-b border-[#E5DED3] flex items-center justify-between">
            <span className="font-holiday-serif text-[9.5px] tracking-[0.2em] uppercase text-[#141414]">
              VERA LIVING
            </span>
            <span className="px-1.5 py-0.5 border border-[#141414] text-[6.5px] uppercase tracking-wider font-semibold text-[#141414]">
              Đặt lịch Showroom
            </span>
          </div>

          <div className="relative flex-1 min-h-0 bg-[#141414] overflow-hidden">
            <SafeImage
              src={IMAGES.p7VeraHero}
              alt="VERA LIVING Brand Showcase"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/88 via-[#141414]/30 to-transparent" />
            <div className="absolute inset-0 p-3 flex flex-col justify-end text-[#F8F6F2] space-y-1">
              <span className="text-[6.5px] uppercase tracking-[0.22em] text-[#E6C9A2]">
                FLAGSHIP LOOKBOOK 2026
              </span>
              <p className="font-holiday-serif text-[13.5px] leading-tight text-[#F8F6F2] line-clamp-2">
                Sự Tĩnh Tại Từ Đá Travertine &amp; Gỗ Tự Nhiên
              </p>
              <div className="flex items-center justify-between pt-1">
                <span className="px-2 py-0.5 bg-[#F8F6F2] text-[#141414] text-[6.5px] font-semibold uppercase tracking-wider">
                  Khám phá Bộ sưu tập
                </span>
                <span className="text-[6.5px] text-[#E6C9A2] uppercase tracking-wider">
                  Gallery · Báo giá
                </span>
              </div>
            </div>
          </div>
        </div>
      );
    }
  }
}

