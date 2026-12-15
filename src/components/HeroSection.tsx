import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Moon, Sun, MessageCircle, SlidersHorizontal } from 'lucide-react';
import { HERO_STUDIO_IMAGE } from '../data/defaultData';
import { AnalyticsEventType, AnalyticsSection, SiteSettings } from '../types';
import { buildWhatsappUrl } from '../lib/whatsapp';

interface HeroSectionProps {
  settings: SiteSettings;
  isDark: boolean;
  showAdminControls?: boolean;
  onToggleTheme: () => void;
  onExploreProjects: () => void;
  onOpenPricing: () => void;
  onOpenAdmin: () => void;
  onTrackClick?: (params: {
    eventType: AnalyticsEventType;
    targetSection: AnalyticsSection;
    label: string;
    itemTitle?: string;
  }) => void;
}

export function HeroSection({
  settings,
  isDark,
  showAdminControls = false,
  onToggleTheme,
  onExploreProjects,
  onOpenPricing,
  onOpenAdmin,
  onTrackClick,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  const directWaUrl = buildWhatsappUrl(
    settings.whatsappNumber,
    `Halo tim ${settings.agencyName}, saya ingin mendiskusikan kebutuhan proyek digital untuk bisnis kami.`,
  );

  const metrics = [
    { value: '48+', label: 'Produk Digital Dirilis' },
    { value: '+148%', label: 'Rata-rata Kenaikan Konversi' },
    { value: '0.8 dtk', label: 'Target Kecepatan Muat Web' },
    { value: '98.4%', label: 'Retensi Klien Tahunan' },
  ];

  return (
    <section className="relative overflow-hidden pt-10 pb-16 md:pt-14 md:pb-24 border-b border-[#D3E3F3] dark:border-[#183B5E]">
      {/* Subtle Ocean-to-Rose atmospheric gradient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(2,132,199,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(225,29,72,0.10),transparent_55%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(14,165,233,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(244,63,94,0.14),transparent_55%)]"
      />

      <div className="relative max-w-[1200px] mx-auto px-6">
        {/* Toolbar ringkas */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 mb-8 border-b border-[#D3E3F3]/80 dark:border-[#183B5E]/80 text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
          <div className="flex items-center gap-2.5">
            <span>{settings.officeLocation}</span>
            <span aria-hidden="true">·</span>
            <span>{settings.tagline}</span>
          </div>

          <div className="flex items-center gap-3">
            {showAdminControls && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] text-[#1E3F60] dark:text-[#B4CEE8] hover:bg-[#E6F0FA] dark:hover:bg-[#0A2038] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] text-[#061B31] dark:text-[#F0F7FF] hover:border-[#0284C7] dark:hover:border-[#38BDF8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-rose-400" />
                  <span>Mode Terang</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Mode Gelap</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Split-Screen Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-between py-2"
          >
            <div>
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-4">
                Agency Digital & Rekayasa Web Modern
              </p>
              <h1 className="font-display text-[clamp(2.25rem,4vw,3.6rem)] font-bold tracking-tight leading-[1.08] text-[#061B31] dark:text-[#F0F7FF] text-balance mb-6">
                {settings.heroHeadline}
              </h1>
              <p className="text-base md:text-lg text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed max-w-xl mb-8">
                {settings.heroSubheadline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href={directWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  onTrackClick?.({
                    eventType: 'whatsapp_click',
                    targetSection: 'hero',
                    label: 'Hero: Pesan via WhatsApp',
                    itemTitle: 'Konsultasi Umum',
                  })
                }
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Pesan via WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onOpenPricing}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#0284C7]/40 dark:border-[#38BDF8]/40 bg-[#0284C7]/10 dark:bg-[#0284C7]/20 text-[#0369A1] dark:text-[#7DD3FC] text-sm font-semibold hover:bg-[#0284C7]/20 dark:hover:bg-[#0284C7]/30 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Lihat Daftar Harga</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onExploreProjects}
                className="text-sm font-medium text-[#284B6E] dark:text-[#9FC2E6] hover:text-rose-600 dark:hover:text-rose-400 underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap shrink-0 px-2 py-2"
              >
                Jelajahi Layanan
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative h-full min-h-[300px] lg:min-h-[420px] rounded-2xl overflow-hidden border border-[#C5DAF0] dark:border-[#1B426A] bg-[#E6F0FA] dark:bg-[#0A2038]">
              {!imgError ? (
                <img
                  src={HERO_STUDIO_IMAGE}
                  alt={`Ruang kerja studio ${settings.agencyName}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#0A2038] to-[#133860] text-white">
                  <span className="font-display text-2xl font-bold">{settings.agencyName}</span>
                  <span className="text-sm mt-2 opacity-80">{settings.tagline}</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#04111F]/85 via-[#04111F]/25 to-transparent pointer-events-none" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="text-xs text-rose-300 font-medium">Kualitas Terintegrasi</p>
                  <p className="font-display text-lg font-semibold leading-snug">
                    Desain Sistem, Web Platform & CMS Real-Time
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column KPI Strip Below Split */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-10 mt-10 border-t border-[#D3E3F3] dark:border-[#183B5E]">
          {metrics.map((metric, idx) => (
            <div key={idx} className="space-y-1">
              <p
                className={`font-display font-mono-nums text-2xl md:text-3xl font-bold tracking-tight ${
                  idx % 2 === 0
                    ? 'text-[#0284C7] dark:text-[#38BDF8]'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {metric.value}
              </p>
              <p className="text-xs md:text-sm text-[#284B6E] dark:text-[#B4CEE8]">
                {metric.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
