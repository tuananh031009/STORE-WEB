import type { MouseEvent } from 'react';
import { MapPin, Phone, Mail, MessageCircle, Snowflake, Globe } from 'lucide-react';
import { useSiteSettings, type ThemeMode } from '../config/siteConfig';

interface FooterProps {
  activePage?: 'home' | 'profile' | 'admin' | 'chatbot';
  themeMode?: ThemeMode;
  isB2bClean?: boolean;
  onGoHome?: (sectionId?: string) => void;
  onOpenChatbot?: () => void;
  snowEnabled?: boolean;
  onToggleSnow?: () => void;
}

export function Footer({
  activePage = 'home',
  themeMode = 'evergreen',
  isB2bClean = false,
  onGoHome,
  onOpenChatbot,
  snowEnabled = false,
  onToggleSnow,
}: FooterProps) {
  const { brand, promo, promoActive } = useSiteSettings();

  const handleSectionLink = (sectionId?: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (!onGoHome) return;
    if (activePage !== 'home' || !sectionId) {
      e.preventDefault();
      onGoHome(sectionId);
    }
  };

  return (
    <footer className="relative bg-[#0D231A] text-[#D7D2C8] overflow-hidden">
      {/* Subtle Top Accent Trim */}
      <div
        aria-hidden="true"
        className={`h-[2px] w-full ${
          isB2bClean
            ? 'bg-gradient-to-r from-[#0F291E] via-[#2563EB] to-[#0F291E]'
            : themeMode === 'christmas_2026'
              ? 'bg-gradient-to-r from-[#991B1B] via-[#D4A03E] to-[#166534]'
              : 'bg-gradient-to-r from-[#14532D] via-[#D4A03E] to-[#14532D]'
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-96 h-96 rounded-full bg-[#D4A03E]/8 blur-3xl -translate-y-1/2 translate-x-1/3"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-0 left-0 w-80 h-80 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4 ${
          isB2bClean
            ? 'bg-[#2563EB]/12'
            : themeMode === 'christmas_2026'
              ? 'bg-[#991B1B]/12'
              : 'bg-[#14532D]/18'
        }`}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 sm:pt-16 sm:pb-24 md:pt-20 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-3 sm:space-y-5">
            <a
              href="#top"
              onClick={handleSectionLink(undefined)}
              className="inline-flex items-center gap-3 text-white font-bold text-base sm:text-lg tracking-[0.015em]"
            >
              <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white p-1.5 shadow-md ring-1 ring-[#D4A03E]/40 overflow-hidden inline-flex items-center justify-center shrink-0">
                <img
                  src="/assets/aistudio/image_528cc722.png"
                  alt={`Logo ${brand.brandName}`}
                  className="w-full h-full object-contain"
                />
              </span>
              <span className="flex flex-col leading-tight">
                <span>{brand.brandName}</span>
                <span className="text-[11px] font-medium text-[#FDE68A]/85">
                  Website bán hàng trọn gói &amp; AI Chatbot
                </span>
              </span>
            </a>
            <p className="text-xs sm:text-sm text-[#B8C4BC] leading-[1.7] sm:leading-[1.8] max-w-sm">
              Nền tảng website bán hàng dành cho chủ shop Việt Nam — bắt đầu 0đ với 3 mẫu cơ bản,
              chạy thử cả 14 mẫu tương tác và nâng cấp gói Pro chỉ{' '}
              {(promo.regularProPrice / 1000).toFixed(0)}k/tháng
              {promoActive
                ? ` (Suất Shop Tiên Phong còn ${promo.promoRemainingSlots}/${promo.promoTotalSlots}: ${(promo.promoPrice / 1000).toFixed(0)}k tháng đầu).`
                : '.'}
            </p>

            {themeMode === 'christmas_2026' && onToggleSnow && (
              <button
                type="button"
                onClick={onToggleSnow}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 border border-[#D4A03E]/30 text-xs font-semibold text-[#FDE68A] transition-colors cursor-pointer"
              >
                <Snowflake className="w-3.5 h-3.5" />
                <span>{snowEnabled ? 'Tắt hiệu ứng tuyết rơi' : 'Bật hiệu ứng tuyết rơi'}</span>
              </button>
            )}
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3 sm:space-y-4">
            <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] text-[#FDE68A]">
              Liên kết nhanh
            </h3>
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-x-4 gap-y-2.5 sm:space-y-3 text-xs sm:text-sm">
              {[
                { id: 'kho-mau', label: '01 · Kho 14 mẫu thật' },
                { id: 'diem-khac-biet', label: '02 · Ưu điểm' },
                { id: 'hieu-qua', label: '03 · Tính tiết kiệm' },
                { id: 'so-sanh', label: '04 · So sánh' },
                { id: 'bang-gia', label: '05 · Bảng giá' },
                { id: 'faq', label: '07 · Hỏi đáp' },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={handleSectionLink(link.id)}
                    className="text-[#C8D2CB] hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              {onOpenChatbot && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenChatbot}
                    className="text-[#FDE68A] hover:text-white font-semibold transition-colors cursor-pointer text-left"
                  >
                    AI Chatbot Doanh Nghiệp
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="md:col-span-4 space-y-3 sm:space-y-4">
            <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] text-[#FDE68A]">
              Kênh hỗ trợ trực tiếp
            </h3>
            <ul className="space-y-2.5 sm:space-y-3.5 text-xs sm:text-sm leading-relaxed text-[#C8D2CB]">
              <li className="flex items-start gap-2.5 sm:gap-3">
                <MapPin className="w-4 h-4 text-[#D4A03E] shrink-0 mt-0.5" />
                <span>Tòa nhà Innovation, Quận 3, TP. Hồ Chí Minh</span>
              </li>
              <li className="flex items-center gap-2.5 sm:gap-3">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href={`tel:${brand.hotlineRaw}`}
                  className="tabular-nums hover:text-white transition-colors"
                >
                  Hotline / Zalo:{' '}
                  <strong className="font-mono text-white">
                    {brand.hotlineDisplay}
                  </strong>
                </a>
              </li>
              <li className="flex items-center gap-2.5 sm:gap-3">
                <Globe className="w-4 h-4 text-[#D4A03E] shrink-0" />
                <a
                  href={brand.siteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors break-all"
                >
                  {brand.domainDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5 sm:gap-3">
                <Mail className="w-4 h-4 text-[#D4A03E] shrink-0" />
                <a
                  href={`mailto:${brand.supportEmail}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {brand.supportEmail}
                </a>
              </li>
              <li className="flex items-center gap-2.5 sm:gap-3">
                <MessageCircle className="w-4 h-4 text-[#FDE68A] shrink-0" />
                <a
                  href={brand.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Zalo OA / Hỗ trợ kỹ thuật 1:1
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 sm:mt-14 pt-5 sm:pt-7 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 sm:gap-4 text-[11px] sm:text-xs text-[#9AA89F]">
          <p>
            © {new Date().getFullYear()} {brand.brandName} ·{' '}
            {themeMode === 'christmas_2026'
              ? 'Phiên bản Giáng Sinh An Lành.'
              : 'Nền tảng Website Bán Hàng & AI Chatbot Doanh Nghiệp.'}
          </p>
          <p>Hỗ trợ chủ shop trên toàn quốc · Chạy thử đúng gu rồi mới chốt.</p>
        </div>
      </div>
    </footer>
  );
}
