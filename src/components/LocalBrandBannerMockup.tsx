import { ShoppingBag, Check } from 'lucide-react';
import { IMAGES } from '../data/templates';
import { SafeImage } from './SafeImage';

interface LocalBrandBannerMockupProps {
  compact?: boolean;
}

/**
 * Clean 100% Vietnamese editorial storefront preview for Template B1 (Mộc Studio).
 * Replaces the legacy static AI-generated image that contained misspelled English text & USD pricing.
 */
export function LocalBrandBannerMockup({ compact = false }: LocalBrandBannerMockupProps) {
  return (
    <div
      className="relative w-full h-full bg-gradient-to-br from-[#EFEAE1] via-[#F7F3EC] to-[#E5DDD0] flex items-center justify-center overflow-hidden select-none"
      aria-label="Giao diện mẫu Local Brand Mộc Studio — Áo Khoác Trench Coat Cổ Điển"
    >
      {/* Subtle studio wall light wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -left-10 w-56 h-56 rounded-full bg-white/60 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-12 w-64 h-64 rounded-full bg-[#C7B59B]/30 blur-3xl"
      />

      {/* Crisp Editorial Browser Frame */}
      <div
        className={`relative w-[90%] max-w-[820px] rounded-xl sm:rounded-2xl bg-[#FDFBF7] border border-[#DDD3C5] shadow-[0_24px_56px_-18px_rgba(28,25,23,0.28)] overflow-hidden flex flex-col ${
          compact ? 'h-[86%]' : 'h-[84%] sm:h-[82%]'
        }`}
      >
        {/* Minimalist Storefront Header */}
        <div className="shrink-0 px-3 sm:px-5 py-1.5 sm:py-2.5 border-b border-[#EAE2D6] flex items-center justify-between bg-white/90">
          <div className="flex items-center gap-2">
            <span className="font-holiday-serif font-bold tracking-[0.14em] text-[#1C1917] text-[10px] sm:text-sm">
              MỘC STUDIO
            </span>
            <span className="hidden md:inline-block text-[10px] text-[#78716C] tracking-wider">
              · SAIGON ATELIER
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-3.5 text-[10px] font-medium tracking-[0.06em] uppercase text-[#57534E]">
            <span className="text-[#1C1917] font-semibold">Bộ sưu tập</span>
            <span>Lookbook</span>
            <span>Áo khoác</span>
            <span>Tailoring</span>
          </div>

          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1C1917] text-white text-[9px] sm:text-[10px] font-semibold">
            <ShoppingBag className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            <span>Giỏ (1)</span>
          </div>
        </div>

        {/* Main Editorial Split Layout */}
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-2.5 sm:gap-5 p-2.5 sm:p-5 items-stretch">
          {/* Left: Clean Editorial Trench Coat Photo */}
          <div className="col-span-5 sm:col-span-5 relative rounded-lg sm:rounded-xl overflow-hidden bg-[#EBE4D8] border border-[#E5DDD2]">
            <SafeImage
              src={IMAGES.localBrandTrench}
              alt="Áo Khoác Trench Coat Cổ Điển Mộc Studio"
              className="w-full h-full object-cover object-top"
            />
            <span className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 px-1.5 py-0.5 rounded bg-white/92 text-[#1C1917] text-[8px] sm:text-[10px] font-semibold tracking-wide">
              BST Thu Đông 2026
            </span>
          </div>

          {/* Middle/Right: Product Detail + Mini Cart Preview */}
          <div className="col-span-7 sm:col-span-7 flex flex-col justify-between min-w-0 py-0.5">
            <div className="space-y-1 sm:space-y-2">
              <p className="text-[8px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[#78716C]">
                Outerwear · Cắt may thủ công
              </p>
              <h3 className="text-[11px] sm:text-base lg:text-lg font-bold text-[#1C1917] leading-snug line-clamp-2">
                Áo Khoác Trench Coat Cổ Điển
              </h3>

              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-xs sm:text-lg font-extrabold text-[#991B1B]">
                  1.650.000đ
                </span>
                <span className="text-[9px] sm:text-xs text-[#A8A29E] line-through">
                  1.950.000đ
                </span>
              </div>

              {!compact && (
                <p className="hidden md:block text-[11px] text-[#57534E] leading-relaxed line-clamp-2">
                  Chất liệu gabardine chống thấm nhẹ, phom raglan tôn dáng, kèm đai thắt eo tinh tế.
                </p>
              )}

              {/* Size selector */}
              <div className="flex items-center gap-1 sm:gap-1.5 pt-0.5">
                <span className="text-[9px] sm:text-[10px] text-[#78716C] mr-0.5">Size:</span>
                {['S', 'M', 'L'].map((sz) => (
                  <span
                    key={sz}
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded text-[9px] sm:text-[10px] font-bold inline-flex items-center justify-center border ${
                      sz === 'M'
                        ? 'bg-[#1C1917] text-white border-[#1C1917]'
                        : 'bg-white text-[#44403C] border-[#D6CCC0]'
                    }`}
                  >
                    {sz}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom Vietnamese Action Row + Mini Checkout Strip */}
            <div className="space-y-1.5 sm:space-y-2 pt-1.5">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="flex-1 py-1 sm:py-2 px-2 sm:px-3 rounded-lg bg-[#1C1917] text-white text-[9px] sm:text-[11px] font-semibold text-center truncate">
                  Thêm vào giỏ hàng
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-[#F5EFE6] border border-[#DDD3C5] text-[#14532D] text-[10px] font-semibold whitespace-nowrap">
                  <Check className="w-3 h-3" />
                  <span>VietQR 1 chạm</span>
                </span>
              </div>

              <div className="hidden sm:flex items-center justify-between text-[10px] text-[#57534E] pt-1 border-t border-[#EAE2D6]">
                <span>Đổi size miễn phí tận nhà · Giao nhanh 24h</span>
                <span className="font-mono font-semibold text-[#1C1917]">mocstudio.vn</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
