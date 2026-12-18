import React, { useEffect, useMemo, useState, type RefObject } from 'react';
import {
  Search,
  Bookmark,
  ArrowRight,
  ArrowDown,
  ChevronDown,
  ChevronRight,
  MapPin,
  Clock,
  Phone,
  FileText,
  ZoomIn,
  X,
  Check,
  Sparkles,
  Calendar,
  BookOpen,
  SlidersHorizontal,
  ArrowLeft,
  Compass,
  Menu,
} from 'lucide-react';
import type { StoreTemplate } from '../../data/templates';
import { IMAGES } from '../../data/templates';
import { SafeImage } from '../SafeImage';
import { PreviewScrollReveal } from './PreviewScrollReveal';
import {
  VERA_COLLECTIONS,
  VERA_CRAFT_PILLARS,
  VERA_GALLERY_PROJECTS,
  VERA_JOURNAL_ARTICLES,
  VERA_PRESS_PARTNERS,
  VERA_PRODUCTS,
  VERA_SHOWROOMS,
  VERA_TIMELINE,
  type VeraCollectionId,
  type VeraGalleryProject,
  type VeraJournalArticle,
  type VeraMaterialTone,
  type VeraProduct,
  type VeraProductLine,
  type VeraShowroom,
} from './brandShowcase/veraLivingData';
import {
  BrandBrochureModal,
  BrandConsultationModal,
  BrandGalleryLightbox,
  BrandInquiryDrawer,
  BrandJournalModal,
  BrandShowroomMapModal,
  type ConsultationContext,
  type SavedInquiryItem,
} from './brandShowcase/BrandShowcaseModals';

interface BrandShowcasePreviewProps {
  template: StoreTemplate;
  isMobileView: boolean;
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  onShowToast: (msg: string) => void;
}

type VeraPageView = 'home' | 'catalog' | 'detail' | 'heritage' | 'showrooms' | 'journal';

const INQUIRY_STORAGE_KEY = 'vera_living_inquiry_list_v1';

export const BrandShowcasePreview: React.FC<BrandShowcasePreviewProps> = ({
  isMobileView,
  scrollContainerRef,
  onShowToast,
}) => {
  const [view, setView] = useState<VeraPageView>('home');
  const [lang, setLang] = useState<'vi' | 'en'>('vi');
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Catalog Filters
  const [selectedCollection, setSelectedCollection] = useState<'all' | VeraCollectionId>('all');
  const [selectedLine, setSelectedLine] = useState<'all' | VeraProductLine>('all');
  const [selectedMaterial, setSelectedMaterial] = useState<'all' | VeraMaterialTone>('all');
  const [catalogSearch, setCatalogSearch] = useState('');

  // Active Product Detail State
  const [activeProduct, setActiveProduct] = useState<VeraProduct>(VERA_PRODUCTS[0]);
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const [activeSwatchId, setActiveSwatchId] = useState<string>(VERA_PRODUCTS[0].swatches[0].id);
  const [specAccordionOpen, setSpecAccordionOpen] = useState<'specs' | 'care' | 'bespoke'>('specs');
  const [productZoomImage, setProductZoomImage] = useState<string | null>(null);

  // Homepage Interactive Craft Tab
  const [activeCraftId, setActiveCraftId] = useState<string>(VERA_CRAFT_PILLARS[0].id);

  // Showroom City Filter
  const [showroomCity, setShowroomCity] = useState<'Tất cả' | 'TP.HCM' | 'Hà Nội' | 'Đà Nẵng'>('Tất cả');

  // Search Overlay & Newsletter
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Modals & Inquiry List Drawer (persisted in localStorage)
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [savedItems, setSavedItems] = useState<SavedInquiryItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(INQUIRY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [
      {
        productId: VERA_PRODUCTS[0].id,
        swatchName: VERA_PRODUCTS[0].swatches[0].name,
        addedAt: new Date().toISOString(),
      },
    ];
  });

  const [consultationContext, setConsultationContext] = useState<ConsultationContext | null>(null);
  const [brochureTarget, setBrochureTarget] = useState<VeraProduct | 'catalogue' | null>(null);
  const [lightboxProject, setLightboxProject] = useState<VeraGalleryProject | null>(null);
  const [mapShowroom, setMapShowroom] = useState<VeraShowroom | null>(null);
  const [activeArticle, setActiveArticle] = useState<VeraJournalArticle | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // ignore storage errors
    }
  }, [savedItems]);

  // Header transparent -> crisp ivory transition on scroll inside preview container
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const handleScroll = () => {
      setIsScrolled(el.scrollTop > 36);
    };
    handleScroll();
    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, [scrollContainerRef, view]);

  const scrollToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (nextView: VeraPageView) => {
    setView(nextView);
    setMobileMenuOpen(false);
    scrollToTop();
  };

  const openCollectionCatalog = (collectionId: 'all' | VeraCollectionId) => {
    setSelectedCollection(collectionId);
    setSelectedLine('all');
    setSelectedMaterial('all');
    setCatalogSearch('');
    navigateTo('catalog');
  };

  const openProductDetail = (product: VeraProduct) => {
    setActiveProduct(product);
    setActiveGalleryIdx(0);
    setActiveSwatchId(product.swatches[0].id);
    setSpecAccordionOpen('specs');
    setSearchOpen(false);
    navigateTo('detail');
  };

  const isSaved = (productId: string) => savedItems.some((item) => item.productId === productId);

  const toggleSaveProduct = (product: VeraProduct, customSwatchName?: string) => {
    const exists = savedItems.some((item) => item.productId === product.id);
    if (exists) {
      setSavedItems((prev) => prev.filter((item) => item.productId !== product.id));
      onShowToast(`Đã bỏ ${product.code} khỏi Danh sách quan tâm.`);
    } else {
      const swatchName = customSwatchName || product.swatches[0].name;
      setSavedItems((prev) => [
        ...prev,
        { productId: product.id, swatchName, addedAt: new Date().toISOString() },
      ]);
      onShowToast(`Đã lưu ${product.name} vào Danh sách quan tâm.`);
    }
  };

  const openProductQuote = (product: VeraProduct, swatchLabel?: string) => {
    setConsultationContext({
      mode: 'product',
      title: lang === 'vi' ? 'Nhận Báo Giá & Tư Vấn Thiết Kế' : 'Request Quotation & Advisory',
      subtitle:
        lang === 'vi'
          ? 'Chuyên viên kiến trúc sẽ gửi hồ sơ giá dự án và gửi mẫu vật liệu thực tế.'
          : 'Receive a bespoke quotation and curated physical material swatches.',
      prefilledSubject: `${product.code} — ${product.name}${swatchLabel ? ` (${swatchLabel})` : ''}`,
    });
  };

  const openShowroomBooking = (sr?: VeraShowroom) => {
    setConsultationContext({
      mode: 'showroom',
      title: lang === 'vi' ? 'Đặt Lịch Trải Nghiệm Showroom' : 'Book a Private Gallery Visit',
      subtitle:
        lang === 'vi'
          ? 'Tận hưởng không gian trưng bày riêng tư cùng chuyên viên tư vấn vật liệu 1-1.'
          : 'Experience our collections in complete stillness with a dedicated specialist.',
      prefilledSubject: sr
        ? `Tham quan & trải nghiệm trực tiếp tại ${sr.name}`
        : 'Đặt lịch tham quan Flagship Gallery VERA LIVING',
      prefilledShowroom: sr?.name || VERA_SHOWROOMS[0].name,
    });
  };

  const openInquiryListConsultation = () => {
    const names = savedItems
      .map((item) => {
        const p = VERA_PRODUCTS.find((prod) => prod.id === item.productId);
        return p ? `${p.code} ${p.name} (${item.swatchName})` : null;
      })
      .filter(Boolean)
      .join(' · ');

    setInquiryOpen(false);
    setConsultationContext({
      mode: 'inquiry_list',
      title: lang === 'vi' ? 'Tư Vấn Trọn Bộ Danh Sách Quan Tâm' : 'Consult on Your Curated List',
      subtitle:
        lang === 'vi'
          ? `Gửi yêu cầu báo giá & bản vẽ kỹ thuật cho ${savedItems.length} thiết kế bạn đã lưu.`
          : `Request tailored dossier for your ${savedItems.length} saved architectural pieces.`,
      prefilledSubject: names || 'Tư vấn tổng thể bộ sưu tập VERA LIVING 2026',
    });
  };

  const filteredCatalogProducts = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return VERA_PRODUCTS.filter((p) => {
      if (selectedCollection !== 'all' && p.collectionId !== selectedCollection) return false;
      if (selectedLine !== 'all' && p.productLine !== selectedLine) return false;
      if (selectedMaterial !== 'all' && p.materialTone !== selectedMaterial) return false;
      if (q) {
        const hay = `${p.code} ${p.name} ${p.nameEn} ${p.collectionName} ${p.materialTone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedCollection, selectedLine, selectedMaterial, catalogSearch]);

  const searchResults = useMemo(() => {
    const q = globalSearchQuery.trim().toLowerCase();
    if (!q) return VERA_PRODUCTS.slice(0, 4);
    return VERA_PRODUCTS.filter((p) =>
      `${p.code} ${p.name} ${p.nameEn} ${p.collectionName} ${p.productLine} ${p.materialTone}`
        .toLowerCase()
        .includes(q)
    );
  }, [globalSearchQuery]);

  const filteredShowrooms = useMemo(() => {
    if (showroomCity === 'Tất cả') return VERA_SHOWROOMS;
    return VERA_SHOWROOMS.filter((sr) => sr.city === showroomCity);
  }, [showroomCity]);

  const activeCraft =
    VERA_CRAFT_PILLARS.find((c) => c.id === activeCraftId) || VERA_CRAFT_PILLARS[0];

  const activeSwatch =
    activeProduct.swatches.find((s) => s.id === activeSwatchId) || activeProduct.swatches[0];

  const relatedProducts = useMemo(
    () =>
      VERA_PRODUCTS.filter(
        (p) => p.collectionId === activeProduct.collectionId && p.id !== activeProduct.id
      ),
    [activeProduct]
  );

  const isTransparentHeader = view === 'home' && !isScrolled && !mobileMenuOpen;

  const navItems: { id: VeraPageView; labelVi: string; labelEn: string; action: () => void }[] = [
    {
      id: 'home',
      labelVi: 'Bộ sưu tập',
      labelEn: 'Collections',
      action: () => {
        if (view !== 'home') {
          navigateTo('home');
        } else {
          scrollToTop();
        }
      },
    },
    {
      id: 'catalog',
      labelVi: 'Sản phẩm',
      labelEn: 'Pieces',
      action: () => openCollectionCatalog('all'),
    },
    {
      id: 'heritage',
      labelVi: 'Câu chuyện',
      labelEn: 'Heritage',
      action: () => navigateTo('heritage'),
    },
    {
      id: 'showrooms',
      labelVi: 'Showroom',
      labelEn: 'Galleries',
      action: () => navigateTo('showrooms'),
    },
    {
      id: 'journal',
      labelVi: 'Tạp chí',
      labelEn: 'Journal',
      action: () => navigateTo('journal'),
    },
  ];

  return (
    <div className="min-h-full bg-[#F8F6F2] text-[#141414] selection:bg-[#A67C52]/20 selection:text-[#141414] font-sans relative">
      {/* =====================================================================
       * 1. MINIMALIST STICKY HEADER (Transparent over Hero -> Frosted Ivory)
       * =================================================================== */}
      <header
        className={`sticky top-0 z-40 transition-all duration-500 ${
          isTransparentHeader
            ? 'bg-gradient-to-b from-[#141414]/65 via-[#141414]/25 to-transparent text-[#F8F6F2] border-b border-white/10'
            : 'bg-[#F8F6F2]/95 backdrop-blur-md text-[#141414] border-b border-[#E5DED3] shadow-[0_6px_24px_-18px_rgba(20,20,20,0.2)]'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Left: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex flex-col items-start text-left cursor-pointer group"
          >
            <span className="font-holiday-serif text-lg sm:text-xl tracking-[0.2em] uppercase leading-none">
              VERA LIVING
            </span>
            <span
              className={`text-[9px] uppercase tracking-[0.26em] mt-1 transition-colors ${
                isTransparentHeader ? 'text-[#E6D4BC]' : 'text-[#A67C52]'
              }`}
            >
              Atelier · Est. 2011
            </span>
          </button>

          {/* Center: Clean 5-Link Navigation (Desktop) */}
          {!isMobileView && (
            <nav className="hidden md:flex items-center gap-7" aria-label="Điều hướng chính">
              {navItems.map((item) => {
                const active =
                  view === item.id || (view === 'detail' && item.id === 'catalog');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.action}
                    className={`relative py-1 text-[11px] uppercase tracking-[0.18em] font-medium transition-colors cursor-pointer ${
                      active
                        ? isTransparentHeader
                          ? 'text-white'
                          : 'text-[#141414]'
                        : isTransparentHeader
                        ? 'text-white/75 hover:text-white'
                        : 'text-[#6E6E6E] hover:text-[#141414]'
                    }`}
                  >
                    {lang === 'vi' ? item.labelVi : item.labelEn}
                    {active && (
                      <span
                        className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] ${
                          isTransparentHeader ? 'bg-[#E6C9A2]' : 'bg-[#A67C52]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right: Search, VN/EN, Inquiry List Bookmark (NO Cart), Thin-Border CTA */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Tìm kiếm tác phẩm"
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isTransparentHeader ? 'hover:bg-white/15' : 'hover:bg-[#EAE3D8]'
              }`}
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                const next = lang === 'vi' ? 'en' : 'vi';
                setLang(next);
                onShowToast(
                  next === 'en'
                    ? 'Switched showcase language to English'
                    : 'Đã chuyển giao diện sang Tiếng Việt'
                );
              }}
              className={`px-2 py-1 text-[10px] uppercase tracking-[0.16em] font-semibold border transition-colors cursor-pointer ${
                isTransparentHeader
                  ? 'border-white/30 text-white/90 hover:border-white'
                  : 'border-[#D7CFC2] text-[#6E6E6E] hover:border-[#141414] hover:text-[#141414]'
              }`}
            >
              {lang === 'vi' ? 'VN' : 'EN'}
            </button>

            <button
              type="button"
              onClick={() => setInquiryOpen(true)}
              aria-label="Mở Danh sách quan tâm"
              className={`relative px-2.5 h-8 rounded-full flex items-center gap-1.5 transition-colors cursor-pointer ${
                isTransparentHeader ? 'hover:bg-white/15' : 'hover:bg-[#EAE3D8]'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span className="text-[11px] font-semibold tabular-nums">{savedItems.length}</span>
            </button>

            {!isMobileView && (
              <button
                type="button"
                onClick={() => openShowroomBooking()}
                className={`hidden sm:inline-flex items-center px-3.5 py-2 text-[10px] uppercase tracking-[0.18em] font-semibold border transition-all cursor-pointer ${
                  isTransparentHeader
                    ? 'border-white/75 text-white hover:bg-white hover:text-[#141414]'
                    : 'border-[#141414] text-[#141414] hover:bg-[#141414] hover:text-[#F8F6F2]'
                }`}
              >
                {lang === 'vi' ? 'Đặt lịch tư vấn' : 'Book Consultation'}
              </button>
            )}

            {(isMobileView || true) && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Mở menu điều hướng"
                className={`${isMobileView ? 'inline-flex' : 'md:hidden inline-flex'} w-8 h-8 items-center justify-center cursor-pointer`}
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="bg-[#F8F6F2] text-[#141414] border-t border-[#E4DDD2] px-5 py-4 space-y-2 animate-panel-enter">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="w-full py-2.5 text-left text-xs uppercase tracking-[0.18em] font-medium border-b border-[#EDE7DD] flex items-center justify-between cursor-pointer"
              >
                <span>{lang === 'vi' ? item.labelVi : item.labelEn}</span>
                <ChevronRight className="w-3.5 h-3.5 text-[#A67C52]" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openShowroomBooking();
              }}
              className="w-full mt-2 py-3 bg-[#141414] text-[#F8F6F2] text-[11px] uppercase tracking-[0.18em] font-semibold cursor-pointer"
            >
              {lang === 'vi' ? 'Đặt lịch tư vấn Showroom' : 'Book Private Visit'}
            </button>
          </div>
        )}
      </header>

      {/* =====================================================================
       * PAGE 1: HOMEPAGE — 8 EDITORIAL LUXURY SECTIONS
       * =================================================================== */}
      {view === 'home' && (
        <div>
          {/* SECTION 2: CINEMATIC FULL-BLEED HERO */}
          <section className="relative -mt-16 sm:-mt-[72px] min-h-[580px] sm:min-h-[680px] flex flex-col justify-end overflow-hidden bg-[#141414]">
            <SafeImage
              src={IMAGES.p7VeraHero}
              alt="VERA LIVING Architectural Living Room Manifesto"
              className="absolute inset-0 w-full h-full object-cover scale-[1.02] transition-transform duration-[2500ms]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/82 via-[#141414]/32 to-[#141414]/45" />

            <div className="relative z-10 max-w-6xl mx-auto w-full px-5 sm:px-8 pt-32 pb-12 sm:pb-16 text-[#F8F6F2]">
              <div className="max-w-2xl space-y-5">
                <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#E6C9A2] font-semibold">
                  {lang === 'vi'
                    ? 'FLAGSHIP LOOKBOOK 2026 · NỘI THẤT KIẾN TRÚC TỐI GIẢN'
                    : 'FLAGSHIP LOOKBOOK 2026 · ARCHITECTURAL LIVING'}
                </p>
                <h1 className="font-holiday-serif text-3xl sm:text-5xl lg:text-[56px] leading-[1.12] tracking-[-0.01em] font-normal">
                  {lang === 'vi'
                    ? 'Sự Tĩnh Tại Được Điêu Khắc Từ Vật Liệu Nguyên Bản.'
                    : 'Quiet Stillness Sculpted from Raw Architectural Origins.'}
                </h1>
                <p className="text-sm sm:text-base text-[#F8F6F2]/80 font-light max-w-xl leading-relaxed">
                  {lang === 'vi'
                    ? 'Đá Travertine Tivoli mài mờ thủ công, gỗ Óc Chó Mỹ và ánh sáng Alabaster — chế tác theo tỷ lệ kiến trúc cho những không gian sống vượt thời gian.'
                    : 'Honed Italian Travertine, hand-joined American Walnut, and translucent Spanish Alabaster crafted for timeless architecture.'}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <button
                    type="button"
                    onClick={() => openCollectionCatalog('all')}
                    className="px-6 py-3.5 bg-[#F8F6F2] hover:bg-[#EAE3D7] text-[#141414] text-[11px] uppercase tracking-[0.2em] font-semibold inline-flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <span>{lang === 'vi' ? 'Khám phá Bộ sưu tập' : 'Explore Collections'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openShowroomBooking()}
                    className="px-6 py-3.5 border border-white/55 hover:border-white hover:bg-white/10 text-[#F8F6F2] text-[11px] uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer"
                  >
                    {lang === 'vi' ? 'Đặt lịch trải nghiệm' : 'Private Gallery Visit'}
                  </button>
                </div>
              </div>

              {/* Scroll to explore cue */}
              <div className="mt-12 sm:mt-14 pt-6 border-t border-white/15 flex items-center justify-between text-[10px] uppercase tracking-[0.24em] text-white/65">
                <span>VERA LIVING · MILANO / TP.HCM / HÀ NỘI</span>
                <span className="inline-flex items-center gap-2">
                  <span>{lang === 'vi' ? 'Cuộn xuống khám phá' : 'Scroll to explore'}</span>
                  <ArrowDown className="w-3.5 h-3.5 animate-gentle-bob text-[#E6C9A2]" />
                </span>
              </div>
            </div>
          </section>

          {/* SECTION 3: BRAND PHILOSOPHY (Asymmetric Split + 3 Authority Metrics) */}
          <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <PreviewScrollReveal scrollRootRef={scrollContainerRef}>
              <div
                className={`grid grid-cols-1 ${
                  isMobileView ? '' : 'lg:grid-cols-12'
                } gap-10 lg:gap-14 items-center`}
              >
                <div className="lg:col-span-6 relative">
                  <div className="aspect-[4/3] overflow-hidden bg-[#EAE3D8]">
                    <SafeImage
                      src={IMAGES.p7VeraCraft}
                      alt="Nghệ nhân VERA LIVING chế tác mộng gỗ Óc Chó"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000"
                    />
                  </div>
                  <p className="text-[11px] text-[#6E6E6E] mt-3 italic">
                    Xưởng chế tác Vera Atelier — Hoàn thiện mộng gỗ Óc Chó &amp; phôi đá Travertine nguyên khối.
                  </p>
                </div>

                <div className="lg:col-span-6 space-y-6">
                  <p className="text-[10px] uppercase tracking-[0.26em] text-[#A67C52] font-semibold">
                    {lang === 'vi' ? '01 · Triết Lý Thương Hiệu' : '01 · Brand Philosophy'}
                  </p>
                  <h2 className="font-holiday-serif text-3xl sm:text-4xl text-[#141414] leading-[1.2] font-normal">
                    {lang === 'vi'
                      ? 'Ít hơn về hình thức, sâu sắc hơn về chất liệu.'
                      : 'Less in form, deeper in material truth.'}
                  </h2>
                  <p className="text-sm text-[#585550] leading-[1.85]">
                    Ra đời từ xưởng mộc thủ công năm 2011, VERA LIVING không theo đuổi xu hướng nội thất ngắn hạn. Mỗi tác phẩm đều bắt đầu từ câu hỏi: vật liệu này sẽ mang vẻ đẹp gì sau 20 năm sử dụng? Chúng tôi chọn sự trung thực của đá vôi trầm tích Ý, thớ gỗ Óc Chó nguyên tấm và bàn tay nghệ nhân để kiến tạo không gian sống giàu cảm xúc.
                  </p>

                  {/* 3 Authority Metrics */}
                  <div className="grid grid-cols-3 gap-4 pt-6 border-t border-[#E2DAD0]">
                    {[
                      { num: '15+', label: 'Năm chế tác thủ công' },
                      { num: '100%', label: 'Vật liệu tự nhiên FSC' },
                      { num: '24', label: 'Showroom & Đối tác KTS' },
                    ].map((stat) => (
                      <div key={stat.label}>
                        <p className="font-holiday-serif text-2xl sm:text-3xl text-[#141414]">
                          {stat.num}
                        </p>
                        <p className="text-[11px] text-[#6E6E6E] mt-1 leading-snug">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => navigateTo('heritage')}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#141414] hover:text-[#A67C52] transition-colors pt-1 cursor-pointer"
                  >
                    <span>Đọc câu chuyện di sản Vera</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </PreviewScrollReveal>
          </section>

          {/* SECTION 4: SIGNATURE COLLECTIONS (Asymmetric Gallery Grid — ZERO Prices) */}
          <section className="bg-white border-y border-[#EAE3D8] py-16 sm:py-24">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.26em] text-[#A67C52] font-semibold">
                    {lang === 'vi' ? '02 · Bộ Sưu Tập Tiêu Biểu' : '02 · Signature Collections'}
                  </p>
                  <h2 className="font-holiday-serif text-3xl sm:text-4xl text-[#141414] mt-2 font-normal">
                    Ba Ngôn Ngữ Kiến Trúc Độc Bản
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => openCollectionCatalog('all')}
                  className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#141414] hover:text-[#A67C52] transition-colors cursor-pointer"
                >
                  <span>Xem toàn bộ 09 tác phẩm</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div
                className={`grid grid-cols-1 ${
                  isMobileView ? '' : 'md:grid-cols-2'
                } gap-6 sm:gap-8`}
              >
                {VERA_COLLECTIONS.map((col, idx) => (
                  <PreviewScrollReveal
                    key={col.id}
                    scrollRootRef={scrollContainerRef}
                    delay={idx * 90}
                    className={isMobileView ? '' : col.id === 'monolith' ? 'md:col-span-2' : ''}
                  >
                    <article
                      onClick={() => openCollectionCatalog(col.id)}
                      className="group cursor-pointer space-y-4"
                    >
                      <div
                        className={`relative overflow-hidden bg-[#EFEBE4] ${
                          col.id === 'monolith' && !isMobileView
                            ? 'aspect-[16/8]'
                            : 'aspect-[4/4.3]'
                        }`}
                      >
                        <SafeImage
                          src={col.image}
                          alt={col.name}
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-1000 ease-out"
                        />
                        <div className="absolute top-4 left-4 px-3 py-1 bg-[#F8F6F2]/92 text-[10px] uppercase tracking-[0.2em] text-[#141414] font-semibold">
                          BST {col.code} · {col.pieceCount} Thiết kế
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pt-1">
                        <div className="space-y-1 max-w-xl">
                          <h3 className="font-holiday-serif text-2xl text-[#141414] group-hover:text-[#A67C52] transition-colors">
                            {col.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#6E6E6E] leading-relaxed">
                            {lang === 'vi' ? col.subtitle : col.subtitleEn}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#141414] group-hover:translate-x-1 transition-transform shrink-0">
                          <span>Xem dòng sản phẩm</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#A67C52]" />
                        </span>
                      </div>
                    </article>
                  </PreviewScrollReveal>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 5: CRAFTSMANSHIP & MATERIALS (Interactive Split-Screen Tabs) */}
          <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <div className="space-y-10">
              <div>
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#A67C52] font-semibold">
                  03 · Chế Tác &amp; Vật Liệu
                </p>
                <h2 className="font-holiday-serif text-3xl sm:text-4xl text-[#141414] mt-2 font-normal">
                  Chuẩn Mực Đằng Sau Mỗi Bề Mặt
                </h2>
              </div>

              <div
                className={`grid grid-cols-1 ${
                  isMobileView ? '' : 'lg:grid-cols-12'
                } gap-8 lg:gap-12 items-start`}
              >
                {/* Left Interactive Pillar Tabs */}
                <div className="lg:col-span-5 divide-y divide-[#E2DAD0] border-y border-[#E2DAD0]">
                  {VERA_CRAFT_PILLARS.map((pillar) => {
                    const active = pillar.id === activeCraft.id;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => setActiveCraftId(pillar.id)}
                        className={`w-full py-5 text-left transition-all cursor-pointer ${
                          active ? 'opacity-100' : 'opacity-55 hover:opacity-85'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <span className="text-[10px] uppercase tracking-[0.22em] text-[#A67C52] font-semibold">
                              {pillar.index} · {pillar.titleEn}
                            </span>
                            <h3 className="font-holiday-serif text-xl text-[#141414]">
                              {pillar.title}
                            </h3>
                            <p className="text-xs text-[#6E6E6E]">{pillar.subtitle}</p>
                          </div>
                          <ChevronRight
                            className={`w-4 h-4 mt-1 shrink-0 transition-transform ${
                              active ? 'text-[#A67C52] translate-x-1' : 'text-[#9B958C]'
                            }`}
                          />
                        </div>

                        {active && (
                          <div className="mt-4 space-y-4 animate-panel-enter">
                            <p className="text-xs sm:text-sm text-[#4C4945] leading-[1.8]">
                              {pillar.description}
                            </p>
                            <div className="grid grid-cols-3 gap-2.5 pt-2">
                              {pillar.metrics.map((m) => (
                                <div key={m.label} className="p-2.5 bg-white border border-[#E6DFD3]">
                                  <p className="font-holiday-serif text-base text-[#141414]">
                                    {m.value}
                                  </p>
                                  <p className="text-[10px] text-[#6E6E6E] mt-0.5">{m.label}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Right Macro Visual Showcase */}
                <div className="lg:col-span-7">
                  <div
                    key={activeCraft.id}
                    className="animate-panel-enter bg-white p-3 border border-[#E6DFD3]"
                  >
                    <div className="aspect-[16/11] overflow-hidden bg-[#EFEBE4]">
                      <SafeImage
                        src={activeCraft.image}
                        alt={activeCraft.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="px-2 pt-3 pb-1 flex items-center justify-between gap-3 text-xs text-[#6E6E6E]">
                      <span>{activeCraft.caption}</span>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-[#A67C52] shrink-0">
                        Atelier Standard
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 6: EDITORIAL GALLERY / REAL LOOKBOOK WITH LIGHTBOX */}
          <section className="bg-[#141414] text-[#F8F6F2] py-16 sm:py-24">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.26em] text-[#C89F72] font-semibold">
                    04 · Không Gian Thực Tế &amp; Lookbook
                  </p>
                  <h2 className="font-holiday-serif text-3xl sm:text-4xl mt-2 font-normal">
                    Tác Phẩm Trong Bối Cảnh Kiến Trúc
                  </h2>
                </div>
                <p className="text-xs text-white/60 max-w-xs">
                  Bấm vào từng công trình để xem toàn màn hình và khám phá các sản phẩm VERA LIVING xuất hiện trong ảnh.
                </p>
              </div>

              <div
                className={`grid grid-cols-1 ${
                  isMobileView ? '' : 'sm:grid-cols-2 lg:grid-cols-3'
                } gap-5`}
              >
                {VERA_GALLERY_PROJECTS.map((proj, idx) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => setLightboxProject(proj)}
                    className={`group relative overflow-hidden bg-[#22201D] text-left cursor-pointer ${
                      !isMobileView && idx === 0 ? 'lg:col-span-2 aspect-[16/10]' : 'aspect-[4/4.2]'
                    }`}
                  >
                    <SafeImage
                      src={proj.image}
                      alt={proj.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/85 via-[#141414]/15 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />
                    <div className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/15 backdrop-blur-xs text-white flex items-center justify-center opacity-80 group-hover:opacity-100">
                      <ZoomIn className="w-3.5 h-3.5" />
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#E6C9A2]">
                        {proj.location} · {proj.year}
                      </p>
                      <h3 className="font-holiday-serif text-lg sm:text-xl text-white">
                        {proj.title}
                      </h3>
                      <p className="text-[11px] text-white/70">
                        {proj.featuredProductIds.length} tác phẩm VERA LIVING · Xem chi tiết
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 7: PRESS, AWARDS & RECOGNITION (Monochrome Strip) */}
          <section className="bg-white border-b border-[#EAE3D8] py-12 sm:py-16">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-7">
              <p className="text-center text-[10px] uppercase tracking-[0.28em] text-[#8A847C] font-semibold">
                Ghi Nhận Quốc Tế, Tạp Chí Kiến Trúc &amp; Chứng Nhận Chất Lượng
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 items-center">
                {VERA_PRESS_PARTNERS.map((item) => (
                  <div
                    key={item.name}
                    className="text-center py-2 opacity-65 hover:opacity-100 transition-opacity"
                  >
                    <p className="font-holiday-serif text-sm tracking-[0.14em] text-[#2A2826]">
                      {item.name}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#8A847C] mt-1">
                      {item.sub}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 8A: SHOWROOM INVITATION & CATALOGUE BANNER */}
          <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <div className="relative overflow-hidden bg-[#1B3B2B] text-[#F8F6F2] grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-5">
                <p className="text-[10px] uppercase tracking-[0.26em] text-[#D9B98E] font-semibold">
                  Trải Nghiệm Vật Liệu Thực Tế
                </p>
                <h2 className="font-holiday-serif text-2xl sm:text-4xl leading-snug font-normal">
                  Ghé thăm Flagship Gallery hoặc tải Hồ sơ năng lực 2026.
                </h2>
                <p className="text-xs sm:text-sm text-[#F8F6F2]/80 leading-relaxed max-w-lg">
                  Chạm trực tiếp hơn 120 mẫu đá Travertine Ý, gỗ Óc Chó và vải Bouclé Bỉ dưới ánh sáng tự nhiên cùng sự đồng hành riêng từ kiến trúc sư nội thất của VERA LIVING.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => openShowroomBooking()}
                    className="px-6 py-3.5 bg-[#F8F6F2] hover:bg-[#EAE3D7] text-[#141414] text-[11px] uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Đặt lịch ghé thăm Showroom</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBrochureTarget('catalogue')}
                    className="px-6 py-3.5 border border-white/45 hover:border-white text-[#F8F6F2] text-[11px] uppercase tracking-[0.18em] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Tải Catalogue 2026 (PDF)</span>
                  </button>
                </div>
              </div>
              <div className="lg:col-span-5 min-h-[240px] relative">
                <SafeImage
                  src={IMAGES.p7VeraShowroom}
                  alt="VERA LIVING Flagship Showroom"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
       * PAGE 2: PRODUCT SHOWCASE CATALOG (NO Cart, NO Prices)
       * =================================================================== */}
      {view === 'catalog' && (
        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-8 animate-panel-enter">
          <div className="border-b border-[#E4DDD2] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#A67C52] font-semibold">
                Product Showcase Catalog · 2026
              </p>
              <h1 className="font-holiday-serif text-3xl sm:text-4xl text-[#141414] mt-1.5 font-normal">
                Tuyển Tập Tác Phẩm Kiến Trúc
              </h1>
            </div>
            <p className="text-xs text-[#6E6E6E] max-w-sm">
              Mỗi sản phẩm được chế tác theo đơn đặt hàng và tùy chỉnh kích thước theo bản vẽ không gian. Lưu tác phẩm vào Danh sách quan tâm để nhận báo giá riêng.
            </p>
          </div>

          {/* Refined Filter Bar */}
          <div className="bg-white border border-[#E6DFD3] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Collection Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.18em] text-[#6E6E6E] mr-1">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#A67C52]" />
                  <span>Bộ sưu tập:</span>
                </span>
                {[
                  { id: 'all' as const, label: 'Tất cả (09)' },
                  ...VERA_COLLECTIONS.map((c) => ({ id: c.id, label: c.name })),
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedCollection(tab.id)}
                    className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] font-semibold border transition-colors cursor-pointer ${
                      selectedCollection === tab.id
                        ? 'bg-[#141414] text-[#F8F6F2] border-[#141414]'
                        : 'bg-[#F8F6F2] text-[#585550] border-[#E4DDD2] hover:border-[#141414]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Direct Search Input by Name or SKU */}
              <div className="relative w-full md:w-64">
                <Search className="w-3.5 h-3.5 text-[#8A847C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Tìm mã VL-01 hoặc tên..."
                  className="w-full pl-9 pr-3 py-2 bg-[#F8F6F2] border border-[#E4DDD2] focus:border-[#141414] focus:outline-none text-xs text-[#141414]"
                />
              </div>
            </div>

            {/* Secondary Filters: Product Line & Material Tone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#F0EAE0]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A847C] mr-1">
                  Dòng sản phẩm:
                </span>
                {(['all', 'Phòng khách', 'Phòng ăn', 'Lưu trữ', 'Ánh sáng'] as const).map((line) => (
                  <button
                    key={line}
                    type="button"
                    onClick={() => setSelectedLine(line)}
                    className={`px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                      selectedLine === line
                        ? 'text-[#141414] font-semibold underline underline-offset-4 decoration-[#A67C52]'
                        : 'text-[#6E6E6E] hover:text-[#141414]'
                    }`}
                  >
                    {line === 'all' ? 'Tất cả' : line}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] uppercase tracking-[0.16em] text-[#8A847C] mr-1">
                  Chất liệu:
                </span>
                {(
                  [
                    'all',
                    'Đá Travertine',
                    'Gỗ Óc Chó',
                    'Vải Bouclé Kem',
                    'Đồng Trầm & Alabaster',
                  ] as const
                ).map((mat) => (
                  <button
                    key={mat}
                    type="button"
                    onClick={() => setSelectedMaterial(mat)}
                    className={`px-2.5 py-1 text-[11px] transition-colors cursor-pointer ${
                      selectedMaterial === mat
                        ? 'text-[#141414] font-semibold underline underline-offset-4 decoration-[#A67C52]'
                        : 'text-[#6E6E6E] hover:text-[#141414]'
                    }`}
                  >
                    {mat === 'all' ? 'Mọi chất liệu' : mat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Product Grid */}
          {filteredCatalogProducts.length === 0 ? (
            <div className="py-16 text-center bg-white border border-[#E6DFD3] space-y-3">
              <p className="font-holiday-serif text-xl text-[#141414]">
                Không tìm thấy tác phẩm phù hợp bộ lọc hiện tại
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCollection('all');
                  setSelectedLine('all');
                  setSelectedMaterial('all');
                  setCatalogSearch('');
                }}
                className="px-5 py-2.5 border border-[#141414] text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 ${
                isMobileView ? '' : 'sm:grid-cols-2 lg:grid-cols-3'
              } gap-7`}
            >
              {filteredCatalogProducts.map((product) => {
                const saved = isSaved(product.id);
                return (
                  <article
                    key={product.id}
                    className="group bg-white border border-[#EAE3D8] hover:border-[#CBBCA6] transition-all duration-500 flex flex-col"
                  >
                    {/* Image with Smooth 2nd Angle Hover Swap */}
                    <div
                      onClick={() => openProductDetail(product)}
                      className="relative aspect-[3/3.6] overflow-hidden bg-[#EFEBE4] cursor-pointer"
                    >
                      <SafeImage
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover transition-all duration-700 group-hover:scale-[1.03] group-hover:opacity-0"
                      />
                      <SafeImage
                        src={product.hoverImage}
                        alt={`${product.name} góc nhìn kiến trúc`}
                        className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-[1.04] transition-all duration-700"
                      />
                      <span className="absolute top-3.5 left-3.5 px-2.5 py-1 bg-[#F8F6F2]/92 text-[10px] uppercase tracking-[0.18em] text-[#141414] font-semibold">
                        {product.code}
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSaveProduct(product);
                        }}
                        aria-label={saved ? 'Bỏ khỏi danh sách quan tâm' : 'Lưu vào danh sách quan tâm'}
                        className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                          saved
                            ? 'bg-[#141414] text-[#F8F6F2] border-[#141414]'
                            : 'bg-[#F8F6F2]/92 text-[#141414] border-[#DCD4C8] hover:border-[#141414]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    {/* Card Meta (ZERO Prices!) */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#A67C52] font-semibold">
                          {product.collectionName} · {product.productLine}
                        </p>
                        <h3
                          onClick={() => openProductDetail(product)}
                          className="font-holiday-serif text-lg text-[#141414] group-hover:text-[#A67C52] transition-colors cursor-pointer leading-snug"
                        >
                          {lang === 'vi' ? product.name : product.nameEn}
                        </h3>
                        <p className="text-xs text-[#6E6E6E] line-clamp-2 leading-relaxed">
                          {product.shortTagline}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#F0EAE0] flex items-center justify-between gap-2">
                        {/* Material Swatch Preview Dots */}
                        <div className="flex items-center gap-1.5" title="Phiên bản vật liệu">
                          {product.swatches.map((sw) => (
                            <span
                              key={sw.id}
                              className="w-4 h-4 rounded-full border border-[#141414]/20"
                              style={{ backgroundColor: sw.hex }}
                              title={sw.name}
                            />
                          ))}
                          <span className="text-[10px] text-[#8A847C] ml-1">
                            {product.swatches.length} hoàn thiện
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openProductDetail(product)}
                          className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#141414] hover:text-[#A67C52] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>Xem chi tiết</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
       * PAGE 3: PRODUCT DETAIL SHOWCASE (Swatches, Specs, 3 Luxury Brand CTAs)
       * =================================================================== */}
      {view === 'detail' && (
        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-14 space-y-14 animate-panel-enter">
          {/* Breadcrumb */}
          <div className="flex items-center justify-between gap-3 text-xs text-[#6E6E6E]">
            <button
              type="button"
              onClick={() => navigateTo('catalog')}
              className="inline-flex items-center gap-1.5 hover:text-[#141414] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay lại Danh mục tác phẩm</span>
            </button>
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#A67C52] font-semibold">
              {activeProduct.collectionName} / {activeProduct.code}
            </span>
          </div>

          {/* Main Asymmetric Showcase Split */}
          <div
            className={`grid grid-cols-1 ${
              isMobileView ? '' : 'lg:grid-cols-12'
            } gap-8 lg:gap-12 items-start`}
          >
            {/* Left: Multi-Angle Gallery + Fullscreen Zoom */}
            <div className="lg:col-span-7 space-y-3.5">
              <div
                onClick={() =>
                  setProductZoomImage(
                    activeProduct.gallery[activeGalleryIdx]?.url || activeSwatch.image
                  )
                }
                className="group relative aspect-[4/4.3] overflow-hidden bg-[#EFEBE4] border border-[#E6DFD3] cursor-zoom-in"
              >
                <SafeImage
                  src={activeProduct.gallery[activeGalleryIdx]?.url || activeSwatch.image}
                  alt={activeProduct.name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-1000"
                />
                <span className="absolute bottom-4 left-4 right-14 px-3.5 py-2 bg-[#141414]/75 backdrop-blur-xs text-[11px] text-[#F8F6F2]">
                  {activeProduct.gallery[activeGalleryIdx]?.caption || activeSwatch.materialNote}
                </span>
                <span className="absolute bottom-4 right-4 w-9 h-9 rounded-full bg-[#F8F6F2]/92 text-[#141414] flex items-center justify-center shadow">
                  <ZoomIn className="w-4 h-4" />
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {activeProduct.gallery.map((g, idx) => (
                  <button
                    key={g.caption}
                    type="button"
                    onClick={() => setActiveGalleryIdx(idx)}
                    className={`aspect-[4/3] overflow-hidden border transition-all cursor-pointer ${
                      activeGalleryIdx === idx
                        ? 'border-[#141414] opacity-100'
                        : 'border-[#E4DDD2] opacity-65 hover:opacity-100'
                    }`}
                  >
                    <SafeImage src={g.url} alt={g.caption} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Editorial Details, Visual Swatches, Specs Accordion & 3 Brand CTAs */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2.5 border-b border-[#E4DDD2] pb-5">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#A67C52] font-semibold">
                  <span>
                    {activeProduct.code} · {activeProduct.collectionName}
                  </span>
                  <span>Edition {activeProduct.year}</span>
                </div>
                <h1 className="font-holiday-serif text-3xl text-[#141414] leading-tight font-normal">
                  {lang === 'vi' ? activeProduct.name : activeProduct.nameEn}
                </h1>
                <p className="text-xs text-[#6E6E6E]">
                  Thiết kế bởi <strong className="text-[#141414] font-medium">{activeProduct.designer}</strong>
                </p>
                <p className="text-sm text-[#4A4742] leading-[1.8] pt-2">
                  {activeProduct.designStory}
                </p>
              </div>

              {/* Interactive Visual Material Swatches */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#6E6E6E] font-semibold">
                    Phiên bản chất liệu &amp; Hoàn thiện
                  </span>
                  <span className="text-[11px] font-medium text-[#141414]">
                    {activeProduct.swatches.length} lựa chọn
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {activeProduct.swatches.map((sw) => {
                    const selected = sw.id === activeSwatch.id;
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        onClick={() => {
                          setActiveSwatchId(sw.id);
                          const matchIdx = activeProduct.gallery.findIndex((g) => g.url === sw.image);
                          if (matchIdx >= 0) setActiveGalleryIdx(matchIdx);
                        }}
                        className={`flex items-center gap-2 px-3 py-2 border text-xs transition-all cursor-pointer ${
                          selected
                            ? 'border-[#141414] bg-white text-[#141414] font-semibold'
                            : 'border-[#E2DAD0] bg-[#F8F6F2] text-[#585550] hover:border-[#A67C52]'
                        }`}
                      >
                        <span
                          className="w-4 h-4 rounded-full border border-[#141414]/20 shrink-0"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <span className="truncate max-w-[180px]">
                          {lang === 'vi' ? sw.name : sw.nameEn}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="text-xs text-[#6E6E6E] bg-white px-3.5 py-2.5 border border-[#EAE3D8]">
                  <strong className="text-[#A67C52] font-semibold">Chi tiết vật liệu:</strong>{' '}
                  {activeSwatch.materialNote}
                </p>
              </div>

              {/* 3 Signature Luxury Brand CTAs (NO Cart / NO Buy Now) */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => openProductQuote(activeProduct, activeSwatch.name)}
                  className="w-full py-3.5 px-5 bg-[#141414] hover:bg-[#2A2724] text-[#F8F6F2] text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D9B98E]" />
                  <span>Nhận báo giá / Tư vấn sản phẩm này</span>
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBrochureTarget(activeProduct)}
                    className="py-3 px-4 bg-white hover:bg-[#EFEBE4] border border-[#141414] text-[#141414] text-[11px] uppercase tracking-[0.14em] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Tải thông số &amp; Brochure</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSaveProduct(activeProduct, activeSwatch.name)}
                    className={`py-3 px-4 border text-[11px] uppercase tracking-[0.14em] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isSaved(activeProduct.id)
                        ? 'bg-[#1B3B2B] border-[#1B3B2B] text-[#F8F6F2]'
                        : 'bg-white border-[#CFC7BB] hover:border-[#141414] text-[#141414]'
                    }`}
                  >
                    {isSaved(activeProduct.id) ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Đã lưu quan tâm</span>
                      </>
                    ) : (
                      <>
                        <Bookmark className="w-3.5 h-3.5" />
                        <span>Lưu danh sách quan tâm</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Specifications Accordion */}
              <div className="border-t border-[#E4DDD2] divide-y divide-[#E4DDD2]">
                {/* Tab 1: Specifications */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setSpecAccordionOpen(specAccordionOpen === 'specs' ? 'care' : 'specs')
                    }
                    className="w-full py-4 flex items-center justify-between text-xs uppercase tracking-[0.18em] font-semibold text-[#141414] cursor-pointer"
                  >
                    <span>Thông số kỹ thuật (Specifications)</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        specAccordionOpen === 'specs' ? 'rotate-180 text-[#A67C52]' : ''
                      }`}
                    />
                  </button>
                  {specAccordionOpen === 'specs' && (
                    <dl className="pb-4 space-y-2.5 text-xs animate-panel-enter">
                      {[
                        ['Kích thước', activeProduct.specs.dimensions],
                        ['Chất liệu chính', activeProduct.specs.primaryMaterial],
                        ['Bề mặt hoàn thiện', activeProduct.specs.finish],
                        ['Xuất xứ chế tác', activeProduct.specs.origin],
                        ['Tiêu chuẩn', activeProduct.specs.standard],
                        ['Bảo hành', activeProduct.specs.warranty],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="grid grid-cols-3 gap-2 py-1.5 border-b border-[#F0EAE0] last:border-0"
                        >
                          <dt className="text-[#6E6E6E]">{label}</dt>
                          <dd className="col-span-2 text-[#141414] font-medium">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>

                {/* Tab 2: Bespoke Lead Time */}
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setSpecAccordionOpen(specAccordionOpen === 'bespoke' ? 'specs' : 'bespoke')
                    }
                    className="w-full py-4 flex items-center justify-between text-xs uppercase tracking-[0.18em] font-semibold text-[#141414] cursor-pointer"
                  >
                    <span>Tùy chỉnh kích thước &amp; Thời gian chế tác</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        specAccordionOpen === 'bespoke' ? 'rotate-180 text-[#A67C52]' : ''
                      }`}
                    />
                  </button>
                  {specAccordionOpen === 'bespoke' && (
                    <div className="pb-4 text-xs text-[#585550] leading-relaxed space-y-2 animate-panel-enter">
                      <p>{activeProduct.specs.leadTime}.</p>
                      <p>
                        Đội ngũ kỹ thuật VERA LIVING hỗ trợ khảo sát trực tiếp mặt bằng, gửi mẫu vật liệu thật và tùy chỉnh kích thước theo bản vẽ kiến trúc của dự án.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Related Pieces from Same Collection */}
          {relatedProducts.length > 0 && (
            <div className="pt-10 border-t border-[#E4DDD2] space-y-6">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#A67C52] font-semibold">
                    Cùng Bộ Sưu Tập
                  </p>
                  <h2 className="font-holiday-serif text-2xl text-[#141414] mt-1">
                    Các thiết kế khác thuộc {activeProduct.collectionName}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => openCollectionCatalog(activeProduct.collectionId)}
                  className="text-xs uppercase tracking-[0.16em] font-semibold text-[#141414] hover:text-[#A67C52] cursor-pointer"
                >
                  Xem bộ sưu tập →
                </button>
              </div>

              <div
                className={`grid grid-cols-1 ${
                  isMobileView ? '' : 'sm:grid-cols-2 lg:grid-cols-3'
                } gap-6`}
              >
                {relatedProducts.map((rel) => (
                  <article
                    key={rel.id}
                    onClick={() => openProductDetail(rel)}
                    className="group bg-white border border-[#EAE3D8] hover:border-[#CBBCA6] cursor-pointer transition-colors"
                  >
                    <div className="aspect-[4/4.2] overflow-hidden bg-[#EFEBE4]">
                      <SafeImage
                        src={rel.image}
                        alt={rel.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </div>
                    <div className="p-4 space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#A67C52] font-semibold">
                        {rel.code}
                      </p>
                      <h3 className="font-holiday-serif text-base text-[#141414] group-hover:text-[#A67C52] transition-colors">
                        {rel.name}
                      </h3>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* =====================================================================
       * PAGE 4: ABOUT / HERITAGE PAGE (Vision, Mission, Timeline, Commitments)
       * =================================================================== */}
      {view === 'heritage' && (
        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-16 space-y-16 animate-panel-enter">
          <div className="max-w-3xl space-y-4">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#A67C52] font-semibold">
              Di Sản &amp; Tuyên Ngôn · Est. 2011
            </p>
            <h1 className="font-holiday-serif text-3xl sm:text-5xl text-[#141414] leading-[1.15] font-normal">
              Hành Trình Kiến Tạo Nội Thất Bền Vững Qua Nhiều Thế Hệ.
            </h1>
            <p className="text-sm sm:text-base text-[#585550] leading-[1.85]">
              VERA LIVING tin rằng một không gian sống xuất sắc không cần phô trương. Chúng tôi kết hợp kỹ nghệ mộc truyền thống với tinh thần kiến trúc tối giản châu Âu để mỗi sản phẩm trở thành một tài sản cảm xúc đồng hành dài lâu cùng gia chủ.
            </p>
          </div>

          <div className="aspect-[16/7.5] overflow-hidden bg-[#EAE3D8] border border-[#E4DDD2]">
            <SafeImage
              src={IMAGES.p7VeraShowroom}
              alt="VERA LIVING Architecture Heritage"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Vision & Mission */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-8 bg-white border border-[#E6DFD3] space-y-3">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#A67C52] font-semibold">
                Tầm Nhìn (Vision)
              </p>
              <h2 className="font-holiday-serif text-2xl text-[#141414]">
                Chuẩn Mực Thiết Kế Kiến Trúc Á Đông Đương Đại
              </h2>
              <p className="text-sm text-[#585550] leading-relaxed">
                Đưa nghệ thuật chế tác nội thất thủ công Việt Nam sánh vai cùng các nhà thiết kế kiến trúc hàng đầu tại Milan, Copenhagen và Tokyo thông qua chất liệu minh bạch và tỷ lệ thẩm mỹ chuẩn xác.
              </p>
            </div>
            <div className="p-8 bg-[#141414] text-[#F8F6F2] space-y-3">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#C89F72] font-semibold">
                Sứ Mệnh (Mission)
              </p>
              <h2 className="font-holiday-serif text-2xl">
                Chế Tác Tử Tế — Bảo Dưỡng Trọn Đời
              </h2>
              <p className="text-sm text-[#F8F6F2]/75 leading-relaxed">
                Kiến tạo những tác phẩm sử dụng 100% vật liệu tự nhiên có nguồn gốc bền vững, hoàn toàn không phát thải độc hại và đi kèm chính sách chăm sóc, làm mới bề mặt định kỳ tại nhà.
              </p>
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-8">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#A67C52] font-semibold">
                Dòng Thời Gian Phát Triển
              </p>
              <h2 className="font-holiday-serif text-3xl text-[#141414] mt-1">
                Cột Mốc 15 Năm Chế Tác
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              {VERA_TIMELINE.map((step) => (
                <div
                  key={step.year}
                  className="p-6 bg-white border border-[#E6DFD3] space-y-2.5 relative"
                >
                  <span className="font-holiday-serif text-3xl text-[#A67C52] block">
                    {step.year}
                  </span>
                  <h3 className="font-holiday-serif text-lg text-[#141414] leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[#6E6E6E] leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* =====================================================================
       * PAGE 5: SHOWROOM LOCATOR (City Filter, Map Modal, Pre-filled Booking)
       * =================================================================== */}
      {view === 'showrooms' && (
        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-16 space-y-10 animate-panel-enter">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4DDD2] pb-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#A67C52] font-semibold">
                Showroom &amp; Private Galleries
              </p>
              <h1 className="font-holiday-serif text-3xl sm:text-4xl text-[#141414] mt-1.5 font-normal">
                Hệ Thống Phòng Trưng Bày Toàn Quốc
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['Tất cả', 'TP.HCM', 'Hà Nội', 'Đà Nẵng'] as const).map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => setShowroomCity(city)}
                  className={`px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] font-semibold border transition-colors cursor-pointer ${
                    showroomCity === city
                      ? 'bg-[#141414] text-[#F8F6F2] border-[#141414]'
                      : 'bg-white text-[#585550] border-[#E4DDD2] hover:border-[#141414]'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {filteredShowrooms.map((sr) => (
              <article
                key={sr.id}
                className="bg-white border border-[#E6DFD3] overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-[#EFEBE4]">
                  <SafeImage
                    src={sr.image}
                    alt={sr.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-1000"
                  />
                  <span className="absolute top-3.5 left-3.5 px-3 py-1 bg-[#141414]/85 text-[#F8F6F2] text-[10px] uppercase tracking-[0.18em]">
                    {sr.city} · {sr.badge}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <h2 className="font-holiday-serif text-xl text-[#141414]">{sr.name}</h2>
                    <div className="space-y-2 text-xs text-[#585550]">
                      <p className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-[#A67C52] shrink-0 mt-0.5" />
                        <span>{sr.address}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#A67C52] shrink-0" />
                        <span>{sr.hours}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-[#A67C52] shrink-0" />
                        <span>Hotline: {sr.hotline}</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {sr.services.map((s) => (
                        <span
                          key={s}
                          className="px-2.5 py-1 bg-[#F8F6F2] border border-[#EAE3D8] text-[10px] text-[#585550]"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[#F0EAE0]">
                    <button
                      type="button"
                      onClick={() => setMapShowroom(sr)}
                      className="py-2.5 px-3 border border-[#CFC7BB] hover:border-[#141414] text-[#141414] text-[11px] uppercase tracking-[0.14em] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Compass className="w-3.5 h-3.5 text-[#A67C52]" />
                      <span>Xem bản đồ</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openShowroomBooking(sr)}
                      className="py-2.5 px-3 bg-[#141414] hover:bg-[#2A2724] text-[#F8F6F2] text-[11px] uppercase tracking-[0.14em] font-semibold cursor-pointer"
                    >
                      Đặt lịch hẹn tại đây
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
       * PAGE 6: EDITORIAL JOURNAL / MAGAZINE
       * =================================================================== */}
      {view === 'journal' && (
        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-16 space-y-10 animate-panel-enter">
          <div className="border-b border-[#E4DDD2] pb-6">
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#A67C52] font-semibold">
              VERA Editorial Journal
            </p>
            <h1 className="font-holiday-serif text-3xl sm:text-4xl text-[#141414] mt-1.5 font-normal">
              Tạp Chí Kiến Trúc, Vật Liệu &amp; Nghệ Thuật Sống
            </h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {VERA_JOURNAL_ARTICLES.map((art) => (
              <article
                key={art.id}
                onClick={() => setActiveArticle(art)}
                className="group bg-white border border-[#E6DFD3] hover:border-[#CBBCA6] cursor-pointer flex flex-col transition-colors"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EFEBE4]">
                  <SafeImage
                    src={art.image}
                    alt={art.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#A67C52] font-semibold">
                      {art.category} · {art.date}
                    </p>
                    <h2 className="font-holiday-serif text-xl text-[#141414] group-hover:text-[#A67C52] transition-colors leading-snug">
                      {art.title}
                    </h2>
                    <p className="text-xs text-[#6E6E6E] leading-relaxed">{art.excerpt}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] font-semibold text-[#141414]">
                    <BookOpen className="w-3.5 h-3.5 text-[#A67C52]" />
                    <span>Đọc bài viết · {art.readTime}</span>
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* =====================================================================
       * SECTION 8B: LUXURY 4-COLUMN FOOTER
       * =================================================================== */}
      <footer className="bg-[#141414] text-[#F8F6F2] border-t border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
          <div
            className={`grid grid-cols-1 ${
              isMobileView ? '' : 'sm:grid-cols-2 lg:grid-cols-4'
            } gap-10`}
          >
            {/* Col 1: Brand & Philosophy */}
            <div className="space-y-3.5">
              <div>
                <p className="font-holiday-serif text-xl tracking-[0.2em] uppercase">VERA LIVING</p>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#C89F72] mt-1">
                  Architectural Luxury Atelier
                </p>
              </div>
              <p className="text-xs text-white/65 leading-relaxed">
                Thương hiệu trưng bày và chế tác nội thất kiến trúc tối giản từ đá Travertine Ý, gỗ Óc Chó Mỹ và đá Alabaster Tây Ban Nha.
              </p>
            </div>

            {/* Col 2: Explore */}
            <div className="space-y-3">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#C89F72] font-semibold">
                Khám Phá Thiết Kế
              </p>
              <ul className="space-y-2 text-xs text-white/75">
                {VERA_COLLECTIONS.map((col) => (
                  <li key={col.id}>
                    <button
                      type="button"
                      onClick={() => openCollectionCatalog(col.id)}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      {col.name}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => setBrochureTarget('catalogue')}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Tải Hồ sơ năng lực / Catalogue 2026
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 3: Showrooms & Hours */}
            <div className="space-y-3">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#C89F72] font-semibold">
                Flagship Galleries
              </p>
              <div className="space-y-2 text-xs text-white/70">
                <p>TP.HCM: 28 Xuân Thủy, Thảo Điền</p>
                <p>Hà Nội: 42 Đặng Thai Mai, Tây Hồ</p>
                <p>Đà Nẵng: 86 Võ Nguyên Giáp, Sơn Trà</p>
                <p className="text-white/50 pt-1">Mở cửa: 09:00 – 20:00 mỗi ngày</p>
              </div>
            </div>

            {/* Col 4: Brand Newsletter */}
            <div className="space-y-3">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#C89F72] font-semibold">
                Bản Tin Thương Hiệu
              </p>
              <p className="text-xs text-white/65 leading-relaxed">
                Nhận thư mời triển lãm bộ sưu tập mới và ấn phẩm tạp chí kiến trúc định kỳ.
              </p>
              {newsletterSubscribed ? (
                <div className="p-3 bg-white/10 border border-[#C89F72]/50 text-xs text-[#E6C9A2]">
                  Cảm ơn bạn đã đăng ký nhận ấn phẩm VERA LIVING.
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newsletterEmail.trim()) return;
                    setNewsletterSubscribed(true);
                    onShowToast('Đã đăng ký nhận bản tin thương hiệu VERA LIVING.');
                  }}
                  className="flex border border-white/25 focus-within:border-[#C89F72]"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Email của bạn..."
                    className="flex-1 min-w-0 px-3 py-2.5 bg-transparent text-xs text-white placeholder:text-white/40 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2.5 bg-[#A67C52] hover:bg-[#B88D63] text-white text-[10px] uppercase tracking-[0.16em] font-semibold cursor-pointer"
                  >
                    Đăng ký
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/45">
            <span>© 2026 VERA LIVING · Website trưng bày &amp; nhận diện thương hiệu cao cấp.</span>
            <span>Mẫu P7 Brand Showcase · Vận hành bởi Web Store</span>
          </div>
        </div>
      </footer>

      {/* =====================================================================
       * LIVE SEARCH OVERLAY
       * =================================================================== */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-[#141414]/65 backdrop-blur-[3px] flex items-start justify-center p-4 pt-12 sm:pt-20">
          <div className="absolute inset-0" onClick={() => setSearchOpen(false)} aria-hidden="true" />
          <div className="relative z-10 w-full max-w-2xl bg-[#F8F6F2] text-[#141414] border border-[#DDD5C9] shadow-2xl overflow-hidden animate-modal-pop">
            <div className="px-5 py-4 bg-white border-b border-[#E4DDD2] flex items-center gap-3">
              <Search className="w-4 h-4 text-[#A67C52]" />
              <input
                type="text"
                autoFocus
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                placeholder="Tìm kiếm tác phẩm theo tên, mã (VL-01) hoặc chất liệu (Travertine, Óc chó)..."
                className="flex-1 bg-transparent text-sm text-[#141414] placeholder:text-[#8A847C] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Đóng tìm kiếm"
                className="w-8 h-8 rounded-full hover:bg-[#EFEBE4] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 max-h-[60vh] overflow-y-auto space-y-2.5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8A847C] font-semibold">
                {globalSearchQuery ? `Kết quả phù hợp (${searchResults.length})` : 'Tác phẩm nổi bật'}
              </p>
              {searchResults.map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => openProductDetail(prod)}
                  className="w-full flex items-center gap-3.5 p-2.5 bg-white hover:bg-[#F3EDE3] border border-[#EAE3D8] text-left transition-colors cursor-pointer"
                >
                  <div className="w-12 h-14 shrink-0 overflow-hidden bg-[#EFEBE4]">
                    <SafeImage
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#A67C52] font-semibold">
                      {prod.code} · {prod.collectionName}
                    </p>
                    <p className="font-holiday-serif text-base text-[#141414] truncate">
                      {prod.name}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#8A847C]" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
       * PRODUCT FULLSCREEN IMAGE ZOOM LIGHTBOX
       * =================================================================== */}
      {productZoomImage && (
        <div
          className="fixed inset-0 z-50 bg-[#141414]/90 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setProductZoomImage(null)}
        >
          <button
            type="button"
            onClick={() => setProductZoomImage(null)}
            aria-label="Đóng phóng to ảnh"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-4xl max-h-[88vh] overflow-hidden border border-white/15">
            <SafeImage
              src={productZoomImage}
              alt={activeProduct.name}
              className="w-full h-full max-h-[88vh] object-contain"
            />
          </div>
        </div>
      )}

      {/* =====================================================================
       * INTERACTIVE DRAWER & MODALS
       * =================================================================== */}
      <BrandInquiryDrawer
        open={inquiryOpen}
        items={savedItems}
        lang={lang}
        onClose={() => setInquiryOpen(false)}
        onRemoveItem={(productId) =>
          setSavedItems((prev) => prev.filter((item) => item.productId !== productId))
        }
        onSelectProduct={openProductDetail}
        onRequestConsultation={openInquiryListConsultation}
      />

      <BrandConsultationModal
        context={consultationContext}
        lang={lang}
        onClose={() => setConsultationContext(null)}
        onShowToast={onShowToast}
      />

      <BrandBrochureModal
        product={brochureTarget}
        onClose={() => setBrochureTarget(null)}
        onShowToast={onShowToast}
      />

      <BrandGalleryLightbox
        project={lightboxProject}
        onClose={() => setLightboxProject(null)}
        onOpenProduct={openProductDetail}
      />

      <BrandShowroomMapModal
        showroom={mapShowroom}
        onClose={() => setMapShowroom(null)}
        onBookShowroom={(sr) => openShowroomBooking(sr)}
      />

      <BrandJournalModal article={activeArticle} onClose={() => setActiveArticle(null)} />
    </div>
  );
};
