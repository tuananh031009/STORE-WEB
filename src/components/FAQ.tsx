import { useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { CONTACT_CHANNELS } from './FloatingZaloButton';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Hạng Free và các hạng Pro / SVIP / SSVIP khác nhau gì?',
    answer:
      'Hạng Free (0đ) xem và chạy thử miễn phí 12 mẫu website đa ngành. Từ hạng Pro (149k/tháng · mở bán 50k tháng đầu), SVIP (249k/tháng) và SSVIP (Doanh Nghiệp) mở khóa thêm 2 mẫu thương hiệu cao cấp P6 (KOVA WEAR) & P7 (VERA LIVING), kết nối tên miền riêng và thanh toán linh hoạt qua Zalo hoặc chuyển khoản trực tiếp trên web.',
  },
  {
    question: 'Chỉ dùng điện thoại có tự quản lý web được không?',
    answer:
      'Hoàn toàn được. Chọn ảnh từ điện thoại hệ thống tự nén WebP nhẹ trong 30 giây, đổi giá và bật tắt hàng chỉ 1 chạm.',
  },
  {
    question: 'Có được xem bản chạy thử gắn tên shop trước khi chốt không?',
    answer:
      'Có. Gửi logo và vài ảnh hàng thật để nhận bản demo chạy thử trên điện thoại, ưng ý rồi mới thanh toán.',
  },
  {
    question: 'Sau này ngừng dùng thì tên miền và dữ liệu ra sao?',
    answer:
      'Tên miền đăng ký chính chủ shop và toàn bộ sản phẩm/đơn hàng xuất file Excel bất cứ lúc nào — không khóa dữ liệu.',
  },
  {
    question: 'Web cũ bị lỗi có nhận sửa lẻ không?',
    answer:
      'Có. Cứu hộ & sửa web cũ từ 300.000đ (sửa vỡ mobile, tăng tốc, gắn VietQR/Zalo), kiểm tra báo giá miễn phí.',
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="section-band-light scroll-mt-14 py-12 sm:py-20">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        {/* Distinct 2-Column Editorial FAQ Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Header + Direct Zalo Help */}
          <ScrollReveal className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#991B1B] font-semibold">
              07 · Giải đáp nhanh
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#141A17] tracking-tight leading-snug">
              Câu hỏi{' '}
              <span className="font-holiday-serif italic holiday-text-gradient">
                thường gặp
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#4A5550] leading-relaxed">
              Cần hỏi nhanh về mẫu web hoặc giá gói riêng cho doanh nghiệp?
            </p>
            <a
              href={CONTACT_CHANNELS.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0068FF] hover:bg-[#0052CC] text-white text-xs font-bold transition-colors shadow-xs"
            >
              <span>Nhắn Zalo {CONTACT_CHANNELS.phoneDisplay}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </ScrollReveal>

          {/* Right Crisp Accordion */}
          <ScrollReveal delay={60} className="lg:col-span-8">
            <div className="divide-y divide-[#EAE2D7] rounded-2xl bg-white border border-[#E5DDD2] overflow-hidden shadow-2xs">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={item.question}>
                    <button
                      type="button"
                      onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                      aria-expanded={isOpen}
                      className="w-full px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 hover:bg-[#FBF9F5] transition-colors cursor-pointer"
                    >
                      <span className="text-xs sm:text-[15px] font-bold text-[#141A17] leading-snug">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#8A837A] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#991B1B]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-4 sm:pb-5 text-xs sm:text-sm text-[#4A5550] leading-relaxed animate-panel-enter">
                        {item.answer}
                      </div>
                    )}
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
