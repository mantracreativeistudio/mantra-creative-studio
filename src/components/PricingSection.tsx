import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, MessageCircle, SlidersHorizontal, X } from 'lucide-react';
import { AnalyticsEventType, AnalyticsSection, PricingPlan } from '../types';
import { buildWhatsappUrl, formatPricingOrderMessage } from '../lib/whatsapp';

interface PricingSectionProps {
  plans: PricingPlan[];
  agencyName: string;
  whatsappNumber: string;
  isAdmin: boolean;
  onOpenAdminPricing: () => void;
  onTrackClick?: (params: {
    eventType: AnalyticsEventType;
    targetSection: AnalyticsSection;
    label: string;
    itemTitle?: string;
  }) => void;
}

export function PricingSection({
  plans,
  agencyName,
  whatsappNumber,
  isAdmin,
  onOpenAdminPricing,
  onTrackClick,
}: PricingSectionProps) {
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!selectedPlan) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPlan(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedPlan]);

  const formattedMessage = useMemo(() => {
    if (!selectedPlan) return '';
    return formatPricingOrderMessage(selectedPlan, agencyName, {
      customerName,
      businessName,
      notes,
    });
  }, [selectedPlan, agencyName, customerName, businessName, notes]);

  const modalWhatsappUrl = useMemo(() => {
    if (!selectedPlan) return '#';
    return buildWhatsappUrl(whatsappNumber, formattedMessage);
  }, [selectedPlan, whatsappNumber, formattedMessage]);

  return (
    <section id="harga" className="py-16 md:py-24 border-b border-[#D3E3F3] dark:border-[#183B5E]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-2">
              Daftar Harga &amp; Pemesanan Langsung
            </p>
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] text-balance mb-3">
              Investasi Transparan untuk Setiap Tahap Pertumbuhan
            </h2>
            <p className="text-sm md:text-base text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
              Pilih paket yang sesuai kebutuhan Anda. Pemesanan terhubung langsung ke WhatsApp resmi kami dengan rincian paket terformat otomatis tanpa perantara.
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdminPricing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Ubah Daftar Harga</span>
            </button>
          )}
        </div>

        {plans.length === 0 ? (
          <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-10 text-center text-sm text-[#4B6E91] dark:text-[#7DA4CB]">
            {isAdmin
              ? 'Paket harga belum tersedia. Silakan tambahkan melalui Dashboard Admin.'
              : 'Paket harga sedang diperbarui. Hubungi kami via WhatsApp untuk penawaran terbaru.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {plans.map((plan, idx) => {
              const instantWaUrl = buildWhatsappUrl(
                whatsappNumber,
                formatPricingOrderMessage(plan, agencyName),
              );

              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.35,
                    delay: Math.min(idx * 0.06, 0.2),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`rounded-2xl p-7 flex flex-col justify-between transition-colors ${
                    plan.isRecommended
                      ? 'border-2 border-rose-600 dark:border-rose-500 bg-white dark:bg-[#0D2744]'
                      : 'border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs mb-3">
                      <span className="font-mono-nums text-[#4B6E91] dark:text-[#7DA4CB]">
                        Estimasi {plan.deliveryEstimate}
                      </span>
                      {plan.isRecommended && (
                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                          Paling Diminati
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-xl font-bold text-[#061B31] dark:text-[#F0F7FF] mb-2">
                      {plan.name}
                    </h3>
                    <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed mb-6">
                      {plan.subtitle}
                    </p>

                    <div className="pb-6 mb-6 border-b border-[#E6F0FA] dark:border-[#163659]">
                      <span
                        className={`font-display font-mono-nums text-3xl font-bold tracking-tight ${
                          plan.isRecommended
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-[#0284C7] dark:text-[#38BDF8]'
                        }`}
                      >
                        {plan.priceDisplay}
                      </span>
                      <span className="text-xs text-[#4B6E91] dark:text-[#7DA4CB] ml-1.5">
                        {plan.billingUnit}
                      </span>
                    </div>

                    <ul className="space-y-3 mb-8">
                      {plan.features.map((feature, fIdx) => (
                        <li
                          key={fIdx}
                          className="flex items-start gap-2.5 text-sm text-[#1E3F60] dark:text-[#D1E4F7]"
                        >
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              plan.isRecommended
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-[#0284C7] dark:text-[#38BDF8]'
                            }`}
                          />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[#E6F0FA] dark:border-[#163659]">
                    <button
                      type="button"
                      onClick={() => setSelectedPlan(plan)}
                      className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        plan.isRecommended
                          ? 'bg-rose-600 text-white hover:bg-rose-700'
                          : 'bg-[#0369A1] dark:bg-[#0284C7] text-white hover:bg-[#0284C7] dark:hover:bg-[#0EA5E9]'
                      }`}
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Pesan Paket via WhatsApp</span>
                    </button>

                    <a
                      href={instantWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        onTrackClick?.({
                          eventType: 'pricing_click',
                          targetSection: 'harga',
                          label: `Harga: ${plan.name} (Langsung)`,
                          itemTitle: plan.name,
                        })
                      }
                      className="block text-center text-xs font-medium text-[#4B6E91] dark:text-[#7DA4CB] hover:text-rose-600 dark:hover:text-rose-400 transition-colors py-1"
                    >
                      Kirim pesan cepat langsung tanpa isi catatan
                    </a>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Pemesanan WhatsApp Otomatis dengan Preview Pesan Terformat */}
      <AnimatePresence>
        {selectedPlan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-[#030D18]/80 backdrop-blur-xs"
            onClick={() => setSelectedPlan(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="wa-order-title"
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] text-[#061B31] dark:text-[#F0F7FF] shadow-2xl p-6 md:p-8"
            >
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-1">
                    Pemesanan Otomatis WhatsApp
                  </p>
                  <h3
                    id="wa-order-title"
                    className="font-display text-2xl font-bold text-[#061B31] dark:text-[#F0F7FF]"
                  >
                    {selectedPlan.name}
                  </h3>
                  <p className="font-mono-nums text-sm text-[#0284C7] dark:text-[#38BDF8] font-medium mt-1">
                    {selectedPlan.priceDisplay} {selectedPlan.billingUnit} · Estimasi{' '}
                    {selectedPlan.deliveryEstimate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  aria-label="Tutup jendela pemesanan"
                  className="w-10 h-10 rounded-full border border-[#C5DAF0] dark:border-[#1B426A] flex items-center justify-center text-[#284B6E] dark:text-[#B4CEE8] hover:border-rose-500 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label
                    htmlFor="wa-customer-name"
                    className="block text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5"
                  >
                    Nama Anda (Opsional)
                  </label>
                  <input
                    id="wa-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Andi Pratama"
                    maxLength={80}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="wa-business-name"
                    className="block text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5"
                  >
                    Nama Perusahaan / Brand (Opsional)
                  </label>
                  <input
                    id="wa-business-name"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Contoh: PT Karya Sejahtera"
                    maxLength={80}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="mb-5">
                <label
                  htmlFor="wa-notes"
                  className="block text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5"
                >
                  Catatan Kebutuhan Singkat (Opsional)
                </label>
                <textarea
                  id="wa-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Misal: Target peluncuran bulan depan, butuh integrasi katalog produk..."
                  maxLength={300}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="mb-6">
                <p className="text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5">
                  Pratinjau Pesan WhatsApp Otomatis
                </p>
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed p-4 rounded-xl border border-[#D3E3F3] dark:border-[#183B5E] bg-[#F3F8FD] dark:bg-[#051324] text-[#284B6E] dark:text-[#B4CEE8] max-h-48 overflow-y-auto">
                  {formattedMessage}
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPlan(null)}
                  className="px-4 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-sm font-medium text-[#284B6E] dark:text-[#B4CEE8] hover:bg-[#E6F0FA] dark:hover:bg-[#112E4F] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <a
                  href={modalWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    onTrackClick?.({
                      eventType: 'pricing_click',
                      targetSection: 'harga',
                      label: `Harga: ${selectedPlan.name}`,
                      itemTitle: selectedPlan.name,
                    });
                    setSelectedPlan(null);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Kirim Langsung ke WhatsApp</span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
