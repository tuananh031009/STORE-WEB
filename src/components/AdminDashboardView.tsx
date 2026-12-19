import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Database,
  ExternalLink,
  Inbox,
  Landmark,
  Loader2,
  MessageCircle,
  RefreshCw,
  Save,
  Search,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
  Globe,
  Flame,
  Minus,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, type DemoRequestRow, type ProfileRow } from '../lib/supabase';
import {
  ACCOUNT_TIERS,
  buildVietQrImageUrl,
  deleteLocalRequest,
  detectTierFromRequestText,
  extractEmailFromNote,
  getBankConfig,
  getLocalAccountRegistry,
  getLocalRequests,
  getLocalTierOverrides,
  isAdminEmail,
  normalizeAccountTier,
  saveBankConfig,
  setLocalAccountTier,
  SUPABASE_ADMIN_SQL_SCRIPT,
  TIER_META,
  updateLocalRequestStatus,
  type AccountTier,
  type BankTransferConfig,
  type ManagedAccountRecord,
} from '../lib/tierSystem';
import { OWNER_DEMO_EMAIL, normalizeVnPhoneDigits } from '../lib/leadEmail';
import {
  saveSiteSettings,
  SUPABASE_SITE_SETTINGS_SQL,
  useSiteSettings,
  type SiteSettings,
  type ThemeMode,
} from '../config/siteConfig';

interface AdminDashboardViewProps {
  onBackHome: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

type AdminTab = 'requests' | 'accounts' | 'settings';

function formatDateTime(raw: string | undefined): string {
  if (!raw) return '—';
  try {
    return new Date(raw).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return raw;
  }
}

function getStatusMeta(status: string): { label: string; cls: string } {
  switch (status) {
    case 'pending_payment':
      return {
        label: 'Chờ xác nhận CK',
        cls: 'bg-amber-50 text-amber-900 border-amber-300',
      };
    case 'approved':
      return {
        label: 'Đã duyệt',
        cls: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      };
    case 'contacted':
      return {
        label: 'Đang liên hệ',
        cls: 'bg-blue-50 text-blue-800 border-blue-200',
      };
    case 'rejected':
      return {
        label: 'Từ chối',
        cls: 'bg-red-50 text-red-800 border-red-200',
      };
    default:
      return {
        label: 'Yêu cầu mới',
        cls: 'bg-[#FDF6E7] text-[#7C2D12] border-[#E5C687]',
      };
  }
}

export function AdminDashboardView({ onBackHome, onOpenAuth }: AdminDashboardViewProps) {
  const { user, isAdmin, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('requests');

  // Requests state
  const [requests, setRequests] = useState<DemoRequestRow[]>([]);
  const [reqSearch, setReqSearch] = useState('');
  const [reqStatusFilter, setReqStatusFilter] = useState<string>('all');

  // Accounts state
  const [accounts, setAccounts] = useState<ManagedAccountRecord[]>([]);
  const [accSearch, setAccSearch] = useState('');
  const [accTierFilter, setAccTierFilter] = useState<'all' | AccountTier>('all');

  // Loading & Mutation state
  const [loading, setLoading] = useState(false);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Settings state (Site Config + Bank VietQR + SQL)
  const { settings: liveSiteSettings } = useSiteSettings();
  const [siteForm, setSiteForm] = useState<SiteSettings>(() => liveSiteSettings);
  const [savingSiteSettings, setSavingSiteSettings] = useState(false);
  const [bankForm, setBankForm] = useState<BankTransferConfig>(() => getBankConfig());
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    setSiteForm(liveSiteSettings);
  }, [liveSiteSettings]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!user || !isAdmin) return;
    setLoading(true);

    try {
      const [reqRes, profRes] = await Promise.all([
        supabase
          .from('demo_requests')
          .select('id, shop_name, phone_zalo, industry, service_type, note, status, created_at')
          .order('created_at', { ascending: false })
          .limit(120),
        supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(150),
      ]);

      // Merge Supabase demo_requests + local mirror (dedupe by ticket code or id)
      const sbRequests = (reqRes.data as DemoRequestRow[] | null) ?? [];
      const localRequests = getLocalRequests();
      const mergedReqMap = new Map<string, DemoRequestRow>();

      for (const r of sbRequests) {
        mergedReqMap.set(r.id, r);
      }
      for (const lr of localRequests) {
        const ticketMatch = lr.note?.match(/\[Phiếu:\s*([^\]]+)\]/);
        const alreadyInSb =
          ticketMatch &&
          sbRequests.some((sb) => sb.note && sb.note.includes(ticketMatch[1]));
        if (!alreadyInSb && !mergedReqMap.has(lr.id)) {
          mergedReqMap.set(lr.id, lr);
        }
      }
      const mergedReqs = Array.from(mergedReqMap.values()).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
      setRequests(mergedReqs);

      // Merge Supabase profiles + local signed-in account registry
      const sbProfiles = (profRes.data as ProfileRow[] | null) ?? [];
      const localAccounts = getLocalAccountRegistry();
      const overrides = getLocalTierOverrides();
      const accMap = new Map<string, ManagedAccountRecord>();

      for (const p of sbProfiles) {
        const emailVal = (p.email ?? '').trim();
        const roleLower = (p.role ?? '').trim().toLowerCase();
        const resolvedTier: AccountTier =
          p.tier
            ? normalizeAccountTier(p.tier)
            : roleLower === 'pro' || roleLower === 'svip' || roleLower === 'ssvip'
              ? (roleLower as AccountTier)
              : overrides[p.id.toLowerCase()] ??
                (emailVal ? overrides[emailVal.toLowerCase()] : undefined) ??
                'free';

        accMap.set(p.id, {
          id: p.id,
          email: emailVal || (p.id === user.id ? user.email ?? '' : '—'),
          full_name: p.full_name || p.shop_name || 'Thành viên Web Store',
          shop_name: p.shop_name || p.full_name || 'Chưa cập nhật',
          phone: p.phone || '',
          avatar_url: p.avatar_url ?? null,
          tier: resolvedTier,
          is_admin: isAdminEmail(emailVal) || roleLower === 'admin' || p.id === user.id,
          provider: 'email',
          created_at: p.created_at,
          last_sign_in_at: p.updated_at || p.created_at,
          source: 'supabase',
        });
      }

      for (const la of localAccounts) {
        const existing = accMap.get(la.id);
        const overrideTier =
          overrides[la.id.toLowerCase()] ??
          (la.email ? overrides[la.email.toLowerCase()] : undefined);
        if (existing) {
          accMap.set(la.id, {
            ...existing,
            email: existing.email !== '—' ? existing.email : la.email,
            avatar_url: existing.avatar_url || la.avatar_url,
            tier: overrideTier ?? existing.tier,
            provider: la.provider,
            last_sign_in_at: la.last_sign_in_at || existing.last_sign_in_at,
          });
        } else {
          accMap.set(la.id, {
            ...la,
            tier: overrideTier ?? la.tier,
          });
        }
      }

      const mergedAccounts = Array.from(accMap.values()).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
      setAccounts(mergedAccounts);
    } catch {
      showToast('Không thể tải đầy đủ dữ liệu từ máy chủ. Đang hiển thị bản đồng bộ cục bộ.');
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin, showToast]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleAssignAccountTier = async (account: ManagedAccountRecord, nextTier: AccountTier) => {
    setMutatingId(`acc-${account.id}`);
    try {
      // 1. Update local persistent tier override immediately
      setLocalAccountTier(account.id, nextTier);
      if (account.email && account.email !== '—') {
        setLocalAccountTier(account.email, nextTier);
      }

      // 2. Attempt Supabase `profiles` update (`tier` column first, fallback to `role` for non-admin accounts)
      const { error: tierColError } = await supabase
        .from('profiles')
        .update({ tier: nextTier })
        .eq('id', account.id);

      if (tierColError && !account.is_admin) {
        await supabase
          .from('profiles')
          .update({ role: nextTier })
          .eq('id', account.id);
      }

      // 3. Update UI list immediately
      setAccounts((prev) =>
        prev.map((item) => (item.id === account.id ? { ...item, tier: nextTier } : item)),
      );

      if (user && account.id === user.id) {
        await refreshProfile();
      }

      showToast(`Đã duyệt tài khoản "${account.full_name}" thành ${TIER_META[nextTier].name}!`);
    } catch {
      showToast('Đã lưu duyệt hạng cục bộ. Hãy chạy SQL Supabase trong tab Cài đặt để đồng bộ đa thiết bị.');
    } finally {
      setMutatingId(null);
    }
  };

  const handleUpdateRequestStatus = async (
    req: DemoRequestRow,
    nextStatus: string,
    autoUpgradeTier?: AccountTier,
  ) => {
    setMutatingId(`req-${req.id}`);
    try {
      updateLocalRequestStatus(req.id, nextStatus);
      if (!req.id.startsWith('local-') && !req.id.startsWith('pay-')) {
        await supabase.from('demo_requests').update({ status: nextStatus }).eq('id', req.id);
      }

      setRequests((prev) =>
        prev.map((item) => (item.id === req.id ? { ...item, status: nextStatus } : item)),
      );

      // If approving with an automatic tier upgrade, locate matching account and upgrade it too!
      if (autoUpgradeTier) {
        const emailFromNote = extractEmailFromNote(req.note);
        const uidMatch = req.note?.match(/\[UID:\s*([^\]]+)\]/);
        const uidFromNote = uidMatch ? uidMatch[1].trim() : null;

        const matchedAcc = accounts.find(
          (a) =>
            (uidFromNote && a.id === uidFromNote) ||
            (emailFromNote && a.email.toLowerCase() === emailFromNote) ||
            (req.phone_zalo &&
              a.phone &&
              normalizeVnPhoneDigits(a.phone) === normalizeVnPhoneDigits(req.phone_zalo)),
        );

        if (matchedAcc) {
          await handleAssignAccountTier(matchedAcc, autoUpgradeTier);
        } else if (emailFromNote) {
          setLocalAccountTier(emailFromNote, autoUpgradeTier);
          showToast(
            `Đã duyệt phiếu & gán ${TIER_META[autoUpgradeTier].name} cho email ${emailFromNote}!`,
          );
        } else {
          showToast(`Đã duyệt yêu cầu của "${req.shop_name}"!`);
        }
      } else {
        showToast(`Đã cập nhật trạng thái phiếu "${req.shop_name}".`);
      }
    } finally {
      setMutatingId(null);
    }
  };

  const handleDeleteRequest = async (req: DemoRequestRow) => {
    setMutatingId(`del-${req.id}`);
    try {
      deleteLocalRequest(req.id);
      if (!req.id.startsWith('local-') && !req.id.startsWith('pay-')) {
        await supabase.from('demo_requests').delete().eq('id', req.id);
      }
      setRequests((prev) => prev.filter((item) => item.id !== req.id));
      showToast('Đã xóa yêu cầu khỏi danh sách.');
    } finally {
      setMutatingId(null);
    }
  };

  const handleSaveBankConfig = (e: FormEvent) => {
    e.preventDefault();
    saveBankConfig(bankForm);
    showToast('Đã lưu thông tin tài khoản ngân hàng & mã VietQR mới!');
  };

  const handleSaveSiteConfig = async (e?: FormEvent, overrideNext?: SiteSettings) => {
    e?.preventDefault();
    const target = overrideNext ?? siteForm;
    setSavingSiteSettings(true);
    try {
      const result = await saveSiteSettings(target);
      setSiteForm(result.settings);
      if (result.syncedToSupabase) {
        showToast('Đã lưu & đồng bộ cấu hình Website (Theme / Ưu đãi / Thương hiệu) lên Supabase!');
      } else {
        showToast(
          'Đã áp dụng cấu hình trên máy này! Chạy SQL bên dưới trong Supabase để đồng bộ mọi thiết bị.',
        );
      }
    } finally {
      setSavingSiteSettings(false);
    }
  };

  const handleToggleThemeMode = async (mode: ThemeMode) => {
    const next: SiteSettings = { ...siteForm, themeMode: mode };
    setSiteForm(next);
    await handleSaveSiteConfig(undefined, next);
  };

  const handleDecrementPromoSlot = async () => {
    const nextSlots = Math.max(0, siteForm.promo.promoRemainingSlots - 1);
    const next: SiteSettings = {
      ...siteForm,
      promo: { ...siteForm.promo, promoRemainingSlots: nextSlots },
    };
    setSiteForm(next);
    await handleSaveSiteConfig(undefined, next);
  };

  const combinedSqlScript = `${SUPABASE_ADMIN_SQL_SCRIPT}\n\n${SUPABASE_SITE_SETTINGS_SQL}`;

  const handleCopySql = () => {
    navigator.clipboard?.writeText(combinedSqlScript).catch(() => {});
    setCopiedSql(true);
    showToast('Đã sao chép trọn bộ SQL Admin + Site Settings cho Supabase.');
    window.setTimeout(() => setCopiedSql(false), 2200);
  };

  // Filtered lists
  const filteredRequests = useMemo(() => {
    const q = reqSearch.trim().toLowerCase();
    return requests.filter((r) => {
      const matchStatus = reqStatusFilter === 'all' || r.status === reqStatusFilter;
      if (!matchStatus) return false;
      if (!q) return true;
      return (
        r.shop_name.toLowerCase().includes(q) ||
        r.phone_zalo.toLowerCase().includes(q) ||
        r.service_type.toLowerCase().includes(q) ||
        (r.note ?? '').toLowerCase().includes(q)
      );
    });
  }, [requests, reqSearch, reqStatusFilter]);

  const filteredAccounts = useMemo(() => {
    const q = accSearch.trim().toLowerCase();
    return accounts.filter((a) => {
      const matchTier = accTierFilter === 'all' || a.tier === accTierFilter;
      if (!matchTier) return false;
      if (!q) return true;
      return (
        a.full_name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.shop_name.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q)
      );
    });
  }, [accounts, accSearch, accTierFilter]);

  // KPIs
  const paidAccountsCount = accounts.filter((a) => a.tier !== 'free').length;
  const pendingRequestsCount = requests.filter(
    (r) => r.status === 'new' || r.status === 'pending_payment',
  ).length;

  // Access Gate: Not logged in
  if (!user) {
    return (
      <section className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#4A5550] hover:text-[#141A17] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại trang chủ
        </button>

        <div className="rounded-3xl bg-white border border-[#E5DDD2] p-8 sm:p-10 text-center space-y-4">
          <span className="w-14 h-14 rounded-2xl bg-[#FEF2F2] border border-[#991B1B]/25 text-[#991B1B] inline-flex items-center justify-center mx-auto">
            <Shield className="w-7 h-7" />
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-[#141A17]">
            Đăng nhập tài khoản Quản trị viên (Admin)
          </h1>
          <p className="text-sm text-[#4A5550] leading-relaxed">
            Vui lòng đăng nhập bằng email quản trị{' '}
            <strong className="font-mono text-[#141A17]">{OWNER_DEMO_EMAIL}</strong> để xem danh sách
            tài khoản, quản lý yêu cầu thanh toán và duyệt hạng Pro / SVIP / SSVIP.
          </p>
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="btn-shine px-6 py-3 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-sm font-bold cursor-pointer"
          >
            Đăng nhập Admin ngay
          </button>
        </div>
      </section>
    );
  }

  // Access Gate: Logged in but not Admin
  if (!isAdmin) {
    return (
      <section className="py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-2xl mx-auto">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#4A5550] hover:text-[#141A17] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại trang chủ
        </button>

        <div className="rounded-3xl bg-white border border-red-200 p-8 sm:p-10 text-center space-y-4">
          <span className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 text-[#991B1B] inline-flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </span>
          <h1 className="text-xl font-bold text-[#141A17]">
            Tài khoản của bạn chưa có quyền Quản trị viên
          </h1>
          <p className="text-sm text-[#4A5550] leading-relaxed">
            Bạn đang đăng nhập bằng <strong className="text-[#141A17]">{user.email}</strong>. Trang
            Admin chỉ dành cho tài khoản quản trị (<span className="font-mono">{OWNER_DEMO_EMAIL}</span>).
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="px-6 py-2.5 rounded-xl bg-[#0F291E] text-white text-sm font-semibold cursor-pointer"
          >
            Quay về trang chủ Web Store
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-6 sm:py-9 pb-24 px-3.5 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#0F291E] text-[#FDE68A] border border-[#D4A03E]/50 shadow-xl text-xs sm:text-sm font-semibold flex items-center gap-2 animate-panel-enter"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Bar: Breadcrumb + Refresh + Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#F5EFE6] border border-[#E5DDD2] text-xs font-semibold text-[#141A17] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#991B1B]" />
            <span>Trang chủ</span>
          </button>
          <div>
            <p className="text-[11px] font-semibold text-[#5C6661]">
              Web Store / Quản trị hệ thống
            </p>
            <h1 className="text-lg sm:text-2xl font-bold text-[#141A17] flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#991B1B]" />
              <span>Trang Quản Trị Admin</span>
            </h1>
          </div>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void loadAdminData()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#FDE68A] ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Đang tải...' : 'Làm mới dữ liệu'}</span>
        </button>
      </div>

      {/* 4 Clean Flat Tabular KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white border border-[#E5DDD2] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5C6661]">Tài khoản đã đăng nhập</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#141A17] tabular-nums">
            {accounts.length}
          </p>
          <p className="mt-1 text-[11px] text-[#5C6661]">Hồ sơ đồng bộ trên hệ thống</p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5DDD2] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5C6661]">Tài khoản Pro / SVIP / SSVIP</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#991B1B] tabular-nums">
            {paidAccountsCount}
          </p>
          <p className="mt-1 text-[11px] text-[#5C6661]">Đã mở khóa mẫu P6 &amp; P7</p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5DDD2] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5C6661]">Yêu cầu chờ duyệt</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-amber-700 tabular-nums">
            {pendingRequestsCount}
          </p>
          <p className="mt-1 text-[11px] text-[#5C6661]">Đơn mới &amp; chuyển khoản VietQR</p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E5DDD2] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#5C6661]">Tổng phiếu yêu cầu</p>
          <p className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#0F291E] tabular-nums">
            {requests.length}
          </p>
          <p className="mt-1 text-[11px] text-[#5C6661]">Demo &amp; yêu cầu nâng hạng</p>
        </div>
      </div>

      {/* Main Segmented Workspace Tabs */}
      <div className="rounded-2xl bg-white border border-[#E5DDD2] overflow-hidden">
        <div className="px-4 sm:px-6 py-3 bg-[#FCF9F4] border-b border-[#EFE8DE] flex items-center gap-2 overflow-x-auto no-scrollbar">
          {(
            [
              {
                id: 'requests',
                label: `Quản lý Yêu cầu (${requests.length})`,
                icon: Inbox,
              },
              {
                id: 'accounts',
                label: `Tài khoản & Duyệt Hạng (${accounts.length})`,
                icon: Users,
              },
              {
                id: 'settings',
                label: 'Ngân hàng VietQR & SQL',
                icon: Database,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#0F291E] text-[#FDE68A]'
                    : 'text-[#4A5550] hover:bg-[#F5EFE6] hover:text-[#141A17]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* =============================================================== */}
        {/* TAB 1: QUẢN LÝ YÊU CẦU & DUYỆT THANH TOÁN                       */}
        {/* =============================================================== */}
        {activeTab === 'requests' && (
          <div className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#8A837A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={reqSearch}
                  onChange={(e) => setReqSearch(e.target.value)}
                  placeholder="Tìm theo tên shop, SĐT Zalo, email, mã phiếu..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#D8CEBF] text-xs sm:text-sm text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#991B1B]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  { id: 'all', label: 'Tất cả' },
                  { id: 'pending_payment', label: 'Chờ xác nhận CK' },
                  { id: 'new', label: 'Mới' },
                  { id: 'approved', label: 'Đã duyệt' },
                  { id: 'rejected', label: 'Từ chối' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setReqStatusFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer border transition-colors ${
                      reqStatusFilter === f.id
                        ? 'bg-[#FDF6E7] text-[#991B1B] border-[#D4A03E]'
                        : 'bg-white text-[#4A5550] border-[#E5DDD2] hover:bg-[#FBF9F5]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredRequests.length === 0 ? (
              <div className="py-12 text-center space-y-2 border border-dashed border-[#E5DDD2] rounded-2xl">
                <p className="text-sm font-bold text-[#141A17]">
                  Chưa có yêu cầu nào khớp bộ lọc.
                </p>
                <p className="text-xs text-[#5C6661]">
                  Khi khách gửi form nhận Demo hoặc xác nhận chuyển khoản nâng hạng Pro/SVIP/SSVIP,
                  phiếu sẽ tự động hiện ngay tại đây.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#EFE8DE] border border-[#E5DDD2] rounded-2xl overflow-hidden">
                {filteredRequests.map((req) => {
                  const statusMeta = getStatusMeta(req.status);
                  const detectedTier = detectTierFromRequestText(req.service_type, req.note);
                  const extractedEmail = extractEmailFromNote(req.note);
                  const cleanZaloDigits = normalizeVnPhoneDigits(req.phone_zalo);
                  const isBusy = mutatingId === `req-${req.id}` || mutatingId === `del-${req.id}`;

                  return (
                    <div
                      key={req.id}
                      className="p-4 sm:p-5 bg-white hover:bg-[#FCF9F4]/60 transition-colors flex flex-col lg:flex-row lg:items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm sm:text-base font-bold text-[#141A17]">
                            {req.shop_name}
                          </h3>
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${statusMeta.cls}`}
                          >
                            {statusMeta.label}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${TIER_META[detectedTier].badgeClass}`}
                          >
                            {TIER_META[detectedTier].name}
                          </span>
                          <span className="text-[11px] text-[#5C6661] tabular-nums">
                            {formatDateTime(req.created_at)}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4A5550]">
                          <span>
                            Zalo/SĐT:{' '}
                            <strong className="font-mono text-[#141A17] tabular-nums">
                              {req.phone_zalo}
                            </strong>
                          </span>
                          {extractedEmail && (
                            <span>
                              Email: <strong className="text-[#141A17]">{extractedEmail}</strong>
                            </span>
                          )}
                          <span>
                            Gói: <strong className="text-[#991B1B]">{req.service_type}</strong>
                          </span>
                        </div>

                        {req.note && (
                          <p className="text-xs text-[#4A5550] bg-[#FBF9F5] border border-[#EFE8DE] rounded-xl px-3 py-2 leading-relaxed break-words">
                            {req.note}
                          </p>
                        )}
                      </div>

                      {/* Admin Quick Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {req.status !== 'approved' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              void handleUpdateRequestStatus(
                                req,
                                'approved',
                                detectedTier !== 'free' ? detectedTier : 'pro',
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-[#FDE68A] text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {isBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Crown className="w-3.5 h-3.5" />
                            )}
                            <span>
                              Duyệt &amp; lên{' '}
                              {TIER_META[detectedTier !== 'free' ? detectedTier : 'pro'].shortLabel}
                            </span>
                          </button>
                        )}

                        <select
                          aria-label="Đổi trạng thái phiếu"
                          value={req.status}
                          disabled={isBusy}
                          onChange={(e) => void handleUpdateRequestStatus(req, e.target.value)}
                          className="px-2.5 py-2 rounded-xl border border-[#D8CEBF] bg-white text-xs font-semibold text-[#141A17] cursor-pointer"
                        >
                          <option value="new">Yêu cầu mới</option>
                          <option value="pending_payment">Chờ xác nhận CK</option>
                          <option value="contacted">Đang liên hệ</option>
                          <option value="approved">Đã duyệt</option>
                          <option value="rejected">Từ chối</option>
                        </select>

                        {cleanZaloDigits.length >= 9 && (
                          <a
                            href={`https://zalo.me/${cleanZaloDigits}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0068FF] text-xs font-bold"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Zalo</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDeleteRequest(req)}
                          title="Xóa phiếu"
                          aria-label="Xóa yêu cầu"
                          className="p-2 rounded-xl bg-white hover:bg-red-50 border border-[#E5DDD2] hover:border-red-200 text-[#5C6661] hover:text-[#991B1B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 2: DANH SÁCH TÀI KHOẢN & DUYỆT HẠNG PRO / SVIP / SSVIP      */}
        {/* =============================================================== */}
        {activeTab === 'accounts' && (
          <div className="p-4 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#8A837A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={accSearch}
                  onChange={(e) => setAccSearch(e.target.value)}
                  placeholder="Tìm tài khoản theo email, họ tên, tên shop, SĐT..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#D8CEBF] text-xs sm:text-sm text-[#141A17] focus:outline-none focus:ring-2 focus:ring-[#991B1B]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(['all', 'free', 'pro', 'svip', 'ssvip'] as const).map((tierKey) => (
                  <button
                    key={tierKey}
                    type="button"
                    onClick={() => setAccTierFilter(tierKey)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer border transition-colors ${
                      accTierFilter === tierKey
                        ? 'bg-[#0F291E] text-[#FDE68A] border-[#0F291E]'
                        : 'bg-white text-[#4A5550] border-[#E5DDD2] hover:bg-[#FBF9F5]'
                    }`}
                  >
                    {tierKey === 'all' ? 'Tất cả hạng' : TIER_META[tierKey].shortLabel}
                  </button>
                ))}
              </div>
            </div>

            {filteredAccounts.length === 0 ? (
              <div className="py-12 text-center border border-dashed border-[#E5DDD2] rounded-2xl">
                <p className="text-sm font-bold text-[#141A17]">
                  Chưa tìm thấy tài khoản nào khớp bộ lọc.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-[#E5DDD2] rounded-2xl">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead>
                    <tr className="bg-[#FCF9F4] border-b border-[#EFE8DE] text-[11px] font-bold text-[#5C6661] uppercase tracking-wider">
                      <th className="py-3 px-4">Tài khoản</th>
                      <th className="py-3 px-4">Cửa hàng / Zalo</th>
                      <th className="py-3 px-4">Hạng hiện tại</th>
                      <th className="py-3 px-4">Ngày tham gia</th>
                      <th className="py-3 px-4 text-right">Duyệt hạng nhanh (Free / Pro / SVIP / SSVIP)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE8DE] text-xs sm:text-sm">
                    {filteredAccounts.map((acc) => {
                      const info = TIER_META[acc.tier];
                      const isBusy = mutatingId === `acc-${acc.id}`;
                      return (
                        <tr
                          key={acc.id}
                          className="bg-white hover:bg-[#FCF9F4]/60 transition-colors"
                        >
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-9 h-9 rounded-xl bg-gradient-to-br ${info.accentGradient} text-[#FDE68A] font-bold text-xs inline-flex items-center justify-center uppercase shrink-0 overflow-hidden ${info.avatarFrameClass}`}
                              >
                                {acc.avatar_url ? (
                                  <img
                                    src={acc.avatar_url}
                                    alt={acc.full_name}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  acc.full_name.charAt(0)
                                )}
                              </span>
                              <div className="min-w-0">
                                <p className="font-bold text-[#141A17] truncate flex items-center gap-1.5">
                                  <span>{acc.full_name}</span>
                                  {acc.is_admin && (
                                    <span className="px-1.5 py-0.5 rounded bg-[#991B1B] text-[#FDE68A] text-[10px] font-extrabold">
                                      ADMIN
                                    </span>
                                  )}
                                </p>
                                <p className="text-xs text-[#5C6661] truncate">{acc.email}</p>
                              </div>
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#141A17] text-xs">{acc.shop_name}</p>
                            <p className="text-[11px] text-[#5C6661] font-mono tabular-nums">
                              {acc.phone || 'Chưa có SĐT'}
                            </p>
                          </td>

                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-xs font-bold ${info.badgeClass}`}
                            >
                              <Crown className="w-3 h-3" />
                              <span>{info.name}</span>
                            </span>
                          </td>

                          <td className="py-3.5 px-4 text-xs text-[#5C6661] tabular-nums">
                            {formatDateTime(acc.created_at)}
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F5EFE6] border border-[#E5DDD2]">
                              {ACCOUNT_TIERS.map((tierOption) => {
                                const selected = acc.tier === tierOption;
                                return (
                                  <button
                                    key={tierOption}
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleAssignAccountTier(acc, tierOption)}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer disabled:opacity-50 ${
                                      selected
                                        ? tierOption === 'ssvip'
                                          ? 'bg-gradient-to-r from-[#09090B] via-[#261D0B] to-[#09090B] text-[#FDE68A] border border-[#D4A03E] shadow-2xs'
                                          : tierOption === 'svip'
                                            ? 'bg-[#09090B] text-white border border-zinc-700 shadow-2xs'
                                            : tierOption === 'pro'
                                              ? 'bg-[#DC2626] text-white shadow-2xs'
                                              : 'bg-emerald-700 text-white shadow-2xs'
                                        : 'text-[#4A5550] hover:bg-white hover:text-[#141A17]'
                                    }`}
                                  >
                                    {TIER_META[tierOption].shortLabel}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* =============================================================== */}
        {/* TAB 3: CÀI ĐẶT NGÂN HÀNG VIETQR & ĐỒNG BỘ SQL SUPABASE          */}
        {/* =============================================================== */}
        {activeTab === 'settings' && (
          <div className="p-4 sm:p-6 space-y-6">
            {/* TOP FULL-WIDTH CARD: Site Mode (Evergreen/Christmas), Founding Shop Slots & Brand Config */}
            <form
              onSubmit={(e) => void handleSaveSiteConfig(e)}
              className="rounded-2xl bg-[#FCF9F4] border border-[#E5DDD2] p-5 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5DDD2]">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-[#991B1B]" />
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#141A17]">
                      Cấu hình Giao diện Mùa vụ (Evergreen), Ưu đãi Mở bán &amp; Tên miền Thương hiệu
                    </h3>
                    <p className="text-xs text-[#5C6661]">
                      Đổi 1 chạm ở đây sẽ cập nhật đồng bộ toàn bộ Header, Hero, Footer, Bảng giá,
                      Form và Modal thanh toán.
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingSiteSettings}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {savingSiteSettings ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FDE68A]" />
                  ) : (
                    <Save className="w-3.5 h-3.5 text-[#FDE68A]" />
                  )}
                  <span>Lưu cấu hình toàn Web</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* 1. Theme Mode 1-Click Switch */}
                <div className="lg:col-span-4 rounded-xl bg-white border border-[#E5DDD2] p-4 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-[0.08em] text-[#0F291E]">
                    1. Chế độ giao diện toàn trang
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      disabled={savingSiteSettings}
                      onClick={() => void handleToggleThemeMode('evergreen')}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                        siteForm.themeMode === 'evergreen'
                          ? 'bg-[#0F291E] text-white border-[#0F291E] shadow-xs'
                          : 'bg-[#FCF9F4] text-[#2A332E] border-[#E5DDD2] hover:border-[#0F291E]/40'
                      }`}
                    >
                      <div className="font-bold flex items-center justify-between gap-2">
                        <span>Evergreen (Chuyên nghiệp quanh năm)</span>
                        {siteForm.themeMode === 'evergreen' && (
                          <span className="px-1.5 py-0.5 rounded bg-[#D4A03E] text-[#0F291E] text-[10px] font-extrabold">
                            Đang bật
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-1 text-[11px] leading-relaxed ${
                          siteForm.themeMode === 'evergreen' ? 'text-white/75' : 'text-[#5C6661]'
                        }`}
                      >
                        Tắt tuyết rơi, ẩn cây thông &amp; dây đèn LED, dùng viền champagne tối giản
                        chuẩn SaaS B2B.
                      </p>
                    </button>

                    <button
                      type="button"
                      disabled={savingSiteSettings}
                      onClick={() => void handleToggleThemeMode('christmas_2026')}
                      className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                        siteForm.themeMode === 'christmas_2026'
                          ? 'bg-[#991B1B] text-white border-[#991B1B] shadow-xs'
                          : 'bg-[#FCF9F4] text-[#2A332E] border-[#E5DDD2] hover:border-[#991B1B]/40'
                      }`}
                    >
                      <div className="font-bold flex items-center justify-between gap-2">
                        <span>Christmas 2026 (Mùa lễ hội)</span>
                        {siteForm.themeMode === 'christmas_2026' && (
                          <span className="px-1.5 py-0.5 rounded bg-[#FDE68A] text-[#7F1D1D] text-[10px] font-extrabold">
                            Đang bật
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-1 text-[11px] leading-relaxed ${
                          siteForm.themeMode === 'christmas_2026'
                            ? 'text-white/80'
                            : 'text-[#5C6661]'
                        }`}
                      >
                        Bật hiệu ứng tuyết rơi, Bé Pet Cây Thông &amp; dây đèn trang trí trên trang
                        chủ (trang AI Chatbot vẫn luôn giữ B2B sạch).
                      </p>
                    </button>
                  </div>
                </div>

                {/* 2. Founding Shop Promo Counter */}
                <div className="lg:col-span-4 rounded-xl bg-white border border-[#E5DDD2] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#991B1B]">
                      <Flame className="w-3.5 h-3.5" />
                      <span>2. Suất Founding Shop (50k)</span>
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#141A17] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={siteForm.promo.promoEnabled}
                        onChange={(e) =>
                          setSiteForm((prev) => ({
                            ...prev,
                            promo: { ...prev.promo, promoEnabled: e.target.checked },
                          }))
                        }
                        className="rounded border-[#D8CEBF] accent-[#991B1B]"
                      />
                      <span>Bật ưu đãi</span>
                    </label>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div>
                      <label className="block font-semibold text-[#4A5550] mb-1">
                        Suất còn lại
                      </label>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={0}
                          max={siteForm.promo.promoTotalSlots}
                          value={siteForm.promo.promoRemainingSlots}
                          onChange={(e) =>
                            setSiteForm((prev) => ({
                              ...prev,
                              promo: {
                                ...prev.promo,
                                promoRemainingSlots: Math.max(0, Number(e.target.value) || 0),
                              },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#D8CEBF] bg-white text-sm font-mono font-bold tabular-nums"
                        />
                        <button
                          type="button"
                          disabled={savingSiteSettings || siteForm.promo.promoRemainingSlots <= 0}
                          onClick={() => void handleDecrementPromoSlot()}
                          title="Trừ ngay 1 suất khi chốt khách"
                          className="px-2.5 py-2 rounded-lg bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] text-[#991B1B] text-xs font-bold inline-flex items-center gap-0.5 cursor-pointer disabled:opacity-40 shrink-0"
                        >
                          <Minus className="w-3 h-3" />
                          <span>1</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-[#4A5550] mb-1">Tổng suất</label>
                      <input
                        type="number"
                        min={1}
                        max={500}
                        value={siteForm.promo.promoTotalSlots}
                        onChange={(e) =>
                          setSiteForm((prev) => ({
                            ...prev,
                            promo: {
                              ...prev.promo,
                              promoTotalSlots: Math.max(1, Number(e.target.value) || 10),
                            },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#D8CEBF] bg-white text-sm font-mono tabular-nums"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-[#4A5550] mb-1">
                        Giá ưu đãi (đ)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={siteForm.promo.promoPrice}
                        onChange={(e) =>
                          setSiteForm((prev) => ({
                            ...prev,
                            promo: {
                              ...prev.promo,
                              promoPrice: Math.max(0, Number(e.target.value) || 0),
                            },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#D8CEBF] bg-white text-xs font-mono tabular-nums"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-[#4A5550] mb-1">
                        Giá gốc Pro (đ)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={1000}
                        value={siteForm.promo.regularProPrice}
                        onChange={(e) =>
                          setSiteForm((prev) => ({
                            ...prev,
                            promo: {
                              ...prev.promo,
                              regularProPrice: Math.max(0, Number(e.target.value) || 0),
                            },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#D8CEBF] bg-white text-xs font-mono tabular-nums"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-[#5C6661] leading-relaxed">
                    Khi số suất còn lại về <strong>0</strong> hoặc tắt ưu đãi, toàn bộ banner và
                    modal thanh toán sẽ tự chuyển về giá chuẩn{' '}
                    {siteForm.promo.regularProPrice.toLocaleString('vi-VN')}đ/tháng.
                  </p>
                </div>

                {/* 3. Centralized Brand / Domain Variables */}
                <div className="lg:col-span-4 rounded-xl bg-white border border-[#E5DDD2] p-4 space-y-2.5 text-xs">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-[#0F291E]">
                    <Globe className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>3. Tên miền &amp; Thương hiệu</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <div>
                      <label className="block font-semibold text-[#4A5550] mb-0.5">
                        Tên miền hiển thị (thay .vercel.app)
                      </label>
                      <input
                        type="text"
                        value={siteForm.brand.domainDisplay}
                        onChange={(e) =>
                          setSiteForm((prev) => ({
                            ...prev,
                            brand: { ...prev.brand, domainDisplay: e.target.value },
                          }))
                        }
                        placeholder="webstore.vn"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#D8CEBF] bg-white text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#4A5550] mb-0.5">
                        Email hỗ trợ / nhận phiếu
                      </label>
                      <input
                        type="email"
                        value={siteForm.brand.supportEmail}
                        onChange={(e) =>
                          setSiteForm((prev) => ({
                            ...prev,
                            brand: { ...prev.brand, supportEmail: e.target.value },
                          }))
                        }
                        placeholder="support@webstore.vn"
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#D8CEBF] bg-white text-xs font-mono"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-semibold text-[#4A5550] mb-0.5">
                          Hotline / Zalo
                        </label>
                        <input
                          type="text"
                          value={siteForm.brand.hotlineDisplay}
                          onChange={(e) =>
                            setSiteForm((prev) => ({
                              ...prev,
                              brand: { ...prev.brand, hotlineDisplay: e.target.value },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#D8CEBF] bg-white text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold text-[#4A5550] mb-0.5">
                          Đuôi link phụ
                        </label>
                        <input
                          type="text"
                          value={siteForm.brand.subdomainSuffix}
                          onChange={(e) =>
                            setSiteForm((prev) => ({
                              ...prev,
                              brand: { ...prev.brand, subdomainSuffix: e.target.value },
                            }))
                          }
                          className="w-full px-2.5 py-1.5 rounded-lg border border-[#D8CEBF] bg-white text-xs font-mono"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold text-[#4A5550] mb-0.5">
                        Link Zalo OA / Zalo cá nhân
                      </label>
                      <input
                        type="url"
                        value={siteForm.brand.zaloUrl}
                        onChange={(e) =>
                          setSiteForm((prev) => ({
                            ...prev,
                            brand: { ...prev.brand, zaloUrl: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-lg border border-[#D8CEBF] bg-white text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </form>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Editable Bank Transfer Info for Direct Web Payment */}
              <form
                onSubmit={handleSaveBankConfig}
                className="lg:col-span-6 rounded-2xl bg-[#FCF9F4] border border-[#E5DDD2] p-5 space-y-4"
              >
                <div className="flex items-center gap-2.5">
                  <Landmark className="w-5 h-5 text-[#991B1B]" />
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#141A17]">
                      Tài khoản Ngân hàng nhận chuyển khoản VietQR
                    </h3>
                    <p className="text-xs text-[#5C6661]">
                      Hiển thị trực tiếp khi khách chọn Cách 2 (Chuyển khoản trên Web).
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-[#141A17] mb-1">
                      Mã ngân hàng VietQR (VD: MB, VCB, TCB, ACB)
                    </label>
                    <input
                      type="text"
                      value={bankForm.bankCode}
                      onChange={(e) =>
                        setBankForm((prev) => ({ ...prev, bankCode: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#D8CEBF] bg-white text-sm font-mono uppercase"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#141A17] mb-1">
                      Tên ngân hàng hiển thị
                    </label>
                    <input
                      type="text"
                      value={bankForm.bankName}
                      onChange={(e) =>
                        setBankForm((prev) => ({ ...prev, bankName: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#D8CEBF] bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#141A17] mb-1">Số tài khoản</label>
                    <input
                      type="text"
                      value={bankForm.accountNumber}
                      onChange={(e) =>
                        setBankForm((prev) => ({ ...prev, accountNumber: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#D8CEBF] bg-white text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#141A17] mb-1">Tên chủ tài khoản</label>
                    <input
                      type="text"
                      value={bankForm.accountHolder}
                      onChange={(e) =>
                        setBankForm((prev) => ({ ...prev, accountHolder: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#D8CEBF] bg-white text-sm uppercase"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-4 pt-1">
                  <img
                    src={buildVietQrImageUrl(bankForm, 149000, 'WS PRO DEMO')}
                    alt="Xem trước mã VietQR"
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 rounded-xl border border-[#E5DDD2] bg-white object-contain p-1 shrink-0"
                  />
                  <div className="space-y-2 flex-1">
                    <p className="text-xs text-[#4A5550]">
                      Mã QR mẫu tự động cập nhật theo thông tin bạn nhập. Bấm Lưu để áp dụng ngay
                      cho cổng thanh toán trên Web.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs font-bold cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5 text-[#FDE68A]" />
                      <span>Lưu cấu hình ngân hàng</span>
                    </button>
                  </div>
                </div>
              </form>

              {/* Right: 1-Click Supabase SQL Helper for Full Cross-Device Sync */}
              <div className="lg:col-span-6 rounded-2xl bg-[#FCF9F4] border border-[#E5DDD2] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Database className="w-5 h-5 text-[#0F291E]" />
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-[#141A17]">
                        SQL đồng bộ đa thiết bị trên Supabase
                      </h3>
                      <p className="text-xs text-[#5C6661]">
                        Chạy 1 lần trong Supabase SQL Editor để tạo bảng site_settings, cột hạng
                        &amp; RPC rate-limit.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F291E] text-[#FDE68A] text-xs font-bold cursor-pointer shrink-0"
                  >
                    {copiedSql ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedSql ? 'Đã chép' : 'Chép SQL'}</span>
                  </button>
                </div>

                <pre className="rounded-xl bg-[#0C2219] text-[#FBF9F5] p-3.5 text-[11px] font-mono overflow-x-auto max-h-64 preview-scroll leading-relaxed">
                  {combinedSqlScript}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
