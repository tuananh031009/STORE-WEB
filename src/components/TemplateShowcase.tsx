import { useState } from 'react';
import {
  Check,
  Eye,
  ArrowUpRight,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Gift,
  Crown,
  Lock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  STORE_TEMPLATES,
  TEMPLATE_GROUP_CHIPS,
  TEMPLATE_TIER_TABS,
  type StoreTemplate,
  type TemplateCategoryGroup,
  type TemplateTier,
} from '../data/templates';
import { useAuth } from '../contexts/AuthContext';
import { TemplateWebMockup } from './TemplateWebMockup';
import { StoreBrandLogoMark } from './MagneticLogoItem';
import { ScrollReveal } from './ScrollReveal';
import { SectionHeader } from './SectionHeader';

const FEATURED_CODES: StoreTemplate['code'][] = ['P7', 'P6', 'P4'];
const INITIAL_VISIBLE_COUNT = 3;

interface TemplateShowcaseProps {
  onOpenPreview: (template: StoreTemplate) => void;
  onSelectTemplateForForm: (
    industry: string,
    templateCode?: string,
    tier?: TemplateTier,
  ) => void;
}

export function TemplateShowcase({
  onOpenPreview,
  onSelectTemplateForForm,
}: TemplateShowcaseProps) {
  const { canAccessPro } = useAuth();
  const [activeTier, setActiveTier] = useState<'all' | TemplateTier>('all');
  const [activeGroup, setActiveGroup] = useState<'all' | TemplateCategoryGroup>('all');
  const [showAll, setShowAll] = useState(false);

  const filteredTemplates = STORE_TEMPLATES.filter((t) => {
    const matchTier = activeTier === 'all' || t.tier === activeTier;
    const matchGroup = activeGroup === 'all' || t.categoryGroup === activeGroup;
    return matchTier && matchGroup;
  }).sort((a, b) => {
    const idxA = FEATURED_CODES.indexOf(a.code);
    const idxB = FEATURED_CODES.indexOf(b.code);
    const rankA = idxA === -1 ? FEATURED_CODES.length : idxA;
    const rankB = idxB === -1 ? FEATURED_CODES.length : idxB;
    return rankA - rankB;
  });

  const hasMoreTemplates = filteredTemplates.length > INITIAL_VISIBLE_COUNT;
  const visibleTemplates = showAll
    ? filteredTemplates
    : filteredTemplates.slice(0, INITIAL_VISIBLE_COUNT);
  const remainingCount = Math.max(0, filteredTemplates.length - visibleTemplates.length);

  const handleCollapse = () => {
    setShowAll(false);
    const section = document.getElementById('kho-mau');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="kho-mau"
      className="section-band-tinted scroll-mt-14 py-11 sm:py-24 lg:py-28"
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SectionHeader
            index="01"
            label="Kho 14 mẫu · Chạy thử 100%"
            title={
              <>
                14 mẫu website thực tế —{' '}
                <span className="holiday-text-gradient font-holiday-serif italic">
                  12 mẫu 0đ &amp; 2 mẫu hạng Pro+
                </span>
              </>
            }
            description="Xem miễn phí 12 mẫu đa ngành ngay lập tức; nâng hạng Pro / SVIP / SSVIP để mở khóa 2 mẫu Flagship P6 & P7."
          />
        </ScrollReveal>

        {/* 2-Layer Compact Filter Bar: Tier Tabs + Category Group Chips */}
        <ScrollReveal delay={40}>
          <div className="mt-6 sm:mt-8 rounded-2xl bg-white/95 border border-[#E5DDD2] p-3 sm:p-4 shadow-xs space-y-3">
            {/* Layer 1: Tier Tabs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div
                role="tablist"
                aria-label="Lọc theo phân khúc miễn phí hoặc Pro"
                className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0"
              >
                {TEMPLATE_TIER_TABS.map((tab) => {
                  const isActive = activeTier === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveTier(tab.id);
                        setShowAll(false);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer border ${
                        isActive
                          ? tab.id === 'free'
                            ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                            : tab.id === 'pro'
                            ? 'bg-[#991B1B] text-white border-[#991B1B] shadow-xs'
                            : 'bg-[#0F291E] text-[#FDE68A] border-[#0F291E] shadow-xs'
                          : 'bg-[#FBF9F5] text-[#4A5550] border-[#E5DDD2] hover:text-[#141A17] hover:border-[#CA9438]'
                      }`}
                    >
                      {tab.id === 'free' && <Gift className="w-3.5 h-3.5" />}
                      {tab.id === 'pro' && <Crown className="w-3.5 h-3.5 text-[#FDE68A]" />}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-[11px] sm:text-xs font-semibold text-[#5C6661] shrink-0">
                Đang hiển thị{' '}
                <strong className="text-[#141A17]">{visibleTemplates.length}</strong> /{' '}
                {filteredTemplates.length} mẫu
              </span>
            </div>

            {/* Layer 2: Category Group Chips */}
            <div className="pt-2.5 border-t border-[#EFE8DE] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-semibold text-[#5C6661] mr-1 shrink-0">
                Chủ đề:
              </span>
              {TEMPLATE_GROUP_CHIPS.map((chip) => {
                const active = activeGroup === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => {
                      setActiveGroup(chip.id);
                      setShowAll(false);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FDF6E7] text-[#991B1B] border border-[#D4A03E]'
                        : 'bg-white text-[#4A5550] border border-[#E5DDD2] hover:bg-[#FBF9F5]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Compact Guarantee Callout Bar */}
        <ScrollReveal delay={60}>
          <div className="mt-4 sm:mt-6 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#0C2219] via-[#133226] to-[#3B1214] text-white p-3.5 sm:p-5 border border-[#D4A03E]/30 shadow-[0_18px_44px_-22px_rgba(15,41,30,0.45)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-0.5 max-w-2xl">
                <p className="text-[11px] sm:text-xs font-medium text-[#FDE68A] tracking-wide">
                  Trải nghiệm trước — Chỉ trả phí khi bạn thực sự ưng ý
                </p>
                <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                  Bấm “Chạy thử mẫu” để kiểm tra từng nút bấm, lọc sản phẩm, đặt lịch &amp; quét VietQR ngay
                </h3>
              </div>

              <div className="flex flex-wrap gap-2 text-[11px] sm:text-xs text-[#F3EDE2] shrink-0">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-[#FDE68A]/20 px-3 py-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
                  <span>12 mẫu Miễn phí 0đ</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-[#FDE68A]/20 px-3 py-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#FDE68A] shrink-0" />
                  <span>Chuẩn điện thoại &amp; PC</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-[#FDE68A]/20 px-3 py-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>P6 &amp; P7 độc quyền Pro / SVIP / SSVIP</span>
                </span>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Responsive 1 / 2 / 3 Column Template Cards Grid */}
        {filteredTemplates.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white border border-[#E5DDD2] p-8 text-center">
            <p className="text-sm font-bold text-[#141A17]">
              Không có mẫu nào khớp bộ lọc đang chọn.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveTier('all');
                setActiveGroup('all');
                setShowAll(false);
              }}
              className="mt-3 px-4 py-2 rounded-xl bg-[#0F291E] text-white text-xs font-bold cursor-pointer"
            >
              Xem lại toàn bộ {STORE_TEMPLATES.length} mẫu
            </button>
          </div>
        ) : (
          <>
          <div className="mt-6 sm:mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {visibleTemplates.map((template, idx) => {
              const isFree = template.tier === 'free';
              const isLockedPro = !isFree && !canAccessPro;
              return (
                <ScrollReveal key={template.id} delay={(idx % 3) * 60} className="h-full">
                  <article
                    className={`surface-card group h-full rounded-2xl overflow-hidden flex flex-col justify-between border transition-all duration-300 hover:-translate-y-1 ${
                      isFree
                        ? 'border-emerald-200/90 hover:border-emerald-400'
                        : 'border-[#E5DDD2] hover:border-[#CA9438]'
                    }`}
                  >
                    <div>
                      {/* Clean Card Header Strip (Keeps Full-Website Preview 100% Unobstructed) */}
                      <div className="px-3.5 py-2.5 bg-[#FCF9F4] border-b border-[#EAE2D6] flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-2 min-w-0">
                          <StoreBrandLogoMark templateId={template.id} className="w-6 h-6" />
                          <span className="font-mono text-[11px] font-extrabold text-[#141A17] shrink-0">
                            {template.code}
                          </span>
                          <span className="text-[11px] font-medium text-[#5C6661] font-mono truncate">
                            {template.storeDomain}
                          </span>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 border ${
                            isFree
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : isLockedPro
                                ? 'bg-[#991B1B] text-[#FDE68A] border-[#D4A03E]/50'
                                : 'bg-[#0F291E] text-[#FDE68A] border-[#D4A03E]/60'
                          }`}
                        >
                          {isFree ? (
                            <>
                              <Gift className="w-3 h-3" />
                              <span>Miễn phí 0đ</span>
                            </>
                          ) : isLockedPro ? (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Hạng Pro+</span>
                            </>
                          ) : (
                            <>
                              <Crown className="w-3 h-3" />
                              <span>Đã mở Pro+</span>
                            </>
                          )}
                        </span>
                      </div>

                      {/* Full-Website Interface Browser Preview */}
                      <div className="relative aspect-[16/11] bg-[#F5EFE6] border-b border-[#E5DDD2] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => onOpenPreview(template)}
                          aria-label={
                            isLockedPro
                              ? `Mẫu ${template.name} yêu cầu hạng Pro trở lên`
                              : `Mở demo tương tác toàn giao diện mẫu ${template.name}`
                          }
                          className="w-full h-full block cursor-pointer focus-visible:outline-none text-left"
                        >
                          <TemplateWebMockup template={template} compact />
                        </button>
                      </div>

                      {/* Card Body */}
                      <div className="p-4 sm:p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#5C6661] truncate">
                            {template.categoryLabel}
                          </span>
                          <span
                            className={`text-[11px] font-bold tabular-nums shrink-0 ${
                              isFree ? 'text-emerald-700' : 'text-[#991B1B]'
                            }`}
                          >
                            {template.badgePrice}
                          </span>
                        </div>

                        <h3 className="mt-1.5 text-base sm:text-[17px] font-bold text-[#141A17] leading-snug flex items-start gap-2">
                          <span
                            className={`mt-0.5 px-1.5 py-0.5 rounded-md font-mono text-[11px] font-extrabold shrink-0 border ${
                              isFree
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                : 'bg-[#FDF6E7] border-[#E5C687] text-[#991B1B]'
                            }`}
                          >
                            {template.code}
                          </span>
                          <span>{template.name}</span>
                        </h3>

                        <ul className="mt-3 space-y-2">
                          {template.features.map((feat) => (
                            <li
                              key={feat}
                              className="flex items-start gap-2 text-xs text-[#4A5550] leading-relaxed"
                            >
                              <Check
                                className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                                  isFree ? 'text-emerald-600' : 'text-[#14532D]'
                                }`}
                                strokeWidth={2.5}
                              />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>

                        {isFree && template.upgradeHint && (
                          <div className="mt-3.5 rounded-xl bg-[#FDF6E7]/85 border border-[#E5C687]/70 px-3 py-2 text-[11px] text-[#7C2D12] leading-snug">
                            <span className="font-semibold">{template.upgradeHint}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Footer CTAs */}
                    <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenPreview(template)}
                        className={`flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          isFree
                            ? 'bg-emerald-700 hover:bg-emerald-800'
                            : isLockedPro
                              ? 'bg-[#991B1B] hover:bg-[#7F1D1D]'
                              : 'bg-[#0F291E] hover:bg-[#163B2B]'
                        }`}
                      >
                        {isLockedPro ? (
                          <>
                            <Lock className="w-3.5 h-3.5 text-[#FDE68A]" />
                            <span>Mở khóa Pro+</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5 text-[#FDE68A]" />
                            <span>Chạy thử mẫu</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onSelectTemplateForForm(
                            template.formIndustryValue,
                            template.code,
                            template.tier,
                          )
                        }
                        className="min-h-[42px] inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl border border-[#D8CEBF] bg-white hover:bg-[#FDF6E7] hover:border-[#CA9438] text-[#141A17] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <span>Chọn {template.code}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#991B1B]" />
                      </button>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>

          {hasMoreTemplates && (
            <div className="mt-7 sm:mt-10 flex flex-col items-center gap-2 text-center">
              {!showAll ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowAll(true)}
                    className="btn-shine inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-2xl bg-[#0F291E] hover:bg-[#163B2B] active:scale-[0.98] text-white text-sm sm:text-[15px] font-bold transition-all shadow-[0_14px_32px_-14px_rgba(15,41,30,0.5)] border border-[#D4A03E]/40 cursor-pointer"
                  >
                    <span>Xem thêm {remainingCount} mẫu website khác</span>
                    <ChevronDown className="w-4 h-4 text-[#FDE68A]" />
                  </button>
                  <p className="text-xs text-[#5C6661]">
                    Đang giới thiệu 3 mẫu nổi bật · Bấm để mở trọn bộ {filteredTemplates.length} mẫu chạy thử
                  </p>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleCollapse}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-white hover:bg-[#FDF6E7] border border-[#D8CEBF] hover:border-[#CA9438] text-[#141A17] text-sm font-bold transition-colors shadow-xs cursor-pointer"
                >
                  <span>Thu gọn lại 3 mẫu nổi bật</span>
                  <ChevronUp className="w-4 h-4 text-[#991B1B]" />
                </button>
              )}
            </div>
          )}
          </>
        )}
      </div>
    </section>
  );
}
