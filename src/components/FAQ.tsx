import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { SectionHeader } from './SectionHeader';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Gói Khởi Đầu 0đ và Gói Tiêu Chuẩn (Pro) 149K khác nhau như thế nào?',
    answer:
      'Gói Khởi Đầu (0đ) giúp bạn trải nghiệm thực tế bộ sưu tập mẫu Miễn phí trên đường dẫn phụ tenshop.webdepshop.vn kèm hướng dẫn tự vận hành và chốt tư vấn qua Zalo. Gói Tiêu Chuẩn Pro từ 149K/tháng (ưu đãi 10 suất đầu 50.000đ tháng đầu; tiết kiệm hơn khi chọn 6 tháng hoặc 1 năm tặng tên miền .com) mở khóa toàn bộ kho mẫu chuyên ngành, tích hợp Database lưu trữ sản phẩm & đơn hàng, giỏ hàng không cần đăng nhập và VietQR tự động.',
  },
  {
    question: 'Tôi không rành công nghệ, chỉ dùng điện thoại có tự quản lý web được không?',
    answer:
      'Hoàn toàn được. Bạn chỉ cần chọn ảnh sản phẩm từ thư viện điện thoại và nhập giá — hệ thống tự động nén ảnh WebP siêu nhẹ để lên kệ trong 30 giây, đổi giá và bật tắt tồn kho chỉ với 1 chạm mà không cần mở máy tính.',
  },
  {
    question: 'Tôi có được kiểm tra web gắn tên shop mình trước khi chốt không?',
    answer:
      'Có. Bạn gửi logo cùng vài ảnh sản phẩm thật để đội ngũ dựng bản chạy thử hoàn chỉnh cho riêng shop bạn. Bạn tự kiểm tra trực tiếp trên điện thoại, thấy đúng gu thẩm mỹ và ưng ý rồi mới chốt.',
  },
  {
    question: 'Nếu sau này không dùng nữa thì tên miền và dữ liệu sản phẩm ra sao?',
    answer:
      'Tên miền đăng ký đứng tên chính chủ shop nên bạn toàn quyền giữ và chuyển đi bất cứ đâu. Toàn bộ sản phẩm, mô tả và hình ảnh đều xuất ra file Excel bất cứ lúc nào — tuyệt đối không khóa tài sản.',
  },
  {
    question: 'Web cũ của tôi đang bị lỗi, có hỗ trợ sửa lẻ không?',
    answer:
      'Có. Dịch vụ Cứu Hộ & Sửa Web Cũ chỉ từ 300.000đ/đầu việc, giúp sửa lỗi vỡ giao diện điện thoại, tăng tốc tải trang và gắn VietQR/Zalo. Kỹ thuật kiểm tra và báo giá miễn phí trước khi làm.',
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggleIndex = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section id="faq" className="section-band-tinted scroll-mt-14 py-11 sm:py-24 lg:py-32">
      <div className="max-w-4xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SectionHeader
            index="07"
            label="Giải đáp nhanh"
            title="Câu hỏi thường gặp"
            description="Những băn khoăn phổ biến nhất về gói dùng thử 0đ, gói Pro 149k, quản lý trên điện thoại và quyền sở hữu web."
            align="center"
          />
        </ScrollReveal>

        <ScrollReveal delay={70}>
          <div className="mt-5 sm:mt-14 divide-y divide-[#EAE2D7] rounded-2xl bg-white/95 border border-[#E5DDD2] backdrop-blur-md overflow-hidden shadow-[0_14px_38px_-22px_rgba(15,41,30,0.12)]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    onClick={() => toggleIndex(idx)}
                    aria-expanded={isOpen}
                    className="w-full px-4 sm:px-8 py-3.5 sm:py-6 text-left flex items-center justify-between gap-3 sm:gap-5 hover:bg-[#FBF9F5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#991B1B]"
                  >
                    <span className="text-xs sm:text-base font-semibold text-[#141A17] leading-[1.55] sm:leading-[1.6]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 sm:w-5 sm:h-5 text-[#8A837A] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#991B1B]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-8 pb-4 sm:pb-6 text-xs sm:text-[15px] text-[#4A5550] leading-[1.7] sm:leading-[1.8]">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
