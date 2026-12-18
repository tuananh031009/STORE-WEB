import { useEffect, useMemo, useState, type FormEvent, type MouseEvent, type RefObject } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Heart,
  Menu,
  Package,
  QrCode,
  RotateCcw,
  Ruler,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { formatVND, IMAGES, type StoreTemplate } from '../../data/templates';
import {
  FLAGSHIP_PRODUCTS,
  FLAGSHIP_REVIEWS,
  FLAGSHIP_STORAGE_KEYS,
  INITIAL_FLAGSHIP_ORDERS,
  loadFlagshipStorage,
  saveFlagshipStorage,
  type FlagshipCartItem,
  type FlagshipCategory,
  type FlagshipOrder,
  type FlagshipProduct,
  type FlagshipSize,
} from '../../data/flagshipLuxuryData';
import { SafeImage } from '../SafeImage';
import { PreviewScrollReveal } from './PreviewScrollReveal';
import {
  FlagshipCartDrawer,
  FlagshipCheckoutView,
  FlagshipTrackingView,
} from './flagship/FlagshipCartAndCheckout';

interface FlagshipLuxuryPreviewProps {
  template: StoreTemplate;
  isMobileView: boolean;
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  currentUserId?: string | null;
  onShowToast: (msg: string) => void;
}

type FlagshipRoute = 'home' | 'collection' | 'pdp' | 'checkout' | 'tracking';
type HomeGridTab = 'all' | 'new' | 'best';
type SortOption = 'featured' | 'newest' | 'price_asc' | 'price_desc';
type PriceRangeId = 'all' | 'under_1m' | '1m_2m' | 'over_2m';

const CATEGORIES: ('Tất cả' | FlagshipCategory)[] = [
  'Tất cả',
  'Áo khoác',
  'Blazer & Suit',
  'Áo len & Sơ mi',
  'Quần âu',
];

const ALL_SIZES: FlagshipSize[] = ['S', 'M', 'L', 'XL'];

const FILTER_COLORS = [
  { name: 'Đen', match: ['Đen Than', 'Đen Tuyền', 'Đen Mờ'], hex: '#141414' },
  { name: 'Trắng / Kem', match: ['Trắng Ngà', 'Trắng Tinh', 'Trắng Sứ', 'Trắng Kem', 'Kem Ấm'], hex: '#F3EFE6' },
  { name: 'Be / Kaki', match: ['Be Cát', 'Be Sáng', 'Kaki Cổ Điển', 'Nâu Cát'], hex: '#C6B39A' },
  { name: 'Xám', match: ['Xám Đá', 'Xám Than', 'Ghi Xám'], hex: '#5E6268' },
  { name: 'Rêu', match: ['Xanh Rêu', 'Rêu Trầm'], hex: '#38463B' },
];

export function FlagshipLuxuryPreview({
  template,
  isMobileView,
  scrollContainerRef,
  currentUserId,
  onShowToast,
}: FlagshipLuxuryPreviewProps) {
  const [route, setRoute] = useState<FlagshipRoute>('home');
  const [selectedProductId, setSelectedProductId] = useState<string>(FLAGSHIP_PRODUCTS[0].id);

  // Persistent state in localStorage
  const [cart, setCart] = useState<FlagshipCartItem[]>(() =>
    loadFlagshipStorage<FlagshipCartItem[]>(FLAGSHIP_STORAGE_KEYS.cart, []),
  );
  const [orders, setOrders] = useState<FlagshipOrder[]>(() =>
    loadFlagshipStorage<FlagshipOrder[]>(FLAGSHIP_STORAGE_KEYS.orders, INITIAL_FLAGSHIP_ORDERS),
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    loadFlagshipStorage<string[]>(FLAGSHIP_STORAGE_KEYS.wishlist, ['kova-02']),
  );

  // Drawers, overlays, mega-menu
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [voucherCode, setVoucherCode] = useState('');
  const [trackingQuery, setTrackingQuery] = useState('');

  // Homepage controls
  const [homeTab, setHomeTab] = useState<HomeGridTab>('all');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Collection filters
  const [filterCategory, setFilterCategory] = useState<'Tất cả' | FlagshipCategory>('Tất cả');
  const [filterPrice, setFilterPrice] = useState<PriceRangeId>('all');
  const [filterColorGroup, setFilterColorGroup] = useState<string>('all');
  const [filterSize, setFilterSize] = useState<FlagshipSize | 'all'>('all');
  const [collectionSearch, setCollectionSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // PDP interactive state
  const [pdpImageIndex, setPdpImageIndex] = useState(0);
  const [pdpColorIndex, setPdpColorIndex] = useState(0);
  const [pdpSize, setPdpSize] = useState<FlagshipSize>('M');
  const [pdpAccordion, setPdpAccordion] = useState<'desc' | 'fabric' | 'shipping' | null>('desc');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  // Sync localStorage
  useEffect(() => {
    saveFlagshipStorage(FLAGSHIP_STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    saveFlagshipStorage(FLAGSHIP_STORAGE_KEYS.orders, orders);
  }, [orders]);

  useEffect(() => {
    saveFlagshipStorage(FLAGSHIP_STORAGE_KEYS.wishlist, wishlistIds);
  }, [wishlistIds]);

  const scrollToTop = () => {
    scrollContainerRef?.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (next: FlagshipRoute) => {
    setRoute(next);
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    scrollToTop();
  };

  const openProductDetail = (product: FlagshipProduct) => {
    setSelectedProductId(product.id);
    setPdpImageIndex(0);
    setPdpColorIndex(0);
    setPdpSize(product.sizes[1]?.size ?? product.sizes[0]?.size ?? 'M');
    setPdpAccordion('desc');
    navigateTo('pdp');
  };

  const openCollectionWithPreset = (cat: 'Tất cả' | FlagshipCategory, sort: SortOption = 'featured') => {
    setFilterCategory(cat);
    setSortBy(sort);
    setFilterPrice('all');
    setFilterColorGroup('all');
    setFilterSize('all');
    setCollectionSearch('');
    navigateTo('collection');
  };

  const toggleWishlist = (productId: string, productName: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      onShowToast(
        exists
          ? `Đã bỏ “${productName}” khỏi danh sách yêu thích.`
          : `Đã lưu “${productName}” vào mục yêu thích.`,
      );
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const addToCart = (
    product: FlagshipProduct,
    colorIdx: number,
    size: FlagshipSize,
    openDrawer = true,
  ) => {
    const color = product.colors[colorIdx] ?? product.colors[0];
    const sizeObj = product.sizes.find((s) => s.size === size) ?? product.sizes[0];
    const unitPrice = product.price + (sizeObj?.priceDelta ?? 0);
    const key = `${product.id}-${color.name}-${size}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) => (item.key === key ? { ...item, qty: item.qty + 1 } : item));
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          image: product.images[0],
          colorName: color.name,
          colorHex: color.hex,
          size,
          unitPrice,
          qty: 1,
        },
      ];
    });

    onShowToast(`Đã thêm ${product.name} (${color.name} · ${size}) vào giỏ hàng.`);
    if (openDrawer) setCartOpen(true);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  };

  const removeCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const totalCartCount = cart.reduce((sum, i) => sum + i.qty, 0);

  // Derived data
  const activeProduct =
    FLAGSHIP_PRODUCTS.find((p) => p.id === selectedProductId) ?? FLAGSHIP_PRODUCTS[0];

  const homeProducts = useMemo(() => {
    if (homeTab === 'new') return FLAGSHIP_PRODUCTS.filter((p) => p.isNew).slice(0, 8);
    if (homeTab === 'best') return FLAGSHIP_PRODUCTS.filter((p) => p.isBestSeller).slice(0, 8);
    return FLAGSHIP_PRODUCTS.slice(0, 8);
  }, [homeTab]);

  const filteredCollectionProducts = useMemo(() => {
    const q = collectionSearch.trim().toLowerCase();
    const list = FLAGSHIP_PRODUCTS.filter((p) => {
      if (filterCategory !== 'Tất cả' && p.category !== filterCategory) return false;
      if (filterPrice === 'under_1m' && p.price >= 1000000) return false;
      if (filterPrice === '1m_2m' && (p.price < 1000000 || p.price > 2000000)) return false;
      if (filterPrice === 'over_2m' && p.price <= 2000000) return false;
      if (filterSize !== 'all' && !p.sizes.some((s) => s.size === filterSize && s.stock > 0)) {
        return false;
      }
      if (filterColorGroup !== 'all') {
        const grp = FILTER_COLORS.find((c) => c.name === filterColorGroup);
        if (grp && !p.colors.some((pc) => grp.match.includes(pc.name))) return false;
      }
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q) &&
        !p.shortDesc.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'newest') {
      return [...list].sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
    }
    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort(
      (a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)),
    );
  }, [filterCategory, filterPrice, filterColorGroup, filterSize, collectionSearch, sortBy]);

  const liveSearchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return FLAGSHIP_PRODUCTS.slice(0, 4);
    return FLAGSHIP_PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q),
    ).slice(0, 6);
  }, [searchQuery]);

  const crossSellProducts = useMemo(
    () => FLAGSHIP_PRODUCTS.filter((p) => p.id !== activeProduct.id).slice(0, 4),
    [activeProduct.id],
  );

  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
    onShowToast('Đăng ký thành công! Mã giảm 10% của bạn là WELCOME10.');
  };

  const handlePdpMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y, active: true });
  };

  const selectedSizeInfo =
    activeProduct.sizes.find((s) => s.size === pdpSize) ?? activeProduct.sizes[0];
  const pdpEffectivePrice = activeProduct.price + (selectedSizeInfo?.priceDelta ?? 0);

  return (
    <div className="min-h-full bg-white text-[#111111] font-sans selection:bg-[#111111] selection:text-white">
      {/* 1. SLIM EDITORIAL ANNOUNCEMENT BAR */}
      <div className="bg-[#111111] text-white text-[11px] sm:text-xs py-2 px-4 text-center tracking-wide">
        Miễn phí vận chuyển cho đơn từ 499.000đ · Đổi trả trong 30 ngày
      </div>

      {/* 2. STICKY HEADER & MEGA MENU */}
      <header
        className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EAEAEA]"
        onMouseLeave={() => setMegaMenuOpen(false)}
      >
        <div className="max-w-[1220px] mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Left: Mobile menu + Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Mở menu danh mục"
              className={`${
                isMobileView ? 'inline-flex' : 'lg:hidden inline-flex'
              } w-9 h-9 items-center justify-center hover:bg-[#F5F5F5] cursor-pointer`}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="text-base sm:text-xl font-bold tracking-[0.22em] uppercase text-[#111111] whitespace-nowrap cursor-pointer"
            >
              KOVA WEAR
            </button>
          </div>

          {/* Center: Clean Editorial Nav Links */}
          {!isMobileView && (
            <nav
              aria-label="Điều hướng chính KOVA WEAR"
              className="hidden lg:flex items-center gap-8 text-xs font-medium tracking-[0.12em] uppercase text-[#444444]"
            >
              <button
                type="button"
                onMouseEnter={() => setMegaMenuOpen(false)}
                onClick={() => openCollectionWithPreset('Tất cả', 'newest')}
                className="hover:text-[#111111] transition-colors py-1 border-b border-transparent hover:border-[#111111] whitespace-nowrap cursor-pointer"
              >
                Hàng mới về
              </button>
              <button
                type="button"
                onMouseEnter={() => setMegaMenuOpen(true)}
                onClick={() => openCollectionWithPreset('Tất cả', 'featured')}
                className={`transition-colors py-1 border-b whitespace-nowrap cursor-pointer inline-flex items-center gap-1 ${
                  megaMenuOpen || route === 'collection'
                    ? 'text-[#111111] border-[#111111]'
                    : 'border-transparent hover:text-[#111111]'
                }`}
              >
                <span>Bộ sưu tập</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onMouseEnter={() => setMegaMenuOpen(false)}
                onClick={() => openCollectionWithPreset('Tất cả', 'featured')}
                className="hover:text-[#111111] transition-colors py-1 border-b border-transparent hover:border-[#111111] whitespace-nowrap cursor-pointer"
              >
                Bán chạy
              </button>
              <button
                type="button"
                onMouseEnter={() => setMegaMenuOpen(false)}
                onClick={() => navigateTo('tracking')}
                className={`transition-colors py-1 border-b whitespace-nowrap cursor-pointer ${
                  route === 'tracking'
                    ? 'text-[#111111] border-[#111111]'
                    : 'border-transparent hover:text-[#111111]'
                }`}
              >
                Tra cứu đơn
              </button>
            </nav>
          )}

          {/* Right: Functional Utility Icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Tìm kiếm sản phẩm"
              className="w-9 h-9 inline-flex items-center justify-center text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() => navigateTo('tracking')}
              aria-label="Tra cứu đơn hàng"
              title="Tra cứu đơn hàng"
              className="w-9 h-9 inline-flex items-center justify-center text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            >
              <Package className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={() =>
                onShowToast(`Bạn đang lưu ${wishlistIds.length} thiết kế yêu thích tại KOVA WEAR.`)
              }
              aria-label="Sản phẩm yêu thích"
              className="relative w-9 h-9 inline-flex items-center justify-center text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            >
              <Heart className="w-4 h-4" strokeWidth={1.75} />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 text-[9px] font-bold tabular-nums text-[#9A7B4F]">
                  {wishlistIds.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Mở giỏ hàng"
              className="h-9 px-2.5 inline-flex items-center gap-1.5 text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.75} />
              <span className="text-xs font-semibold tabular-nums">({totalCartCount})</span>
            </button>
          </div>
        </div>

        {/* Desktop Hover Mega Menu */}
        {!isMobileView && megaMenuOpen && (
          <div className="hidden lg:block absolute inset-x-0 top-full bg-white border-b border-[#E5E5E5] shadow-[0_24px_48px_-20px_rgba(0,0,0,0.14)]">
            <div className="max-w-[1220px] mx-auto px-8 py-8 grid grid-cols-12 gap-8">
              <div className="col-span-3 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7B4F]">
                  Danh mục thiết kế
                </p>
                <ul className="space-y-2.5 text-sm text-[#333333]">
                  {CATEGORIES.map((cat) => (
                    <li key={cat}>
                      <button
                        type="button"
                        onClick={() => openCollectionWithPreset(cat)}
                        className="hover:text-[#111111] hover:underline underline-offset-4 cursor-pointer"
                      >
                        {cat === 'Tất cả' ? 'Tất cả sản phẩm (10)' : cat}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-4 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A7B4F]">
                  Tuyển chọn biên tập
                </p>
                <ul className="space-y-2.5 text-sm text-[#333333]">
                  <li>
                    <button
                      type="button"
                      onClick={() => openCollectionWithPreset('Tất cả', 'newest')}
                      className="hover:text-[#111111] hover:underline underline-offset-4 cursor-pointer"
                    >
                      New Collection Autumn / Winter 2026
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openCollectionWithPreset('Áo khoác')}
                      className="hover:text-[#111111] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Outerwear · Len Cashmere &amp; Trench Coat
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openCollectionWithPreset('Blazer & Suit')}
                      className="hover:text-[#111111] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Tailoring · Linen Bỉ &amp; Len Ý
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => navigateTo('tracking')}
                      className="hover:text-[#111111] hover:underline underline-offset-4 cursor-pointer"
                    >
                      Tra cứu hành trình đơn hàng
                    </button>
                  </li>
                </ul>
              </div>

              {/* Featured Editorial Card inside Mega Menu */}
              <div className="col-span-5">
                <button
                  type="button"
                  onClick={() => openProductDetail(FLAGSHIP_PRODUCTS[0])}
                  className="group w-full flex items-center gap-4 bg-[#F7F7F5] p-3 text-left hover:bg-[#F0EFEA] transition-colors cursor-pointer"
                >
                  <div className="w-24 aspect-[3/4] overflow-hidden bg-white shrink-0">
                    <SafeImage
                      src={FLAGSHIP_PRODUCTS[0].images[0]}
                      alt={FLAGSHIP_PRODUCTS[0].name}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#9A7B4F] font-semibold">
                      Thiết kế tiêu biểu 2026
                    </p>
                    <p className="text-sm font-semibold text-[#111111] leading-snug">
                      {FLAGSHIP_PRODUCTS[0].name}
                    </p>
                    <p className="text-xs font-medium text-[#555555] tabular-nums">
                      {formatVND(FLAGSHIP_PRODUCTS[0].price)}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#111111] pt-1">
                      <span>Xem chi tiết</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Drawer Nav */}
        {mobileMenuOpen && (
          <div className="border-t border-[#EAEAEA] bg-white px-5 py-4 space-y-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => openCollectionWithPreset(cat)}
                className="block w-full text-left py-1.5 text-sm font-medium text-[#111111] border-b border-[#F2F2F2] cursor-pointer"
              >
                {cat === 'Tất cả' ? 'Tất cả sản phẩm' : cat}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigateTo('tracking')}
              className="block w-full text-left py-1.5 text-sm font-medium text-[#9A7B4F] cursor-pointer"
            >
              Tra cứu đơn hàng
            </button>
          </div>
        )}
      </header>

      {/* INSTANT LIVE SEARCH OVERLAY */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex flex-col">
          <div className="bg-white border-b border-[#E5E5E5] px-4 sm:px-8 py-5 shadow-xl">
            <div className="max-w-[1000px] mx-auto space-y-5">
              <div className="flex items-center gap-3 border-b border-[#111111] pb-2.5">
                <Search className="w-5 h-5 text-[#111111] shrink-0" strokeWidth={1.6} />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm áo khoác cashmere, blazer linen, merino..."
                  className="flex-1 text-sm sm:text-base text-[#111111] placeholder:text-[#888888] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Đóng tìm kiếm"
                  className="p-1.5 hover:bg-[#F5F5F5] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {liveSearchResults.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openProductDetail(p)}
                    className="group text-left space-y-2 cursor-pointer"
                  >
                    <div className="aspect-[3/4] bg-[#F5F5F5] overflow-hidden">
                      <SafeImage
                        src={p.images[0]}
                        alt={p.name}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <p className="text-xs font-medium text-[#111111] line-clamp-1">{p.name}</p>
                    <p className="text-xs font-semibold text-[#555555] tabular-nums">
                      {formatVND(p.price)}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="flex-1" onClick={() => setSearchOpen(false)} />
        </div>
      )}

      {/* =====================================================================
       * ROUTE 1: HOMEPAGE
       * ===================================================================== */}
      {route === 'home' && (
        <main>
          {/* 3. FULL-BLEED EDITORIAL HERO — Strictly 3 Elements */}
          <section className="relative h-[440px] sm:h-[580px] w-full bg-[#111111] overflow-hidden">
            <SafeImage
              src={IMAGES.p6KovaHero}
              alt="KOVA WEAR New Collection 2026"
              className="w-full h-full object-cover object-[center_22%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/28 to-black/15" />

            <div className="absolute inset-0 max-w-[1220px] mx-auto px-5 sm:px-8 flex flex-col justify-end pb-12 sm:pb-16">
              <div className="max-w-2xl space-y-4 text-white">
                <p className="text-[11px] sm:text-xs font-medium tracking-[0.26em] uppercase text-white/85">
                  NEW COLLECTION 2026
                </p>
                <h1 className="font-holiday-serif text-3xl sm:text-5xl lg:text-[3.4rem] font-normal tracking-[-0.01em] leading-[1.12] text-balance">
                  Kiến Trúc Tối Giản Trong Từng Đường Cắt
                </h1>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => openCollectionWithPreset('Tất cả')}
                    className="min-h-[46px] px-7 py-3 bg-white hover:bg-[#F3F2EE] text-[#111111] text-xs font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <span>Khám phá ngay</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 4. MINIMALIST 4-COLUMN TRUST BAR */}
          <section className="border-b border-[#EAEAEA] bg-white">
            <div className="max-w-[1220px] mx-auto px-4 sm:px-8 py-7 sm:py-9 grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: Truck,
                  title: 'Giao hàng nhanh 24h',
                  sub: 'Freeship cho đơn từ 499.000đ',
                },
                {
                  icon: RotateCcw,
                  title: 'Đổi trả 30 ngày',
                  sub: 'Miễn phí đổi size tận nhà',
                },
                {
                  icon: ShieldCheck,
                  title: 'Bảo hành chính hãng',
                  sub: 'Chăm sóc chất liệu trọn đời',
                },
                {
                  icon: QrCode,
                  title: 'VietQR / COD an toàn',
                  sub: 'Xác nhận đơn tức thì 24/7',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <Icon className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" strokeWidth={1.5} />
                    <div>
                      <p className="text-xs sm:text-sm font-semibold text-[#111111]">{item.title}</p>
                      <p className="text-[11px] sm:text-xs text-[#666666] mt-0.5">{item.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5. BEST SELLERS / FEATURED COLLECTION GRID */}
          <section className="max-w-[1220px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
            <PreviewScrollReveal scrollRootRef={scrollContainerRef}>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9 sm:mb-12">
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B4F] font-medium">
                    Tuyển chọn mùa Thu Đông
                  </p>
                  <h2 className="font-holiday-serif text-2xl sm:text-3xl font-normal text-[#111111]">
                    Sản phẩm nổi bật &amp; Bán chạy
                  </h2>
                </div>

                {/* Quick Filter Tabs */}
                <div className="flex items-center gap-6 border-b border-[#EAEAEA]">
                  {(
                    [
                      { id: 'all', label: 'Tất cả' },
                      { id: 'new', label: 'Mới nhất' },
                      { id: 'best', label: 'Bán chạy' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setHomeTab(tab.id)}
                      className={`pb-2.5 text-xs font-semibold uppercase tracking-[0.12em] border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                        homeTab === tab.id
                          ? 'border-[#111111] text-[#111111]'
                          : 'border-transparent text-[#777777] hover:text-[#111111]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </PreviewScrollReveal>

            <div
              className={`grid ${
                isMobileView ? 'grid-cols-2 gap-x-3.5 gap-y-8' : 'grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10'
              }`}
            >
              {homeProducts.map((product, idx) => (
                <PreviewScrollReveal
                  key={product.id}
                  scrollRootRef={scrollContainerRef}
                  delay={(idx % 4) * 60}
                >
                  <FlagshipProductCard
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={() => toggleWishlist(product.id, product.name)}
                    onOpenDetail={() => openProductDetail(product)}
                    onQuickAdd={(colorIdx, size) => addToCart(product, colorIdx, size, true)}
                  />
                </PreviewScrollReveal>
              ))}
            </div>

            <div className="mt-12 text-center">
              <button
                type="button"
                onClick={() => openCollectionWithPreset('Tất cả')}
                className="min-h-[46px] px-8 py-3 border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer"
              >
                Xem toàn bộ bộ sưu tập ({FLAGSHIP_PRODUCTS.length} thiết kế)
              </button>
            </div>
          </section>

          {/* 6. EDITORIAL 50/50 SPLIT LOOKBOOK & CRAFTSMANSHIP STORY */}
          <section className="bg-[#F6F5F2] border-y border-[#EAE8E2]">
            <div className="max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <PreviewScrollReveal
                scrollRootRef={scrollContainerRef}
                direction="left"
                className="lg:col-span-6"
              >
                <div className="aspect-[4/3] lg:aspect-auto lg:h-full w-full overflow-hidden bg-[#ECEAE4]">
                  <SafeImage
                    src={IMAGES.p6KovaLookbook}
                    alt="Xưởng chất liệu KOVA WEAR"
                    className="w-full h-full object-cover"
                  />
                </div>
              </PreviewScrollReveal>

              <PreviewScrollReveal
                scrollRootRef={scrollContainerRef}
                direction="right"
                delay={80}
                className="lg:col-span-6 flex items-center"
              >
                <div className="p-7 sm:p-12 lg:p-16 space-y-6 max-w-xl">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A7B4F] font-medium">
                    Atelier Craftsmanship · Chất liệu thuần khiết
                  </p>
                  <h2 className="font-holiday-serif text-2xl sm:text-4xl font-normal leading-[1.18] text-[#111111]">
                    Ít hơn nhưng bền vững hơn qua từng mùa thời trang
                  </h2>
                  <p className="text-sm text-[#4A4A4A] leading-[1.78]">
                    Mỗi thiết kế của KOVA WEAR bắt đầu từ sợi len lông cừu Úc 19.5 micron, lanh Bỉ
                    nguyên sợi và cotton poplin dệt mật độ cao tại Nhật Bản. Chúng tôi loại bỏ mọi
                    chi tiết phô trương để tập trung tuyệt đối vào tỷ lệ phom vai, độ rủ vải và cảm
                    giác nhẹ êm suốt 12 giờ mặc.
                  </p>
                  <div className="grid grid-cols-3 gap-4 border-t border-[#E0DDD5] pt-5 text-xs">
                    <div>
                      <p className="text-lg font-semibold text-[#111111] tabular-nums">100%</p>
                      <p className="text-[#666666] mt-0.5">Sợi tự nhiên chọn lọc</p>
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-[#111111] tabular-nums">7 mũi/cm</p>
                      <p className="text-[#666666] mt-0.5">Chuẩn may đo tinh xảo</p>
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-[#111111] tabular-nums">30 ngày</p>
                      <p className="text-[#666666] mt-0.5">Đổi trả không rào cản</p>
                    </div>
                  </div>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => openCollectionWithPreset('Blazer & Suit')}
                      className="min-h-[44px] px-7 py-3 bg-[#111111] hover:bg-[#2A2A2A] text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <span>Xem bộ sưu tập Tailoring</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </PreviewScrollReveal>
            </div>
          </section>

          {/* 7. SOCIAL PROOF & VERIFIED CUSTOMER FEEDBACK */}
          <section className="max-w-[1220px] mx-auto px-4 sm:px-8 py-14 sm:py-20">
            <PreviewScrollReveal scrollRootRef={scrollContainerRef}>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                <div className="space-y-1.5">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#9A7B4F] font-medium">
                    Trải nghiệm thực tế
                  </p>
                  <h2 className="font-holiday-serif text-2xl sm:text-3xl font-normal text-[#111111]">
                    Đánh giá từ khách hàng đã mua
                  </h2>
                </div>
                <div className="flex items-center gap-2.5 text-sm">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#111111] text-[#111111]" />
                    ))}
                  </div>
                  <span className="font-bold text-[#111111] tabular-nums">4.9 / 5</span>
                  <span className="text-[#666666]">· 1.240+ đánh giá xác thực</span>
                </div>
              </div>
            </PreviewScrollReveal>

            <div
              className={`grid ${
                isMobileView ? 'grid-cols-1 gap-5' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'
              }`}
            >
              {FLAGSHIP_REVIEWS.map((rv, idx) => (
                <PreviewScrollReveal
                  key={rv.id}
                  scrollRootRef={scrollContainerRef}
                  delay={idx * 65}
                >
                  <article className="h-full border border-[#ECECEC] bg-white flex flex-col justify-between">
                    <div className="aspect-[4/3] bg-[#F5F5F5] overflow-hidden">
                      <SafeImage
                        src={rv.image}
                        alt={rv.productName}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-[#666666]">
                          <span className="font-medium text-[#24342B]">Đã mua hàng</span>
                          <span className="tabular-nums">{rv.date}</span>
                        </div>
                        <p className="text-xs text-[#333333] leading-relaxed">“{rv.comment}”</p>
                      </div>
                      <div className="pt-2.5 border-t border-[#F0F0F0]">
                        <p className="text-xs font-semibold text-[#111111]">{rv.author}</p>
                        <p className="text-[11px] text-[#777777] truncate">
                          {rv.city} · {rv.productName}
                        </p>
                      </div>
                    </div>
                  </article>
                </PreviewScrollReveal>
              ))}
            </div>
          </section>

          {/* 8. NEWSLETTER VOUCHER SIGNUP */}
          <section className="border-t border-[#EAEAEA] bg-[#F7F7F5]">
            <div className="max-w-xl mx-auto px-5 py-12 sm:py-16 text-center space-y-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#9A7B4F] font-medium">
                KOVA Private Club
              </p>
              <h2 className="font-holiday-serif text-2xl sm:text-3xl font-normal text-[#111111]">
                Nhận ngay voucher giảm 10% cho đơn hàng đầu tiên
              </h2>
              <p className="text-xs sm:text-sm text-[#555555]">
                Cập nhật sớm nhất các bộ sưu tập giới hạn và quyền ưu tiên đặt trước.
              </p>

              {newsletterSubscribed ? (
                <div className="py-3 px-4 bg-white border border-[#111111] text-xs font-medium text-[#111111]">
                  Chào mừng bạn! Sử dụng mã <strong className="font-mono">WELCOME10</strong> khi
                  thanh toán để được giảm 10%.
                </div>
              ) : (
                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex flex-col sm:flex-row gap-2 pt-2"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Nhập địa chỉ email của bạn..."
                    className="flex-1 px-4 py-3 text-xs sm:text-sm bg-white border border-[#D4D4D4] focus:border-[#111111] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] px-6 bg-[#111111] hover:bg-[#2A2A2A] text-white text-xs font-semibold uppercase tracking-[0.14em] whitespace-nowrap cursor-pointer"
                  >
                    Nhận mã 10%
                  </button>
                </form>
              )}
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
       * ROUTE 2: SMART COLLECTION & FILTER PAGE
       * ===================================================================== */}
      {route === 'collection' && (
        <main className="max-w-[1220px] mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#EAEAEA] pb-6">
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="inline-flex items-center gap-1.5 text-xs text-[#666666] hover:text-[#111111] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Trang chủ</span>
              </button>
              <h1 className="font-holiday-serif text-2xl sm:text-4xl font-normal text-[#111111]">
                {filterCategory === 'Tất cả' ? 'Toàn bộ bộ sưu tập' : filterCategory}
              </h1>
              <p className="text-xs text-[#666666] tabular-nums">
                Hiển thị {filteredCollectionProducts.length} / {FLAGSHIP_PRODUCTS.length} thiết kế
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={collectionSearch}
                  onChange={(e) => setCollectionSearch(e.target.value)}
                  placeholder="Lọc nhanh tên sản phẩm..."
                  className="w-full sm:w-52 pl-8 pr-3 py-2 text-xs border border-[#DCDCDC] focus:border-[#111111] focus:outline-none"
                />
              </div>

              <select
                aria-label="Sắp xếp sản phẩm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-2 text-xs border border-[#DCDCDC] bg-white text-[#111111] focus:border-[#111111] focus:outline-none cursor-pointer"
              >
                <option value="featured">Sắp xếp: Nổi bật</option>
                <option value="newest">Mới nhất</option>
                <option value="price_asc">Giá thấp đến cao</option>
                <option value="price_desc">Giá cao đến thấp</option>
              </select>

              <button
                type="button"
                onClick={() => setShowMobileFilters((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#111111] text-xs font-semibold cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Bộ lọc</span>
              </button>
            </div>
          </div>

          {/* Smart Filter Bar */}
          {showMobileFilters && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 p-5 bg-[#FAFAFA] border border-[#EAEAEA] text-xs">
              {/* Category */}
              <div className="space-y-2">
                <p className="font-semibold uppercase tracking-wider text-[#111111]">Danh mục</p>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilterCategory(cat)}
                      className={`px-2.5 py-1 border transition-colors cursor-pointer ${
                        filterCategory === cat
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#444444] border-[#DCDCDC] hover:border-[#111111]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-2">
                <p className="font-semibold uppercase tracking-wider text-[#111111]">Khoảng giá</p>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'Tất cả' },
                      { id: 'under_1m', label: 'Dưới 1 triệu' },
                      { id: '1m_2m', label: '1 – 2 triệu' },
                      { id: 'over_2m', label: 'Trên 2 triệu' },
                    ] as const
                  ).map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => setFilterPrice(pr.id)}
                      className={`px-2.5 py-1 border transition-colors cursor-pointer ${
                        filterPrice === pr.id
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#444444] border-[#DCDCDC] hover:border-[#111111]'
                      }`}
                    >
                      {pr.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Colors */}
              <div className="space-y-2">
                <p className="font-semibold uppercase tracking-wider text-[#111111]">Màu sắc</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setFilterColorGroup('all')}
                    className={`px-2 py-1 border cursor-pointer ${
                      filterColorGroup === 'all'
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white border-[#DCDCDC]'
                    }`}
                  >
                    Tất cả
                  </button>
                  {FILTER_COLORS.map((col) => (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() =>
                        setFilterColorGroup((prev) => (prev === col.name ? 'all' : col.name))
                      }
                      className={`inline-flex items-center gap-1.5 px-2 py-1 border cursor-pointer ${
                        filterColorGroup === col.name
                          ? 'border-[#111111] bg-white font-semibold'
                          : 'border-[#DCDCDC] bg-white text-[#555555]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/15"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span>{col.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sizes */}
              <div className="space-y-2">
                <p className="font-semibold uppercase tracking-wider text-[#111111]">Kích thước</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFilterSize('all')}
                    className={`px-2.5 py-1 border cursor-pointer ${
                      filterSize === 'all'
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white border-[#DCDCDC]'
                    }`}
                  >
                    Tất cả
                  </button>
                  {ALL_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setFilterSize((prev) => (prev === sz ? 'all' : sz))}
                      className={`w-8 py-1 border text-center font-medium cursor-pointer ${
                        filterSize === sz
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white border-[#DCDCDC] hover:border-[#111111]'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {filteredCollectionProducts.length === 0 ? (
            <div className="py-16 text-center space-y-3 border border-[#EAEAEA]">
              <p className="text-sm font-semibold text-[#111111]">
                Không tìm thấy sản phẩm khớp với bộ lọc đang chọn.
              </p>
              <button
                type="button"
                onClick={() => openCollectionWithPreset('Tất cả')}
                className="px-6 py-2.5 bg-[#111111] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div
              className={`grid ${
                isMobileView ? 'grid-cols-2 gap-x-3.5 gap-y-8' : 'grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10'
              }`}
            >
              {filteredCollectionProducts.map((product) => (
                <FlagshipProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={() => toggleWishlist(product.id, product.name)}
                  onOpenDetail={() => openProductDetail(product)}
                  onQuickAdd={(colorIdx, size) => addToCart(product, colorIdx, size, true)}
                />
              ))}
            </div>
          )}
        </main>
      )}

      {/* =====================================================================
       * ROUTE 3: PRODUCT DETAIL PAGE (PDP)
       * ===================================================================== */}
      {route === 'pdp' && (
        <main className={`max-w-[1220px] mx-auto px-4 sm:px-8 py-7 sm:py-12 ${isMobileView ? 'pb-24' : ''}`}>
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-[#666666] mb-6">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="hover:text-[#111111] cursor-pointer"
            >
              Trang chủ
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => openCollectionWithPreset(activeProduct.category)}
              className="hover:text-[#111111] cursor-pointer"
            >
              {activeProduct.category}
            </button>
            <span>/</span>
            <span className="text-[#111111] truncate">{activeProduct.name}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left: Multi-Angle Gallery with Hover Zoom & Click Lightbox */}
            <div className="lg:col-span-7 space-y-3">
              <div
                onMouseMove={handlePdpMouseMove}
                onMouseLeave={() => setZoomOrigin((prev) => ({ ...prev, active: false }))}
                onClick={() => setLightboxOpen(true)}
                className="relative aspect-[3/4] w-full bg-[#F5F5F5] overflow-hidden cursor-zoom-in group"
              >
                <div
                  className="w-full h-full transition-transform duration-300"
                  style={
                    zoomOrigin.active && !isMobileView
                      ? {
                          transform: 'scale(1.65)',
                          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                        }
                      : undefined
                  }
                >
                  <SafeImage
                    src={activeProduct.images[pdpImageIndex] ?? activeProduct.images[0]}
                    alt={activeProduct.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <span className="absolute bottom-3 right-3 px-2.5 py-1.5 bg-white/90 text-[#111111] text-[11px] font-medium inline-flex items-center gap-1.5">
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>Phóng to</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {activeProduct.images.map((img, idx) => (
                  <button
                    key={`${activeProduct.id}-img-${idx}`}
                    type="button"
                    onClick={() => setPdpImageIndex(idx)}
                    className={`aspect-[3/4] overflow-hidden bg-[#F5F5F5] border transition-all cursor-pointer ${
                      pdpImageIndex === idx ? 'border-[#111111]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <SafeImage
                      src={img}
                      alt={`${activeProduct.name} góc ${idx + 1}`}
                      className="w-full h-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Contiguous Purchase Module */}
            <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-6">
              <div className="space-y-2 border-b border-[#EAEAEA] pb-5">
                <div className="flex items-center justify-between text-xs text-[#666666]">
                  <span>
                    {activeProduct.category} · {activeProduct.sku}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#111111] tabular-nums">
                    <Star className="w-3 h-3 fill-[#111111]" />
                    {activeProduct.rating} ({activeProduct.reviewCount})
                  </span>
                </div>
                <h1 className="font-holiday-serif text-2xl sm:text-3xl font-normal text-[#111111] leading-snug">
                  {activeProduct.name}
                </h1>
                <div className="flex items-baseline gap-3 pt-1 tabular-nums">
                  <span className="text-xl sm:text-2xl font-semibold text-[#111111]">
                    {formatVND(pdpEffectivePrice)}
                  </span>
                  {activeProduct.originalPrice && (
                    <span className="text-sm text-[#888888] line-through">
                      {formatVND(activeProduct.originalPrice)}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[#555555] leading-relaxed pt-1">
                  {activeProduct.shortDesc}
                </p>
              </div>

              {/* Color Swatches */}
              <div className="space-y-2.5">
                <p className="text-xs text-[#555555]">
                  Màu sắc:{' '}
                  <strong className="text-[#111111]">
                    {activeProduct.colors[pdpColorIndex]?.name}
                  </strong>
                </p>
                <div className="flex items-center gap-2.5">
                  {activeProduct.colors.map((c, idx) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setPdpColorIndex(idx)}
                      aria-label={`Chọn màu ${c.name}`}
                      className={`w-8 h-8 rounded-full border p-0.5 transition-all cursor-pointer ${
                        pdpColorIndex === idx ? 'border-[#111111] scale-105' : 'border-transparent'
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full border border-black/15"
                        style={{ backgroundColor: c.hex }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selector + Size Guide Modal Trigger */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#555555]">
                    Kích thước: <strong className="text-[#111111]">{pdpSize}</strong>
                    <span className="ml-2 text-[#24342B] tabular-nums">
                      (Còn {selectedSizeInfo?.stock ?? 0} sản phẩm)
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSizeGuideOpen(true)}
                    className="inline-flex items-center gap-1 text-[#111111] underline underline-offset-4 hover:text-[#9A7B4F] cursor-pointer"
                  >
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Hướng dẫn chọn size</span>
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {activeProduct.sizes.map((s) => (
                    <button
                      key={s.size}
                      type="button"
                      onClick={() => setPdpSize(s.size)}
                      className={`min-h-[42px] border text-xs font-semibold transition-colors cursor-pointer ${
                        pdpSize === s.size
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-white text-[#111111] border-[#D8D8D8] hover:border-[#111111]'
                      }`}
                    >
                      {s.size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="space-y-2.5 pt-1">
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => addToCart(activeProduct, pdpColorIndex, pdpSize, true)}
                    className="flex-1 min-h-[48px] bg-[#111111] hover:bg-[#292929] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  >
                    Thêm vào giỏ hàng
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(activeProduct.id, activeProduct.name)}
                    aria-label="Lưu yêu thích"
                    className={`w-12 min-h-[48px] border inline-flex items-center justify-center transition-colors cursor-pointer ${
                      wishlistIds.includes(activeProduct.id)
                        ? 'border-[#111111] bg-[#F7F7F5] text-[#111111]'
                        : 'border-[#D8D8D8] hover:border-[#111111]'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        wishlistIds.includes(activeProduct.id) ? 'fill-[#111111]' : ''
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeProduct, pdpColorIndex, pdpSize, false);
                    navigateTo('checkout');
                  }}
                  className="w-full min-h-[46px] border border-[#111111] text-[#111111] hover:bg-[#F7F7F5] text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  Mua ngay · Thanh toán 1 bước
                </button>
              </div>

              {/* Clean Minimalist Accordions */}
              <div className="border-t border-[#EAEAEA] divide-y divide-[#EAEAEA]">
                {(
                  [
                    { id: 'desc', title: 'Mô tả chi tiết', body: activeProduct.description },
                    { id: 'fabric', title: 'Chất liệu & Bảo quản', body: activeProduct.fabricCare },
                    {
                      id: 'shipping',
                      title: 'Chính sách giao hàng & Đổi trả 30 ngày',
                      body: activeProduct.shippingPolicy,
                    },
                  ] as const
                ).map((acc) => {
                  const open = pdpAccordion === acc.id;
                  return (
                    <div key={acc.id}>
                      <button
                        type="button"
                        onClick={() => setPdpAccordion(open ? null : acc.id)}
                        className="w-full py-3.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#111111] cursor-pointer"
                      >
                        <span>{acc.title}</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <p className="pb-4 text-xs text-[#555555] leading-relaxed">{acc.body}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Cross-Sell: Thường được mua cùng */}
          <section className="mt-16 pt-12 border-t border-[#EAEAEA]">
            <h2 className="font-holiday-serif text-xl sm:text-2xl font-normal text-[#111111] mb-7">
              Thường được mua cùng
            </h2>
            <div
              className={`grid ${
                isMobileView ? 'grid-cols-2 gap-x-3.5 gap-y-7' : 'grid-cols-2 lg:grid-cols-4 gap-6'
              }`}
            >
              {crossSellProducts.map((p) => (
                <FlagshipProductCard
                  key={p.id}
                  product={p}
                  isWishlisted={wishlistIds.includes(p.id)}
                  onToggleWishlist={() => toggleWishlist(p.id, p.name)}
                  onOpenDetail={() => openProductDetail(p)}
                  onQuickAdd={(colorIdx, size) => addToCart(p, colorIdx, size, true)}
                />
              ))}
            </div>
          </section>

          {/* Sticky Bottom Buy Bar on Mobile PDP */}
          {isMobileView && (
            <div className="sticky bottom-0 left-0 right-0 z-20 -mx-4 px-4 py-3 bg-white/95 backdrop-blur-md border-t border-[#E5E5E5] flex items-center gap-2.5">
              <div className="min-w-0">
                <p className="text-[10px] text-[#666666] truncate">
                  {activeProduct.colors[pdpColorIndex]?.name} · Size {pdpSize}
                </p>
                <p className="text-sm font-bold text-[#111111] tabular-nums">
                  {formatVND(pdpEffectivePrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => addToCart(activeProduct, pdpColorIndex, pdpSize, true)}
                className="flex-1 min-h-[42px] bg-[#111111] text-white text-[11px] font-semibold uppercase tracking-wider cursor-pointer"
              >
                Thêm giỏ hàng
              </button>
              <button
                type="button"
                onClick={() => {
                  addToCart(activeProduct, pdpColorIndex, pdpSize, false);
                  navigateTo('checkout');
                }}
                className="min-h-[42px] px-3.5 border border-[#111111] text-[#111111] text-[11px] font-semibold uppercase tracking-wider cursor-pointer"
              >
                Mua ngay
              </button>
            </div>
          )}
        </main>
      )}

      {/* =====================================================================
       * ROUTE 4: 1-STEP CHECKOUT
       * ===================================================================== */}
      {route === 'checkout' && (
        <FlagshipCheckoutView
          items={cart}
          voucherCode={voucherCode}
          currentUserId={currentUserId}
          onBackHome={() => navigateTo('home')}
          onOrderCreated={(newOrder) => {
            setOrders((prev) => [newOrder, ...prev]);
            setCart([]);
            setVoucherCode('');
          }}
          onGoTracking={(code) => {
            setTrackingQuery(code);
            navigateTo('tracking');
          }}
          onShowToast={onShowToast}
        />
      )}

      {/* =====================================================================
       * ROUTE 5: ORDER TRACKING
       * ===================================================================== */}
      {route === 'tracking' && (
        <FlagshipTrackingView
          orders={orders}
          initialQuery={trackingQuery}
          onBackHome={() => navigateTo('home')}
        />
      )}

      {/* =====================================================================
       * 4-COLUMN EDITORIAL FOOTER
       * ===================================================================== */}
      <footer className="bg-[#111111] text-[#CCCCCC] border-t border-[#222222]">
        <div className="max-w-[1220px] mx-auto px-5 sm:px-8 py-12 sm:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-9 text-xs">
          <div className="space-y-3">
            <p className="text-base font-bold tracking-[0.22em] uppercase text-white">KOVA WEAR</p>
            <p className="text-[#A3A3A3] leading-relaxed">
              Thương hiệu thời trang tối giản chuẩn kiến trúc. Tinh tuyển chất liệu tự nhiên bền vững
              và đường cắt chuẩn mực cho tủ đồ hiện đại.
            </p>
            <p className="text-[#8A8A8A]">Showroom: 142 Đồng Khởi, Quận 1, TP.HCM</p>
          </div>

          <div className="space-y-3">
            <p className="font-semibold uppercase tracking-[0.16em] text-white">Danh mục</p>
            <ul className="space-y-2 text-[#A3A3A3]">
              {CATEGORIES.filter((c) => c !== 'Tất cả').map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => openCollectionWithPreset(cat)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-semibold uppercase tracking-[0.16em] text-white">
              Chính sách khách hàng
            </p>
            <ul className="space-y-2 text-[#A3A3A3]">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('tracking')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Kiểm tra &amp; Tra cứu đơn hàng
                </button>
              </li>
              <li>Đổi trả miễn phí trong 30 ngày</li>
              <li>Giao hàng nhanh hỏa tốc 24h</li>
              <li>Chính sách bảo mật thông tin</li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="font-semibold uppercase tracking-[0.16em] text-white">
              Thanh toán &amp; Kết nối
            </p>
            <p className="text-[#A3A3A3] leading-relaxed">
              Hỗ trợ chuyển khoản VietQR tự động, thanh toán COD kiểm hàng và thẻ quốc tế.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-mono text-white/80">
              <span className="px-2 py-1 border border-white/20">VietQR</span>
              <span className="px-2 py-1 border border-white/20">COD</span>
              <span className="px-2 py-1 border border-white/20">VISA</span>
              <span className="px-2 py-1 border border-white/20">NAPAS</span>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 py-4 px-5 text-center text-[11px] text-[#7A7A7A]">
          © 2026 KOVA WEAR Flagship Store · {template.storeDomain}
        </div>
      </footer>

      {/* SLIDE-OVER CART DRAWER */}
      <FlagshipCartDrawer
        open={cartOpen}
        items={cart}
        voucherCode={voucherCode}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onApplyVoucher={setVoucherCode}
        onProceedCheckout={() => {
          setCartOpen(false);
          navigateTo('checkout');
        }}
        onShowToast={onShowToast}
      />

      {/* SIZE GUIDE MODAL */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white text-[#111111] w-full max-w-lg border border-[#E5E5E5] p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h3 className="text-sm font-semibold uppercase tracking-widest">
                Bảng quy đổi kích thước KOVA WEAR
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Đóng bảng size"
                className="p-1 hover:bg-[#F5F5F5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <table className="w-full text-xs text-left border-collapse tabular-nums">
              <thead>
                <tr className="border-b border-[#111111] text-[#111111]">
                  <th className="py-2 font-semibold">Size</th>
                  <th className="py-2 font-semibold">Chiều cao (cm)</th>
                  <th className="py-2 font-semibold">Cân nặng (kg)</th>
                  <th className="py-2 font-semibold">Vòng ngực (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEEEEE] text-[#444444]">
                <tr>
                  <td className="py-2.5 font-semibold text-[#111111]">S</td>
                  <td className="py-2.5">155 – 163</td>
                  <td className="py-2.5">45 – 54</td>
                  <td className="py-2.5">82 – 88</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-semibold text-[#111111]">M</td>
                  <td className="py-2.5">162 – 171</td>
                  <td className="py-2.5">54 – 64</td>
                  <td className="py-2.5">88 – 94</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-semibold text-[#111111]">L</td>
                  <td className="py-2.5">170 – 178</td>
                  <td className="py-2.5">64 – 74</td>
                  <td className="py-2.5">94 – 101</td>
                </tr>
                <tr>
                  <td className="py-2.5 font-semibold text-[#111111]">XL</td>
                  <td className="py-2.5">176 – 185</td>
                  <td className="py-2.5">74 – 85</td>
                  <td className="py-2.5">101 – 108</td>
                </tr>
              </tbody>
            </table>
            <p className="text-[11px] text-[#666666]">
              * Thiết kế phom suông hiện đại. Nếu phân vân giữa 2 size, chọn size nhỏ hơn để ôm gọn
              hoặc lớn hơn để mặc dáng rộng phóng khoáng.
            </p>
          </div>
        </div>
      )}

      {/* PDP FULLSCREEN IMAGE LIGHTBOX */}
      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/88 flex items-center justify-center p-4 cursor-zoom-out"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Đóng ảnh phóng to"
            className="absolute top-4 right-4 w-10 h-10 bg-white/15 hover:bg-white/25 text-white inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-h-[88vh] max-w-2xl overflow-hidden bg-[#111111]">
            <SafeImage
              src={activeProduct.images[pdpImageIndex] ?? activeProduct.images[0]}
              alt={activeProduct.name}
              className="max-h-[88vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * REUSABLE EDITORIAL 3:4 PRODUCT CARD WITH HOVER IMAGE SWAP + QUICK ADD BAR
 * ============================================================================ */
interface FlagshipProductCardProps {
  product: FlagshipProduct;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  onOpenDetail: () => void;
  onQuickAdd: (colorIdx: number, size: FlagshipSize) => void;
}

function FlagshipProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onOpenDetail,
  onQuickAdd,
}: FlagshipProductCardProps) {
  const [activeColorIdx, setActiveColorIdx] = useState(0);

  return (
    <article className="group flex flex-col">
      {/* Uniform 3:4 Editorial Frame with Hover Image Swap + Slide-Up Quick Add */}
      <div className="relative aspect-[3/4] w-full bg-[#F5F5F5] overflow-hidden">
        <button
          type="button"
          onClick={onOpenDetail}
          aria-label={`Xem chi tiết ${product.name}`}
          className="block w-full h-full cursor-pointer"
        >
          {/* Primary Image */}
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover object-top transition-opacity duration-500 group-hover:opacity-0"
          />
          {/* Secondary Hover Angle Image */}
          <SafeImage
            src={product.images[1]}
            alt={`${product.name} góc nhìn thứ hai`}
            className="absolute inset-0 w-full h-full object-cover object-top opacity-0 scale-[1.03] transition-all duration-500 group-hover:opacity-100 group-hover:scale-100"
          />
        </button>

        {/* Single Subtle Editorial Text Tag */}
        {product.tag && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#111111] bg-white/92 px-2 py-0.5">
            {product.tag}
          </span>
        )}

        {/* Wishlist Icon */}
        <button
          type="button"
          onClick={onToggleWishlist}
          aria-label={`Lưu yêu thích ${product.name}`}
          className="absolute top-2.5 right-2.5 w-8 h-8 bg-white/85 hover:bg-white inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          <Heart
            className={`w-3.5 h-3.5 ${
              isWishlisted ? 'fill-[#111111] text-[#111111]' : 'text-[#333333]'
            }`}
            strokeWidth={1.7}
          />
        </button>

        {/* Slide-Up Quick Add / Select Size Bar on Hover */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out bg-white/95 backdrop-blur-sm border-t border-[#E8E8E8] p-2.5 space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-center text-[#555555]">
            Thêm nhanh · Chọn size
          </p>
          <div className="grid grid-cols-4 gap-1">
            {product.sizes.map((s) => (
              <button
                key={s.size}
                type="button"
                onClick={() => onQuickAdd(activeColorIdx, s.size)}
                className="py-1.5 text-[11px] font-semibold border border-[#E0E0E0] hover:bg-[#111111] hover:text-white hover:border-[#111111] transition-colors cursor-pointer"
              >
                {s.size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
        <div className="space-y-1.5">
          {/* Color Swatches */}
          <div className="flex items-center gap-1.5">
            {product.colors.map((c, idx) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setActiveColorIdx(idx)}
                title={c.name}
                aria-label={`Màu ${c.name}`}
                className={`w-3.5 h-3.5 rounded-full border p-[1.5px] cursor-pointer ${
                  activeColorIdx === idx ? 'border-[#111111]' : 'border-transparent'
                }`}
              >
                <span
                  className="block w-full h-full rounded-full border border-black/15"
                  style={{ backgroundColor: c.hex }}
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenDetail}
            className="text-left block w-full cursor-pointer"
          >
            <h3 className="text-xs sm:text-sm font-medium text-[#111111] leading-snug line-clamp-2 group-hover:underline underline-offset-4">
              {product.name}
            </h3>
          </button>
        </div>

        <div className="flex items-baseline gap-2 pt-0.5 tabular-nums">
          <span className="text-xs sm:text-sm font-semibold text-[#111111]">
            {formatVND(product.price)}
          </span>
          {product.originalPrice && (
            <span className="text-[11px] text-[#8A8A8A] line-through">
              {formatVND(product.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
