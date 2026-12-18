import { ScrollReveal } from './ScrollReveal';

const STEPS = [
  { number: '01', title: 'Chọn mẫu & gửi ảnh', desc: 'Nhận bản demo gắn tên shop miễn phí.' },
  { number: '02', title: 'Cài đặt trọn gói', desc: 'Gắn tên miền, SSL, VietQR & Zalo.' },
  { number: '03', title: 'Bàn giao trong 48h', desc: 'Tự đăng ảnh & đổi giá trên điện thoại.' },
  { number: '04', title: 'Bảo hành qua Zalo', desc: 'Sao lưu mỗi ngày, hỗ trợ trực tiếp 1:1.' },
];

export function ProcessSteps() {
  return (
    <section
      id="quy-trinh"
      className="section-band-tinted scroll-mt-14 py-12 sm:py-20"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-12">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#991B1B] font-semibold">
                05 · Quy trình 48 giờ
              </p>
              <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#141A17] tracking-tight">
                4 bước nhận web{' '}
                <span className="font-holiday-serif italic holiday-text-gradient">
                  chìa khóa trao tay
                </span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5C6660] max-w-xs">
              Bạn chỉ cần gửi logo và vài ảnh hàng thật — mọi khâu kỹ thuật để Web Store lo.
            </p>
          </div>
        </ScrollReveal>

        {/* Open Minimalist Editorial Numbered Timeline (Zero Boxy White Cards) */}
        <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-6 left-0 right-0 h-px bg-gradient-to-r from-[#991B1B]/35 via-[#D4A03E]/60 to-[#14532D]/35"
          />

          {STEPS.map((step, idx) => (
            <ScrollReveal key={step.number} delay={idx * 65}>
              <div className="relative pt-1 sm:pt-2 space-y-2.5">
                <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-[#FBF9F5] border border-[#D4A03E]/60 font-holiday-serif italic text-lg sm:text-2xl font-bold text-[#991B1B] tabular-nums relative z-10">
                  {step.number}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-[#141A17] leading-snug pt-1">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-[13.5px] text-[#4A5550] leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
