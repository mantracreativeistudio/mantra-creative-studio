export type ProjectCategory =
  | 'Web Platform'
  | 'Mobile App'
  | 'Brand System'
  | 'SaaS & Product';

export type ClientLogoStyle = 'geometric' | 'monogram' | 'typographic' | 'grid';

export type ContactStatus = 'Baru' | 'Dihubungi' | 'Selesai';

export interface SiteSettings {
  id: string;
  agencyName: string;
  tagline: string;
  whatsappNumber: string;
  contactEmail: string;
  officeLocation: string;
  heroHeadline: string;
  heroSubheadline: string;
  logoUrl: string;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  title: string;
  client: string;
  category: ProjectCategory;
  year: string;
  impactMetric: string;
  summary: string;
  challenge: string;
  solution: string;
  deliverables: string[];
  imageUrl: string;
  liveUrl: string;
  featured: boolean;
  orderIndex: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClientItem {
  id: string;
  name: string;
  industry: string;
  projectScope: string;
  resultHighlight: string;
  logoStyle: ClientLogoStyle;
  websiteUrl: string;
  orderIndex: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  role: string;
  company: string;
  quote: string;
  outcomeMetric: string;
  rating: number;
  orderIndex: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PricingPlan {
  id: string;
  name: string;
  subtitle: string;
  priceDisplay: string;
  billingUnit: string;
  deliveryEstimate: string;
  features: string[];
  isRecommended: boolean;
  whatsappTemplate: string;
  orderIndex: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  company: string;
  serviceInterest: string;
  budgetRange: string;
  message: string;
  status: ContactStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ServiceIconKey = 'palette' | 'share' | 'globe' | 'megaphone' | 'layers';

export interface ServiceItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  priceEstimate: string;
  turnaround: string;
  subServices: string[];
  iconKey: ServiceIconKey;
  imageUrl: string;
  featured: boolean;
  orderIndex: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PromoItem {
  id: string;
  title: string;
  badgeText: string;
  tagline: string;
  description: string;
  promoPrice: string;
  originalPrice: string;
  validUntil: string;
  imageUrl: string;
  ctaLabel: string;
  isActive: boolean;
  isHighlighted: boolean;
  orderIndex: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AnalyticsEventType =
  | 'page_view'
  | 'promo_click'
  | 'service_click'
  | 'pricing_click'
  | 'whatsapp_click';

export type AnalyticsSection =
  | 'website'
  | 'hero'
  | 'promo'
  | 'layanan'
  | 'harga'
  | 'kontak'
  | 'footer';

export type AnalyticsDeviceType = 'Desktop' | 'Mobile' | 'Tablet';

export interface AnalyticsEvent {
  id: string;
  eventType: AnalyticsEventType;
  targetSection: AnalyticsSection;
  label: string;
  itemTitle: string;
  deviceType: AnalyticsDeviceType;
  referrerSource: string;
  visitorId: string;
  createdAt?: unknown;
}
