import { useState, type RefObject } from 'react';
import {
  ArrowRight,
  BellRing,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Lock,
  PieChart,
  QrCode,
  Receipt,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { formatVND, IMAGES, type StoreTemplate } from '../../data/templates';
import { SafeImage } from '../SafeImage';
import { PreviewScrollReveal, usePreviewScrollProgress } from './PreviewScrollReveal';

interface AppShowcasePreviewProps {
  template: StoreTemplate;
  isMobileView: boolean;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  onShowToast: (msg: string) => void;
}

const MONTHLY_EXPENSES = {
  'Tháng 10': {
    total: 9450000,
    saved: 4200000,
    rows: [
      { label: 'Ăn uống & Cà phê', amount: 3420000, pct: 36, color: 'bg-[#2563EB]' },
      { label: 'Nhà cửa & Điện nước', amount: 2800000, pct: 30, color: 'bg-[#06B6D4]' },
      { label: 'Mua sắm & Di chuyển', amount: 2150000, pct: 23, color: 'bg-[#F97316]' },
      { label: 'Học tập & Sức khỏe', amount: 1080000, pct: 11, color: 'bg-[#10B981]' },
    ],
  },
  'Tháng 11': {
    total: 8620000,
    saved: 5150000,
    rows: [
      { label: 'Ăn uống & Cà phê', amount: 2980000, pct: 35, color: 'bg-[#2563EB]' },
      { label: 'Nhà cửa & Điện nước', amount: 2750000, pct: 32, color: 'bg-[#06B6D4]' },
      { label: 'Mua sắm & Di chuyển', amount: 1790000, pct: 21, color: 'bg-[#F97316]' },
      { label: 'Học tập & Sức khỏe', amount: 1100000, pct: 12, color: 'bg-[#10B981]' },
    ],
  },
  'Tháng 12': {
    total: 7890000,
    saved: 6100000,
    rows: [
      { label: 'Ăn uống & Cà phê', amount: 2650000, pct: 34, color: 'bg-[#2563EB]' },
      { label: 'Nhà cửa & Điện nước', amount: 2690000, pct: 34, color: 'bg-[#06B6D4]' },
      { label: 'Mua sắm & Di chuyển', amount: 1450000, pct: 18, color: 'bg-[#F97316]' },
      { label: 'Học tập & Sức khỏe', amount: 1100000, pct: 14, color: 'bg-[#10B981]' },
    ],
  },
} as const;

const APP_CAROUSEL_SCREENS = [
  {
    id: 'cashflow',
    kicker: 'BÁO CÁO TRỰC QUAN',
    title: 'Biểu đồ dòng tiền thu — chi rõ ràng từng ngày',
    desc: 'Nhìn ngay khoản nào đang ngốn nhiều ngân sách nhất và so sánh trực tiếp với tháng trước mà không cần nhập Excel.',
    accent: 'from-[#EFF6FF] to-[#ECFEFF]',
    badgeColor: 'text-[#2563EB]',
    highlights: [
      'Tự động phân loại hơn 40 danh mục phổ biến tại Việt Nam',
      'Xuất báo cáo PDF / Excel chỉ với 1 chạm',
      'Đồng bộ tức thì giữa iPhone, Android và máy tính',
    ],
    previewMetricLabel: 'Tiết kiệm tăng thêm',
    previewMetricValue: '+24,6% so với tháng trước',
    bars: [42, 65, 52, 78, 60, 88, 72],
  },
  {
    id: 'group-split',
    kicker: 'CHIA TIỀN NHÓM BẠN',
    title: 'Đi ăn, du lịch nhóm — chia bill xong trong 5 giây',
    desc: 'Chụp hóa đơn bàn ăn, chọn người tham gia, ứng dụng tự tính chính xác từng người và tạo sẵn mã VietQR để chuyển ngay.',
    accent: 'from-[#FFF7ED] to-[#FEF3C7]/40',
    badgeColor: 'text-[#EA580C]',
    highlights: [
      'Chia đều hoặc chia theo từng món riêng từng người',
      'Tạo mã VietQR cá nhân hóa gửi thẳng vào nhóm Zalo',
      'Tự động đánh dấu ai đã thanh toán, không ngại nhắc nợ',
    ],
    previewMetricLabel: 'Nhóm Đà Lạt 4 người',
    previewMetricValue: '4 / 4 thành viên đã tất toán',
    bars: [85, 92, 74, 100, 68, 95, 100],
  },
  {
    id: 'alerts',
    kicker: 'CẢNH BÁO NGÂN SÁCH',
    title: 'Nhắc nhẹ đúng lúc trước khi vượt hạn mức tháng',
    desc: 'Đặt trần chi tiêu cho từng danh mục như Cà phê, Mua sắm online. Khi chạm mốc 80%, FinFlow sẽ gửi nhắc nhở nhẹ nhàng.',
    accent: 'from-[#ECFDF5] to-[#F0FDFA]',
    badgeColor: 'text-[#059669]',
    highlights: [
      'Nhắc lịch đóng tiền điện, nước, thẻ tín dụng trước 3 ngày',
      'Gợi ý số tiền nên tiêu tối đa mỗi ngày còn lại trong tháng',
      'Bảo mật FaceID & mã hóa dữ liệu 256-bit chuẩn ngân hàng',
    ],
    previewMetricLabel: 'Ngân sách ăn uống tuần này',
    previewMetricValue: 'Còn dư 680.000đ · An toàn',
    bars: [30, 48, 55, 62, 70, 64, 58],
  },
] as const;

export function AppShowcasePreview({
  template,
  isMobileView,
  scrollContainerRef,
  onShowToast,
}: AppShowcasePreviewProps) {
  const scrollProgress = usePreviewScrollProgress(scrollContainerRef);
  const [phoneTab, setPhoneTab] = useState<'overview' | 'goals' | 'insights'>('overview');
  const [selectedMonth, setSelectedMonth] =
    useState<keyof typeof MONTHLY_EXPENSES>('Tháng 12');
  const [monthlySave, setMonthlySave] = useState<number>(5000000);
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [downloadModal, setDownloadModal] = useState<'ios' | 'android' | null>(null);

  const monthData = MONTHLY_EXPENSES[selectedMonth];
  const activeScreen = APP_CAROUSEL_SCREENS[carouselIdx] ?? APP_CAROUSEL_SCREENS[0];
  const yearlyTotal = Math.round(monthlySave * 12 * 1.06);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-white text-[#0F172A] min-h-full selection:bg-blue-100 selection:text-blue-900">
      {/* Bright Modern App Navbar + Scroll Progress Bar */}
      <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-7 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] text-white inline-flex items-center justify-center shadow-sm">
              <Wallet className="w-4 h-4" />
            </span>
            <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#0F172A]">
              Fin<span className="text-[#2563EB]">Flow</span>
            </span>
          </div>

          {!isMobileView && (
            <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
              <button
                type="button"
                onClick={() => scrollToSection('p5-features')}
                className="hover:text-[#2563EB] transition-colors cursor-pointer"
              >
                Tính năng
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('p5-savings')}
                className="hover:text-[#2563EB] transition-colors cursor-pointer"
              >
                Hũ tiết kiệm
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('p5-screens')}
                className="hover:text-[#2563EB] transition-colors cursor-pointer"
              >
                Giao diện App
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('p5-pricing')}
                className="hover:text-[#2563EB] transition-colors cursor-pointer"
              >
                Gói sử dụng
              </button>
            </nav>
          )}

          <button
            type="button"
            onClick={() => setDownloadModal('ios')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 text-xs font-bold shadow-sm transition-colors cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải App 0đ</span>
          </button>
        </div>

        {/* Smooth Top Scroll Progress Indicator */}
        <div className="h-[2.5px] w-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#F97316] transition-[width] duration-100 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </header>

      {/* BRIGHT TWO-SIDED HERO: LEFT COPY + RIGHT INTERACTIVE LIVE PHONE APP */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#F0F7FF] via-white to-[#ECFEFF] border-b border-slate-100">
        <div
          className={`max-w-6xl mx-auto px-4 sm:px-7 ${
            isMobileView ? 'py-7 space-y-7' : 'py-12 lg:py-16 grid grid-cols-12 gap-10 items-center'
          }`}
        >
          {/* Left Side */}
          <div className={isMobileView ? 'space-y-4' : 'col-span-6 space-y-5'}>
            <p className="text-xs font-semibold text-[#2563EB] flex items-center gap-2">
              <span>Ứng dụng Tài chính Cá nhân #1</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                4.9 / 5.0
              </span>
            </p>

            <h1
              className={`font-extrabold tracking-tight text-[#0F172A] leading-[1.1] text-balance ${
                isMobileView ? 'text-2xl' : 'text-4xl lg:text-[46px]'
              }`}
            >
              Kiểm soát mọi khoản chi{' '}
              <span className="bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#0EA5E9] bg-clip-text text-transparent">
                chỉ trong 3 giây mỗi ngày.
              </span>
            </h1>

            <p className="text-xs sm:text-base text-slate-600 leading-relaxed max-w-lg">
              Quét hóa đơn tự động, chia hũ tiết kiệm thông minh và chia bill nhóm bạn bằng VietQR.
              Giao diện tiếng Việt siêu gọn nhẹ cho cả iOS và Android.
            </p>

            {/* Download Buttons */}
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setDownloadModal('ios')}
                className="inline-flex items-center gap-2.5 rounded-2xl bg-[#0F172A] hover:bg-[#1E293B] text-white px-5 py-3 text-left shadow-lg shadow-slate-900/15 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <Smartphone className="w-5 h-5 text-sky-400 shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-300 leading-none">Tải miễn phí trên</p>
                  <p className="text-xs sm:text-sm font-bold leading-tight mt-0.5">App Store</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDownloadModal('android')}
                className="inline-flex items-center gap-2.5 rounded-2xl bg-white hover:bg-blue-50/70 border border-slate-200 hover:border-blue-300 text-[#0F172A] px-5 py-3 text-left shadow-sm transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                <Download className="w-5 h-5 text-[#2563EB] shrink-0" />
                <div>
                  <p className="text-[10px] text-slate-500 leading-none">Có mặt trên</p>
                  <p className="text-xs sm:text-sm font-bold leading-tight mt-0.5">Google Play</p>
                </div>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2.5} />
                Miễn phí trọn đời gói cơ bản
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#2563EB]" />
                Bảo mật 256-bit
              </span>
            </div>
          </div>

          {/* Right Side: Interactive Live Phone Simulator */}
          <div className={`${isMobileView ? '' : 'col-span-6'} flex justify-center`}>
            <div className="relative w-full max-w-[330px]">
              {/* Crisp Interactive Phone Device */}
              <div className="rounded-[34px] bg-[#0F172A] p-2.5 shadow-[0_32px_80px_-24px_rgba(37,99,235,0.38)] border border-slate-800">
                <div className="rounded-[26px] bg-[#F8FAFC] overflow-hidden text-[#0F172A]">
                  {/* Phone Status Notch */}
                  <div className="bg-gradient-to-r from-[#2563EB] to-[#0284C7] text-white px-4 pt-3 pb-4">
                    <div className="flex items-center justify-between text-[10px] text-blue-100 mb-3">
                      <span className="font-mono font-bold">9:41</span>
                      <span className="w-16 h-3.5 rounded-full bg-black/25" />
                      <span className="font-bold">5G · 100%</span>
                    </div>
                    <p className="text-[11px] text-blue-100">Tổng số dư khả dụng</p>
                    <p className="text-2xl font-extrabold tabular-nums mt-0.5">34.850.000đ</p>
                    <div className="mt-2 flex items-center justify-between text-[10px] bg-white/15 rounded-xl px-3 py-1.5">
                      <span>Thu tháng này: +22,5tr</span>
                      <span className="font-bold text-emerald-200">+18% tiết kiệm</span>
                    </div>
                  </div>

                  {/* Interactive Phone Tab Switcher */}
                  <div className="p-3 space-y-3">
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70 text-[10px] font-bold">
                      {[
                        { id: 'overview', label: 'Tổng quan' },
                        { id: 'goals', label: 'Hũ mục tiêu' },
                        { id: 'insights', label: 'Phân tích' },
                      ].map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPhoneTab(tab.id as typeof phoneTab)}
                          className={`py-1.5 rounded-lg transition-all cursor-pointer ${
                            phoneTab === tab.id
                              ? 'bg-white text-[#2563EB] shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    {phoneTab === 'overview' && (
                      <div className="space-y-2 animate-panel-enter">
                        <p className="text-[11px] font-bold text-slate-500">Giao dịch hôm nay</p>
                        {[
                          { name: 'Cà phê muối sáng', cat: 'Ăn uống', price: '-39.000đ', color: 'text-rose-600' },
                          { name: 'Chuyển vào hũ Du lịch', cat: 'Tiết kiệm', price: '+500.000đ', color: 'text-emerald-600' },
                          { name: 'Siêu thị WinMart', cat: 'Thực phẩm', price: '-245.000đ', color: 'text-rose-600' },
                        ].map((tx) => (
                          <div
                            key={tx.name}
                            className="rounded-xl bg-white border border-slate-200/80 px-3 py-2 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#0F172A] truncate">{tx.name}</p>
                              <p className="text-[10px] text-slate-500">{tx.cat}</p>
                            </div>
                            <span className={`text-xs font-extrabold tabular-nums shrink-0 ${tx.color}`}>
                              {tx.price}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {phoneTab === 'goals' && (
                      <div className="space-y-2.5 animate-panel-enter">
                        <p className="text-[11px] font-bold text-slate-500">Hũ tiết kiệm đang chạy</p>
                        {[
                          { name: 'Du lịch Nhật Bản', current: '23,4tr / 30tr', pct: 78, bar: 'bg-[#2563EB]' },
                          { name: 'Quỹ dự phòng 6 tháng', current: '45tr / 45tr', pct: 100, bar: 'bg-emerald-500' },
                          { name: 'Nâng cấp Laptop mới', current: '11tr / 25tr', pct: 44, bar: 'bg-[#F97316]' },
                        ].map((g) => (
                          <div key={g.name} className="rounded-xl bg-white border border-slate-200/80 p-2.5 space-y-1.5">
                            <div className="flex justify-between text-[11px] font-bold">
                              <span>{g.name}</span>
                              <span className="text-[#2563EB] tabular-nums">{g.pct}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${g.bar}`} style={{ width: `${g.pct}%` }} />
                            </div>
                            <p className="text-[10px] text-slate-500 tabular-nums">{g.current}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {phoneTab === 'insights' && (
                      <div className="space-y-2.5 animate-panel-enter">
                        <p className="text-[11px] font-bold text-slate-500">Gợi ý thông minh tuần này</p>
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 space-y-1">
                          <p className="text-xs font-extrabold text-emerald-800">
                            Bạn đã tiết kiệm hơn 1,2 triệu!
                          </p>
                          <p className="text-[11px] text-emerald-700 leading-relaxed">
                            Chi phí đặt đồ ăn ngoài giảm 28% so với tuần trước. Tiếp tục duy trì nhé!
                          </p>
                        </div>
                        <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 flex items-center justify-between">
                          <span className="text-xs font-bold text-[#2563EB]">Điểm sức khỏe tài chính</span>
                          <span className="text-sm font-black text-[#2563EB] tabular-nums">92/100</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Crisp Floating Notification Card (Desktop Only) */}
              {!isMobileView && (
                <div className="hidden sm:flex absolute -left-10 bottom-10 items-center gap-2.5 rounded-2xl bg-white border border-blue-100 shadow-xl px-3.5 py-2.5">
                  <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 inline-flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-[11px] font-extrabold text-[#0F172A]">Đã quét xong hóa đơn</p>
                    <p className="text-[10px] text-slate-500">Tự động phân loại · 0.8 giây</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ANIMATED 4-METRIC BAR */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-7 py-8 sm:py-10">
          <div className={`grid ${isMobileView ? 'grid-cols-2 gap-4' : 'grid-cols-4 gap-6'}`}>
            {[
              { value: '180.000+', label: 'Người dùng quản lý chi tiêu mỗi ngày tại Việt Nam' },
              { value: '3 giây', label: 'Ghi chép 1 giao dịch bằng giọng nói hoặc chụp bill' },
              { value: '+24%', label: 'Mức tiết kiệm trung bình tăng thêm sau 3 tháng dùng' },
              { value: '4.9 ★', label: 'Đánh giá trung bình trên App Store & Google Play' },
            ].map((stat, idx) => (
              <PreviewScrollReveal
                key={stat.value}
                scrollRootRef={scrollContainerRef}
                direction="up"
                delay={idx * 90}
              >
                <div className="rounded-2xl bg-[#F4F8FF] border border-blue-100 p-4 sm:p-5 h-full">
                  <p className="text-xl sm:text-3xl font-extrabold text-[#2563EB] tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{stat.label}</p>
                </div>
              </PreviewScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ALTERNATING TWO-SIDED SECTION 1: INTERACTIVE EXPENSE CARD LEFT + COPY RIGHT */}
      <section id="p5-features" className="bg-[#F6F9FF] py-12 sm:py-16 border-b border-slate-100">
        <div
          className={`max-w-6xl mx-auto px-4 sm:px-7 ${
            isMobileView ? 'space-y-6' : 'grid grid-cols-12 gap-10 items-center'
          }`}
        >
          {/* Left Side: Interactive Live Expense Visualizer slides in from LEFT */}
          <PreviewScrollReveal
            scrollRootRef={scrollContainerRef}
            direction="left"
            className={isMobileView ? '' : 'col-span-6'}
          >
            <div className="rounded-3xl bg-white border border-blue-100 shadow-[0_24px_60px_-28px_rgba(37,99,235,0.2)] p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Tổng chi tiêu trong tháng</p>
                  <p className="text-2xl font-extrabold text-[#0F172A] tabular-nums">
                    {formatVND(monthData.total)}
                  </p>
                </div>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 text-[11px] font-bold">
                  {(Object.keys(MONTHLY_EXPENSES) as Array<keyof typeof MONTHLY_EXPENSES>).map(
                    (month) => (
                      <button
                        key={month}
                        type="button"
                        onClick={() => setSelectedMonth(month)}
                        className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                          selectedMonth === month
                            ? 'bg-white text-[#2563EB] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {month}
                      </button>
                    ),
                  )}
                </div>
              </div>

              <div className="space-y-3.5">
                {monthData.rows.map((row) => (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-700">{row.label}</span>
                      <span className="text-[#0F172A] tabular-nums">
                        {formatVND(row.amount)}{' '}
                        <span className="text-slate-400 font-semibold">({row.pct}%)</span>
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${row.color} transition-all duration-500 ease-out`}
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-emerald-800">Đã dư tiết kiệm tháng này</span>
                <span className="text-sm font-extrabold text-emerald-700 tabular-nums">
                  +{formatVND(monthData.saved)}
                </span>
              </div>
            </div>
          </PreviewScrollReveal>

          {/* Right Side: Feature Copy slides in from RIGHT */}
          <PreviewScrollReveal
            scrollRootRef={scrollContainerRef}
            direction="right"
            delay={100}
            className={isMobileView ? 'space-y-4' : 'col-span-6 space-y-5'}
          >
            <p className="text-xs font-bold text-[#2563EB]">01. Phân loại chi tiêu tự động</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
              Hết cảnh cuối tháng không hiểu tiền đã đi đâu.
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Chỉ cần chụp nhanh hóa đơn giấy hoặc đọc 1 câu ngắn, FinFlow tự tách danh mục, cập
              nhật biểu đồ và so sánh ngay với các tháng trước. Bấm đổi Tháng 10 / 11 / 12 bên cạnh
              để thử ngay!
            </p>

            <div className="space-y-3 pt-1">
              {[
                {
                  icon: Receipt,
                  title: 'Quét hóa đơn siêu thị & quán ăn trong 1 giây',
                  sub: 'Nhận diện chuẩn tiếng Việt, tự cộng tổng tiền không cần gõ tay.',
                },
                {
                  icon: PieChart,
                  title: 'Biểu đồ trực quan dễ nhìn ngay trên điện thoại',
                  sub: 'Tự động báo danh mục tăng bất thường để bạn điều chỉnh kịp thời.',
                },
                {
                  icon: BellRing,
                  title: 'Nhắc lịch thanh toán hóa đơn cố định',
                  sub: 'Không còn quên hạn thẻ tín dụng, tiền nhà hay cước internet.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="flex items-start gap-3">
                    <span className="w-9 h-9 rounded-xl bg-blue-100 text-[#2563EB] inline-flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">{feat.title}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{feat.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </PreviewScrollReveal>
        </div>
      </section>

      {/* ALTERNATING TWO-SIDED SECTION 2: INTERACTIVE SAVINGS CALCULATOR LEFT + LIFESTYLE PHOTO RIGHT */}
      <section id="p5-savings" className="bg-white py-12 sm:py-16 border-b border-slate-100">
        <div
          className={`max-w-6xl mx-auto px-4 sm:px-7 ${
            isMobileView ? 'space-y-6' : 'grid grid-cols-12 gap-10 items-center'
          }`}
        >
          {/* Left Side: Interactive Savings Goal Simulator slides in from LEFT */}
          <PreviewScrollReveal
            scrollRootRef={scrollContainerRef}
            direction="left"
            className={isMobileView ? 'space-y-4 order-2' : 'col-span-6 space-y-5'}
          >
            <p className="text-xs font-bold text-[#F97316]">02. Hũ tiết kiệm thông minh</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A] leading-tight">
              Đặt mục tiêu rõ ràng — chạm đích nhanh hơn mỗi tháng.
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Kéo thanh trượt bên dưới để xem sau 12 tháng tích lũy đều đặn cùng FinFlow, bạn sẽ đạt
              được khoản quỹ dự phòng hoặc chuyến du lịch mơ ước bao nhiêu.
            </p>

            <div className="rounded-3xl bg-[#F8FAFF] border border-blue-100 p-5 space-y-4">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-bold text-slate-600">Tiết kiệm mỗi tháng</span>
                <span className="text-xl font-extrabold text-[#2563EB] tabular-nums">
                  {formatVND(monthlySave)}
                </span>
              </div>

              <input
                type="range"
                min={2000000}
                max={20000000}
                step={500000}
                value={monthlySave}
                onChange={(e) => setMonthlySave(Number(e.target.value))}
                aria-label="Chọn số tiền tiết kiệm mỗi tháng"
                className="w-full accent-[#2563EB] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-slate-400">
                <span>2 triệu</span>
                <span>10 triệu</span>
                <span>20 triệu</span>
              </div>

              <div className="rounded-2xl bg-white border border-blue-100 p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] text-slate-500">Tổng tích lũy sau 12 tháng (kèm sinh lời ~6%)</p>
                  <p className="text-xl sm:text-2xl font-black text-emerald-600 tabular-nums mt-0.5">
                    {formatVND(yearlyTotal)}
                  </p>
                </div>
                <span className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 inline-flex items-center justify-center shrink-0">
                  <TrendingUp className="w-5 h-5" />
                </span>
              </div>
            </div>
          </PreviewScrollReveal>

          {/* Right Side: Bright Modern Lifestyle Photo + Floating Goal Badges slides in from RIGHT */}
          <PreviewScrollReveal
            scrollRootRef={scrollContainerRef}
            direction="right"
            delay={100}
            className={isMobileView ? 'order-1' : 'col-span-6'}
          >
            <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.18)]">
              <div className="aspect-[16/11] overflow-hidden">
                <SafeImage
                  src={IMAGES.p5AppLifestyle}
                  alt="Người dùng trải nghiệm ứng dụng tài chính FinFlow"
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>

              <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 rounded-2xl bg-white/94 backdrop-blur-md p-3.5 shadow-lg border border-white flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-500">Mục tiêu nổi bật</p>
                  <p className="text-xs sm:text-sm font-extrabold text-[#0F172A] truncate">
                    Quỹ du lịch Nhật Bản · Đạt 78%
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-extrabold shrink-0">
                  Đúng tiến độ
                </span>
              </div>
            </div>
          </PreviewScrollReveal>
        </div>
      </section>

      {/* INTERACTIVE 3-SCREEN APP FEATURE CAROUSEL */}
      <section id="p5-screens" className="bg-[#F4F8FF] py-12 sm:py-16 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-7 space-y-6">
          <PreviewScrollReveal scrollRootRef={scrollContainerRef} direction="up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#2563EB]">03. Trải nghiệm giao diện trực tiếp</p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
                  Khám phá 3 màn hình được yêu thích nhất
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIdx(
                      (p) => (p - 1 + APP_CAROUSEL_SCREENS.length) % APP_CAROUSEL_SCREENS.length,
                    )
                  }
                  aria-label="Màn hình trước"
                  className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-[#2563EB] text-slate-700 inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setCarouselIdx((p) => (p + 1) % APP_CAROUSEL_SCREENS.length)}
                  aria-label="Màn hình tiếp theo"
                  className="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-[#2563EB] text-slate-700 inline-flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </PreviewScrollReveal>

          <PreviewScrollReveal scrollRootRef={scrollContainerRef} direction="scale">
            <div
              className={`rounded-3xl bg-gradient-to-br ${activeScreen.accent} border border-blue-100/90 p-5 sm:p-8 shadow-sm`}
            >
              <div
                className={`grid ${
                  isMobileView ? 'grid-cols-1 gap-6' : 'grid-cols-12 gap-8 items-center'
                }`}
              >
                <div className={isMobileView ? 'space-y-3' : 'col-span-6 space-y-4'}>
                  <p className={`text-xs font-extrabold tracking-wider uppercase ${activeScreen.badgeColor}`}>
                    0{carouselIdx + 1} / 0{APP_CAROUSEL_SCREENS.length} · {activeScreen.kicker}
                  </p>
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-snug">
                    {activeScreen.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {activeScreen.desc}
                  </p>
                  <ul className="space-y-2 pt-1">
                    {activeScreen.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs text-slate-700 font-medium">
                        <Check className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" strokeWidth={2.5} />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right Bright Interactive Visual Chart Card */}
                <div className={isMobileView ? '' : 'col-span-6'}>
                  <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-lg space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold text-slate-500">
                          {activeScreen.previewMetricLabel}
                        </p>
                        <p className="text-base sm:text-lg font-extrabold text-[#0F172A] mt-0.5">
                          {activeScreen.previewMetricValue}
                        </p>
                      </div>
                      <span className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] inline-flex items-center justify-center">
                        <Users className="w-4 h-4" />
                      </span>
                    </div>

                    {/* Clean Animated Bar Visualization */}
                    <div className="h-32 flex items-end justify-between gap-2 pt-2">
                      {activeScreen.bars.map((val, i) => (
                        <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                          <div
                            className="w-full rounded-t-lg bg-gradient-to-t from-[#2563EB] to-[#38BDF8] transition-all duration-500"
                            style={{ height: `${val}%` }}
                          />
                          <span className="text-[10px] font-mono text-slate-400">T{i + 2}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Slide Selector Tabs */}
              <div className="mt-6 pt-4 border-t border-slate-200/70 flex flex-wrap items-center gap-2">
                {APP_CAROUSEL_SCREENS.map((scr, idx) => (
                  <button
                    key={scr.id}
                    type="button"
                    onClick={() => setCarouselIdx(idx)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      idx === carouselIdx
                        ? 'bg-[#2563EB] text-white shadow-xs'
                        : 'bg-white/85 text-slate-600 hover:bg-white'
                    }`}
                  >
                    0{idx + 1}. {scr.kicker}
                  </button>
                ))}
              </div>
            </div>
          </PreviewScrollReveal>
        </div>
      </section>

      {/* BRIGHT PRICING & DOWNLOAD CTA */}
      <section id="p5-pricing" className="bg-white py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-7">
          <PreviewScrollReveal scrollRootRef={scrollContainerRef} direction="up">
            <div className="rounded-3xl bg-gradient-to-r from-[#2563EB] via-[#0284C7] to-[#0EA5E9] text-white p-6 sm:p-10 shadow-[0_24px_64px_-24px_rgba(37,99,235,0.45)] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <p className="text-xs font-bold uppercase tracking-wider text-sky-100">
                  Bắt đầu hoàn toàn miễn phí hôm nay
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                  Sẵn sàng làm chủ tài chính cá nhân cùng 180.000+ người dùng?
                </h2>
                <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                  Gói Cơ Bản 0đ mãi mãi · Gói FinFlow Plus chỉ 49.000đ/tháng mở khóa đồng bộ không
                  giới hạn &amp; báo cáo xuất Excel.
                </p>
              </div>
              <div className="flex flex-wrap sm:flex-col gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setDownloadModal('ios')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-blue-50 text-[#0F172A] px-6 py-3 text-xs sm:text-sm font-extrabold shadow-md transition-colors cursor-pointer"
                >
                  <QrCode className="w-4 h-4 text-[#2563EB]" />
                  <span>Quét QR tải ứng dụng</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onShowToast('Đã gửi link tải ưu đãi FinFlow Plus 30 ngày miễn phí!')
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 px-5 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>Dùng thử Plus 30 ngày 0đ</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </PreviewScrollReveal>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-[#F8FAFC] px-4 sm:px-7 py-5 text-center text-xs text-slate-500">
        © 2026 {template.storeBrandName} · {template.storeDomain} · Bảo mật chuẩn ngân hàng 256-bit
      </footer>

      {/* App Download QR Modal */}
      {downloadModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDownloadModal(null)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#2563EB] uppercase tracking-wider">
                Tải FinFlow ({downloadModal === 'ios' ? 'iOS App Store' : 'Google Play'})
              </span>
              <button
                type="button"
                onClick={() => setDownloadModal(null)}
                aria-label="Đóng"
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mx-auto w-40 h-40 rounded-2xl bg-[#F4F8FF] border border-blue-200 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-32 h-32 text-[#0F172A]">
                <rect x="6" y="6" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="13" y="13" width="12" height="12" fill="#2563EB" />
                <rect x="68" y="6" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="75" y="13" width="12" height="12" fill="#2563EB" />
                <rect x="6" y="68" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="13" y="75" width="12" height="12" fill="#2563EB" />
                <rect x="42" y="12" width="8" height="8" fill="currentColor" />
                <rect x="42" y="42" width="18" height="18" fill="#2563EB" />
                <rect x="68" y="44" width="10" height="12" fill="currentColor" />
                <rect x="42" y="70" width="12" height="12" fill="currentColor" />
                <rect x="66" y="72" width="18" height="14" fill="currentColor" />
              </svg>
            </div>

            <div>
              <h3 className="text-base font-extrabold text-[#0F172A]">
                Quét mã bằng camera điện thoại
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                Cài đặt miễn phí trong 15 giây — tặng ngay 30 ngày dùng thử FinFlow Plus.
              </p>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck className="w-4 h-4" />
              <span>Đã kiểm duyệt trên App Store &amp; CH Play</span>
            </div>

            <button
              type="button"
              onClick={() => {
                onShowToast(
                  `Đã mở trang tải FinFlow cho ${downloadModal === 'ios' ? 'iPhone (iOS)' : 'Android'}!`,
                );
                setDownloadModal(null);
              }}
              className="w-full rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-2.5 text-xs font-bold cursor-pointer"
            >
              Mở liên kết tải trực tiếp
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
