import { useState } from 'react';
import { Phone, X, Copy, Check, ArrowRight, ExternalLink } from 'lucide-react';
import { DEFAULT_SITE_SETTINGS, useSiteSettings } from '../config/siteConfig';

interface FloatingZaloButtonProps {
  onNavigateForm: () => void;
}

type ContactChannel = 'zalo' | 'messenger' | 'phone';

// Thông tin liên hệ mặc định (được đồng bộ trực tiếp từ siteConfig)
export const CONTACT_CHANNELS = {
  phoneRaw: DEFAULT_SITE_SETTINGS.brand.hotlineRaw,
  phoneDisplay: DEFAULT_SITE_SETTINGS.brand.hotlineDisplay,
  zaloUrl: DEFAULT_SITE_SETTINGS.brand.zaloUrl,
  email: DEFAULT_SITE_SETTINGS.brand.supportEmail,
  messengerHandle: `Đang cập nhật — vui lòng liên hệ Zalo ${DEFAULT_SITE_SETTINGS.brand.hotlineDisplay}`,
};

function ZaloBadgeIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="6" fill="#0068FF" />
      <path
        d="M7.5 8.5H16.2L7.8 15.5H16.5"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FloatingZaloButton({ onNavigateForm }: FloatingZaloButtonProps) {
  const { brand } = useSiteSettings();
  const [activeChannel, setActiveChannel] = useState<ContactChannel | null>(null);
  const [copied, setCopied] = useState(false);

  const handleToggleChannel = (channel: ContactChannel) => {
    setCopied(false);
    setActiveChannel((prev) => (prev === channel ? null : channel));
  };

  const handleCopyValue = (text: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {activeChannel && (
        <>
          <div
            className="md:hidden fixed inset-0 z-30 bg-slate-950/35 backdrop-blur-[2px]"
            onClick={() => setActiveChannel(null)}
            aria-hidden="true"
          />

          <div
            role="dialog"
            aria-label={`Kênh liên hệ nhanh ${brand.brandName}`}
            className="animate-panel-enter fixed bottom-20 left-4 right-4 md:left-auto md:bottom-22 md:right-6 md:w-96 z-40 rounded-2xl bg-white border border-[#E5DDD2] shadow-[0_24px_60px_-20px_rgba(15,41,30,0.3)] overflow-hidden text-[#141A17]"
          >
            {/* Channel Switcher Tabs */}
            <div className="p-2 bg-[#FBF9F5] border-b border-[#E5DDD2] flex items-center justify-between gap-2">
              <div className="grid grid-cols-3 gap-1 flex-1">
                {(
                  [
                    { id: 'phone', label: 'Điện thoại' },
                    { id: 'zalo', label: 'Zalo' },
                    { id: 'messenger', label: 'Messenger' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setActiveChannel(tab.id);
                      setCopied(false);
                    }}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      activeChannel === tab.id
                        ? 'bg-[#0F291E] text-white shadow-2xs'
                        : 'text-[#4A5550] hover:text-[#0F291E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setActiveChannel(null)}
                aria-label="Đóng hộp thoại liên hệ"
                className="p-1.5 rounded-lg text-[#5C6660] hover:text-[#141A17] hover:bg-[#EFE8DE] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Channel Detail Body */}
            <div className="p-5 space-y-4">
              {activeChannel === 'phone' && (
                <>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#141A17]">
                      Gọi điện hoặc nhắn Zalo trực tiếp
                    </p>
                    <p className="text-xs text-[#5C6660] leading-relaxed">
                      Hỗ trợ nhanh về chọn mã web (F1–F3, A1–P7), tên miền riêng và bàn giao trong
                      48h.
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#F4F8F5] border border-[#166534]/25 p-3.5 flex items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-[11px] text-[#166534] font-semibold">
                        Hotline &amp; Zalo chính thức
                      </p>
                      <p className="text-lg font-extrabold text-[#141A17] font-mono tabular-nums tracking-tight">
                        {brand.hotlineDisplay}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyValue(brand.hotlineRaw)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#166534]/25 hover:bg-[#ECFDF5] text-xs font-semibold text-[#0F291E] cursor-pointer shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#166534]" />
                          <span className="text-[#166534]">Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={`tel:${brand.hotlineRaw}`}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#166534] hover:bg-[#14532D] text-white text-xs font-semibold transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Gọi ngay</span>
                    </a>
                    <a
                      href={brand.zaloUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0068FF] hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                    >
                      <span>Mở Zalo</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </>
              )}

              {activeChannel === 'zalo' && (
                <>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#141A17]">
                      Hỗ trợ trực tiếp qua Zalo
                    </p>
                    <p className="text-xs text-[#5C6660] leading-relaxed">
                      Gửi mã mẫu web bạn thích qua Zalo để được hỗ trợ 1:1 và nhận bản demo gắn sẵn
                      tên shop nhanh trong ngày.
                    </p>
                  </div>

                  <div className="rounded-xl bg-blue-50/70 border border-blue-200/80 p-3.5 flex items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-[11px] text-blue-700 font-semibold">
                        Số Zalo kỹ thuật {brand.brandName}
                      </p>
                      <p className="text-lg font-extrabold text-[#141A17] font-mono tabular-nums tracking-tight">
                        {brand.hotlineDisplay}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyValue(brand.hotlineRaw)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-blue-200 hover:bg-blue-50 text-xs font-semibold text-blue-900 cursor-pointer shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#166534]" />
                          <span className="text-[#166534]">Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>

                  <a
                    href={brand.zaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0068FF] hover:bg-blue-700 text-white text-xs sm:text-[13px] font-semibold transition-colors"
                  >
                    <span>Chat Zalo ngay ({brand.hotlineDisplay})</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </>
              )}

              {activeChannel === 'messenger' && (
                <>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#141A17]">
                      Facebook Messenger (Đang cập nhật)
                    </p>
                    <p className="text-xs text-[#5C6660] leading-relaxed">
                      Kênh Messenger sẽ sớm mở lại. Hiện tại bạn hãy gọi hoặc nhắn trực tiếp qua
                      Zalo số <strong className="text-[#141A17]">{brand.hotlineDisplay}</strong>{' '}
                      để được phản hồi nhanh nhất nhé.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FBF9F5] border border-[#E5DDD2] p-3.5 flex items-center justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-[11px] text-[#5C6660] font-medium">Liên hệ nhanh Zalo / SĐT</p>
                      <p className="text-base font-bold text-[#141A17] font-mono tabular-nums">
                        {brand.hotlineDisplay}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyValue(brand.hotlineRaw)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#D8CEC0] hover:bg-[#FBF9F5] text-xs font-semibold text-[#141A17] cursor-pointer shrink-0"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#166534]" />
                          <span className="text-[#166534]">Đã chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Sao chép</span>
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setActiveChannel(null);
                  onNavigateForm();
                }}
                className="btn-shine w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer"
              >
                <span>Điền form nhận demo miễn phí</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Single Compact Floating Chat Zalo Button */}
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30">
        <button
          type="button"
          onClick={() => handleToggleChannel('zalo')}
          aria-expanded={activeChannel !== null}
          aria-label={`Mở kênh hỗ trợ Zalo & Hotline ${brand.hotlineDisplay}`}
          title={`Chat Zalo & Hotline: ${brand.hotlineDisplay}`}
          className={`h-10 sm:h-11 inline-flex items-center gap-2 pl-2.5 pr-3.5 sm:pl-3 sm:pr-4 rounded-full text-xs sm:text-sm font-semibold shadow-[0_14px_34px_-10px_rgba(15,41,30,0.45)] border transition-all active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4A03E] ${
            activeChannel !== null
              ? 'bg-[#0068FF] text-white border-blue-500'
              : 'bg-[#0F291E] hover:bg-[#163B2B] text-white border-[#D4A03E]/40'
          }`}
        >
          <ZaloBadgeIcon className="w-5 h-5 shrink-0" />
          <span className="whitespace-nowrap">Chat Zalo</span>
        </button>
      </div>
    </>
  );
}
