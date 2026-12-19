import { useState } from 'react';
import { ChevronDown, ExternalLink } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { useSiteSettings } from '../config/siteConfig';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Hạng Free (0đ) và các hạng Pro / SVIP / SSVIP khác nhau gì?',
    answer:
      'Mọi khách hàng đều được chạy thử tương tác miễn phí toàn bộ 14 mẫu để kiểm tra giao diện thực tế. Hạng Free (0đ) dùng trực tiếp 3 mẫu cơ bản (F1 Portfolio, F2 Gia sư cơ bản, F3 Menu Cafe/Tiệm nhỏ) kèm chốt đơn Zalo. Từ hạng Pro (149k/tháng · Suất Shop Tiên Phong 50k tháng đầu) trở lên sẽ mở khóa trọn bộ 14 mẫu gồm 9 mẫu bán hàng Pro và 2 mẫu Flagship P6 (KOVA WEAR) & P7 (VERA LIVING), giỏ hàng, VietQR 0% phí sàn và tên miền riêng.',
  },
  {
    question: 'Thanh toán qua VietQR có tự động trừ tiền hàng tháng không?',
    answer:
      'Không. Web Store thanh toán thủ công từng kỳ qua VietQR — không lưu thẻ, không tự động trừ tiền. Ngoài ra bạn được hoàn tiền 100% trong 7 ngày nếu có lỗi kỹ thuật từ phía Web Store.',
  },
  {
    question: 'Gói 1 năm tặng tên miền .com thì năm thứ 2 gia hạn thế nào?',
    answer:
      'Gói Pro 1 năm (1.490.000đ) tặng miễn phí tên miền .com cho năm đầu tiên, đứng tên chính chủ shop. Từ năm thứ 2, tên miền gia hạn theo biểu phí gốc của nhà cung cấp tên miền (không thu phụ phí ẩn).',
  },
  {
    question: 'Chỉ dùng điện thoại có tự quản lý web & nhập sản phẩm nhanh được không?',
    answer:
      'Hoàn toàn được. Bạn có thể đăng từng món bằng điện thoại (hệ thống tự nén ảnh WebP siêu nhẹ), hoặc dán nguyên bảng giá Zalo/Excel để AI tự động tách thành danh sách sản phẩm hàng loạt chỉ trong vài giây.',
  },
  {
    question: 'Sau này ngừng dùng thì tên miền và dữ liệu sản phẩm ra sao?',
    answer:
      'Tên miền đăng ký chính chủ shop và toàn bộ sản phẩm/đơn hàng xuất file Excel bất cứ lúc nào — tuyệt đối không khóa dữ liệu.',
  },
];

export function FAQ() {
  const { brand } = useSiteSettings();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="section-band-light scroll-mt-14 py-12 sm:py-20">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        {/* Distinct 2-Column Editorial FAQ Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Header + Direct Zalo Help */}
          <ScrollReveal className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#14532D] font-semibold">
              07 · Giải đáp nhanh
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#141A17] tracking-tight leading-snug">
              Câu hỏi{' '}
              <span className="font-holiday-serif italic holiday-text-gradient">
                thường gặp
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[#4A5550] leading-relaxed">
              Cần hỏi nhanh về mẫu web, tên miền riêng hoặc gói AI Chatbot cho doanh nghiệp?
            </p>
            <a
              href={brand.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0068FF] hover:bg-[#0052CC] text-white text-xs font-bold transition-colors shadow-xs"
            >
              <span>Nhắn Zalo {brand.hotlineDisplay}</span>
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
                          isOpen ? 'rotate-180 text-[#14532D]' : ''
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
