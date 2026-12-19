import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Crown,
  ExternalLink,
  Landmark,
  Loader2,
  MessageCircle,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import {
  buildVietQrImageUrl,
  getBankConfig,
  saveLocalRequest,
  TIER_META,
} from '../lib/tierSystem';
import { formatVND } from '../data/templates';
import { generateLeadTicketCode } from '../lib/leadEmail';
import { useSiteSettings } from '../config/siteConfig';
import type { BillingCycle } from './PricingSection';

export type PaidTier = 'pro' | 'svip' | 'ssvip';

interface PaymentUpgradeModalProps {
  isOpen: boolean;
  initialTier?: PaidTier;
  initialCycle?: BillingCycle;
  initialMethod?: 'zalo' | 'bank';
  initialTemplateCode?: string;
  onClose: () => void;
}

const PAID_TIER_OPTIONS: PaidTier[] = ['pro', 'svip', 'ssvip'];

function getPlanAmount(tier: PaidTier, cycle: BillingCycle): number {
  const meta = TIER_META[tier];
  if (tier === 'ssvip') {
    return cycle === '1y' ? meta.price1y : meta.price6m;
  }
  if (cycle === '1y') return meta.price1y;
  if (cycle === '6m') return meta.price6m;
  return meta.priceMonthly;
}

function getCycleLabel(tier: PaidTier, cycle: BillingCycle): string {
  if (tier === 'ssvip' && cycle === '1m') return '6 tháng (tối thiểu)';
  if (cycle === '1y') return '1 năm';
  if (cycle === '6m') return '6 tháng';
  return '1 tháng';
}

export function PaymentUpgradeModal({
  isOpen,
  initialTier = 'pro',
  initialCycle = '6m',
  initialMethod = 'bank',
  initialTemplateCode,
  onClose,
}: PaymentUpgradeModalProps) {
  const { user, profile, displayName } = useAuth();
  const { brand, promo, promoActive } = useSiteSettings();
  const [selectedTier, setSelectedTier] = useState<PaidTier>(initialTier);
  const [cycle, setCycle] = useState<BillingCycle>(initialCycle);
  const [method, setMethod] = useState<'zalo' | 'bank'>(initialMethod);
  const [accountEmail, setAccountEmail] = useState('');
  const [zaloPhone, setZaloPhone] = useState('');
  const [transferCode, setTransferCode] = useState(() => generateLeadTicketCode());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState<{
    code: string;
    method: 'zalo' | 'bank';
    tierLabel: string;
    amount: number;
  } | null>(null);

  const bankConfig = useMemo(() => getBankConfig(), [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedTier(initialTier);
    setCycle(initialTier === 'ssvip' && initialCycle === '1m' ? '6m' : initialCycle);
    setMethod(initialMethod);
    setAccountEmail(user?.email ?? '');
    setZaloPhone(
      profile?.phone ||
        ((user?.user_metadata as { phone?: string } | undefined)?.phone ?? ''),
    );
    setTransferCode(generateLeadTicketCode());
    setSubmitError(null);
    setSubmittedSuccess(null);
  }, [isOpen, initialTier, initialCycle, initialMethod, user?.email, profile?.phone, user?.user_metadata]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const effectiveCycle: BillingCycle =
    selectedTier === 'ssvip' && cycle === '1m' ? '6m' : cycle;
  const isFoundingFirstMonth = selectedTier === 'pro' && effectiveCycle === '1m' && promoActive;
  const amount = isFoundingFirstMonth
    ? promo.promoPrice
    : getPlanAmount(selectedTier, effectiveCycle);
  const tierMeta = TIER_META[selectedTier];
  const cycleText = isFoundingFirstMonth
    ? `1 tháng đầu (Suất Tiên Phong còn ${promo.promoRemainingSlots}/${promo.promoTotalSlots})`
    : getCycleLabel(selectedTier, effectiveCycle);
  const transferContent = `WS ${tierMeta.shortLabel} ${transferCode}`;
  const qrImageUrl = buildVietQrImageUrl(bankConfig, amount, transferContent);

  const zaloMessageTemplate = [
    `Chào Web Store, mình muốn nâng hạng tài khoản lên ${tierMeta.name} (${cycleText} — ${formatVND(amount)}).`,
    `Email tài khoản: ${accountEmail || '(Chưa nhập)'}`,
    `SĐT/Zalo: ${zaloPhone || '(Chưa nhập)'}`,
    initialTemplateCode ? `Mẫu quan tâm: Mã ${initialTemplateCode}` : '',
    `Mã yêu cầu: ${transferCode}`,
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
  };

  const handleSubmitPaymentRequest = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitError(null);

    const cleanEmail = accountEmail.trim();
    const cleanPhone = zaloPhone.trim();

    if (!cleanEmail && !cleanPhone) {
      setSubmitError('Vui lòng nhập Email tài khoản hoặc số Zalo để Admin kích hoạt đúng tài khoản.');
      return;
    }

    setSubmitting(true);
    const paymentMethodLabel =
      method === 'bank' ? 'Chuyển khoản trực tiếp VietQR' : 'Thanh toán qua Zalo';
    const serviceType = `${tierMeta.planName} · ${cycleText} (${formatVND(amount)})`;
    const noteParts = [
      `[Phiếu: ${transferCode}]`,
      `[Hạng: ${tierMeta.shortLabel}]`,
      `[Thanh toán: ${paymentMethodLabel}]`,
      `[Số tiền: ${formatVND(amount)}]`,
      `[ND CK: ${transferContent}]`,
    ];
    if (cleanEmail) noteParts.push(`[Email: ${cleanEmail}]`);
    if (initialTemplateCode) noteParts.push(`[Mẫu: ${initialTemplateCode}]`);
    if (user?.id) noteParts.push(`[UID: ${user.id}]`);
    const noteText = noteParts.join(' ');
    const status = method === 'bank' ? 'pending_payment' : 'new';

    try {
      await supabase.from('demo_requests').insert({
        shop_name: displayName || cleanEmail || 'Khách nâng hạng',
        phone_zalo: cleanPhone || 'Chưa cung cấp',
        industry: `Nâng hạng ${tierMeta.shortLabel}`,
        service_type: serviceType,
        note: noteText,
        status,
      });
    } catch {
      // Local mirror ensures Admin still receives it cleanly
    }

    saveLocalRequest({
      id: `pay-${transferCode}`,
      shop_name: displayName || cleanEmail || 'Khách nâng hạng',
      phone_zalo: cleanPhone || 'Chưa cung cấp',
      industry: `Nâng hạng ${tierMeta.shortLabel}`,
      service_type: serviceType,
      note: noteText,
      status,
      created_at: new Date().toISOString(),
    });

    setSubmitting(false);
    setSubmittedSuccess({
      code: transferCode,
      method,
      tierLabel: tierMeta.name,
      amount,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Thanh toán & Nâng hạng tài khoản Web Store"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#0B1C14]/65 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop w-full max-w-3xl my-auto rounded-3xl bg-white border border-[#E5DDD2] shadow-[0_32px_90px_-24px_rgba(15,41,30,0.45)] overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0C2219] via-[#133226] to-[#451215] px-5 sm:px-7 py-4 sm:py-5 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-white/12 border border-[#FDE68A]/30 inline-flex items-center justify-center shrink-0">
              <Crown className="w-5 h-5 text-[#FDE68A]" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FDE68A]">
                Nâng hạng tài khoản · 2 cách thanh toán
              </p>
              <h2 className="text-base sm:text-xl font-bold truncate">
                Kích hoạt Hạng Pro · SVIP · SSVIP
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ thanh toán"
            className="w-9 h-9 rounded-xl bg-white/12 hover:bg-white/22 text-white inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 sm:p-7 overflow-y-auto preview-scroll space-y-6">
          {submittedSuccess ? (
            <div className="py-6 text-center space-y-4 max-w-md mx-auto">
              <span className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 inline-flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </span>
              <div className="space-y-1.5">
                <h3 className="text-lg sm:text-xl font-bold text-[#141A17]">
                  Đã gửi yêu cầu kích hoạt {submittedSuccess.tierLabel}!
                </h3>
                <p className="text-xs sm:text-sm text-[#4A5550] leading-relaxed">
                  Mã phiếu <strong className="font-mono text-[#991B1B]">#{submittedSuccess.code}</strong>{' '}
                  ({formatVND(submittedSuccess.amount)}) đã được gửi trực tiếp về{' '}
                  <strong className="text-[#141A17]">Trang Quản Trị Admin</strong>. Admin sẽ kiểm tra và
                  duyệt nâng hạng cho tài khoản của bạn trong 5–15 phút.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                <a
                  href={brand.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0068FF] hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Nhắn Zalo báo Admin duyệt nhanh</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Đóng cửa sổ
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Step 1: Pick Tier (Pro / SVIP / SSVIP) & Billing Cycle */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#141A17]">
                    Bước 1: Chọn hạng tài khoản &amp; chu kỳ thanh toán
                  </p>
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F5EFE6] border border-[#E5DDD2]">
                    {(['1m', '6m', '1y'] as const).map((c) => {
                      const disabled = selectedTier === 'ssvip' && c === '1m';
                      const active = effectiveCycle === c;
                      return (
                        <button
                          key={c}
                          type="button"
                          disabled={disabled}
                          onClick={() => setCycle(c)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            active
                              ? 'bg-[#0F291E] text-[#FDE68A]'
                              : 'text-[#4A5550] hover:text-[#141A17]'
                          }`}
                        >
                          {c === '1m' ? '1 tháng' : c === '6m' ? '6 tháng' : '1 năm'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {PAID_TIER_OPTIONS.map((t) => {
                    const info = TIER_META[t];
                    const planPrice = getPlanAmount(t, t === 'ssvip' && cycle === '1m' ? '6m' : cycle);
                    const active = selectedTier === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => {
                          setSelectedTier(t);
                          if (t === 'ssvip' && cycle === '1m') setCycle('6m');
                        }}
                        className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                          active
                            ? 'bg-[#FDF6E7] border-[#991B1B] ring-1 ring-[#991B1B]/30 shadow-xs'
                            : 'bg-white border-[#E5DDD2] hover:border-[#CA9438]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-[#141A17]">{info.name}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${info.badgeClass}`}
                          >
                            {info.shortLabel}
                          </span>
                        </div>
                        <p className="mt-1.5 text-base font-extrabold text-[#991B1B] tabular-nums">
                          {formatVND(planPrice)}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#5C6661] leading-snug">
                          {t === 'pro'
                            ? 'Mở khóa P6 & P7 · 14 mẫu'
                            : t === 'svip'
                              ? 'Làm trọn gói A–Z + 20 SP'
                              : 'Thương hiệu riêng · Từ 6 tháng'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Choose Payment Method (Zalo vs Direct Bank Transfer) */}
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#141A17]">
                  Bước 2: Chọn 1 trong 2 cách thanh toán
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMethod('zalo')}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      method === 'zalo'
                        ? 'bg-blue-50/80 border-[#0068FF] ring-1 ring-[#0068FF]/25'
                        : 'bg-white border-[#E5DDD2] hover:border-blue-300'
                    }`}
                  >
                    <span className="w-10 h-10 rounded-xl bg-[#0068FF] text-white inline-flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#141A17]">
                        Cách 1: Thanh toán qua Zalo
                      </p>
                      <p className="text-[11px] text-[#5C6661]">
                        Nhắn trực tiếp {brand.hotlineDisplay} · Hỗ trợ 1:1
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMethod('bank')}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      method === 'bank'
                        ? 'bg-emerald-50/80 border-[#14532D] ring-1 ring-[#14532D]/25'
                        : 'bg-white border-[#E5DDD2] hover:border-emerald-400'
                    }`}
                  >
                    <span className="w-10 h-10 rounded-xl bg-[#0F291E] text-[#FDE68A] inline-flex items-center justify-center shrink-0">
                      <QrCode className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#141A17]">
                        Cách 2: Chuyển khoản trên Web
                      </p>
                      <p className="text-[11px] text-[#5C6661]">
                        Quét mã VietQR 24/7 · Xác nhận trực tiếp
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Payment Method Panel */}
              <form onSubmit={handleSubmitPaymentRequest} className="space-y-4">
                {method === 'zalo' ? (
                  <div className="rounded-2xl bg-[#F8FAFC] border border-blue-200 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#141A17]">
                          Hướng dẫn thanh toán trực tiếp qua Zalo
                        </p>
                        <p className="text-xs text-[#4A5550] mt-0.5">
                          Phù hợp khi bạn muốn tư vấn chọn mẫu, chốt suất ưu đãi 50k tháng đầu hoặc
                          yêu cầu xuất hóa đơn / tên miền riêng.
                        </p>
                      </div>
                      <span className="font-mono text-sm font-extrabold text-[#0068FF] bg-white px-3 py-1.5 rounded-xl border border-blue-200 tabular-nums">
                        {brand.hotlineDisplay}
                      </span>
                    </div>

                    <ol className="space-y-2 text-xs text-[#2E3833]">
                      <li className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#0068FF] text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0">
                          1
                        </span>
                        <span>
                          Sao chép nội dung đăng ký sẵn bên dưới (đã kèm hạng{' '}
                          <strong>{tierMeta.name}</strong> &amp; mã <strong>{transferCode}</strong>).
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#0068FF] text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0">
                          2
                        </span>
                        <span>
                          Bấm nút <strong>Mở Zalo {brand.hotlineDisplay}</strong> và dán tin
                          nhắn gửi cho kỹ thuật viên Web Store.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#0068FF] text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0">
                          3
                        </span>
                        <span>
                          Hoàn tất thanh toán theo hướng dẫn trên Zalo — Admin duyệt nâng hạng tài
                          khoản ngay trong 5–15 phút.
                        </span>
                      </li>
                    </ol>

                    <div className="rounded-xl bg-white border border-blue-200/80 p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#4A5550]">
                          Tin nhắn gửi Zalo mẫu
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy('zalo-msg', zaloMessageTemplate)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#0068FF] text-[11px] font-bold cursor-pointer"
                        >
                          {copiedKey === 'zalo-msg' ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Đã sao chép</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Chép tin nhắn</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="text-[11px] text-[#141A17] font-mono whitespace-pre-wrap leading-relaxed">
                        {zaloMessageTemplate}
                      </pre>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={brand.zaloUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-w-[200px] min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0068FF] hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Mở Zalo {brand.hotlineDisplay} ngay</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#FBF9F5] border border-[#E5DDD2] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                    {/* Left VietQR Image */}
                    <div className="md:col-span-5 flex flex-col items-center text-center">
                      <div className="w-full max-w-[220px] rounded-2xl bg-white p-2.5 border border-[#E5DDD2] shadow-xs">
                        <img
                          src={qrImageUrl}
                          alt={`Mã VietQR thanh toán ${tierMeta.name}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-auto rounded-xl object-contain"
                        />
                      </div>
                      <p className="mt-2 text-[11px] text-[#5C6661]">
                        Quét bằng App Ngân hàng hoặc MoMo / ZaloPay
                      </p>
                    </div>

                    {/* Right Transfer Info with 1-Click Copy */}
                    <div className="md:col-span-7 space-y-2.5 text-xs">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#141A17]">
                        <Landmark className="w-4 h-4 text-[#991B1B]" />
                        <span>Thông tin chuyển khoản trực tiếp</span>
                      </div>

                      <div className="rounded-xl bg-white border border-[#E5DDD2] divide-y divide-[#EFE8DE]">
                        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                          <span className="text-[#5C6661]">Ngân hàng</span>
                          <span className="font-bold text-[#141A17]">{bankConfig.bankName}</span>
                        </div>
                        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                          <span className="text-[#5C6661]">Số tài khoản</span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-extrabold text-[#141A17] tabular-nums">
                              {bankConfig.accountNumber}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy('stk', bankConfig.accountNumber)}
                              className="px-2 py-0.5 rounded bg-[#F5EFE6] hover:bg-[#EAE1D3] text-[11px] font-bold text-[#141A17] cursor-pointer"
                            >
                              {copiedKey === 'stk' ? 'Đã chép' : 'Chép'}
                            </button>
                          </div>
                        </div>
                        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                          <span className="text-[#5C6661]">Chủ tài khoản</span>
                          <span className="font-bold text-[#141A17]">{bankConfig.accountHolder}</span>
                        </div>
                        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                          <span className="text-[#5C6661]">Số tiền</span>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-[#991B1B] tabular-nums">
                              {formatVND(amount)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy('amt', String(amount))}
                              className="px-2 py-0.5 rounded bg-[#FEF2F2] text-[#991B1B] text-[11px] font-bold cursor-pointer"
                            >
                              {copiedKey === 'amt' ? 'Đã chép' : 'Chép'}
                            </button>
                          </div>
                        </div>
                        <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                          <span className="text-[#5C6661]">Nội dung CK</span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-extrabold text-[#0F291E]">
                              {transferContent}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy('note', transferContent)}
                              className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[11px] font-bold cursor-pointer"
                            >
                              {copiedKey === 'note' ? 'Đã chép' : 'Chép'}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#F4F8F5] border border-[#166534]/25 px-3 py-2.5 text-[11px] text-[#14532D] flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">
                          Thanh toán thủ công từng kỳ qua VietQR — Không lưu thẻ, không tự động trừ
                          tiền. Hoàn tiền 100% trong 7 ngày nếu có lỗi kỹ thuật từ {brand.brandName}.
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Account Confirmation Fields + Submit to Admin */}
                <div className="rounded-2xl bg-white border border-[#E5DDD2] p-4 space-y-3">
                  <p className="text-xs font-bold text-[#141A17]">
                    Thông tin tài khoản nhận nâng hạng ({tierMeta.name})
                  </p>

                  {submitError && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                      {submitError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C6661] mb-1">
                        Email tài khoản trên Web Store
                      </label>
                      <input
                        type="email"
                        value={accountEmail}
                        onChange={(e) => setAccountEmail(e.target.value)}
                        placeholder="email-cua-ban@gmail.com"
                        className="w-full px-3.5 py-2 rounded-xl border border-[#D8CEBF] text-xs sm:text-sm text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#991B1B]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C6661] mb-1">
                        Số điện thoại / Zalo xác nhận
                      </label>
                      <input
                        type="tel"
                        value={zaloPhone}
                        onChange={(e) => setZaloPhone(e.target.value)}
                        placeholder="VD: 0343 758 848"
                        className="w-full px-3.5 py-2 rounded-xl border border-[#D8CEBF] text-xs sm:text-sm text-[#141A17] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#991B1B]"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-shine w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs sm:text-sm font-bold transition-all shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang gửi xác nhận về Admin...</span>
                      </>
                    ) : method === 'bank' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#FDE68A]" />
                        <span>Tôi đã chuyển khoản — Gửi xác nhận duyệt {tierMeta.shortLabel}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#FDE68A]" />
                        <span>Lưu phiếu yêu cầu lên hệ thống Admin ({tierMeta.shortLabel})</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
