import React, { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AgencyDataProvider, useAgencyData } from './context/AgencyDataContext';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PromoSection } from './components/PromoSection';
import { ServicesMenuSection } from './components/ServicesMenuSection';
import { ClientPortfolioSection } from './components/ClientPortfolioSection';
import { TestimonialSliderSection } from './components/TestimonialSliderSection';
import { PricingSection } from './components/PricingSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { hasLoggedSessionVisit, markSessionVisitLogged } from './lib/analytics';
import { AnalyticsEventType, AnalyticsSection } from './types';

type AdminTab =
  | 'analytics'
  | 'promos'
  | 'pricing'
  | 'projects'
  | 'clients'
  | 'testimonials'
  | 'settings';

function hasOwnerAdminTrigger(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  return (
    params.has('admin') ||
    hash === '#admin' ||
    hash.startsWith('#admin?') ||
    path === '/admin'
  );
}

function AgencyShell() {
  const {
    settings,
    promos,
    services,
    clients,
    testimonials,
    pricingPlans,
    authReady,
    isAdmin,
    submitContactMessage,
    trackAnalyticsEvent,
  } = useAgencyData();

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('mantra-theme');
    if (saved === 'light') return false;
    if (saved === 'dark') return true;
    return true;
  });

  const [ownerUrlActive, setOwnerUrlActive] = useState<boolean>(() => hasOwnerAdminTrigger());
  const [activeView, setActiveView] = useState<'portfolio' | 'admin'>(() =>
    hasOwnerAdminTrigger() ? 'admin' : 'portfolio',
  );
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTab>('analytics');

  const showAdminControls = isAdmin || ownerUrlActive;

  useEffect(() => {
    const syncAdminTrigger = () => {
      const triggered = hasOwnerAdminTrigger();
      setOwnerUrlActive(triggered);
      if (triggered) {
        setActiveView('admin');
      }
    };
    window.addEventListener('hashchange', syncAdminTrigger);
    window.addEventListener('popstate', syncAdminTrigger);
    return () => {
      window.removeEventListener('hashchange', syncAdminTrigger);
      window.removeEventListener('popstate', syncAdminTrigger);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      window.localStorage.setItem('mantra-theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('mantra-theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    if (!authReady || activeView !== 'portfolio') return;
    if (hasLoggedSessionVisit()) return;
    markSessionVisitLogged();
    void trackAnalyticsEvent({
      eventType: 'page_view',
      targetSection: 'website',
      label: 'Kunjungan Halaman Utama',
      itemTitle: settings.agencyName || 'Mantra Creative Digital',
    });
  }, [authReady, activeView, settings.agencyName, trackAnalyticsEvent]);

  const toggleTheme = () => setIsDark((prev) => !prev);

  const handleTrackClick = (params: {
    eventType: AnalyticsEventType;
    targetSection: AnalyticsSection;
    label: string;
    itemTitle?: string;
  }) => {
    void trackAnalyticsEvent(params);
  };

  const handleNavigateSection = (sectionId: string) => {
    if (activeView !== 'portfolio') {
      setActiveView('portfolio');
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openAdmin = (tab: AdminTab = 'analytics') => {
    setAdminInitialTab(tab);
    setActiveView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToPortfolio = () => {
    if (!isAdmin && hasOwnerAdminTrigger()) {
      window.history.replaceState(null, '', '/');
      setOwnerUrlActive(false);
    }
    setActiveView('portfolio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F3F8FD] dark:bg-[#051324] text-[#061B31] dark:text-[#F0F7FF] transition-colors duration-200">
      <Navbar
        agencyName={settings.agencyName}
        logoUrl={settings.logoUrl}
        activeView={activeView}
        showAdminControls={showAdminControls}
        onNavigateSection={handleNavigateSection}
        onOpenAdmin={() => openAdmin('analytics')}
        onBackToPortfolio={handleBackToPortfolio}
      />

      {activeView === 'admin' ? (
        <AdminDashboard
          initialTab={adminInitialTab}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onBackToPortfolio={handleBackToPortfolio}
        />
      ) : (
        <main>
          <HeroSection
            settings={settings}
            isDark={isDark}
            showAdminControls={showAdminControls}
            onToggleTheme={toggleTheme}
            onExploreProjects={() => handleNavigateSection('layanan')}
            onOpenPricing={() => handleNavigateSection('harga')}
            onOpenAdmin={() => openAdmin('analytics')}
            onTrackClick={handleTrackClick}
          />

          <PromoSection
            promos={promos}
            agencyName={settings.agencyName}
            whatsappNumber={settings.whatsappNumber}
            isAdmin={isAdmin}
            onOpenAdminPromos={() => openAdmin('promos')}
            onTrackClick={handleTrackClick}
          />

          <ServicesMenuSection
            services={services}
            agencyName={settings.agencyName}
            whatsappNumber={settings.whatsappNumber}
            onTrackClick={handleTrackClick}
          />

          <PricingSection
            plans={pricingPlans}
            agencyName={settings.agencyName}
            whatsappNumber={settings.whatsappNumber}
            isAdmin={isAdmin}
            onOpenAdminPricing={() => openAdmin('pricing')}
            onTrackClick={handleTrackClick}
          />

          <ClientPortfolioSection clients={clients} />

          <TestimonialSliderSection testimonials={testimonials} />

          <ContactSection
            settings={settings}
            plans={pricingPlans}
            services={services}
            onSubmitMessage={submitContactMessage}
            onTrackClick={handleTrackClick}
          />

          <Footer
            settings={settings}
            isDark={isDark}
            showAdminControls={showAdminControls}
            onToggleTheme={toggleTheme}
            onNavigateSection={handleNavigateSection}
            onOpenAdmin={() => openAdmin('analytics')}
            onTrackClick={handleTrackClick}
          />

          {/* Compact floating theme switch accessible at any scroll depth */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            className="fixed bottom-5 left-5 z-30 w-11 h-11 rounded-full border border-[#C5DAF0] dark:border-[#1B426A] bg-white/95 dark:bg-[#0A2038]/95 text-[#061B31] dark:text-[#F0F7FF] shadow-lg backdrop-blur-sm flex items-center justify-center hover:scale-105 hover:border-rose-500 dark:hover:border-rose-400 transition-all cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4 text-rose-400" /> : <Moon className="w-4 h-4 text-[#0284C7]" />}
          </button>
        </main>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <AgencyDataProvider>
          <AgencyShell />
        </AgencyDataProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
