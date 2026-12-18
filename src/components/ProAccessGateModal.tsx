import { Crown, Lock, LogIn, ArrowRight, X, Check, ShieldCheck } from 'lucide-react';
import type { StoreTemplate } from '../data/templates';
import { TIER_META, type AccountTier } from '../lib/tierSystem';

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
  if (!template) return null;

  const tierInfo = TIER_META[currentTier];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Yêu cầu hạng Pro để xem mẫu ${template.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1C14]/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop w-full max-w-lg rounded-3xl bg-white border border-[#E5DDD2] shadow-[0_32px_90px_-24px_rgba(15,41,30,0.45)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Luxury Header */}
        <div className="relative bg-gradient-to-r from-[#0C2219] via-[#133226] to-[#4A1216] px-6 py-5 text-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng thông báo"
            className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-white/12 hover:bg-white/22 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 pr-8">
            <span className="w-11 h-11 rounded-2xl bg-[#FDF6E7]/15 border border-[#FDE68A]/35 inline-flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#FDE68A]" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FDE68A]">
                Mẫu độc quyền · Hạng Pro trở lên
              </p>
              <h3 className="text-base sm:text-lg font-bold leading-snug mt-0.5">
                Mã {template.code} — {template.storeBrandName}
              </h3>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <p className="text-sm text-[#2E3833] leading-relaxed">
              Mẫu <strong className="text-[#141A17]">{template.name}</strong> thuộc bộ thiết kế
              thương hiệu cao cấp dành riêng cho tài khoản từ hạng{' '}
              <strong className="text-[#991B1B]">Pro, SVIP hoặc SSVIP</strong>.
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C6661]">
              <span>Trạng thái tài khoản hiện tại:</span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border font-bold ${
                  isLoggedIn
                    ? tierInfo.badgeClass
                    : 'bg-[#F5EFE6] text-[#4A5550] border-[#E5DDD2]'
                }`}
              >
                {isLoggedIn ? tierInfo.name : 'Chưa đăng nhập (Khách)'}
              </span>
            </div>
          </div>

          {/* Unlocked Benefits */}
          <div className="rounded-2xl bg-[#FBF9F5] border border-[#E5DDD2] p-4 space-y-2.5">
            <p className="text-xs font-bold text-[#141A17] flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-[#B7791F]" />
              <span>Quyền lợi khi nâng hạng Pro (từ 149k/tháng · Mở bán 50k):</span>
            </p>
            <ul className="space-y-1.5 text-xs text-[#4A5550]">
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.5} />
                <span>Mở khóa xem &amp; chạy thử toàn bộ mẫu Flagship P6 (KOVA WEAR) &amp; P7 (VERA LIVING)</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.5} />
                <span>Hỗ trợ 2 cách thanh toán nhanh: Liên hệ Zalo hoặc chuyển khoản VietQR trực tiếp</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.5} />
                <span>Admin duyệt nâng hạng Pro / SVIP / SSVIP trực tiếp cho tài khoản trong 5–15 phút</span>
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
              className="btn-shine w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-sm font-bold transition-all shadow-sm cursor-pointer"
            >
              <Crown className="w-4 h-4 text-[#FDE68A]" />
              <span>Nâng hạng Pro / SVIP / SSVIP ngay</span>
              <ArrowRight className="w-4 h-4 text-[#FDE68A]" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {!isLoggedIn && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth('login');
                  }}
                  className="min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#FDE68A]" />
                  <span>Đăng nhập tài khoản Pro</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F5EFE6] border border-[#D8CEBF] text-[#141A17] text-xs font-semibold transition-colors cursor-pointer ${
                  isLoggedIn ? 'sm:col-span-2' : ''
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>Xem 12 mẫu Miễn phí 0đ khác</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
