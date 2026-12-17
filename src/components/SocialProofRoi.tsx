import { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  ShieldCheck,
  RefreshCcw,
  Database,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { formatVND } from '../data/templates';
import { ScrollReveal } from './ScrollReveal';
import { SectionHeader } from './SectionHeader';

interface SocialProofRoiProps {
  onSelectTrial: () => void;
  onScrollToPricing: () => void;
}

const EARLY_ACCESS_COMMITMENTS = [
  {
    icon: Sparkles,
    title: 'Trải nghiệm 0đ trước khi đầu tư',
    desc: 'Được dựng giao diện mẫu và hướng dẫn vận hành thực tế trước khi nâng cấp.',
  },
  {
    icon: RefreshCcw,
    title: 'Hoàn tiền 100% trong 7 ngày',
    desc: 'Nâng cấp gói trả phí nếu không hài lòng, nhắn Zalo hoàn đủ tiền không hỏi lý do.',
  },
  {
    icon: Database,
    title: 'Không khóa dữ liệu (No Lock-in)',
    desc: 'Toàn quyền xuất danh sách sản phẩm & đơn hàng ra file Excel/CSV bất cứ lúc nào.',
  },
  {
    icon: MessageCircle,
    title: 'Hỗ trợ kỹ thuật trực tiếp 1:1 qua Zalo',
    desc: 'Trao đổi thẳng với đội ngũ kỹ thuật, xử lý nhanh không chờ ticket.',
  },
] as const;

export function SocialProofRoi({ onSelectTrial, onScrollToPricing }: SocialProofRoiProps) {
  const [monthlyOrders, setMonthlyOrders] = useState<number>(80);
  const [avgOrderValue, setAvgOrderValue] = useState<number>(350000);

  const monthlyRevenue = monthlyOrders * avgOrderValue;
  const platformFeeSaved = Math.round(monthlyRevenue * 0.1); // 10% average marketplace commission + service fee
  const netGainAfterWebStore = Math.max(0, platformFeeSaved - 149000);

  return (
    <section
      id="hieu-qua"
      className="section-band-light scroll-mt-14 py-11 sm:py-24 lg:py-32"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SectionHeader
            index="03"
            label="Tính tiết kiệm & Minh bạch"
            title={
              <>
                Tính ngay tiền phí sàn bạn{' '}
                <span className="holiday-text-gradient font-holiday-serif italic">
                  giữ lại mỗi tháng
                </span>
              </>
            }
            description="Kéo thanh trượt theo số đơn thực tế của shop để thấy rõ lợi nhuận giữ lại khi khách quen đặt trực tiếp qua web riêng — đi kèm 4 cam kết minh bạch cho nhóm shop mở bán đầu tiên."
          />
        </ScrollReveal>

        <div className="mt-6 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-7 items-stretch">
          {/* LEFT: Interactive ROI Fee-Savings Calculator */}
          <ScrollReveal variant="left" delay={40} className="lg:col-span-7">
            <div className="h-full p-[1.5px] rounded-2xl holiday-border-gradient shadow-[0_22px_54px_-26px_rgba(153,27,27,0.28)]">
              <div className="h-full rounded-[14.5px] bg-white p-4 sm:p-8 flex flex-col justify-between gap-5">
                <div className="space-y-4 sm:space-y-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#141A17]">
                      <Calculator className="w-4 h-4 text-[#991B1B]" />
                      <span>Bảng tính lợi nhuận giữ lại (0% phí sàn)</span>
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-[#991B1B] tabular-nums">
                      Phí sàn TB ~10%
                    </span>
                  </div>

                  {/* Slider 1: Orders / month */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-[#4A5550] font-medium">Số đơn bán mỗi tháng</span>
                      <strong className="font-bold text-[#141A17] tabular-nums">
                        {monthlyOrders} đơn / tháng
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
                      className="w-full accent-[#991B1B] cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-[#7D857E] font-mono tabular-nums">
                      <span>20 đơn</span>
                      <span>150 đơn</span>
                      <span>400 đơn</span>
                    </div>
                  </div>

                  {/* Slider 2: Average Order Value */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-[#4A5550] font-medium">Giá trị trung bình 1 đơn</span>
                      <strong className="font-bold text-[#141A17] tabular-nums">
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
                      className="w-full accent-[#991B1B] cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] text-[#7D857E] font-mono tabular-nums">
                      <span>150k</span>
                      <span>1 triệu</span>
                      <span>2 triệu</span>
                    </div>
                  </div>
                </div>

                {/* Live Calculated Output Card in Deep Evergreen */}
                <div className="rounded-xl bg-gradient-to-br from-[#0D241B] via-[#123124] to-[#271112] border border-[#D4A03E]/30 text-white p-4 sm:p-5 space-y-3.5">
                  <div className="grid grid-cols-2 gap-3 tabular-nums">
                    <div>
                      <p className="text-[11px] text-[#C8D2CB]">Phí sàn tiết kiệm / tháng</p>
                      <p className="mt-1 text-lg sm:text-2xl font-extrabold text-[#FDE68A]">
                        +{formatVND(platformFeeSaved)}
                      </p>
                    </div>
                    <div className="border-l border-white/15 pl-3">
                      <p className="text-[11px] text-[#C8D2CB]">Lời thêm sau gói Pro 149k</p>
                      <p className="mt-1 text-lg sm:text-2xl font-extrabold text-white">
                        +{formatVND(netGainAfterWebStore)}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <p className="text-[11px] sm:text-xs text-[#D7D2C8] leading-snug">
                      Chỉ cần <strong className="text-white">3–5 đơn quen</strong> đặt qua web riêng
                      mỗi tháng là đã hoàn vốn hoàn toàn chi phí web.
                    </p>
                    <button
                      type="button"
                      onClick={onSelectTrial}
                      className="btn-shine shrink-0 min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FDE68A] hover:bg-[#FCD34D] text-[#141A17] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Nhận ưu đãi mở bán 50k</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* RIGHT: 4 Transparent Early Access Commitments (Replaces Fake Reviews) */}
          <ScrollReveal variant="right" delay={110} className="lg:col-span-5">
            <div className="surface-card h-full rounded-2xl p-4 sm:p-7 flex flex-col justify-between gap-4">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#991B1B]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Early Access</span>
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[#141A17] leading-snug">
                      4 Cam Kết Minh Bạch Khi Mở Bán
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-[#FDF6E7] border border-[#E5C687] text-[10px] font-bold text-[#7C2D12] whitespace-nowrap shrink-0">
                    10 suất đầu
                  </span>
                </div>

                <div className="space-y-2.5">
                  {EARLY_ACCESS_COMMITMENTS.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="rounded-xl bg-[#FBF9F5] border border-[#E5DDD2] p-3 flex items-start gap-3"
                      >
                        <span className="w-8 h-8 rounded-lg bg-[#0F291E] text-[#FDE68A] inline-flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-[13px] font-bold text-[#141A17] leading-snug">
                            <span className="font-mono text-[#991B1B] mr-1">0{idx + 1}.</span>
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-[11px] sm:text-xs text-[#4A5550] leading-[1.55]">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[#EAE2D7] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <p className="text-xs font-semibold text-[#14532D] leading-snug">
                  Đang mở 10 suất trải nghiệm gói Pro tháng đầu chỉ{' '}
                  <span className="text-[#991B1B] font-extrabold tabular-nums">50.000đ</span>
                </p>
                <button
                  type="button"
                  onClick={onScrollToPricing}
                  className="shrink-0 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Xem bảng giá</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#FDE68A]" />
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
