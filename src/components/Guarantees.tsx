import { Globe2, FileSpreadsheet, Server, BadgeCheck } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { SectionHeader } from './SectionHeader';

const GUARANTEES = [
  {
    icon: Globe2,
    title: 'Tên miền đứng tên shop',
    description: 'Đăng ký chính chủ bằng thông tin của bạn, không giữ làm con tin.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Không khóa dữ liệu',
    description: 'Xuất toàn bộ sản phẩm ra file Excel bất cứ lúc nào cần.',
  },
  {
    icon: Server,
    title: 'Hạ tầng ổn định 99.9%',
    description: 'Sao lưu mỗi ngày, chạy mượt khi livestream hoặc chạy quảng cáo.',
  },
  {
    icon: BadgeCheck,
    title: 'Đúng gu mới thanh toán',
    description: 'Kiểm tra và chạy thử web gắn tên, sản phẩm thật của shop trước khi chốt.',
  },
];

export function Guarantees() {
  return (
    <section id="cam-ket" className="section-band-light scroll-mt-14 py-11 sm:py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SectionHeader
            index="✓"
            label="Cam kết an tâm"
            title="Chủ shop làm chủ hoàn toàn tài sản"
            description="Mọi điều khoản về tên miền, dữ liệu sản phẩm và vận hành đều minh bạch ngay từ ngày đầu hợp tác."
          />
        </ScrollReveal>

        {/* 2x2 Compact Grid on Mobile -> 4-Column Grid on Desktop */}
        <div className="mt-5 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
          {GUARANTEES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal key={item.title} delay={idx * 60}>
                <div className="surface-card h-full rounded-xl sm:rounded-2xl p-3.5 sm:p-7 flex flex-col justify-between">
                  <div>
                    <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-lg sm:rounded-xl bg-[#FDF6E7] border border-[#E5C687] text-[#991B1B] inline-flex items-center justify-center">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={1.85} />
                    </span>
                    <h3 className="mt-3 sm:mt-5 text-xs sm:text-[17px] font-bold text-[#141A17] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 sm:mt-3 text-[11px] sm:text-sm text-[#4A5550] leading-[1.55] sm:leading-[1.75]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
