import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Globe,
  Layers,
  Megaphone,
  MessageCircle,
  Palette,
  Share2,
  X,
} from 'lucide-react';
import { AnalyticsEventType, AnalyticsSection, ServiceIconKey, ServiceItem } from '../types';
import { buildWhatsappUrl, formatServiceOrderMessage } from '../lib/whatsapp';

interface ServicesMenuSectionProps {
  services: ServiceItem[];
  agencyName: string;
  whatsappNumber: string;
  onTrackClick?: (params: {
    eventType: AnalyticsEventType;
    targetSection: AnalyticsSection;
    label: string;
    itemTitle?: string;
  }) => void;
}

function ServiceIcon({ iconKey, className }: { iconKey: ServiceIconKey; className?: string }) {
  switch (iconKey) {
    case 'palette':
      return <Palette className={className} />;
    case 'share':
      return <Share2 className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'megaphone':
      return <Megaphone className={className} />;
    default:
      return <Layers className={className} />;
  }
}

export function ServicesMenuSection({
  services,
  agencyName,
  whatsappNumber,
  onTrackClick,
}: ServicesMenuSectionProps) {
  const categories = useMemo(() => {
    const unique = Array.from(new Set(services.map((s) => s.category).filter(Boolean)));
    return ['Semua Layanan', ...unique];
  }, [services]);

  const [activeCategory, setActiveCategory] = useState<string>('Semua Layanan');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [customNotes, setCustomNotes] = useState('');

  useEffect(() => {
    if (!categories.includes(activeCategory)) {
      setActiveCategory('Semua Layanan');
    }
  }, [categories, activeCategory]);

  const filteredServices =
    activeCategory === 'Semua Layanan'
      ? services
      : services.filter((service) => service.category === activeCategory);

  const openServiceModal = (service: ServiceItem) => {
    setSelectedService(service);
    setCustomNotes('');
  };

  useEffect(() => {
    if (!selectedService) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedService(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedService]);

  const formattedOrderMessage = useMemo(() => {
    if (!selectedService) return '';
    return formatServiceOrderMessage(selectedService, agencyName, [], customNotes);
  }, [selectedService, agencyName, customNotes]);

  return (
    <section id="layanan" className="py-16 md:py-24 border-b border-[#D3E3F3] dark:border-[#183B5E]">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Header & Interactive Menu Filter */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-2">
              Layanan &amp; Jasa
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] text-balance mb-3">
              Layanan Kreatif & Digital Terpadu untuk Bisnis Anda
            </h2>
            <p className="text-sm md:text-base text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
              Pilih kategori layanan di bawah ini sesuai kebutuhan bisnis Anda dan pesan langsung melalui WhatsApp.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter menu layanan dan jasa"
            className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#E6F0FA] dark:bg-[#0A2038] border border-[#C5DAF0] dark:border-[#1B426A] self-start lg:self-auto"
          >
            {categories.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`relative px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-white'
                      : 'text-[#284B6E] dark:text-[#9FC2E6] hover:text-[#061B31] dark:hover:text-[#F0F7FF]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="serviceMenuFilter"
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 rounded-lg bg-rose-600 shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Service Menu Cards */}
        {filteredServices.length === 0 ? (
          <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-12 text-center">
            <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8]">
              Belum ada layanan pada kategori {activeCategory}.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {filteredServices.map((service) => {
              const quickWaUrl = buildWhatsappUrl(
                whatsappNumber,
                formatServiceOrderMessage(service, agencyName),
              );

              return (
                <motion.article
                  key={service.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className={`group rounded-2xl border bg-white dark:bg-[#0A2038] p-6 md:p-7 flex flex-col justify-between transition-colors ${
                    service.featured
                      ? 'border-[#0284C7]/60 dark:border-[#38BDF8]/50'
                      : 'border-[#D3E3F3] dark:border-[#183B5E] hover:border-[#0284C7] dark:hover:border-[#38BDF8]'
                  }`}
                >
                  <div>
                    {/* Card Header: Icon + Meta */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                          <ServiceIcon iconKey={service.iconKey} className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[#0284C7] dark:text-[#38BDF8]">
                            {service.category}
                          </p>
                          <p className="font-mono-nums text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                            Estimasi {service.turnaround}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="font-mono-nums text-sm font-bold text-[#061B31] dark:text-[#F0F7FF]">
                          {service.priceEstimate}
                        </p>
                      </div>
                    </div>

                    {/* Title & Description */}
                    <h3 className="font-display text-xl md:text-2xl font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] mb-2">
                      {service.title}
                    </h3>
                    <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed mb-6">
                      {service.summary}
                    </p>
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-5 border-t border-[#E6F0FA] dark:border-[#163659] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => openServiceModal(service)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs md:text-sm font-semibold hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Pesan Layanan</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>

                    <a
                      href={quickWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        onTrackClick?.({
                          eventType: 'service_click',
                          targetSection: 'layanan',
                          label: `Layanan: ${service.title} (Langsung)`,
                          itemTitle: service.title,
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-xs md:text-sm font-semibold text-[#0284C7] dark:text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Konsultasi WhatsApp</span>
                    </a>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Service Sub-Item Selection Modal */}
      <AnimatePresence>
        {selectedService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-[#030D18]/80 backdrop-blur-xs"
            onClick={() => setSelectedService(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="service-menu-modal-title"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] text-[#061B31] dark:text-[#F0F7FF] shadow-2xl p-6 md:p-8"
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0 mt-0.5">
                    <ServiceIcon iconKey={selectedService.iconKey} className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                      {selectedService.category} · {selectedService.turnaround}
                    </p>
                    <h3
                      id="service-menu-modal-title"
                      className="font-display text-2xl font-bold text-[#061B31] dark:text-[#F0F7FF]"
                    >
                      {selectedService.title}
                    </h3>
                    <p className="font-mono-nums text-sm font-semibold text-rose-600 dark:text-rose-400 mt-0.5">
                      {selectedService.priceEstimate}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  aria-label="Tutup menu layanan"
                  className="w-10 h-10 rounded-full border border-[#C5DAF0] dark:border-[#1B426A] flex items-center justify-center text-[#284B6E] dark:text-[#B4CEE8] hover:border-rose-500 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed mb-6">
                {selectedService.summary}
              </p>

              {/* Optional Custom Notes */}
              <div className="mb-6">
                <label
                  htmlFor="service-order-notes"
                  className="block text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5"
                >
                  Catatan Kebutuhan / Ukuran / Jumlah (Opsional)
                </label>
                <textarea
                  id="service-order-notes"
                  rows={2}
                  maxLength={300}
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="Contoh: Butuh desain banner ukuran 3x1m dan stiker kemasan 100 pcs untuk promo bulan ini..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#E6F0FA] dark:border-[#163659]">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="px-4 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-sm font-medium text-[#284B6E] dark:text-[#B4CEE8] hover:bg-[#E6F0FA] dark:hover:bg-[#112E4F] transition-colors cursor-pointer"
                >
                  Tutup
                </button>
                <a
                  href={buildWhatsappUrl(whatsappNumber, formattedOrderMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    onTrackClick?.({
                      eventType: 'service_click',
                      targetSection: 'layanan',
                      label: `Layanan: ${selectedService.title}`,
                      itemTitle: selectedService.title,
                    });
                    setSelectedService(null);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Pesan Layanan via WhatsApp</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
