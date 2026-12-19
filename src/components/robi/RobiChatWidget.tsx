import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ExternalLink,
  Eye,
  Loader2,
  Minus,
  PhoneCall,
  RotateCcw,
  Send,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { STORE_TEMPLATES, type StoreTemplate } from '../../data/templates';
import { SafeImage } from '../SafeImage';
import { CONTACT_CHANNELS } from '../FloatingZaloButton';
import { supabase } from '../../lib/supabase';
import { saveLocalRequest } from '../../lib/tierSystem';
import { useAuth } from '../../contexts/AuthContext';
import { useSiteSettings } from '../../config/siteConfig';
import { RobiMiniAvatar, RobotMascot } from './RobotMascot';

type AppPage = 'home' | 'profile' | 'admin' | 'chatbot';
type PageContext = 'home' | 'templates' | 'brand_showcase' | 'chatbot' | 'pricing' | 'profile' | 'admin';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  templateCodes?: StoreTemplate['code'][];
  showLeadForm?: boolean;
  ctaType?: 'chatbot' | 'pricing';
}

interface RobiChatWidgetProps {
  activePage: AppPage;
  onOpenTemplate: (template: StoreTemplate) => void;
  onOpenChatbot: () => void;
  onNavigatePricing: () => void;
}

const ROBI_MEMORY_STORAGE_KEY = 'webstore_robi_chat_memory_v1';

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Hế lô bạn, mình là Robi nè! 👋 Bên Web Store có sẵn 3 mẫu miễn phí 0đ, trọn kho 14 mẫu chạy thử tương tác, gói Pro 50k tháng đầu và AI Chatbot trực đơn 24/7 luôn á. Bạn đang bán ngành gì hay muốn ngó thử mục nào trước nè?',
};

function loadStoredRobiMessages(): ChatMessage[] {
  if (typeof window === 'undefined') return [WELCOME_MESSAGE];
  try {
    const raw = window.localStorage.getItem(ROBI_MEMORY_STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) return [WELCOME_MESSAGE];
    const valid = parsed.filter(
      (item): item is ChatMessage =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as ChatMessage).id === 'string' &&
        ((item as ChatMessage).role === 'user' || (item as ChatMessage).role === 'assistant') &&
        typeof (item as ChatMessage).content === 'string',
    );
    return valid.length > 0 ? valid.slice(-30) : [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

const QUICK_REPLIES = [
  'Xem 3 mẫu web 0đ dùng thử',
  'Làm web 50k tháng đầu gồm những gì?',
  'AI Chatbot cho doanh nghiệp hoạt động ra sao?',
] as const;

const CONTEXT_NUDGES: Record<PageContext, string[]> = {
  home: [
    'Shop bạn đang bán ngành gì á? Nhắn Robi lọc mẫu hợp gu cho nha! ✨',
    'Đang có 10 suất gói Pro chỉ 50k tháng đầu nè, bấm hỏi Robi chi tiết nhé!',
  ],
  templates: [
    '14 mẫu nhìn hơi hoa mắt xíu đúng không nè? Bấm hỏi mình chọn hộ cho nhanh nha! 😄',
    '14 mẫu đều bấm chạy thử thoải mái luôn á, có sẵn 3 mẫu 0đ F1–F3 cho shop mới!',
  ],
  brand_showcase: [
    'Thích kiểu sang như P6, P7 đúng không nè? Nhắn Robi chỉ cách mở khóa 50k nha! ✨',
  ],
  chatbot: [
    'Đêm khuya sợ lỡ khách đúng không á? Hỏi Robi cách AI trực đơn 24/7 nè! 🤖',
    'AI Chatbot chỉ từ 149k/tháng thôi á, bấm hỏi mình xem có hợp shop bạn không nha!',
  ],
  pricing: [
    'Phân vân giữa gói 0đ, 50k hay SVIP hả bạn? Bấm đây Robi tư vấn gọn cho nè! 💡',
  ],
  profile: [
    'Cần hỗ trợ nâng hạng khung hồ sơ Pro / SVIP / SSVIP thì nhắn Robi nha ✨',
  ],
  admin: [
    'Chào admin nha! Cần Robi tra nhanh thông tin gói hay mẫu nào cứ nhắn nhé ⚡',
  ],
};

/** Safe lightweight inline renderer for **bold** and newlines (no dangerouslySetInnerHTML) */
function SafeChatText({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, lineIdx) => {
        if (!line.trim()) return <div key={lineIdx} className="h-0.5" />;
        const segments = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={lineIdx} className="leading-[1.55] break-words">
            {segments.map((seg, segIdx) => {
              if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
                return (
                  <strong key={segIdx} className="font-bold text-slate-900">
                    {seg.slice(2, -2)}
                  </strong>
                );
              }
              return <span key={segIdx}>{seg}</span>;
            })}
          </p>
        );
      })}
    </div>
  );
}

/** Detect which Rich UI cards to pair strictly from customer intent (never interrupt casual banter) */
function inferRichAttachments(
  userText: string,
): Pick<ChatMessage, 'templateCodes' | 'showLeadForm' | 'ctaType'> {
  const u = userText.toLowerCase();

  if (
    u.includes('3 mẫu') ||
    u.includes('0đ') ||
    u.includes('miễn phí') ||
    u.includes('f1') ||
    u.includes('f2') ||
    u.includes('f3')
  ) {
    return { templateCodes: ['F1', 'F2', 'F3'] };
  }

  if (
    u.includes('flagship') ||
    u.includes('p6') ||
    u.includes('p7') ||
    u.includes('thương hiệu') ||
    u.includes('lookbook') ||
    u.includes('showroom')
  ) {
    return { templateCodes: ['P7', 'P6'] };
  }

  if (u.includes('spa') || u.includes('nail') || u.includes('salon') || u.includes('đặt lịch')) {
    return { templateCodes: ['P2'] };
  }

  if (u.includes('cafe') || u.includes('cà phê') || u.includes('trà sữa') || u.includes('đồ ăn') || u.includes('quán')) {
    return { templateCodes: ['F3', 'P3'] };
  }

  if (u.includes('mỹ phẩm') || u.includes('skincare')) {
    return { templateCodes: ['B2'] };
  }

  if (u.includes('điện thoại') || u.includes('điện tử') || u.includes('công nghệ')) {
    return { templateCodes: ['A2'] };
  }

  if (u.includes('thời trang') || u.includes('quần áo') || u.includes('váy') || u.includes('sỉ')) {
    return { templateCodes: ['A1', 'B1', 'P6'] };
  }

  if (u.includes('mẫu web') || u.includes('xem mẫu') || u.includes('thuê web') || u.includes('làm web')) {
    return { templateCodes: ['F1', 'A1', 'P2'] };
  }

  if (u.includes('chatbot') || u.includes('chatbox') || u.includes('trợ lý ai') || u.includes('24/7')) {
    return { ctaType: 'chatbot', showLeadForm: u.includes('đăng ký') || u.includes('cài đặt') };
  }

  if (
    u.includes('50k') ||
    u.includes('50.000') ||
    u.includes('bảng giá') ||
    u.includes('giá') ||
    u.includes('svip') ||
    u.includes('ssvip') ||
    u.includes('thanh toán')
  ) {
    return { ctaType: 'pricing', showLeadForm: true };
  }

  if (u.includes('đăng ký') || u.includes('tư vấn') || u.includes('sđt') || u.includes('zalo') || u.includes('liên hệ')) {
    return { showLeadForm: true };
  }

  return {};
}

function InlineLeadCaptureCard({
  defaultName,
  zaloUrl,
}: {
  defaultName: string;
  zaloUrl: string;
}) {
  const [shopName, setShopName] = useState(defaultName);
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorText(null);

    const digits = phone.replace(/[\s.-]/g, '');
    if (!/^(\+84|0)[35789]\d{8}$/.test(digits)) {
      setErrorText('Nhập SĐT Việt Nam 10 số (VD: 0912345678).');
      return;
    }

    const cleanName = shopName.trim() || 'Khách hỏi qua Robi AI';
    setSubmitting(true);
    try {
      await supabase.from('demo_requests').insert({
        shop_name: cleanName,
        phone_zalo: digits,
        industry: 'Tư vấn từ Robi AI Chatbot',
        service_type: 'Tư vấn Web Store & AI Chatbot',
        note: 'Khách để lại SĐT trực tiếp trong cửa sổ chat Bé Robot AI Robi',
        status: 'new',
      });
    } catch {
      // Local backup handles offline or permission errors smoothly
    }

    saveLocalRequest({
      id: `robi-${Date.now()}`,
      created_at: new Date().toISOString(),
      shop_name: cleanName,
      phone_zalo: digits,
      industry: 'Tư vấn từ Robi AI Chatbot',
      service_type: 'Tư vấn Web Store & AI Chatbot',
      note: 'Khách để lại SĐT trực tiếp trong cửa sổ chat Bé Robot AI Robi',
      status: 'new',
    });

    setSubmitting(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="mt-2 rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-900 flex items-start gap-2">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Robi đã ghi nhận SĐT {phone}!</p>
          <p className="text-[11px] text-emerald-800 mt-0.5">
            Đội ngũ Web Store sẽ nhắn Zalo gửi link demo sớm nhất.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-2 rounded-xl bg-slate-50 border border-slate-200/90 p-2.5 space-y-2"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F291E]">
          <PhoneCall className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>Để lại SĐT/Zalo nhận tư vấn nhanh</span>
        </span>
        <a
          href={zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#0068FF] hover:underline shrink-0"
        >
          <span>Zalo</span>
          <ExternalLink className="w-2.5 h-2.5" />
        </a>
      </div>
      <div className="grid grid-cols-1 gap-1.5">
        <input
          type="text"
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
          placeholder="Tên bạn / Tên shop (tùy chọn)"
          maxLength={80}
          className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
        />
        <div className="flex items-center gap-1.5">
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="SĐT / Zalo (VD: 0343...)"
            required
            maxLength={15}
            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold whitespace-nowrap cursor-pointer disabled:opacity-60 inline-flex items-center gap-1"
          >
            {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Gửi'}
          </button>
        </div>
      </div>
      {errorText && <p className="text-[11px] font-medium text-rose-600">{errorText}</p>}
    </form>
  );
}

export function RobiChatWidget({
  activePage,
  onOpenTemplate,
  onOpenChatbot,
  onNavigatePricing,
}: RobiChatWidgetProps) {
  const { user, displayName } = useAuth();
  const { settings } = useSiteSettings();
  const zaloUrl = settings.brand.zaloUrl || CONTACT_CHANNELS.zaloUrl;
  const hotlineDisplay = settings.brand.hotlineDisplay || CONTACT_CHANNELS.phoneDisplay;
  const [isOpen, setIsOpen] = useState(false);
  const [pageContext, setPageContext] = useState<PageContext>('home');
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadStoredRobiMessages());
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [nudgeMessage, setNudgeMessage] = useState<string | null>(null);
  const [nudgeSilenced, setNudgeSilenced] = useState(false);
  const [hasUnreadHint, setHasUnreadHint] = useState(true);

  const nudgeIndexRef = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Persist conversation memory in localStorage so Robi remembers across tab switches & reloads
  useEffect(() => {
    try {
      window.localStorage.setItem(ROBI_MEMORY_STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  // Track activePage & scroll section for Context-Aware AI guidance
  useEffect(() => {
    if (activePage !== 'home') {
      setPageContext(activePage);
      return;
    }

    let rafId = 0;
    const detectSection = () => {
      const triggerY = window.scrollY + window.innerHeight * 0.38;
      const pricingEl = document.getElementById('bang-gia');
      const templatesEl = document.getElementById('kho-mau');
      const chatbotEl = document.getElementById('ai-chatbot-preview');

      if (pricingEl && pricingEl.offsetTop <= triggerY) {
        setPageContext('pricing');
      } else if (templatesEl && templatesEl.offsetTop <= triggerY) {
        setPageContext('templates');
      } else if (chatbotEl && chatbotEl.offsetTop <= triggerY) {
        setPageContext('chatbot');
      } else {
        setPageContext('home');
      }
    };

    const onScroll = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(detectSection);
    };

    detectSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, [activePage]);

  // Timed & context-change Speech Bubble Nudge (auto-hides after 4.8s, stops if dismissed or chat open)
  useEffect(() => {
    if (isOpen || nudgeSilenced) {
      setNudgeMessage(null);
      return;
    }

    let hideTimer = 0;
    const showNextNudge = () => {
      const pool = CONTEXT_NUDGES[pageContext] ?? CONTEXT_NUDGES.home;
      const msg = pool[nudgeIndexRef.current % pool.length];
      nudgeIndexRef.current += 1;
      setNudgeMessage(msg);

      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(() => {
        setNudgeMessage(null);
      }, 4800);
    };

    const initialTimer = window.setTimeout(showNextNudge, 4500);
    const interval = window.setInterval(showNextNudge, 18000);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearTimeout(hideTimer);
      window.clearInterval(interval);
    };
  }, [pageContext, isOpen, nudgeSilenced]);

  // Auto-scroll to newest chat bubble
  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoading, isOpen]);

  // Focus input when opening chat & close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 140);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
      };

      const nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setInput('');
      setIsLoading(true);

      try {
        const apiMessages = nextHistory
          .filter((m) => m.id !== 'welcome')
          .slice(-8)
          .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));

        const callChatApi = async () =>
          fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              pageContext,
              messages: apiMessages,
            }),
          });

        let response = await callChatApi();
        // Automatic 1-time quick retry on transient 5xx hiccups only (never double-fire on 429)
        if (response.status >= 500 && response.status < 600) {
          await new Promise((r) => window.setTimeout(r, 350));
          response = await callChatApi();
        }

        const contentType = response.headers.get('content-type') || '';
        const data = contentType.includes('application/json')
          ? ((await response.json().catch(() => ({}))) as {
              reply?: string;
              error?: string;
            })
          : {};

        const replyText =
          typeof data.reply === 'string' && data.reply.trim()
            ? data.reply.trim()
            : data.error ||
              (response.status === 404
                ? 'API trò chuyện của Robi chưa được bật trên máy chủ triển khai (404). Bạn hãy deploy lại kèm thư mục /api và cấu hình GEMINI_API_KEY nhé!'
                : 'Kết nối AI vừa bị gián đoạn xíu á 😅 Bạn thử gửi lại giúp Robi hoặc nhắn Zalo trực tiếp nha!');

        const attachments = response.ok ? inferRichAttachments(trimmed) : {};

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: replyText,
            ...attachments,
          },
        ]);
      } catch {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-err-${Date.now()}`,
            role: 'assistant',
            content:
              'Ui kết nối mạng vừa bị gián đoạn xíu á 😅 Bạn kiểm tra mạng rồi gửi lại câu vừa rồi giúp mình nha!',
          },
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages, pageContext],
  );

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleOpenWidget = () => {
    setIsOpen(true);
    setHasUnreadHint(false);
    setNudgeMessage(null);
  };

  const handleResetChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setInput('');
    try {
      window.localStorage.removeItem(ROBI_MEMORY_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const showInitialQuickReplies = messages.length <= 1 && !isLoading;

  if (!isOpen) {
    return (
      <RobotMascot
        onClick={handleOpenWidget}
        nudgeMessage={nudgeMessage}
        onDismissNudge={() => {
          setNudgeMessage(null);
          setNudgeSilenced(true);
        }}
        hasUnreadHint={hasUnreadHint}
      />
    );
  }

  return (
    <section
      aria-label="Cửa sổ trò chuyện Bé Robot AI Robi"
      className="robi-chat-enter fixed right-3 sm:right-5 bottom-[74px] sm:bottom-[82px] z-50 w-[94vw] sm:w-[450px] lg:w-[500px] xl:w-[540px] h-[74vh] sm:h-[600px] lg:h-[650px] max-h-[calc(100vh-96px)] flex flex-col rounded-2xl bg-white border border-slate-200/95 shadow-[0_24px_64px_-16px_rgba(15,23,42,0.38)] overflow-hidden"
    >
      {/* Chat Window Header */}
      <header className="shrink-0 bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] text-white px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="relative w-10 h-10 rounded-full bg-white/14 border border-sky-300/35 flex items-center justify-center shrink-0">
            <RobiMiniAvatar className="w-9 h-9" />
            <span
              aria-hidden="true"
              className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0F172A]"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm sm:text-[15px] font-bold leading-tight truncate">Bé Robot AI Robi</h2>
              <span className="px-1.5 py-0.5 rounded bg-sky-400/20 border border-sky-300/30 text-[10px] font-semibold text-sky-100 shrink-0">
                AI
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-sky-100/90 flex items-center gap-1.5 truncate mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              <span className="truncate">Trợ lý AI Web Store trực 24/7</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleResetChat}
            title="Làm mới cuộc trò chuyện"
            aria-label="Làm mới cuộc trò chuyện"
            className="w-8 h-8 rounded-lg hover:bg-white/15 text-sky-100 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            title="Thu nhỏ"
            aria-label="Thu nhỏ khung chat"
            className="w-8 h-8 rounded-lg hover:bg-white/15 text-sky-100 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            title="Đóng"
            aria-label="Đóng khung chat"
            className="w-8 h-8 rounded-lg hover:bg-white/15 text-sky-100 hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Subtle Context Indicator Bar */}
      <div className="shrink-0 px-4 py-2 bg-[#F8FAFC] border-b border-slate-200/80 flex items-center justify-between gap-2 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
          <Sparkles className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
          <span className="truncate">
            {pageContext === 'pricing'
              ? 'Đang hỗ trợ mục Bảng giá'
              : pageContext === 'templates'
                ? 'Đang hỗ trợ mục Kho 14 mẫu'
                : pageContext === 'chatbot'
                  ? 'Đang hỗ trợ dịch vụ AI Chatbot'
                  : pageContext === 'profile'
                    ? 'Đang hỗ trợ Hồ sơ & Nâng hạng'
                    : 'Hỏi mẫu web, bảng giá hoặc tám chuyện cùng Robi'}
          </span>
        </span>
        <a
          href={zaloUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#0068FF] hover:underline shrink-0"
        >
          Zalo {hotlineDisplay}
        </a>
      </div>

      {/* Chat Messages Area — Vertical Scroll Only (Zero Horizontal Scroll) */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden preview-scroll px-4 py-3.5 space-y-3.5 bg-[#FBF9F5]/75">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          const matchedTemplates = (msg.templateCodes ?? [])
            .map((code) => STORE_TEMPLATES.find((t) => t.code === code))
            .filter((t): t is StoreTemplate => Boolean(t));

          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2.5 min-w-0 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-full bg-white border border-slate-200 shadow-2xs flex items-center justify-center shrink-0 mb-0.5">
                  <RobiMiniAvatar className="w-7 h-7" />
                </div>
              )}

              <div className={`min-w-0 max-w-[88%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
                <div
                  className={`w-full rounded-2xl px-3.5 py-2.5 text-[13.5px] sm:text-sm shadow-2xs break-words [overflow-wrap:anywhere] ${
                    isUser
                      ? 'bg-[#2563EB] text-white rounded-br-sm'
                      : 'bg-white border border-slate-200/90 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {isUser ? (
                    <p className="leading-[1.55] break-words">{msg.content}</p>
                  ) : (
                    <SafeChatText text={msg.content} />
                  )}

                  {/* Rich UI: Recommended Template Cards (Full Info, No Horizontal Overflow) */}
                  {!isUser && matchedTemplates.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {matchedTemplates.map((tpl) => (
                        <div
                          key={tpl.id}
                          className="rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 flex items-center gap-3 hover:border-[#2563EB]/45 transition-colors min-w-0"
                        >
                          <SafeImage
                            src={tpl.heroImage}
                            alt={tpl.name}
                            fallbackLabel={tpl.code}
                            className="w-14 h-14 rounded-lg object-cover shrink-0 border border-slate-200"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded bg-[#0F291E] text-[#FDE68A] font-mono text-[10px] font-bold shrink-0">
                                {tpl.code}
                              </span>
                              <span className="text-[11px] font-bold text-[#991B1B]">
                                {tpl.tier === 'free'
                                  ? 'Miễn phí 0đ'
                                  : tpl.tier === 'flagship'
                                    ? 'Flagship Pro+'
                                    : 'Gói Pro'}
                              </span>
                            </div>
                            <p className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug mt-0.5 line-clamp-2">
                              {tpl.name}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsOpen(false);
                              onOpenTemplate(tpl);
                            }}
                            className="px-3 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Xem mẫu</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Rich UI: Direct Action Shortcuts */}
                  {!isUser && msg.ctaType === 'chatbot' && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onOpenChatbot();
                      }}
                      className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-[#FDE68A] text-xs font-bold cursor-pointer transition-colors"
                    >
                      <Bot className="w-3.5 h-3.5" />
                      <span>Mở trang AI Chatbot &amp; Bảng giá</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {!isUser && msg.ctaType === 'pricing' && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onNavigatePricing();
                      }}
                      className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      <Tag className="w-3.5 h-3.5 text-[#FDE68A]" />
                      <span>Xem chi tiết Bảng giá 0đ – 149k</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#FDE68A]" />
                    </button>
                  )}

                  {/* Rich UI: Inline Phone/Zalo Lead Capture Card */}
                  {!isUser && msg.showLeadForm && (
                    <InlineLeadCaptureCard
                      defaultName={user ? displayName : ''}
                      zaloUrl={zaloUrl}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Quick Reply Chips on Welcome */}
        {showInitialQuickReplies && (
          <div className="pl-9 flex flex-col gap-1.5 pt-1">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => void sendMessage(qr)}
                className="text-left px-3 py-2 rounded-xl bg-white hover:bg-[#EFF6FF] border border-[#2563EB]/25 hover:border-[#2563EB] text-xs font-semibold text-[#1E3A8A] transition-colors cursor-pointer flex items-center justify-between gap-2 shadow-2xs"
              >
                <span>{qr}</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              </button>
            ))}
          </div>
        )}

        {/* Typing Indicator */}
        {isLoading && (
          <div className="flex items-end gap-2 justify-start">
            <div className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0">
              <RobiMiniAvatar className="w-6 h-6" />
            </div>
            <div className="rounded-2xl rounded-bl-sm bg-white border border-slate-200 px-3.5 py-2.5 inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-bounce" />
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-bounce"
                style={{ animationDelay: '150ms' }}
              />
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#2563EB] animate-bounce"
                style={{ animationDelay: '300ms' }}
              />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Footer: Input + Send + Groq attribution */}
      <footer className="shrink-0 bg-white border-t border-slate-200/90 px-3 pt-2.5 pb-2">
        <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Hỏi Robi về mẫu web, giá 50k, AI Chatbot..."
            maxLength={500}
            disabled={isLoading}
            className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] transition-colors disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            aria-label="Gửi tin nhắn cho Robi"
            className="w-10 h-10 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-400 text-white inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
        <p className="mt-1.5 text-center text-[10px] font-medium text-slate-400">
          Trợ lý AI thông minh • Ghi nhớ hội thoại • Web Store
        </p>
      </footer>
    </section>
  );
}
