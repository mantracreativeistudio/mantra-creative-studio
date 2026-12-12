import React, { useEffect, useState } from 'react';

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
  const navLinks = [
    { label: 'Proyek', id: 'proyek' },
    { label: 'Harga', id: 'harga' },
    { label: 'Klien', id: 'klien' },
    { label: 'Testimoni', id: 'testimoni' },
  ];

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-[#D3E3F3]/90 dark:border-[#183B5E]/90 bg-[#F3F8FD]/90 dark:bg-[#051324]/90 backdrop-blur-md">
      <div className="max-w-[1200px] mx-auto h-full px-6 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo & Single-line Wordmark */}
        <button
          type="button"
          onClick={onBackToPortfolio}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded"
        >
          <StudioLogoMark logoUrl={logoUrl} agencyName={agencyName} sizeClass="w-8 h-8" />
          <span>{agencyName}</span>
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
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

        {/* Zone 3: 1 Primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() =>
              activeView === 'admin' ? onBackToPortfolio() : onNavigateSection('kontak')
            }
            className="px-4 py-2 text-sm font-medium rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#051324]"
          >
            {activeView === 'admin' ? 'Lihat Website' : 'Mulai Berlangganan'}
          </button>
        </div>
      </div>
    </header>
  );
}
