import { useState, useCallback } from 'react';
import { CursorAura } from './components/CursorAura';
import { Navbar } from './components/Navbar';
import { HeroBannerCarousel } from './components/HeroBannerCarousel';
import { TemplateShowcase } from './components/TemplateShowcase';
import { Features } from './components/Features';
import { SocialProofRoi } from './components/SocialProofRoi';
import { InteractivePreviewModal } from './components/InteractivePreviewModal';
import { AuthModal } from './components/AuthModal';
import { ShopDashboardModal } from './components/ShopDashboardModal';
import { ComparisonTable } from './components/ComparisonTable';
import { PricingSection, type BillingCycle } from './components/PricingSection';
import { ProcessSteps } from './components/ProcessSteps';
import { Guarantees } from './components/Guarantees';
import { FAQ } from './components/FAQ';
import { ContactForm } from './components/ContactForm';
import { Footer } from './components/Footer';
import { FloatingZaloButton } from './components/FloatingZaloButton';
import { ProfilePageView } from './components/ProfilePageView';
import { AdminDashboardView } from './components/AdminDashboardView';
import { ProAccessGateModal } from './components/ProAccessGateModal';
import { PaymentUpgradeModal, type PaidTier } from './components/PaymentUpgradeModal';
import { STORE_TEMPLATES, type StoreTemplate, type TemplateTier } from './data/templates';
import { useAuth } from './contexts/AuthContext';

export default function App() {
  const { user, accountTier, canAccessPro } = useAuth();
  const [activePage, setActivePage] = useState<'home' | 'profile' | 'admin'>('home');
  const [previewTemplate, setPreviewTemplate] = useState<StoreTemplate | null>(null);
  const [previewInitialProductId, setPreviewInitialProductId] = useState<string | null>(null);
  const [lockedTemplateGate, setLockedTemplateGate] = useState<StoreTemplate | null>(null);
  const [paymentModal, setPaymentModal] = useState<{
    open: boolean;
    tier: PaidTier;
    cycle: BillingCycle;
    method: 'zalo' | 'bank';
    templateCode?: string;
  }>({
    open: false,
    tier: 'pro',
    cycle: '6m',
    method: 'bank',
  });
  const [preselectedIndustry, setPreselectedIndustry] = useState<string>('Quần áo sỉ');
  const [preselectedTemplateCode, setPreselectedTemplateCode] = useState<string>('A1');
  const [preselectedNeed, setPreselectedNeed] = useState<string>(
    'Gói Pro (Tiêu Chuẩn · 149k/tháng)',
  );
  const [preselectedNote, setPreselectedNote] = useState<string>('');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [shopDashboardOpen, setShopDashboardOpen] = useState(false);
  const [productsVersion, setProductsVersion] = useState(0);
  const [snowEnabled, setSnowEnabled] = useState(true);

  const handleGoHome = useCallback((sectionId?: string) => {
    setActivePage('home');
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleOpenProfile = useCallback(() => {
    setActivePage('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenAdmin = useCallback(() => {
    setActivePage('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToDemoForm = useCallback(() => {
    if (activePage !== 'home') {
      handleGoHome('dang-ky-demo');
      return;
    }
    const el = document.getElementById('dang-ky-demo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activePage, handleGoHome]);

  const scrollToPricing = useCallback(() => {
    if (activePage !== 'home') {
      handleGoHome('bang-gia');
      return;
    }
    const el = document.getElementById('bang-gia');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activePage, handleGoHome]);

  const handleOpenPaymentUpgrade = useCallback(
    (
      tier: PaidTier = 'pro',
      cycle: BillingCycle = '6m',
      method: 'zalo' | 'bank' = 'bank',
      templateCode?: string,
    ) => {
      setPaymentModal({
        open: true,
        tier,
        cycle,
        method,
        templateCode,
      });
    },
    [],
  );

  const handleSelectTemplateForForm = useCallback(
    (industry: string, templateCode?: string, tier?: TemplateTier) => {
      setPreselectedIndustry(industry);
      if (templateCode) {
        setPreselectedTemplateCode(templateCode);
      }
      const isProExclusive =
        tier === 'pro' || templateCode === 'P6' || templateCode === 'P7';

      if (!isProExclusive) {
        setPreselectedNeed('Gói Khởi Đầu (Free · 0đ)');
        setPreselectedNote(
          templateCode
            ? `Quan tâm mẫu Miễn phí 0đ mã ${templateCode} (${industry}) — Nhận web trải nghiệm miễn phí`
            : 'Quan tâm bản trải nghiệm Miễn phí 0đ',
        );
      } else {
        setPreselectedNeed('Gói Pro (Tiêu Chuẩn · 149k/tháng)');
        setPreselectedNote(
          templateCode
            ? `Quan tâm mẫu Flagship Hạng Pro+ mã ${templateCode} (${industry}) — Nâng hạng Pro để mở khóa`
            : '',
        );
      }
      scrollToDemoForm();
    },
    [scrollToDemoForm],
  );

  const handleSelectPackage = useCallback(
    (needValue: string, prefillNote?: string) => {
      setPreselectedNeed(needValue);
      if (prefillNote !== undefined) {
        setPreselectedNote(prefillNote);
      }
      scrollToDemoForm();
    },
    [scrollToDemoForm],
  );

  const handleOpenAuth = useCallback((mode: 'login' | 'register') => {
    setAuthInitialMode(mode);
    setAuthModalOpen(true);
  }, []);

  const handleOpenStorePreview = useCallback(
    (tpl: StoreTemplate, productId: string | null = null) => {
      if (tpl.tier === 'pro' && !canAccessPro) {
        setPreviewTemplate(null);
        setPreviewInitialProductId(null);
        setLockedTemplateGate(tpl);
        return;
      }
      setPreviewInitialProductId(productId);
      setPreviewTemplate(tpl);
    },
    [canAccessPro],
  );

  const handleProductsChanged = useCallback(() => {
    setProductsVersion((v) => v + 1);
  }, []);

  return (
    <div className="relative min-h-screen text-[#141A17] flex flex-col overflow-x-clip">
      <CursorAura snowEnabled={snowEnabled} />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar
          activePage={activePage}
          onGoHome={handleGoHome}
          onOpenProfile={handleOpenProfile}
          onOpenAdmin={handleOpenAdmin}
          onNavigateDemo={scrollToDemoForm}
          onNavigatePricing={scrollToPricing}
          onOpenAuth={handleOpenAuth}
          onOpenFirstDemo={() =>
            handleOpenStorePreview(
              STORE_TEMPLATES.find((t) => t.code === 'A1') ?? STORE_TEMPLATES[0],
              null,
            )
          }
          onOpenShopDashboard={() => setShopDashboardOpen(true)}
        />

        {/* Main Content: Homepage, Dedicated Personal Profile Page, OR Admin Dashboard */}
        <main className="flex-1">
          {activePage === 'admin' ? (
            <AdminDashboardView
              onBackHome={() => handleGoHome()}
              onOpenAuth={handleOpenAuth}
            />
          ) : activePage === 'profile' ? (
            <ProfilePageView
              onBackHome={() => handleGoHome()}
              onOpenAuth={handleOpenAuth}
              onOpenShopDashboard={() => setShopDashboardOpen(true)}
              onOpenFirstDemo={() =>
                handleOpenStorePreview(
                  STORE_TEMPLATES.find((t) => t.code === 'A1') ?? STORE_TEMPLATES[0],
                  null,
                )
              }
              onNavigateDemoForm={() => handleGoHome('dang-ky-demo')}
              onOpenPaymentUpgrade={(targetTier) =>
                handleOpenPaymentUpgrade(targetTier ?? 'pro', '6m', 'bank')
              }
              onOpenAdmin={handleOpenAdmin}
            />
          ) : (
            <>
              <HeroBannerCarousel
                onOpenPreview={(tpl) => handleOpenStorePreview(tpl, null)}
                onOpenProductPreview={(tpl, productId) => handleOpenStorePreview(tpl, productId)}
                onSelectTemplateForForm={handleSelectTemplateForForm}
                onOpenRegister={() => handleOpenAuth('register')}
                snowEnabled={snowEnabled}
                onToggleSnow={() => setSnowEnabled((prev) => !prev)}
              />

              <TemplateShowcase
                onOpenPreview={(tpl) => handleOpenStorePreview(tpl, null)}
                onSelectTemplateForForm={handleSelectTemplateForForm}
              />

              <Features />

              <SocialProofRoi
                onSelectTrial={() =>
                  handleSelectPackage(
                    'Gói Pro (Tiêu Chuẩn · 149k/tháng)',
                    'Đăng ký ưu đãi mở bán 10 suất đầu gói Pro chỉ 50.000đ tháng đầu',
                  )
                }
                onScrollToPricing={scrollToPricing}
              />

              <PricingSection
                onSelectPackage={handleSelectPackage}
                onOpenPaymentUpgrade={(tier, cycle, method) =>
                  handleOpenPaymentUpgrade(tier, cycle, method ?? 'bank')
                }
              />

              <ProcessSteps />

              <Guarantees />

              <ComparisonTable />

              <FAQ />

              <ContactForm
                preselectedIndustry={preselectedIndustry}
                preselectedNeed={preselectedNeed}
                preselectedTemplateCode={preselectedTemplateCode}
                preselectedNote={preselectedNote}
              />
            </>
          )}
        </main>

        <Footer
          activePage={activePage}
          onGoHome={handleGoHome}
          snowEnabled={snowEnabled}
          onToggleSnow={() => setSnowEnabled((prev) => !prev)}
        />
      </div>

      <FloatingZaloButton onNavigateForm={scrollToDemoForm} />

      <InteractivePreviewModal
        template={previewTemplate}
        initialProductId={previewInitialProductId}
        productsVersion={productsVersion}
        onClose={() => {
          setPreviewTemplate(null);
          setPreviewInitialProductId(null);
        }}
        onUseTemplate={handleSelectTemplateForForm}
        onSwitchTemplate={(tpl) => handleOpenStorePreview(tpl, null)}
      />

      <ProAccessGateModal
        template={lockedTemplateGate}
        isLoggedIn={Boolean(user)}
        currentTier={accountTier}
        onClose={() => setLockedTemplateGate(null)}
        onOpenAuth={(mode) => {
          setLockedTemplateGate(null);
          handleOpenAuth(mode);
        }}
        onOpenPaymentUpgrade={(targetTier, templateCode) => {
          setLockedTemplateGate(null);
          handleOpenPaymentUpgrade(targetTier, '6m', 'bank', templateCode);
        }}
      />

      <PaymentUpgradeModal
        isOpen={paymentModal.open}
        initialTier={paymentModal.tier}
        initialCycle={paymentModal.cycle}
        initialMethod={paymentModal.method}
        initialTemplateCode={paymentModal.templateCode}
        onClose={() => setPaymentModal((prev) => ({ ...prev, open: false }))}
      />

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authInitialMode}
        onClose={() => setAuthModalOpen(false)}
      />

      <ShopDashboardModal
        isOpen={shopDashboardOpen}
        onClose={() => setShopDashboardOpen(false)}
        onProductsChanged={handleProductsChanged}
        onPreviewTemplate={(tpl) => handleOpenStorePreview(tpl, null)}
      />
    </div>
  );
}
