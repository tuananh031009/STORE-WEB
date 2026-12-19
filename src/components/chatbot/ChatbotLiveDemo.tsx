import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Bot,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Phone,
  RotateCcw,
  Send,
  ShoppingBag,
  Sparkles,
  User,
  UserCheck,
} from 'lucide-react';
import {
  CHATBOT_INDUSTRIES,
  resolveChatbotReply,
  type ChatbotIndustryId,
  type ChatbotProductCard,
  type ChatbotRichAttachment,
} from '../../data/chatbotDemoData';
import { SafeImage } from '../SafeImage';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user' | 'agent';
  fullText: string;
  displayedText: string;
  streaming: boolean;
  attachment?: ChatbotRichAttachment;
  timeLabel: string;
}

function nowTimeLabel(): string {
  const d = new Date();
  return d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

interface SpaBookingCardProps {
  defaultService?: string;
  onConfirmed: (summary: string) => void;
}

function SpaMiniBookingCard({ defaultService, onConfirmed }: SpaBookingCardProps) {
  const [service, setService] = useState(
    defaultService || 'Chăm sóc da chuyên sâu (390k)',
  );
  const [day, setDay] = useState('Hôm nay');
  const [slot, setSlot] = useState('16:00');
  const [phone, setPhone] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [err, setErr] = useState('');

  const handleBook = (e: FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/[^\d]/g, '');
    if (digits.length < 9) {
      setErr('Nhập SĐT 10 số để giữ lịch nhé.');
      return;
    }
    setErr('');
    setConfirmed(true);
    onConfirmed(`${service} · ${day} lúc ${slot} (SĐT: ${phone.trim()})`);
  };

  if (confirmed) {
    return (
      <div className="mt-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-950 space-y-1">
        <div className="flex items-center gap-1.5 font-bold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Đã giữ lịch thành công</span>
        </div>
        <p className="text-emerald-900">
          {service} · <strong>{day} — {slot}</strong>
        </p>
        <p className="text-[11px] text-emerald-700">
          Nhắc lịch tự động đã gửi về Zalo {phone}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleBook}
      className="mt-2.5 rounded-2xl bg-[#FCF9F4] border border-[#E5DDD2] p-3.5 space-y-2.5 text-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-[#141A17] inline-flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-[#991B1B]" />
          <span>Giữ lịch nhanh trong 10 giây</span>
        </span>
        <span className="text-[11px] font-semibold text-[#5C6661]">Không cần cọc</span>
      </div>

      <select
        aria-label="Chọn liệu trình Spa"
        value={service}
        onChange={(e) => setService(e.target.value)}
        className="w-full h-9 px-2.5 rounded-lg bg-white border border-[#D8CEBF] text-xs font-medium text-[#141A17]"
      >
        <option value="Gội đầu dưỡng sinh 60p (189k)">Gội đầu dưỡng sinh 60p — 189.000đ</option>
        <option value="Chăm sóc da chuyên sâu (390k)">Chăm sóc da chuyên sâu — 390.000đ</option>
        <option value="Massage cổ vai gáy trị liệu (250k)">Massage cổ vai gáy — 250.000đ</option>
        <option value="Combo 2 khách · Phòng đôi (350k)">Combo 2 khách · Phòng đôi — 350.000đ</option>
      </select>

      <div className="grid grid-cols-3 gap-1.5">
        {['Hôm nay', 'Ngày mai', 'Cuối tuần'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDay(d)}
            className={`h-8 rounded-lg font-semibold text-[11px] transition-colors cursor-pointer border ${
              day === d
                ? 'bg-[#0F291E] text-[#FDE68A] border-[#0F291E]'
                : 'bg-white text-[#4A5550] border-[#E5DDD2] hover:bg-[#F5EFE6]'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {['14:00', '16:00', '18:30'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSlot(t)}
            className={`h-8 rounded-lg font-semibold text-[11px] tabular-nums transition-colors cursor-pointer border inline-flex items-center justify-center gap-1 ${
              slot === t
                ? 'bg-[#991B1B] text-white border-[#991B1B]'
                : 'bg-white text-[#4A5550] border-[#E5DDD2] hover:bg-[#F5EFE6]'
            }`}
          >
            <Clock className="w-3 h-3" />
            <span>{t}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="tel"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setErr('');
          }}
          placeholder="Nhập SĐT / Zalo..."
          className="flex-1 min-w-0 h-9 px-2.5 rounded-lg bg-white border border-[#D8CEBF] text-xs text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#0F291E]"
        />
        <button
          type="submit"
          className="h-9 px-3.5 rounded-lg bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs font-bold whitespace-nowrap cursor-pointer shrink-0"
        >
          Chốt lịch
        </button>
      </div>
      {err && <p className="text-[11px] font-medium text-[#991B1B]">{err}</p>}
    </form>
  );
}

interface B2BLeadCardProps {
  title?: string;
  onSubmitted: (phone: string, note: string) => void;
}

function B2BMiniLeadCard({ title, onSubmitted }: B2BLeadCardProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [done, setDone] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/[^\d]/g, '');
    if (digits.length < 9) {
      setErr('Nhập SĐT / Zalo 10 số để nhận file báo giá.');
      return;
    }
    setErr('');
    setDone(true);
    onSubmitted(phone.trim(), name.trim() || 'Khách doanh nghiệp');
  };

  if (done) {
    return (
      <div className="mt-2.5 rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-950 space-y-1">
        <div className="flex items-center gap-1.5 font-bold text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Đã thu thập SĐT &amp; đẩy về bảng quản lý</span>
        </div>
        <p className="text-emerald-900">
          Zalo nhận báo giá: <strong>{phone}</strong> ({name || 'Khách B2B'})
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-2.5 rounded-2xl bg-[#FCF9F4] border border-[#E5DDD2] p-3.5 space-y-2.5 text-xs"
    >
      <div className="flex items-center gap-1.5 font-bold text-[#141A17]">
        <Phone className="w-3.5 h-3.5 text-[#991B1B]" />
        <span>{title || 'Nhận file báo giá sỉ B2B (PDF)'}</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tên anh/chị hoặc công ty"
          className="h-9 px-2.5 rounded-lg bg-white border border-[#D8CEBF] text-xs text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#0F291E]"
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setErr('');
          }}
          placeholder="Số Zalo nhận file *"
          className="h-9 px-2.5 rounded-lg bg-white border border-[#D8CEBF] text-xs text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#0F291E]"
        />
      </div>
      <button
        type="submit"
        className="w-full h-9 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs font-bold cursor-pointer transition-colors"
      >
        Gửi báo giá qua Zalo ngay
      </button>
      {err && <p className="text-[11px] font-medium text-[#991B1B]">{err}</p>}
    </form>
  );
}

export function ChatbotLiveDemo() {
  const [industry, setIndustry] = useState<ChatbotIndustryId>('fashion');
  const [aiActive, setAiActive] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [orderedIds, setOrderedIds] = useState<string[]>([]);

  const currentConfig =
    CHATBOT_INDUSTRIES.find((item) => item.id === industry) ?? CHATBOT_INDUSTRIES[0];

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'init-fashion',
      sender: 'ai',
      fullText: CHATBOT_INDUSTRIES[0].greeting,
      displayedText: CHATBOT_INDUSTRIES[0].greeting,
      streaming: false,
      timeLabel: nowTimeLabel(),
    },
  ]);

  const chatBodyRef = useRef<HTMLDivElement | null>(null);
  const streamTimerRef = useRef<number | null>(null);
  const thinkTimerRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    if (thinkTimerRef.current !== null) {
      window.clearTimeout(thinkTimerRef.current);
      thinkTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    const el = chatBodyRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isThinking]);

  const resetForIndustry = (nextIndustry: ChatbotIndustryId) => {
    clearTimers();
    setIndustry(nextIndustry);
    setIsThinking(false);
    setInputValue('');
    setOrderedIds([]);
    const cfg =
      CHATBOT_INDUSTRIES.find((item) => item.id === nextIndustry) ?? CHATBOT_INDUSTRIES[0];
    setMessages([
      {
        id: `init-${nextIndustry}-${Date.now()}`,
        sender: 'ai',
        fullText: cfg.greeting,
        displayedText: cfg.greeting,
        streaming: false,
        timeLabel: nowTimeLabel(),
      },
    ]);
  };

  const pushStreamedReply = (
    fullText: string,
    attachment?: ChatbotRichAttachment,
    sender: 'ai' | 'agent' = 'ai',
  ) => {
    clearTimers();
    setIsThinking(true);

    thinkTimerRef.current = window.setTimeout(() => {
      setIsThinking(false);
      const msgId = `reply-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: msgId,
          sender,
          fullText,
          displayedText: '',
          streaming: true,
          attachment,
          timeLabel: nowTimeLabel(),
        },
      ]);

      let cursor = 0;
      streamTimerRef.current = window.setInterval(() => {
        cursor = Math.min(fullText.length, cursor + 3);
        const done = cursor >= fullText.length;

        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? {
                  ...m,
                  displayedText: fullText.slice(0, cursor),
                  streaming: !done,
                }
              : m,
          ),
        );

        if (done && streamTimerRef.current !== null) {
          window.clearInterval(streamTimerRef.current);
          streamTimerRef.current = null;
        }
      }, 16);
    }, 420);
  };

  const handleSendMessage = (rawText: string) => {
    const clean = rawText.trim();
    if (!clean) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      fullText: clean,
      displayedText: clean,
      streaming: false,
      timeLabel: nowTimeLabel(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');

    if (!aiActive) {
      pushStreamedReply(
        'Chủ shop đã tiếp quản khung chat này — cảm ơn bạn đã nhắn, mình sẽ kiểm tra và phản hồi trực tiếp ngay trong vài giây nhé!',
        undefined,
        'agent',
      );
      return;
    }

    const reply = resolveChatbotReply(industry, clean);
    pushStreamedReply(reply.text, reply.attachment, 'ai');
  };

  const handleQuickOrderProduct = (product: ChatbotProductCard) => {
    setOrderedIds((prev) => (prev.includes(product.id) ? prev : [...prev, product.id]));
    const sizeText = product.recommendedSize ? ` size ${product.recommendedSize}` : '';
    pushStreamedReply(
      `Đã chọn mẫu "${product.name}"${sizeText} (${product.price}). Bạn để lại SĐT Zalo để shop giữ hàng và miễn phí vận chuyển ngay hôm nay nhé!`,
      {
        type: 'b2b_lead',
        suggestedQuoteTitle: `Giữ hàng nhanh: ${product.name}${sizeText}`,
      },
      'ai',
    );
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Industry Segmented Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Chọn ngành nghề để chạy thử AI Chatbot"
          className="grid grid-cols-3 sm:inline-flex items-center p-1 rounded-2xl bg-white border border-[#E5DDD2] shadow-2xs gap-1 w-full sm:w-auto"
        >
          {CHATBOT_INDUSTRIES.map((tab) => {
            const active = industry === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => resetForIndustry(tab.id)}
                className={`min-h-[42px] px-2.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0F291E] text-[#FDE68A] shadow-xs'
                    : 'text-[#4A5550] hover:text-[#141A17] hover:bg-[#FBF9F5]'
                }`}
              >
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.tabLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Live 1-Tap Takeover Control */}
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <button
            type="button"
            onClick={() => setAiActive((prev) => !prev)}
            className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              aiActive
                ? 'bg-white border-[#E5DDD2] text-[#141A17] hover:bg-[#FBF9F5]'
                : 'bg-[#FEF2F2] border-[#DC2626]/35 text-[#991B1B]'
            }`}
          >
            {aiActive ? (
              <Bot className="w-4 h-4 text-[#0F291E]" />
            ) : (
              <UserCheck className="w-4 h-4 text-[#991B1B]" />
            )}
            <span>{aiActive ? 'Chế độ: AI tự trả lời' : 'Chế độ: Chủ shop tiếp quản'}</span>
            <span
              aria-hidden="true"
              className={`w-8 h-4.5 rounded-full p-0.5 inline-flex items-center transition-colors ${
                aiActive ? 'bg-[#0F291E] justify-end' : 'bg-[#D8CEBF] justify-start'
              }`}
            >
              <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => resetForIndustry(industry)}
            aria-label="Làm mới cuộc hội thoại mẫu"
            title="Làm mới hội thoại"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white hover:bg-[#F5EFE6] border border-[#E5DDD2] text-[#4A5550] hover:text-[#141A17] transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Chat Sandbox Container */}
      <div className="rounded-3xl bg-white border border-[#E5DDD2] shadow-[0_24px_64px_-32px_rgba(15,41,30,0.22)] overflow-hidden">
        {/* Sandbox Header */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#0F291E] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-white/12 border border-[#D4A03E]/40 text-[#FDE68A] inline-flex items-center justify-center shrink-0">
              {aiActive ? <Bot className="w-5 h-5" /> : <UserCheck className="w-5 h-5" />}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold truncate">
                {aiActive ? currentConfig.assistantName : 'Chủ shop (Tiếp quản trực tiếp)'}
              </p>
              <p className="text-[11px] text-[#D7D2C8] truncate">{currentConfig.shopSubtitle}</p>
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FDE68A] shrink-0">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dữ liệu giá đã khóa chuẩn</span>
          </span>
        </div>

        {/* Message Stream */}
        <div
          ref={chatBodyRef}
          className="h-[360px] sm:h-[400px] overflow-y-auto px-4 sm:px-6 py-5 space-y-4 bg-[#FBF9F5]/70 preview-scroll"
        >
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <span
                    className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 ${
                      msg.sender === 'agent'
                        ? 'bg-[#991B1B] text-[#FDE68A]'
                        : 'bg-[#0F291E] text-[#FDE68A]'
                    }`}
                  >
                    {msg.sender === 'agent' ? (
                      <UserCheck className="w-3.5 h-3.5" />
                    ) : (
                      <Bot className="w-3.5 h-3.5" />
                    )}
                  </span>
                )}

                <div className={`max-w-[88%] sm:max-w-[78%] space-y-1`}>
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-[13px] sm:text-sm leading-relaxed ${
                      isUser
                        ? 'bg-[#0F291E] text-white rounded-br-sm'
                        : 'bg-white border border-[#E5DDD2] text-[#141A17] rounded-bl-sm shadow-2xs'
                    }`}
                  >
                    <p className="whitespace-pre-line">
                      {msg.displayedText}
                      {msg.streaming && (
                        <span className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[#991B1B]" />
                      )}
                    </p>

                    {/* Rich UI Attachments appear right after text finishes streaming */}
                    {!msg.streaming && msg.attachment?.type === 'products' && msg.attachment.products && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {msg.attachment.products.map((prod) => {
                          const isOrdered = orderedIds.includes(prod.id);
                          return (
                            <div
                              key={prod.id}
                              className="rounded-xl bg-[#FCF9F4] border border-[#E5DDD2] overflow-hidden flex flex-col justify-between"
                            >
                              <div className="flex gap-2.5 p-2.5">
                                <div className="w-16 h-20 rounded-lg overflow-hidden bg-[#F5EFE6] shrink-0">
                                  <SafeImage
                                    src={prod.image}
                                    alt={prod.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="min-w-0 flex flex-col justify-between">
                                  <div>
                                    <p className="text-[10px] font-semibold text-[#991B1B]">
                                      {prod.tag}
                                    </p>
                                    <p className="text-xs font-bold text-[#141A17] line-clamp-2 leading-snug mt-0.5">
                                      {prod.name}
                                    </p>
                                  </div>
                                  <div className="flex items-baseline gap-1.5 tabular-nums">
                                    <span className="text-xs font-extrabold text-[#0F291E]">
                                      {prod.price}
                                    </span>
                                    {prod.originalPrice && (
                                      <span className="text-[10px] text-[#8A837A] line-through">
                                        {prod.originalPrice}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="px-2.5 pb-2.5">
                                <button
                                  type="button"
                                  onClick={() => handleQuickOrderProduct(prod)}
                                  className={`w-full h-8 rounded-lg text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                                    isOrdered
                                      ? 'bg-emerald-700 text-white'
                                      : 'bg-[#991B1B] hover:bg-[#7F1D1D] text-white'
                                  }`}
                                >
                                  {isOrdered ? (
                                    <>
                                      <Check className="w-3.5 h-3.5" />
                                      <span>Đã chọn đặt</span>
                                    </>
                                  ) : (
                                    <>
                                      <ShoppingBag className="w-3.5 h-3.5" />
                                      <span>Đặt ngay</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {!msg.streaming && msg.attachment?.type === 'spa_booking' && (
                      <SpaMiniBookingCard
                        defaultService={msg.attachment.defaultService}
                        onConfirmed={(summary) =>
                          pushStreamedReply(
                            `An Yên Spa đã xác nhận lịch: ${summary}. Hẹn gặp bạn tại spa nhé!`,
                            undefined,
                            'ai',
                          )
                        }
                      />
                    )}

                    {!msg.streaming && msg.attachment?.type === 'b2b_lead' && (
                      <B2BMiniLeadCard
                        title={msg.attachment.suggestedQuoteTitle}
                        onSubmitted={(phoneNumber, customerName) =>
                          pushStreamedReply(
                            `Cảm ơn ${customerName}! AI đã gửi file PDF về Zalo ${phoneNumber} và chuyển hồ sơ tới chuyên viên phụ trách.`,
                            undefined,
                            'ai',
                          )
                        }
                      />
                    )}
                  </div>
                  <p
                    className={`text-[10px] text-[#8A837A] tabular-nums ${
                      isUser ? 'text-right' : 'text-left'
                    }`}
                  >
                    {msg.timeLabel}
                  </p>
                </div>

                {isUser && (
                  <span className="w-7 h-7 rounded-lg bg-[#EAE2D6] text-[#141A17] inline-flex items-center justify-center shrink-0">
                    <User className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
            );
          })}

          {isThinking && (
            <div className="flex items-end gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#0F291E] text-[#FDE68A] inline-flex items-center justify-center shrink-0">
                <Bot className="w-3.5 h-3.5" />
              </span>
              <div className="rounded-2xl rounded-bl-sm bg-white border border-[#E5DDD2] px-4 py-3 inline-flex items-center gap-1.5">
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
        </div>

        {/* One-Tap Quick Replies + Real Input */}
        <div className="p-3.5 sm:p-4 bg-white border-t border-[#E5DDD2] space-y-3">
          <div className="flex flex-wrap items-center gap-2 pb-0.5">
            {currentConfig.quickReplies.map((promptText) => (
              <button
                key={promptText}
                type="button"
                onClick={() => handleSendMessage(promptText)}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FCF9F4] hover:bg-[#F5EFE6] border border-[#E5DDD2] hover:border-[#D4A03E] text-xs font-semibold text-[#141A17] transition-colors text-left cursor-pointer"
              >
                {promptText}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputValue);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={currentConfig.placeholder}
              className="flex-1 min-w-0 h-11 px-4 rounded-xl bg-[#FBF9F5] border border-[#D8CEBF] text-sm text-[#141A17] placeholder:text-[#8A837A] focus:outline-none focus:ring-2 focus:ring-[#0F291E]"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              aria-label="Gửi tin nhắn thử"
              className="h-11 px-4 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] disabled:opacity-45 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
            >
              <span className="hidden sm:inline">Gửi</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
