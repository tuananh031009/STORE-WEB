import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export type ThemeMode = 'evergreen' | 'christmas_2026';

export interface SiteBrandConfig {
  brandName: string;
  domainDisplay: string;
  siteUrl: string;
  supportEmail: string;
  hotlineDisplay: string;
  hotlineRaw: string;
  zaloUrl: string;
  subdomainSuffix: string;
}

export interface PromoConfig {
  promoEnabled: boolean;
  promoTotalSlots: number;
  promoRemainingSlots: number;
  promoPrice: number;
  regularProPrice: number;
}

export interface SiteSettings {
  themeMode: ThemeMode;
  brand: SiteBrandConfig;
  promo: PromoConfig;
  updatedAt?: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  themeMode: 'evergreen',
  brand: {
    brandName: 'Web Store',
    domainDisplay: 'store-web-nine-bay.vercel.app',
    siteUrl: 'https://store-web-nine-bay.vercel.app',
    supportEmail: 'tuananhno031009@gmail.com',
    hotlineDisplay: '0343 758 848',
    hotlineRaw: '0343758848',
    zaloUrl: 'https://zalo.me/0343758848',
    subdomainSuffix: 'webdepshop.vn',
  },
  promo: {
    promoEnabled: true,
    promoTotalSlots: 10,
    promoRemainingSlots: 10,
    promoPrice: 50000,
    regularProPrice: 149000,
  },
};

const STORAGE_KEY = 'webstore_site_settings_v1';
const SETTINGS_EVENT = 'webstore:site-settings-changed';

type PartialSiteSettings = {
  themeMode?: ThemeMode;
  brand?: Partial<SiteBrandConfig>;
  promo?: Partial<PromoConfig>;
  updatedAt?: string;
};

export function normalizeSiteSettings(raw: PartialSiteSettings | null | undefined): SiteSettings {
  const safe = raw ?? {};
  const themeMode: ThemeMode =
    safe.themeMode === 'christmas_2026' ? 'christmas_2026' : 'evergreen';

  const rawBrand = safe.brand ?? ({} as Partial<SiteBrandConfig>);
  const hotlineRaw =
    String(rawBrand.hotlineRaw || rawBrand.hotlineDisplay || DEFAULT_SITE_SETTINGS.brand.hotlineRaw).replace(
      /\D/g,
      '',
    ) || DEFAULT_SITE_SETTINGS.brand.hotlineRaw;

  const brand: SiteBrandConfig = {
    brandName: String(rawBrand.brandName || DEFAULT_SITE_SETTINGS.brand.brandName).trim(),
    domainDisplay: String(rawBrand.domainDisplay || DEFAULT_SITE_SETTINGS.brand.domainDisplay).trim(),
    siteUrl: String(rawBrand.siteUrl || DEFAULT_SITE_SETTINGS.brand.siteUrl).trim(),
    supportEmail: String(rawBrand.supportEmail || DEFAULT_SITE_SETTINGS.brand.supportEmail).trim(),
    hotlineDisplay: String(rawBrand.hotlineDisplay || DEFAULT_SITE_SETTINGS.brand.hotlineDisplay).trim(),
    hotlineRaw,
    zaloUrl: String(rawBrand.zaloUrl || `https://zalo.me/${hotlineRaw}`).trim(),
    subdomainSuffix: String(rawBrand.subdomainSuffix || DEFAULT_SITE_SETTINGS.brand.subdomainSuffix).trim(),
  };

  const rawPromo = safe.promo ?? ({} as Partial<PromoConfig>);
  const totalSlots = Math.max(
    1,
    Math.min(999, Number.isFinite(Number(rawPromo.promoTotalSlots)) ? Math.floor(Number(rawPromo.promoTotalSlots)) : DEFAULT_SITE_SETTINGS.promo.promoTotalSlots),
  );
  const remainingSlots = Math.max(
    0,
    Math.min(
      totalSlots,
      Number.isFinite(Number(rawPromo.promoRemainingSlots))
        ? Math.floor(Number(rawPromo.promoRemainingSlots))
        : DEFAULT_SITE_SETTINGS.promo.promoRemainingSlots,
    ),
  );

  const promo: PromoConfig = {
    promoEnabled:
      typeof rawPromo.promoEnabled === 'boolean'
        ? rawPromo.promoEnabled
        : DEFAULT_SITE_SETTINGS.promo.promoEnabled,
    promoTotalSlots: totalSlots,
    promoRemainingSlots: remainingSlots,
    promoPrice:
      Number.isFinite(Number(rawPromo.promoPrice)) && Number(rawPromo.promoPrice) > 0
        ? Math.floor(Number(rawPromo.promoPrice))
        : DEFAULT_SITE_SETTINGS.promo.promoPrice,
    regularProPrice:
      Number.isFinite(Number(rawPromo.regularProPrice)) && Number(rawPromo.regularProPrice) > 0
        ? Math.floor(Number(rawPromo.regularProPrice))
        : DEFAULT_SITE_SETTINGS.promo.regularProPrice,
  };

  return {
    themeMode,
    brand,
    promo,
    updatedAt: safe.updatedAt,
  };
}

export function isFoundingPromoActive(promo: PromoConfig): boolean {
  return promo.promoEnabled && promo.promoRemainingSlots > 0;
}

export function getCachedSiteSettings(): SiteSettings {
  if (typeof window === 'undefined') return DEFAULT_SITE_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_SETTINGS;
    return normalizeSiteSettings(JSON.parse(raw) as Partial<SiteSettings>);
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

function writeLocalSettings(settings: SiteSettings) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    window.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: settings }));
  } catch {
    // ignore storage quota errors
  }
}

let inFlightFetch: Promise<SiteSettings> | null = null;
let hasHydratedFromSupabase = false;

export async function fetchSiteSettingsFromSupabase(force = false): Promise<SiteSettings> {
  if (!force && inFlightFetch) return inFlightFetch;

  inFlightFetch = (async () => {
    const cached = getCachedSiteSettings();
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .select('theme_mode, brand, promo, updated_at')
        .eq('id', 'default')
        .maybeSingle();

      if (error || !data) {
        return cached;
      }

      const normalized = normalizeSiteSettings({
        themeMode: data.theme_mode as ThemeMode,
        brand: data.brand as Partial<SiteBrandConfig>,
        promo: data.promo as Partial<PromoConfig>,
        updatedAt: data.updated_at as string | undefined,
      });

      writeLocalSettings(normalized);
      hasHydratedFromSupabase = true;
      return normalized;
    } catch {
      return cached;
    } finally {
      inFlightFetch = null;
    }
  })();

  return inFlightFetch;
}

export async function saveSiteSettings(
  next: SiteSettings,
): Promise<{ settings: SiteSettings; syncedToSupabase: boolean; error?: string }> {
  const normalized = normalizeSiteSettings({
    ...next,
    updatedAt: new Date().toISOString(),
  });

  writeLocalSettings(normalized);

  try {
    const { error } = await supabase.from('site_settings').upsert(
      {
        id: 'default',
        theme_mode: normalized.themeMode,
        brand: normalized.brand,
        promo: normalized.promo,
        updated_at: normalized.updatedAt,
      },
      { onConflict: 'id' },
    );

    if (error) {
      return {
        settings: normalized,
        syncedToSupabase: false,
        error: error.message,
      };
    }

    return { settings: normalized, syncedToSupabase: true };
  } catch (err) {
    return {
      settings: normalized,
      syncedToSupabase: false,
      error: err instanceof Error ? err.message : 'Không thể đồng bộ lên Supabase.',
    };
  }
}

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(() => getCachedSiteSettings());

  useEffect(() => {
    let active = true;
    if (!hasHydratedFromSupabase) {
      fetchSiteSettingsFromSupabase().then((remote) => {
        if (active) setSettings(remote);
      });
    }

    const handleCustomEvent = (event: Event) => {
      const custom = event as CustomEvent<SiteSettings>;
      if (custom.detail) {
        setSettings(normalizeSiteSettings(custom.detail));
      } else {
        setSettings(getCachedSiteSettings());
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setSettings(getCachedSiteSettings());
      }
    };

    window.addEventListener(SETTINGS_EVENT, handleCustomEvent);
    window.addEventListener('storage', handleStorage);
    return () => {
      active = false;
      window.removeEventListener(SETTINGS_EVENT, handleCustomEvent);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  return {
    settings,
    brand: settings.brand,
    promo: settings.promo,
    themeMode: settings.themeMode,
    promoActive: isFoundingPromoActive(settings.promo),
    refreshSettings: () => fetchSiteSettingsFromSupabase(true),
  };
}

export const SUPABASE_SITE_SETTINGS_SQL = `-- ============================================================
-- WEB STORE: Bảng cấu hình giao diện, suất Tiên Phong & Thương hiệu
-- + Optional RPC chống spam API đa instance (Serverless Rate Limit)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.site_settings (
  id text PRIMARY KEY DEFAULT 'default',
  theme_mode text NOT NULL DEFAULT 'evergreen' CHECK (theme_mode IN ('evergreen', 'christmas_2026')),
  brand jsonb NOT NULL DEFAULT '{
    "brandName": "Web Store",
    "domainDisplay": "store-web-nine-bay.vercel.app",
    "siteUrl": "https://store-web-nine-bay.vercel.app",
    "supportEmail": "tuananhno031009@gmail.com",
    "hotlineDisplay": "0343 758 848",
    "hotlineRaw": "0343758848",
    "zaloUrl": "https://zalo.me/0343758848",
    "subdomainSuffix": "webdepshop.vn"
  }'::jsonb,
  promo jsonb NOT NULL DEFAULT '{
    "promoEnabled": true,
    "promoTotalSlots": 10,
    "promoRemainingSlots": 10,
    "promoPrice": 50000,
    "regularProPrice": 149000
  }'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.site_settings (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read site_settings" ON public.site_settings;
CREATE POLICY "Public can read site_settings"
ON public.site_settings
FOR SELECT
USING (true);

DROP POLICY IF EXISTS "Admin can insert site_settings" ON public.site_settings;
CREATE POLICY "Admin can insert site_settings"
ON public.site_settings
FOR INSERT
TO authenticated
WITH CHECK (lower(auth.jwt() ->> 'email') = 'tuananhno031009@gmail.com');

DROP POLICY IF EXISTS "Admin can update site_settings" ON public.site_settings;
CREATE POLICY "Admin can update site_settings"
ON public.site_settings
FOR UPDATE
TO authenticated
USING (lower(auth.jwt() ->> 'email') = 'tuananhno031009@gmail.com')
WITH CHECK (lower(auth.jwt() ->> 'email') = 'tuananhno031009@gmail.com');

-- Optional: Serverless Rate Limiter dùng Supabase (khi không dùng Upstash Redis)
CREATE TABLE IF NOT EXISTS public.api_rate_limits (
  bucket_key text PRIMARY KEY,
  hit_count integer NOT NULL DEFAULT 1,
  reset_at timestamptz NOT NULL
);

CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_key text,
  p_limit integer DEFAULT 15,
  p_window_seconds integer DEFAULT 60
)
RETURNS TABLE(allowed boolean, current_count integer, retry_after_seconds integer)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_now timestamptz := now();
  v_reset timestamptz := v_now + make_interval(secs => p_window_seconds);
  v_row public.api_rate_limits%ROWTYPE;
BEGIN
  DELETE FROM public.api_rate_limits WHERE reset_at < v_now - interval '5 minutes';

  INSERT INTO public.api_rate_limits (bucket_key, hit_count, reset_at)
  VALUES (p_key, 1, v_reset)
  ON CONFLICT (bucket_key) DO UPDATE
  SET
    hit_count = CASE
      WHEN public.api_rate_limits.reset_at <= v_now THEN 1
      ELSE public.api_rate_limits.hit_count + 1
    END,
    reset_at = CASE
      WHEN public.api_rate_limits.reset_at <= v_now THEN v_reset
      ELSE public.api_rate_limits.reset_at
    END
  RETURNING * INTO v_row;

  RETURN QUERY SELECT
    (v_row.hit_count <= p_limit),
    v_row.hit_count,
    GREATEST(1, CEIL(EXTRACT(EPOCH FROM (v_row.reset_at - v_now)))::integer);
END;
$$;
`;
