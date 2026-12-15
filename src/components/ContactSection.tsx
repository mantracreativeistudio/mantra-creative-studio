import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { AnalyticsEventType, AnalyticsSection, PricingPlan, ServiceItem, SiteSettings } from '../types';
import { isValidEmail, LIMITS, normalizeWhatsappDigits } from '../lib/validation';
import { buildWhatsappUrl, formatContactLeadMessage } from '../lib/whatsapp';

interface ContactSectionProps {
  settings: SiteSettings;
  plans: PricingPlan[];
  services: ServiceItem[];
  onSubmitMessage: (data: {
    name: string;
    email: string;
    whatsapp: string;
    company: string;
    serviceInterest: string;
    budgetRange: string;
    message: string;
  }) => Promise<void>;
  onTrackClick?: (params: {
    eventType: AnalyticsEventType;
    targetSection: AnalyticsSection;
    label: string;
    itemTitle?: string;
  }) => void;
}

const BUDGET_OPTIONS = [
  'Di bawah Rp 20 Juta',
  'Rp 20 Juta – Rp 45 Juta',
  'Rp 45 Juta – Rp 80 Juta',
  'Di atas Rp 80 Juta',
];

export function ContactSection({
  settings,
  plans,
  services,
  onSubmitMessage,
  onTrackClick,
}: ContactSectionProps) {
  const serviceOptions = Array.from(
    new Set([
      ...services.map((s) => s.title),
      ...plans.map((p) => p.name),
      'Konsultasi Produk Kustom',
    ]),
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [company, setCompany] = useState('');
  const [serviceInterest, setServiceInterest] = useState(serviceOptions[0] || 'Web Platform');
  const [budgetRange, setBudgetRange] = useState(BUDGET_OPTIONS[1]);
  const [message, setMessage] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedPayload, setSubmittedPayload] = useState<{
    name: string;
    company: string;
    serviceInterest: string;
    budgetRange: string;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanWa = normalizeWhatsappDigits(whatsapp);
    const cleanMessage = message.trim();

    if (cleanName.length < LIMITS.contactMessage.name.min) {
      setErrorMsg('Mohon masukkan nama lengkap minimal 2 karakter.');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setErrorMsg('Mohon masukkan alamat email yang valid.');
      return;
    }
    if (cleanWa.length < 8) {
      setErrorMsg('Mohon masukkan nomor WhatsApp aktif minimal 8 digit.');
      return;
    }
    if (cleanMessage.length < LIMITS.contactMessage.message.min) {
      setErrorMsg('Mohon jelaskan kebutuhan proyek minimal 5 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitMessage({
        name: cleanName,
        email: cleanEmail,
        whatsapp: cleanWa,
        company: company.trim(),
        serviceInterest,
        budgetRange,
        message: cleanMessage,
      });

      setSubmittedPayload({
        name: cleanName,
        company: company.trim(),
        serviceInterest,
        budgetRange,
        message: cleanMessage,
      });

      setName('');
      setEmail('');
      setWhatsapp('');
      setCompany('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? 'Gagal mengirim pesan. Periksa koneksi Anda dan coba kembali.'
          : 'Terjadi kesalahan saat mengirim formulir.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="kontak" className="py-16 md:py-24">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Kolom Informasi Kontak */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-2">
                Formulir Kontak &amp; Konsultasi
              </p>
              <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[#061B31] dark:text-[#F0F7FF] text-balance mb-4">
                Diskusikan Target Digital Anda Bersama Kami
              </h2>
              <p className="text-sm md:text-base text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed mb-8">
                Isi ringkasan kebutuhan Anda melalui formulir ini atau hubungi tim kami langsung melalui WhatsApp. Setiap pesan tersimpan langsung ke ruang kerja admin kami untuk respons cepat.
              </p>

              <div className="space-y-4 pt-6 border-t border-[#D3E3F3] dark:border-[#183B5E] text-sm">
                <div className="flex items-start gap-3">
                  <MessageCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">WhatsApp Resmi</p>
                    <a
                      href={buildWhatsappUrl(
                        settings.whatsappNumber,
                        `Halo tim ${settings.agencyName}, saya ingin berkonsultasi mengenai proyek baru.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        onTrackClick?.({
                          eventType: 'whatsapp_click',
                          targetSection: 'kontak',
                          label: 'Kontak: WhatsApp Resmi',
                          itemTitle: 'Konsultasi Langsung',
                        })
                      }
                      className="font-mono-nums font-semibold text-[#061B31] dark:text-[#F0F7FF] hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                    >
                      +{settings.whatsappNumber}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">Email Studio</p>
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="font-medium text-[#061B31] dark:text-[#F0F7FF] hover:text-[#0284C7] dark:hover:text-[#38BDF8] transition-colors"
                    >
                      {settings.contactEmail}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">Lokasi Studio</p>
                    <p className="font-medium text-[#061B31] dark:text-[#F0F7FF]">
                      {settings.officeLocation}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Formulir Kontak Lengkap */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-6 md:p-8">
              {submittedPayload ? (
                <div className="py-8 space-y-5">
                  <div className="flex items-center gap-3 text-[#0284C7] dark:text-[#38BDF8]">
                    <CheckCircle2 className="w-6 h-6 shrink-0" />
                    <h3 className="font-display text-xl font-bold text-[#061B31] dark:text-[#F0F7FF]">
                      Brief Proyek Berhasil Dikirim
                    </h3>
                  </div>
                  <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
                    Terima kasih, <span className="font-semibold">{submittedPayload.name}</span>. Data brief Anda sudah masuk secara real-time ke sistem kami dan akan ditindaklanjuti dalam 1x24 jam kerja.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={buildWhatsappUrl(
                        settings.whatsappNumber,
                        formatContactLeadMessage({
                          agencyName: settings.agencyName,
                          ...submittedPayload,
                        }),
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        onTrackClick?.({
                          eventType: 'whatsapp_click',
                          targetSection: 'kontak',
                          label: `Kontak: Salinan Brief (${submittedPayload.serviceInterest})`,
                          itemTitle: submittedPayload.serviceInterest,
                        })
                      }
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Kirim Salinan via WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedPayload(null)}
                      className="px-4 py-3 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-sm font-medium text-[#284B6E] dark:text-[#B4CEE8] hover:bg-[#E6F0FA] dark:hover:bg-[#112E4F] transition-colors cursor-pointer"
                    >
                      Kirim Pesan Lain
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium text-rose-700 dark:text-rose-300"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5"
                      >
                        Nama Lengkap *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        maxLength={LIMITS.contactMessage.name.max}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nama lengkap Anda"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5"
                      >
                        Email Bisnis *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={LIMITS.contactMessage.email.max}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@perusahaan.com"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-whatsapp"
                        className="block text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5"
                      >
                        Nomor WhatsApp *
                      </label>
                      <input
                        id="contact-whatsapp"
                        type="tel"
                        required
                        maxLength={LIMITS.contactMessage.whatsapp.max}
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="0812xxxxxxxx atau 62812xxxxxxxx"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-company"
                        className="block text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5"
                      >
                        Perusahaan / Organisasi
                      </label>
                      <input
                        id="contact-company"
                        type="text"
                        maxLength={LIMITS.contactMessage.companyMax}
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Opsional"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-service"
                        className="block text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5"
                      >
                        Paket / Layanan Diminati
                      </label>
                      <select
                        id="contact-service"
                        value={serviceInterest}
                        onChange={(e) => setServiceInterest(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500"
                      >
                        {serviceOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-budget"
                        className="block text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5"
                      >
                        Estimasi Anggaran
                      </label>
                      <select
                        id="contact-budget"
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500"
                      >
                        {BUDGET_OPTIONS.map((budget) => (
                          <option key={budget} value={budget}>
                            {budget}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium text-[#1E3F60] dark:text-[#B4CEE8] mb-1.5"
                    >
                      Ringkasan Kebutuhan Proyek *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      maxLength={LIMITS.contactMessage.message.max}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ceritakan tujuan proyek, fitur utama yang dibutuhkan, serta target waktu peluncuran..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                      Data Anda aman dan hanya digunakan untuk keperluan konsultasi proyek.
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Mengirim...' : 'Kirim Brief'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
