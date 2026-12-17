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
  signInWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  signUpWithEmail: (payload: SignUpPayload) => Promise<AuthActionResult>;
  signInWithGoogle: () => Promise<AuthActionResult>;
  resetPassword: (email: string) => Promise<AuthActionResult>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, phone, shop_name, role, created_at')
        .eq('id', userId)
        .maybeSingle();

      if (!error && data) {
        setProfile(data as ProfileRow);
      } else {
        setProfile(null);
      }
    } catch {
      setProfile(null);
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
          void loadProfile(activeSession.user.id);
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
        void loadProfile(nextSession.user.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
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
          },
        },
      });

      if (error) {
        return { error: translateAuthError(error.message) };
      }

      // If email confirmation is enabled on Supabase, data.session will be null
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

    // Probe the Supabase authorize endpoint with redirect: 'manual' before navigating.
    // Valid OAuth returns 302 (opaqueredirect); missing OAuth secret or disabled provider returns HTTP 400 JSON.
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
      // Network/CORS fallback: if preflight cannot determine, proceed cautiously or surface error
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
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user?.id) {
      await loadProfile(user.id);
    }
  }, [user?.id, loadProfile]);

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

      const metaUpdate: Record<string, string> = {
        full_name: cleanFullName,
        phone: cleanPhone,
        shop_name: cleanShopName,
      };
      if (nextAvatarUrl !== undefined) {
        metaUpdate.avatar_url = nextAvatarUrl;
      }

      const { data: updatedAuth, error: authError } = await supabase.auth.updateUser({
        data: metaUpdate,
      });

      if (authError) {
        return { error: translateAuthError(authError.message) };
      }

      if (updatedAuth.user) {
        setUser(updatedAuth.user);
      }

      // Sync to public `profiles` table as well (gracefully ignore if RLS blocks upsert)
      try {
        await supabase.from('profiles').upsert(
          {
            id: user.id,
            full_name: cleanFullName,
            phone: cleanPhone,
            shop_name: cleanShopName,
          },
          { onConflict: 'id' },
        );
        await loadProfile(user.id);
      } catch {
        // Metadata update already succeeded
      }

      return { error: null };
    },
    [user, loadProfile],
  );

  const meta = (user?.user_metadata ?? {}) as {
    full_name?: string;
    shop_name?: string;
    name?: string;
    avatar_url?: string;
    picture?: string;
  };

  const avatarUrl = useMemo(() => {
    const raw = meta.avatar_url?.trim() || meta.picture?.trim() || '';
    return raw || null;
  }, [meta.avatar_url, meta.picture]);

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
