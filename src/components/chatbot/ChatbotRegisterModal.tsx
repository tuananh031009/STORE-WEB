import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { saveLocalRequest } from '../../lib/tierSystem';
import {
  buildFormattedLeadTicketText,
  buildGmailComposeHref,
  dispatchFormattedLeadEmail,
  formatVietnamTimestamp,
  generateLeadTicketCode,
  type DemoLeadInput,
} from '../../lib/leadEmail';
import { CONTACT_CHANNELS } from '../FloatingZaloButton';
import { CHATBOT_PLANS } from '../../data/chatbotDemoData';
import { useAuth } from '../../contexts/AuthContext';

interface ChatbotRegisterModalProps {
  isOpen: boolean;
  initialPlanService: string;
  onClose: () => void;
}

export function ChatbotRegisterModal({
  isOpen,
  initialPlanService,
  onClose,
}: ChatbotRegisterModalProps) {
  const { user, displayName } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [websiteOrIndustry, setWebsiteOrIndustry] = useState('');
  const [selectedPlan, setSelectedPlan] = useState(
    initialPlanService || CHATBOT_PLANS[1].serviceValue,
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<{
    lead: DemoLeadInput;
    submittedAt: string;
    ticketText: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedPlan(initialPlanService || CHATBOT_PLANS[1].serviceValue);
    setErrorMsg(null);
    setSubmitted(null);
    if (user && !fullName) {
      setFullName(displayName);
    }
  }, [isOpen, initialPlanService, user, displayName, fullName]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const validatePhone = (raw: string) => {
    const digits = raw.replace(/[\s.-]/g, '');
    return /^(\+84|0)[35789]\d{8}$/.test(digits);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);

    if (!fullName.trim()) {
      setErrorMsg('Vui lòng nhập họ tên hoặc tên shop của bạn.');
      return;
    }
    if (!validatePhone(phone)) {
      setErrorMsg('Số điện thoại / Zalo chưa đúng định dạng Việt Nam (10 số).');
      return;
    }

    setSubmitting(true);
    const ticketCode = generateLeadTicketCode();
    const submittedAt = formatVietnamTimestamp();
    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanWebOrIndustry = websiteOrIndustry.trim() || 'Chưa cung cấp web/ngành';
    const fullNote = `[AI CHATBOT · #${ticketCode}] Link web / Ngành hàng: ${cleanWebOrIndustry}${
      user?.email ? ` | Email: ${user.email}` : ''
    }`;

    let savedToSupabase = false;
    try {
      const { error } = await supabase.from('demo_requests').insert({
        shop_name: cleanName,
        phone_zalo: cleanPhone,
        industry: `AI Chatbot — ${cleanWebOrIndustry}`,
        service_type: selectedPlan,
        note: fullNote,
        status: 'new',
      });
      if (!error) {
        savedToSupabase = true;
      }
    } catch {
      // Fallback handled via local mirror + Gmail/Zalo
    }

    saveLocalRequest({
      id: `chatbot-${ticketCode}`,
      shop_name: cleanName,
      phone_zalo: cleanPhone,
      industry: `AI Chatbot — ${cleanWebOrIndustry}`,
      service_type: selectedPlan,
      note: fullNote,
      status: 'new',
      created_at: new Date().toISOString(),
    });

    const leadInput: DemoLeadInput = {
      ticketCode,
      shopName: cleanName,
      phone: cleanPhone,
      customerEmail: user?.email ?? undefined,
      templateCode: 'AI-CHATBOT',
      industry: cleanWebOrIndustry,
      need: selectedPlan,
      note: fullNote,
      savedToSupabase,
    };

    const ticketText = buildFormattedLeadTicketText(leadInput, submittedAt);
    void dispatchFormattedLeadEmail(leadInput, submittedAt);

    setSubmitted({ lead: leadInput, submittedAt, ticketText });
    setSubmitting(false);
  };

  const handleCopyTicket = async () => {
    if (!submitted) return;
    try {
      await navigator.clipboard.writeText(submitted.ticketText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Đăng ký tư vấn AI Chatbot Doanh Nghiệp"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1C14]/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="animate-modal-pop w-full max-w-md rounded-3xl bg-white border border-[#E5DDD2] shadow-[0_32px_90px_-24px_rgba(15,41,30,0.45)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-gradient-to-r from-[#0F291E] via-[#153728] to-[#234334] px-6 py-5 text-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ đăng ký"
            className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-white/12 hover:bg-white/22 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FDE68A]">
            AI Chatbot Doanh Nghiệp
          </p>
          <h3 className="mt-1 text-lg font-bold tracking-tight pr-8">
            Đăng ký dùng thử &amp; báo giá nhanh
          </h3>
        </div>

        <div className="p-6">
          {submitted ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-emerald-950">
                    Đã nhận đăng ký #{submitted.lead.ticketCode}
                  </p>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    Đội ngũ Web Store đã lưu thông tin và sẽ liên hệ Zalo{' '}
                    <strong>{submitted.lead.phone}</strong> trong ít phút để gửi bản AI chạy thử.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#FCF9F4] border border-[#E5DDD2] p-3.5 text-xs space-y-1.5 text-[#4A5550]">
                <div className="flex justify-between gap-2">
                  <span>Gói quan tâm</span>
                  <strong className="text-[#141A17] text-right">{submitted.lead.need}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span>Web / Ngành hàng</span>
                  <strong className="text-[#141A17] text-right">{submitted.lead.industry}</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={CONTACT_CHANNELS.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2.5 rounded-xl bg-[#0068FF] hover:bg-[#0055D4] text-white text-xs font-bold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Nhắn Zalo ngay</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={buildGmailComposeHref(submitted.lead, submitted.submittedAt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3.5 py-2.5 rounded-xl bg-white hover:bg-[#F5EFE6] border border-[#D8CEBF] text-[#141A17] text-xs font-bold transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#991B1B]" />
                  <span>Gửi qua Gmail</span>
                </a>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={handleCopyTicket}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6661] hover:text-[#141A17] cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? 'Đã chép phiếu' : 'Chép nội dung phiếu'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs font-bold cursor-pointer"
                >
                  Đóng lại
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-[#991B1B] flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="cb-reg-name"
                  className="block text-xs font-bold text-[#141A17] mb-1.5"
                >
                  Họ tên / Tên shop *
                </label>
                <input
                  id="cb-reg-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Nguyễn Minh Anh — Shop KOVA"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FCF9F4] border border-[#D8CEBF] text-sm text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#0F291E]"
                />
              </div>

              <div>
                <label
                  htmlFor="cb-reg-phone"
                  className="block text-xs font-bold text-[#141A17] mb-1.5"
                >
                  Số điện thoại / Zalo *
                </label>
                <input
                  id="cb-reg-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="VD: 0912 345 678"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FCF9F4] border border-[#D8CEBF] text-sm text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#0F291E]"
                />
              </div>

              <div>
                <label
                  htmlFor="cb-reg-web"
                  className="block text-xs font-bold text-[#141A17] mb-1.5"
                >
                  Link website hoặc Ngành hàng
                </label>
                <input
                  id="cb-reg-web"
                  type="text"
                  value={websiteOrIndustry}
                  onChange={(e) => setWebsiteOrIndustry(e.target.value)}
                  placeholder="VD: Thời trang nữ / shopcuaban.vn"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FCF9F4] border border-[#D8CEBF] text-sm text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#0F291E]"
                />
              </div>

              <div>
                <label
                  htmlFor="cb-reg-plan"
                  className="block text-xs font-bold text-[#141A17] mb-1.5"
                >
                  Gói AI Chatbot đã chọn
                </label>
                <select
                  id="cb-reg-plan"
                  value={selectedPlan}
                  onChange={(e) => setSelectedPlan(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FCF9F4] border border-[#D8CEBF] text-sm font-semibold text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#0F291E]"
                >
                  {CHATBOT_PLANS.map((plan) => (
                    <option key={plan.id} value={plan.serviceValue}>
                      {plan.name} — {plan.price}
                      {plan.unit ?? ''}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-shine w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-sm font-bold transition-all cursor-pointer disabled:opacity-60 shadow-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang gửi đăng ký...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 text-[#FDE68A]" />
                    <span>Gửi yêu cầu cài đặt AI</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
