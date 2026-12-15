import { PricingPlan, ProjectItem, PromoItem, ServiceItem } from '../types';
import { normalizeWhatsappDigits } from './validation';

export function buildWhatsappUrl(phone: string, message: string): string {
  const digits = normalizeWhatsappDigits(phone) || '6281234567890';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export interface PlanOrderDetails {
  customerName?: string;
  businessName?: string;
  notes?: string;
}

export function formatPricingOrderMessage(
  plan: PricingPlan,
  agencyName: string,
  details?: PlanOrderDetails,
): string {
  const featuresList = plan.features.map((f) => `- ${f}`).join('\n');
  const customerLine = details?.customerName?.trim()
    ? `Nama: ${details.customerName.trim()}`
    : '';
  const businessLine = details?.businessName?.trim()
    ? `Perusahaan / Brand: ${details.businessName.trim()}`
    : '';
  const notesLine = details?.notes?.trim()
    ? `\nCatatan Tambahan:\n${details.notes.trim()}`
    : '';
  const templateIntro = plan.whatsappTemplate?.trim()
    ? `${plan.whatsappTemplate.trim()}\n\n`
    : `Halo tim ${agencyName}, saya ingin memesan paket layanan berikut:\n\n`;

  const clientBlock = [customerLine, businessLine].filter(Boolean).join('\n');

  return `${templateIntro}*Detail Paket Pilihan*
Paket: ${plan.name}
Harga: ${plan.priceDisplay} ${plan.billingUnit}
Estimasi Pengerjaan: ${plan.deliveryEstimate}

*Cakupan Layanan:*
${featuresList}${clientBlock ? `\n\n*Data Pemesan:*\n${clientBlock}` : ''}${notesLine}

Mohon info jadwal diskusi awal dan langkah selanjutnya. Terima kasih!`;
}

export function formatProjectInquiryMessage(
  project: ProjectItem,
  agencyName: string,
): string {
  return `Halo tim ${agencyName}, saya melihat studi kasus *${project.title}* (${project.category}) di portfolio Anda dan tertarik membuat proyek serupa. Boleh kita jadwalkan konsultasi?`;
}

export function formatServiceOrderMessage(
  service: ServiceItem,
  agencyName: string,
  selectedSubServices: string[] = [],
  notes?: string,
): string {
  const chosenBlock =
    selectedSubServices.length > 0
      ? `\n\n*Kebutuhan Jasa yang Dipilih:*\n${selectedSubServices.map((item) => `- ${item}`).join('\n')}`
      : '';

  const notesBlock = notes?.trim() ? `\n\nCatatan Tambahan:\n${notes.trim()}` : '';

  return `Halo tim ${agencyName}, saya tertarik memesan layanan *${service.title}* (${service.priceEstimate}).${chosenBlock}${notesBlock}

Mohon informasi langkah selanjutnya & estimasi pengerjaannya. Terima kasih!`;
}

export function formatPromoOrderMessage(
  promo: PromoItem,
  agencyName: string,
  notes?: string,
): string {
  const priceLine = promo.originalPrice.trim()
    ? `${promo.promoPrice} (dari harga normal ${promo.originalPrice})`
    : promo.promoPrice;
  const notesBlock = notes?.trim() ? `\n\nCatatan Kebutuhan:\n${notes.trim()}` : '';

  return `Halo tim ${agencyName}, saya tertarik mengambil penawaran *${promo.title}* (${promo.badgeText}) dengan harga promo *${priceLine}*.${notesBlock}

Mohon info ketersediaan slot dan langkah pemesanannya. Terima kasih!`;
}

export function formatContactLeadMessage(params: {
  agencyName: string;
  name: string;
  company?: string;
  serviceInterest: string;
  budgetRange: string;
  message: string;
}): string {
  return `Halo tim ${params.agencyName}, saya baru saja mengirimkan brief melalui website.

Nama: ${params.name}${params.company ? `\nPerusahaan: ${params.company}` : ''}
Layanan: ${params.serviceInterest}
Estimasi Anggaran: ${params.budgetRange}

Ringkasan Kebutuhan:
${params.message}`;
}
