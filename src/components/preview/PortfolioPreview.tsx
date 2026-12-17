import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { type PortfolioProject, type StoreTemplate } from '../../data/templates';
import { SafeImage } from '../SafeImage';

interface PortfolioPreviewProps {
  template: StoreTemplate;
  isMobileView: boolean;
  onShowToast: (msg: string) => void;
  onSwitchTemplateCode?: (code: StoreTemplate['code']) => void;
}

export function PortfolioPreview({
  template,
  isMobileView,
  onShowToast,
  onSwitchTemplateCode,
}: PortfolioPreviewProps) {
  const data = template.portfolioData;
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const projectsCount = data?.projects.length ?? 0;

  useEffect(() => {
    if (paused || projectsCount <= 1 || activeProject) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % projectsCount);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [paused, projectsCount, activeProject]);

  if (!data) return null;

  const categories = ['Tất cả', ...Array.from(new Set(data.projects.map((p) => p.category)))];
  const visibleProjects =
    selectedCategory === 'Tất cả'
      ? data.projects
      : data.projects.filter((p) => p.category === selectedCategory);
  const featuredSlide = data.projects[slideIdx] ?? data.projects[0];

  const openZaloContact = () => {
    onShowToast(`Đang mở kết nối Zalo ${data.ownerName} (${data.zaloPhone})`);
  };

  return (
    <div className="bg-[#F5F3EE] text-[#0A0A0A] min-h-full">
      {/* Swiss Gallery Top Masthead */}
      <header className="sticky top-0 z-20 bg-[#F5F3EE]/95 backdrop-blur-md border-b border-[#DCD6CC] px-4 sm:px-7 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-7 h-7 bg-[#0A0A0A] text-[#F5F3EE] font-mono text-xs font-bold inline-flex items-center justify-center shrink-0">
            MA
          </span>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-extrabold tracking-[0.06em] uppercase text-[#0A0A0A] truncate">
              {data.ownerName}
            </p>
            <p className="text-[10px] font-mono text-[#6B665E] truncate">{template.storeDomain}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`https://zalo.me/${data.zaloPhone}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={openZaloContact}
            className="inline-flex items-center gap-1.5 bg-[#E11D48] hover:bg-[#BE123C] text-white px-3.5 py-2 text-xs font-bold tracking-wide transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Liên hệ Zalo
          </a>
        </div>
      </header>

      {/* Gallery Monograph Hero + Interactive Featured Work Exhibition Carousel */}
      <section className="border-b border-[#DCD6CC] bg-[#0A0A0A] text-[#F5F3EE]">
        <div
          className={`max-w-5xl mx-auto px-4 sm:px-7 ${
            isMobileView ? 'py-6 space-y-6' : 'py-10 grid grid-cols-12 gap-8 items-center'
          }`}
        >
          {/* Left Editorial Identity */}
          <div className={isMobileView ? '' : 'col-span-6 space-y-4'}>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em] text-[#FDA4AF]">
              <span className="inline-block w-2 h-2 bg-[#E11D48]" />
              <span>{data.availabilityLabel}</span>
            </div>

            <h1
              className={`font-holiday-serif font-semibold leading-[1.06] tracking-tight text-white ${
                isMobileView ? 'text-2xl mt-2' : 'text-4xl lg:text-[44px]'
              }`}
            >
              {data.ownerName} —{' '}
              <span className="italic text-[#E5DFD6]">{data.roleTitle}</span>
            </h1>

            <p className="mt-3 text-xs sm:text-sm text-[#B8B2A8] leading-relaxed max-w-lg">
              {data.bio}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] font-mono text-[#9E978D]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#E11D48]" />
                {data.location}
              </span>
              <span>·</span>
              <span>{data.projects.length} DỰ ÁN CHỌN LỌC</span>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href={`https://zalo.me/${data.zaloPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={openZaloContact}
                className="inline-flex items-center gap-2 bg-white text-[#0A0A0A] hover:bg-[#F5F3EE] px-4 py-2.5 text-xs font-extrabold uppercase tracking-[0.08em] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#E11D48]" />
                Nhận báo giá nhanh
              </a>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('f1-projects-grid');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 border border-white/25 hover:border-white text-white px-4 py-2.5 text-xs font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                Kho tác phẩm
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Interactive Exhibition Case-Study Carousel */}
          <div
            className={isMobileView ? '' : 'col-span-6'}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="border border-white/15 bg-[#141414] overflow-hidden">
              <div className="relative aspect-[16/11] bg-[#1C1C1C] overflow-hidden">
                {data.projects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    aria-hidden={idx !== slideIdx}
                    onClick={() => setActiveProject(proj)}
                    className={`absolute inset-0 transition-opacity duration-500 cursor-pointer ${
                      idx === slideIdx ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    <SafeImage
                      src={proj.image}
                      alt={proj.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/92 via-[#0A0A0A]/25 to-transparent" />
                    <div className="absolute top-3 left-3 bg-[#0A0A0A]/85 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-white border border-white/15">
                      {proj.category} · {proj.year}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <p className="text-[11px] font-mono text-[#FDA4AF]">{proj.client}</p>
                      <p className="text-sm sm:text-base font-bold text-white leading-snug">
                        {proj.title}
                      </p>
                      <p className="mt-1 text-[11px] text-[#D4CEC5] line-clamp-1">
                        {proj.resultMetric}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Carousel Control Bar */}
              <div className="px-4 py-2.5 bg-[#0F0F0F] border-t border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-[#E11D48] tabular-nums">
                    0{slideIdx + 1} / 0{data.projects.length}
                  </span>
                  <div className="flex items-center gap-1">
                    {data.projects.map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSlideIdx(idx)}
                        aria-label={`Xem dự án ${idx + 1}`}
                        className={`h-1 transition-all cursor-pointer ${
                          idx === slideIdx ? 'w-6 bg-[#E11D48]' : 'w-2 bg-white/25 hover:bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {featuredSlide && (
                    <button
                      type="button"
                      onClick={() => setActiveProject(featuredSlide)}
                      className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-white bg-white/10 hover:bg-white/20 cursor-pointer"
                    >
                      Chi tiết
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSlideIdx((p) => (p - 1 + data.projects.length) % data.projects.length)}
                    aria-label="Dự án trước"
                    className="w-7 h-7 border border-white/15 hover:border-white text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((p) => (p + 1) % data.projects.length)}
                    aria-label="Dự án tiếp theo"
                    className="w-7 h-7 border border-white/15 hover:border-white text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Numbered Index for 3 Core Disciplines */}
      <section className="max-w-5xl mx-auto px-4 sm:px-7 py-8 border-b border-[#DCD6CC]">
        <div className="flex items-baseline justify-between gap-3 mb-5">
          <div>
            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#E11D48]">
              CHUYÊN MÔN &amp; DỊCH VỤ
            </p>
            <h2 className="mt-1 font-holiday-serif text-xl sm:text-2xl font-bold text-[#0A0A0A]">
              3 năng lực cốt lõi đồng hành cùng thương hiệu
            </h2>
          </div>
        </div>

        <div className={`grid ${isMobileView ? 'grid-cols-1 divide-y' : 'grid-cols-3 divide-x'} divide-[#DCD6CC] border border-[#DCD6CC] bg-white`}>
          {data.skills.map((skill, idx) => (
            <div key={skill.name} className="p-5 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-bold text-[#E11D48]">0{idx + 1}</span>
                <span className="text-[#6B665E] uppercase tracking-wider">{skill.level}</span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#0A0A0A]">{skill.name}</h3>
              <p className="text-xs text-[#544F48] leading-relaxed">{skill.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Exhibition Archive Grid */}
      <section id="f1-projects-grid" className="max-w-5xl mx-auto px-4 sm:px-7 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#E11D48]">
              SELECTED ARCHIVE
            </p>
            <h2 className="mt-1 font-holiday-serif text-xl sm:text-2xl font-bold text-[#0A0A0A]">
              Bấm vào từng dự án để xem hồ sơ chi tiết
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-bold tracking-wide transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0A0A0A] text-[#F5F3EE]'
                    : 'bg-white text-[#544F48] border border-[#DCD6CC] hover:border-[#0A0A0A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className={`grid ${isMobileView ? 'grid-cols-1' : 'grid-cols-2'} gap-5`}>
          {visibleProjects.map((project, idx) => (
            <button
              key={project.id}
              type="button"
              onClick={() => setActiveProject(project)}
              className="group text-left bg-white border border-[#DCD6CC] hover:border-[#0A0A0A] transition-all flex flex-col cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAE5DC] relative">
                <SafeImage
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-[#0A0A0A] text-[#F5F3EE] px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider">
                  0{idx + 1} · {project.category}
                </span>
              </div>
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#6B665E]">
                    <span>{project.client}</span>
                    <span>{project.year}</span>
                  </div>
                  <h3 className="mt-1 text-base font-extrabold text-[#0A0A0A] group-hover:text-[#E11D48] transition-colors">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#544F48] line-clamp-2 leading-relaxed">
                    {project.summary}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#ECE7DF] flex items-center justify-between text-xs font-bold text-[#0A0A0A]">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#E11D48]">
                    Xem Case Study
                  </span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Social Links & Direct Zalo CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-7 pb-9">
        <div className="bg-white border border-[#DCD6CC] p-5 sm:p-6">
          <div className={`grid ${isMobileView ? 'grid-cols-1 gap-5' : 'grid-cols-12 gap-6 items-center'}`}>
            <div className={isMobileView ? '' : 'col-span-7'}>
              <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#E11D48]">
                CONNECT &amp; CHANNELS
              </p>
              <h3 className="mt-1 font-holiday-serif text-lg font-bold text-[#0A0A0A]">
                Theo dõi các dự án mới nhất của studio
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {data.socials.map((soc) => (
                  <button
                    key={soc.label}
                    type="button"
                    onClick={() => onShowToast(`Liên kết ${soc.label}: ${soc.handle}`)}
                    className="flex items-center justify-between gap-2 border border-[#DCD6CC] bg-[#FAF8F4] hover:border-[#0A0A0A] px-3 py-2.5 text-left transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0A0A0A]">{soc.label}</p>
                      <p className="text-[11px] font-mono text-[#6B665E] truncate">{soc.handle}</p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-[#6B665E] shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            <div className={`${isMobileView ? '' : 'col-span-5'} bg-[#0A0A0A] text-[#F5F3EE] p-5`}>
              <p className="text-sm font-extrabold">Cần thiết kế bộ nhận diện hoặc Landing Page?</p>
              <p className="mt-1.5 text-xs text-[#B8B2A8] leading-relaxed">
                Nhắn tin Zalo trực tiếp để trao đổi yêu cầu và nhận báo giá chi tiết trong 15 phút.
              </p>
              <a
                href={`https://zalo.me/${data.zaloPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={openZaloContact}
                className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-[#E11D48] hover:bg-[#BE123C] text-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Nhắn Zalo: {data.zaloPhone}
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Required Free Tier Footer Credit */}
      <footer className="border-t border-[#DCD6CC] bg-white px-4 sm:px-7 py-5">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p className="text-xs font-semibold text-[#6B665E]">
            Website miễn phí 0đ · Tạo bởi <span className="text-[#0A0A0A] font-bold">Web Store</span>
          </p>
          {template.upgradeHint && onSwitchTemplateCode && template.upgradeTargetCode && (
            <button
              type="button"
              onClick={() => onSwitchTemplateCode(template.upgradeTargetCode!)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E11D48] hover:underline cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {template.upgradeHint}
            </button>
          )}
        </div>
      </footer>

      {/* Project Detail Lightbox */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 bg-[#0A0A0A]/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="w-full max-w-lg bg-[#F5F3EE] border border-[#0A0A0A] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-[#1C1C1C] shrink-0">
              <SafeImage
                src={activeProject.image}
                alt={activeProject.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className="absolute top-3 right-3 w-8 h-8 bg-[#0A0A0A] text-white inline-flex items-center justify-center hover:bg-[#E11D48] cursor-pointer"
                aria-label="Đóng chi tiết dự án"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-4">
              <div>
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#E11D48]">
                  {activeProject.client} · {activeProject.category} ({activeProject.year})
                </p>
                <h3 className="mt-1 font-holiday-serif text-xl font-bold text-[#0A0A0A]">
                  {activeProject.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[#4A453E] leading-relaxed">
                  {activeProject.summary}
                </p>
              </div>

              <div className="bg-white border border-[#DCD6CC] p-3.5">
                <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#6B665E]">
                  Kết quả đạt được
                </p>
                <p className="mt-1 text-xs sm:text-sm font-extrabold text-[#0A0A0A]">
                  {activeProject.resultMetric}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold text-[#0A0A0A] mb-2">Hạng mục bàn giao:</p>
                <ul className="space-y-1.5">
                  {activeProject.deliverables.map((item) => (
                    <li key={item} className="flex items-center gap-2 text-xs text-[#3D3933]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#E11D48] shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                <a
                  href={`https://zalo.me/${data.zaloPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={openZaloContact}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#E11D48] hover:bg-[#BE123C] text-white py-2.5 text-xs font-bold uppercase tracking-wider"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Đặt thiết kế tương tự qua Zalo
                </a>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="border border-[#0A0A0A] px-4 py-2.5 text-xs font-bold text-[#0A0A0A] hover:bg-white cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
