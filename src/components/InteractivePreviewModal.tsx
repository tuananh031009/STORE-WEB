import { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  Heart,
  Home,
  LayoutGrid,
  Lock,
  LogOut,
  MapPin,
  Minus,
  Monitor,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Ruler,
  Scale,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Smartphone,
  Star,
  Trash2,
  Truck,
  Unlock,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import {
  formatVND,
  INITIAL_DEMO_ORDERS,
  STORE_TEMPLATES,
  WARRANTY_SAMPLE_RECORDS,
  type DemoOrderRecord,
  type StoreProduct,
  type StoreTemplate,
  type TemplateTier,
} from '../data/templates';
import { SafeImage } from './SafeImage';
import { StoreCheckoutView, type StoreCartItem } from './preview/StoreCheckoutView';
import { StoreOrderTrackingView } from './preview/StoreOrderTrackingView';
import {
  StoreMemberAuthModal,
  type StoreMemberProfile,
} from './preview/StoreMemberAuthModal';
import { PortfolioPreview } from './preview/PortfolioPreview';
import { TeacherBasicPreview } from './preview/TeacherBasicPreview';
import { MenuBasicPreview } from './preview/MenuBasicPreview';
import { TeacherProPreview } from './preview/TeacherProPreview';
import { SpaBookingPreview } from './preview/SpaBookingPreview';
import { ProductLaunchPreview } from './preview/ProductLaunchPreview';
import { AppShowcasePreview } from './preview/AppShowcasePreview';
import { FlagshipLuxuryPreview } from './preview/FlagshipLuxuryPreview';
import { BrandShowcasePreview } from './preview/BrandShowcasePreview';
import { StoreHeroCarousel } from './preview/StoreHeroCarousel';
import { getStoreVisualSystem } from './preview/storeVisualSystems';
import { useAuth } from '../contexts/AuthContext';
import {
  supabase,
  templateIdToDbCategory,
  mapProductRowToStoreProduct,
  type ProductRow,
} from '../lib/supabase';

interface InteractivePreviewModalProps {
  template: StoreTemplate | null;
  initialProductId?: string | null;
  productsVersion?: number;
  onClose: () => void;
  onUseTemplate: (industryValue: string, templateCode?: string, tier?: TemplateTier) => void;
  onSwitchTemplate: (tpl: StoreTemplate) => void;
}

type StoreTab = 'home' | 'catalog' | 'tracking' | 'checkout';
type PriceFilter = 'all' | 'under500' | '500to2m' | 'over2m';
type SortMode = 'featured' | 'bestseller' | 'price-asc' | 'price-desc';
type SkinFilter = 'all' | 'oily' | 'sensitive' | 'dry';

function formatSoldCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace('.0', '')}k`;
  }
  return String(count);
}

function getStorageUpcharge(sizeLabel: string): number {
  if (sizeLabel === '512GB') return 3000000;
  if (sizeLabel === '1TB') return 6000000;
  return 0;
}

function getRecommendedSize(heightCm: number, weightKg: number): string {
  if (weightKg < 52 && heightCm < 163) return 'S';
  if (weightKg < 63 && heightCm < 172) return 'M';
  if (weightKg < 74 && heightCm < 180) return 'L';
  return 'XL';
}

export function InteractivePreviewModal({
  template,
  initialProductId = null,
  productsVersion = 0,
  onClose,
  onUseTemplate,
  onSwitchTemplate,
}: InteractivePreviewModalProps) {
  const [liveProducts, setLiveProducts] = useState<StoreProduct[]>([]);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [isRealMobile, setIsRealMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [activeTab, setActiveTab] = useState<StoreTab>('home');
  const [promoVisible, setPromoVisible] = useState(true);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  // Storefront Hero Carousel state
  const [heroSlideIndex, setHeroSlideIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  // Storefront Member Auth state (in-store Login / Register)
  const [storeMember, setStoreMember] = useState<StoreMemberProfile | null>(null);
  const [memberAuthOpen, setMemberAuthOpen] = useState(false);
  const [memberAuthMode, setMemberAuthMode] = useState<'login' | 'register'>('login');
  const [memberMenuOpen, setMemberMenuOpen] = useState(false);

  // Catalog filter & sort state
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [skinFilter, setSkinFilter] = useState<SkinFilter>('all');
  const [showWishlistOnly, setShowWishlistOnly] = useState(false);

  const { user, canAccessPro } = useAuth();
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [activeGalleryImg, setActiveGalleryImg] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedToppingIds, setSelectedToppingIds] = useState<string[]>([]);
  const [itemCustomNote, setItemCustomNote] = useState<string>('');
  const [detailQty, setDetailQty] = useState<number>(1);
  const [comboSelected, setComboSelected] = useState<boolean>(false);

  // Wholesale passcode gate
  const [wholesaleUnlocked, setWholesaleUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);

  // Tech Warranty Lookup + Spec Compare
  const [warrantyInput, setWarrantyInput] = useState('');
  const [warrantyResult, setWarrantyResult] = useState<
    (typeof WARRANTY_SAMPLE_RECORDS)[string] | 'not-found' | null
  >(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showComparePanel, setShowComparePanel] = useState(false);
  const [installmentMonths, setInstallmentMonths] = useState<6 | 9 | 12>(12);

  // Local Brand Size Advisor
  const [advisorHeight, setAdvisorHeight] = useState<number>(168);
  const [advisorWeight, setAdvisorWeight] = useState<number>(58);

  // Cart, Wishlist, Orders & Toast
  const [cart, setCart] = useState<StoreCartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [orders, setOrders] = useState<DemoOrderRecord[]>(INITIAL_DEMO_ORDERS);
  const [trackingOrderCode, setTrackingOrderCode] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Track real mobile screen width so demo opens natively in mobile layout on phones
  useEffect(() => {
    const onResize = () => {
      setIsRealMobile(window.innerWidth < 768);
    };
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Sync template & optional initialProductId
  useEffect(() => {
    if (!template) return;
    setPromoVisible(true);
    setMobileSearchOpen(false);
    setHeroSlideIndex(0);
    setSelectedCategory('Tất cả');
    setSearchQuery('');
    setPriceFilter('all');
    setSortMode('featured');
    setSkinFilter('all');
    setShowWishlistOnly(false);
    setCart([]);
    setCartOpen(false);
    setWishlistIds([]);
    setMemberAuthOpen(false);
    setMemberMenuOpen(false);
    setWholesaleUnlocked(false);
    setPasscodeInput('');
    setPasscodeError(false);
    setWarrantyInput('');
    setWarrantyResult(null);
    setCompareIds(
      template.id === 'tech-store'
        ? template.products.slice(0, 2).map((p) => p.id)
        : [],
    );
    setShowComparePanel(false);
    setToastMsg(null);

    if (initialProductId) {
      const target = template.products.find((p) => p.id === initialProductId);
      if (target) {
        setSelectedProduct(target);
        setActiveGalleryImg(target.image);
        setSelectedColor(target.colors?.[0]?.name ?? '');
        setSelectedSize(target.sizes?.[0] ?? '');
        setSelectedToppingIds([]);
        setItemCustomNote('');
        setDetailQty(1);
        setComboSelected(false);
        setActiveTab('catalog');
        scrollContainerRef.current?.scrollTo({ top: 0 });
        return;
      }
    }

    setSelectedProduct(null);
    setActiveTab('home');
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [template, initialProductId]);

  // Reset storefront scroll to top on view switch
  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab, selectedProduct]);

  // Body scroll lock & Escape handler
  useEffect(() => {
    if (!template) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (memberAuthOpen) setMemberAuthOpen(false);
        else if (cartOpen) setCartOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [template, memberAuthOpen, cartOpen, onClose]);

  // Storefront Hero Carousel Auto-Play
  useEffect(() => {
    if (!template || heroPaused || activeTab !== 'home' || selectedProduct) return;
    const totalSlides = template.heroSlides.length;
    if (totalSlides <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSlideIndex((prev) => (prev + 1) % totalSlides);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [template, heroPaused, activeTab, selectedProduct]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // Load live active products from Supabase matching this template_category
  useEffect(() => {
    if (!template) {
      setLiveProducts([]);
      return;
    }

    let cancelled = false;
    const dbCategory = templateIdToDbCategory(template.id);
    if (!dbCategory) {
      setLiveProducts([]);
      return;
    }

    const fetchLiveProducts = async () => {
      try {
        const { data, error } = await supabase
          .from('products')
          .select(
            'id, user_id, template_category, name, price, wholesale_price, min_wholesale_qty, image_url, description, specs, is_active, created_at',
          )
          .eq('template_category', dbCategory)
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (cancelled) return;
        if (error || !data) {
          setLiveProducts([]);
          return;
        }

        const mapped = (data as ProductRow[]).map((row) =>
          mapProductRowToStoreProduct(row, template),
        );
        setLiveProducts(mapped);
      } catch {
        if (!cancelled) setLiveProducts([]);
      }
    };

    void fetchLiveProducts();
    return () => {
      cancelled = true;
    };
  }, [template, productsVersion]);

  const allProducts = useMemo(() => {
    if (!template) return [];
    return [...liveProducts, ...template.products];
  }, [template, liveProducts]);

  // Filtered & sorted catalog
  const filteredProducts = useMemo(() => {
    if (!template) return [];
    let list = [...allProducts];

    if (showWishlistOnly) {
      list = list.filter((p) => wishlistIds.includes(p.id));
    }

    if (selectedCategory !== 'Tất cả') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.shortDesc.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q),
      );
    }

    if (priceFilter === 'under500') {
      list = list.filter((p) => p.price < 500000);
    } else if (priceFilter === '500to2m') {
      list = list.filter((p) => p.price >= 500000 && p.price <= 2000000);
    } else if (priceFilter === 'over2m') {
      list = list.filter((p) => p.price > 2000000);
    }

    if (template.id === 'cosmetics' && skinFilter !== 'all') {
      list = list.filter((p) => {
        const skin =
          (p.reviewSnippet?.skinType ?? '').toLowerCase() +
          ' ' +
          p.shortDesc.toLowerCase();
        if (skinFilter === 'oily') return skin.includes('dầu') || skin.includes('hỗn hợp');
        if (skinFilter === 'sensitive')
          return skin.includes('nhạy cảm') || skin.includes('phục hồi');
        if (skinFilter === 'dry') return skin.includes('khô') || skin.includes('xỉn');
        return true;
      });
    }

    if (sortMode === 'bestseller') {
      list.sort((a, b) => b.soldCount - a.soldCount);
    } else if (sortMode === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortMode === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [
    template,
    allProducts,
    showWishlistOnly,
    wishlistIds,
    selectedCategory,
    searchQuery,
    priceFilter,
    skinFilter,
    sortMode,
  ]);

  if (!template) return null;

  // True mobile UI activates on real phones (<768px) OR when Desktop user toggles Mobile Simulator
  const isMobileUI = viewport === 'mobile' || isRealMobile;
  const theme = template.brandTheme;
  const visual = getStoreVisualSystem(template.id, theme.storeHotline);
  const heroSlides = template.heroSlides;
  const currentHeroSlide = heroSlides[heroSlideIndex] ?? heroSlides[0];

  const cartItemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const freeShipRemaining = Math.max(0, 500000 - cartTotal);

  const openProductDetail = (product: StoreProduct) => {
    setSelectedProduct(product);
    setActiveGalleryImg(product.image);
    setSelectedColor(product.colors?.[0]?.name ?? '');
    setSelectedSize(product.sizes?.[0] ?? '');
    setSelectedToppingIds([]);
    setItemCustomNote('');
    setDetailQty(template.id === 'wholesale-fashion' && wholesaleUnlocked ? 5 : 1);
    setComboSelected(false);
    setActiveTab('catalog');
  };

  const openMemberAuth = (mode: 'login' | 'register') => {
    setMemberAuthMode(mode);
    setMemberMenuOpen(false);
    setMemberAuthOpen(true);
  };

  const toggleWishlist = (productId: string, productName: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      if (exists) {
        showToast(`Đã bỏ "${productName}" khỏi yêu thích.`);
        return prev.filter((id) => id !== productId);
      }
      showToast(`Đã lưu "${productName}" vào yêu thích.`);
      return [...prev, productId];
    });
  };

  const computeDetailUnitPrice = (product: StoreProduct): number => {
    if (template.id === 'wholesale-fashion' && wholesaleUnlocked && product.wholesaleTiers) {
      let tierPrice = product.wholesaleTiers[0].unitPrice;
      for (const tier of product.wholesaleTiers) {
        if (detailQty >= tier.minQty) {
          tierPrice = tier.unitPrice;
        }
      }
      return tierPrice;
    }
    if (template.id === 'cosmetics' && comboSelected && product.comboOffer) {
      return product.comboOffer.comboPrice;
    }
    if (template.id === 'tech-store') {
      return product.price + getStorageUpcharge(selectedSize);
    }
    if (template.layoutType === 'food_order') {
      const sizeUpcharge =
        selectedSize.includes('Size L') ||
        selectedSize.includes('Tô Đại') ||
        selectedSize.includes('Tăng Cơ')
          ? 15000
          : selectedSize.includes('Combo 3 chai')
          ? 60000
          : 0;
      const toppingsTotal = (product.toppings ?? [])
        .filter((tp) => selectedToppingIds.includes(tp.id))
        .reduce((sum, tp) => sum + tp.price, 0);
      return product.price + sizeUpcharge + toppingsTotal;
    }
    return product.price;
  };

  const addItemToCart = (
    product: StoreProduct,
    qty: number,
    variantLabel: string,
    unitPrice: number,
    openCheckoutDirectly = false,
  ) => {
    const key = `${product.id}-${variantLabel}-${unitPrice}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          image: product.image,
          variantLabel,
          unitPrice,
          qty,
        },
      ];
    });

    if (openCheckoutDirectly) {
      setSelectedProduct(null);
      setCartOpen(false);
      setActiveTab('checkout');
    } else {
      showToast(`Đã thêm "${product.name}" (x${qty}) vào giỏ.`);
    }
  };

  const handleQuickAdd = (product: StoreProduct) => {
    const defaultColor = product.colors?.[0]?.name ?? '';
    const defaultSize = product.sizes?.[0] ?? '';
    const variantLabel =
      [defaultColor, defaultSize].filter(Boolean).join(' / ') || 'Tiêu chuẩn';
    const qty = template.id === 'wholesale-fashion' && wholesaleUnlocked ? 5 : 1;
    const unitPrice =
      template.id === 'wholesale-fashion' && wholesaleUnlocked && product.wholesaleTiers
        ? product.wholesaleTiers[0].unitPrice
        : product.price;
    addItemToCart(product, qty, variantLabel, unitPrice, false);
  };

  const handleDetailAddToCart = (buyNow = false) => {
    if (!selectedProduct) return;
    const unitPrice = computeDetailUnitPrice(selectedProduct);
    const variantParts = [selectedColor, selectedSize].filter(Boolean);
    if (comboSelected && selectedProduct.comboOffer) {
      variantParts.push(`Combo (${selectedProduct.comboOffer.extraItem})`);
    }
    if (template.id === 'wholesale-fashion' && wholesaleUnlocked) {
      variantParts.push('Giá sỉ đại lý');
    }
    if (template.layoutType === 'food_order' && selectedToppingIds.length > 0) {
      const pickedNames = (selectedProduct.toppings ?? [])
        .filter((tp) => selectedToppingIds.includes(tp.id))
        .map((tp) => tp.name);
      if (pickedNames.length > 0) {
        variantParts.push(`+ ${pickedNames.join(', ')}`);
      }
    }
    if (template.layoutType === 'food_order' && itemCustomNote.trim()) {
      variantParts.push(`Ghi chú: ${itemCustomNote.trim()}`);
    }
    const variantLabel = variantParts.join(' · ') || 'Tiêu chuẩn';
    addItemToCart(selectedProduct, detailQty, variantLabel, unitPrice, buyNow);
  };

  const updateCartQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0),
    );
  };

  const handleUnlockWholesale = () => {
    if (passcodeInput.trim().toUpperCase() === 'SI2026') {
      setWholesaleUnlocked(true);
      setPasscodeError(false);
      showToast('Đã mở khóa bảng giá sỉ tận xưởng theo bậc 5 / 20 / 50 cái!');
    } else {
      setPasscodeError(true);
    }
  };

  const handleWarrantySearch = (override?: string) => {
    const key = (override ?? warrantyInput).trim();
    if (!key) return;
    setWarrantyInput(key);
    if (WARRANTY_SAMPLE_RECORDS[key]) {
      setWarrantyResult(WARRANTY_SAMPLE_RECORDS[key]);
    } else {
      setWarrantyResult('not-found');
    }
  };

  const toggleCompareProduct = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) {
        showToast('Chỉ so sánh tối đa 3 sản phẩm cùng lúc.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleHeroSlideCta = () => {
    if (!currentHeroSlide) return;
    if (currentHeroSlide.targetProductId) {
      const found = allProducts.find((p) => p.id === currentHeroSlide.targetProductId);
      if (found) {
        openProductDetail(found);
        return;
      }
    }
    if (currentHeroSlide.targetCategory) {
      setSelectedCategory(currentHeroSlide.targetCategory);
    }
    setActiveTab('catalog');
  };

  const compareProducts = allProducts.filter((p) => compareIds.includes(p.id));
  const recommendedLocalSize = getRecommendedSize(advisorHeight, advisorWeight);

  const detailThumbnails = selectedProduct
    ? Array.from(
        new Set([
          selectedProduct.image,
          template.heroImage,
          template.showcaseBanner,
        ]),
      )
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-950/70 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Trải nghiệm web bán hàng mẫu ${template.name}`}
    >
      {/* Top Outer Simulator Chrome — Ultra-Slim 1 Row on Real Mobile, Full Bar on Desktop */}
      <div className="bg-white/98 backdrop-blur-xl border-b border-slate-200 px-2.5 sm:px-5 h-11 sm:h-12 flex items-center justify-between gap-2 shrink-0 shadow-xs">
        {/* Left: Close / Domain / Mobile Store Switcher */}
        <div className="flex items-center gap-2 min-w-0 flex-1 md:flex-initial">
          <div className="hidden md:flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          </div>

          {isRealMobile ? (
            <select
              value={template.id}
              onChange={(e) => {
                const next = STORE_TEMPLATES.find((t) => t.id === e.target.value);
                if (next) onSwitchTemplate(next);
              }}
              aria-label="Chuyển nhanh web bán hàng mẫu"
              className="min-w-0 max-w-[185px] truncate px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-900 focus:outline-none"
            >
              {STORE_TEMPLATES.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  Mã {tpl.code} · {tpl.name}
                </option>
              ))}
            </select>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 min-w-0">
              <span className="px-1.5 py-0.5 rounded bg-slate-950 text-white font-mono text-[10px] font-bold shrink-0">
                {template.code}
              </span>
              <span className="text-xs font-mono font-semibold text-slate-800 truncate">
                https://{template.storeDomain}
              </span>
            </div>
          )}

          <span className="hidden xl:inline-block text-xs font-medium text-slate-500 truncate">
            Mã {template.code} · {template.name}
          </span>
        </div>

        {/* Center: Desktop Viewport Switcher */}
        <div className="hidden md:flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 shrink-0">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              viewport === 'desktop'
                ? 'bg-slate-950 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Máy tính</span>
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
              viewport === 'mobile'
                ? 'bg-slate-950 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Điện thoại</span>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onUseTemplate(template.formIndustryValue, template.code, template.tier);
            }}
            className={`btn-shine inline-flex items-center gap-1 px-2.5 sm:px-3.5 py-1.5 rounded-lg sm:rounded-xl text-white text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              template.tier === 'free'
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-[#B91C1C] hover:bg-[#991B1B]'
            }`}
          >
            <span className="hidden sm:inline">
              {template.tier === 'free'
                ? `Nhận mẫu 0đ (${template.code}) này`
                : `Sử dụng mẫu ${template.code} (Gói Pro)`}
            </span>
            <span className="sm:hidden">
              {template.tier === 'free' ? `Nhận 0đ (${template.code})` : `Chọn Pro (${template.code})`}
            </span>
            <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Đóng cửa sổ xem thử"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Desktop-Only 14-Store Switcher Strip — All 14 demos open for interactive preview */}
      {!isRealMobile && (
        <div className="bg-slate-50 border-b border-slate-200 px-5 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          <span className="text-xs font-medium text-slate-500 shrink-0 mr-1">
            Chạy thử {STORE_TEMPLATES.length} mẫu:
          </span>
          {STORE_TEMPLATES.map((tpl) => {
            const active = tpl.id === template.id;
            const isFlagship = tpl.tier === 'flagship';
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onSwitchTemplate(tpl)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  active
                    ? 'bg-slate-950 text-white border-slate-950 shadow-xs'
                    : isFlagship
                    ? 'bg-amber-50/70 text-amber-950 border-amber-200 hover:border-amber-400'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                <span
                  className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : tpl.tier === 'free'
                      ? 'bg-emerald-50 text-emerald-700'
                      : isFlagship
                      ? 'bg-amber-100 text-amber-900'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {tpl.code}
                </span>
                <span>{tpl.name}</span>
                {!canAccessPro && tpl.tier !== 'free' && (
                  <span className="text-[10px] font-semibold opacity-70">
                    {isFlagship ? 'Pro+' : 'Pro'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Viewport Canvas — Bounded Height so Internal Scroll, Sticky Bars, Cart & Modals NEVER Break! */}
      <div
        className={`flex-1 min-h-0 flex justify-center items-center overflow-hidden ${
          isRealMobile ? 'p-0 bg-[#F8FAFC]' : 'p-3 sm:p-4 bg-slate-200/75'
        }`}
      >
        <div
          className={`relative ${
            template.layoutType === 'portfolio' ||
            template.layoutType === 'teacher_basic' ||
            template.layoutType === 'menu_basic' ||
            template.layoutType === 'teacher_pro' ||
            template.layoutType === 'booking' ||
            template.layoutType === 'product_launch' ||
            template.layoutType === 'app_showcase' ||
            template.layoutType === 'flagship_luxury' ||
            template.layoutType === 'brand_showcase'
              ? 'bg-white text-slate-900'
              : visual.canvasBg
          } flex flex-col overflow-hidden transition-all duration-300 ${
            isRealMobile
              ? 'w-full h-full rounded-none border-0'
              : isMobileUI
              ? 'w-full max-w-[398px] h-full max-h-[820px] rounded-[34px] border-[8px] border-slate-900 shadow-[0_32px_90px_-24px_rgba(15,23,42,0.5)]'
              : 'w-full max-w-[1260px] h-full rounded-2xl border border-slate-200 shadow-[0_32px_90px_-24px_rgba(15,23,42,0.35)]'
          }`}
        >
          {/* In-Storefront Toast Notification (Locked cleanly inside visible frame) */}
          {toastMsg && (
            <div
              className={`animate-panel-enter absolute z-50 px-3.5 py-2.5 rounded-xl bg-slate-950/95 text-white text-xs font-semibold shadow-xl flex items-center gap-2 border border-white/15 pointer-events-none ${
                isMobileUI
                  ? 'bottom-16 left-3 right-3'
                  : 'bottom-6 left-1/2 -translate-x-1/2 max-w-md'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">{toastMsg}</span>
            </div>
          )}

          {/* Specialized Non-Retail & Service/Education Layouts */}
          {template.layoutType === 'portfolio' ||
          template.layoutType === 'teacher_basic' ||
          template.layoutType === 'menu_basic' ||
          template.layoutType === 'teacher_pro' ||
          template.layoutType === 'booking' ||
          template.layoutType === 'product_launch' ||
          template.layoutType === 'app_showcase' ||
          template.layoutType === 'flagship_luxury' ||
          template.layoutType === 'brand_showcase' ? (
            <div ref={scrollContainerRef} className="flex-1 min-h-0 overflow-y-auto">
              {template.layoutType === 'portfolio' && (
                <PortfolioPreview
                  template={template}
                  isMobileView={isMobileUI}
                  onShowToast={showToast}
                  onSwitchTemplateCode={(code) => {
                    const target = STORE_TEMPLATES.find((t) => t.code === code);
                    if (target) onSwitchTemplate(target);
                  }}
                />
              )}
              {template.layoutType === 'teacher_basic' && (
                <TeacherBasicPreview
                  template={template}
                  isMobileView={isMobileUI}
                  onShowToast={showToast}
                  onSwitchTemplateCode={(code) => {
                    const target = STORE_TEMPLATES.find((t) => t.code === code);
                    if (target) onSwitchTemplate(target);
                  }}
                />
              )}
              {template.layoutType === 'menu_basic' && (
                <MenuBasicPreview
                  template={template}
                  isMobileView={isMobileUI}
                  onShowToast={showToast}
                  onSwitchTemplateCode={(code) => {
                    const target = STORE_TEMPLATES.find((t) => t.code === code);
                    if (target) onSwitchTemplate(target);
                  }}
                />
              )}
              {template.layoutType === 'teacher_pro' && (
                <TeacherProPreview
                  template={template}
                  isMobileView={isMobileUI}
                  liveProducts={liveProducts}
                  currentUserId={user?.id}
                  onShowToast={showToast}
                />
              )}
              {template.layoutType === 'booking' && (
                <SpaBookingPreview
                  template={template}
                  isMobileView={isMobileUI}
                  currentUserId={user?.id}
                  onShowToast={showToast}
                />
              )}
              {template.layoutType === 'product_launch' && (
                <ProductLaunchPreview
                  template={template}
                  isMobileView={isMobileUI}
                  scrollContainerRef={scrollContainerRef}
                  currentUserId={user?.id}
                  onShowToast={showToast}
                />
              )}
              {template.layoutType === 'app_showcase' && (
                <AppShowcasePreview
                  template={template}
                  isMobileView={isMobileUI}
                  scrollContainerRef={scrollContainerRef}
                  onShowToast={showToast}
                />
              )}
              {template.layoutType === 'flagship_luxury' && (
                <FlagshipLuxuryPreview
                  template={template}
                  isMobileView={isMobileUI}
                  scrollContainerRef={scrollContainerRef}
                  currentUserId={user?.id}
                  onShowToast={showToast}
                />
              )}
              {template.layoutType === 'brand_showcase' && (
                <BrandShowcasePreview
                  template={template}
                  isMobileView={isMobileUI}
                  scrollContainerRef={scrollContainerRef}
                  onShowToast={showToast}
                />
              )}
            </div>
          ) : (
            <>
          {/* Slim Dismissible Top Announcement Bar */}
          {promoVisible && (
            <div className={`${theme.promoBg} px-3 sm:px-4 py-1.5 text-[11px] sm:text-xs font-medium shrink-0`}>
              <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
                <p className="truncate">
                  {theme.flashSaleTitle} · Mã{' '}
                  <span className="font-mono font-bold underline">WEBSTORE10</span>
                </p>
                <button
                  type="button"
                  onClick={() => setPromoVisible(false)}
                  aria-label="Đóng thanh thông báo"
                  className="p-0.5 rounded hover:bg-white/15 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Storefront Fixed Header (Bespoke Theme per Store) */}
          <header className={`shrink-0 z-30 backdrop-blur-md border-b px-3 sm:px-6 py-2.5 sm:py-3 ${visual.headerClass}`}>
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
              {/* Brand Wordmark */}
              <button
                type="button"
                onClick={() => {
                  setSelectedProduct(null);
                  setShowWishlistOnly(false);
                  setActiveTab('home');
                }}
                className="flex items-center gap-2 text-left cursor-pointer min-w-0 shrink"
              >
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center text-white text-[11px] sm:text-xs font-extrabold shadow-xs shrink-0 ${
                    template.id === 'local-brand' ? 'rounded-sm' : 'rounded-lg'
                  }`}
                  style={{ backgroundColor: visual.accentHex }}
                >
                  {template.storeBrandName.slice(0, 2)}
                </div>
                <span className={`text-xs sm:text-sm truncate ${visual.brandWordmarkClass}`}>
                  {template.storeBrandName}
                </span>
              </button>

              {/* Clean Single-Line Nav Links (Desktop only) */}
              {!isMobileUI && (
                <nav className="hidden lg:flex items-center gap-6 text-xs font-semibold shrink-0">
                  {(
                    [
                      { id: 'home', label: 'Trang chủ' },
                      { id: 'catalog', label: 'Sản phẩm' },
                      { id: 'tracking', label: 'Tra cứu đơn' },
                    ] as const
                  ).map((nav) => {
                    const active = activeTab === nav.id && !selectedProduct;
                    return (
                      <button
                        key={nav.id}
                        type="button"
                        onClick={() => {
                          setSelectedProduct(null);
                          setShowWishlistOnly(false);
                          setActiveTab(nav.id);
                        }}
                        className={`py-1 border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                          active ? visual.headerNavActive : visual.headerNavIdle
                        }`}
                      >
                        {nav.label}
                      </button>
                    );
                  })}
                </nav>
              )}

              {/* Action Icons: Search · Wishlist · Member · Cart */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {!isMobileUI ? (
                  <div className="relative hidden md:block w-44 xl:w-56">
                    <Search className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${visual.textMuted}`} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        if (activeTab === 'tracking' || activeTab === 'checkout') {
                          setActiveTab('catalog');
                        }
                        setSelectedProduct(null);
                      }}
                      placeholder="Tìm sản phẩm, SKU..."
                      className={`w-full pl-8 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none ${visual.searchInputClass}`}
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setMobileSearchOpen((v) => !v)}
                    className={`w-8 h-8 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer ${
                      mobileSearchOpen || searchQuery
                        ? visual.filterTabActive
                        : visual.iconBtnClass
                    }`}
                    aria-label="Tìm kiếm sản phẩm"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Wishlist */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProduct(null);
                    setActiveTab('catalog');
                    setShowWishlistOnly((prev) => !prev);
                  }}
                  className={`relative w-8 h-8 sm:w-auto sm:h-auto sm:p-2 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer ${
                    showWishlistOnly
                      ? 'bg-rose-50 border-rose-300 text-rose-600'
                      : visual.iconBtnClass
                  }`}
                  aria-label="Sản phẩm yêu thích"
                >
                  <Heart
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${showWishlistOnly ? 'fill-rose-500' : ''}`}
                  />
                  {wishlistIds.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {wishlistIds.length}
                    </span>
                  )}
                </button>

                {/* Member Account */}
                {storeMember ? (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setMemberMenuOpen((v) => !v)}
                      className="inline-flex items-center justify-center gap-1.5 h-8 px-1.5 sm:px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-xs font-semibold text-slate-900 transition-colors cursor-pointer"
                    >
                      <span
                        className="w-5 h-5 rounded-full text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: template.accentColor }}
                      >
                        {storeMember.name.charAt(0).toUpperCase()}
                      </span>
                      {!isMobileUI && (
                        <span className="max-w-[90px] truncate">{storeMember.name}</span>
                      )}
                    </button>

                    {memberMenuOpen && (
                      <div className="animate-panel-enter absolute right-0 mt-2 w-52 rounded-xl bg-white border border-slate-200 shadow-xl py-2 z-40 text-xs">
                        <div className="px-3.5 py-2 border-b border-slate-100">
                          <p className="font-bold text-slate-950 truncate">{storeMember.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">{storeMember.email}</p>
                          <p className="text-[11px] font-semibold text-emerald-700 mt-1">
                            {storeMember.tier}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setMemberMenuOpen(false);
                            setSelectedProduct(null);
                            setActiveTab('tracking');
                          }}
                          className="w-full px-3.5 py-2 text-left hover:bg-slate-50 text-slate-700 font-medium flex items-center gap-2 cursor-pointer"
                        >
                          <Package className="w-3.5 h-3.5 text-slate-400" />
                          <span>Đơn hàng của tôi</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMemberMenuOpen(false);
                            setSelectedProduct(null);
                            setActiveTab('catalog');
                            setShowWishlistOnly(true);
                          }}
                          className="w-full px-3.5 py-2 text-left hover:bg-slate-50 text-slate-700 font-medium flex items-center gap-2 cursor-pointer"
                        >
                          <Heart className="w-3.5 h-3.5 text-slate-400" />
                          <span>Đã thích ({wishlistIds.length})</span>
                        </button>
                        <div className="mt-1 pt-1 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => {
                              setStoreMember(null);
                              setMemberMenuOpen(false);
                              showToast('Đã đăng xuất khỏi tài khoản thành viên.');
                            }}
                            className="w-full px-3.5 py-2 text-left hover:bg-rose-50 text-rose-600 font-semibold flex items-center gap-2 cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Đăng xuất</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openMemberAuth('login')}
                      aria-label="Đăng nhập thành viên"
                      className={`inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:h-auto sm:px-2.5 sm:py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${visual.iconBtnClass}`}
                    >
                      <User className="w-3.5 h-3.5" />
                      {!isMobileUI && <span className="hidden sm:inline">Đăng nhập</span>}
                    </button>
                    {!isMobileUI && (
                      <button
                        type="button"
                        onClick={() => openMemberAuth('register')}
                        className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${visual.cardSubBtnClass}`}
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Đăng ký</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Shopping Cart Button */}
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  aria-label="Mở giỏ hàng"
                  className={`inline-flex items-center gap-1.5 h-8 sm:h-auto px-2 sm:px-3 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${theme.primaryBtn}`}
                >
                  <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  {!isMobileUI && <span className="hidden sm:inline">Giỏ hàng</span>}
                  <span className="px-1.5 py-0.5 rounded bg-white/20 text-[10px] sm:text-[11px] font-mono tabular-nums">
                    {cartItemCount}
                  </span>
                </button>
              </div>
            </div>

            {/* Expandable Inline Search Bar on Mobile */}
            {isMobileUI && mobileSearchOpen && (
              <div className="animate-panel-enter mt-2 pt-2 border-t border-slate-100 relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-[calc(50%+4px)] -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (activeTab === 'tracking' || activeTab === 'checkout') {
                      setActiveTab('catalog');
                    }
                    setSelectedProduct(null);
                  }}
                  placeholder={`Tìm sản phẩm tại ${template.storeBrandName}...`}
                  className="w-full pl-8 pr-8 py-2 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-950"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-[calc(50%+4px)] -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Xóa từ khóa"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </header>

          {/* Storefront Internal Scroll Area */}
          <div
            ref={scrollContainerRef}
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain preview-scroll"
          >
            <div
              className={`max-w-6xl w-full mx-auto ${
                isMobileUI ? 'px-3 py-3.5' : 'px-6 py-6'
              }`}
            >
              {/* ==================== CHECKOUT VIEW ==================== */}
              {activeTab === 'checkout' ? (
                <StoreCheckoutView
                  template={template}
                  cart={cart}
                  storeMember={storeMember}
                  isMobileViewport={isMobileUI}
                  onBackToShop={() => setActiveTab('catalog')}
                  onCompleteOrder={(newOrder) => {
                    setOrders((prev) => [newOrder, ...prev]);
                    setCart([]);
                    showToast(`Đặt thành công đơn hàng #${newOrder.code}!`);
                  }}
                  onGoToTracking={(code) => {
                    setTrackingOrderCode(code);
                    setActiveTab('tracking');
                  }}
                  onShowToast={showToast}
                />
              ) : activeTab === 'tracking' ? (
                /* ==================== ORDER TRACKING VIEW ==================== */
                <StoreOrderTrackingView
                  template={template}
                  orders={orders}
                  initialOrderCode={trackingOrderCode}
                  isMobileViewport={isMobileUI}
                />
              ) : selectedProduct ? (
                /* ==================== PRODUCT DETAIL PAGE (PDP) ==================== */
                <div className="animate-panel-enter space-y-4 sm:space-y-6">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(null)}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${visual.textSecondary} hover:opacity-80`}
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Quay lại</span>
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard
                            ?.writeText(`https://${template.storeDomain}/sp/${selectedProduct.sku}`)
                            .catch(() => {});
                          showToast('Đã sao chép liên kết sản phẩm.');
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold cursor-pointer ${visual.iconBtnClass}`}
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Chia sẻ</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(selectedProduct.id, selectedProduct.name)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold cursor-pointer ${
                          wishlistIds.includes(selectedProduct.id)
                            ? 'bg-rose-50 border-rose-200 text-rose-600'
                            : visual.iconBtnClass
                        }`}
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            wishlistIds.includes(selectedProduct.id) ? 'fill-rose-500' : ''
                          }`}
                        />
                        <span>Thích</span>
                      </button>
                    </div>
                  </div>

                  {/* Contiguous Retail PDP Card */}
                  <div
                    className={`grid rounded-2xl border ${visual.pdpSurfaceClass} ${
                      isMobileUI
                        ? 'grid-cols-1 gap-4 p-3.5'
                        : 'grid-cols-1 lg:grid-cols-12 gap-7 p-6'
                    }`}
                  >
                    {/* Left: Main Image + Thumbnails */}
                    <div className={isMobileUI ? 'space-y-2.5' : 'lg:col-span-5 space-y-3'}>
                      <div
                        className={`relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 ${
                          selectedProduct.imageFit === 'contain' &&
                          (activeGalleryImg || selectedProduct.image) === selectedProduct.image
                            ? 'bg-white p-3 sm:p-4'
                            : 'bg-slate-100'
                        }`}
                      >
                        <SafeImage
                          src={activeGalleryImg || selectedProduct.image}
                          alt={selectedProduct.name}
                          className={`w-full h-full ${
                            selectedProduct.imageFit === 'contain' &&
                            (activeGalleryImg || selectedProduct.image) === selectedProduct.image
                              ? 'object-contain'
                              : 'object-cover'
                          }`}
                        />
                        {selectedProduct.badgeText && (
                          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/92 backdrop-blur-sm text-[11px] font-semibold text-slate-900 shadow-xs border border-slate-200/70">
                            {selectedProduct.badgeText}
                          </span>
                        )}
                      </div>

                      {detailThumbnails.length > 1 && (
                        <div className="grid grid-cols-3 gap-2">
                          {detailThumbnails.map((thumb, idx) => {
                            const isSelectedThumb =
                              (activeGalleryImg || selectedProduct.image) === thumb;
                            const isContainThumb =
                              selectedProduct.imageFit === 'contain' &&
                              thumb === selectedProduct.image;
                            return (
                              <button
                                key={`${thumb}-${idx}`}
                                type="button"
                                onClick={() => setActiveGalleryImg(thumb)}
                                className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                                  isContainThumb ? 'bg-white p-1' : ''
                                } ${
                                  isSelectedThumb
                                    ? 'border-slate-950 ring-1 ring-slate-950/20'
                                    : 'border-slate-200 opacity-75 hover:opacity-100'
                                }`}
                              >
                                <SafeImage
                                  src={thumb}
                                  alt={`${selectedProduct.name} góc ${idx + 1}`}
                                  className={`w-full h-full ${
                                    isContainThumb ? 'object-contain' : 'object-cover'
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <div className={`grid grid-cols-2 gap-2 text-[11px] ${visual.textSecondary}`}>
                        <div className={`rounded-lg border px-2.5 py-2 flex items-center gap-1.5 ${visual.pdpMutedBoxClass}`}>
                          <Package className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span className="truncate">
                            Sẵn kho:{' '}
                            <strong className={`${visual.textPrimary} tabular-nums`}>
                              {selectedProduct.stockCount}
                            </strong>
                          </span>
                        </div>
                        <div className={`rounded-lg border px-2.5 py-2 flex items-center gap-1.5 ${visual.pdpMutedBoxClass}`}>
                          <Truck className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                          <span className="truncate">Giao toàn quốc</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Purchase Details */}
                    <div className={`${isMobileUI ? '' : 'lg:col-span-7'} space-y-4`}>
                      <div>
                        <div className={`flex flex-wrap items-center gap-1.5 text-[11px] ${visual.textMuted}`}>
                          <span className={`font-semibold ${visual.textSecondary}`}>
                            {selectedProduct.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono">SKU {selectedProduct.sku}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold tabular-nums">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {selectedProduct.rating ?? 4.9}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            Đã bán {formatSoldCount(selectedProduct.soldCount)}
                          </span>
                        </div>

                        <h2
                          className={`font-bold tracking-tight mt-1.5 leading-snug ${visual.textPrimary} ${
                            isMobileUI ? 'text-base' : 'text-2xl'
                          }`}
                        >
                          {selectedProduct.name}
                        </h2>
                        <p className={`text-xs sm:text-sm mt-1.5 leading-relaxed ${visual.textSecondary}`}>
                          {selectedProduct.shortDesc}
                        </p>
                      </div>

                      {/* Price Display */}
                      <div className={`rounded-xl border p-3.5 ${visual.pdpPriceBoxClass}`}>
                        <div className="flex flex-wrap items-baseline gap-2.5 tabular-nums">
                          <span
                            className={`font-bold ${visual.cardPriceClass} ${
                              isMobileUI ? 'text-xl' : 'text-3xl'
                            }`}
                          >
                            {formatVND(computeDetailUnitPrice(selectedProduct))}
                          </span>
                          {selectedProduct.originalPrice && (
                            <span className={`text-xs sm:text-sm line-through ${visual.textMuted}`}>
                              {formatVND(selectedProduct.originalPrice)}
                            </span>
                          )}
                          {template.id === 'wholesale-fashion' && wholesaleUnlocked && (
                            <span className="text-[11px] font-semibold text-emerald-700">
                              · Giá Sỉ
                            </span>
                          )}
                        </div>
                        {template.id === 'wholesale-fashion' && !wholesaleUnlocked && (
                          <p className="text-[11px] text-amber-800 mt-1">
                            Đang hiển thị giá lẻ. Bấm bảng bên dưới để mở ngay giá xưởng mã{' '}
                            <strong className="font-mono">SI2026</strong>.
                          </p>
                        )}
                      </div>

                      {/* Wholesale Tier Matrix */}
                      {template.id === 'wholesale-fashion' && selectedProduct.wholesaleTiers && (
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900">
                              Giá nhập sỉ theo số lượng
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                showToast(
                                  `Đã tải bộ 12 ảnh gốc không logo cho mã ${selectedProduct.sku}!`,
                                )
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 hover:underline cursor-pointer"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Tải ảnh sạch</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            {(() => {
                              const matchedTier = wholesaleUnlocked
                                ? [...selectedProduct.wholesaleTiers]
                                    .filter((t) => detailQty >= t.minQty)
                                    .sort((a, b) => b.minQty - a.minQty)[0]
                                : null;
                              return selectedProduct.wholesaleTiers.map((tier) => {
                                const activeTier = matchedTier?.minQty === tier.minQty;
                                return (
                                  <button
                                    key={tier.minQty}
                                    type="button"
                                    onClick={() => {
                                      if (!wholesaleUnlocked) {
                                        setWholesaleUnlocked(true);
                                        showToast('Đã mở khóa nhanh giá sỉ mã SI2026.');
                                      }
                                      setDetailQty(tier.minQty);
                                    }}
                                    className={`p-2 sm:p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                      activeTier
                                        ? visual.pdpOptionActive
                                        : visual.pdpOptionIdle
                                    }`}
                                  >
                                    <p
                                      className={`text-[10px] sm:text-xs font-medium truncate ${
                                        activeTier ? 'opacity-80' : visual.textMuted
                                      }`}
                                    >
                                      {tier.label}
                                    </p>
                                    <p className="text-xs sm:text-sm font-bold mt-0.5 tabular-nums truncate">
                                      {wholesaleUnlocked ? formatVND(tier.unitPrice) : '•••.000đ'}
                                    </p>
                                    {tier.discountLabel && (
                                      <span
                                        className={`inline-block mt-0.5 text-[10px] font-semibold truncate ${
                                          activeTier ? 'text-amber-300' : 'text-emerald-700'
                                        }`}
                                      >
                                        {tier.discountLabel}
                                      </span>
                                    )}
                                  </button>
                                );
                              });
                            })()}
                          </div>
                        </div>
                      )}

                      {/* Colors */}
                      {selectedProduct.colors && selectedProduct.colors.length > 0 && (
                        <div>
                          <p className={`text-xs font-bold mb-2 ${visual.textPrimary}`}>
                            Màu sắc:{' '}
                            <span className={`font-medium ${visual.textSecondary}`}>{selectedColor}</span>
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedProduct.colors.map((c) => (
                              <button
                                key={c.name}
                                type="button"
                                onClick={() => setSelectedColor(c.name)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                                  selectedColor === c.name
                                    ? visual.pdpOptionActive
                                    : visual.pdpOptionIdle
                                }`}
                              >
                                <span
                                  className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                                  style={{ backgroundColor: c.hex }}
                                />
                                <span>{c.name}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Sizes / Storage / Portion */}
                      {selectedProduct.sizes && selectedProduct.sizes.length > 0 && (
                        <div>
                          <p className={`text-xs font-bold mb-2 ${visual.textPrimary}`}>
                            {template.id === 'tech-store'
                              ? 'Dung lượng:'
                              : template.id === 'cosmetics'
                              ? 'Dung tích:'
                              : template.layoutType === 'food_order'
                              ? 'Chọn khẩu phần:'
                              : 'Kích cỡ:'}{' '}
                            <span className={`font-medium ${visual.textSecondary}`}>{selectedSize}</span>
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedProduct.sizes.map((s) => {
                              const extra =
                                template.id === 'tech-store'
                                  ? getStorageUpcharge(s)
                                  : template.layoutType === 'food_order'
                                  ? s.includes('Size L') || s.includes('Tô Đại') || s.includes('Tăng Cơ')
                                    ? 15000
                                    : s.includes('Combo 3 chai')
                                    ? 60000
                                    : 0
                                  : 0;
                              return (
                                <button
                                  key={s}
                                  type="button"
                                  onClick={() => setSelectedSize(s)}
                                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer ${
                                    selectedSize === s
                                      ? visual.pdpOptionActive
                                      : visual.pdpOptionIdle
                                  }`}
                                >
                                  {s}
                                  {extra > 0 && (
                                    <span className="ml-1 opacity-75 text-[10px]">
                                      ({extra >= 1000000 ? `+${extra / 1000000}tr` : `+${extra / 1000}k`})
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* F&B Toppings & Customer Taste Note (P3 Food Order) */}
                      {template.layoutType === 'food_order' && (
                        <div className="space-y-3 rounded-xl bg-green-50/70 border border-green-200/80 p-3.5">
                          {selectedProduct.caloriesLabel && (
                            <p className="text-[11px] font-bold text-green-800">
                              Dinh dưỡng: {selectedProduct.caloriesLabel}
                            </p>
                          )}
                          {selectedProduct.toppings && selectedProduct.toppings.length > 0 && (
                            <div>
                              <p className="text-xs font-bold text-slate-900 mb-2">
                                Thêm Topping tùy chọn:
                              </p>
                              <div className="space-y-1.5">
                                {selectedProduct.toppings.map((tp) => {
                                  const checked = selectedToppingIds.includes(tp.id);
                                  return (
                                    <label
                                      key={tp.id}
                                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs cursor-pointer transition-colors ${
                                        checked
                                          ? 'bg-white border-green-600 text-slate-950 font-semibold'
                                          : 'bg-white/70 border-green-200/70 text-slate-700 hover:bg-white'
                                      }`}
                                    >
                                      <span className="inline-flex items-center gap-2">
                                        <input
                                          type="checkbox"
                                          checked={checked}
                                          onChange={() =>
                                            setSelectedToppingIds((prev) =>
                                              prev.includes(tp.id)
                                                ? prev.filter((id) => id !== tp.id)
                                                : [...prev, tp.id],
                                            )
                                          }
                                          className="rounded border-green-400 text-green-700 focus:ring-green-600"
                                        />
                                        {tp.name}
                                      </span>
                                      <span className="font-bold text-green-700 tabular-nums">
                                        +{formatVND(tp.price)}
                                      </span>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                          {selectedProduct.allowCustomerNote && (
                            <div>
                              <label className="block text-xs font-bold text-slate-900 mb-1">
                                Ghi chú khẩu vị cho bếp:
                              </label>
                              <input
                                type="text"
                                value={itemCustomNote}
                                onChange={(e) => setItemCustomNote(e.target.value)}
                                placeholder="VD: Ít sốt, không hành, để riêng nước chấm..."
                                className="w-full rounded-lg border border-green-200 bg-white px-3 py-2 text-xs focus:border-green-600 focus:outline-none"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      {/* Local Brand Size Advisor */}
                      {template.id === 'local-brand' && (
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950">
                              <Ruler className="w-3.5 h-3.5 text-slate-700" />
                              Gợi ý chọn size
                            </span>
                            <span className="text-xs font-bold text-indigo-700">
                              Size {recommendedLocalSize}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-3 text-[11px]">
                            <div>
                              <div className="flex justify-between text-slate-600 mb-1 tabular-nums">
                                <span>Cao</span>
                                <strong className="text-slate-950">{advisorHeight}cm</strong>
                              </div>
                              <input
                                type="range"
                                min={150}
                                max={190}
                                value={advisorHeight}
                                onChange={(e) => setAdvisorHeight(Number(e.target.value))}
                                className="w-full accent-slate-950"
                              />
                            </div>
                            <div>
                              <div className="flex justify-between text-slate-600 mb-1 tabular-nums">
                                <span>Nặng</span>
                                <strong className="text-slate-950">{advisorWeight}kg</strong>
                              </div>
                              <input
                                type="range"
                                min={42}
                                max={90}
                                value={advisorWeight}
                                onChange={(e) => setAdvisorWeight(Number(e.target.value))}
                                className="w-full accent-slate-950"
                              />
                            </div>
                          </div>
                          {selectedProduct.sizes?.includes(recommendedLocalSize) && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedSize(recommendedLocalSize);
                                showToast(`Đã chọn Size ${recommendedLocalSize} theo số đo.`);
                              }}
                              className="text-xs font-semibold text-indigo-700 hover:underline cursor-pointer"
                            >
                              Áp dụng ngay Size {recommendedLocalSize} →
                            </button>
                          )}
                        </div>
                      )}

                      {/* Tech Specs + 0% Installment (Dark Obsidian Precision Style) */}
                      {template.id === 'tech-store' && (
                        <div className="space-y-3">
                          {selectedProduct.specs && (
                            <div className="rounded-xl bg-[#162033] border border-[#24324A] p-3.5">
                              <p className="text-xs font-bold text-white mb-2">
                                Thông số kỹ thuật
                              </p>
                              <div
                                className={`grid gap-1.5 text-xs ${
                                  isMobileUI ? 'grid-cols-1' : 'grid-cols-2'
                                }`}
                              >
                                {Object.entries(selectedProduct.specs).map(([k, v]) => (
                                  <div
                                    key={k}
                                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#0E1525] border border-[#223047]"
                                  >
                                    <span className="text-[#94A3B8]">{k}</span>
                                    <span className="font-semibold text-white text-right">
                                      {v}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="rounded-xl bg-[#0D1E38] border border-[#1D4ED8]/40 p-3.5 space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#38BDF8]">
                                <CreditCard className="w-4 h-4 text-[#38BDF8]" />
                                Trả góp 0%
                              </span>
                              <div className="flex gap-1">
                                {([6, 9, 12] as const).map((m) => (
                                  <button
                                    key={m}
                                    type="button"
                                    onClick={() => setInstallmentMonths(m)}
                                    className={`px-2 py-0.5 rounded text-xs font-semibold cursor-pointer ${
                                      installmentMonths === m
                                        ? 'bg-[#0284C7] text-white'
                                        : 'bg-[#122645] text-[#CBD5E1] border border-[#1E3A63]'
                                    }`}
                                  >
                                    {m}T
                                  </button>
                                ))}
                              </div>
                            </div>
                            <p className="text-xs text-[#CBD5E1] tabular-nums">
                              Chỉ{' '}
                              <strong className="text-sm font-bold text-white">
                                {formatVND(
                                  Math.round(
                                    computeDetailUnitPrice(selectedProduct) / installmentMonths,
                                  ),
                                )}
                                /tháng
                              </strong>{' '}
                              ({installmentMonths} tháng · 0% lãi)
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Cosmetics Combo + Verified Review */}
                      {template.id === 'cosmetics' && (
                        <div className="space-y-2.5">
                          {selectedProduct.comboOffer && (
                            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={comboSelected}
                                onChange={(e) => setComboSelected(e.target.checked)}
                                className="mt-0.5 w-4 h-4 accent-emerald-700 rounded shrink-0"
                              />
                              <div className="flex-1 text-xs min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-1">
                                  <span className="font-bold text-emerald-950">
                                    {selectedProduct.comboOffer.title}
                                  </span>
                                  <span className="font-semibold text-emerald-700 tabular-nums">
                                    -{formatVND(selectedProduct.comboOffer.savings)}
                                  </span>
                                </div>
                                <p className="text-emerald-900/80 mt-1 tabular-nums">
                                  Kèm {selectedProduct.comboOffer.extraItem} — chỉ{' '}
                                  <strong>{formatVND(selectedProduct.comboOffer.comboPrice)}</strong>
                                </p>
                              </div>
                            </label>
                          )}

                          {selectedProduct.reviewSnippet && (
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-slate-900">
                                  {selectedProduct.reviewSnippet.author}
                                </span>
                                <span className="text-emerald-700 font-semibold">
                                  {selectedProduct.reviewSnippet.skinType}
                                </span>
                              </div>
                              <p className="text-slate-600 mt-1 italic leading-relaxed">
                                "{selectedProduct.reviewSnippet.comment}"
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Desktop Inline Purchase CTAs */}
                      {!isMobileUI && (
                        <div className="pt-2 flex items-center gap-3">
                          <div className={`inline-flex items-center justify-between rounded-xl border px-2 py-1.5 w-32 ${visual.pdpMutedBoxClass}`}>
                            <button
                              type="button"
                              onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                              className={`p-1.5 rounded-lg cursor-pointer ${visual.textSecondary}`}
                              aria-label="Giảm số lượng"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className={`text-sm font-bold font-mono tabular-nums ${visual.textPrimary}`}>
                              {detailQty}
                            </span>
                            <button
                              type="button"
                              onClick={() => setDetailQty((q) => q + 1)}
                              className={`p-1.5 rounded-lg cursor-pointer ${visual.textSecondary}`}
                              aria-label="Tăng số lượng"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleDetailAddToCart(false)}
                            className={`flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border text-sm font-semibold transition-colors cursor-pointer ${visual.iconBtnClass}`}
                          >
                            <ShoppingBag className="w-4 h-4" />
                            <span>Thêm vào giỏ</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDetailAddToCart(true)}
                            className={`flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer shadow-sm tabular-nums ${theme.primaryBtn}`}
                          >
                            <span>
                              Mua ngay ·{' '}
                              {formatVND(computeDetailUnitPrice(selectedProduct) * detailQty)}
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* ==================== HOME & CATALOG VIEW ==================== */
                <div className={isMobileUI ? 'space-y-4' : 'space-y-8'}>
                  {/* SECTION 1: BESPOKE THEME HERO CAROUSEL */}
                  {activeTab === 'home' && !showWishlistOnly && !searchQuery.trim() && (
                    <StoreHeroCarousel
                      template={template}
                      visual={visual}
                      slides={heroSlides}
                      activeIndex={heroSlideIndex}
                      isMobileUI={isMobileUI}
                      hasMember={Boolean(storeMember)}
                      onSelectIndex={setHeroSlideIndex}
                      onPauseChange={setHeroPaused}
                      onPrimaryCta={handleHeroSlideCta}
                      onRegisterMember={() => openMemberAuth('register')}
                    />
                  )}

                  {/* SECTION 2: NICHE SPECIALTY MODULE (Zero Mobile Overflow!) */}
                  {template.id === 'wholesale-fashion' && (
                    <div
                      className={`rounded-2xl bg-amber-50/85 border border-amber-200 flex justify-between gap-3 ${
                        isMobileUI
                          ? 'p-3 flex-col'
                          : 'p-4 flex-col sm:flex-row sm:items-center'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-amber-950 text-amber-300 flex items-center justify-center shrink-0">
                          {wholesaleUnlocked ? (
                            <Unlock className="w-4 h-4" />
                          ) : (
                            <Lock className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-amber-950 leading-snug">
                            {wholesaleUnlocked
                              ? 'Đã mở Bảng Giá Sỉ Tận Xưởng (5 / 20 / 50 cái)'
                              : 'Cổng Khách Sỉ — Nhập mã mở giá xưởng'}
                          </p>
                          <p className="text-[11px] text-amber-900/80 mt-0.5 leading-snug">
                            {wholesaleUnlocked
                              ? 'Tất cả sản phẩm đang hiện giá sỉ đại lý.'
                              : 'Mã mẫu: SI2026 (chiết khấu tới 30%).'}
                          </p>
                        </div>
                      </div>

                      {!wholesaleUnlocked ? (
                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <input
                            type="text"
                            value={passcodeInput}
                            onChange={(e) => {
                              setPasscodeInput(e.target.value);
                              setPasscodeError(false);
                            }}
                            onKeyDown={(e) => e.key === 'Enter' && handleUnlockWholesale()}
                            placeholder="Mã: SI2026"
                            className={`flex-1 min-w-[96px] sm:w-28 sm:flex-initial px-2.5 py-1.5 rounded-lg bg-white border text-xs font-mono font-bold uppercase focus:outline-none ${
                              passcodeError ? 'border-rose-500' : 'border-amber-300'
                            }`}
                          />
                          <button
                            type="button"
                            onClick={handleUnlockWholesale}
                            className="px-3 py-1.5 rounded-lg bg-amber-950 text-white text-xs font-semibold hover:bg-amber-900 cursor-pointer whitespace-nowrap"
                          >
                            Mở sỉ
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPasscodeInput('SI2026');
                              setWholesaleUnlocked(true);
                              setPasscodeError(false);
                              showToast('Đã mở khóa bảng giá sỉ mã SI2026!');
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-950 text-xs font-semibold hover:bg-amber-100 cursor-pointer whitespace-nowrap"
                          >
                            Điền nhanh
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 shrink-0">
                          <Check className="w-4 h-4" />
                          <span>Đại lý cấp 1 đã bật</span>
                        </span>
                      )}
                    </div>
                  )}

                  {template.id === 'tech-store' && (
                    <div className="space-y-2.5">
                      <div
                        className={`rounded-2xl bg-[#111A2C] border border-[#223250] flex justify-between gap-2.5 ${
                          isMobileUI
                            ? 'p-3 flex-col'
                            : 'p-4 flex-col lg:flex-row lg:items-center'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-white flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-[#38BDF8] shrink-0" />
                            Tra cứu bảo hành SĐT / IMEI điện tử
                          </p>
                          <p className="text-[11px] text-[#94A3B8]">
                            Thử:{' '}
                            <button
                              type="button"
                              onClick={() => handleWarrantySearch('0909123456')}
                              className="font-mono font-bold text-[#38BDF8] underline cursor-pointer"
                            >
                              0909123456
                            </button>{' '}
                            hoặc{' '}
                            <button
                              type="button"
                              onClick={() => handleWarrantySearch('358910293847561')}
                              className="font-mono font-bold text-[#38BDF8] underline cursor-pointer"
                            >
                              358910293847561
                            </button>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <input
                            type="text"
                            value={warrantyInput}
                            onChange={(e) => setWarrantyInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleWarrantySearch()}
                            placeholder="Nhập SĐT / IMEI..."
                            className="flex-1 min-w-[120px] sm:w-44 sm:flex-initial px-2.5 py-1.5 rounded-lg bg-[#090E1A] border border-[#283B5E] text-xs text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#38BDF8]"
                          />
                          <button
                            type="button"
                            onClick={() => handleWarrantySearch()}
                            className="px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                          >
                            Tra cứu
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowComparePanel((v) => !v)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                              showComparePanel
                                ? 'bg-[#38BDF8] text-[#090D16] border-[#38BDF8]'
                                : 'bg-[#162238] text-[#E2E8F0] border-[#293B5C] hover:bg-[#1E2E4A]'
                            }`}
                          >
                            <Scale className="w-3.5 h-3.5" />
                            <span>So sánh ({compareIds.length})</span>
                          </button>
                        </div>
                      </div>

                      {warrantyResult && (
                        <div className="animate-panel-enter rounded-xl bg-[#111A2C] border border-[#243656] px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
                          {warrantyResult === 'not-found' ? (
                            <span className="text-rose-400 font-medium">
                              Không tìm thấy. Hãy thử SĐT 0909123456.
                            </span>
                          ) : (
                            <>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                                <span className="font-bold text-white">
                                  {warrantyResult.device}
                                </span>
                                <span className="font-semibold text-emerald-400">
                                  {warrantyResult.status} · Hạn {warrantyResult.expireDate}
                                </span>
                              </div>
                              <span className="text-[#94A3B8] text-[11px]">
                                {warrantyResult.branch}
                              </span>
                            </>
                          )}
                        </div>
                      )}

                      {showComparePanel && (
                        <div className="animate-panel-enter rounded-2xl bg-[#111827] border border-[#223250] p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-white">
                              So sánh cấu hình nhanh
                            </p>
                            <button
                              type="button"
                              onClick={() => setShowComparePanel(false)}
                              className="text-xs font-semibold text-[#94A3B8] hover:text-white cursor-pointer"
                            >
                              Thu gọn
                            </button>
                          </div>
                          {compareProducts.length === 0 ? (
                            <p className="text-xs text-[#94A3B8]">Chưa chọn máy để so sánh.</p>
                          ) : (
                            <div
                              className={`grid gap-2.5 ${
                                isMobileUI ? 'grid-cols-1' : 'grid-cols-3'
                              }`}
                            >
                              {compareProducts.map((p) => (
                                <div
                                  key={p.id}
                                  className="rounded-xl border border-[#223250] p-2.5 bg-[#0C1220] space-y-2 text-xs"
                                >
                                  <div className="flex items-center gap-2">
                                    <SafeImage
                                      src={p.image}
                                      alt={p.name}
                                      className="w-9 h-9 rounded-lg object-contain bg-white p-0.5 border border-[#243656] shrink-0"
                                    />
                                    <div className="min-w-0">
                                      <p className="font-bold text-white truncate">{p.name}</p>
                                      <p className="font-bold text-[#38BDF8] tabular-nums">
                                        {formatVND(p.price)}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="space-y-1 pt-1.5 border-t border-[#1E2C47]">
                                    {p.specs &&
                                      Object.entries(p.specs).map(([k, v]) => (
                                        <div
                                          key={k}
                                          className="flex justify-between gap-2 text-[11px]"
                                        >
                                          <span className="text-[#94A3B8]">{k}</span>
                                          <span className="font-semibold text-[#E2E8F0] text-right">
                                            {v}
                                          </span>
                                        </div>
                                      ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {template.id === 'cosmetics' && (
                    <div
                      className={`rounded-2xl bg-emerald-50/80 border border-emerald-200 flex justify-between gap-2.5 ${
                        isMobileUI
                          ? 'p-3 flex-col'
                          : 'p-4 flex-col sm:flex-row sm:items-center'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-emerald-950">
                          Lọc sản phẩm theo loại da
                        </p>
                        <p className="text-[11px] text-emerald-900/75 mt-0.5">
                          Chọn tình trạng da để gợi ý đúng serum &amp; chống nắng.
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                        {(
                          [
                            { id: 'all', label: 'Tất cả' },
                            { id: 'oily', label: 'Da dầu' },
                            { id: 'sensitive', label: 'Nhạy cảm' },
                            { id: 'dry', label: 'Da khô' },
                          ] as const
                        ).map((skin) => (
                          <button
                            key={skin.id}
                            type="button"
                            onClick={() => setSkinFilter(skin.id)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                              skinFilter === skin.id
                                ? 'bg-emerald-700 text-white shadow-xs'
                                : 'bg-white text-emerald-950 border border-emerald-200 hover:bg-emerald-100'
                            }`}
                          >
                            {skin.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* SECTION 3: FEATURED PRODUCT COLLECTION & FILTERS */}
                  <section aria-label="Danh mục sản phẩm" className="space-y-4 sm:space-y-5">
                    {/* Distinct Editorial Section Heading per Store */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                      <div>
                        <p className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] ${visual.textMuted}`}>
                          {visual.sectionEyebrow}
                        </p>
                        <h2
                          className={`mt-0.5 text-lg sm:text-2xl font-bold tracking-tight ${visual.textPrimary} ${
                            template.id === 'local-brand' || template.id === 'cosmetics'
                              ? 'font-holiday-serif'
                              : ''
                          }`}
                        >
                          {visual.sectionHeading}
                        </h2>
                      </div>
                      <p className={`text-xs font-medium tabular-nums ${visual.textMuted}`}>
                        Hiển thị {filteredProducts.length} sản phẩm
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      {/* Segmented Category Tabs */}
                      <div className={`flex items-center gap-1 p-1 rounded-xl border overflow-x-auto no-scrollbar max-w-full ${visual.filterBarClass}`}>
                        {template.storeCategories.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              setSelectedCategory(cat);
                              setShowWishlistOnly(false);
                            }}
                            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                              selectedCategory === cat && !showWishlistOnly
                                ? visual.filterTabActive
                                : visual.filterTabIdle
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>

                      {/* Price & Sort Selectors */}
                      <div className="grid grid-cols-2 sm:flex items-center gap-1.5 sm:gap-2">
                        <div className={`inline-flex items-center gap-1 border rounded-lg px-2 py-1.5 text-[11px] sm:text-xs ${visual.selectClass}`}>
                          <SlidersHorizontal className="w-3 h-3 opacity-60 shrink-0" />
                          <select
                            value={priceFilter}
                            onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
                            className="w-full bg-transparent text-[11px] sm:text-xs font-semibold focus:outline-none cursor-pointer"
                            aria-label="Lọc theo mức giá"
                          >
                            <option value="all" className="text-slate-900">Mọi mức giá</option>
                            <option value="under500" className="text-slate-900">Dưới 500k</option>
                            <option value="500to2m" className="text-slate-900">500k – 2tr</option>
                            <option value="over2m" className="text-slate-900">Trên 2tr</option>
                          </select>
                        </div>

                        <select
                          value={sortMode}
                          onChange={(e) => setSortMode(e.target.value as SortMode)}
                          className={`border rounded-lg px-2.5 py-1.5 text-[11px] sm:text-xs font-semibold focus:outline-none cursor-pointer ${visual.selectClass}`}
                          aria-label="Sắp xếp sản phẩm"
                        >
                          <option value="featured" className="text-slate-900">Nổi bật</option>
                          <option value="bestseller" className="text-slate-900">Bán chạy nhất</option>
                          <option value="price-asc" className="text-slate-900">Giá thấp → cao</option>
                          <option value="price-desc" className="text-slate-900">Giá cao → thấp</option>
                        </select>
                      </div>
                    </div>

                    {showWishlistOnly && (
                      <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs">
                        <span className="font-semibold text-rose-900">
                          Sản phẩm yêu thích ({filteredProducts.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowWishlistOnly(false)}
                          className="font-semibold text-rose-700 hover:underline cursor-pointer"
                        >
                          Xem tất cả
                        </button>
                      </div>
                    )}

                    {/* Product Grid — Native 2-Column App Grid on Mobile, 3-Column on Desktop */}
                    {filteredProducts.length === 0 ? (
                      <div className={`rounded-2xl border p-8 text-center space-y-3 ${visual.pdpSurfaceClass}`}>
                        <p className={`text-xs sm:text-sm font-semibold ${visual.textPrimary}`}>
                          Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCategory('Tất cả');
                            setPriceFilter('all');
                            setSkinFilter('all');
                            setSearchQuery('');
                            setShowWishlistOnly(false);
                          }}
                          className={`px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer ${theme.primaryBtn}`}
                        >
                          Đặt lại bộ lọc
                        </button>
                      </div>
                    ) : (
                      <div
                        className={`grid ${
                          isMobileUI
                            ? 'grid-cols-2 gap-2.5'
                            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
                        }`}
                      >
                        {filteredProducts.map((product) => {
                          const isWishlisted = wishlistIds.includes(product.id);
                          const displayPrice =
                            template.id === 'wholesale-fashion' &&
                            wholesaleUnlocked &&
                            product.wholesaleTiers
                              ? product.wholesaleTiers[0].unitPrice
                              : product.price;
                          const isCompared = compareIds.includes(product.id);

                          return (
                            <article
                              key={product.id}
                              className={`group overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-0.5 ${visual.cardClass}`}
                            >
                              {/* Bespoke Aspect Image Frame */}
                              <div
                                onClick={() => openProductDetail(product)}
                                className={`relative ${visual.cardAspectClass} overflow-hidden cursor-pointer ${
                                  product.imageFit === 'contain'
                                    ? 'bg-white p-2 sm:p-3'
                                    : visual.cardImageBg
                                }`}
                              >
                                <SafeImage
                                  src={product.image}
                                  alt={product.name}
                                  className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                                    product.imageFit === 'contain' ? 'object-contain' : 'object-cover'
                                  }`}
                                />
                                {product.badgeText && (
                                  <span
                                    className={`absolute rounded-md bg-white/94 backdrop-blur-sm font-semibold text-slate-900 shadow-xs ${
                                      isMobileUI
                                        ? 'top-1.5 left-1.5 px-1.5 py-0.5 text-[9px]'
                                        : 'top-3 left-3 px-2.5 py-1 text-[11px]'
                                    }`}
                                  >
                                    {product.badgeText}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleWishlist(product.id, product.name);
                                  }}
                                  className={`absolute rounded-full bg-white/92 hover:bg-white text-slate-700 flex items-center justify-center shadow-xs transition-transform active:scale-90 cursor-pointer ${
                                    isMobileUI
                                      ? 'top-1.5 right-1.5 w-6 h-6'
                                      : 'top-3 right-3 w-8 h-8'
                                  }`}
                                  aria-label="Lưu vào yêu thích"
                                >
                                  <Heart
                                    className={`${isMobileUI ? 'w-3 h-3' : 'w-4 h-4'} ${
                                      isWishlisted ? 'fill-rose-500 text-rose-500' : ''
                                    }`}
                                  />
                                </button>
                              </div>

                              {/* Product Card Body */}
                              <div
                                className={`flex-1 flex flex-col justify-between ${
                                  isMobileUI ? 'p-2.5 gap-2' : 'p-4 gap-3'
                                }`}
                              >
                                <div>
                                  <div className={`flex items-center justify-between gap-1 text-[10px] sm:text-xs ${visual.textMuted}`}>
                                    <span className="font-medium truncate">{product.category}</span>
                                    <span className="inline-flex items-center gap-0.5 shrink-0 tabular-nums">
                                      <Star className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />
                                      <span className={`font-semibold ${visual.textPrimary}`}>
                                        {product.rating ?? 4.9}
                                      </span>
                                      {!isMobileUI && (
                                        <>
                                          <span aria-hidden="true">·</span>
                                          <span>Đã bán {formatSoldCount(product.soldCount)}</span>
                                        </>
                                      )}
                                    </span>
                                  </div>

                                  <h3
                                    onClick={() => openProductDetail(product)}
                                    className={`line-clamp-2 cursor-pointer leading-snug transition-colors ${visual.cardTitleClass} ${
                                      isMobileUI ? 'text-[11px] mt-1' : 'text-sm mt-1.5'
                                    }`}
                                  >
                                    {product.name}
                                  </h3>

                                  {!isMobileUI && (
                                    <p className={`text-xs mt-1 line-clamp-2 leading-relaxed ${visual.textSecondary}`}>
                                      {product.shortDesc}
                                    </p>
                                  )}
                                </div>

                                <div
                                  className={`space-y-2 pt-2 border-t ${
                                    visual.isDark ? 'border-[#1E2B42]' : 'border-black/8'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums">
                                    <span
                                      className={`font-bold ${visual.cardPriceClass} ${
                                        isMobileUI ? 'text-xs' : 'text-base'
                                      }`}
                                    >
                                      {formatVND(displayPrice)}
                                    </span>
                                    {product.originalPrice && (
                                      <span className={`text-[10px] line-through ${visual.textMuted}`}>
                                        {formatVND(product.originalPrice)}
                                      </span>
                                    )}
                                  </div>

                                  {isMobileUI ? (
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => openProductDetail(product)}
                                        className={`flex-1 min-h-[30px] rounded-lg text-[10px] font-semibold cursor-pointer ${visual.cardSubBtnClass}`}
                                      >
                                        Chi tiết
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleQuickAdd(product)}
                                        className={`min-h-[30px] px-2.5 rounded-lg text-[10px] font-semibold cursor-pointer active:scale-95 transition-transform ${theme.primaryBtn}`}
                                      >
                                        + Giỏ
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => openProductDetail(product)}
                                        className={`flex-1 min-h-[38px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${visual.cardSubBtnClass}`}
                                      >
                                        Xem chi tiết
                                      </button>
                                      {template.id === 'tech-store' && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            toggleCompareProduct(product.id);
                                            setShowComparePanel(true);
                                          }}
                                          className={`min-h-[38px] px-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                                            isCompared
                                              ? 'bg-[#0284C7] text-white border-[#0284C7]'
                                              : visual.iconBtnClass
                                          }`}
                                          title="So sánh cấu hình"
                                        >
                                          <Scale className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => handleQuickAdd(product)}
                                        className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${theme.primaryBtn}`}
                                      >
                                        + Giỏ
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </section>

                  {/* SECTION 4: DOMAIN-AUTHENTIC TRUST STRIP & BRANDED FOOTER */}
                  <section
                    aria-label="Cam kết cửa hàng và thông tin liên hệ"
                    className="space-y-3 pt-2 pb-2"
                  >
                    <div
                      className={`grid gap-2 ${
                        isMobileUI ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4 gap-3'
                      }`}
                    >
                      {visual.trustItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <div
                            key={item.title}
                            className={`rounded-xl border px-2.5 py-2.5 sm:px-3.5 sm:py-3 flex items-center gap-2 sm:gap-3 ${visual.trustCardClass}`}
                          >
                            <div className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 ${visual.trustIconClass}`}>
                              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            </div>
                            <div className="min-w-0">
                              <p className={`text-[11px] sm:text-xs font-bold truncate ${visual.textPrimary}`}>
                                {item.title}
                              </p>
                              <p className={`text-[10px] sm:text-[11px] truncate ${visual.textMuted}`}>
                                {item.sub}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <footer className={`rounded-2xl border p-4 sm:p-6 ${visual.footerClass}`}>
                      <div
                        className={`grid gap-4 text-xs ${
                          isMobileUI ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-3 gap-6'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <p className="text-sm font-bold text-white">
                            {template.storeBrandName}
                          </p>
                          <p className="opacity-80 leading-relaxed">{template.storeTagline}</p>
                        </div>
                        <div className="space-y-1 opacity-85">
                          <p className="font-bold text-white">Showroom &amp; Liên hệ</p>
                          <p className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 opacity-70 shrink-0 mt-0.5" />
                            <span>{theme.storeAddress}</span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 opacity-70 shrink-0" />
                            <span>Hotline / Zalo: {theme.storeHotline}</span>
                          </p>
                        </div>
                        <div className="space-y-1 opacity-85">
                          <p className="font-bold text-white">Tài khoản &amp; Chính sách</p>
                          <div className="flex flex-col items-start gap-1">
                            <button
                              type="button"
                              onClick={() => openMemberAuth('register')}
                              className="hover:text-white underline cursor-pointer"
                            >
                              Đăng ký thành viên nhận mã -10%
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveTab('tracking')}
                              className="hover:text-white underline cursor-pointer"
                            >
                              Tra cứu tình trạng đơn hàng
                            </button>
                          </div>
                        </div>
                      </div>
                    </footer>
                  </section>
                </div>
              )}
            </div>
          </div>

          {/* MOBILE STICKY BOTTOM BAR: Native PDP Purchase Bar OR Native Store App Tab Bar */}
          {isMobileUI && selectedProduct && activeTab !== 'checkout' ? (
            <div className={`shrink-0 z-30 backdrop-blur-md border-t px-3 py-2.5 flex items-center gap-2 ${visual.mobileBarClass}`}>
              <div className={`inline-flex items-center rounded-lg border px-1 py-1 shrink-0 ${visual.pdpMutedBoxClass}`}>
                <button
                  type="button"
                  onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                  className={`p-1 cursor-pointer ${visual.textSecondary}`}
                  aria-label="Giảm số lượng"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className={`px-2 text-xs font-bold font-mono tabular-nums ${visual.textPrimary}`}>{detailQty}</span>
                <button
                  type="button"
                  onClick={() => setDetailQty((q) => q + 1)}
                  className={`p-1 cursor-pointer ${visual.textSecondary}`}
                  aria-label="Tăng số lượng"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleDetailAddToCart(false)}
                className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${visual.cardSubBtnClass}`}
              >
                + Giỏ
              </button>
              <button
                type="button"
                onClick={() => handleDetailAddToCart(true)}
                className={`flex-1 min-h-[40px] px-3 rounded-xl text-xs font-bold cursor-pointer tabular-nums truncate ${theme.primaryBtn}`}
              >
                Mua ngay · {formatVND(computeDetailUnitPrice(selectedProduct) * detailQty)}
              </button>
            </div>
          ) : isMobileUI && activeTab !== 'checkout' ? (
            <nav
              aria-label="Thanh điều hướng gian hàng di động"
              className={`shrink-0 z-30 backdrop-blur-md border-t grid grid-cols-4 h-13 px-1 ${visual.mobileBarClass}`}
            >
              {(
                [
                  { id: 'home', label: 'Trang chủ', icon: Home },
                  { id: 'catalog', label: 'Sản phẩm', icon: LayoutGrid },
                  { id: 'tracking', label: 'Tra cứu', icon: Package },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id && !selectedProduct;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setSelectedProduct(null);
                      setShowWishlistOnly(false);
                      setActiveTab(tab.id);
                    }}
                    className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                      active ? visual.mobileTabActive : visual.mobileTabIdle
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold cursor-pointer ${visual.mobileTabIdle}`}
              >
                <span className="relative">
                  <ShoppingBag className="w-4 h-4" />
                  {cartItemCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                      {cartItemCount}
                    </span>
                  )}
                </span>
                <span>Giỏ hàng</span>
              </button>
            </nav>
          ) : null}

          {/* IN-STOREFRONT MEMBER AUTH MODAL (Locked cleanly inside visible viewport) */}
          <StoreMemberAuthModal
            isOpen={memberAuthOpen}
            initialMode={memberAuthMode}
            template={template}
            onClose={() => setMemberAuthOpen(false)}
            onSuccess={(member) => {
              setStoreMember(member);
              showToast(`Chào mừng ${member.name}! Đã mở ưu đãi thành viên -10%.`);
            }}
          />

          {/* SHOPPING CART: Native Bottom Sheet on Mobile, Slide-Over Drawer on Desktop */}
          {cartOpen && (
            <div
              className={`absolute inset-0 z-40 flex bg-slate-950/50 backdrop-blur-xs ${
                isMobileUI ? 'items-end justify-center' : 'justify-end'
              }`}
              onClick={() => setCartOpen(false)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className={`bg-white flex flex-col shadow-2xl overflow-hidden ${
                  isMobileUI
                    ? 'animate-sheet-up w-full max-h-[84%] rounded-t-3xl border-t border-slate-200'
                    : 'animate-drawer-left w-full max-w-md h-full border-l border-slate-200'
                }`}
              >
                {isMobileUI && (
                  <div className="pt-2.5 pb-1 flex justify-center shrink-0">
                    <span className="w-10 h-1 rounded-full bg-slate-300" />
                  </div>
                )}

                <div className="px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-slate-950" />
                    <h3 className="text-sm font-bold text-slate-950 tabular-nums">
                      Giỏ hàng ({cartItemCount} sản phẩm)
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCartOpen(false)}
                    aria-label="Đóng giỏ hàng"
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Free Shipping Progress */}
                <div className="px-4 sm:px-5 py-2.5 bg-slate-50 border-b border-slate-200/80 text-xs shrink-0">
                  {freeShipRemaining === 0 && cart.length > 0 ? (
                    <p className="font-semibold text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Đơn đã đủ điều kiện Miễn phí vận chuyển!</span>
                    </p>
                  ) : (
                    <p className="text-slate-600 tabular-nums">
                      Mua thêm{' '}
                      <strong className="text-slate-950">{formatVND(freeShipRemaining)}</strong> để{' '}
                      <strong>Freeship</strong>.
                    </p>
                  )}
                  <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{
                        width: `${Math.min(100, (cartTotal / 500000) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Cart Items */}
                <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-2.5 preview-scroll">
                  {cart.length === 0 ? (
                    <div className="py-10 text-center space-y-2.5">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-900">Giỏ hàng đang trống</p>
                      <p className="text-xs text-slate-500">
                        Chọn thêm sản phẩm để trải nghiệm thanh toán VietQR / COD thật.
                      </p>
                    </div>
                  ) : (
                    cart.map((item) => (
                      <div
                        key={item.key}
                        className="flex gap-3 p-2.5 sm:p-3 rounded-xl bg-slate-50 border border-slate-200/80"
                      >
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-950 line-clamp-1">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                            {item.variantLabel}
                          </p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-950 tabular-nums">
                              {formatVND(item.unitPrice * item.qty)}
                            </span>
                            <div className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-1 py-0.5">
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, -1)}
                                className="p-1 hover:bg-slate-100 rounded cursor-pointer"
                                aria-label="Giảm số lượng"
                              >
                                {item.qty === 1 ? (
                                  <Trash2 className="w-3 h-3 text-rose-500" />
                                ) : (
                                  <Minus className="w-3 h-3 text-slate-700" />
                                )}
                              </button>
                              <span className="px-1.5 text-xs font-mono font-bold tabular-nums">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQty(item.key, 1)}
                                className="p-1 hover:bg-slate-100 rounded cursor-pointer"
                                aria-label="Tăng số lượng"
                              >
                                <Plus className="w-3 h-3 text-slate-700" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Drawer Footer */}
                {cart.length > 0 && (
                  <div className="p-4 sm:p-5 border-t border-slate-200 bg-white space-y-2.5 shrink-0">
                    <div className="flex items-baseline justify-between tabular-nums">
                      <span className="text-xs font-semibold text-slate-600">Tạm tính</span>
                      <span className="text-lg font-bold text-slate-950">
                        {formatVND(cartTotal)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        setSelectedProduct(null);
                        setActiveTab('checkout');
                      }}
                      className={`w-full min-h-[44px] py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer shadow-sm ${theme.primaryBtn}`}
                    >
                      Tiến hành thanh toán →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
