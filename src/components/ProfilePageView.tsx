import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Camera,
  CheckCircle2,
  Crown,
  Eye,
  FileText,
  KeyRound,
  Lightbulb,
  Loader2,
  LogOut,
  Mail,
  Package,
  Phone,
  Save,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  User,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  supabase,
  uploadAvatarWithFallback,
  type DemoRequestRow,
  type OrderRow,
} from '../lib/supabase';
import {
  compressAvatarToDataUrl,
  TIER_META,
  type AccountTier,
} from '../lib/tierSystem';
import { formatVND } from '../data/templates';
import { ChristmasLedGarland } from './ChristmasLedGarland';
import type { ThemeMode } from '../config/siteConfig';

interface ProfilePageViewProps {
  themeMode?: ThemeMode;
  onBackHome: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onOpenShopDashboard: () => void;
  onOpenFirstDemo: () => void;
  onNavigateDemoForm: () => void;
  onOpenPaymentUpgrade: (targetTier?: 'pro' | 'svip' | 'ssvip') => void;
  onOpenAdmin: () => void;
}

type ProfileTab = 'overview' | 'activity' | 'security';

function formatShortDate(raw: string | undefined): string {
  if (!raw) return 'Mới tham gia';
  try {
    return new Date(raw).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return 'Mới tham gia';
  }
}

export function ProfilePageView({
  themeMode = 'evergreen',
  onBackHome,
  onOpenAuth,
  onOpenShopDashboard,
  onOpenFirstDemo,
  onNavigateDemoForm,
  onOpenPaymentUpgrade,
  onOpenAdmin,
}: ProfilePageViewProps) {
  const {
    user,
    profile,
    displayName,
    shopName,
    avatarUrl,
    provider,
    accountTier,
    isAdmin,
    canAccessPro,
    updateProfile,
    resetPassword,
    signOut,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [ledEnabled, setLedEnabled] = useState(true);

  // Editable Profile fields
  const meta = (user?.user_metadata ?? {}) as {
    full_name?: string;
    phone?: string;
    shop_name?: string;
  };
  const [fullNameInput, setFullNameInput] = useState('');
  const [shopNameInput, setShopNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Security password reset state
  const [sendingReset, setSendingReset] = useState(false);
  const [resetMessage, setResetMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );
  const [signingOut, setSigningOut] = useState(false);

  // Live Supabase activity data
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [productsCount, setProductsCount] = useState(0);
  const [myOrders, setMyOrders] = useState<OrderRow[]>([]);
  const [recentDemos, setRecentDemos] = useState<DemoRequestRow[]>([]);

  const avatarFileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync form inputs whenever user/profile loads
  useEffect(() => {
    setAvatarFailed(false);
    setFullNameInput(profile?.full_name || meta.full_name || displayName || '');
    setShopNameInput(profile?.shop_name || meta.shop_name || shopName || '');
    setPhoneInput(profile?.phone || meta.phone || '');
  }, [profile?.full_name, profile?.shop_name, profile?.phone, meta.full_name, meta.shop_name, meta.phone, displayName, shopName, avatarUrl]);

  // Fetch user's live Supabase products count, orders & demo requests
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;

    const loadActivity = async () => {
      setLoadingActivity(true);
      try {
        const [prodRes, orderRes, demoRes] = await Promise.all([
          supabase
            .from('products')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id),
          supabase
            .from('orders')
            .select(
              'id, order_code, user_id, customer_name, customer_phone, customer_address, items, total_amount, payment_method, status, created_at',
            )
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(8),
          supabase
            .from('demo_requests')
            .select('id, shop_name, phone_zalo, industry, service_type, note, status, created_at')
            .order('created_at', { ascending: false })
            .limit(5),
        ]);

        if (cancelled) return;
        setProductsCount(prodRes.count ?? 0);
        setMyOrders((orderRes.data as OrderRow[]) ?? []);
        setRecentDemos((demoRes.data as DemoRequestRow[]) ?? []);
      } catch {
        // Keep page responsive even if query fails
      } finally {
        if (!cancelled) setLoadingActivity(false);
      }
    };

    void loadActivity();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    setSaveMessage(null);

    const res = await updateProfile({
      fullName: fullNameInput,
      shopName: shopNameInput,
      phone: phoneInput,
    });

    setSavingProfile(false);
    if (res.error) {
      setSaveMessage({ type: 'err', text: res.error });
    } else {
      setSaveMessage({
        type: 'ok',
        text: 'Đã cập nhật thông tin tài khoản và đồng bộ lên hệ thống Web Store.',
      });
    }
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;
    setUploadingAvatar(true);
    setSaveMessage(null);
    try {
      const { url: savedUrl } = await uploadAvatarWithFallback(
        file,
        user.id,
        (rawFile) => compressAvatarToDataUrl(rawFile, 240, 0.8),
      );
      const res = await updateProfile({
        fullName: fullNameInput || displayName,
        shopName: shopNameInput || shopName,
        phone: phoneInput,
        avatarUrl: savedUrl,
      });
      if (res.error) {
        setSaveMessage({ type: 'err', text: res.error });
      } else {
        setAvatarFailed(false);
        setSaveMessage({
          type: 'ok',
          text: 'Đã lưu ảnh đại diện mới vĩnh viễn cho tài khoản của bạn!',
        });
      }
    } catch (err) {
      setSaveMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể tải ảnh đại diện lên lúc này.',
      });
    } finally {
      setUploadingAvatar(false);
      if (avatarFileInputRef.current) avatarFileInputRef.current.value = '';
    }
  };

  const handleSendPasswordReset = async () => {
    if (!user?.email || sendingReset) return;
    setSendingReset(true);
    setResetMessage(null);
    const res = await resetPassword(user.email);
    setSendingReset(false);
    if (res.error) {
      setResetMessage({ type: 'err', text: res.error });
    } else {
      setResetMessage({
        type: 'ok',
        text: `Đã gửi liên kết đặt lại mật khẩu tới email ${user.email}. Vui lòng kiểm tra hộp thư (kể cả mục Spam).`,
      });
    }
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
      onBackHome();
    } finally {
      setSigningOut(false);
    }
  };

  // Unauthenticated Fallback Card
  if (!user) {
    return (
      <section className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#4A5550] hover:text-[#141A17] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại trang chủ Web Store
        </button>

        <div className="rounded-3xl bg-white border border-[#E5DDD2] shadow-[0_24px_60px_-24px_rgba(15,41,30,0.18)] p-8 sm:p-12 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-[#FDF6E7] border border-[#E5C687] text-[#991B1B] mx-auto flex items-center justify-center">
            <User className="w-8 h-8" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h1 className="text-xl sm:text-2xl font-bold text-[#141A17]">
              Đăng nhập để xem Trang cá nhân của bạn
            </h1>
            <p className="text-sm text-[#4A5550] leading-relaxed">
              Quản lý ảnh đại diện email, thông tin cửa hàng, lịch sử đơn hàng và đồng bộ sản phẩm
              lên các mẫu web demo của riêng bạn.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="btn-shine px-6 py-3 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-sm font-semibold shadow-sm cursor-pointer"
            >
              Đăng nhập ngay
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-6 py-3 rounded-xl bg-white hover:bg-[#F5EFE6] border border-[#D8CEBF] text-[#141A17] text-sm font-semibold cursor-pointer"
            >
              Tạo tài khoản miễn phí
            </button>
          </div>
        </div>
      </section>
    );
  }

  const showPhotoAvatar = Boolean(avatarUrl) && !avatarFailed;
  const tierInfo = TIER_META[accountTier as AccountTier] ?? TIER_META.free;

  return (
    <section className="py-6 sm:py-10 pb-24 px-3.5 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Top Breadcrumb Back Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F5EFE6] border border-[#E5DDD2] text-xs sm:text-sm font-semibold text-[#141A17] transition-colors cursor-pointer shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4 text-[#991B1B]" />
          <span>Quay lại trang chủ Web Store</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {themeMode === 'christmas_2026' && (
            <button
              type="button"
              onClick={() => setLedEnabled((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#FDF6E7] border border-[#E5DDD2] text-[#4A5550] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Lightbulb
                className={`w-3.5 h-3.5 ${ledEnabled ? 'text-amber-500' : 'text-[#8A837A]'}`}
              />
              <span>Đèn LED Giáng Sinh: {ledEnabled ? 'Bật' : 'Tắt'}</span>
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-[#FDE68A] text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Trang Quản Trị Admin</span>
            </button>
          )}
        </div>
      </div>

      {/* Professional Account Hero Cover Banner — Luxury Minimalist SaaS 1.5px Border */}
      <div
        className={`rounded-[22px] mb-6 sm:mb-8 p-[1.5px] transition-all duration-300 ${tierInfo.frameClass}`}
      >
        <div className="rounded-[20.5px] overflow-hidden bg-white">
          {/* Dynamic Tier Cover Header */}
          <div
            className={`relative bg-gradient-to-r ${tierInfo.coverGradientClass} px-5 sm:px-8 pt-9 pb-14 sm:pt-11 sm:pb-16 text-white overflow-hidden`}
          >
            {/* Seasonal LED Garland only when Christmas 2026 mode is explicitly active */}
            {themeMode === 'christmas_2026' && (
              <ChristmasLedGarland
                enabled={ledEnabled}
                className="absolute top-0 left-0 right-0 z-10"
              />
            )}

            {accountTier === 'ssvip' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-[#D4A03E]/70 to-transparent"
              />
            )}

            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-20 right-10 w-64 h-64 rounded-full blur-3xl ${
                accountTier === 'ssvip'
                  ? 'bg-[#D4A03E]/16'
                  : accountTier === 'svip'
                    ? 'bg-white/6'
                    : accountTier === 'pro'
                      ? 'bg-[#E11D48]/14'
                      : 'bg-[#D4A03E]/10'
              }`}
            />
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p
                  className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${
                    accountTier === 'svip' ? 'text-zinc-300' : 'text-[#E7C675]'
                  }`}
                >
                  Trang cá nhân · {tierInfo.frameLabel}
                  {themeMode === 'christmas_2026' ? ' · Mùa Giáng Sinh' : ''}
                </p>
                <h1 className="mt-1 text-xl sm:text-3xl font-bold tracking-tight">
                  Xin chào,{' '}
                  <span
                    className={`font-holiday-serif italic ${
                      accountTier === 'svip' ? 'text-white' : 'text-[#F6E2B3]'
                    }`}
                  >
                    {displayName}
                  </span>
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenShopDashboard}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FDF6E7] hover:bg-white text-[#7C2D12] text-xs font-bold transition-colors cursor-pointer shadow-sm"
                >
                  <Package className="w-3.5 h-3.5 text-[#991B1B]" />
                  <span>Quản lý sản phẩm</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenFirstDemo}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#FDE68A]" />
                  <span>Xem 14 mẫu web</span>
                </button>
              </div>
            </div>
          </div>

          {/* Avatar + Identity Bar Overlapping Cover */}
          <div className="px-5 sm:px-8 pb-6 -mt-10 sm:-mt-12 relative z-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="flex items-end gap-4 min-w-0">
                {/* Large Persistent Avatar Photo with Signature Tier Frame */}
                <div className="relative shrink-0">
                  <div
                    className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-4 border-white overflow-hidden bg-gradient-to-br ${tierInfo.accentGradient} flex items-center justify-center transition-shadow ${tierInfo.avatarFrameClass}`}
                  >
                    {showPhotoAvatar ? (
                      <img
                        src={avatarUrl as string}
                        alt={`Ảnh đại diện của ${displayName}`}
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl sm:text-3xl font-extrabold text-[#FDE68A] uppercase">
                        {displayName.charAt(0)}
                      </span>
                    )}
                  </div>

                  {/* Upload / Change Avatar Button */}
                  <button
                    type="button"
                    disabled={uploadingAvatar}
                    onClick={() => avatarFileInputRef.current?.click()}
                    title="Đổi & lưu ảnh đại diện"
                    aria-label="Đổi ảnh đại diện"
                    className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-[#FDE68A] border-2 border-white shadow-md inline-flex items-center justify-center cursor-pointer transition-colors disabled:opacity-60"
                  >
                    {uploadingAvatar ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Camera className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <input
                    ref={avatarFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                </div>

                {/* Name + Tier Badge + Email + Join Date */}
                <div className="min-w-0 pt-2 sm:pt-0 sm:pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg sm:text-xl font-bold text-[#141A17] truncate">
                      {displayName}
                    </h2>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-bold ${tierInfo.badgeClass}`}
                    >
                      <Crown className="w-3 h-3" />
                      <span>{tierInfo.name}</span>
                    </span>

                    {isAdmin && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#991B1B] text-[#FDE68A] text-[11px] font-bold">
                        <Shield className="w-3 h-3" />
                        <span>ADMIN</span>
                      </span>
                    )}
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4A5550]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#141A17]">
                      <Mail className="w-3.5 h-3.5 text-[#991B1B] shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{provider === 'google' ? 'Google' : 'Email'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#B7791F] shrink-0" />
                      <span>Tham gia từ {formatShortDate(user.created_at)}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start sm:self-end">
                <button
                  type="button"
                  disabled={uploadingAvatar}
                  onClick={() => avatarFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D4A03E]/60 bg-[#FDF6E7] hover:bg-[#FAECD0] text-[#7C2D12] text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Camera className="w-3.5 h-3.5 text-[#991B1B]" />
                  <span>{uploadingAvatar ? 'Đang lưu ảnh...' : 'Đổi ảnh đại diện'}</span>
                </button>

                <button
                  type="button"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5DDD2] bg-[#FBF9F5] hover:bg-red-50 hover:border-red-200 hover:text-[#991B1B] text-xs font-semibold text-[#4A5550] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{signingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Account Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <nav
            aria-label="Menu trang cá nhân"
            className="rounded-2xl bg-white border border-[#E5DDD2] p-2 shadow-2xs flex lg:flex-col gap-1 overflow-x-auto no-scrollbar"
          >
            {(
              [
                { id: 'overview', label: 'Hồ sơ & Cửa hàng', icon: User },
                { id: 'activity', label: 'Hoạt động & Đơn hàng', icon: ShoppingBag },
                { id: 'security', label: 'Bảo mật & Đăng nhập', icon: ShieldCheck },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 lg:w-full text-left ${
                    active
                      ? 'bg-[#0F291E] text-[#FDE68A] shadow-xs'
                      : 'text-[#4A5550] hover:bg-[#F5EFE6] hover:text-[#141A17]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Compact Quick Stats + Signature Framed Membership Tier Card */}
          <div className={`p-[2px] rounded-[18px] ${tierInfo.frameClass}`}>
            <div
              className={`rounded-[16px] p-4 space-y-3 ${
                accountTier === 'ssvip'
                  ? 'bg-gradient-to-b from-[#0E0D0B] to-[#17130A] text-white'
                  : 'bg-[#FCF9F4] text-[#141A17]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    accountTier === 'ssvip'
                      ? 'text-[#FDE68A]'
                      : accountTier === 'svip'
                        ? 'text-[#09090B]'
                        : 'text-[#991B1B]'
                  }`}
                >
                  Hạng thành viên
                </p>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold ${tierInfo.badgeClass}`}
                >
                  <Crown className="w-3 h-3" />
                  <span>{tierInfo.shortLabel}</span>
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className={accountTier === 'ssvip' ? 'text-zinc-400' : 'text-[#5C6661]'}>
                    Khung hiển thị
                  </span>
                  <span
                    className={`font-bold ${
                      accountTier === 'ssvip'
                        ? 'text-[#FDE68A]'
                        : accountTier === 'svip'
                          ? 'text-[#09090B]'
                          : accountTier === 'pro'
                            ? 'text-[#B91C1C]'
                            : 'text-[#141A17]'
                    }`}
                  >
                    {tierInfo.frameLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={accountTier === 'ssvip' ? 'text-zinc-400' : 'text-[#5C6661]'}>
                    Quyền truy cập
                  </span>
                  <span className="font-bold">
                    {canAccessPro ? '14/14 mẫu (Mở P6 & P7)' : '12 mẫu Miễn phí'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={accountTier === 'ssvip' ? 'text-zinc-400' : 'text-[#5C6661]'}>
                    Sản phẩm đã đăng
                  </span>
                  <span className="font-bold tabular-nums">{productsCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className={accountTier === 'ssvip' ? 'text-zinc-400' : 'text-[#5C6661]'}>
                    Đơn hàng của tôi
                  </span>
                  <span className="font-bold tabular-nums">{myOrders.length}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenPaymentUpgrade(
                    accountTier === 'pro' ? 'svip' : accountTier === 'svip' ? 'ssvip' : 'pro',
                  )
                }
                className={`btn-shine w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-3 text-xs font-bold transition-colors cursor-pointer ${
                  accountTier === 'ssvip'
                    ? 'bg-gradient-to-r from-[#D4A03E] via-[#FDE68A] to-[#C6922D] text-[#09090B] hover:brightness-105'
                    : accountTier === 'svip'
                      ? 'bg-[#09090B] hover:bg-[#1C1C21] text-white border border-zinc-700'
                      : 'bg-[#B91C1C] hover:bg-[#991B1B] text-white'
                }`}
              >
                <Sparkles
                  className={`w-3.5 h-3.5 ${
                    accountTier === 'ssvip' ? 'text-[#09090B]' : 'text-[#FDE68A]'
                  }`}
                />
                <span>
                  {accountTier === 'ssvip'
                    ? 'Gia hạn gói SSVIP'
                    : accountTier === 'svip'
                      ? 'Nâng lên SSVIP'
                      : accountTier === 'pro'
                        ? 'Nâng lên SVIP / SSVIP'
                        : 'Nâng hạng Pro / SVIP / SSVIP'}
                </span>
              </button>
            </div>
          </div>
        </aside>

        {/* Right Content Panel */}
        <div className="lg:col-span-9 space-y-6">
          {/* TAB 1: PROFILE & SHOP INFO */}
          {activeTab === 'overview' && (
            <div className="rounded-2xl bg-white border border-[#E5DDD2] shadow-2xs overflow-hidden">
              <div className="px-5 sm:px-7 py-4 border-b border-[#EFE8DE] bg-[#FCF9F4]">
                <h3 className="text-base sm:text-lg font-bold text-[#141A17]">
                  Thông tin cá nhân &amp; Cửa hàng
                </h3>
                <p className="text-xs text-[#5C6661] mt-0.5">
                  Cập nhật tên hiển thị, tên shop và số Zalo để đồng bộ tự động trên Web Store.
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="p-5 sm:p-7 space-y-5">
                {saveMessage && (
                  <div
                    role="status"
                    className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium flex items-center gap-2 border ${
                      saveMessage.type === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{saveMessage.text}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#141A17] mb-1.5">
                      Email tài khoản (đã đăng nhập)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#8A837A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={user.email ?? ''}
                        readOnly
                        className="w-full rounded-xl border border-[#E5DDD2] bg-[#F6F1EA] pl-10 pr-3.5 py-2.5 text-sm text-[#4A5550] cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-fullname"
                      className="block text-xs font-bold text-[#141A17] mb-1.5"
                    >
                      Họ và tên chủ tài khoản
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#8A837A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="profile-fullname"
                        type="text"
                        value={fullNameInput}
                        onChange={(e) => setFullNameInput(e.target.value)}
                        placeholder="VD: Nguyễn Tuấn Anh"
                        className="w-full rounded-xl border border-[#D8CEBF] bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#141A17] focus:border-[#991B1B] focus:outline-none focus:ring-2 focus:ring-[#991B1B]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-shopname"
                      className="block text-xs font-bold text-[#141A17] mb-1.5"
                    >
                      Tên cửa hàng / Thương hiệu
                    </label>
                    <div className="relative">
                      <Store className="w-4 h-4 text-[#8A837A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="profile-shopname"
                        type="text"
                        value={shopNameInput}
                        onChange={(e) => setShopNameInput(e.target.value)}
                        placeholder="VD: Xưởng Sỉ An Nhiên"
                        className="w-full rounded-xl border border-[#D8CEBF] bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#141A17] focus:border-[#991B1B] focus:outline-none focus:ring-2 focus:ring-[#991B1B]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="profile-phone"
                      className="block text-xs font-bold text-[#141A17] mb-1.5"
                    >
                      Số điện thoại / Zalo nhận đơn
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#8A837A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="profile-phone"
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        placeholder="VD: 0343 758 848"
                        className="w-full rounded-xl border border-[#D8CEBF] bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#141A17] tabular-nums focus:border-[#991B1B] focus:outline-none focus:ring-2 focus:ring-[#991B1B]/20"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFE8DE]">
                  <p className="text-xs text-[#5C6661]">
                    Bấm biểu tượng máy ảnh trên ảnh đại diện để tải ảnh mới bất cứ lúc nào.
                  </p>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="btn-shine inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {savingProfile ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang lưu...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 text-[#FDE68A]" />
                        <span>Lưu thay đổi hồ sơ</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: ACTIVITY & ORDERS */}
          {activeTab === 'activity' && (
            <div className="space-y-5">
              {/* 3 Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-white border border-[#E5DDD2] p-5 shadow-2xs">
                  <p className="text-xs font-semibold text-[#5C6661]">Sản phẩm đang đăng</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#0F291E] tabular-nums">
                    {productsCount}
                  </p>
                  <button
                    type="button"
                    onClick={onOpenShopDashboard}
                    className="mt-2 text-xs font-bold text-[#991B1B] hover:underline cursor-pointer"
                  >
                    Mở quản lý sản phẩm →
                  </button>
                </div>

                <div className="rounded-2xl bg-white border border-[#E5DDD2] p-5 shadow-2xs">
                  <p className="text-xs font-semibold text-[#5C6661]">Đơn hàng / Lịch hẹn đã tạo</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#0F291E] tabular-nums">
                    {myOrders.length}
                  </p>
                  <p className="mt-2 text-[11px] text-[#5C6661]">
                    Đồng bộ từ các mẫu Pro &amp; VietQR
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-[#E5DDD2] p-5 shadow-2xs">
                  <p className="text-xs font-semibold text-[#5C6661]">Phiếu Demo gần đây</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#0F291E] tabular-nums">
                    {recentDemos.length}
                  </p>
                  <button
                    type="button"
                    onClick={onNavigateDemoForm}
                    className="mt-2 text-xs font-bold text-[#14532D] hover:underline cursor-pointer"
                  >
                    Tạo yêu cầu mẫu mới →
                  </button>
                </div>
              </div>

              {/* Orders Table */}
              <div className="rounded-2xl bg-white border border-[#E5DDD2] shadow-2xs overflow-hidden">
                <div className="px-5 py-4 border-b border-[#EFE8DE] bg-[#FCF9F4] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#991B1B]" />
                    <h3 className="text-sm sm:text-base font-bold text-[#141A17]">
                      Đơn hàng &amp; Lịch đặt gần đây của bạn
                    </h3>
                  </div>
                  {loadingActivity && <Loader2 className="w-4 h-4 animate-spin text-[#991B1B]" />}
                </div>

                {myOrders.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <p className="text-sm font-semibold text-[#141A17]">
                      Bạn chưa phát sinh đơn hàng thử nghiệm nào.
                    </p>
                    <p className="text-xs text-[#5C6661]">
                      Thử đặt hàng hoặc đặt lịch trong bất kỳ mẫu Pro nào (A1, A2, P1, P2, P3) để
                      thấy đơn đồng bộ trực tiếp về đây!
                    </p>
                    <button
                      type="button"
                      onClick={onOpenFirstDemo}
                      className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F291E] text-white text-xs font-bold cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#FDE68A]" />
                      Chạy thử đặt đơn ngay
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#EFE8DE]">
                    {myOrders.map((order) => (
                      <div
                        key={order.id}
                        className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#991B1B]">
                              #{order.order_code}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-[#FDF6E7] text-[#7C2D12] text-[10px] font-bold">
                              {order.payment_method}
                            </span>
                            <span className="text-[11px] text-[#5C6661]">
                              {formatShortDate(order.created_at)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#4A5550] truncate">
                            {order.customer_name} · {order.customer_address}
                          </p>
                        </div>
                        <span className="font-extrabold text-[#0F291E] tabular-nums shrink-0">
                          {formatVND(order.total_amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: SECURITY & SESSION */}
          {activeTab === 'security' && (
            <div className="rounded-2xl bg-white border border-[#E5DDD2] shadow-2xs overflow-hidden">
              <div className="px-5 sm:px-7 py-4 border-b border-[#EFE8DE] bg-[#FCF9F4]">
                <h3 className="text-base sm:text-lg font-bold text-[#141A17]">
                  Bảo mật tài khoản &amp; Phiên đăng nhập
                </h3>
                <p className="text-xs text-[#5C6661] mt-0.5">
                  Kiểm tra phương thức xác thực và quản lý bảo mật email của bạn.
                </p>
              </div>

              <div className="p-5 sm:p-7 space-y-5">
                {resetMessage && (
                  <div
                    role="status"
                    className={`rounded-xl px-4 py-3 text-xs sm:text-sm font-medium border ${
                      resetMessage.type === 'ok'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border-red-200 text-red-800'
                    }`}
                  >
                    {resetMessage.text}
                  </div>
                )}

                <div className="rounded-xl bg-[#FBF9F5] border border-[#E5DDD2] p-4 space-y-3 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EAE2D6]">
                    <span className="text-[#5C6661]">Địa chỉ Email xác thực</span>
                    <span className="font-bold text-[#141A17]">{user.email}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#EAE2D6]">
                    <span className="text-[#5C6661]">Phương thức đăng nhập</span>
                    <span className="font-bold text-[#0F291E]">
                      {provider === 'google' ? 'Google OAuth (1 chạm)' : 'Email & Mật khẩu'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#5C6661]">Lần đăng nhập gần nhất</span>
                    <span className="font-semibold text-[#141A17]">
                      {formatShortDate(user.last_sign_in_at)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    disabled={sendingReset}
                    onClick={handleSendPasswordReset}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#FDF6E7] border border-[#D8CEBF] text-[#141A17] text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {sendingReset ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <KeyRound className="w-4 h-4 text-[#991B1B]" />
                    )}
                    <span>Gửi email đổi mật khẩu</span>
                  </button>

                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-[#991B1B] text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{signingOut ? 'Đang đăng xuất...' : 'Đăng xuất khỏi thiết bị này'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
