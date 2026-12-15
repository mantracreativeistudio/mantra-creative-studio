import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface StudioLogoMarkProps {
  logoUrl?: string;
  agencyName: string;
  sizeClass?: string;
}

export function StudioLogoMark({
  logoUrl,
  agencyName,
  sizeClass = 'w-8 h-8',
}: StudioLogoMarkProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const trimmedUrl = (logoUrl || '').trim();

  useEffect(() => {
    setImageFailed(false);
  }, [trimmedUrl]);

  if (trimmedUrl && !imageFailed) {
    return (
      <img
        src={trimmedUrl}
        alt={`Logo ${agencyName}`}
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className={`${sizeClass} rounded-lg object-cover shrink-0 border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0B2747]`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 36 36"
      className={`${sizeClass} shrink-0`}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="9"
        className="fill-[#071D35] dark:fill-[#0B2747] stroke-[#0284C7]/50 dark:stroke-[#38BDF8]/50"
        strokeWidth="1.5"
      />
      <path
        d="M9.5 25V11.5L18 19.5L26.5 11.5V25"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="12" r="2.6" fill="#F43F5E" />
    </svg>
  );
}

interface NavbarProps {
  agencyName: string;
  logoUrl?: string;
  activeView: 'portfolio' | 'admin';
  showAdminControls?: boolean;
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
  onBackToPortfolio: () => void;
}

export function Navbar({
  agencyName,
  logoUrl,
  activeView,
  showAdminControls = false,
  onNavigateSection,
  onOpenAdmin,
  onBackToPortfolio,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Promo', id: 'promo' },
    { label: 'Layanan', id: 'layanan' },
    { label: 'Harga', id: 'harga' },
    { label: 'Klien', id: 'klien' },
    { label: 'Testimoni', id: 'testimoni' },
  ];

  const handleMobileNav = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D3E3F3]/90 dark:border-[#183B5E]/90 bg-[#F3F8FD]/90 dark:bg-[#051324]/90 backdrop-blur-md">
      <div className="max-w-[1200px] mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Brand Logo & Single-line Wordmark */}
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            onBackToPortfolio();
          }}
          className="inline-flex items-center gap-2 sm:gap-2.5 font-display text-base sm:text-lg font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded"
        >
          <StudioLogoMark logoUrl={logoUrl} agencyName={agencyName} sizeClass="w-8 h-8" />
          <span className="truncate max-w-[165px] sm:max-w-none">{agencyName}</span>
        </button>

        {/* Zone 2: Concise single-line text nav links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#284B6E] dark:text-[#9FC2E6]"
        >
          {navLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateSection(item.id)}
              className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#0284C7] dark:hover:border-[#38BDF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-sm"
            >
              {item.label}
            </button>
          ))}
          {showAdminControls && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-sm ${
                activeView === 'admin'
                  ? 'text-rose-600 dark:text-rose-400 border-rose-600 dark:border-rose-400 font-semibold'
                  : 'border-transparent hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-600 dark:hover:border-rose-400'
              }`}
            >
              Dashboard Admin
            </button>
          )}
        </nav>

        {/* Zone 3: 1 Primary CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              if (activeView === 'admin') {
                onBackToPortfolio();
              } else {
                onNavigateSection('kontak');
              }
            }}
            className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#051324]"
          >
            {activeView === 'admin' ? 'Lihat Website' : 'Hubungi Kami'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden w-9 h-9 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] text-[#061B31] dark:text-[#F0F7FF] flex items-center justify-center cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Menu navigasi seluler"
          className="md:hidden border-t border-[#D3E3F3] dark:border-[#183B5E] bg-[#F3F8FD] dark:bg-[#051324] px-4 py-3 flex flex-col gap-1"
        >
          {navLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleMobileNav(item.id)}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#284B6E] dark:text-[#9FC2E6] hover:bg-[#E6F0FA] dark:hover:bg-[#0A2038] hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ))}
          {showAdminControls && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
            >
              Dashboard Admin
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
