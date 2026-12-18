import { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  RefreshCcw,
  Database,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { formatVND } from '../data/templates';
import { ScrollReveal } from './ScrollReveal';

interface SocialProofRoiProps {
  onSelectTrial: () => void;
  onScrollToPricing: () => void;
}

const TRUST_PILLARS = [
  { icon: Sparkles, title: 'Dùng thử 0đ trước', desc: 'Chạy thử mẫu thật rồi mới chốt.' },
  { icon: RefreshCcw, title: 'Hoàn tiền 7 ngày', desc: 'Không ưng hoàn đủ 100%.' },
  { icon: Database, title: 'Không khóa dữ liệu', desc: 'Xuất Excel sản phẩm bất kỳ lúc nào.' },
  { icon: MessageCircle, title: 'Hỗ trợ Zalo 1:1', desc: 'Kỹ thuật xử lý trực tiếp trong ngày.' },
] as const;

export function SocialProofRoi({ onSelectTrial, onScrollToPricing }: SocialProofRoiProps) {
  const [monthlyOrders, setMonthlyOrders] = useState<number>(80);
  const [avgOrderValue, setAvgOrderValue] = useState<number>(350000);

  const monthlyRevenue = monthlyOrders * avgOrderValue;
  const platformFeeSaved = Math.round(monthlyRevenue * 0.1);
  const netGainAfterWebStore = Math.max(0, platformFeeSaved - 149000);

  return (
    <section
      id="hieu-qua"
      className="scroll-mt-14 py-12 sm:py-20 lg:py-24 bg-[#0F291E] text-white relative overflow-hidden"
    >
      {/* Subtle Champagne Gold Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-[#D4A03E]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-10 w-80 h-80 rounded-full bg-[#991B1B]/20 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div className="space-y-2 max-w-xl">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#FDE68A]">
                03 · Tính tiết kiệm phí sàn (0% hoa hồng)
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight leading-tight text-white">
                Giữ lại ngay tiền phí sàn{' '}
                <span className="font-holiday-serif italic text-[#FDE68A]">mỗi tháng</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={onScrollToPricing}
              className="self-start lg:self-auto inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#FDE68A] hover:text-white transition-colors cursor-pointer"
            >
              <span>Xem chi tiết 4 gói giá</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* LEFT: Clean Interactive ROI Sliders + Golden Output */}
          <ScrollReveal variant="left" className="lg:col-span-7">
            <div className="h-full rounded-2xl bg-white/[0.06] backdrop-blur-sm border border-white/15 p-5 sm:p-7 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex items-center justify-between text-xs text-white/80">
                  <span className="inline-flex items-center gap-2 font-semibold text-white">
                    <Calculator className="w-4 h-4 text-[#FDE68A]" />
                    <span>Kéo theo số đơn shop bạn</span>
                  </span>
                  <span className="font-mono text-[#FDE68A]">Phí sàn TB ~10%</span>
                </div>

                {/* Slider 1 */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-white/75">Đơn bán / tháng</span>
                    <strong className="font-bold text-white tabular-nums">
                      {monthlyOrders} đơn
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={400}
                    step={10}
                    value={monthlyOrders}
                    onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                    aria-label="Số đơn hàng bán mỗi tháng"
                    className="w-full accent-[#FDE68A] cursor-pointer"
                  />
                </div>

                {/* Slider 2 */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-white/75">Giá trị / đơn</span>
                    <strong className="font-bold text-white tabular-nums">
                      {formatVND(avgOrderValue)}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={150000}
                    max={2000000}
                    step={50000}
                    value={avgOrderValue}
                    onChange={(e) => setAvgOrderValue(Number(e.target.value))}
                    aria-label="Giá trị trung bình mỗi đơn hàng"
                    className="w-full accent-[#FDE68A] cursor-pointer"
                  />
                </div>
              </div>

              {/* Output Strip */}
              <div className="rounded-xl bg-[#091B13] border border-[#D4A03E]/35 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="grid grid-cols-2 gap-4 tabular-nums">
                  <div>
                    <p className="text-[11px] text-white/65">Tiết kiệm / tháng</p>
                    <p className="text-xl sm:text-2xl font-extrabold text-[#FDE68A] mt-0.5">
                      +{formatVND(platformFeeSaved)}
                    </p>
                  </div>
                  <div className="border-l border-white/15 pl-4">
                    <p className="text-[11px] text-white/65">Lời ròng sau Pro</p>
                    <p className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                      +{formatVND(netGainAfterWebStore)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onSelectTrial}
                  className="btn-shine shrink-0 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FDE68A] hover:bg-[#FCD34D] text-[#141A17] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Nhận suất mở bán 50k</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* RIGHT: Ultra-Crisp 2x2 Early Access Trust Grid */}
          <ScrollReveal variant="right" delay={80} className="lg:col-span-5">
            <div className="h-full grid grid-cols-2 gap-3 sm:gap-4">
              {TRUST_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-white/[0.05] border border-white/12 p-4 sm:p-5 flex flex-col justify-between gap-3"
                  >
                    <span className="w-9 h-9 rounded-xl bg-[#FDE68A]/15 text-[#FDE68A] inline-flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-white leading-snug">{item.title}</h3>
                      <p className="mt-1 text-xs text-white/68 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
