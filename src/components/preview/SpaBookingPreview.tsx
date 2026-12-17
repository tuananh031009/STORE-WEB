import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  QrCode,
  Sparkles,
  User,
} from 'lucide-react';
import {
  formatVND,
  type SpaBookingService,
  type StoreTemplate,
} from '../../data/templates';
import { supabase } from '../../lib/supabase';
import { SafeImage } from '../SafeImage';

interface SpaBookingPreviewProps {
  template: StoreTemplate;
  isMobileView: boolean;
  currentUserId?: string | null;
  onShowToast: (msg: string) => void;
}

const SERVICE_GROUPS: ('Tất cả' | SpaBookingService['group'])[] = [
  'Tất cả',
  'Chăm sóc da',
  'Gội đầu dưỡng sinh',
  'Nail',
];

function getUpcomingDates(): { label: string; value: string; sub: string }[] {
  const days = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const result: { label: string; value: string; sub: string }[] = [];
  const today = new Date();
  for (let i = 0; i < 5; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    result.push({
      label: i === 0 ? 'Hôm nay' : i === 1 ? 'Ngày mai' : days[d.getDay()],
      value: `${dd}/${mm}/${d.getFullYear()}`,
      sub: `${dd}/${mm}`,
    });
  }
  return result;
}

export function SpaBookingPreview({
  template,
  isMobileView,
  currentUserId,
  onShowToast,
}: SpaBookingPreviewProps) {
  const data = template.bookingData;
  const upcomingDates = useMemo(() => getUpcomingDates(), []);

  const [activeGroup, setActiveGroup] = useState<'Tất cả' | SpaBookingService['group']>('Tất cả');
  const [selectedIds, setSelectedIds] = useState<string[]>(['sp-1']);
  const [selectedDate, setSelectedDate] = useState<string>(upcomingDates[0]?.value ?? '');
  const [selectedSlot, setSelectedSlot] = useState<string>('14:00');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [note, setNote] = useState('');
  const [withDepositQr, setWithDepositQr] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [confirmedSlip, setConfirmedSlip] = useState<{
    bookingCode: string;
    customerName: string;
    customerPhone: string;
    date: string;
    slot: string;
    services: SpaBookingService[];
    totalPrice: number;
    totalDuration: number;
    withDepositQr: boolean;
  } | null>(null);

  const featuredTreatments = useMemo(() => {
    if (!data) return [];
    return data.services.slice(0, 3);
  }, [data]);

  useEffect(() => {
    if (featuredTreatments.length <= 1 || confirmedSlip) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % featuredTreatments.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [featuredTreatments.length, confirmedSlip]);

  if (!data) return null;

  const visibleServices =
    activeGroup === 'Tất cả'
      ? data.services
      : data.services.filter((s) => s.group === activeGroup);

  const selectedServices = data.services.filter((s) => selectedIds.includes(s.id));
  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMinutes, 0);
  const activeTreatment = featuredTreatments[slideIdx] ?? featuredTreatments[0];

  const toggleService = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectTreatmentFromCarousel = (svc: SpaBookingService) => {
    setSelectedIds((prev) => (prev.includes(svc.id) ? prev : [...prev, svc.id]));
    setActiveGroup('Tất cả');
    onShowToast(`Đã chọn liệu trình "${svc.name}" vào phiếu giữ chỗ!`);
    document.getElementById('p2-booking-workspace')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleBookNow = async (e: FormEvent) => {
    e.preventDefault();
    if (selectedServices.length === 0) {
      onShowToast('Vui lòng chọn ít nhất 1 dịch vụ trước khi xác nhận lịch hẹn.');
      return;
    }

    const cleanName = customerName.trim() || 'Khách hàng đặt lịch';
    const cleanPhone = customerPhone.trim() || '0909 123 456';
    const bookingCode = `AY-${String(Math.floor(1000 + Math.random() * 9000))}`;

    setIsSubmitting(true);
    setQrFailed(false);
    try {
      await supabase.from('orders').insert({
        order_code: bookingCode,
        user_id: currentUserId ?? null,
        customer_name: cleanName,
        customer_phone: cleanPhone,
        customer_address: `Lịch hẹn ${selectedDate} lúc ${selectedSlot}${
          note.trim() ? ` · ${note.trim()}` : ''
        }`,
        items: selectedServices.map((s) => ({
          productId: s.id,
          name: s.name,
          image: template.heroImage,
          variantLabel: `${s.group} (${s.durationMinutes} phút)`,
          unitPrice: s.price,
          qty: 1,
        })),
        total_amount: totalPrice,
        payment_method: withDepositQr ? 'VietQR' : 'Zalo',
        status: 'pending',
      });
    } catch {
      // Keep interactive booking smooth even if network fails
    } finally {
      setIsSubmitting(false);
    }

    setConfirmedSlip({
      bookingCode,
      customerName: cleanName,
      customerPhone: cleanPhone,
      date: selectedDate,
      slot: selectedSlot,
      services: selectedServices,
      totalPrice,
      totalDuration,
      withDepositQr,
    });
    onShowToast(`Đã giữ chỗ thành công lúc ${selectedSlot} ngày ${selectedDate} (${bookingCode})`);
  };

  return (
    <div className="bg-[#FAF4F2] text-[#2D141D] min-h-full">
      {/* Rose Silk Sanctuary Header */}
      <header className="sticky top-0 z-20 bg-[#FAF4F2]/95 backdrop-blur-md border-b border-[#EADAD4] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-holiday-serif text-base sm:text-lg font-bold text-[#2D141D] truncate">
            {data.spaName}
          </p>
          <p className="text-[10px] font-mono text-[#9F2B48] truncate">{template.storeDomain}</p>
        </div>
        <a
          href={`https://zalo.me/${data.zaloPhone}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onShowToast(`Tư vấn liệu trình qua Zalo ${data.spaName}`)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#2D141D] hover:bg-[#461F2D] text-[#FAF4F2] px-4 py-2 text-xs font-bold shrink-0 transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#F2B8C6]" />
          Tư vấn Zalo
        </a>
      </header>

      {/* Interactive Spa Sanctuary Treatment Carousel */}
      <section className="bg-[#2D141D] text-[#FAF4F2] border-b border-[#44202C]">
        <div
          className={`max-w-5xl mx-auto px-4 sm:px-6 ${
            isMobileView ? 'py-6 space-y-5' : 'py-9 grid grid-cols-12 gap-8 items-center'
          }`}
        >
          {/* Left Tranquil Sanctuary Typography */}
          <div className={isMobileView ? '' : 'col-span-6 space-y-3.5'}>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F2B8C6]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SANCTUARY · ĐẶT LỊCH GIỮ PHÒNG RIÊNG</span>
            </div>
            <h1
              className={`font-holiday-serif italic font-semibold leading-[1.1] text-white ${
                isMobileView ? 'text-2xl' : 'text-4xl'
              }`}
            >
              {data.spaName}
            </h1>
            <p className="text-xs sm:text-sm text-[#E5D3D8] leading-relaxed">{data.tagline}</p>
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#D8BFC6]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#F2B8C6]" />
                {data.openHours}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#F2B8C6]" />
                {data.address}
              </span>
            </div>
          </div>

          {/* Right Signature Treatment Interactive Carousel Card */}
          {activeTreatment && (
            <div className={isMobileView ? '' : 'col-span-6'}>
              <div className="rounded-3xl bg-[#3B1B26] border border-[#5D2E3F] overflow-hidden shadow-2xl">
                <div className="relative h-40 sm:h-44">
                  <SafeImage
                    src={template.heroImage}
                    alt={activeTreatment.name}
                    className="w-full h-full object-cover opacity-70"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3B1B26] via-[#3B1B26]/30 to-transparent" />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#2D141D]/85 text-[10px] font-bold uppercase tracking-wider text-[#F7CAD5]">
                    {activeTreatment.group} · {activeTreatment.durationMinutes} phút
                  </div>
                </div>

                <div className="p-4 sm:p-5 -mt-6 relative space-y-3">
                  <h2 className="font-holiday-serif text-lg sm:text-xl font-bold text-white leading-snug">
                    {activeTreatment.name}
                  </h2>
                  <p className="text-xs text-[#E5D3D8] line-clamp-2 leading-relaxed">
                    {activeTreatment.shortDesc}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-lg font-extrabold text-[#F7CAD5]">
                        {formatVND(activeTreatment.price)}
                      </span>
                      {activeTreatment.originalPrice && (
                        <span className="text-xs text-[#B897A1] line-through">
                          {formatVND(activeTreatment.originalPrice)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSelectTreatmentFromCarousel(activeTreatment)}
                      className="px-4 py-2 rounded-full bg-[#FAF4F2] hover:bg-white text-[#2D141D] text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      Chọn liệu trình này
                    </button>
                  </div>

                  {/* Carousel Navigation Rail */}
                  <div className="pt-2.5 border-t border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      {featuredTreatments.map((t, idx) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSlideIdx(idx)}
                          aria-label={`Liệu trình ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === slideIdx ? 'w-7 bg-[#F2B8C6]' : 'w-2 bg-white/25'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIdx(
                            (p) => (p - 1 + featuredTreatments.length) % featuredTreatments.length,
                          )
                        }
                        aria-label="Liệu trình trước"
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlideIdx((p) => (p + 1) % featuredTreatments.length)}
                        aria-label="Liệu trình tiếp theo"
                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Main Booking Workspace */}
      <section id="p2-booking-workspace" className="max-w-5xl mx-auto px-4 sm:px-6 py-7">
        {confirmedSlip ? (
          <div className="max-w-xl mx-auto rounded-3xl bg-white border border-[#EBDAD4] shadow-lg p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Đặt lịch thành công · Mã phiếu {confirmedSlip.bookingCode}
              </p>
              <h2 className="mt-1 font-holiday-serif text-xl font-bold text-[#2D141D]">
                Hẹn gặp {confirmedSlip.customerName} lúc {confirmedSlip.slot}
              </h2>
              <p className="mt-1 text-xs text-[#6B5059]">
                Ngày {confirmedSlip.date} · {data.address}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF4F2] border border-[#EBDAD4] p-4 text-left space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#785C65]">Khách hàng:</span>
                <span className="font-bold text-[#2D141D]">
                  {confirmedSlip.customerName} ({confirmedSlip.customerPhone})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#785C65]">Thời lượng dự kiến:</span>
                <span className="font-bold text-[#2D141D]">{confirmedSlip.totalDuration} phút</span>
              </div>
              <div className="pt-2 border-t border-[#EBDAD4] space-y-1">
                {confirmedSlip.services.map((s) => (
                  <div key={s.id} className="flex justify-between gap-2">
                    <span className="text-[#4F353E]">• {s.name}</span>
                    <span className="font-bold text-[#2D141D] shrink-0 tabular-nums">
                      {formatVND(s.price)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-[#EBDAD4] flex justify-between text-sm font-extrabold text-[#9F2B48]">
                <span>Tổng chi phí dự kiến</span>
                <span className="tabular-nums">{formatVND(confirmedSlip.totalPrice)}</span>
              </div>
            </div>

            {confirmedSlip.withDepositQr && (
              <div className="rounded-2xl bg-white border border-[#EBDAD4] p-4 space-y-2">
                <p className="text-xs font-bold text-[#2D141D]">
                  Quét VietQR đặt cọc giữ phòng VIP ({formatVND(data.depositAmount)})
                </p>
                {!qrFailed ? (
                  <img
                    src={`https://img.vietqr.io/image/MB-${data.zaloPhone}-compact2.png?amount=${data.depositAmount}&addInfo=${encodeURIComponent(`COC ${confirmedSlip.bookingCode}`)}&accountName=${encodeURIComponent('AN YEN SPA')}`}
                    alt="VietQR đặt cọc giữ lịch Spa"
                    onError={() => setQrFailed(true)}
                    className="w-44 h-auto mx-auto rounded-xl border border-[#EFE2DD]"
                  />
                ) : (
                  <div className="py-2 flex flex-col items-center gap-1.5">
                    <svg viewBox="0 0 100 100" className="w-32 h-32 text-[#2D141D]">
                      <rect x="4" y="4" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="12" y="12" width="12" height="12" fill="currentColor" />
                      <rect x="68" y="4" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="76" y="12" width="12" height="12" fill="currentColor" />
                      <rect x="4" y="68" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                      <rect x="12" y="76" width="12" height="12" fill="currentColor" />
                      <rect x="40" y="40" width="20" height="20" fill="currentColor" />
                      <rect x="66" y="46" width="12" height="10" fill="currentColor" />
                      <rect x="42" y="68" width="12" height="12" fill="currentColor" />
                      <rect x="72" y="70" width="16" height="16" fill="currentColor" />
                    </svg>
                    <p className="text-[11px] font-mono font-bold text-[#9F2B48]">
                      COC {confirmedSlip.bookingCode} · {formatVND(data.depositAmount)}
                    </p>
                  </div>
                )}
                <p className="text-[11px] text-[#785C65]">
                  Tiền cọc được trừ trực tiếp vào hóa đơn khi đến làm dịch vụ.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setConfirmedSlip(null)}
              className="w-full rounded-full bg-[#2D141D] hover:bg-[#461F2D] text-white py-3 text-xs font-bold cursor-pointer"
            >
              Đặt thêm lịch hẹn khác
            </button>
          </div>
        ) : (
          <div
            className={`grid ${
              isMobileView ? 'grid-cols-1 gap-6' : 'grid-cols-12 gap-6 items-start'
            }`}
          >
            {/* Left: Service Selection */}
            <div className={isMobileView ? '' : 'col-span-7'}>
              <div className="mb-4">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9F2B48]">
                  Bước 1 · Chọn dịch vụ
                </p>
                <h2 className="mt-0.5 font-holiday-serif text-xl font-bold text-[#2D141D]">
                  Bấm chọn một hoặc nhiều liệu trình thư giãn
                </h2>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {SERVICE_GROUPS.map((grp) => (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setActiveGroup(grp)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      activeGroup === grp
                        ? 'bg-[#2D141D] text-[#FAF4F2]'
                        : 'bg-white text-[#6B5059] border border-[#EADAD4] hover:border-[#9F2B48]'
                    }`}
                  >
                    {grp}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {visibleServices.map((svc) => {
                  const isChecked = selectedIds.includes(svc.id);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => toggleService(svc.id)}
                      className={`w-full text-left rounded-2xl p-4 border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                        isChecked
                          ? 'bg-[#FFF7F9] border-[#9F2B48] ring-1 ring-[#9F2B48]/30 shadow-xs'
                          : 'bg-white border-[#EADAD4] hover:border-[#C78F9E]'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? 'bg-[#9F2B48] border-[#9F2B48] text-white'
                              : 'bg-white border-[#D6BFC5]'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3" />}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#9F2B48]">
                            <span>{svc.group}</span>
                            <span className="text-[#9E828B] font-normal normal-case">
                              · {svc.durationMinutes} phút
                            </span>
                            {svc.popular && (
                              <span className="text-[#B45309]">· Được yêu thích</span>
                            )}
                          </div>
                          <h3 className="mt-0.5 text-sm font-extrabold text-[#2D141D]">
                            {svc.name}
                          </h3>
                          <p className="mt-1 text-xs text-[#6B5059] leading-relaxed">
                            {svc.shortDesc}
                          </p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-sm font-extrabold text-[#9F2B48] tabular-nums">
                          {formatVND(svc.price)}
                        </p>
                        {svc.originalPrice && (
                          <p className="text-[11px] text-[#9E828B] line-through tabular-nums">
                            {formatVND(svc.originalPrice)}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Date, Time Slot & Confirmation Form */}
            <div className={`${isMobileView ? '' : 'col-span-5 sticky top-16'}`}>
              <form
                onSubmit={handleBookNow}
                className="rounded-3xl bg-white border border-[#EADAD4] shadow-sm p-5 space-y-4"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9F2B48]">
                    Bước 2 · Chọn ngày &amp; khung giờ
                  </p>
                  <h3 className="font-holiday-serif text-lg font-bold text-[#2D141D]">
                    Phiếu đặt lịch giữ chỗ
                  </h3>
                </div>

                {/* Date Picker */}
                <div>
                  <label className="block text-xs font-bold text-[#4F353E] mb-1.5">
                    Chọn ngày hẹn
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {upcomingDates.map((d) => (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => setSelectedDate(d.value)}
                        className={`rounded-xl py-2 px-1 text-center border transition-colors cursor-pointer ${
                          selectedDate === d.value
                            ? 'bg-[#2D141D] text-white border-[#2D141D]'
                            : 'bg-[#FAF4F2] text-[#4F353E] border-[#EADAD4] hover:border-[#9F2B48]'
                        }`}
                      >
                        <p className="text-[10px] font-bold truncate">{d.label}</p>
                        <p className="text-xs font-extrabold">{d.sub}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Slots */}
                <div>
                  <label className="block text-xs font-bold text-[#4F353E] mb-1.5">
                    Chọn khung giờ còn trống
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {data.timeSlots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setSelectedSlot(slot.time)}
                        className={`rounded-lg py-2 text-xs font-bold border transition-colors ${
                          !slot.available
                            ? 'bg-[#F3ECE9] text-[#A9939A] border-[#EADAD4] line-through cursor-not-allowed'
                            : selectedSlot === slot.time
                            ? 'bg-[#9F2B48] text-white border-[#9F2B48] cursor-pointer'
                            : 'bg-white text-[#2D141D] border-[#EADAD4] hover:border-[#9F2B48] cursor-pointer'
                        }`}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Customer Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#4F353E] mb-1">
                      Tên của bạn *
                    </label>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-[#9E828B] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Chị Ngọc Hân"
                        className="w-full rounded-xl border border-[#DFC9C2] pl-8 pr-3 py-2 text-xs focus:border-[#9F2B48] focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#4F353E] mb-1">
                      Số điện thoại / Zalo *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="0909 123 456"
                      className="w-full rounded-xl border border-[#DFC9C2] px-3 py-2 text-xs focus:border-[#9F2B48] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#4F353E] mb-1">
                    Yêu cầu thêm (chọn kỹ thuật viên, tình trạng da...)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="VD: Da nhạy cảm, thích massage lực vừa"
                    className="w-full rounded-xl border border-[#DFC9C2] px-3 py-2 text-xs focus:border-[#9F2B48] focus:outline-none"
                  />
                </div>

                {/* Optional Deposit VietQR Toggle */}
                <label className="flex items-start gap-2.5 rounded-xl bg-[#FAF4F2] border border-[#EADAD4] p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={withDepositQr}
                    onChange={(e) => setWithDepositQr(e.target.checked)}
                    className="mt-0.5 rounded border-[#C78F9E] text-[#9F2B48] focus:ring-[#9F2B48]"
                  />
                  <span className="text-[11px] text-[#4F353E] leading-relaxed">
                    <span className="font-bold text-[#9F2B48] inline-flex items-center gap-1">
                      <QrCode className="w-3 h-3" />
                      Đặt cọc trước {formatVND(data.depositAmount)} qua VietQR
                    </span>{' '}
                    để ưu tiên giữ phòng riêng &amp; không phải chờ.
                  </span>
                </label>

                {/* Live Summary */}
                <div className="rounded-xl bg-[#FAF4F2] border border-[#EADAD4] p-3.5 space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#6B5059]">
                    <span>Đã chọn {selectedServices.length} dịch vụ</span>
                    <span className="font-semibold">{totalDuration} phút</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-[#9F2B48]">
                    <span>Tạm tính</span>
                    <span className="tabular-nums">{formatVND(totalPrice)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || selectedServices.length === 0}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#9F2B48] hover:bg-[#822038] text-white py-3 text-xs sm:text-sm font-extrabold shadow-sm disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <CalendarCheck2 className="w-4 h-4" />
                  {isSubmitting
                    ? 'Đang giữ lịch...'
                    : `Xác nhận lịch ${selectedSlot} · ${selectedDate}`}
                </button>
              </form>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
