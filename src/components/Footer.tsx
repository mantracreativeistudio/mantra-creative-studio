import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { AnalyticsEventType, AnalyticsSection, SiteSettings } from '../types';
import { buildWhatsappUrl } from '../lib/whatsapp';

interface FooterProps {
  settings: SiteSettings;
  isDark: boolean;
  showAdminControls?: boolean;
  onToggleTheme: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
  onTrackClick?: (params: {
    eventType: AnalyticsEventType;
    targetSection: AnalyticsSection;
    label: string;
    itemTitle?: string;
  }) => void;
}

export function Footer({
  settings,
  isDark,
  showAdminControls = false,
  onToggleTheme,
  onNavigateSection,
  onOpenAdmin,
  onTrackClick,
}: FooterProps) {
  return (
    <footer className="py-12 bg-[#EAF2FA] dark:bg-[#04101E] text-[#284B6E] dark:text-[#9FC2E6] border-t border-[#D3E3F3] dark:border-[#183B5E]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-[#D3E3F3] dark:border-[#183B5E]">
          <div className="space-y-1.5">
            <p className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
              {settings.agencyName}
            </p>
            <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
              {settings.tagline} · {settings.officeLocation}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <button
              type="button"
              onClick={() => onNavigateSection('promo')}
              className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              Promo
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('layanan')}
              className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              Layanan
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('harga')}
              className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              Daftar Harga
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('klien')}
              className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              Klien
            </button>
            <button
              type="button"
              onClick={() => onNavigateSection('kontak')}
              className="hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
            >
              Kontak
            </button>
            {showAdminControls && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="text-rose-600 dark:text-rose-400 font-semibold hover:underline cursor-pointer"
              >
                Dashboard Admin
              </button>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <p>
            © {new Date().getFullYear()} {settings.agencyName}. Seluruh hak cipta dilindungi.
          </p>

          <div className="flex items-center gap-4">
            <a
              href={buildWhatsappUrl(
                settings.whatsappNumber,
                `Halo tim ${settings.agencyName}, saya ingin bertanya mengenai layanan Anda.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                onTrackClick?.({
                  eventType: 'whatsapp_click',
                  targetSection: 'footer',
                  label: 'Footer: WhatsApp Langsung',
                  itemTitle: 'Footer',
                })
              }
              className="hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
            >
              WhatsApp: +{settings.whatsappNumber}
            </a>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Ubah tema warna"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] hover:border-rose-500 dark:hover:border-rose-400 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-rose-400" /> : <Moon className="w-3.5 h-3.5 text-[#0284C7]" />}
              <span>{isDark ? 'Terang' : 'Gelap'}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
