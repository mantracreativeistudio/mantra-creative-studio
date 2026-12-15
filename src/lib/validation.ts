// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const LIMITS = {
  siteSettings: {
    agencyName: { min: 2, max: 80 },
    tagline: { min: 4, max: 160 },
    whatsappNumber: { min: 8, max: 18, pattern: /^[0-9]{8,18}$/ },
    contactEmail: { min: 5, max: 120 },
    officeLocation: { min: 2, max: 120 },
    heroHeadline: { min: 5, max: 160 },
    heroSubheadline: { min: 10, max: 320 },
    logoUrlMax: 500,
  },
  project: {
    title: { min: 2, max: 100 },
    client: { min: 2, max: 80 },
    year: { min: 4, max: 10 },
    impactMetric: { min: 2, max: 100 },
    summary: { min: 10, max: 450 },
    challenge: { min: 10, max: 700 },
    solution: { min: 10, max: 700 },
    deliverablesMax: 8,
    deliverableItemMax: 50,
    imageUrlMax: 500,
    liveUrlMax: 300,
  },
  client: {
    name: { min: 2, max: 80 },
    industry: { min: 2, max: 80 },
    projectScope: { min: 2, max: 120 },
    resultHighlight: { min: 2, max: 120 },
    websiteUrlMax: 300,
  },
  testimonial: {
    authorName: { min: 2, max: 80 },
    role: { min: 2, max: 80 },
    company: { min: 2, max: 80 },
    quote: { min: 10, max: 500 },
    outcomeMetric: { min: 2, max: 100 },
  },
  pricingPlan: {
    name: { min: 2, max: 80 },
    subtitle: { min: 4, max: 160 },
    priceDisplay: { min: 2, max: 50 },
    billingUnit: { min: 1, max: 40 },
    deliveryEstimate: { min: 2, max: 60 },
    featuresMax: 12,
    featureItemMax: 100,
    whatsappTemplateMax: 400,
  },
  contactMessage: {
    name: { min: 2, max: 100 },
    email: { min: 5, max: 120 },
    whatsapp: { min: 8, max: 24 },
    companyMax: 100,
    serviceInterest: { min: 2, max: 80 },
    budgetRange: { min: 2, max: 60 },
    message: { min: 5, max: 1200 },
  },
  service: {
    title: { min: 2, max: 100 },
    category: { min: 2, max: 60 },
    summary: { min: 10, max: 400 },
    priceEstimate: { min: 2, max: 80 },
    turnaround: { min: 2, max: 60 },
    subServicesMax: 16,
    subServiceItemMax: 80,
    imageUrlMax: 500,
  },
  promo: {
    title: { min: 2, max: 100 },
    badgeText: { min: 2, max: 40 },
    tagline: { min: 4, max: 140 },
    description: { min: 10, max: 500 },
    promoPrice: { min: 2, max: 50 },
    originalPriceMax: 50,
    validUntilMax: 60,
    imageUrlMax: 500,
    ctaLabel: { min: 2, max: 40 },
  },
  analyticsEvent: {
    label: { min: 2, max: 120 },
    itemTitleMax: 100,
    referrerSource: { min: 1, max: 80 },
    visitorId: { min: 4, max: 64 },
  },
} as const;

export function clampString(value: string, max: number): string {
  return value.trim().slice(0, max);
}

export function normalizeWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`.slice(0, 18);
  }
  return digits.slice(0, 18);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidDocId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}
