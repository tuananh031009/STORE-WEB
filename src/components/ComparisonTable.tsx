import { useState } from 'react';
import { Check, Minus, X } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { SectionHeader } from './SectionHeader';

interface ComparisonRow {
  criterion: string;
  shortCriterion: string;
  webStore: string;
  bigPlatform: string;
  cheapFreelance: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    criterion: 'Tổng chi phí bắt đầu (gồm giao diện đẹp & cài đặt)',
    shortCriterion: 'Chi phí bắt đầu',
    webStore: 'Từ 0đ dùng thử / Gói Pro 149k/tháng (Mở bán 50k)',
    bigPlatform: '8 – 10 triệu/năm',
    cheapFreelance: '1,5 – 3 triệu (dễ phát sinh)',
  },
  {
    criterion: 'Thẩm mỹ giao diện trên điện thoại',
    shortCriterion: 'Giao diện điện thoại',
    webStore: 'Chuẩn Brand, gọn đẹp',
    bigPlatform: 'Mẫu phổ thông hay trùng',
    cheapFreelance: 'Cũ kỹ, dễ vỡ bố cục',
  },
  {
    criterion: 'Công sức thiết lập ban đầu',
    shortCriterion: 'Thiết lập ban đầu',
    webStore: 'Hỗ trợ dựng giao diện & hướng dẫn vận hành (Trọn gói A–Z từ gói Chuyên Ngành)',
    bigPlatform: 'Tự cài đặt & tự thiết kế',
    cheapFreelance: 'Thường bàn giao web trống',
  },
  {
    criterion: 'Tính năng theo ngách (Sỉ, IMEI, VietQR)',
    shortCriterion: 'Tính năng bán hàng',
    webStore: 'Tích hợp sẵn đúng ngành',
    bigPlatform: 'Phải mua thêm nhiều app',
    cheapFreelance: 'Thu phí lập trình rất cao',
  },
  {
    criterion: 'Bảo hành & Hỗ trợ kỹ thuật',
    shortCriterion: 'Hỗ trợ kỹ thuật',
    webStore: 'Trực tiếp 1:1 qua Zalo (phản hồi nhanh trong ngày)',
    bigPlatform: 'Gửi ticket chờ phản hồi',
    cheapFreelance: 'Khó liên hệ sau bàn giao',
  },
];

export function ComparisonTable() {
  const [mobileCompetitor, setMobileCompetitor] = useState<'bigPlatform' | 'cheapFreelance'>(
    'bigPlatform',
  );

  return (
    <section id="so-sanh" className="section-band-tinted scroll-mt-14 py-11 sm:py-24 lg:py-32">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SectionHeader
            index="04"
            label="So sánh minh bạch"
            title="Đừng trả tiền cho thứ bạn không dùng"
            description="Đối chiếu rõ chi phí thực tế trước khi xem bảng giá — vì sao chủ shop chọn Web Store thay vì trả 8–10 triệu/năm hoặc thuê web giá rẻ dễ vỡ khung."
          />
        </ScrollReveal>

        {/* Desktop Crisp Snow Table */}
        <ScrollReveal delay={80}>
          <div className="mt-10 sm:mt-14 hidden md:block rounded-2xl border border-[#E5DDD2] overflow-hidden bg-white/95 backdrop-blur-md shadow-[0_14px_38px_-22px_rgba(15,41,30,0.12)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5DDD2]">
                  <th className="py-6 px-7 text-xs font-semibold uppercase tracking-[0.08em] text-[#5C6661] w-[26%] bg-[#FBF9F5]">
                    Tiêu chí đánh giá
                  </th>
                  <th className="py-6 px-7 w-[26%] bg-[#FDF6E7] border-x border-[#E5C687]/70">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[#141A17]">Web Store (Trọn gói)</span>
                      <span className="text-[11px] font-semibold text-[#991B1B] bg-white px-2 py-0.5 rounded-md border border-[#E5C687] whitespace-nowrap">
                        Khuyên dùng
                      </span>
                    </div>
                  </th>
                  <th className="py-6 px-7 text-sm font-semibold text-[#4A5550] w-[24%] bg-[#FBF9F5]">
                    Nền tảng đa kênh lớn
                  </th>
                  <th className="py-6 px-7 text-sm font-semibold text-[#4A5550] w-[24%] bg-[#FBF9F5]">
                    Web giá rẻ làm tự do
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE2D7] text-sm">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterion} className="hover:bg-[#FBF9F5]/70 transition-colors">
                    <td className="py-5 px-7 font-semibold text-[#141A17] leading-[1.65]">
                      {row.criterion}
                    </td>
                    <td className="py-5 px-7 bg-[#FDF6E7]/45 border-x border-[#E5C687]/50">
                      <div className="flex items-start gap-3">
                        <Check
                          className="w-4 h-4 text-[#14532D] shrink-0 mt-1"
                          strokeWidth={2.5}
                        />
                        <span className="font-semibold text-[#141A17] tabular-nums leading-[1.65]">
                          {row.webStore}
                        </span>
                      </div>
                    </td>
                    <td className="py-5 px-7 text-[#4A5550]">
                      <div className="flex items-start gap-3">
                        <Minus className="w-4 h-4 text-[#9A9288] shrink-0 mt-1" />
                        <span className="tabular-nums leading-[1.65]">{row.bigPlatform}</span>
                      </div>
                    </td>
                    <td className="py-5 px-7 text-[#4A5550]">
                      <div className="flex items-start gap-3">
                        <X className="w-4 h-4 text-[#9A9288] shrink-0 mt-1" />
                        <span className="tabular-nums leading-[1.65]">{row.cheapFreelance}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollReveal>

        {/* MOBILE: Compact Single Interactive Side-by-Side Comparison Card */}
        <div className="mt-5 md:hidden space-y-3">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-white border border-[#E5DDD2] shadow-2xs">
            <button
              type="button"
              onClick={() => setMobileCompetitor('bigPlatform')}
              className={`py-2 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mobileCompetitor === 'bigPlatform'
                  ? 'bg-[#0F291E] text-[#FDE68A] shadow-xs'
                  : 'text-[#4A5550]'
              }`}
            >
              vs Nền tảng lớn
            </button>
            <button
              type="button"
              onClick={() => setMobileCompetitor('cheapFreelance')}
              className={`py-2 px-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mobileCompetitor === 'cheapFreelance'
                  ? 'bg-[#0F291E] text-[#FDE68A] shadow-xs'
                  : 'text-[#4A5550]'
              }`}
            >
              vs Web làm tự do
            </button>
          </div>

          <div
            key={mobileCompetitor}
            className="animate-panel-enter rounded-2xl border border-[#E5DDD2] bg-white overflow-hidden shadow-xs"
          >
            <div className="grid grid-cols-2 border-b border-[#E5DDD2] text-[11px] font-bold">
              <div className="px-3 py-2.5 bg-[#FDF6E7] text-[#7C2D12] border-r border-[#E5C687]/70">
                Web Store (Trọn gói)
              </div>
              <div className="px-3 py-2.5 bg-[#FBF9F5] text-[#5C6661]">
                {mobileCompetitor === 'bigPlatform' ? 'Nền tảng đa kênh lớn' : 'Web giá rẻ tự do'}
              </div>
            </div>

            <div className="divide-y divide-[#F0E9DF]">
              {COMPARISON_ROWS.map((row) => (
                <div key={row.criterion}>
                  <div className="px-3 pt-2.5 pb-1 text-[11px] font-bold text-[#5C6661] bg-[#FBF9F5]/70">
                    {row.shortCriterion}
                  </div>
                  <div className="grid grid-cols-2 text-xs">
                    <div className="px-3 py-2 bg-[#FDF6E7]/40 border-r border-[#E5C687]/40 flex items-start gap-1.5 font-semibold text-[#141A17] leading-snug">
                      <Check className="w-3.5 h-3.5 text-[#14532D] shrink-0 mt-0.5" strokeWidth={2.5} />
                      <span>{row.webStore}</span>
                    </div>
                    <div className="px-3 py-2 text-[#4A5550] flex items-start gap-1.5 leading-snug">
                      {mobileCompetitor === 'bigPlatform' ? (
                        <Minus className="w-3.5 h-3.5 text-[#9A9288] shrink-0 mt-0.5" />
                      ) : (
                        <X className="w-3.5 h-3.5 text-[#9A9288] shrink-0 mt-0.5" />
                      )}
                      <span>
                        {mobileCompetitor === 'bigPlatform' ? row.bigPlatform : row.cheapFreelance}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
