import { useState, useEffect, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  MessageCircle,
  RotateCcw,
  Loader2,
  AlertCircle,
  Mail,
  Copy,
  Check,
  FileText,
  ChevronDown,
  ChevronUp,
  ExternalLink,
} from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { supabase } from '../lib/supabase';
import { CONTACT_CHANNELS } from './FloatingZaloButton';
import {
  OWNER_DEMO_EMAIL,
  generateLeadTicketCode,
  formatVietnamTimestamp,
  buildFormattedLeadTicketText,
  buildGmailComposeHref,
  buildFormattedMailtoHref,
  dispatchFormattedLeadEmail,
  type DemoLeadInput,
  type EmailDispatchStatus,
} from '../lib/leadEmail';
import { useSiteSettings, type ThemeMode } from '../config/siteConfig';

export const INDUSTRY_OPTIONS = [
  'Quần áo sỉ',
  'Thời trang bán lẻ',
  'Điện tử - Công nghệ',
  'Mỹ phẩm',
  'Cá nhân / Portfolio',
  'Giáo dục / Gia sư / Khóa học',
  'Spa / Salon / Dịch vụ',
  'Cafe / Đồ ăn F&B',
  'Giới thiệu Sản phẩm / Ứng dụng',
  'Cần sửa web cũ',
] as const;

export const TEMPLATE_CODE_OPTIONS = [
  { value: 'F1', label: 'Mã F1 (Miễn phí 0đ) — Giới Thiệu Bản Thân & Portfolio' },
  { value: 'F2', label: 'Mã F2 (Miễn phí 0đ) — Trang Thầy Cô / Gia Sư Cơ Bản' },
  { value: 'F3', label: 'Mã F3 (Miễn phí 0đ) — Menu Quán Cafe / Shop Mini' },
  { value: 'A1', label: 'Mã A1 (Gói Pro) — Kho Sỉ Thời Trang' },
  { value: 'A2', label: 'Mã A2 (Gói Pro) — Cửa Hàng Điện Tử & Mobile' },
  { value: 'B1', label: 'Mã B1 (Gói Pro) — Local Brand / Thời Trang Thiết Kế' },
  { value: 'B2', label: 'Mã B2 (Gói Pro) — Mỹ Phẩm & Chăm Sóc Da' },
  { value: 'P1', label: 'Mã P1 (Gói Pro) — Thầy Cô & Khóa Học VietQR' },
  { value: 'P2', label: 'Mã P2 (Gói Pro) — Đặt Lịch Dịch Vụ (Spa / Nail)' },
  { value: 'P3', label: 'Mã P3 (Gói Pro) — Đồ Ăn / Thực Phẩm Sạch F&B' },
  { value: 'P4', label: 'Mã P4 (Gói Pro) — Giới Thiệu Sản Phẩm Flagship (Aura Pure S1)' },
  { value: 'P5', label: 'Mã P5 (Gói Pro) — Giới Thiệu Ứng Dụng Hiện Đại (FinFlow App)' },
  { value: 'P6', label: 'Mã P6 (Flagship Pro+) — Flagship E-Commerce (KOVA WEAR)' },
  { value: 'P7', label: 'Mã P7 (Flagship Pro+) — Brand Showcase Cao Cấp (VERA LIVING)' },
  { value: 'Tư vấn thêm', label: 'Chưa chọn — Cần tư vấn mã phù hợp' },
] as const;

export const NEED_OPTIONS = [
  'Gói Khởi Đầu (Free · 0đ)',
  'Gói Pro (Tiêu Chuẩn · 149k/tháng)',
  'Gói SVIP (Chuyên Ngành · 249k/tháng)',
  'Gói SSVIP (Doanh Nghiệp · Từ 6 tháng)',
  'Sửa web cũ',
] as const;

interface ContactFormProps {
  preselectedIndustry: string;
  preselectedNeed: string;
  preselectedTemplateCode?: string;
  preselectedNote?: string;
  themeMode?: ThemeMode;
}

interface SubmittedLeadState {
  lead: DemoLeadInput;
  submittedAt: string;
  formattedTicket: string;
  emailStatus: EmailDispatchStatus;
  emailStatusMessage: string;
}

export function ContactForm({
  preselectedIndustry,
  preselectedNeed,
  preselectedTemplateCode,
  preselectedNote,
  themeMode = 'evergreen',
}: ContactFormProps) {
  const { settings } = useSiteSettings();
  const hotlineDisplay = settings.brand.hotlineDisplay || CONTACT_CHANNELS.phoneDisplay;
  const supportEmail = settings.brand.supportEmail || OWNER_DEMO_EMAIL;
  const isHoliday = themeMode === 'christmas_2026';

  const [shopName, setShopName] = useState('');
  const [phone, setPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [templateCode, setTemplateCode] = useState<string>(preselectedTemplateCode || 'A1');
  const [industry, setIndustry] = useState<string>(preselectedIndustry || INDUSTRY_OPTIONS[0]);
  const [need, setNeed] = useState<string>(preselectedNeed || NEED_OPTIONS[0]);
  const [note, setNote] = useState(preselectedNote || '');
  const [errors, setErrors] = useState<{
    shopName?: string;
    phone?: string;
    customerEmail?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<SubmittedLeadState | null>(null);
  const [showTicketPreview, setShowTicketPreview] = useState(false);
  const [copiedTicket, setCopiedTicket] = useState(false);

  useEffect(() => {
    if (preselectedIndustry) {
      setIndustry(preselectedIndustry);
    }
  }, [preselectedIndustry]);

  useEffect(() => {
    if (preselectedTemplateCode) {
      setTemplateCode(preselectedTemplateCode);
    }
  }, [preselectedTemplateCode]);

  useEffect(() => {
    if (preselectedNeed) {
      setNeed(preselectedNeed);
      if (preselectedNeed === 'Sửa web cũ') {
        setIndustry('Cần sửa web cũ');
      }
    }
  }, [preselectedNeed]);

  useEffect(() => {
    if (preselectedNote !== undefined) {
      setNote(preselectedNote);
    }
  }, [preselectedNote]);

  const validatePhone = (raw: string) => {
    const digits = raw.replace(/[\s.-]/g, '');
    return /^(\+84|0)[35789]\d{8}$/.test(digits);
  };

  const validateOptionalEmail = (raw: string) => {
    if (!raw.trim()) return true;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const nextErrors: {
      shopName?: string;
      phone?: string;
      customerEmail?: string;
    } = {};

    if (!shopName.trim()) {
      nextErrors.shopName = 'Vui lòng nhập tên của bạn hoặc tên shop.';
    }

    if (!phone.trim()) {
      nextErrors.phone = 'Vui lòng nhập số điện thoại hoặc số Zalo để nhận link demo.';
    } else if (!validatePhone(phone.trim())) {
      nextErrors.phone =
        'Số điện thoại Việt Nam chưa đúng định dạng (gồm 10 số, VD: 0343 758 848).';
    }

    if (!validateOptionalEmail(customerEmail)) {
      nextErrors.customerEmail = 'Email chưa đúng định dạng (VD: ten@gmail.com).';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const ticketCode = generateLeadTicketCode();
    const submittedAt = formatVietnamTimestamp(new Date());
    const cleanShopName = shopName.trim();
    const cleanPhone = phone.trim();
    const cleanCustomerEmail = customerEmail.trim();
    const cleanNote = note.trim();

    const dbNoteParts = [`[Phiếu: ${ticketCode}]`, `[Mã mẫu: ${templateCode}]`];
    if (cleanCustomerEmail) dbNoteParts.push(`[Email: ${cleanCustomerEmail}]`);
    if (cleanNote) dbNoteParts.push(cleanNote);
    const dbNote = dbNoteParts.join(' ');

    try {
      // Step 1: Save lead record immediately into Supabase `demo_requests`
      let savedToSupabase = false;
      try {
        const { error: dbError } = await supabase.from('demo_requests').insert({
          shop_name: cleanShopName,
          phone_zalo: cleanPhone,
          industry,
          service_type: need,
          note: dbNote,
          status: 'new',
        });
        savedToSupabase = !dbError;
      } catch {
        savedToSupabase = false;
      }

      // Mirror locally so Admin page sees newly created requests instantly
      try {
        const { saveLocalRequest } = await import('../lib/tierSystem');
        saveLocalRequest({
          id: `local-${ticketCode}`,
          shop_name: cleanShopName,
          phone_zalo: cleanPhone,
          industry,
          service_type: need,
          note: dbNote,
          status: 'new',
          created_at: new Date().toISOString(),
        });
      } catch {
        // Ignore
      }

      const lead: DemoLeadInput = {
        ticketCode,
        shopName: cleanShopName,
        phone: cleanPhone,
        customerEmail: cleanCustomerEmail || undefined,
        templateCode,
        industry,
        need,
        note: cleanNote || undefined,
        savedToSupabase,
      };

      // Step 2: Fast zero-hang email dispatch (Web3Forms when configured, or ready Gmail compose)
      const emailResult = await dispatchFormattedLeadEmail(lead, submittedAt);

      if (!savedToSupabase && emailResult.status === 'failed') {
        setSubmitError(
          `Không thể lưu yêu cầu lúc này do lỗi kết nối. Bạn vui lòng thử lại hoặc nhắn trực tiếp Zalo ${hotlineDisplay}.`,
        );
        return;
      }

      const formattedTicket = buildFormattedLeadTicketText(lead, submittedAt);
      setSubmittedState({
        lead,
        submittedAt,
        formattedTicket,
        emailStatus: emailResult.status,
        emailStatusMessage: emailResult.detailMessage,
      });
      setShowTicketPreview(false);
      setCopiedTicket(false);
    } catch {
      setSubmitError('Kết nối mạng bị gián đoạn. Vui lòng kiểm tra đường truyền và gửi lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyTicket = () => {
    if (!submittedState) return;
    navigator.clipboard?.writeText(submittedState.formattedTicket).catch(() => {});
    setCopiedTicket(true);
    window.setTimeout(() => setCopiedTicket(false), 2200);
  };

  const handleReset = () => {
    setSubmittedState(null);
    setShopName('');
    setPhone('');
    setCustomerEmail('');
    setNote('');
    setErrors({});
    setSubmitError(null);
    setShowTicketPreview(false);
    setCopiedTicket(false);
  };

  return (
    <section
      id="dang-ky-demo"
      className="section-band-light scroll-mt-14 pt-11 pb-24 sm:pt-24 sm:pb-28 lg:pt-32 lg:pb-32"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="p-[1.5px] sm:p-[2px] rounded-[20px] sm:rounded-[26px] holiday-border-gradient shadow-[0_24px_64px_-30px_rgba(153,27,27,0.28)]">
            <div className="rounded-[18.5px] sm:rounded-[24px] bg-gradient-to-br from-white via-[#FCF9F4] to-[#F7F1E7] text-[#141A17] overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-14 p-4 sm:p-11 lg:p-16 items-center">
                {/* Left Holiday Reassurance Copy */}
                <div className="lg:col-span-6 space-y-3 sm:space-y-6">
                  <div className="inline-flex items-center gap-2.5 sm:gap-3">
                    <span className="inline-flex items-center justify-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-[#0F291E] text-[#F6E2B3] border border-[#D4A03E]/35 font-mono text-[11px] sm:text-xs font-bold tracking-[0.06em] tabular-nums">
                      08
                    </span>
                    <span className="text-[11px] sm:text-[13px] font-semibold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#991B1B]">
                      {isHoliday ? 'Quà Giáng Sinh · Demo miễn phí' : 'Đăng ký bản chạy thử · Demo miễn phí'}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-3xl lg:text-[2.35rem] font-bold tracking-[-0.01em] text-[#141A17] leading-[1.28]">
                    Xem trước web gắn tên &amp; sản phẩm của{' '}
                    <span className="font-holiday-serif italic holiday-text-gradient">
                      chính shop bạn
                    </span>
                  </h2>

                  <p className="text-xs sm:text-base text-[#4A5550] leading-[1.65] sm:leading-[1.78] max-w-md">
                    Chọn mã mẫu web (3 mẫu Miễn phí 0đ F1–F3, 9 mẫu Gói Pro hoặc 2 mẫu Flagship
                    Pro+ P6 &amp; P7) và điền thông tin bên dưới. Hệ thống tự động lưu phiếu về
                    trang Admin và sẵn sàng gửi qua Zalo / Gmail để xử lý ngay.
                  </p>

                  <div className="pt-1 sm:pt-2 flex flex-wrap sm:flex-col gap-x-4 gap-y-2 sm:space-y-3 text-xs sm:text-sm text-[#2E3833] leading-relaxed">
                    <div className="flex items-center gap-2 sm:gap-3.5">
                      <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#991B1B] shrink-0" />
                      <span>Phản hồi &amp; gửi bản demo qua Zalo trong ngày</span>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3.5">
                      <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#14532D] shrink-0" />
                      <span>Đúng gu mới thanh toán · Chuyển khoản 1 lần không tự trừ tiền</span>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3.5">
                      <MessageCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#B7791F] shrink-0" />
                      <span>
                        Zalo / Hotline:{' '}
                        <strong className="font-mono text-[#141A17]">{hotlineDisplay}</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Crisp Snow-White Form Card */}
                <div className="lg:col-span-6">
                  <div className="rounded-xl sm:rounded-2xl bg-white border border-[#E5DDD2] text-[#141A17] p-4 sm:p-9 shadow-[0_16px_44px_-22px_rgba(15,41,30,0.16)]">
                    {!submittedState ? (
                      <form onSubmit={handleSubmit} noValidate className="space-y-3.5 sm:space-y-4">
                        <div className="space-y-1">
                          <h3 className="text-base sm:text-lg font-bold text-[#141A17] leading-snug">
                            Nhận link Demo miễn phí
                          </h3>
                          <p className="text-xs sm:text-sm text-[#5C6661] leading-relaxed">
                            Phiếu yêu cầu được định dạng chi tiết để xử lý ngay không phải chờ đợi.
                          </p>
                        </div>

                        {submitError && (
                          <div
                            role="alert"
                            className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 flex items-start gap-2 text-xs sm:text-sm text-red-700"
                          >
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                            <span>{submitError}</span>
                          </div>
                        )}

                        <div>
                          <label
                            htmlFor="shop-name"
                            className="block text-xs sm:text-sm font-semibold text-[#141A17] mb-1.5"
                          >
                            Tên của bạn / Tên shop <span className="text-[#991B1B]">*</span>
                          </label>
                          <input
                            id="shop-name"
                            type="text"
                            value={shopName}
                            disabled={submitting}
                            onChange={(e) => {
                              setShopName(e.target.value);
                              if (errors.shopName)
                                setErrors((prev) => ({ ...prev, shopName: undefined }));
                            }}
                            placeholder="VD: Chị Lan — Xưởng Sỉ An Nhiên"
                            className={`w-full px-4 py-2.5 rounded-lg border text-sm text-[#141A17] placeholder:text-[#8A837A] focus:outline-none focus:ring-2 focus:ring-[#991B1B] transition-colors ${
                              errors.shopName
                                ? 'border-red-400 bg-red-50/40'
                                : 'border-[#D8CEBF] bg-white'
                            }`}
                          />
                          {errors.shopName && (
                            <p className="mt-1 text-xs text-red-600">{errors.shopName}</p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label
                              htmlFor="shop-phone"
                              className="block text-xs sm:text-sm font-semibold text-[#141A17] mb-1.5"
                            >
                              Số điện thoại / Zalo <span className="text-[#991B1B]">*</span>
                            </label>
                            <input
                              id="shop-phone"
                              type="tel"
                              value={phone}
                              disabled={submitting}
                              onChange={(e) => {
                                setPhone(e.target.value);
                                if (errors.phone)
                                  setErrors((prev) => ({ ...prev, phone: undefined }));
                              }}
                              placeholder="VD: 0343 758 848"
                              className={`w-full px-4 py-2.5 rounded-lg border text-sm text-[#141A17] placeholder:text-[#8A837A] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#991B1B] transition-colors ${
                                errors.phone
                                  ? 'border-red-400 bg-red-50/40'
                                  : 'border-[#D8CEBF] bg-white'
                              }`}
                            />
                            {errors.phone && (
                              <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="shop-customer-email"
                              className="block text-xs sm:text-sm font-semibold text-[#141A17] mb-1.5"
                            >
                              Email nhận báo giá (tuỳ chọn)
                            </label>
                            <input
                              id="shop-customer-email"
                              type="email"
                              value={customerEmail}
                              disabled={submitting}
                              onChange={(e) => {
                                setCustomerEmail(e.target.value);
                                if (errors.customerEmail)
                                  setErrors((prev) => ({ ...prev, customerEmail: undefined }));
                              }}
                              placeholder="ban@gmail.com"
                              className={`w-full px-4 py-2.5 rounded-lg border text-sm text-[#141A17] placeholder:text-[#8A837A] focus:outline-none focus:ring-2 focus:ring-[#991B1B] transition-colors ${
                                errors.customerEmail
                                  ? 'border-red-400 bg-red-50/40'
                                  : 'border-[#D8CEBF] bg-white'
                              }`}
                            />
                            {errors.customerEmail && (
                              <p className="mt-1 text-xs text-red-600">{errors.customerEmail}</p>
                            )}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="shop-template-code"
                            className="block text-xs sm:text-sm font-semibold text-[#141A17] mb-1.5"
                          >
                            Mã mẫu web quan tâm
                          </label>
                          <select
                            id="shop-template-code"
                            value={templateCode}
                            disabled={submitting}
                            onChange={(e) => setTemplateCode(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CEBF] bg-white text-sm text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#991B1B]"
                          >
                            {TEMPLATE_CODE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label
                              htmlFor="shop-industry"
                              className="block text-xs sm:text-sm font-semibold text-[#141A17] mb-1.5"
                            >
                              Ngành hàng của shop
                            </label>
                            <select
                              id="shop-industry"
                              value={industry}
                              disabled={submitting}
                              onChange={(e) => setIndustry(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CEBF] bg-white text-sm text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#991B1B]"
                            >
                              {INDUSTRY_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="shop-need"
                              className="block text-xs sm:text-sm font-semibold text-[#141A17] mb-1.5"
                            >
                              Nhu cầu hiện tại
                            </label>
                            <select
                              id="shop-need"
                              value={need}
                              disabled={submitting}
                              onChange={(e) => setNeed(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-lg border border-[#D8CEBF] bg-white text-sm text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#991B1B]"
                            >
                              {NEED_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="shop-note"
                            className="block text-xs sm:text-sm font-semibold text-[#141A17] mb-1.5"
                          >
                            Ghi chú thêm (tuỳ chọn)
                          </label>
                          <textarea
                            id="shop-note"
                            rows={2}
                            value={note}
                            disabled={submitting}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="VD: Link Fanpage shop, màu sắc thương hiệu hoặc yêu cầu tính năng riêng..."
                            className="w-full px-4 py-2.5 rounded-lg border border-[#D8CEBF] bg-white text-sm text-[#141A17] placeholder:text-[#8A837A] focus:outline-none focus:ring-2 focus:ring-[#991B1B] transition-colors resize-none"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={submitting}
                          className="btn-shine mt-1 w-full min-h-[50px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] active:scale-[0.98] text-white text-sm sm:text-[15px] font-semibold tracking-[0.01em] transition-all shadow-[0_12px_28px_-10px_rgba(153,27,27,0.45)] border border-[#D4A03E]/30 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                              <span>Đang tạo phiếu &amp; lưu hệ thống...</span>
                            </>
                          ) : (
                            <>
                              <span>Gửi yêu cầu nhận Demo miễn phí</span>
                              <ArrowRight className="w-4 h-4 shrink-0 text-[#FDE68A]" />
                            </>
                          )}
                        </button>
                      </form>
                    ) : (
                      <div className="space-y-4 py-1">
                        <div className="flex items-start gap-3.5">
                          <span className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-[#14532D] inline-flex items-center justify-center shrink-0">
                            <CheckCircle2 className="w-6 h-6" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base sm:text-lg font-bold text-[#141A17] leading-snug">
                                Đã tiếp nhận phiếu yêu cầu!
                              </h3>
                              <span className="px-2 py-0.5 rounded-md bg-[#0F291E] text-[#FDE68A] font-mono text-[11px] font-bold">
                                #{submittedState.lead.ticketCode}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs sm:text-sm text-[#4A5550] leading-[1.65]">
                              Web Store sẽ liên hệ qua Zalo số{' '}
                              <span className="font-semibold text-[#141A17] tabular-nums">
                                {submittedState.lead.phone}
                              </span>{' '}
                              nhanh trong ngày để gửi bản demo cho shop bạn.
                            </p>
                          </div>
                        </div>

                        {/* Live Delivery Status Box */}
                        <div
                          className={`rounded-xl border px-3.5 py-3 text-xs leading-relaxed flex items-start gap-2.5 ${
                            submittedState.emailStatus === 'sent'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                              : 'bg-[#FDF6E7] border-[#E5C687] text-[#5C2B10]'
                          }`}
                        >
                          <Mail
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              submittedState.emailStatus === 'sent'
                                ? 'text-emerald-700'
                                : 'text-[#991B1B]'
                            }`}
                          />
                          <div>
                            <p className="font-bold">
                              {submittedState.emailStatus === 'sent'
                                ? `Đã gửi thẳng tới Gmail ${supportEmail}`
                                : `Đã lưu phiếu an toàn — Sẵn sàng gửi ngay qua Gmail`}
                            </p>
                            <p className="mt-0.5 opacity-95">{submittedState.emailStatusMessage}</p>
                          </div>
                        </div>

                        {/* Primary 1-Click Direct Gmail Web Compose CTA */}
                        <a
                          href={buildGmailComposeHref(
                            submittedState.lead,
                            submittedState.submittedAt,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-shine w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs sm:text-sm font-semibold transition-all shadow-sm"
                        >
                          <Mail className="w-4 h-4 text-[#FDE68A] shrink-0" />
                          <span>Mở Gmail gửi ngay tới {supportEmail}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
                        </a>

                        {/* Summary Table */}
                        <div className="rounded-xl bg-[#FBF9F5] border border-[#E5DDD2] p-3.5 sm:p-4 space-y-2 text-xs sm:text-sm">
                          <div className="flex justify-between gap-4 py-1 border-b border-[#EAE2D7]">
                            <span className="text-[#5C6661]">Chủ shop / Tên shop</span>
                            <span className="font-semibold text-[#141A17] text-right">
                              {submittedState.lead.shopName}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 py-1 border-b border-[#EAE2D7]">
                            <span className="text-[#5C6661]">Số Zalo liên hệ</span>
                            <span className="font-semibold text-[#141A17] tabular-nums text-right">
                              {submittedState.lead.phone}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 py-1 border-b border-[#EAE2D7]">
                            <span className="text-[#5C6661]">Mã mẫu web</span>
                            <span className="font-mono font-bold text-[#991B1B] text-right">
                              Mã {submittedState.lead.templateCode}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 py-1 border-b border-[#EAE2D7]">
                            <span className="text-[#5C6661]">Ngành hàng</span>
                            <span className="font-semibold text-[#141A17] text-right">
                              {submittedState.lead.industry}
                            </span>
                          </div>
                          <div className="flex justify-between gap-4 py-1">
                            <span className="text-[#5C6661]">Nhu cầu</span>
                            <span className="font-semibold text-[#14532D] text-right">
                              {submittedState.lead.need}
                            </span>
                          </div>
                        </div>

                        {/* Toggleable Formatted Ticket Preview */}
                        <div className="rounded-xl border border-[#E5DDD2] bg-white overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setShowTicketPreview((v) => !v)}
                            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-[#141A17] hover:bg-[#FBF9F5] cursor-pointer"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5 text-[#991B1B]" />
                              <span>Xem nội dung phiếu đã định dạng</span>
                            </span>
                            {showTicketPreview ? (
                              <ChevronUp className="w-4 h-4 text-[#5C6661]" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-[#5C6661]" />
                            )}
                          </button>

                          {showTicketPreview && (
                            <div className="border-t border-[#E5DDD2] p-3 bg-[#0F291E] text-[#FBF9F5]">
                              <pre className="text-[11px] font-mono whitespace-pre-wrap break-words leading-relaxed max-h-56 overflow-y-auto preview-scroll">
                                {submittedState.formattedTicket}
                              </pre>
                            </div>
                          )}
                        </div>

                        {/* Secondary Action Buttons */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <a
                              href={buildFormattedMailtoHref(
                                submittedState.lead,
                                submittedState.submittedAt,
                              )}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#FDF6E7] hover:bg-[#FAECD0] border border-[#E5C687] text-[#7C2D12] text-xs font-semibold transition-colors"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>Ứng dụng Mail</span>
                            </a>

                            <button
                              type="button"
                              onClick={handleCopyTicket}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#F5EFE6] hover:bg-[#EAE1D3] text-[#141A17] text-xs font-semibold transition-colors cursor-pointer"
                            >
                              {copiedTicket ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#14532D]" />
                                  <span className="text-[#14532D]">Đã sao chép</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Chép phiếu</span>
                                </>
                              )}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={handleReset}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6661] hover:text-[#141A17] cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Gửi yêu cầu khác</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
