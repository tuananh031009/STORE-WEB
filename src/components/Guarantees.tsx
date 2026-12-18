import { Globe2, FileSpreadsheet, Server, BadgeCheck } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

const GUARANTEES = [
  { icon: Globe2, title: 'Tên miền chính chủ', desc: 'Đứng tên shop 100%.' },
  { icon: FileSpreadsheet, title: 'Không khóa dữ liệu', desc: 'Xuất Excel bất cứ lúc nào.' },
  { icon: Server, title: 'Uptime ổn định 99.9%', desc: 'Sao lưu tự động mỗi ngày.' },
  { icon: BadgeCheck, title: 'Đúng gu mới thanh toán', desc: 'Xem demo thật trước khi chốt.' },
];

export function Guarantees() {
  return (
    <section id="cam-ket" className="bg-white border-y border-[#E5DDD2] scroll-mt-14">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-8">
        <ScrollReveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-[#E5DDD2]">
            {GUARANTEES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start sm:items-center gap-3 lg:px-6 first:lg:pl-0 last:lg:pr-0"
                >
                  <span className="w-9 h-9 rounded-xl bg-[#FDF6E7] border border-[#E5C687] text-[#991B1B] inline-flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-bold text-[#141A17] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-[#5C6660] mt-0.5 leading-snug">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
