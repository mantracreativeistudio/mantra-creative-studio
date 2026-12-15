import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Clock,
  Image as ImageIcon,
  MessageCircle,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from 'lucide-react';
import { HERO_STUDIO_IMAGE } from '../data/defaultData';
import { buildWhatsappUrl, formatPromoOrderMessage } from '../lib/whatsapp';
import { AnalyticsEventType, AnalyticsSection, PromoItem } from '../types';

interface PromoSectionProps {
  promos: PromoItem[];
  agencyName: string;
  whatsappNumber: string;
  isAdmin?: boolean;
  onOpenAdminPromos?: () => void;
  onTrackClick?: (params: {
    eventType: AnalyticsEventType;
    targetSection: AnalyticsSection;
    label: string;
    itemTitle?: string;
  }) => void;
}

export function PromoSection({
  promos,
  agencyName,
  whatsappNumber,
  isAdmin = false,
  onOpenAdminPromos,
  onTrackClick,
}: PromoSectionProps) {
  const activePromos = useMemo(() => {
    const visible = promos.filter((p) => p.isActive);
    return [...visible].sort((a, b) => {
      if (a.isHighlighted !== b.isHighlighted) {
        return a.isHighlighted ? -1 : 1;
      }
      return a.orderIndex - b.orderIndex;
    });
  }, [promos]);

  const [selectedId, setSelectedId] = useState<string>('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (activePromos.length === 0) {
      setSelectedId('');
      return;
    }
    if (!activePromos.some((p) => p.id === selectedId)) {
      setSelectedId(activePromos[0].id);
    }
  }, [activePromos, selectedId]);

  const currentPromo =
    activePromos.find((p) => p.id === selectedId) ?? activePromos[0] ?? null;

  useEffect(() => {
    setImgError(false);
  }, [currentPromo?.id, currentPromo?.imageUrl]);

  if (activePromos.length === 0) {
    if (!isAdmin) return null;
    return (
      <section
        id="promo"
        className="py-14 border-b border-[#D3E3F3] dark:border-[#183B5E]"
      >
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="rounded-2xl border border-dashed border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] p-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-1">
                Promo &amp; Produk Unggulan
              </p>
              <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8]">
                Saat ini belum ada promo aktif yang ditampilkan ke pengunjung.
              </p>
            </div>
            {onOpenAdminPromos && (
              <button
                type="button"
                onClick={onOpenAdminPromos}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Kelola Promo &amp; Gambar</span>
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  if (!currentPromo) return null;

  const displayImageUrl = (currentPromo.imageUrl || '').trim() || HERO_STUDIO_IMAGE;
  const waUrl = buildWhatsappUrl(
    whatsappNumber,
    formatPromoOrderMessage(currentPromo, agencyName),
  );

  return (
    <section
      id="promo"
      className="py-16 md:py-24 border-b border-[#D3E3F3] dark:border-[#183B5E] bg-gradient-to-b from-transparent via-[#EAF3FC]/40 to-transparent dark:via-[#081B30]/40"
    >
      <div className="max-w-[1200px] mx-auto px-6 space-y-8">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-2">
              Promo &amp; Produk Unggulan
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] text-balance mb-3">
              Penawaran Spesial &amp; Produk Terbaru Pilihan
            </h2>
            <p className="text-sm md:text-base text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
              Pilih tab promo di bawah ini untuk melihat detail paket unggulan dengan harga khusus dan pesan langsung melalui WhatsApp.
            </p>
          </div>

          {isAdmin && onOpenAdminPromos && (
            <button
              type="button"
              onClick={onOpenAdminPromos}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Ubah Promo &amp; Gambar</span>
            </button>
          )}
        </div>

        {/* Dedicated Interactive Promo Product Tabs */}
        {activePromos.length > 1 && (
          <div
            role="tablist"
            aria-label="Pilih promo atau produk unggulan"
            className="flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-[#E6F0FA] dark:bg-[#0A2038] border border-[#C5DAF0] dark:border-[#1B426A]"
          >
            {activePromos.map((promo) => {
              const isSelected = promo.id === currentPromo.id;
              return (
                <button
                  key={promo.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(promo.id)}
                  className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-white'
                      : 'text-[#284B6E] dark:text-[#9FC2E6] hover:text-[#061B31] dark:hover:text-[#F0F7FF]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activePromoTab"
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-xl bg-rose-600 shadow-xs"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {promo.isHighlighted && <Sparkles className="w-3.5 h-3.5 shrink-0" />}
                    <span>{promo.title}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Featured Promo Spotlight Card */}
        <motion.div
          key={currentPromo.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] overflow-hidden shadow-sm"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Editable Promo Visual Showcase */}
            <div className="lg:col-span-6 relative min-h-[260px] sm:min-h-[320px] lg:min-h-[400px] bg-[#E6F0FA] dark:bg-[#07192D]">
              {!imgError ? (
                <img
                  src={displayImageUrl}
                  alt={currentPromo.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-8 text-center text-[#4B6E91] dark:text-[#7DA4CB]">
                  <ImageIcon className="w-10 h-10 mb-2 opacity-60" />
                  <p className="text-sm font-medium">{currentPromo.title}</p>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#04111F]/80 via-[#04111F]/15 to-transparent pointer-events-none" />

              <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold shadow-sm">
                  <Tag className="w-3.5 h-3.5" />
                  <span>{currentPromo.badgeText}</span>
                </span>

                {currentPromo.isHighlighted && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#051324]/85 text-[#7DD3FC] border border-[#38BDF8]/40 text-xs font-semibold backdrop-blur-xs">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Unggulan</span>
                  </span>
                )}
              </div>

              {currentPromo.validUntil && (
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#04111F]/80 text-white text-xs font-medium backdrop-blur-xs border border-white/10">
                    <Clock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    <span>{currentPromo.validUntil}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Promo Copy, Price & Direct WhatsApp Action */}
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                  {currentPromo.tagline}
                </p>

                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] text-balance">
                  {currentPromo.title}
                </h3>

                <p className="text-sm md:text-base text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
                  {currentPromo.description}
                </p>
              </div>

              <div className="space-y-5 pt-6 border-t border-[#E6F0FA] dark:border-[#163659]">
                <div className="flex flex-wrap items-baseline gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#4B6E91] dark:text-[#7DA4CB] mb-0.5">
                      Harga Penawaran Khusus
                    </p>
                    <p className="font-display font-mono-nums text-2xl sm:text-3xl font-bold text-rose-600 dark:text-rose-400">
                      {currentPromo.promoPrice}
                    </p>
                  </div>

                  {currentPromo.originalPrice.trim() && (
                    <span className="font-mono-nums text-sm sm:text-base text-[#4B6E91] dark:text-[#7DA4CB] line-through">
                      {currentPromo.originalPrice}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      onTrackClick?.({
                        eventType: 'promo_click',
                        targetSection: 'promo',
                        label: `Promo: ${currentPromo.title}`,
                        itemTitle: currentPromo.title,
                      })
                    }
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{currentPromo.ctaLabel || 'Ambil Promo via WhatsApp'}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
