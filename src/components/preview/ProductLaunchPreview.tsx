import { useState, type FormEvent, type RefObject } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Droplets,
  Fan,
  Gauge,
  Layers,
  Moon,
  QrCode,
  ShieldCheck,
  Sparkles,
  Volume2,
  Wind,
  Zap,
} from 'lucide-react';
import { formatVND, IMAGES, type StoreTemplate } from '../../data/templates';
import { supabase } from '../../lib/supabase';
import { SafeImage } from '../SafeImage';
import { PreviewScrollReveal, usePreviewScrollProgress } from './PreviewScrollReveal';

interface ProductLaunchPreviewProps {
  template: StoreTemplate;
  isMobileView: boolean;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  currentUserId?: string | null;
  onShowToast: (msg: string) => void;
}

const COLOR_FINISHES = [
  {
    id: 'snow',
    name: 'Trắng Sứ Tuyết',
    hex: '#F8FAFC',
    ringHex: '#38BDF8',
    accentBg: 'from-sky-100 via-white to-cyan-50',
  },
  {
    id: 'silver',
    name: 'Bạc Titan Mờ',
    hex: '#CBD5E1',
    ringHex: '#0284C7',
    accentBg: 'from-slate-100 via-white to-sky-50',
  },
  {
    id: 'mint',
    name: 'Xanh Bạc Hà',
    hex: '#D1FAE5',
    ringHex: '#10B981',
    accentBg: 'from-emerald-50 via-white to-teal-50',
  },
] as const;

const FILTER_LAYERS = [
  {
    id: 'pre',
    step: '01',
    title: 'Màng lọc thô kháng khuẩn 360°',
    efficiency: 92,
    desc: 'Giữ trọn lông thú cưng, tóc rụng, xơ vải và bụi lớn trước khi đi vào lõi trung tâm — có thể vệ sinh dễ dàng trong 30 giây.',
    metric: 'Bụi > 10 micron',
  },
  {
    id: 'hepa',
    step: '02',
    title: 'Lõi HEPA H14 chuẩn phòng sạch y tế',
    efficiency: 99.99,
    desc: 'Bắt giữ 99,995% bụi siêu mịn PM0.1, phấn hoa, bào tử nấm mốc và vi khuẩn trong không khí với cấu trúc gấp nếp mật độ cao.',
    metric: 'PM0.1 · 99,995%',
  },
  {
    id: 'carbon',
    step: '03',
    title: 'Than hoạt tính gáo dừa khử mùi VOC',
    efficiency: 97,
    desc: 'Trung hòa nhanh khói thuốc, mùi nấu ăn, formaldehyde từ nội thất mới chỉ sau 12 phút vận hành liên tục.',
    metric: 'Khử 97% mùi & VOC',
  },
] as const;

const AIRFLOW_MODES = [
  {
    id: 'sleep',
    label: 'Ngủ đêm êm ái',
    icon: Moon,
    noise: '19 dB',
    cadr: '140 m³/h',
    cleanTime: '18 phút',
    aqi: '04 · Tinh khiết',
    note: 'Tự động tắt vòng đèn LED, êm hơn tiếng thì thầm cho giấc ngủ sâu.',
  },
  {
    id: 'auto',
    label: 'Tự động AI',
    icon: Sparkles,
    noise: '28 dB',
    cadr: '380 m³/h',
    cleanTime: '9 phút',
    aqi: '06 · Rất tốt',
    note: 'Cảm biến Laser PM2.5 quét 1.000 lần/giây, tự điều tốc theo chất lượng phòng.',
  },
  {
    id: 'turbo',
    label: 'Lọc nhanh Turbo',
    icon: Zap,
    noise: '44 dB',
    cadr: '520 m³/h',
    cleanTime: '5 phút',
    aqi: '02 · Phòng sạch',
    note: 'Làm sạch toàn bộ phòng khách 65 m² chỉ trong vài phút sau khi nấu ăn.',
  },
] as const;

const EDITIONS = [
  {
    id: 'standard',
    name: 'Aura Pure S1 Tiêu Chuẩn',
    price: 5490000,
    originalPrice: 6890000,
    bundle: 'Thân máy + 1 lõi HEPA H14 lắp sẵn + Bảo hành 24 tháng 1 đổi 1',
  },
  {
    id: 'pro-pack',
    name: 'Aura Pure S1 Bộ Gia Đình (Kèm 2 Lõi)',
    price: 6290000,
    originalPrice: 7990000,
    bundle: 'Thân máy + 2 lõi HEPA H14 dùng 2 năm + Freeship lắp đặt tận nhà',
  },
] as const;

export function ProductLaunchPreview({
  template,
  isMobileView,
  scrollContainerRef,
  currentUserId,
  onShowToast,
}: ProductLaunchPreviewProps) {
  const scrollProgress = usePreviewScrollProgress(scrollContainerRef);
  const [selectedColor, setSelectedColor] = useState<(typeof COLOR_FINISHES)[number]>(
    COLOR_FINISHES[0],
  );
  const [activeLayerId, setActiveLayerId] = useState<(typeof FILTER_LAYERS)[number]['id']>('hepa');
  const [activeModeId, setActiveModeId] = useState<(typeof AIRFLOW_MODES)[number]['id']>('auto');
  const [selectedEditionId, setSelectedEditionId] =
    useState<(typeof EDITIONS)[number]['id']>('pro-pack');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSlip, setOrderSlip] = useState<{
    code: string;
    editionName: string;
    colorName: string;
    price: number;
    customerName: string;
  } | null>(null);

  const activeLayer = FILTER_LAYERS.find((l) => l.id === activeLayerId) ?? FILTER_LAYERS[1];
  const activeMode = AIRFLOW_MODES.find((m) => m.id === activeModeId) ?? AIRFLOW_MODES[1];
  const selectedEdition = EDITIONS.find((e) => e.id === selectedEditionId) ?? EDITIONS[1];

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePreOrder = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim() || 'Khách hàng đặt trước';
    const cleanPhone = customerPhone.trim() || '0909 123 456';
    const cleanAddress = customerAddress.trim() || 'Giao tận nhà tại TP.HCM';
    const orderCode = `AURA-${String(Math.floor(1000 + Math.random() * 9000))}`;

    setIsSubmitting(true);
    try {
      await supabase.from('orders').insert({
        order_code: orderCode,
        user_id: currentUserId ?? null,
        customer_name: cleanName,
        customer_phone: cleanPhone,
        customer_address: cleanAddress,
        items: [
          {
            productId: selectedEdition.id,
            name: selectedEdition.name,
            image: IMAGES.p4ProductHero,
            variantLabel: selectedColor.name,
            unitPrice: selectedEdition.price,
            qty: 1,
          },
        ],
        total_amount: selectedEdition.price,
        payment_method: 'VietQR',
        status: 'pending',
      });
    } catch {
      // Keep interactive experience smooth even offline
    } finally {
      setIsSubmitting(false);
    }

    setOrderSlip({
      code: orderCode,
      editionName: selectedEdition.name,
      colorName: selectedColor.name,
      price: selectedEdition.price,
      customerName: cleanName,
    });
    onShowToast(`Đã giữ suất đặt trước ${orderCode} — Ưu đãi giảm 20%!`);
  };

  return (
    <div className="bg-white text-[#0B172A] min-h-full selection:bg-sky-100 selection:text-sky-900">
      {/* Bright Glass Sticky Navbar + Live Scroll Progress Indicator */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-7 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] text-white inline-flex items-center justify-center shadow-sm">
              <Wind className="w-4 h-4" />
            </span>
            <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#0B172A]">
              AURA PURE <span className="text-[#0284C7]">S1</span>
            </span>
          </div>

          {!isMobileView && (
            <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
              <button
                type="button"
                onClick={() => scrollToSection('p4-overview')}
                className="hover:text-[#0284C7] transition-colors cursor-pointer"
              >
                Tổng quan
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('p4-filtration')}
                className="hover:text-[#0284C7] transition-colors cursor-pointer"
              >
                Công nghệ lọc H14
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('p4-lifestyle')}
                className="hover:text-[#0284C7] transition-colors cursor-pointer"
              >
                Không gian sống
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('p4-preorder')}
                className="hover:text-[#0284C7] transition-colors cursor-pointer"
              >
                Đặt trước -20%
              </button>
            </nav>
          )}

          <button
            type="button"
            onClick={() => scrollToSection('p4-preorder')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white px-4 py-2 text-xs font-bold shadow-sm transition-colors cursor-pointer shrink-0"
          >
            <span>Đặt trước ngay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Live Scroll Progress Bar */}
        <div className="h-[2.5px] w-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#0284C7] via-[#06B6D4] to-[#10B981] transition-[width] duration-100 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </header>

      {/* HERO SECTION — Bright Modern Two-Sided Split */}
      <section
        id="p4-overview"
        className={`relative overflow-hidden bg-gradient-to-br ${selectedColor.accentBg} border-b border-slate-100`}
      >
        <div
          className={`max-w-6xl mx-auto px-4 sm:px-7 ${
            isMobileView ? 'py-7 space-y-6' : 'py-12 lg:py-16 grid grid-cols-12 gap-10 items-center'
          }`}
        >
          {/* Left Side: Clean Editorial Product Pitch */}
          <div className={isMobileView ? 'space-y-4' : 'col-span-6 space-y-5'}>
            <p className="text-xs font-semibold text-[#0284C7] flex items-center gap-2">
              <span>Ra mắt 2026</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-emerald-700">Chuẩn lọc y tế HEPA H14</span>
            </p>

            <h1
              className={`font-extrabold tracking-tight text-[#0B172A] leading-[1.1] text-balance ${
                isMobileView ? 'text-2xl' : 'text-4xl lg:text-[46px]'
              }`}
            >
              Không khí tinh khiết chuẩn phòng sạch,{' '}
              <span className="bg-gradient-to-r from-[#0284C7] to-[#0D9488] bg-clip-text text-transparent">
                ngay trong phòng khách nhà bạn.
              </span>
            </h1>

            <p className="text-xs sm:text-base text-slate-600 leading-relaxed max-w-lg">
              Aura Pure S1 kết hợp động cơ không chổi than siêu êm 19 dB và cảm biến Laser PM2.5 —
              làm sạch 99,995% bụi siêu mịn chỉ trong 8 phút mà vẫn hòa quyện tinh tế vào nội thất hiện đại.
            </p>

            {/* Interactive Color Finish Selector */}
            <div className="pt-1 space-y-2">
              <p className="text-xs font-semibold text-slate-500">
                Phiên bản màu vỏ:{' '}
                <span className="text-[#0B172A] font-bold">{selectedColor.name}</span>
              </p>
              <div className="flex items-center gap-2.5">
                {COLOR_FINISHES.map((finish) => {
                  const active = finish.id === selectedColor.id;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      onClick={() => setSelectedColor(finish)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? 'bg-white border-[#0284C7] text-[#0B172A] shadow-sm ring-2 ring-sky-100'
                          : 'bg-white/70 border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0"
                        style={{ backgroundColor: finish.hex }}
                      />
                      <span>{finish.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('p4-preorder')}
                className="inline-flex items-center gap-2 rounded-full bg-[#0B172A] hover:bg-[#1E293B] text-white px-6 py-3 text-xs sm:text-sm font-bold shadow-lg shadow-slate-900/15 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <span>Đặt trước chỉ {formatVND(5490000)}</span>
                <ArrowRight className="w-4 h-4 text-sky-400" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('p4-filtration')}
                className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-[#0B172A] px-5 py-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>Khám phá công nghệ</span>
              </button>
            </div>
          </div>

          {/* Right Side: Sunlit Hero Product Photography + Floating Live Air Telemetry */}
          <div className={isMobileView ? '' : 'col-span-6'}>
            <div className="relative rounded-3xl overflow-hidden bg-white border border-white shadow-[0_28px_70px_-24px_rgba(2,132,199,0.22)]">
              <div className="aspect-[16/11] w-full overflow-hidden">
                <SafeImage
                  src={IMAGES.p4ProductHero}
                  alt="Máy lọc không khí thông minh Aura Pure S1"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>

              {/* Clean Floating Spec Overlay Card */}
              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 rounded-2xl bg-white/92 backdrop-blur-md border border-white/80 p-3 sm:p-4 shadow-lg flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
                    style={{ backgroundColor: selectedColor.ringHex }}
                  >
                    <Gauge className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-slate-500">Chỉ số không khí thực</p>
                    <p className="text-xs sm:text-sm font-extrabold text-[#0B172A] tabular-nums truncate">
                      AQI 04 · PM2.5: 0.01 µg/m³
                    </p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-emerald-700 tabular-nums shrink-0">
                  Siêu êm 19 dB
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ANIMATED 4-METRIC BAR (Staggered Scroll Reveal Up) */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-7 py-8 sm:py-10">
          <div className={`grid ${isMobileView ? 'grid-cols-2 gap-4' : 'grid-cols-4 gap-6'}`}>
            {[
              { value: '99,995%', label: 'Hiệu suất lọc bụi mịn PM0.1 & vi khuẩn' },
              { value: '19 dB', label: 'Độ ồn chế độ ngủ đêm êm hơn tiếng lá rơi' },
              { value: '65 m²', label: 'Làm sạch toàn bộ phòng khách trong 8 phút' },
              { value: '24 tháng', label: 'Bảo hành điện tử 1 đổi 1 tận nhà toàn quốc' },
            ].map((item, idx) => (
              <PreviewScrollReveal
                key={item.value}
                scrollRootRef={scrollContainerRef}
                direction="up"
                delay={idx * 90}
              >
                <div className="rounded-2xl bg-[#F8FBFE] border border-sky-100/90 p-4 sm:p-5 h-full">
                  <p className="text-xl sm:text-3xl font-extrabold text-[#0284C7] tabular-nums">
                    {item.value}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{item.label}</p>
                </div>
              </PreviewScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ALTERNATING TWO-SIDED SECTION 1: IMAGE LEFT + INTERACTIVE CONTENT RIGHT */}
      <section id="p4-filtration" className="bg-[#F6FAFD] py-12 sm:py-16 border-b border-slate-100">
        <div
          className={`max-w-6xl mx-auto px-4 sm:px-7 ${
            isMobileView ? 'space-y-6' : 'grid grid-cols-12 gap-10 items-center'
          }`}
        >
          {/* Left Side: Slides in from LEFT */}
          <PreviewScrollReveal
            scrollRootRef={scrollContainerRef}
            direction="left"
            className={isMobileView ? '' : 'col-span-6'}
          >
            <div className="rounded-3xl overflow-hidden bg-white border border-slate-200/80 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.18)]">
              <div className="aspect-[4/3] overflow-hidden bg-slate-50">
                <SafeImage
                  src={IMAGES.p4ProductFilter}
                  alt="Cấu tạo lõi lọc HEPA H14 Aura Pure S1"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="p-4 sm:p-5 bg-white border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Layers className="w-5 h-5 text-[#0284C7] shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[#0B172A]">{activeLayer.title}</p>
                    <p className="text-[11px] text-slate-500">Hiệu suất kiểm định: {activeLayer.metric}</p>
                  </div>
                </div>
                <span className="text-sm font-extrabold text-[#0284C7] tabular-nums">
                  {activeLayer.efficiency}%
                </span>
              </div>
            </div>
          </PreviewScrollReveal>

          {/* Right Side: Slides in from RIGHT */}
          <PreviewScrollReveal
            scrollRootRef={scrollContainerRef}
            direction="right"
            delay={100}
            className={isMobileView ? 'space-y-4' : 'col-span-6 space-y-5'}
          >
            <p className="text-xs font-bold text-[#0284C7]">01. Hệ thống lọc 3 tầng 360°</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B172A] leading-tight">
              Cấu trúc lõi trụ tròn hút gió đa hướng, khóa chặt bụi mịn từ mọi góc phòng.
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Bấm chọn từng lớp màng lọc bên dưới để xem cách Aura Pure S1 xử lý bụi siêu mịn, vi
              khuẩn và mùi nội thất theo quy trình khép kín.
            </p>

            {/* Interactive 3-Layer Accordion Cards */}
            <div className="space-y-2.5">
              {FILTER_LAYERS.map((layer) => {
                const isSelected = layer.id === activeLayerId;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setActiveLayerId(layer.id)}
                    className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white border-[#0284C7] shadow-md shadow-sky-900/5'
                        : 'bg-white/60 border-slate-200 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`font-mono text-xs font-extrabold ${
                            isSelected ? 'text-[#0284C7]' : 'text-slate-400'
                          }`}
                        >
                          {layer.step}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#0B172A] truncate">
                          {layer.title}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-emerald-700 tabular-nums shrink-0">
                        {layer.metric}
                      </span>
                    </div>
                    {isSelected && (
                      <div className="mt-2.5 space-y-2.5">
                        <p className="text-xs text-slate-600 leading-relaxed">{layer.desc}</p>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#10B981] transition-all duration-500"
                            style={{ width: `${layer.efficiency}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </PreviewScrollReveal>
        </div>
      </section>

      {/* ALTERNATING TWO-SIDED SECTION 2: INTERACTIVE MODE SIMULATOR LEFT + LIFESTYLE PHOTO RIGHT */}
      <section id="p4-lifestyle" className="bg-white py-12 sm:py-16 border-b border-slate-100">
        <div
          className={`max-w-6xl mx-auto px-4 sm:px-7 ${
            isMobileView ? 'space-y-6' : 'grid grid-cols-12 gap-10 items-center'
          }`}
        >
          {/* Left Side: Slides in from LEFT */}
          <PreviewScrollReveal
            scrollRootRef={scrollContainerRef}
            direction="left"
            className={isMobileView ? 'space-y-4 order-2' : 'col-span-6 space-y-5'}
          >
            <p className="text-xs font-bold text-emerald-700">02. Vận hành thông minh &amp; siêu tĩnh lặng</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0B172A] leading-tight">
              Thử chuyển 3 chế độ gió thực tế — cảm nhận sự khác biệt ngay tại đây.
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Thiết kế ống dẫn khí khí động học giúp giảm 42% ma sát luồng gió. Bấm chọn từng chế độ
              để kiểm tra tốc độ lọc và độ ồn thực tế trong không gian gia đình.
            </p>

            {/* Interactive Mode Switcher */}
            <div className="flex flex-wrap gap-2">
              {AIRFLOW_MODES.map((mode) => {
                const Icon = mode.icon;
                const active = mode.id === activeModeId;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setActiveModeId(mode.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                      active
                        ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-sm'
                        : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Live Mode Telemetry Panel */}
            <div className="rounded-2xl bg-[#F4F9FC] border border-sky-100 p-4 sm:p-5 space-y-3">
              <div className="grid grid-cols-3 gap-3 tabular-nums">
                <div className="rounded-xl bg-white p-3 border border-slate-100">
                  <p className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Volume2 className="w-3 h-3 text-[#0284C7]" />
                    Độ ồn
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-extrabold text-[#0B172A]">
                    {activeMode.noise}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 border border-slate-100">
                  <p className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Fan className="w-3 h-3 text-[#0284C7]" />
                    Lưu lượng
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-extrabold text-[#0B172A]">
                    {activeMode.cadr}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 border border-slate-100">
                  <p className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-emerald-600" />
                    Làm sạch
                  </p>
                  <p className="mt-1 text-base sm:text-lg font-extrabold text-emerald-700">
                    {activeMode.cleanTime}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{activeMode.note}</p>
            </div>
          </PreviewScrollReveal>

          {/* Right Side: Sunlit Apartment Lifestyle Photo slides in from RIGHT */}
          <PreviewScrollReveal
            scrollRootRef={scrollContainerRef}
            direction="right"
            delay={100}
            className={isMobileView ? 'order-1' : 'col-span-6'}
          >
            <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.18)]">
              <div className="aspect-[4/3] overflow-hidden">
                <SafeImage
                  src={IMAGES.p4ProductLifestyle}
                  alt="Không gian phòng khách hiện đại cùng Aura Pure S1"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div className="absolute top-4 left-4 rounded-xl bg-white/92 backdrop-blur-md px-3.5 py-2 shadow-md border border-white">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Chất lượng không khí
                </p>
                <p className="text-xs sm:text-sm font-extrabold text-emerald-700 tabular-nums">
                  {activeMode.aqi}
                </p>
              </div>
            </div>
          </PreviewScrollReveal>
        </div>
      </section>

      {/* PRE-ORDER & CONVERSION SECTION (Scale-Up Reveal) */}
      <section id="p4-preorder" className="bg-gradient-to-b from-[#F4F9FC] to-white py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-7">
          <PreviewScrollReveal scrollRootRef={scrollContainerRef} direction="scale">
            <div className="rounded-3xl bg-white border border-sky-100 shadow-[0_24px_70px_-28px_rgba(2,132,199,0.22)] p-5 sm:p-9">
              <div
                className={`grid ${
                  isMobileView ? 'grid-cols-1 gap-6' : 'grid-cols-12 gap-8 items-start'
                }`}
              >
                {/* Left: Edition Selector */}
                <div className={isMobileView ? 'space-y-4' : 'col-span-6 space-y-4'}>
                  <p className="text-xs font-bold text-[#0284C7]">
                    Ưu đãi đợt mở bán đầu tiên · Giảm trực tiếp 20%
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B172A] leading-tight">
                    Chọn phiên bản Aura Pure S1 của bạn
                  </h2>

                  <div className="space-y-3 pt-1">
                    {EDITIONS.map((ed) => {
                      const active = ed.id === selectedEditionId;
                      return (
                        <button
                          key={ed.id}
                          type="button"
                          onClick={() => setSelectedEditionId(ed.id)}
                          className={`w-full text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                            active
                              ? 'bg-[#F0F9FF] border-[#0284C7] ring-1 ring-[#0284C7]/25'
                              : 'bg-white border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-extrabold text-[#0B172A]">{ed.name}</p>
                              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                                {ed.bundle}
                              </p>
                            </div>
                            <div className="text-right shrink-0 tabular-nums">
                              <p className="text-sm sm:text-base font-extrabold text-[#0284C7]">
                                {formatVND(ed.price)}
                              </p>
                              <p className="text-[11px] text-slate-400 line-through">
                                {formatVND(ed.originalPrice)}
                              </p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Bảo hành 24 tháng
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-600" />
                      Dùng thử 14 ngày hoàn tiền
                    </span>
                  </div>
                </div>

                {/* Right: Pre-order Form / Confirmation Slip */}
                <div className={isMobileView ? '' : 'col-span-6'}>
                  {orderSlip ? (
                    <div className="rounded-2xl bg-[#F0FDF4] border border-emerald-200 p-5 text-center space-y-3">
                      <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white mx-auto flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                        Giữ suất thành công · Mã {orderSlip.code}
                      </p>
                      <h3 className="text-base font-extrabold text-[#0B172A]">
                        Cảm ơn {orderSlip.customerName}!
                      </h3>
                      <p className="text-xs text-slate-600">
                        {orderSlip.editionName} ({orderSlip.colorName}) —{' '}
                        <strong className="text-[#0284C7] tabular-nums">
                          {formatVND(orderSlip.price)}
                        </strong>
                      </p>
                      <div className="rounded-xl bg-white border border-emerald-200 p-3 text-xs text-slate-600 flex items-center justify-center gap-2">
                        <QrCode className="w-4 h-4 text-[#0284C7]" />
                        <span>Đơn đặt trước đã đồng bộ vào hệ thống quản lý đơn hàng.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOrderSlip(null)}
                        className="w-full rounded-xl bg-[#0B172A] text-white py-2.5 text-xs font-bold cursor-pointer"
                      >
                        Đặt thêm sản phẩm khác
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handlePreOrder}
                      className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-5 space-y-3.5"
                    >
                      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <span className="text-xs font-bold text-slate-600">
                          {selectedEdition.name} · {selectedColor.name}
                        </span>
                        <span className="text-sm font-extrabold text-[#0284C7] tabular-nums">
                          {formatVND(selectedEdition.price)}
                        </span>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Họ và tên *
                        </label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="VD: Nguyễn Minh Hoàng"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Số điện thoại / Zalo *
                        </label>
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="0909 123 456"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Địa chỉ nhận hàng
                        </label>
                        <input
                          type="text"
                          value={customerAddress}
                          onChange={(e) => setCustomerAddress(e.target.value)}
                          placeholder="Quận / Thành phố giao lắp tận nơi"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs focus:border-[#0284C7] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white py-3 text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <span>
                          {isSubmitting
                            ? 'Đang giữ suất ưu đãi...'
                            : `Giữ suất đặt trước · ${formatVND(selectedEdition.price)}`}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </PreviewScrollReveal>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white px-4 sm:px-7 py-5 text-center text-xs text-slate-500">
        © 2026 {template.storeBrandName} · {template.storeDomain} · Mẫu giới thiệu sản phẩm hiện đại
      </footer>
    </div>
  );
}
