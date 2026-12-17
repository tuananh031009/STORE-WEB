import { MousePointerClick, Settings2, Smartphone, ShieldCheck } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { SectionHeader } from './SectionHeader';

const STEPS = [
  {
    number: '01',
    icon: MousePointerClick,
    title: 'Chọn mẫu & Gửi logo',
    description: 'Gửi logo cùng 5 ảnh sản phẩm thật để nhận bản demo chạy thử đúng gu miễn phí.',
  },
  {
    number: '02',
    icon: Settings2,
    title: 'Cài đặt trọn gói A–Z',
    description: 'Đăng ký tên miền riêng, cấu hình server tốc độ cao và nhập sẵn sản phẩm mẫu.',
  },
  {
    number: '03',
    icon: Smartphone,
    title: 'Bàn giao trong 48h',
    description: 'Nhận tài khoản quản trị ngay trên điện thoại — đăng ảnh tự nén siêu nhẹ, đổi giá 1 chạm.',
  },
  {
    number: '04',
    icon: ShieldCheck,
    title: 'Bảo hành qua Zalo',
    description: 'Sao lưu dữ liệu mỗi ngày và hỗ trợ kỹ thuật trực tiếp suốt thời gian sử dụng.',
  },
];

export function ProcessSteps() {
  return (
    <section
      id="quy-trinh"
      className="section-band-tinted scroll-mt-14 py-11 sm:py-24 lg:py-32"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SectionHeader
            index="06"
            label="Quy trình triển khai"
            title="Chìa khóa trao tay trong 48 giờ"
            description="Quy trình 4 bước gọn nhẹ — chủ shop chỉ cần chọn mẫu và gửi hình sản phẩm, toàn bộ khâu kỹ thuật để Web Store lo."
          />
        </ScrollReveal>

        {/* Compact Single-Card Timeline on Mobile */}
        <ScrollReveal delay={60}>
          <div className="mt-5 md:hidden rounded-2xl bg-white/95 border border-[#E5DDD2] divide-y divide-[#F0E9DF] overflow-hidden shadow-xs">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="px-3.5 py-3 flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#0F291E] text-[#FDE68A] inline-flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-3.5 h-3.5" strokeWidth={2} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-bold text-[#141A17] leading-snug">{step.title}</h3>
                      <span className="text-[10px] font-mono font-semibold text-[#991B1B] tabular-nums shrink-0">
                        B{step.number}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#4A5550] leading-[1.55]">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Desktop 4 Steps Grid with Brushed Gold & Crimson Connector Line */}
        <div className="mt-12 sm:mt-14 hidden md:block relative">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-12 left-[8%] right-[8%] h-[2px] bg-gradient-to-r from-[#991B1B]/45 via-[#D4A03E]/65 to-[#14532D]/45"
          />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <ScrollReveal key={step.number} delay={idx * 80}>
                  <div className="surface-card relative h-full rounded-2xl p-7 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className="w-11 h-11 rounded-xl bg-[#0F291E] text-[#FDE68A] border border-[#D4A03E]/35 inline-flex items-center justify-center shrink-0 shadow-[0_10px_24px_-8px_rgba(15,41,30,0.4)]">
                          <Icon className="w-5 h-5" strokeWidth={1.9} />
                        </span>
                        <span className="text-xs font-mono font-semibold tracking-[0.06em] text-[#991B1B] tabular-nums">
                          BƯỚC {step.number}
                        </span>
                      </div>

                      <h3 className="mt-6 text-lg font-bold text-[#141A17] leading-snug">
                        {step.title}
                      </h3>
                      <p className="mt-3 text-sm text-[#4A5550] leading-[1.75]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
