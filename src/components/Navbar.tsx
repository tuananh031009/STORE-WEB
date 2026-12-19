import { useState, useEffect, useRef } from 'react';
import {
  Menu,
  X,
  ArrowRight,
  Layers,
  LayoutGrid,
  Scale,
  Workflow,
  Tag,
  TrendingUp,
  HelpCircle,
  Send,
  LogIn,
  LogOut,
  UserCircle2,
  Sparkles,
  Eye,
  Package,
  Shield,
  Crown,
  Bot,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { TIER_META } from '../lib/tierSystem';
import type { ThemeMode } from '../config/siteConfig';

interface NavbarProps {
  activePage: 'home' | 'profile' | 'admin' | 'chatbot';
  themeMode?: ThemeMode;
  isB2bClean?: boolean;
  onGoHome: (sectionId?: string) => void;
  onOpenProfile: () => void;
  onOpenAdmin: () => void;
  onOpenChatbot: () => void;
  onNavigateDemo: () => void;
  onNavigatePricing: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenFirstDemo: () => void;
  onOpenShopDashboard: () => void;
}

const TOP_NAV_LINKS = [
  { id: 'kho-mau', href: '#kho-mau', label: 'Kho mẫu' },
  { id: 'diem-khac-biet', href: '#diem-khac-biet', label: 'Ưu điểm' },
  { id: 'hieu-qua', href: '#hieu-qua', label: 'Tính tiết kiệm' },
  { id: 'bang-gia', href: '#bang-gia', label: 'Bảng giá' },
];

const HOMEPAGE_DIRECTORY = [
  {
    id: 'kho-mau',
    href: '#kho-mau',
    index: '01',
    title: 'Kho mẫu web chạy thật',
    desc: 'Kiểm tra và chạy thử toàn bộ web gắn tên shop bạn — đúng gu thẩm mỹ rồi mới chốt.',
    icon: LayoutGrid,
    accent: 'text-indigo-600 bg-indigo-50 border-indigo-200/70',
  },
  {
    id: 'diem-khac-biet',
    href: '#diem-khac-biet',
    index: '02',
    title: '4 ưu điểm nổi bật',
    desc: 'Đăng hàng trong 30s tự nén ảnh WebP siêu nhẹ, làm trọn gói A–Z, quản lý trên điện thoại & VietQR.',
    icon: Layers,
    accent: 'text-blue-600 bg-blue-50 border-blue-200/70',
  },
  {
    id: 'hieu-qua',
    href: '#hieu-qua',
    index: '03',
    title: 'Tính tiết kiệm & 4 cam kết',
    desc: 'Tự tính tiền phí sàn giữ lại mỗi tháng và xem 4 cam kết minh bạch khi mở bán (hoàn tiền 7 ngày).',
    icon: TrendingUp,
    accent: 'text-emerald-600 bg-emerald-50 border-emerald-200/70',
  },
  {
    id: 'so-sanh',
    href: '#so-sanh',
    index: '04',
    title: 'So sánh chi phí minh bạch',
    desc: 'Đối chiếu chi phí thực tế giữa Web Store (từ 0đ / gói Pro 149k) với nền tảng 8–10 triệu & làm tự do.',
    icon: Scale,
    accent: 'text-violet-600 bg-violet-50 border-violet-200/70',
  },
  {
    id: 'bang-gia',
    href: '#bang-gia',
    index: '05',
    title: 'Bảng giá 4 gói × 3 chu kỳ',
    desc: 'Bắt đầu 0đ trải nghiệm hoặc lên gói Pro 149k, Chuyên Ngành, Doanh Nghiệp — xem giá 1 tháng, 6 tháng & 1 năm.',
    icon: Tag,
    accent: 'text-fuchsia-600 bg-fuchsia-50 border-fuchsia-200/70',
  },
  {
    id: 'quy-trinh',
    href: '#quy-trinh',
    index: '06',
    title: 'Quy trình 48h & Cam kết',
    desc: '4 bước chìa khóa trao tay cùng cam kết tên miền đứng tên chính chủ shop, không khóa dữ liệu.',
    icon: Workflow,
    accent: 'text-cyan-600 bg-cyan-50 border-cyan-200/70',
  },
  {
    id: 'faq',
    href: '#faq',
    index: '07',
    title: 'Câu hỏi thường gặp',
    desc: 'Giải đáp chi tiết về gói 0đ, gói Pro 149k, quản lý trên điện thoại và quyền sở hữu web.',
    icon: HelpCircle,
    accent: 'text-amber-600 bg-amber-50 border-amber-200/70',
  },
  {
    id: 'dang-ky-demo',
    href: '#dang-ky-demo',
    index: '08',
    title: 'Nhận link Demo miễn phí',
    desc: 'Điền thông tin ngắn để nhận bản web demo gắn tên & sản phẩm của chính shop bạn qua Zalo.',
    icon: Send,
    accent: 'text-rose-600 bg-rose-50 border-rose-200/70',
  },
];

export function Navbar({
  activePage,
  themeMode = 'evergreen',
  isB2bClean = false,
  onGoHome,
  onOpenProfile,
  onOpenAdmin,
  onOpenChatbot,
  onNavigateDemo,
  onNavigatePricing,
  onOpenAuth,
  onOpenFirstDemo,
  onOpenShopDashboard,
}: NavbarProps) {
  const { user, displayName, avatarUrl, provider, accountTier, isAdmin, signOut } = useAuth();
  const tierInfo = TIER_META[accountTier];
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarImgError, setAvatarImgError] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('');
  const [signingOut, setSigningOut] = useState(false);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setAvatarImgError(false);
  }, [avatarUrl]);

  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);

      if (progressBarRef.current) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, y / max));
        progressBarRef.current.style.transform = `scaleX(${ratio})`;
      }

      const triggerY = y + 170;
      let currentId = '';
      for (const item of HOMEPAGE_DIRECTORY) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= triggerY) {
          currentId = item.id;
        }
      }
      setActiveSectionId(currentId);
    };

    const onScroll = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    if (!directoryOpen && !userMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDirectoryOpen(false);
        setUserMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [directoryOpen, userMenuOpen]);

  const handleNavigateSection = (href: string) => {
    setDirectoryOpen(false);
    const id = href.replace('#', '');
    if (activePage !== 'home') {
      onGoHome(id);
      return;
    }
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    setUserMenuOpen(false);
    try {
      await signOut();
      if (activePage === 'profile' || activePage === 'admin') {
        onGoHome();
      }
    } finally {
      setSigningOut(false);
    }
  };

  const hasPhotoAvatar = Boolean(avatarUrl) && !avatarImgError;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[#FBF9F5]/94 backdrop-blur-xl border-b border-[#E5DDD2] shadow-[0_8px_28px_-14px_rgba(15,41,30,0.14)]'
          : 'bg-[#FBF9F5]/82 backdrop-blur-md border-b border-[#E5DDD2]/75'
      }`}
    >
      {/* Top Accent Trim: Minimalist B2B Blue-Pine, Evergreen Champagne-Pine, or Seasonal Christmas Garland */}
      <div
        aria-hidden="true"
        className={`relative w-full overflow-visible ${
          isB2bClean
            ? 'h-[2px] bg-gradient-to-r from-[#0F291E] via-[#2563EB] to-[#0F291E]'
            : themeMode === 'christmas_2026'
              ? 'h-[3px] bg-gradient-to-r from-[#0F291E] via-[#D4A03E] to-[#991B1B]'
              : 'h-[2px] bg-gradient-to-r from-[#14532D] via-[#D4A03E] to-[#14532D]'
        }`}
      >
        {themeMode === 'christmas_2026' && !isB2bClean && (
          <div className="hidden md:flex max-w-7xl mx-auto px-12 justify-between items-center h-full">
            {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
              <span
                key={idx}
                className="holiday-bulb-twinkle block w-1.5 h-1.5 rounded-full shadow-xs"
                style={{
                  backgroundColor:
                    idx % 3 === 0 ? '#FDE68A' : idx % 3 === 1 ? '#DC2626' : '#34D399',
                  animationDelay: `${idx * 0.42}s`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-2 sm:gap-3 xl:gap-4">
        {/* Zone 1: Hamburger Menu Button (Desktop + Mobile) + Festive Brand Mark */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen(false);
              setDirectoryOpen((prev) => !prev);
            }}
            aria-label={directoryOpen ? 'Đóng danh mục trang chủ' : 'Mở danh mục chức năng trang chủ'}
            aria-expanded={directoryOpen}
            className={`inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-10 sm:px-3 rounded-xl border transition-all cursor-pointer shrink-0 active:scale-95 ${
              directoryOpen
                ? 'bg-[#0F291E] border-[#0F291E] text-[#F6E2B3] shadow-sm'
                : 'bg-white/95 border-[#E5DDD2] text-[#141A17] hover:bg-[#F5EFE6] hover:border-[#D4A03E]/70'
            }`}
          >
            {directoryOpen ? (
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
            <span className="hidden sm:inline text-xs font-semibold tracking-[0.02em] whitespace-nowrap">
              Danh mục
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDirectoryOpen(false);
              setUserMenuOpen(false);
              onGoHome();
            }}
            className="inline-flex items-center gap-2 sm:gap-2.5 text-[#141A17] font-bold text-[15px] sm:text-base lg:text-lg tracking-[0.01em] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#991B1B] rounded-lg cursor-pointer"
          >
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white border border-[#E5DDD2] shadow-xs overflow-hidden inline-flex items-center justify-center shrink-0 p-0.5">
              <img
                src="/assets/aistudio/image_cd024d32.png"
                alt="Logo Web Store"
                className="w-full h-full object-contain"
              />
            </span>
            <span>Web Store</span>
          </button>
        </div>

        {/* Zone 2: Clean 5-Item Desktop Navigation Links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden lg:flex items-center justify-center gap-5 xl:gap-7 text-sm font-medium tracking-[0.01em] shrink-0"
        >
          {TOP_NAV_LINKS.map((item) => {
            const isActive = activePage === 'home' && activeSectionId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  if (activePage !== 'home') {
                    e.preventDefault();
                    onGoHome(item.id);
                  }
                }}
                className={`relative py-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#991B1B] rounded ${
                  isActive ? 'text-[#991B1B] font-semibold' : 'text-[#4A5550] hover:text-[#141A17]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#991B1B] via-[#D4A03E] to-[#166534] transition-all duration-300 ${
                    isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                  }`}
                />
              </a>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setDirectoryOpen(false);
              setUserMenuOpen(false);
              onOpenChatbot();
            }}
            className={`relative py-2 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#991B1B] rounded cursor-pointer ${
              activePage === 'chatbot'
                ? 'text-[#991B1B] font-semibold'
                : 'text-[#4A5550] hover:text-[#141A17]'
            }`}
          >
            <span>AI Chatbot</span>
            <span className="px-1.5 py-0.5 rounded-md bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] text-white text-[10px] font-bold leading-none shadow-2xs">
              Mới ✨
            </span>
            <span
              aria-hidden="true"
              className={`absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#991B1B] via-[#D4A03E] to-[#166534] transition-all duration-300 ${
                activePage === 'chatbot' ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
              }`}
            />
          </button>
        </nav>

        {/* Zone 3: Auth + Quản lý sản phẩm + Primary CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {user ? (
            <>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setDirectoryOpen(false);
                    setUserMenuOpen(false);
                    onOpenAdmin();
                  }}
                  title="Trang Quản Trị Admin — Duyệt hạng & Yêu cầu"
                  aria-label="Trang Quản Trị Admin"
                  className={`inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-10 sm:px-3 rounded-xl border text-xs font-bold transition-colors whitespace-nowrap cursor-pointer active:scale-95 shrink-0 ${
                    activePage === 'admin'
                      ? 'bg-[#991B1B] border-[#991B1B] text-white shadow-xs'
                      : 'bg-[#FEF2F2] hover:bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]'
                  }`}
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span className="hidden sm:inline">Admin</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setDirectoryOpen(false);
                  setUserMenuOpen(false);
                  onOpenShopDashboard();
                }}
                title="Quản lý sản phẩm & Phiếu Demo"
                aria-label="Quản lý sản phẩm"
                className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-10 sm:px-3 rounded-xl bg-[#FDF6E7] hover:bg-[#FAECD0] border border-[#E5C687] text-[#7C2D12] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer active:scale-95 shrink-0"
              >
                <Package className="w-4 h-4 shrink-0 text-[#991B1B]" />
                <span className="hidden sm:inline xl:hidden 2xl:inline">Quản lý sản phẩm</span>
                <span className="hidden xl:inline 2xl:hidden">Quản lý SP</span>
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setDirectoryOpen(false);
                    setUserMenuOpen((prev) => !prev);
                  }}
                  title={`Đang đăng nhập: ${user.email ?? displayName}`}
                  aria-label="Trang cá nhân & Tài khoản"
                  aria-expanded={userMenuOpen}
                  className={`inline-flex items-center justify-center gap-2 w-9 h-9 sm:w-auto sm:h-10 sm:pl-1.5 sm:pr-2.5 rounded-xl border text-left transition-colors cursor-pointer shrink-0 ${
                    activePage === 'profile'
                      ? 'bg-[#0F291E] border-[#0F291E] text-white shadow-xs'
                      : 'bg-white hover:bg-[#F5EFE6] border-[#E5DDD2] text-[#141A17]'
                  }`}
                >
                  <span
                    className={`relative w-7 h-7 rounded-full bg-gradient-to-br ${tierInfo.accentGradient} text-[#FDE68A] text-[11px] font-bold inline-flex items-center justify-center uppercase shrink-0 overflow-hidden ${tierInfo.avatarFrameClass}`}
                  >
                    {hasPhotoAvatar ? (
                      <img
                        src={avatarUrl as string}
                        alt={displayName}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarImgError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      displayName.charAt(0)
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-400 ring-1 ring-white"
                    />
                  </span>
                  <span className="hidden md:flex flex-col leading-tight max-w-[125px] 2xl:max-w-[155px]">
                    <span className="text-[11px] font-bold truncate">{displayName}</span>
                    <span
                      className={`text-[10px] truncate ${
                        activePage === 'profile' ? 'text-[#FDE68A]/90' : 'text-[#5C6661]'
                      }`}
                    >
                      {user.email}
                    </span>
                  </span>
                </button>

                {userMenuOpen && (
                  <div className="animate-panel-enter absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#E5DDD2] shadow-2xl p-2.5 z-50">
                    <div className="px-3 py-2.5 border-b border-[#F0E9DF] flex items-center gap-3">
                      <span
                        className={`relative w-11 h-11 rounded-xl bg-gradient-to-br ${tierInfo.accentGradient} text-[#FDE68A] text-sm font-extrabold inline-flex items-center justify-center uppercase shrink-0 overflow-hidden ${tierInfo.avatarFrameClass}`}
                      >
                        {hasPhotoAvatar ? (
                          <img
                            src={avatarUrl as string}
                            alt={displayName}
                            referrerPolicy="no-referrer"
                            onError={() => setAvatarImgError(true)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          displayName.charAt(0)
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#141A17] truncate">{displayName}</p>
                        <p className="text-[11px] text-[#5C6661] truncate">{user.email}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded border ${tierInfo.badgeClass}`}
                          >
                            <Crown className="w-2.5 h-2.5" />
                            <span>Hạng {tierInfo.shortLabel}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {provider === 'google' ? 'Google' : 'Email'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenProfile();
                      }}
                      className="mt-1.5 w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0F291E] hover:bg-[#163B2B] cursor-pointer flex items-center gap-2 transition-colors"
                    >
                      <UserCircle2 className="w-4 h-4 text-[#FDE68A]" />
                      <span>Trang cá nhân &amp; Hồ sơ của tôi</span>
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onOpenAdmin();
                        }}
                        className="mt-1 w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold text-white bg-[#991B1B] hover:bg-[#7F1D1D] cursor-pointer flex items-center gap-2 transition-colors"
                      >
                        <Shield className="w-4 h-4 text-[#FDE68A]" />
                        <span>Trang Quản Trị Admin</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenShopDashboard();
                      }}
                      className="mt-1 w-full text-left px-3 py-2.5 rounded-xl text-xs font-semibold text-[#7C2D12] bg-[#FDF6E7] hover:bg-[#FAECD0] cursor-pointer flex items-center gap-2"
                    >
                      <Package className="w-3.5 h-3.5 text-[#991B1B]" />
                      <span>Quản lý sản phẩm &amp; Phiếu Demo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onNavigateDemo();
                      }}
                      className="mt-1 w-full text-left px-3 py-2 rounded-xl text-xs font-medium text-[#4A5550] hover:bg-[#F5EFE6] hover:text-[#141A17] cursor-pointer flex items-center gap-2"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#B7791F]" />
                      <span>Đăng ký nhận web riêng</span>
                    </button>
                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={handleLogout}
                      className="mt-1 w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[#991B1B] hover:bg-red-50 cursor-pointer flex items-center gap-2 disabled:opacity-60"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{signingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={signingOut}
                onClick={handleLogout}
                title="Đăng xuất"
                className="hidden 2xl:inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-[#E5DDD2] bg-white hover:bg-red-50 hover:border-red-200 hover:text-[#991B1B] text-[#4A5550] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Đăng xuất</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDirectoryOpen(false);
                onOpenAuth('login');
              }}
              aria-label="Đăng nhập"
              title="Đăng nhập hoặc Đăng ký"
              className="inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:h-10 sm:px-3.5 rounded-xl border border-[#E5DDD2] bg-white/95 hover:bg-[#F5EFE6] text-[#141A17] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer active:scale-95 shrink-0"
            >
              <UserCircle2 className="w-4 h-4 text-[#991B1B] shrink-0" />
              <span className="hidden sm:inline">Đăng nhập</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setDirectoryOpen(false);
              setUserMenuOpen(false);
              onNavigatePricing();
            }}
            className="btn-shine inline-flex items-center justify-center gap-1 sm:gap-1.5 h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] active:scale-[0.97] text-white text-xs sm:text-sm font-semibold tracking-[0.01em] transition-all whitespace-nowrap shrink-0 shadow-[0_8px_22px_-8px_rgba(15,41,30,0.48)] border border-[#D4A03E]/30 cursor-pointer"
          >
            <span>Dùng thử 0đ</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#F6E2B3]" />
          </button>
        </div>
      </div>

      {/* Smooth Scroll Progress Line */}
      <div aria-hidden="true" className="h-[2px] w-full bg-[#E5DDD2]/80 overflow-hidden">
        <div
          ref={progressBarRef}
          style={{ transform: 'scaleX(0)' }}
          className={`h-full w-full origin-left will-change-transform ${
            isB2bClean
              ? 'bg-gradient-to-r from-[#2563EB] via-[#1D4ED8] to-[#0F291E]'
              : themeMode === 'christmas_2026'
                ? 'bg-gradient-to-r from-[#991B1B] via-[#D4A03E] to-[#166534]'
                : 'bg-gradient-to-r from-[#14532D] via-[#D4A03E] to-[#0F291E]'
          }`}
        />
      </div>

      {/* EXPANDED HOMEPAGE FEATURE DIRECTORY (Opened by 3-line Menu Icon on Desktop & Mobile) */}
      {directoryOpen && (
        <>
          <div
            className="fixed inset-0 top-[58px] md:top-[69px] z-30 bg-[#0D231A]/40 backdrop-blur-[2px]"
            onClick={() => setDirectoryOpen(false)}
            aria-hidden="true"
          />
          <div className="animate-panel-enter relative z-40 bg-[#FBF9F5] border-b border-[#E5DDD2] shadow-[0_28px_70px_-20px_rgba(15,41,30,0.22)] max-h-[calc(100vh-70px)] overflow-y-auto preview-scroll">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5DDD2]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#991B1B]">
                    Bản đồ chức năng trang chủ
                  </p>
                  <h2 className="mt-1 text-base sm:text-xl font-bold text-[#141A17]">
                    Tất cả 8 phần nội dung &amp; tiện ích trên Web Store
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDirectoryOpen(false);
                      onOpenChatbot();
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                      activePage === 'chatbot'
                        ? 'bg-[#991B1B] text-[#FDE68A]'
                        : 'bg-[#0F291E] hover:bg-[#163B2B] text-[#FDE68A]'
                    }`}
                  >
                    <Bot className="w-4 h-4" />
                    <span>AI Chatbot Doanh Nghiệp</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#2563EB] text-white text-[10px] font-bold leading-none">
                      Mới ✨
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDirectoryOpen(false);
                      onOpenFirstDemo();
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-[#FEF2F2] border border-[#991B1B]/25 text-[#991B1B] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Chạy thử Web Demo ngay</span>
                  </button>
                  {user ? (
                    <>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setDirectoryOpen(false);
                            onOpenAdmin();
                          }}
                          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                        >
                          <Shield className="w-4 h-4 text-[#FDE68A]" />
                          <span>Trang Quản Trị Admin</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setDirectoryOpen(false);
                          onOpenProfile();
                        }}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#FDF6E7] hover:bg-[#FAECD0] border border-[#E5C687] text-[#7C2D12] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <UserCircle2 className="w-4 h-4 text-[#991B1B]" />
                        <span>Trang cá nhân</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDirectoryOpen(false);
                          onOpenShopDashboard();
                        }}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Package className="w-4 h-4 text-[#F6E2B3]" />
                        <span>Quản lý Shop &amp; Phiếu Demo</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setDirectoryOpen(false);
                        onOpenAuth('register');
                      }}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <LogIn className="w-4 h-4 text-[#F6E2B3]" />
                      <span>Đăng nhập / Đăng ký</span>
                    </button>
                  )}
                </div>
              </div>

              {/* 8 Clearly Explained Homepage Modules */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {HOMEPAGE_DIRECTORY.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSectionId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigateSection(item.href)}
                      className={`group text-left p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-2.5 ${
                        isActive
                          ? 'bg-white border-[#D4A03E] shadow-xs'
                          : 'bg-white/80 border-[#E5DDD2] hover:bg-white hover:border-[#D4A03E]/70 hover:shadow-md'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border inline-flex items-center justify-center shrink-0 ${item.accent}`}
                          >
                            <Icon className="w-4 h-4" strokeWidth={2} />
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[#0F291E] text-[#F6E2B3] font-mono text-[11px] font-bold tabular-nums">
                            {item.index}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-[#141A17] group-hover:text-[#991B1B] transition-colors leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#4A5550] leading-[1.6]">{item.desc}</p>
                      </div>

                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#991B1B]">
                        <span>Đi tới mục {item.index}</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
