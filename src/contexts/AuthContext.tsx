import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, translateAuthError, type ProfileRow } from '../lib/supabase';
import {
  canAccessProTemplates,
  getCachedUserAvatar,
  getLocalAccountTier,
  isAdminEmail,
  normalizeAccountTier,
  saveCachedUserAvatar,
  syncLocalAccountRecord,
  type AccountTier,
} from '../lib/tierSystem';

export interface SignUpPayload {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  shopName: string;
}

export interface AuthActionResult {
  error: string | null;
  requiresEmailConfirmation?: boolean;
}

export interface UpdateProfilePayload {
  fullName: string;
  phone: string;
  shopName: string;
  avatarUrl?: string;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: ProfileRow | null;
  loading: boolean;
  displayName: string;
  shopName: string;
  avatarUrl: string | null;
  provider: 'google' | 'email';
  accountTier: AccountTier;
  isAdmin: boolean;
  canAccessPro: boolean;
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (payload: SignUpPayload) => Promise<AuthActionResult>;
  signInWithGoogle: () => Promise<AuthActionResult>;
  resetPassword: (email: string) => Promise<AuthActionResult>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function extractTierFromProfile(
  profile: ProfileRow | null,
  user: User | null,
): AccountTier {
  // 1. Explicit `tier` column on profiles table
  if (profile?.tier) {
    return normalizeAccountTier(profile.tier);
  }
  // 2. Fallback: `role` column if admin stored pro/svip/ssvip there
  const roleVal = (profile?.role ?? '').trim().toLowerCase();
  if (roleVal === 'pro' || roleVal === 'svip' || roleVal === 'ssvip') {
    return roleVal;
  }
  // 3. Local tier override (instant cross-panel sync after Admin approval)
  const localOverride = getLocalAccountTier(user?.id, user?.email);
  if (localOverride) {
    return localOverride;
  }
  // 4. Auth user_metadata fallback
  const metaTier = (user?.user_metadata as { account_tier?: string } | undefined)?.account_tier;
  if (metaTier) {
    return normalizeAccountTier(metaTier);
  }
  return 'free';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [cachedAvatar, setCachedAvatar] = useState<string | null>(null);
  const [tierSyncTick, setTierSyncTick] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (activeUser: User) => {
    const userId = activeUser.id;
    setCachedAvatar(getCachedUserAvatar(userId));

    let loadedProfile: ProfileRow | null = null;
    try {
      // Try reading extended columns first (`email`, `avatar_url`, `tier`)
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (!error && data) {
        loadedProfile = data as ProfileRow;
        setProfile(loadedProfile);
        if (loadedProfile.avatar_url) {
          saveCachedUserAvatar(userId, loadedProfile.avatar_url);
          setCachedAvatar(loadedProfile.avatar_url);
        }
      } else {
        setProfile(null);
      }
    } catch {
      setProfile(null);
    }

    // Ensure every logged-in account is recorded in `profiles` & local registry for Admin visibility
    const meta = (activeUser.user_metadata ?? {}) as {
      full_name?: string;
      name?: string;
      phone?: string;
      shop_name?: string;
      custom_avatar_url?: string;
      avatar_url?: string;
      picture?: string;
    };
    const resolvedFullName =
      loadedProfile?.full_name || meta.full_name || meta.name || activeUser.email?.split('@')[0] || 'Thành viên';
    const resolvedShopName = loadedProfile?.shop_name || meta.shop_name || resolvedFullName;
    const resolvedPhone = loadedProfile?.phone || meta.phone || '';
    const resolvedAvatar =
      loadedProfile?.avatar_url ||
      meta.custom_avatar_url ||
      getCachedUserAvatar(userId) ||
      meta.avatar_url ||
      meta.picture ||
      null;
    const resolvedTier = extractTierFromProfile(loadedProfile, activeUser);
    const adminFlag =
      isAdminEmail(activeUser.email) || (loadedProfile?.role ?? '').toLowerCase() === 'admin';

    syncLocalAccountRecord({
      id: userId,
      email: activeUser.email ?? '',
      full_name: resolvedFullName,
      shop_name: resolvedShopName,
      phone: resolvedPhone,
      avatar_url: resolvedAvatar,
      tier: resolvedTier,
      is_admin: adminFlag,
      provider: activeUser.app_metadata?.provider === 'google' ? 'google' : 'email',
      created_at: loadedProfile?.created_at || activeUser.created_at || new Date().toISOString(),
      last_sign_in_at: activeUser.last_sign_in_at || new Date().toISOString(),
      source: 'supabase',
    });

    // If profile row doesn't exist yet in Supabase, gently upsert it so Admin sees the account
    if (!loadedProfile) {
      try {
        const extendedPayload: Record<string, unknown> = {
          id: userId,
          full_name: resolvedFullName,
          phone: resolvedPhone || null,
          shop_name: resolvedShopName,
          email: activeUser.email ?? null,
          avatar_url: resolvedAvatar,
          tier: resolvedTier,
        };
        const { error: extErr } = await supabase
          .from('profiles')
          .upsert(extendedPayload, { onConflict: 'id' });

        if (extErr) {
          // Fallback to base schema columns if extended columns aren't migrated yet
          await supabase.from('profiles').upsert(
            {
              id: userId,
              full_name: resolvedFullName,
              phone: resolvedPhone || null,
              shop_name: resolvedShopName,
            },
            { onConflict: 'id' },
          );
        }
      } catch {
        // Ignore silent sync failure
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const initSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        const activeSession = data.session ?? null;
        setSession(activeSession);
        setUser(activeSession?.user ?? null);
        if (activeSession?.user) {
          void loadProfile(activeSession.user);
        }
      } catch {
        if (!mounted) return;
        setSession(null);
        setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        void loadProfile(nextSession.user);
      } else {
        setProfile(null);
        setCachedAvatar(null);
      }
      setLoading(false);
    });

    // Listen for live storage updates when Admin approves a tier
    const onStorage = () => setTierSyncTick((t) => t + 1);
    window.addEventListener('storage', onStorage);

    return () => {
      mounted = false;
      subscription.unsubscribe();
      window.removeEventListener('storage', onStorage);
    };
  }, [loadProfile]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        return { error: translateAuthError(error.message) };
      }
      return { error: null };
    },
    [],
  );

  const signUpWithEmail = useCallback(
    async ({
      email,
      password,
      fullName,
      phone,
      shopName,
    }: SignUpPayload): Promise<AuthActionResult> => {
      const cleanFullName = fullName.trim();
      const cleanPhone = phone.trim();
      const cleanShopName = shopName.trim() || cleanFullName;

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: cleanFullName,
            phone: cleanPhone,
            shop_name: cleanShopName,
            account_tier: 'free',
          },
        },
      });

      if (error) {
        return { error: translateAuthError(error.message) };
      }

      const requiresEmailConfirmation = Boolean(data.user && !data.session);
      return { error: null, requiresEmailConfirmation };
    },
    [],
  );

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
        skipBrowserRedirect: true,
      },
    });

    if (error || !data?.url) {
      return { error: translateAuthError(error?.message) };
    }

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 5000);
      const res = await fetch(data.url, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);

      if (res.type !== 'opaqueredirect' && res.status >= 400) {
        let errMsg = '';
        try {
          const payload = (await res.json()) as { msg?: string; error_description?: string };
          errMsg = payload.msg || payload.error_description || '';
        } catch {
          errMsg = 'Unsupported provider: missing OAuth secret';
        }
        return { error: translateAuthError(errMsg) };
      }
    } catch {
      // Network/CORS fallback
    }

    window.location.assign(data.url);
    return { error: null };
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<AuthActionResult> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    if (error) {
      return { error: translateAuthError(error.message) };
    }
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setSession(null);
    setUser(null);
    setCachedAvatar(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    setTierSyncTick((t) => t + 1);
    if (user) {
      await loadProfile(user);
    }
  }, [user, loadProfile]);

  const updateProfile = useCallback(
    async ({
      fullName,
      phone,
      shopName: nextShopName,
      avatarUrl: nextAvatarUrl,
    }: UpdateProfilePayload): Promise<AuthActionResult> => {
      if (!user) {
        return { error: 'Vui lòng đăng nhập trước khi cập nhật hồ sơ.' };
      }

      const cleanFullName = fullName.trim();
      const cleanPhone = phone.trim();
      const cleanShopName = nextShopName.trim() || cleanFullName;

      // Save avatar immediately to persistent per-user cache so it survives reload/OAuth refresh
      if (nextAvatarUrl !== undefined) {
        saveCachedUserAvatar(user.id, nextAvatarUrl || null);
        setCachedAvatar(nextAvatarUrl || null);
      }

      const metaUpdate: Record<string, string> = {
        full_name: cleanFullName,
        phone: cleanPhone,
        shop_name: cleanShopName,
      };
      // Store under `custom_avatar_url` (and `avatar_url` when non-huge URL) so Google OAuth never wipes it
      if (nextAvatarUrl !== undefined) {
        metaUpdate.custom_avatar_url = nextAvatarUrl;
        if (!nextAvatarUrl.startsWith('data:') || nextAvatarUrl.length < 32000) {
          metaUpdate.avatar_url = nextAvatarUrl;
        }
      }

      const { data: updatedAuth, error: authError } = await supabase.auth.updateUser({
        data: metaUpdate,
      });

      if (authError) {
        // If auth metadata rejected a large data URL, retry metadata without data URL while keeping local + profiles DB saved
        if (nextAvatarUrl?.startsWith('data:')) {
          const { data: retryAuth, error: retryErr } = await supabase.auth.updateUser({
            data: {
              full_name: cleanFullName,
              phone: cleanPhone,
              shop_name: cleanShopName,
            },
          });
          if (retryErr) {
            return { error: translateAuthError(retryErr.message) };
          }
          if (retryAuth.user) setUser(retryAuth.user);
        } else {
          return { error: translateAuthError(authError.message) };
        }
      } else if (updatedAuth.user) {
        setUser(updatedAuth.user);
      }

      // Sync to public `profiles` table (try extended columns first, then base schema)
      try {
        const extendedPayload: Record<string, unknown> = {
          id: user.id,
          full_name: cleanFullName,
          phone: cleanPhone,
          shop_name: cleanShopName,
          email: user.email ?? null,
        };
        if (nextAvatarUrl !== undefined) {
          extendedPayload.avatar_url = nextAvatarUrl;
        }
        const { error: extErr } = await supabase
          .from('profiles')
          .upsert(extendedPayload, { onConflict: 'id' });

        if (extErr) {
          await supabase.from('profiles').upsert(
            {
              id: user.id,
              full_name: cleanFullName,
              phone: cleanPhone,
              shop_name: cleanShopName,
            },
            { onConflict: 'id' },
          );
        }

        if (updatedAuth?.user) {
          await loadProfile(updatedAuth.user);
        } else {
          await loadProfile(user);
        }
      } catch {
        // Metadata & local cache already succeeded
      }

      // Keep local Admin registry synchronized immediately
      const currentTier = extractTierFromProfile(profile, user);
      syncLocalAccountRecord({
        id: user.id,
        email: user.email ?? '',
        full_name: cleanFullName,
        shop_name: cleanShopName,
        phone: cleanPhone,
        avatar_url: nextAvatarUrl ?? cachedAvatar ?? null,
        tier: currentTier,
        is_admin: isAdminEmail(user.email) || (profile?.role ?? '').toLowerCase() === 'admin',
        provider: user.app_metadata?.provider === 'google' ? 'google' : 'email',
        created_at: profile?.created_at || user.created_at || new Date().toISOString(),
        last_sign_in_at: user.last_sign_in_at || new Date().toISOString(),
        source: 'supabase',
      });

      return { error: null };
    },
    [user, profile, cachedAvatar, loadProfile],
  );

  const meta = (user?.user_metadata ?? {}) as {
    full_name?: string;
    shop_name?: string;
    name?: string;
    custom_avatar_url?: string;
    avatar_url?: string;
    picture?: string;
  };

  const avatarUrl = useMemo(() => {
    const raw =
      profile?.avatar_url?.trim() ||
      meta.custom_avatar_url?.trim() ||
      cachedAvatar?.trim() ||
      meta.avatar_url?.trim() ||
      meta.picture?.trim() ||
      '';
    return raw || null;
  }, [profile?.avatar_url, meta.custom_avatar_url, cachedAvatar, meta.avatar_url, meta.picture]);

  const shopName = useMemo(() => {
    return (
      profile?.shop_name?.trim() ||
      meta.shop_name?.trim() ||
      profile?.full_name?.trim() ||
      meta.full_name?.trim() ||
      meta.name?.trim() ||
      user?.email?.split('@')[0] ||
      ''
    );
  }, [profile?.shop_name, profile?.full_name, meta.shop_name, meta.full_name, meta.name, user?.email]);

  const displayName = useMemo(() => {
    return shopName || user?.email || 'Chủ shop';
  }, [shopName, user?.email]);

  const provider: 'google' | 'email' =
    user?.app_metadata?.provider === 'google' ? 'google' : 'email';

  const isAdmin = useMemo(() => {
    if (!user) return false;
    return isAdminEmail(user.email) || (profile?.role ?? '').trim().toLowerCase() === 'admin';
  }, [user, profile?.role]);

  const accountTier = useMemo<AccountTier>(() => {
    void tierSyncTick;
    if (!user) return 'free';
    return extractTierFromProfile(profile, user);
  }, [user, profile, tierSyncTick]);

  const canAccessPro = useMemo(
    () => canAccessProTemplates(accountTier, isAdmin),
    [accountTier, isAdmin],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user,
      profile,
      loading,
      displayName,
      shopName,
      avatarUrl,
      provider,
      accountTier,
      isAdmin,
      canAccessPro,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      resetPassword,
      updateProfile,
      signOut,
      refreshProfile,
    }),
    [
      session,
      user,
      profile,
      loading,
      displayName,
      shopName,
      avatarUrl,
      provider,
      accountTier,
      isAdmin,
      canAccessPro,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogle,
      resetPassword,
      updateProfile,
      signOut,
      refreshProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
