import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Bell,
  Bot,
  Check,
  FileSpreadsheet,
  FileText,
  Globe,
  ShoppingBag,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  CHATBOT_PLANS,
  HERO_PREVIEW_PRODUCT,
  type ChatbotPlanItem,
} from '../../data/chatbotDemoData';
import { SafeImage } from '../SafeImage';
import { ChatbotLiveDemo } from './ChatbotLiveDemo';
import { ChatbotRegisterModal } from './ChatbotRegisterModal';

interface ChatbotPageProps {
  onBackHome: () => void;
}

const DEPLOY_STEPS = [
  {
    num: '01',
    title: 'Gửi thông tin',
    desc: 'Gửi bảng giá, chính sách hoặc link web của bạn.',
  },
  {
    num: '02',
    title: 'Huấn luyện & Khóa giá',
    desc: 'Web Store nạp dữ liệu và khóa chuẩn chống AI báo sai.',
  },
  {
    num: '03',
    title: 'Gắn lên web',
    desc: 'Tích hợp sẵn vào web mới hoặc dán 1 dòng mã lên web cũ.',
  },
];

function HeroAnimatedChatPreview({ onTrySandbox }: { onTrySandbox: () => void }) {
  // 0: customer message, 1: typing, 2: AI answer + product card
  const [stage, setStage] = useState<0 | 1 | 2>(2);
  const [heroOrdered, setHeroOrdered] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setStage(2);
      return;
    }

    let t1 = 0;
    let t2 = 0;
    let t3 = 0;

    const runCycle = () => {
      setStage(0);
      t1 = window.setTimeout(() => setStage(1), 950);
      t2 = window.setTimeout(() => setStage(2), 1850);
      t3 = window.setTimeout(runCycle, 8500);
    };

    t1 = window.setTimeout(runCycle, 4200);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  return (
    <div className="rounded-3xl bg-white border border-[#E5DDD2] shadow-[0_28px_72px_-32px_rgba(15,41,30,0.28)] overflow-hidden">
      {/* Mini Chat Header */}
      <div className="px-4 sm:px-5 py-3.5 bg-[#0F291E] text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-white/12 border border-[#D4A03E]/40 text-[#FDE68A] inline-flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-bold truncate">Trợ lý AI · KOVA Studio</p>
            <p className="text-[11px] text-[#D7D2C8] truncate">Phản hồi tự động trong 2 giây</p>
          </div>
        </div>
        <span className="text-[11px] font-semibold text-[#FDE68A] whitespace-nowrap shrink-0">
          Trực 24/7
        </span>
      </div>

      {/* Animated Conversation Body */}
      <div className="p-4 sm:p-5 bg-[#FBF9F5]/80 space-y-3.5 min-h-[300px] sm:min-h-[320px] flex flex-col justify-between">
        <div className="space-y-3">
          {/* Customer Message */}
          <div className="flex justify-end animate-panel-enter">
            <div className="max-w-[84%] rounded-2xl rounded-br-sm bg-[#0F291E] text-white px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed">
              Mình cao 1m65 nặng 54kg mặc mẫu áo khoác Trench size gì vừa đẹp shop?
            </div>
          </div>

          {/* Typing Indicator */}
          {stage === 1 && (
            <div className="flex items-end gap-2 animate-panel-enter">
              <span className="w-6 h-6 rounded-lg bg-[#0F291E] text-[#FDE68A] inline-flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5" />
              </span>
              <div className="rounded-2xl rounded-bl-sm bg-white border border-[#E5DDD2] px-3.5 py-2.5 inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F291E]/60 animate-bounce" />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#0F291E]/60 animate-bounce"
                  style={{ animationDelay: '120ms' }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#0F291E]/60 animate-bounce"
                  style={{ animationDelay: '240ms' }}
                />
              </div>
            </div>
          )}

          {/* AI Reply + Product Card */}
          {stage === 2 && (
            <div className="flex items-end gap-2 animate-panel-enter">
              <span className="w-6 h-6 rounded-lg bg-[#0F291E] text-[#FDE68A] inline-flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5" />
              </span>
              <div className="flex-1 min-w-0 space-y-2.5">
                <div className="rounded-2xl rounded-bl-sm bg-white border border-[#E5DDD2] px-3.5 py-2.5 text-xs sm:text-[13px] text-[#141A17] leading-relaxed shadow-2xs">
                  Với 1m65 – 54kg, bạn mặc chuẩn <strong className="text-[#2563EB]">size M</strong>{' '}
                  rất gọn vai. Shop đang sẵn mẫu bán chạy nhất kèm giá niêm yết:
                </div>

                {/* Product Card inside Preview */}
                <div className="rounded-2xl bg-white border border-[#E5DDD2] p-2.5 flex items-center gap-3 shadow-xs">
                  <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#F5EFE6] shrink-0">
                    <SafeImage
                      src={HERO_PREVIEW_PRODUCT.image}
                      alt={HERO_PREVIEW_PRODUCT.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-[10px] font-semibold text-[#2563EB]">
                      {HERO_PREVIEW_PRODUCT.tag}
                    </p>
                    <p className="text-xs font-bold text-[#141A17] truncate">
                      {HERO_PREVIEW_PRODUCT.name}
                    </p>
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-sm font-extrabold text-[#0F291E]">
                        {HERO_PREVIEW_PRODUCT.price}
                      </span>
                      <span className="text-[11px] text-[#8A837A] line-through">
                        {HERO_PREVIEW_PRODUCT.originalPrice}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setHeroOrdered(true);
                      onTrySandbox();
                    }}
                    className={`h-9 px-3 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                      heroOrdered
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                    }`}
                  >
                    {heroOrdered ? 'Đã chọn' : 'Đặt ngay'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Micro-Cue */}
        <div className="pt-2 border-t border-[#EAE2D7] flex items-center justify-between text-[11px] text-[#5C6661]">
          <span>Tự động đọc bảng giá &amp; tồn kho</span>
          <button
            type="button"
            onClick={onTrySandbox}
            className="font-bold text-[#2563EB] hover:underline cursor-pointer"
          >
            Nhắn thử ngay →
          </button>
        </div>
      </div>
    </div>
  );
}

export function ChatbotPage({ onBackHome }: ChatbotPageProps) {
  const [bentoAiOn, setBentoAiOn] = useState(true);
  const [registerModal, setRegisterModal] = useState<{
    open: boolean;
    planService: string;
  }>({
    open: false,
    planService: CHATBOT_PLANS[1].serviceValue,
  });

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const openPlanModal = (plan: ChatbotPlanItem) => {
    setRegisterModal({
      open: true,
      planService: plan.serviceValue,
    });
  };

  return (
    <div className="w-full">
      {/* KHỐI 1: HERO SECTION (Gọn trong 1 màn hình đầu tiên) */}
      <section className="relative pt-8 pb-14 sm:pt-12 sm:pb-20 lg:pt-16 lg:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column — Pure B2B SaaS Styling */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-[#2563EB]">
                <button
                  type="button"
                  onClick={onBackHome}
                  className="text-[#5C6661] hover:text-[#141A17] transition-colors cursor-pointer"
                >
                  Web Store
                </button>
                <span aria-hidden="true" className="text-[#C7BEB2]">
                  /
                </span>
                <span>Trợ lý AI B2B 24/7 cho Shop &amp; Doanh nghiệp</span>
              </div>

              <h1
                className="text-[2rem] sm:text-[2.75rem] lg:text-[3.15rem] font-extrabold tracking-tight text-[#0F291E] leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                Nhân viên AI trực đơn 24/7 —{' '}
                <span className="text-[#2563EB]">
                  Không cần trực máy.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#4A5550] leading-relaxed max-w-xl">
                Tự học bảng giá và sản phẩm của bạn. Trả lời khách trong 3 giây, gợi ý đúng món,
                gom SĐT tự động và bàn giao mượt cho nhân viên khi cần.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('chatbot-demo')}
                  className="btn-shine inline-flex items-center justify-center gap-2 min-h-[46px] px-5 sm:px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold transition-all cursor-pointer shadow-[0_14px_30px_-12px_rgba(37,99,235,0.48)]"
                >
                  <span>Dùng thử ngay bên dưới</span>
                  <ArrowDown className="w-4 h-4 text-blue-100" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection('chatbot-pricing')}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 rounded-xl bg-white hover:bg-[#F5EFE6] border border-[#D8CEBF] text-[#0F291E] text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>Xem bảng giá</span>
                </button>
              </div>

              {/* 3 Concise Trust Metrics — Unboxed Metadata Discipline */}
              <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-[13px] font-semibold text-[#141A17] tabular-nums">
                <span>Phản hồi &lt; 3s</span>
                <span aria-hidden="true" className="text-[#C7BEB2]">
                  •
                </span>
                <span>Trực 24/7</span>
                <span aria-hidden="true" className="text-[#C7BEB2]">
                  •
                </span>
                <span className="text-[#0F291E]">
                  Khóa giá chuẩn theo bảng giá gốc — Tự chuyển chủ shop khi gặp câu hỏi ngoài tài liệu
                </span>
              </div>
            </div>

            {/* Right Column: Live Animated Mini Chat Preview */}
            <div className="lg:col-span-6">
              <HeroAnimatedChatPreview onTrySandbox={() => scrollToSection('chatbot-demo')} />
            </div>
          </div>
        </div>
      </section>

      {/* KHỐI 2: TRẢI NGHIỆM TRỰC TIẾP (INTERACTIVE LIVE DEMO SANDBOX) */}
      <section
        id="chatbot-demo"
        className="scroll-mt-20 py-14 sm:py-20 bg-[#FCF9F4] border-y border-[#EAE2D7]"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#2563EB]">Trải nghiệm trực tiếp</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F291E]">
                Bấm thử để xem AI làm việc
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#5C6661]">
              Chọn ngành, bấm câu hỏi gợi ý hoặc tự gõ tin nhắn thật.
            </p>
          </div>

          <ChatbotLiveDemo />
        </div>
      </section>

      {/* KHỐI 3: TÍNH NĂNG CỐT LÕI DẠNG BENTO GRID (4 thẻ — Cực ít chữ) */}
      <section className="py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <p className="text-xs font-semibold text-[#2563EB]">4 năng lực cốt lõi</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F291E]">
              AI làm được gì cho bạn?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {/* Bento Card 1: Học dữ liệu trong 5 phút */}
            <div className="rounded-3xl bg-white border border-[#E5DDD2] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="rounded-2xl bg-[#FCF9F4] border border-[#EAE2D7] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-white border border-[#E5DDD2] text-xs font-bold text-[#991B1B]">
                    <FileText className="w-4 h-4" />
                    <span>PDF</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-white border border-[#E5DDD2] text-xs font-bold text-emerald-800">
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Excel</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-white border border-[#E5DDD2] text-xs font-bold text-[#0F291E]">
                    <Globe className="w-4 h-4" />
                    <span>Web</span>
                  </span>
                </div>
                <ArrowRight className="w-4 h-4 text-[#8A837A] shrink-0" />
                <span className="w-10 h-10 rounded-xl bg-[#0F291E] text-[#FDE68A] inline-flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5" />
                </span>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-[#141A17]">Học dữ liệu trong 5 phút</h3>
                <p className="text-sm text-[#4A5550]">
                  Chỉ cần gửi file PDF, Excel bảng giá hoặc link web sẵn có.
                </p>
              </div>
            </div>

            {/* Bento Card 2: Tư vấn & Hiện thẻ sản phẩm */}
            <div className="rounded-3xl bg-white border border-[#E5DDD2] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="rounded-2xl bg-[#FCF9F4] border border-[#EAE2D7] p-3.5 flex items-center gap-3">
                <div className="w-12 h-14 rounded-xl overflow-hidden bg-[#EAE2D7] shrink-0">
                  <SafeImage
                    src={HERO_PREVIEW_PRODUCT.image}
                    alt="Áo Khoác Trench Kova"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#141A17] truncate">
                    Áo Khoác Trench Kova · Size M
                  </p>
                  <p className="text-xs font-extrabold text-[#991B1B] tabular-nums mt-0.5">
                    1.290.000đ
                  </p>
                </div>
                <span className="px-2.5 py-1.5 rounded-lg bg-[#0F291E] text-[#FDE68A] text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                  <ShoppingBag className="w-3 h-3" />
                  <span>Đặt</span>
                </span>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-[#141A17]">Tư vấn &amp; Hiện thẻ sản phẩm</h3>
                <p className="text-sm text-[#4A5550]">
                  Hiểu câu hỏi đời thường, tự đề xuất đúng mẫu kèm giá.
                </p>
              </div>
            </div>

            {/* Bento Card 3: Chốt lịch & Gom khách hàng */}
            <div className="rounded-3xl bg-white border border-[#E5DDD2] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="rounded-2xl bg-[#FCF9F4] border border-[#EAE2D7] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 inline-flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#141A17] truncate">
                      Khách mới · 0912 884 210
                    </p>
                    <p className="text-[11px] text-[#5C6661] truncate">
                      Đặt lịch Spa 16:00 hôm nay · Đã lưu quản lý
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 shrink-0">Vừa xong</span>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-[#141A17]">Chốt lịch &amp; Gom khách hàng</h3>
                <p className="text-sm text-[#4A5550]">
                  Tự xin SĐT, nhu cầu và đẩy thẳng về bảng quản lý.
                </p>
              </div>
            </div>

            {/* Bento Card 4: Chủ shop tiếp quản 1 chạm (Interactive toggle!) */}
            <div className="rounded-3xl bg-white border border-[#E5DDD2] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div className="rounded-2xl bg-[#FCF9F4] border border-[#EAE2D7] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-10 h-10 rounded-xl inline-flex items-center justify-center shrink-0 transition-colors ${
                      bentoAiOn
                        ? 'bg-[#0F291E] text-[#FDE68A]'
                        : 'bg-[#991B1B] text-[#FDE68A]'
                    }`}
                  >
                    {bentoAiOn ? <Bot className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#141A17]">
                      {bentoAiOn ? 'AI đang trực tự động' : 'Chủ shop đang nhắn trực tiếp'}
                    </p>
                    <p className="text-[11px] text-[#5C6661]">Bấm nút gạt để thử chuyển chế độ</p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={bentoAiOn}
                  aria-label="Bật hoặc tắt AI tiếp quản"
                  onClick={() => setBentoAiOn((prev) => !prev)}
                  className={`w-12 h-7 rounded-full p-1 inline-flex items-center transition-colors cursor-pointer shrink-0 ${
                    bentoAiOn ? 'bg-[#0F291E] justify-end' : 'bg-[#D8CEBF] justify-start'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
                </button>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-[#141A17]">Chủ shop tiếp quản 1 chạm</h3>
                <p className="text-sm text-[#4A5550]">
                  Tắt AI bất cứ lúc nào để nhân viên vào nhắn trực tiếp.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KHỐI 4: TRIỂN KHAI TRONG 3 BƯỚC (Nằm ngang siêu gọn) */}
      <section className="py-14 sm:py-20 bg-[#FCF9F4] border-y border-[#EAE2D7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <p className="text-xs font-semibold text-[#991B1B]">Quy trình gọn nhẹ</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141A17]">
              Cài đặt gọn trong 3 bước
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {DEPLOY_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl bg-white border border-[#E5DDD2] p-6 space-y-3"
              >
                <span className="font-mono text-sm font-extrabold text-[#991B1B] tabular-nums">
                  {step.num}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#141A17]">{step.title}</h3>
                <p className="text-sm text-[#4A5550] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KHỐI 5: BẢNG GIÁ MINH BẠCH (Chỉ 3 gói — Đánh dấu gói khuyên dùng) */}
      <section id="chatbot-pricing" className="scroll-mt-20 py-14 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#991B1B]">Bảng giá AI Chatbot</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#141A17]">
              Chi phí gọn nhẹ theo nhu cầu
            </h2>
            <p className="mt-2 text-sm text-[#4A5550]">
              Dùng kèm web tại Web Store hoặc gắn độc lập lên mọi website có sẵn.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {CHATBOT_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={
                  plan.featured
                    ? 'p-[2px] rounded-3xl tier-frame-pro h-full'
                    : 'rounded-3xl bg-white border border-[#E5DDD2] h-full'
                }
              >
                <div
                  className={`h-full p-6 sm:p-7 flex flex-col justify-between gap-6 ${
                    plan.featured ? 'rounded-[22px] bg-white' : ''
                  }`}
                >
                  <div className="space-y-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-lg font-bold text-[#141A17]">{plan.name}</h3>
                      {plan.badge && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#991B1B] text-[#FDE68A] text-[11px] font-bold whitespace-nowrap shrink-0">
                          <Sparkles className="w-3 h-3" />
                          <span>{plan.badge}</span>
                        </span>
                      )}
                    </div>

                    <div className="pb-5 border-b border-[#EAE2D7] flex items-baseline gap-1.5 tabular-nums">
                      <span
                        className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                          plan.featured ? 'text-[#991B1B]' : 'text-[#141A17]'
                        }`}
                      >
                        {plan.price}
                      </span>
                      {plan.unit && (
                        <span className="text-sm font-medium text-[#5C6661]">{plan.unit}</span>
                      )}
                    </div>

                    <ul className="space-y-3 text-sm text-[#2E3833]">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              plan.featured ? 'text-[#991B1B]' : 'text-[#0F291E]'
                            }`}
                            strokeWidth={2.5}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => openPlanModal(plan)}
                    className={`w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                      plan.featured
                        ? 'btn-shine bg-[#991B1B] hover:bg-[#7F1D1D] text-white shadow-sm'
                        : 'bg-[#0F291E] hover:bg-[#163B2B] text-white'
                    }`}
                  >
                    <span>{plan.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4 text-[#FDE68A]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ChatbotRegisterModal
        isOpen={registerModal.open}
        initialPlanService={registerModal.planService}
        onClose={() => setRegisterModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
