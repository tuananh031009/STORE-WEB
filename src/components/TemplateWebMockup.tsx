import {
  CalendarCheck2,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  GraduationCap,
  MessageCircle,
  PlayCircle,
  QrCode,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { IMAGES, type StoreTemplate } from '../data/templates';
import { SafeImage } from './SafeImage';

interface TemplateWebMockupProps {
  template: StoreTemplate;
  compact?: boolean;
}

/**
 * Renders a crisp, 100% Vietnamese full-website interface preview inside a browser window frame
 * for each of the 10 templates, synced 1-to-1 with each interactive demo's distinct color system,
 * typography treatment, layout architecture, and carousel highlights.
 */
export function TemplateWebMockup({ template, compact = false }: TemplateWebMockupProps) {
  const isFree = template.tier === 'free';
  const isDarkSite = template.id === 'tech-store';

  const bgBackdrop: Record<StoreTemplate['id'], string> = {
    'portfolio-free': 'from-[#EAE6DF] via-[#F5F3EE] to-[#E2DDD4]',
    'teacher-free': 'from-[#E5EFEA] via-[#F9F7F1] to-[#E8E2D0]',
    'cafe-menu-free': 'from-[#EADAC4] via-[#F7F1E5] to-[#E5D3BA]',
    'wholesale-fashion': 'from-[#EAE2D6] via-[#F8F4EE] to-[#E5D9C8]',
    'tech-store': 'from-[#090D16] via-[#111827] to-[#162238]',
    'local-brand': 'from-[#EFEAE1] via-[#FAF7F2] to-[#E5D8D2]',
    cosmetics: 'from-[#DFECE4] via-[#F2F6F3] to-[#DCE8E0]',
    'teacher-pro': 'from-[#DDE6F7] via-[#F3F5FA] to-[#DCE3F4]',
    'spa-booking': 'from-[#F1DFDB] via-[#FAF4F2] to-[#EBD6D2]',
    'food-order': 'from-[#FCECD8] via-[#FFFBF2] to-[#E5EFE4]',
  };

  return (
    <div
      className={`relative w-full h-full bg-gradient-to-br ${bgBackdrop[template.id]} flex items-center justify-center overflow-hidden select-none ${
        compact ? 'p-2.5 sm:p-3' : 'p-3 sm:p-6 lg:p-8'
      }`}
      aria-label={`Toàn cảnh giao diện mẫu ${template.code} — ${template.name}`}
    >
      {/* Crisp Browser Window Shell */}
      <div
        className={`relative w-full h-full rounded-xl overflow-hidden flex flex-col transition-transform duration-500 ease-out group-hover:scale-[1.015] ${
          isDarkSite
            ? 'bg-[#090D16] border border-slate-700/90 shadow-[0_22px_48px_-16px_rgba(0,0,0,0.65)]'
            : 'bg-white border border-stone-300/80 shadow-[0_18px_42px_-16px_rgba(15,23,42,0.28)]'
        } ${compact ? '' : 'max-w-[920px]'}`}
      >
        {/* Browser Chrome Bar */}
        <div
          className={`shrink-0 h-5 sm:h-6 border-b px-2 sm:px-2.5 flex items-center justify-between gap-2 ${
            isDarkSite
              ? 'bg-[#0F172A] border-slate-800'
              : 'bg-stone-100 border-stone-200'
          }`}
        >
          <div className="flex items-center gap-1 shrink-0">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-rose-400" />
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-400" />
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400" />
          </div>

          <div
            className={`flex-1 max-w-[68%] mx-auto h-3.5 sm:h-4 rounded px-2 flex items-center justify-center gap-1 overflow-hidden border ${
              isDarkSite
                ? 'bg-[#090D16] border-slate-700/80'
                : 'bg-white border-stone-200/90'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                isDarkSite ? 'bg-[#38BDF8]' : 'bg-emerald-500'
              }`}
            />
            <span
              className={`text-[7px] sm:text-[9px] font-mono font-semibold truncate ${
                isDarkSite ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              https://{template.storeDomain}
            </span>
          </div>

          <span
            className={`px-1.5 py-0.2 rounded text-[7px] sm:text-[8px] font-mono font-bold shrink-0 ${
              isDarkSite
                ? 'bg-[#38BDF8]/15 text-[#38BDF8]'
                : isFree
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
            }`}
          >
            {template.code}
          </span>
        </div>

        {/* Full Website Mini Viewport */}
        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          {renderTemplateWebsiteBody(template, compact)}
        </div>
      </div>
    </div>
  );
}

function renderTemplateWebsiteBody(template: StoreTemplate, compact: boolean) {
  switch (template.id) {
    // =========================================================================
    // F1: SWISS GALLERY MONOGRAPH — PORTFOLIO CÁ NHÂN (FREE 0Đ)
    // =========================================================================
    case 'portfolio-free':
      return (
        <div className="flex-1 flex flex-col bg-[#F5F3EE] text-[#0A0A0A]">
          {/* Swiss Minimal Header */}
          <div className="shrink-0 px-2.5 sm:px-4 py-1.5 bg-[#F5F3EE] border-b border-[#0A0A0A]/15 flex items-center justify-between">
            <span className="text-[9px] sm:text-[11px] font-black tracking-[0.14em] uppercase text-[#0A0A0A]">
              MINH ANH<span className="text-[#E11D48]">.</span>
            </span>
            <div className="hidden sm:flex items-center gap-3 text-[7.5px] font-bold uppercase tracking-wider text-[#525252]">
              <span className="text-[#0A0A0A] border-b border-[#E11D48]">Triển lãm</span>
              <span>Chuyên môn</span>
              <span>Dự án (04)</span>
            </div>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#0A0A0A] text-white text-[7px] sm:text-[8px] font-bold uppercase tracking-wider">
              <MessageCircle className="w-2 h-2 text-[#E11D48]" />
              Zalo
            </span>
          </div>

          {/* Swiss Exhibition Carousel Hero */}
          <div className="bg-[#0A0A0A] text-white px-2.5 sm:px-4 py-2 sm:py-2.5 grid grid-cols-12 gap-2 items-center shrink-0">
            <div className="col-span-7 space-y-1">
              <div className="flex items-center gap-1.5 text-[6.5px] sm:text-[7.5px] font-mono uppercase tracking-widest text-neutral-400">
                <span className="text-[#E11D48] font-bold">01 / 04</span>
                <span>·</span>
                <span>Brand Identity</span>
              </div>
              <p className="text-[10px] sm:text-[13px] font-black tracking-tight leading-tight">
                Minh Anh — Art Direction &amp; Visual System
              </p>
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="w-3.5 h-3.5 border border-white/25 inline-flex items-center justify-center text-white/80">
                  <ChevronLeft className="w-2 h-2" />
                </span>
                <span className="w-3.5 h-3.5 bg-[#E11D48] inline-flex items-center justify-center text-white">
                  <ChevronRight className="w-2 h-2" />
                </span>
                <span className="flex items-center gap-1 ml-1">
                  <span className="w-3 h-0.5 bg-[#E11D48]" />
                  <span className="w-1.5 h-0.5 bg-white/30" />
                  <span className="w-1.5 h-0.5 bg-white/30" />
                </span>
              </div>
            </div>
            <div className="col-span-5 aspect-[4/3] overflow-hidden border border-white/15 relative">
              <SafeImage
                src={IMAGES.f1PortfolioStudio}
                alt="Minh Anh Studio"
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-1 right-1 px-1 py-0.2 bg-[#E11D48] text-white text-[6px] font-mono font-bold">
                CASE 01
              </span>
            </div>
          </div>

          {/* Numbered Editorial Grid */}
          <div className="flex-1 p-2 sm:p-3 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between border-b border-[#0A0A0A]/10 pb-1">
              <span className="text-[7.5px] sm:text-[8.5px] font-black uppercase tracking-wider text-[#0A0A0A]">
                Selected Works · 2025—2026
              </span>
              <span className="text-[6.5px] font-mono font-bold text-[#E11D48]">
                BẤM XEM LIGHTBOX →
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2 flex-1 min-h-0">
              {[
                { num: '01', img: IMAGES.f3CafeGocPho, title: 'Trà Ô Long Phố Cổ', tag: 'Identity' },
                { num: '02', img: IMAGES.localBrandTrench, title: 'Lookbook Mộc', tag: 'Editorial' },
                { num: '03', img: IMAGES.cosmeticSerum, title: 'Làng Da Bottle', tag: 'Packaging' },
              ].map((proj) => (
                <div
                  key={proj.title}
                  className="bg-white border border-[#0A0A0A]/15 overflow-hidden flex flex-col"
                >
                  <div className="flex-1 min-h-[26px] overflow-hidden bg-stone-200 relative">
                    <SafeImage
                      src={proj.img}
                      alt={proj.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-1 left-1 px-1 bg-[#0A0A0A] text-white text-[5.5px] font-mono font-bold">
                      {proj.num}
                    </span>
                  </div>
                  <div className="p-1">
                    <p className="text-[6.5px] sm:text-[7.5px] font-extrabold text-[#0A0A0A] truncate">
                      {proj.title}
                    </p>
                    <p className="text-[6px] font-mono font-bold text-[#E11D48] uppercase">
                      {proj.tag}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {!compact && (
              <div className="text-center text-[7px] font-mono text-neutral-500 pt-0.5 border-t border-[#0A0A0A]/10">
                SWISS GALLERY MONOGRAPH · MIỄN PHÍ 0Đ
              </div>
            )}
          </div>
        </div>
      );

    // =========================================================================
    // F2: OXFORD ACADEMIC IVORY & EMERALD — THẦY CÔ CƠ BẢN (FREE 0Đ)
    // =========================================================================
    case 'teacher-free':
      return (
        <div className="flex-1 flex flex-col bg-[#F9F7F1] text-[#17231E]">
          <div className="shrink-0 px-2.5 sm:px-4 py-1.5 bg-[#F9F7F1] border-b border-[#0D4A3E]/15 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-holiday-serif text-[9.5px] sm:text-[11.5px] font-bold text-[#0D4A3E]">
              <GraduationCap className="w-3 h-3 text-[#B68D34]" />
              Cô Thu Hà · IELTS
            </span>
            <div className="hidden sm:flex items-center gap-2.5 text-[7.5px] font-semibold text-[#4B5E57]">
              <span className="text-[#0D4A3E] font-bold">Lịch khai giảng</span>
              <span>Bảng vàng 7.5+</span>
              <span>Tài liệu 0đ</span>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-[#0D4A3E] text-[#F9F7F1] text-[7px] sm:text-[8px] font-bold">
              Test Zalo 0đ
            </span>
          </div>

          {/* Oxford Emerald Hero + Band Score Highlight */}
          <div className="bg-[#0D4A3E] text-[#F9F7F1] px-2.5 sm:px-4 py-2 sm:py-2.5 grid grid-cols-12 gap-2 items-center shrink-0">
            <div className="col-span-8 space-y-0.5">
              <span className="inline-block text-[6.5px] sm:text-[7.5px] font-bold uppercase tracking-wider text-[#E8C170]">
                IELTS 8.0 Overall · Lớp kèm tối đa 6 bạn
              </span>
              <p className="font-holiday-serif text-[10px] sm:text-[13px] font-bold leading-tight">
                Lộ Trình Học Thuật &amp; Bứt Phá Band Điểm
              </p>
              {/* Student Results Mini Carousel Strip */}
              <div className="flex items-center gap-1.5 pt-0.5">
                <span className="px-1.5 py-0.5 rounded bg-white/10 border border-[#E8C170]/40 text-[6.5px] font-bold text-[#E8C170] tabular-nums">
                  Minh Thư: 5.0 → 7.5
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-1 rounded-full bg-[#E8C170]" />
                  <span className="w-1 h-1 rounded-full bg-white/35" />
                  <span className="w-1 h-1 rounded-full bg-white/35" />
                </span>
              </div>
            </div>
            <div className="col-span-4 aspect-[4/3] rounded-md overflow-hidden border border-[#E8C170]/40">
              <SafeImage
                src={IMAGES.f2TeacherIelts}
                alt="Cô Thu Hà IELTS"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="flex-1 p-2 sm:p-3 grid grid-cols-12 gap-2 min-h-0">
            {/* Schedule Column */}
            <div className="col-span-7 flex flex-col gap-1">
              <span className="text-[7.5px] sm:text-[8.5px] font-extrabold text-[#0D4A3E] uppercase tracking-wide">
                Lịch khai giảng tháng này
              </span>
              {[
                { name: 'Pre-IELTS 5.0 → 6.0', mode: 'Online', time: 'T2-T4-T6 · 19:30' },
                { name: 'Speaking Intensive 6.5+', mode: 'Online', time: 'T3-T5-CN · 20:00' },
                { name: 'Giao Tiếp Công Sở', mode: 'Offline', time: 'T7-CN · 09:00' },
              ].map((cls) => (
                <div
                  key={cls.name}
                  className="rounded border border-[#0D4A3E]/15 bg-white px-1.5 py-1 flex items-center justify-between gap-1"
                >
                  <div className="min-w-0">
                    <p className="text-[7px] sm:text-[8px] font-bold text-[#17231E] truncate">
                      {cls.name}
                    </p>
                    <p className="text-[6px] text-[#5B6E66]">{cls.time}</p>
                  </div>
                  <span className="px-1 py-0.5 rounded bg-[#0D4A3E]/10 text-[#0D4A3E] text-[6px] font-bold shrink-0">
                    {cls.mode}
                  </span>
                </div>
              ))}
            </div>

            {/* Free PDFs Academic Box */}
            <div className="col-span-5 rounded-lg bg-white border border-[#B68D34]/35 p-1.5 flex flex-col justify-between">
              <div>
                <p className="text-[7.5px] font-extrabold text-[#0D4A3E] mb-1">Kho tài liệu 0đ</p>
                <div className="space-y-1 text-[6.5px] text-[#2A3B34]">
                  <div className="p-1 rounded bg-[#F4F1E8] font-semibold truncate">
                    30 cấu trúc Writing Task 2
                  </div>
                  <div className="p-1 rounded bg-[#F4F1E8] font-semibold truncate">
                    50 chủ đề Speaking 2026
                  </div>
                  <div className="p-1 rounded bg-[#F4F1E8] font-semibold truncate">
                    Sổ tay phát âm nối âm
                  </div>
                </div>
              </div>
              <span className="mt-1 block text-center rounded bg-[#0D4A3E] text-[#E8C170] py-0.5 text-[6.5px] font-bold">
                Tải miễn phí ngay
              </span>
            </div>
          </div>
        </div>
      );

    // =========================================================================
    // F3: ROASTED ESPRESSO & PARCHMENT BROADSHEET — MENU CAFE (FREE 0Đ)
    // =========================================================================
    case 'cafe-menu-free':
      return (
        <div className="flex-1 flex flex-col bg-[#F7F1E5] text-[#1B120C]">
          <div className="shrink-0 px-2.5 sm:px-4 py-1.5 bg-[#1B120C] text-[#F7F1E5] flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-holiday-serif text-[9.5px] sm:text-[11px] font-bold tracking-wide text-[#F3D5A5]">
              <Coffee className="w-3 h-3 text-[#D48B4B]" />
              TIỆM GÓC PHỐ
            </span>
            <span className="text-[7px] text-[#C8B8A6] hidden sm:inline">
              07:00 – 22:00 · Rang Mộc Đà Lạt
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#A44A16] text-white text-[7px] font-bold">
              Gọi bàn
            </span>
          </div>

          {/* Signature Drinks Photo Carousel Banner */}
          <div className="relative h-[34%] bg-[#1B120C] text-white overflow-hidden shrink-0">
            <SafeImage
              src={IMAGES.f3CafeGocPho}
              alt="Tiệm Cà Phê Góc Phố"
              className="w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1B120C]/90 via-[#1B120C]/55 to-transparent px-3 py-2 flex flex-col justify-between">
              <span className="text-[6.5px] font-bold text-[#E6B17A] uppercase tracking-[0.16em]">
                Signature Menu · Quét QR Tại Bàn
              </span>
              <div className="flex items-end justify-between gap-2">
                <p className="font-holiday-serif text-[11px] sm:text-[14px] font-bold leading-tight">
                  Cà Phê Muối &amp; Cold Brew Ủ Lạnh
                </p>
                <div className="flex items-center gap-1 shrink-0 pb-0.5">
                  <span className="w-3 h-1 rounded-full bg-[#D48B4B]" />
                  <span className="w-1 h-1 rounded-full bg-white/40" />
                  <span className="w-1 h-1 rounded-full bg-white/40" />
                </div>
              </div>
            </div>
          </div>

          {/* Printed Broadsheet Coffee Menu with Dotted Leaders */}
          <div className="flex-1 p-2 sm:p-3 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between border-b border-[#1B120C]/20 pb-1">
              <div className="flex items-center gap-2 text-[7px] font-bold uppercase tracking-wider">
                <span className="text-[#A44A16] border-b border-[#A44A16]">Cà phê</span>
                <span className="text-[#6E5949]">Trà trái cây</span>
                <span className="text-[#6E5949]">Bánh tươi</span>
              </div>
              <span className="text-[6.5px] font-mono text-[#7C5A3F]">EST. 2021</span>
            </div>

            <div className="space-y-1.5 flex-1 flex flex-col justify-center">
              {[
                { name: 'Cà Phê Muối Kem Béo', note: 'Best Seller', price: '39.000đ' },
                { name: 'Bạc Xỉu 3 Tầng Rang Mộc', note: 'Sữa đặc nhà nấu', price: '35.000đ' },
                { name: 'Cold Brew Cam Sả Ủ 16H', note: 'Arabica Cầu Đất', price: '45.000đ' },
                { name: 'Trà Ô Long Vải Hồng', note: 'Ít ngọt thanh mát', price: '42.000đ' },
              ].map((item) => (
                <div key={item.name} className="flex items-baseline gap-1.5">
                  <span className="text-[7.5px] sm:text-[8.5px] font-bold text-[#1B120C] shrink-0">
                    {item.name}
                  </span>
                  <span className="hidden sm:inline text-[6px] italic text-[#8A6D55] truncate">
                    ({item.note})
                  </span>
                  <span className="flex-1 border-b border-dotted border-[#1B120C]/35 min-w-[10px]" />
                  <span className="text-[7.5px] sm:text-[8.5px] font-extrabold text-[#A44A16] tabular-nums shrink-0">
                    {item.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    // =========================================================================
    // A1: WARM LINEN & ESPRESSO — KHO SỈ THỜI TRANG (PRO)
    // =========================================================================
    case 'wholesale-fashion':
      return (
        <div className="flex-1 flex flex-col bg-[#F8F4EE] text-[#1F1814]">
          <div className="shrink-0 bg-[#1F1814] text-[#E6C58D] px-2.5 py-0.5 text-[6.5px] sm:text-[7.5px] font-semibold text-center truncate">
            Chiết khấu sỉ theo bậc · Nhập mã SI2026 mở bảng giá xưởng · Tải ảnh sạch không logo
          </div>
          <div className="shrink-0 px-2.5 sm:px-4 py-1.5 bg-[#FFFDF9] border-b border-[#E5DACB] flex items-center justify-between">
            <span className="text-[9px] sm:text-[11px] font-black tracking-[0.08em] text-[#1F1814]">
              XƯỞNG SỈ AN NHIÊN
            </span>
            <div className="hidden sm:flex items-center gap-2.5 text-[7.5px] font-semibold text-[#6B5D52]">
              <span className="text-[#1F1814] font-bold">Set Linen</span>
              <span>Áo Khoác</span>
              <span>Đầm Thiết Kế</span>
            </div>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1F1814] text-[#E6C58D] text-[7px] font-bold">
              <ShoppingBag className="w-2 h-2" />
              Giỏ sỉ (5)
            </span>
          </div>

          <div className="flex-1 p-2 sm:p-3 grid grid-cols-12 gap-2 min-h-0">
            {/* Split Lookbook Carousel Frame */}
            <div className="col-span-5 rounded-lg overflow-hidden relative bg-[#E7DED1] border border-[#DFD2C0]">
              <SafeImage
                src={IMAGES.wholesaleLinen}
                alt="Set Blazer Linen Xưởng Sỉ An Nhiên"
                className="w-full h-full object-cover object-top"
              />
              <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#1F1814]/90 text-[#E6C58D] text-[6px] font-bold">
                01/03 · Sẵn 400 bộ
              </span>
              <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="w-3 h-1 rounded-full bg-[#C88A2E]" />
                  <span className="w-1 h-1 rounded-full bg-white/70" />
                  <span className="w-1 h-1 rounded-full bg-white/70" />
                </div>
                <span className="w-3.5 h-3.5 rounded-full bg-[#1F1814]/80 text-white inline-flex items-center justify-center">
                  <ChevronRight className="w-2 h-2" />
                </span>
              </div>
            </div>

            <div className="col-span-7 flex flex-col justify-between gap-1.5 min-w-0">
              <div>
                <p className="text-[6.5px] font-bold text-[#B3751D] uppercase tracking-wider">
                  Mã sỉ AN-LN01 · Xưởng may trực tiếp
                </p>
                <p className="text-[9.5px] sm:text-[12px] font-extrabold text-[#1F1814] leading-snug line-clamp-1">
                  Set Blazer Linen 2 Nút Kèm Quần Suông
                </p>
              </div>

              {/* 3 Wholesale Price Tiers */}
              <div className="grid grid-cols-3 gap-1">
                {[
                  { qty: 'Từ 5 bộ', price: '345k', active: false },
                  { qty: 'Từ 20 bộ', price: '310k', active: true },
                  { qty: 'Từ 50 bộ', price: '279k', active: false },
                ].map((tier) => (
                  <div
                    key={tier.qty}
                    className={`rounded-md p-1 text-center border ${
                      tier.active
                        ? 'bg-[#FFF7E8] border-[#C88A2E] text-[#1F1814]'
                        : 'bg-white border-[#E5DACB] text-[#5C4E44]'
                    }`}
                  >
                    <p className="text-[6px] font-semibold">{tier.qty}</p>
                    <p className="text-[8.5px] sm:text-[10px] font-extrabold tabular-nums">
                      {tier.price}
                    </p>
                  </div>
                ))}
              </div>

              {/* Mini Catalog + Wholesale Code */}
              <div className="grid grid-cols-2 gap-1.5">
                <div className="rounded bg-white border border-[#E5DACB] p-1 flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded overflow-hidden shrink-0">
                    <SafeImage
                      src={IMAGES.localBrandTrench}
                      alt="Măng tô"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[6.5px] font-bold truncate">Măng Tô Kaki</p>
                    <p className="text-[6.5px] font-extrabold text-[#B3751D] tabular-nums">
                      390.000đ
                    </p>
                  </div>
                </div>
                <div className="rounded bg-[#1F1814] text-white p-1 flex flex-col justify-center items-center text-center">
                  <span className="text-[6.5px] font-bold text-[#E6C58D]">Nhập mã SI2026</span>
                  <span className="text-[6px] text-stone-300">Mở bảng giá sỉ</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    // =========================================================================
    // A2: DARK OBSIDIAN HARDWARE SHOWROOM — ĐIỆN TỬ & MOBILE (PRO)
    // =========================================================================
    case 'tech-store':
      return (
        <div className="flex-1 flex flex-col bg-[#090D16] text-slate-100">
          <div className="shrink-0 px-2.5 sm:px-4 py-1.5 bg-[#0D1424] border-b border-slate-800 flex items-center justify-between gap-2">
            <span className="text-[9px] sm:text-[11px] font-black tracking-wider text-white">
              MINH KHÔI <span className="text-[#38BDF8]">TECH</span>
            </span>
            <div className="hidden sm:flex items-center gap-2 text-[7.5px] text-slate-400">
              <span className="text-[#38BDF8] font-bold">Điện thoại</span>
              <span>Âm thanh</span>
              <span>So sánh</span>
              <span>IMEI 24/7</span>
            </div>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#38BDF8] text-[#090D16] text-[7px] font-black">
              <ShoppingBag className="w-2 h-2" />
              Giỏ (1)
            </span>
          </div>

          <div className="flex-1 p-2 sm:p-3 flex flex-col justify-between gap-1.5 min-h-0">
            {/* Dark Obsidian Hardware Carousel Stage */}
            <div className="rounded-lg bg-gradient-to-br from-[#111A2E] via-[#0F172A] to-[#0B1222] border border-[#38BDF8]/25 p-2 sm:p-2.5 grid grid-cols-12 gap-2 items-center relative overflow-hidden">
              <div className="col-span-8 space-y-0.5">
                <span className="text-[6.5px] font-mono font-bold uppercase tracking-wider text-[#38BDF8]">
                  FLAGSHIP VN/A · TRẢ GÓP 0%
                </span>
                <p className="text-[9.5px] sm:text-[12px] font-black leading-tight text-white">
                  ProPhone 14 Pro 256GB Tím Đậm
                </p>
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-[9.5px] sm:text-[11.5px] font-extrabold text-[#38BDF8]">
                    21.490.000đ
                  </span>
                  <span className="text-[7px] text-slate-500 line-through">24.990.000đ</span>
                </div>
                <div className="flex items-center gap-1 pt-0.5">
                  <span className="w-3.5 h-1 rounded-full bg-[#38BDF8]" />
                  <span className="w-1.5 h-1 rounded-full bg-slate-600" />
                  <span className="w-1.5 h-1 rounded-full bg-slate-600" />
                </div>
              </div>
              <div className="col-span-4 aspect-square max-h-[68px] mx-auto rounded-md bg-white/95 p-1 border border-[#38BDF8]/30">
                <SafeImage
                  src={IMAGES.techSmartphone}
                  alt="ProPhone 14 Pro"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            {/* Bottom Dark Glass Product + IMEI Lookup */}
            <div className="grid grid-cols-12 gap-1.5">
              <div className="col-span-6 rounded-md bg-[#111827] border border-slate-800 p-1.5 flex items-center gap-1.5">
                <div className="w-7 h-7 rounded overflow-hidden bg-slate-900 shrink-0 border border-slate-700">
                  <SafeImage
                    src={IMAGES.techHeadphones}
                    alt="Tai nghe"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-[7px] font-bold text-white truncate">Studio Air Silver ANC</p>
                  <p className="text-[7.5px] font-extrabold text-[#38BDF8] tabular-nums">
                    4.890.000đ
                  </p>
                </div>
              </div>

              <div className="col-span-6 rounded-md bg-[#0E192D] border border-[#38BDF8]/30 p-1.5 flex flex-col justify-center">
                <span className="inline-flex items-center gap-1 text-[7px] font-bold text-[#38BDF8]">
                  <ShieldCheck className="w-2.5 h-2.5" />
                  Tra cứu bảo hành IMEI
                </span>
                <div className="mt-0.5 flex items-center gap-1 bg-[#090D16] rounded border border-slate-700 px-1.5 py-0.5 text-[6.5px] text-slate-400">
                  <Search className="w-2 h-2 shrink-0 text-[#38BDF8]" />
                  <span className="truncate">Nhập SĐT / IMEI...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      );

    // =========================================================================
    // B1: EDITORIAL MONOGRAPH — LOCAL BRAND THỜI TRANG (PRO)
    // =========================================================================
    case 'local-brand':
      return (
        <div className="flex-1 flex flex-col bg-[#FAF7F2] text-[#1C1917]">
          <div className="shrink-0 px-2.5 sm:px-4 py-1.5 border-b border-[#E7DFD3] flex items-center justify-between bg-[#FAF7F2]">
            <span className="font-holiday-serif font-bold tracking-[0.18em] text-[#1C1917] text-[9px] sm:text-[11px]">
              MỘC STUDIO
            </span>
            <div className="hidden sm:flex items-center gap-2.5 text-[7px] uppercase tracking-[0.16em] text-stone-500 font-semibold">
              <span className="text-[#881337] font-bold">Lookbook</span>
              <span>Outerwear</span>
              <span>Tailoring</span>
            </div>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#1C1917] text-[#FAF7F2] text-[7px] font-semibold">
              <ShoppingBag className="w-2 h-2" />
              Giỏ (1)
            </span>
          </div>

          <div className="flex-1 p-2 sm:p-3 grid grid-cols-12 gap-2 sm:gap-3 min-h-0">
            {/* Editorial Magazine Lookbook Frame */}
            <div className="col-span-5 relative overflow-hidden bg-[#EBE4D8] border border-[#E2D8CA]">
              <SafeImage
                src={IMAGES.localBrandTrench}
                alt="Trench Coat Mộc Studio"
                className="w-full h-full object-cover object-top"
              />
              <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-[#881337] text-white text-[6px] font-bold uppercase tracking-wider">
                Issue 01 · Thu Đông
              </span>
              <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1">
                <span className="w-3 h-0.5 bg-white" />
                <span className="w-1.5 h-0.5 bg-white/45" />
                <span className="w-1.5 h-0.5 bg-white/45" />
              </div>
            </div>

            <div className="col-span-7 flex flex-col justify-between min-w-0">
              <div className="space-y-0.5">
                <p className="text-[6.5px] font-bold uppercase tracking-[0.18em] text-[#881337]">
                  Tailoring · Cắt may thủ công
                </p>
                <p className="font-holiday-serif text-[10.5px] sm:text-[13.5px] font-bold leading-snug line-clamp-2 text-[#1C1917]">
                  Áo Khoác Trench Coat Cổ Điển
                </p>
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="text-[10px] sm:text-[13px] font-extrabold text-[#881337]">
                    1.650.000đ
                  </span>
                  <span className="text-[7px] text-stone-400 line-through">1.950.000đ</span>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <span className="text-[7px] text-stone-500">Size:</span>
                {['S', 'M', 'L'].map((sz) => (
                  <span
                    key={sz}
                    className={`w-4 h-4 text-[7px] font-bold inline-flex items-center justify-center border ${
                      sz === 'M'
                        ? 'bg-[#1C1917] text-white border-[#1C1917]'
                        : 'bg-white text-stone-700 border-stone-300'
                    }`}
                  >
                    {sz}
                  </span>
                ))}
                <span className="ml-auto text-[6.5px] font-semibold text-[#881337]">
                  Tư vấn số đo
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="flex-1 py-1 px-2 bg-[#1C1917] text-white text-[7.5px] font-semibold text-center uppercase tracking-wider">
                  Thêm vào giỏ
                </span>
                <span className="inline-flex items-center gap-0.5 px-1.5 py-1 bg-white border border-[#D8CEC0] text-[#881337] text-[7px] font-bold">
                  <Check className="w-2.5 h-2.5" />
                  VietQR
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    // =========================================================================
    // B2: APOTHECARY SAGE MIST — MỸ PHẨM & CHĂM SÓC DA (PRO)
    // =========================================================================
    case 'cosmetics':
      return (
        <div className="flex-1 flex flex-col bg-[#F2F6F3] text-[#123127]">
          <div className="shrink-0 px-2.5 sm:px-4 py-1.5 bg-[#FAFDFB] border-b border-[#D5E4DB] flex items-center justify-between">
            <span className="font-holiday-serif text-[9.5px] sm:text-[11px] font-bold text-[#123127] tracking-[0.1em]">
              LÀNG DA BOTANICAL
            </span>
            <div className="hidden sm:flex items-center gap-2 text-[7.5px] font-semibold text-[#4B6B5F]">
              <span className="text-[#123127] font-bold">Tinh chất</span>
              <span>Chống nắng</span>
              <span>Routine 28 ngày</span>
            </div>
            <span className="px-1.5 py-0.5 rounded bg-[#123127] text-[#E6F0EA] text-[7px] font-bold">
              Soi da Zalo
            </span>
          </div>

          <div className="flex-1 p-2 sm:p-3 flex flex-col justify-between gap-1.5 min-h-0">
            {/* Botanical Soft Sage Split Hero Carousel */}
            <div className="rounded-lg bg-[#E4EFE8] border border-[#CBE0D3] text-[#123127] p-2 grid grid-cols-12 gap-2 items-center">
              <div className="col-span-8 space-y-0.5">
                <span className="text-[6.5px] font-bold uppercase tracking-wider text-[#2E6F56]">
                  Apothecary Lab · Kiểm nghiệm da liễu
                </span>
                <p className="font-holiday-serif text-[9.5px] sm:text-[12px] font-bold leading-tight text-[#123127]">
                  Routine Sáng Da &amp; Phục Hồi 28 Ngày
                </p>
                <div className="flex items-center gap-1.5 pt-0.5">
                  <span className="px-1.5 py-0.2 rounded bg-[#123127] text-white text-[6px] font-bold">
                    Combo -140k
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-1 rounded-full bg-[#2E6F56]" />
                    <span className="w-1 h-1 rounded-full bg-[#123127]/25" />
                    <span className="w-1 h-1 rounded-full bg-[#123127]/25" />
                  </span>
                </div>
              </div>
              <div className="col-span-4 aspect-[4/3] rounded-md overflow-hidden border border-[#CBE0D3]">
                <SafeImage
                  src={IMAGES.cosmeticSerum}
                  alt="Serum Làng Da"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {[
                {
                  img: IMAGES.cosmeticSerum,
                  name: 'Serum Vitamin C 15%',
                  price: '420.000đ',
                  note: 'Da xỉn màu · Thâm mụn',
                },
                {
                  img: IMAGES.cosmeticSunscreen,
                  name: 'Chống Nắng B5 SPF50+',
                  price: '390.000đ',
                  note: '4.9 ★ · Da nhạy cảm',
                },
              ].map((item) => (
                <div
                  key={item.name}
                  className="rounded-md bg-white border border-[#D5E4DB] p-1.5 flex items-center gap-1.5"
                >
                  <div className="w-8 h-8 rounded overflow-hidden shrink-0">
                    <SafeImage
                      src={item.img}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[7.5px] font-bold text-[#123127] truncate">{item.name}</p>
                    <p className="text-[7.5px] font-extrabold text-[#2E6F56] tabular-nums">
                      {item.price}
                    </p>
                    <p className="text-[6px] text-[#5B776C] truncate">{item.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    // =========================================================================
    // P1: DEEP NAVY ACADEMIC PLATFORM — KHÓA HỌC & VIETQR (PRO)
    // =========================================================================
    case 'teacher-pro':
      return (
        <div className="flex-1 flex flex-col bg-[#F3F5FA] text-[#0C1A38]">
          <div className="shrink-0 px-2.5 sm:px-4 py-1.5 bg-white border-b border-slate-200 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[9px] sm:text-[11px] font-extrabold text-[#0C1A38]">
              <GraduationCap className="w-3 h-3 text-[#2563EB]" />
              Toán Thầy Hoàng Nam
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#0C1A38] text-[#FCD34D] text-[6.5px] sm:text-[7.5px] font-bold">
              <QrCode className="w-2.5 h-2.5" />
              Học phí VietQR
            </span>
          </div>

          {/* Course Spotlight Carousel Banner */}
          <div className="bg-gradient-to-r from-[#0C1A38] via-[#13295A] to-[#0C1A38] text-white px-2.5 sm:px-4 py-2 grid grid-cols-12 gap-2 items-center shrink-0">
            <div className="col-span-8 space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="px-1 py-0.2 rounded bg-[#FCD34D] text-[#0C1A38] text-[6px] font-black uppercase">
                  Nổi bật 01/03
                </span>
                <span className="text-[6.5px] font-semibold text-blue-200">
                  2.200+ Học sinh · Video HD
                </span>
              </div>
              <p className="text-[10px] sm:text-[12.5px] font-extrabold leading-tight">
                Luyện Thi Toán THPT &amp; Đánh Giá Năng Lực
              </p>
              <div className="flex items-center gap-1 pt-0.5">
                <span className="w-3.5 h-1 rounded-full bg-[#FCD34D]" />
                <span className="w-1.5 h-1 rounded-full bg-white/30" />
                <span className="w-1.5 h-1 rounded-full bg-white/30" />
              </div>
            </div>
            <div className="col-span-4 aspect-[4/3] rounded-md overflow-hidden border border-[#FCD34D]/40">
              <SafeImage
                src={IMAGES.p1TeacherMathPro}
                alt="Thầy Hoàng Nam"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="flex-1 p-2 sm:p-2.5 grid grid-cols-3 gap-1.5 min-h-0">
            {[
              { tag: 'Khóa Video', title: 'Tổng Ôn Toán 12 (8.5+)', price: '890.000đ' },
              { tag: 'Combo Đề', title: 'Toán Tư Duy ĐGNL', price: '1.190.000đ' },
              { tag: 'File PDF', title: 'Bộ 20 Đề + Giải Chi Tiết', price: '199.000đ' },
            ].map((c) => (
              <div
                key={c.title}
                className="rounded-md bg-white border border-slate-200 p-1.5 flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex items-center gap-0.5 text-[6px] font-bold text-[#2563EB] bg-blue-50 px-1 py-0.5 rounded">
                    <PlayCircle className="w-2 h-2" />
                    {c.tag}
                  </span>
                  <p className="mt-0.5 text-[7px] sm:text-[8px] font-extrabold text-[#0C1A38] line-clamp-2 leading-snug">
                    {c.title}
                  </p>
                </div>
                <div className="pt-1 border-t border-slate-100">
                  <p className="text-[7.5px] sm:text-[8.5px] font-extrabold text-[#2563EB] tabular-nums">
                    {c.price}
                  </p>
                  <span className="mt-0.5 block text-center rounded bg-[#0C1A38] text-white py-0.5 text-[6px] font-bold">
                    Lộ trình · VietQR
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    // =========================================================================
    // P2: WARM ROSE SILK & DEEP PLUM SANCTUARY — SPA BOOKING (PRO)
    // =========================================================================
    case 'spa-booking':
      return (
        <div className="flex-1 flex flex-col bg-[#FAF4F2] text-[#2D141D]">
          <div className="shrink-0 px-2.5 sm:px-4 py-1.5 bg-[#2D141D] text-[#FAF4F2] flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-holiday-serif text-[9.5px] sm:text-[11px] font-bold tracking-wider text-[#F4D8D2]">
              <Sparkles className="w-3 h-3 text-[#E295A6]" />
              AN YÊN SANCTUARY
            </span>
            <span className="text-[7px] text-[#DFC4C9] hidden sm:inline">
              Chăm sóc da · Gội dưỡng sinh · Nail
            </span>
            <span className="px-1.5 py-0.5 rounded bg-[#9F2B48] text-white text-[7px] font-bold">
              Đặt lịch 1p
            </span>
          </div>

          <div className="flex-1 p-2 sm:p-3 grid grid-cols-12 gap-2 min-h-0">
            {/* Left: Signature Treatment Carousel + Service Checkboxes */}
            <div className="col-span-7 flex flex-col gap-1.5 min-w-0">
              <div className="relative h-12 sm:h-14 rounded-lg overflow-hidden bg-[#2D141D] shrink-0">
                <SafeImage
                  src={IMAGES.p2SpaAnYen}
                  alt="An Yên Spa"
                  className="w-full h-full object-cover opacity-70"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#2D141D]/90 via-[#2D141D]/55 to-transparent px-2 flex flex-col justify-center text-white">
                  <p className="font-holiday-serif text-[8.5px] sm:text-[10px] font-bold">
                    Liệu Trình Phục Hồi &amp; Chọn Chuyên Viên
                  </p>
                  <div className="flex items-center justify-between gap-1 mt-0.5">
                    <p className="text-[6px] text-[#F4C7D0] inline-flex items-center gap-1">
                      <Clock className="w-2 h-2" /> 09:00 – 21:00
                    </p>
                    <div className="flex items-center gap-1">
                      <span className="w-2.5 h-1 rounded-full bg-[#E295A6]" />
                      <span className="w-1 h-1 rounded-full bg-white/40" />
                      <span className="w-1 h-1 rounded-full bg-white/40" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1 flex-1">
                {[
                  { name: 'Lấy nhân mụn y khoa + B5', price: '350k', checked: true },
                  { name: 'Gội đầu dưỡng sinh 12 bước', price: '220k', checked: true },
                  { name: 'Sơn Gel Hàn Quốc 4 tuần', price: '180k', checked: false },
                ].map((svc) => (
                  <div
                    key={svc.name}
                    className={`rounded-md px-1.5 py-1 border flex items-center justify-between gap-1 text-[7px] ${
                      svc.checked
                        ? 'bg-[#F5E6E4] border-[#9F2B48] font-bold text-[#2D141D]'
                        : 'bg-white border-[#EEDAD5] text-[#5C3A45]'
                    }`}
                  >
                    <span className="truncate">
                      {svc.checked ? '☑' : '☐'} {svc.name}
                    </span>
                    <span className="font-extrabold text-[#9F2B48] tabular-nums shrink-0">
                      {svc.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Deep Plum & Rosewood Time Slot Picker */}
            <div className="col-span-5 rounded-lg bg-white border border-[#EEDAD5] p-1.5 flex flex-col justify-between">
              <div>
                <p className="text-[7px] font-extrabold text-[#9F2B48] mb-1">Chọn khung giờ trống</p>
                <div className="grid grid-cols-2 gap-1 text-[6.5px] font-bold">
                  <span className="py-0.5 text-center rounded border border-[#EEDAD5] text-[#4E2A35]">
                    09:00
                  </span>
                  <span className="py-0.5 text-center rounded bg-[#2D141D] text-white">14:00 ✓</span>
                  <span className="py-0.5 text-center rounded border border-[#EEDAD5] text-[#4E2A35]">
                    15:30
                  </span>
                  <span className="py-0.5 text-center rounded border border-[#EEDAD5] text-[#4E2A35]">
                    16:30
                  </span>
                </div>
              </div>

              <div className="space-y-1 pt-1 border-t border-[#F2E2DE]">
                <div className="flex justify-between text-[7px] font-bold tabular-nums">
                  <span className="text-[#785560]">Tạm tính:</span>
                  <span className="text-[#2D141D]">570.000đ</span>
                </div>
                <span className="w-full inline-flex items-center justify-center gap-0.5 rounded bg-[#9F2B48] text-white py-1 text-[6.5px] font-extrabold">
                  <CalendarCheck2 className="w-2.5 h-2.5" />
                  Xác nhận lịch hẹn
                </span>
              </div>
            </div>
          </div>
        </div>
      );

    // =========================================================================
    // P3: WARM KITCHEN CREAM, BASIL & ZESTY ORANGE — ĐỒ ĂN F&B (PRO)
    // =========================================================================
    case 'food-order':
      return (
        <div className="flex-1 flex flex-col bg-[#FFFBF2] text-[#1A261E]">
          <div className="shrink-0 px-2.5 sm:px-4 py-1.5 bg-[#163A28] text-[#FFFBF2] flex items-center justify-between">
            <span className="text-[9px] sm:text-[11px] font-black tracking-wide text-[#FDE6B8]">
              BẾP NHÀ MỘC · EAT CLEAN
            </span>
            <span className="hidden sm:inline text-[7px] text-[#C5DFD0]">
              Giao nóng 30p · 0% chiết khấu sàn
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#D95D24] text-white text-[7px] font-bold">
              <ShoppingBag className="w-2 h-2" />
              Giỏ (2)
            </span>
          </div>

          <div className="flex-1 p-2 sm:p-3 flex flex-col justify-between gap-1.5 min-h-0">
            {/* Menu Category Tabs + Carousel Indicator */}
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1 text-[7px] font-bold">
                <span className="px-1.5 py-0.5 rounded bg-[#D95D24] text-white">Món chính</span>
                <span className="px-1.5 py-0.5 rounded bg-white border border-[#E7DEC9] text-[#163A28]">
                  Combo tuần
                </span>
                <span className="px-1.5 py-0.5 rounded bg-white border border-[#E7DEC9] text-[#163A28]">
                  Nước ép
                </span>
              </div>
              <span className="text-[6.5px] font-bold text-[#163A28]">VietQR · Zalo</span>
            </div>

            {/* Food Item + Topping Customization Split */}
            <div className="grid grid-cols-12 gap-2 flex-1 min-h-0">
              <div className="col-span-6 rounded-lg bg-white border border-[#E8DEC8] overflow-hidden flex flex-col">
                <div className="flex-1 min-h-[38px] overflow-hidden relative">
                  <SafeImage
                    src={IMAGES.p3FoodHealthy}
                    alt="Cơm Gạo Lứt Ức Gà"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-1 left-1 px-1 py-0.5 rounded bg-[#163A28]/90 text-[#FDE6B8] text-[6px] font-bold">
                    465 kcal
                  </span>
                  <div className="absolute bottom-1 left-1 flex items-center gap-1">
                    <span className="w-2.5 h-1 rounded-full bg-[#D95D24]" />
                    <span className="w-1 h-1 rounded-full bg-white/75" />
                    <span className="w-1 h-1 rounded-full bg-white/75" />
                  </div>
                </div>
                <div className="p-1.5">
                  <p className="text-[7.5px] font-extrabold text-[#1A261E] truncate">
                    Cơm Gạo Lứt Ức Gà Bơ
                  </p>
                  <div className="flex items-center justify-between tabular-nums">
                    <span className="text-[8px] font-extrabold text-[#D95D24]">68.000đ</span>
                    <span className="inline-flex items-center gap-0.5 text-[6.5px] text-amber-600 font-bold">
                      <Star className="w-2 h-2 fill-amber-400 text-amber-400" />
                      4.9
                    </span>
                  </div>
                </div>
              </div>

              <div className="col-span-6 rounded-lg bg-white border border-[#E8DEC8] p-1.5 flex flex-col justify-between">
                <div className="space-y-1">
                  <p className="text-[7px] font-extrabold text-[#163A28]">Tùy chỉnh món &amp; topping</p>
                  <div className="flex gap-1 text-[6.5px] font-bold">
                    <span className="px-1.5 py-0.5 rounded bg-[#163A28] text-white">Size M</span>
                    <span className="px-1.5 py-0.5 rounded border border-[#E5DAC2] text-[#4E5C52]">
                      Size L (+15k)
                    </span>
                  </div>
                  <div className="text-[6.5px] text-[#2F3E34] space-y-0.5">
                    <p>☑ + Trứng lòng đào (+10k)</p>
                    <p>☑ + Bơ sáp tươi (+15k)</p>
                    <p className="text-[6px] text-[#7A877D] italic truncate">
                      Ghi chú: Ít sốt, không hành...
                    </p>
                  </div>
                </div>
                <span className="block text-center rounded bg-[#D95D24] text-white py-0.5 text-[7px] font-extrabold tabular-nums">
                  Thêm giỏ · 93.000đ
                </span>
              </div>
            </div>
          </div>
        </div>
      );
  }
}
