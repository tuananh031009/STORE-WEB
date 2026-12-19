import { Crown, Lock, LogIn, ArrowRight, X, Check, ShieldCheck, ExternalLink } from 'lucide-react';
import type { StoreTemplate } from '../data/templates';
import { TIER_META, type AccountTier } from '../lib/tierSystem';
import { useSiteSettings } from '../config/siteConfig';

interface ProAccessGateModalProps {
  template: StoreTemplate | null;
  isLoggedIn: boolean;
  currentTier: AccountTier;
  onClose: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenPaymentUpgrade: (targetTier: 'pro' | 'svip' | 'ssvip', templateCode?: string) => void;
}

export function ProAccessGateModal({
  template,
  isLoggedIn,
  currentTier,
  onClose,
  onOpenAuth,
  onOpenPaymentUpgrade,
}: ProAccessGateModalProps) {
  const { brand, promo, promoActive } = useSiteSettings();
  if (!template) return null;

  const tierInfo = TIER_META[currentTier];
  const isFlagship = template.tier === 'flagship';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Mở khóa mẫu ${template.name} trong Gói Pro`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1C14]/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop w-full max-w-lg rounded-3xl bg-white border border-[#E5DDD2] shadow-[0_32px_90px_-24px_rgba(15,41,30,0.45)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Refined Header */}
        <div className="relative bg-gradient-to-r from-[#0C2219] via-[#133226] to-[#1D3B2C] px-6 py-5 text-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thông báo"
            className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-white/12 hover:bg-white/22 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 pr-8">
            <span className="w-11 h-11 rounded-2xl bg-[#FDF6E7]/15 border border-[#D4A03E]/45 inline-flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#E7C675]" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E7C675]">
                {isFlagship ? 'Mẫu Flagship Pro+' : 'Mẫu thương mại Gói Pro'}
              </p>
              <h3 className="text-base sm:text-lg font-bold leading-snug mt-0.5">
                Mã {template.code} — {template.storeBrandName}
              </h3>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <h4 className="text-sm sm:text-base font-extrabold text-[#0F291E] leading-snug">
              {promoActive
                ? `Mở khóa trọn bộ 14 mẫu — Suất Tiên Phong chỉ ${(promo.promoPrice / 1000).toFixed(0)}.000đ tháng đầu (giá gốc ${(promo.regularProPrice / 1000).toFixed(0)}k)`
                : `Mở khóa trọn bộ 14 mẫu — Gói Pro chỉ ${(promo.regularProPrice / 1000).toFixed(0)}.000đ/tháng`}
            </h4>
            <p className="text-xs sm:text-sm text-[#4A5550] leading-relaxed">
              Bạn có thể chạy thử Demo tương tác miễn phí mọi lúc. Để dùng mẫu{' '}
              <strong className="text-[#141A17]">{template.name}</strong> đưa vào bán hàng thật
              (kèm giỏ hàng, VietQR 0% phí sàn &amp; tên miền riêng), vui lòng nâng cấp lên hạng Pro.
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C6661]">
              <span>Tài khoản hiện tại:</span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-bold ${
                  isLoggedIn
                    ? tierInfo.badgeClass
                    : 'bg-[#F5EFE6] text-[#4A5550] border-[#E5DDD2]'
                }`}
              >
                {isLoggedIn ? tierInfo.name : 'Chưa đăng nhập (Khách)'}
              </span>
              {promoActive && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FDF6E7] border border-[#D4A03E]/60 text-[#7C2D12] font-bold tabular-nums">
                  Còn {promo.promoRemainingSlots}/{promo.promoTotalSlots} suất 50k
                </span>
              )}
            </div>
          </div>

          {/* Unlocked Benefits */}
          <div className="rounded-2xl bg-[#FBF9F5] border border-[#E5DDD2] p-4 space-y-2">
            <p className="text-xs font-bold text-[#141A17] flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-[#B7791F]" />
              <span>Quyền lợi mở khóa ngay khi lên Gói Pro:</span>
            </p>
            <ul className="space-y-1.5 text-xs text-[#4A5550]">
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.5} />
                <span>Mở khóa toàn bộ 14 mẫu (gồm 9 mẫu Pro &amp; 2 mẫu Flagship P6, P7)</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.5} />
                <span>Giỏ hàng, mã QR chuyển khoản VietQR tự động (0% phí sàn) &amp; tên miền riêng</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.5} />
                <span>Thanh toán thủ công từng kỳ qua VietQR — Không lưu thẻ, không tự động trừ tiền</span>
              </li>
            </ul>
          </div>

          {/* Actions */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenPaymentUpgrade('pro', template.code);
              }}
              className="btn-shine w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-sm font-bold transition-all shadow-sm cursor-pointer"
            >
              <Crown className="w-4 h-4 text-[#FDE68A]" />
              <span>
                {promoActive
                  ? `Thanh toán VietQR · Suất Tiên Phong ${(promo.promoPrice / 1000).toFixed(0)}k`
                  : `Thanh toán VietQR · Nâng cấp Gói Pro`}
              </span>
              <ArrowRight className="w-4 h-4 text-[#FDE68A]" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <a
                href={brand.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0068FF] hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
              >
                <span>Nhắn Zalo {brand.hotlineDisplay}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              {!isLoggedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth('login');
                  }}
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F5EFE6] border border-[#D8CEBF] text-[#141A17] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#14532D]" />
                  <span>Đăng nhập tài khoản Pro</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F5EFE6] border border-[#D8CEBF] text-[#141A17] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Xem 3 mẫu Miễn phí 0đ (F1–F3)</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
