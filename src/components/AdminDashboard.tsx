import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  Database,
  Eye,
  Globe,
  Image as ImageIcon,
  Inbox,
  Layers,
  LogIn,
  LogOut,
  MessageCircle,
  Monitor,
  Moon,
  MousePointerClick,
  Plus,
  Quote,
  RotateCcw,
  Settings,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Sun,
  Tablet,
  Tag,
  Trash2,
  Users,
  Edit3,
} from 'lucide-react';
import { useAgencyData } from '../context/AgencyDataContext';
import { StudioLogoMark } from './Navbar';
import {
  DEFAULT_PROMOS,
  DEFAULT_SERVICES,
  PRESET_PROJECT_IMAGES,
  PRESET_PROMO_IMAGES,
} from '../data/defaultData';
import { PRIMARY_ADMIN_EMAIL } from '../firebase';
import { formatAnalyticsTimestamp } from '../lib/analytics';
import { LIMITS, normalizeWhatsappDigits } from '../lib/validation';
import { buildWhatsappUrl } from '../lib/whatsapp';
import {
  AnalyticsEventType,
  ClientItem,
  ClientLogoStyle,
  ContactStatus,
  PricingPlan,
  PromoItem,
  ServiceIconKey,
  ServiceItem,
  TestimonialItem,
} from '../types';

type AdminTab =
  | 'analytics'
  | 'promos'
  | 'pricing'
  | 'projects'
  | 'clients'
  | 'testimonials'
  | 'settings';

interface AdminDashboardProps {
  initialTab?: AdminTab;
  isDark: boolean;
  onToggleTheme: () => void;
  onBackToPortfolio: () => void;
}

export function AdminDashboard({
  initialTab = 'pricing',
  isDark,
  onToggleTheme,
  onBackToPortfolio,
}: AdminDashboardProps) {
  const {
    settings,
    promos,
    services,
    clients,
    testimonials,
    pricingPlans,
    contactMessages,
    analyticsEvents,
    storedPromoIds,
    storedServiceIds,
    storedClientIds,
    storedTestimonialIds,
    storedPlanIds,
    hasStoredSettings,
    user,
    isAdmin,
    checkingAdmin,
    signInAdmin,
    signOutAdmin,
    saveSiteSettings,
    savePromo,
    deletePromo,
    saveService,
    deleteService,
    saveClient,
    deleteClient,
    saveTestimonial,
    deleteTestimonial,
    savePricingPlan,
    deletePricingPlan,
    updateContactStatus,
    deleteContactMessage,
    deleteAnalyticsEvent,
    clearAnalyticsEvents,
    seedAllDefaults,
    restoreDefaultServices,
    restoreDefaultPromos,
  } = useAgencyData();

  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [analyticsFilter, setAnalyticsFilter] = useState<'all' | 'clicks' | 'views'>('all');
  const [confirmClearLogs, setConfirmClearLogs] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 4500);
  };

  // =========================================================
  // Site Settings State
  // =========================================================
  const [settingsForm, setSettingsForm] = useState({
    agencyName: settings.agencyName,
    tagline: settings.tagline,
    whatsappNumber: settings.whatsappNumber,
    contactEmail: settings.contactEmail,
    officeLocation: settings.officeLocation,
    heroHeadline: settings.heroHeadline,
    heroSubheadline: settings.heroSubheadline,
    logoUrl: settings.logoUrl,
  });

  useEffect(() => {
    setSettingsForm({
      agencyName: settings.agencyName,
      tagline: settings.tagline,
      whatsappNumber: settings.whatsappNumber,
      contactEmail: settings.contactEmail,
      officeLocation: settings.officeLocation,
      heroHeadline: settings.heroHeadline,
      heroSubheadline: settings.heroSubheadline,
      logoUrl: settings.logoUrl,
    });
  }, [settings]);

  // =========================================================
  // Pricing Editor State
  // =========================================================
  const [editingPlan, setEditingPlan] = useState<{
    id: string;
    isNew: boolean;
    name: string;
    subtitle: string;
    priceDisplay: string;
    billingUnit: string;
    deliveryEstimate: string;
    featuresText: string;
    isRecommended: boolean;
    whatsappTemplate: string;
    orderIndex: number;
  } | null>(null);

  const openPlanEditor = (plan?: PricingPlan) => {
    if (plan) {
      setEditingPlan({
        id: plan.id,
        isNew: false,
        name: plan.name,
        subtitle: plan.subtitle,
        priceDisplay: plan.priceDisplay,
        billingUnit: plan.billingUnit,
        deliveryEstimate: plan.deliveryEstimate,
        featuresText: plan.features.join('\n'),
        isRecommended: plan.isRecommended,
        whatsappTemplate: plan.whatsappTemplate,
        orderIndex: plan.orderIndex,
      });
    } else {
      setEditingPlan({
        id: '',
        isNew: true,
        name: '',
        subtitle: '',
        priceDisplay: 'Rp 25.000.000',
        billingUnit: '/ proyek',
        deliveryEstimate: '3–4 Minggu',
        featuresText: 'Desain UI/UX Kustom\nAnimasi Framer Motion\nIntegrasi WhatsApp Otomatis',
        isRecommended: false,
        whatsappTemplate: '',
        orderIndex: pricingPlans.length + 1,
      });
    }
  };

  // =========================================================
  // Service Menu Editor State
  // =========================================================
  const [editingService, setEditingService] = useState<{
    id: string;
    isNew: boolean;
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
  } | null>(null);

  const openServiceEditor = (service?: ServiceItem) => {
    if (service) {
      setEditingService({
        id: service.id,
        isNew: false,
        title: service.title,
        category: service.category,
        summary: service.summary,
        priceEstimate: service.priceEstimate,
        turnaround: service.turnaround,
        subServices:
          service.subServices.length > 0 ? service.subServices : ['Konsultasi & Eksekusi'],
        iconKey: service.iconKey,
        imageUrl: service.imageUrl,
        featured: service.featured,
        orderIndex: service.orderIndex,
      });
    } else {
      setEditingService({
        id: '',
        isNew: true,
        title: '',
        category: 'Desain & Cetak',
        summary: '',
        priceEstimate: 'Mulai Rp 250.000',
        turnaround: '2–5 Hari Kerja',
        subServices: ['Konsultasi & Eksekusi'],
        iconKey: 'palette',
        imageUrl: PRESET_PROJECT_IMAGES[0].url,
        featured: false,
        orderIndex: services.length + 1,
      });
    }
  };

  // =========================================================
  // Client Editor State
  // =========================================================
  const [editingClient, setEditingClient] = useState<{
    id: string;
    isNew: boolean;
    name: string;
    industry: string;
    projectScope: string;
    resultHighlight: string;
    logoStyle: ClientLogoStyle;
    websiteUrl: string;
    orderIndex: number;
  } | null>(null);

  const openClientEditor = (client?: ClientItem) => {
    if (client) {
      setEditingClient({
        id: client.id,
        isNew: false,
        name: client.name,
        industry: client.industry,
        projectScope: client.projectScope,
        resultHighlight: client.resultHighlight,
        logoStyle: client.logoStyle,
        websiteUrl: client.websiteUrl,
        orderIndex: client.orderIndex,
      });
    } else {
      setEditingClient({
        id: '',
        isNew: true,
        name: '',
        industry: '',
        projectScope: '',
        resultHighlight: '',
        logoStyle: 'geometric',
        websiteUrl: '',
        orderIndex: clients.length + 1,
      });
    }
  };

  // =========================================================
  // Testimonial Editor State
  // =========================================================
  const [editingTestimonial, setEditingTestimonial] = useState<{
    id: string;
    isNew: boolean;
    authorName: string;
    role: string;
    company: string;
    quote: string;
    outcomeMetric: string;
    rating: number;
    orderIndex: number;
  } | null>(null);

  const openTestimonialEditor = (item?: TestimonialItem) => {
    if (item) {
      setEditingTestimonial({
        id: item.id,
        isNew: false,
        authorName: item.authorName,
        role: item.role,
        company: item.company,
        quote: item.quote,
        outcomeMetric: item.outcomeMetric,
        rating: item.rating,
        orderIndex: item.orderIndex,
      });
    } else {
      setEditingTestimonial({
        id: '',
        isNew: true,
        authorName: '',
        role: '',
        company: '',
        quote: '',
        outcomeMetric: '',
        rating: 5,
        orderIndex: testimonials.length + 1,
      });
    }
  };

  // =========================================================
  // Promo & Produk Unggulan Editor State
  // =========================================================
  const [editingPromo, setEditingPromo] = useState<{
    id: string;
    isNew: boolean;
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
  } | null>(null);

  const openPromoEditor = (promo?: PromoItem) => {
    if (promo) {
      setEditingPromo({
        id: promo.id,
        isNew: false,
        title: promo.title,
        badgeText: promo.badgeText,
        tagline: promo.tagline,
        description: promo.description,
        promoPrice: promo.promoPrice,
        originalPrice: promo.originalPrice,
        validUntil: promo.validUntil,
        imageUrl: promo.imageUrl,
        ctaLabel: promo.ctaLabel,
        isActive: promo.isActive,
        isHighlighted: promo.isHighlighted,
        orderIndex: promo.orderIndex,
      });
    } else {
      setEditingPromo({
        id: '',
        isNew: true,
        title: '',
        badgeText: 'Promo Terbaru',
        tagline: '',
        description: '',
        promoPrice: 'Rp 950.000',
        originalPrice: 'Rp 1.500.000',
        validUntil: 'Berlaku hingga akhir bulan ini',
        imageUrl: PRESET_PROMO_IMAGES[0].url,
        ctaLabel: 'Ambil Promo via WhatsApp',
        isActive: true,
        isHighlighted: promos.length === 0,
        orderIndex: promos.length + 1,
      });
    }
  };

  const needsInitialSeed =
    !hasStoredSettings ||
    storedPromoIds.size === 0 ||
    storedServiceIds.size === 0 ||
    storedClientIds.size === 0 ||
    storedTestimonialIds.size === 0 ||
    storedPlanIds.size === 0;

  const hasMissingDefaultServices = DEFAULT_SERVICES.some(
    (item) => !storedServiceIds.has(item.id),
  );

  const hasMissingDefaultPromos = DEFAULT_PROMOS.some(
    (item) => !storedPromoIds.has(item.id),
  );

  // =========================================================
  // Handlers
  // =========================================================
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = normalizeWhatsappDigits(settingsForm.whatsappNumber);
    if (digits.length < 8) {
      showToast('error', 'Nomor WhatsApp harus memiliki minimal 8 digit angka.');
      return;
    }
    if (settingsForm.logoUrl.trim().toLowerCase().startsWith('data:')) {
      showToast('error', 'Gunakan tautan URL gambar (https://...), bukan gambar base64.');
      return;
    }
    setBusy(true);
    try {
      await saveSiteSettings({ ...settingsForm, whatsappNumber: digits });
      showToast('success', 'Pengaturan studio, logo, & nomor WhatsApp berhasil disimpan secara real-time.');
    } catch {
      showToast('error', 'Gagal menyimpan pengaturan. Pastikan akun admin terverifikasi.');
    } finally {
      setBusy(false);
    }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    const features = editingPlan.featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (editingPlan.name.trim().length < 2 || editingPlan.subtitle.trim().length < 4) {
      showToast('error', 'Nama paket dan deskripsi singkat wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      await savePricingPlan(
        {
          id: editingPlan.id,
          name: editingPlan.name,
          subtitle: editingPlan.subtitle,
          priceDisplay: editingPlan.priceDisplay,
          billingUnit: editingPlan.billingUnit,
          deliveryEstimate: editingPlan.deliveryEstimate,
          features: features.length > 0 ? features : ['Konsultasi & Eksekusi'],
          isRecommended: editingPlan.isRecommended,
          whatsappTemplate: editingPlan.whatsappTemplate,
          orderIndex: editingPlan.orderIndex,
        },
        editingPlan.isNew,
      );
      setEditingPlan(null);
      showToast('success', 'Daftar harga berhasil diperbarui secara real-time.');
    } catch {
      showToast('error', 'Gagal menyimpan paket harga.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    if (
      editingService.title.trim().length < 2 ||
      editingService.category.trim().length < 2 ||
      editingService.summary.trim().length < 10
    ) {
      showToast('error', 'Nama layanan, kategori, dan deskripsi (min. 10 karakter) wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      await saveService(
        {
          id: editingService.id,
          title: editingService.title,
          category: editingService.category,
          summary: editingService.summary,
          priceEstimate: editingService.priceEstimate,
          turnaround: editingService.turnaround,
          subServices:
            editingService.subServices.length > 0
              ? editingService.subServices
              : ['Konsultasi & Eksekusi'],
          iconKey: editingService.iconKey,
          imageUrl: editingService.imageUrl,
          featured: editingService.featured,
          orderIndex: editingService.orderIndex,
        },
        editingService.isNew,
      );
      setEditingService(null);
      showToast('success', 'Menu layanan & jasa berhasil disimpan secara real-time.');
    } catch {
      showToast('error', 'Gagal menyimpan menu layanan.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;
    if (editingClient.name.trim().length < 2 || editingClient.industry.trim().length < 2) {
      showToast('error', 'Nama klien dan industri wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      await saveClient(
        {
          id: editingClient.id,
          name: editingClient.name,
          industry: editingClient.industry,
          projectScope: editingClient.projectScope,
          resultHighlight: editingClient.resultHighlight,
          logoStyle: editingClient.logoStyle,
          websiteUrl: editingClient.websiteUrl,
          orderIndex: editingClient.orderIndex,
        },
        editingClient.isNew,
      );
      setEditingClient(null);
      showToast('success', 'Data portofolio klien berhasil disimpan.');
    } catch {
      showToast('error', 'Gagal menyimpan data klien.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTestimonial) return;
    if (
      editingTestimonial.authorName.trim().length < 2 ||
      editingTestimonial.quote.trim().length < 10
    ) {
      showToast('error', 'Nama pemberi testimoni dan kutipan (min. 10 karakter) wajib diisi.');
      return;
    }
    setBusy(true);
    try {
      await saveTestimonial(
        {
          id: editingTestimonial.id,
          authorName: editingTestimonial.authorName,
          role: editingTestimonial.role,
          company: editingTestimonial.company,
          quote: editingTestimonial.quote,
          outcomeMetric: editingTestimonial.outcomeMetric,
          rating: editingTestimonial.rating,
          orderIndex: editingTestimonial.orderIndex,
        },
        editingTestimonial.isNew,
      );
      setEditingTestimonial(null);
      showToast('success', 'Testimoni berhasil disimpan dan langsung aktif pada slider.');
    } catch {
      showToast('error', 'Gagal menyimpan testimoni.');
    } finally {
      setBusy(false);
    }
  };

  const handleSavePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPromo) return;
    if (
      editingPromo.title.trim().length < 2 ||
      editingPromo.tagline.trim().length < 4 ||
      editingPromo.description.trim().length < 10 ||
      editingPromo.promoPrice.trim().length < 2
    ) {
      showToast(
        'error',
        'Judul promo, tagline, harga promo, dan deskripsi (min. 10 karakter) wajib diisi.',
      );
      return;
    }
    if (editingPromo.imageUrl.trim().toLowerCase().startsWith('data:')) {
      showToast(
        'error',
        'Gunakan tautan URL gambar (https://...) atau pilih gambar studio, bukan base64.',
      );
      return;
    }
    setBusy(true);
    try {
      await savePromo(
        {
          id: editingPromo.id,
          title: editingPromo.title,
          badgeText: editingPromo.badgeText || 'Promo Terbaru',
          tagline: editingPromo.tagline,
          description: editingPromo.description,
          promoPrice: editingPromo.promoPrice,
          originalPrice: editingPromo.originalPrice,
          validUntil: editingPromo.validUntil,
          imageUrl: editingPromo.imageUrl,
          ctaLabel: editingPromo.ctaLabel || 'Ambil Promo via WhatsApp',
          isActive: editingPromo.isActive,
          isHighlighted: editingPromo.isHighlighted,
          orderIndex: editingPromo.orderIndex,
        },
        editingPromo.isNew,
      );
      setEditingPromo(null);
      showToast('success', 'Promo & gambar produk unggulan berhasil disimpan secara real-time.');
    } catch {
      showToast('error', 'Gagal menyimpan data promo.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedDefaults = async () => {
    setBusy(true);
    try {
      await seedAllDefaults();
      showToast('success', 'Seluruh data awal studio telah disinkronkan ke Firestore.');
    } catch {
      showToast('error', 'Gagal menyinkronkan data awal ke database.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreDefaultServices = async () => {
    setBusy(true);
    try {
      await restoreDefaultServices();
      showToast('success', 'Menu layanan & jasa bawaan (4 layanan) berhasil dipulihkan.');
    } catch {
      showToast('error', 'Gagal memulihkan menu layanan bawaan.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreDefaultPromos = async () => {
    setBusy(true);
    try {
      await restoreDefaultPromos();
      showToast('success', 'Promo produk bawaan berhasil dipulihkan.');
    } catch {
      showToast('error', 'Gagal memulihkan promo bawaan.');
    } finally {
      setBusy(false);
    }
  };

  const handleClearAnalytics = async () => {
    setBusy(true);
    try {
      await clearAnalyticsEvents();
      setConfirmClearLogs(false);
      showToast('success', 'Seluruh riwayat statistik kunjungan & klik berhasil dibersihkan.');
    } catch {
      showToast('error', 'Gagal membersihkan riwayat statistik.');
    } finally {
      setBusy(false);
    }
  };

  const analyticsSummary = useMemo(() => {
    const pageViews = analyticsEvents.filter((ev) => ev.eventType === 'page_view');
    const clickEvents = analyticsEvents.filter((ev) => ev.eventType !== 'page_view');
    const uniqueVisitors = new Set(
      analyticsEvents.map((ev) => ev.visitorId).filter(Boolean),
    ).size;
    const ctrPercent =
      pageViews.length > 0 ? Math.round((clickEvents.length / pageViews.length) * 100) : 0;

    const clickMap = new Map<string, { title: string; section: string; count: number }>();
    for (const ev of clickEvents) {
      const key = ev.itemTitle.trim() || ev.label;
      const existing = clickMap.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        clickMap.set(key, {
          title: key,
          section: ev.targetSection,
          count: 1,
        });
      }
    }
    const topClicked = Array.from(clickMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    const sourceBase = pageViews.length > 0 ? pageViews : analyticsEvents;
    const deviceCounts = { Desktop: 0, Mobile: 0, Tablet: 0 };
    const referrerMap = new Map<string, number>();

    for (const ev of sourceBase) {
      if (ev.deviceType === 'Mobile') deviceCounts.Mobile += 1;
      else if (ev.deviceType === 'Tablet') deviceCounts.Tablet += 1;
      else deviceCounts.Desktop += 1;

      const src = ev.referrerSource || 'Akses Langsung';
      referrerMap.set(src, (referrerMap.get(src) || 0) + 1);
    }

    const topReferrers = Array.from(referrerMap.entries())
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalViews: pageViews.length,
      totalClicks: clickEvents.length,
      uniqueVisitors,
      ctrPercent,
      topClicked,
      deviceCounts,
      topReferrers,
    };
  }, [analyticsEvents]);

  const filteredAnalytics = useMemo(() => {
    if (analyticsFilter === 'clicks') {
      return analyticsEvents.filter((ev) => ev.eventType !== 'page_view');
    }
    if (analyticsFilter === 'views') {
      return analyticsEvents.filter((ev) => ev.eventType === 'page_view');
    }
    return analyticsEvents;
  }, [analyticsEvents, analyticsFilter]);

  const getEventBadge = (type: AnalyticsEventType) => {
    switch (type) {
      case 'promo_click':
        return {
          text: 'Klik Promo',
          cls: 'bg-rose-600/15 text-rose-600 dark:text-rose-300 border-rose-500/30',
        };
      case 'service_click':
        return {
          text: 'Klik Layanan',
          cls: 'bg-[#0284C7]/15 text-[#0369A1] dark:text-[#7DD3FC] border-[#0284C7]/30',
        };
      case 'pricing_click':
        return {
          text: 'Klik Harga',
          cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
        };
      case 'whatsapp_click':
        return {
          text: 'Klik WhatsApp',
          cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
        };
      default:
        return {
          text: 'Kunjungan',
          cls: 'bg-slate-500/15 text-[#284B6E] dark:text-[#9FC2E6] border-[#C5DAF0] dark:border-[#1B426A]',
        };
    }
  };

  const inputClass =
    'w-full px-3 py-2 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm text-[#061B31] dark:text-[#F0F7FF] focus:outline-none focus:ring-2 focus:ring-rose-500';

  // =========================================================
  // Auth Gate Screens
  // =========================================================
  if (checkingAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-6">
        <p className="text-sm text-[#4B6E91] dark:text-[#7DA4CB]">
          Memverifikasi sesi administrator...
        </p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-8 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              Studio Content Management
            </span>
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B6E91] dark:text-[#7DA4CB] hover:text-[#0284C7] dark:hover:text-[#38BDF8] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold text-[#061B31] dark:text-[#F0F7FF] mb-2">
              Masuk ke Dashboard Admin
            </h1>
            <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
              Kelola daftar harga, proyek, portofolio klien, slider testimoni, nomor WhatsApp, dan pesan masuk secara real-time.
            </p>
          </div>

          {user && !isAdmin && (
            <div className="p-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-800 dark:text-rose-300 space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>Akun Tidak Memiliki Hak Admin</span>
              </div>
              <p>
                Anda masuk sebagai <span className="font-semibold">{user.email}</span>. Akses dashboard hanya diizinkan untuk administrator terotorisasi ({PRIMARY_ADMIN_EMAIL}).
              </p>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => void signInAdmin()}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{user ? 'Ganti Akun Google Admin' : 'Masuk dengan Google'}</span>
            </button>

            {user && (
              <button
                type="button"
                onClick={() => void signOutAdmin()}
                className="w-full px-4 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium text-[#284B6E] dark:text-[#B4CEE8] hover:bg-[#E6F0FA] dark:hover:bg-[#112E4F] transition-colors cursor-pointer"
              >
                Keluar dari Sesi Saat Ini
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ReactNode; count?: number }> = [
    {
      id: 'analytics',
      label: 'Statistik & Klik',
      icon: <BarChart3 className="w-4 h-4" />,
      count: analyticsSummary.totalClicks,
    },
    { id: 'promos', label: 'Promo & Produk', icon: <Sparkles className="w-4 h-4" />, count: promos.length },
    { id: 'pricing', label: 'Daftar Harga', icon: <Tag className="w-4 h-4" />, count: pricingPlans.length },
    { id: 'projects', label: 'Layanan & Jasa', icon: <Layers className="w-4 h-4" />, count: services.length },
    { id: 'clients', label: 'Portofolio Klien', icon: <Users className="w-4 h-4" />, count: clients.length },
    { id: 'testimonials', label: 'Testimoni', icon: <Quote className="w-4 h-4" />, count: testimonials.length },
    { id: 'settings', label: 'Inbox & Pengaturan', icon: <Inbox className="w-4 h-4" />, count: contactMessages.length },
  ];

  return (
    <div className="min-h-screen bg-[#F3F8FD] dark:bg-[#051324] py-8 md:py-12">
      <div className="max-w-[1200px] mx-auto px-6 space-y-8">
        {/* Top Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#D3E3F3] dark:border-[#183B5E]">
          <div>
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-1">
              Dashboard CMS Real-Time · {user.email}
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-[#061B31] dark:text-[#F0F7FF]">
              Manajemen Konten {settings.agencyName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {needsInitialSeed && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSeedDefaults()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-semibold hover:bg-[#0369A1] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Database className="w-4 h-4" />
                <span>Simpan Data Contoh ke Database</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Ubah mode tema"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] text-xs font-medium text-[#284B6E] dark:text-[#B4CEE8] hover:border-rose-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4 text-rose-400" /> : <Moon className="w-4 h-4 text-[#0284C7]" />}
              <span>{isDark ? 'Mode Terang' : 'Mode Gelap'}</span>
            </button>

            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-white dark:bg-[#0A2038] text-xs font-semibold text-[#061B31] dark:text-[#F0F7FF] hover:border-[#0284C7] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Website Utama</span>
            </button>

            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium text-[#4B6E91] dark:text-[#7DA4CB] hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className={`p-4 rounded-xl border text-xs font-medium flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'border-[#0284C7]/40 bg-[#0284C7]/10 text-[#0369A1] dark:text-[#7DD3FC]'
                : 'border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
            }`}
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-[#E6F0FA] dark:bg-[#0A2038] border border-[#C5DAF0] dark:border-[#1B426A]">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-[#284B6E] dark:text-[#9FC2E6] hover:text-[#061B31] dark:hover:text-[#F0F7FF]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span className="font-mono-nums opacity-75">({tab.count})</span>
                )}
              </button>
            );
          })}
        </div>

        {/* =========================================================
            TAB: STATISTIK KUNJUNGAN & RIWAYAT KLIK TOMBOL PESAN
           ========================================================= */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  Statistik Pengunjung &amp; Riwayat Klik Tombol Pesan
                </h2>
                <p className="text-xs text-[#284B6E] dark:text-[#B4CEE8] mt-1">
                  Pantau kunjungan website, perangkat pengunjung, sumber trafik, dan tombol WhatsApp yang paling banyak diklik secara otomatis tanpa mengganggu pengunjung.
                </p>
              </div>

              {analyticsEvents.length > 0 && (
                <div className="flex items-center gap-2">
                  {confirmClearLogs ? (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleClearAnalytics()}
                        className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                      >
                        {busy ? 'Menghapus...' : 'Ya, Bersihkan Semua'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearLogs(false)}
                        className="px-3.5 py-2 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium cursor-pointer"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearLogs(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Bersihkan Riwayat</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* 4 KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-5 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                  <span>Total Kunjungan</span>
                  <Eye className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                </div>
                <p className="font-display font-mono-nums text-3xl font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  {analyticsSummary.totalViews}
                </p>
                <p className="text-[11px] text-[#4B6E91] dark:text-[#7DA4CB]">
                  Sesi halaman utama tercatat
                </p>
              </div>

              <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-5 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                  <span>Pengunjung Unik</span>
                  <Users className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                </div>
                <p className="font-display font-mono-nums text-3xl font-bold text-[#0284C7] dark:text-[#38BDF8]">
                  {analyticsSummary.uniqueVisitors}
                </p>
                <p className="text-[11px] text-[#4B6E91] dark:text-[#7DA4CB]">
                  Perangkat/browser berbeda
                </p>
              </div>

              <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-5 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                  <span>Total Klik Tombol Pesan</span>
                  <MousePointerClick className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                </div>
                <p className="font-display font-mono-nums text-3xl font-bold text-rose-600 dark:text-rose-400">
                  {analyticsSummary.totalClicks}
                </p>
                <p className="text-[11px] text-[#4B6E91] dark:text-[#7DA4CB]">
                  Promo, layanan, harga &amp; WA
                </p>
              </div>

              <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-5 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                  <span>Rasio Klik Pesan (CTR)</span>
                  <BarChart3 className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                </div>
                <p className="font-display font-mono-nums text-3xl font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  {analyticsSummary.ctrPercent}%
                </p>
                <p className="text-[11px] text-[#4B6E91] dark:text-[#7DA4CB]">
                  Perbandingan klik vs kunjungan
                </p>
              </div>
            </div>

            {/* 2 Breakdown Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-6 space-y-4">
                <h3 className="font-display text-base font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  Produk &amp; Tombol Pesan Paling Banyak Diklik
                </h3>

                {analyticsSummary.topClicked.length === 0 ? (
                  <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB] py-4">
                    Belum ada klik tombol pesan yang tercatat. Setiap pengunjung mengklik tombol WhatsApp di Promo, Layanan, Daftar Harga, atau Hero, ringkasan akan muncul otomatis di sini.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {analyticsSummary.topClicked.map((item) => {
                      const maxCount = analyticsSummary.topClicked[0]?.count || 1;
                      const pct = Math.max(8, Math.round((item.count / maxCount) * 100));
                      return (
                        <div key={`${item.section}-${item.title}`} className="space-y-1.5">
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <span className="font-medium text-[#061B31] dark:text-[#F0F7FF] truncate">
                              {item.title}
                            </span>
                            <span className="font-mono-nums font-semibold text-rose-600 dark:text-rose-400 shrink-0">
                              {item.count} klik
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-[#E6F0FA] dark:bg-[#051324] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-rose-600 transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-6 space-y-5">
                <div>
                  <h3 className="font-display text-base font-bold text-[#061B31] dark:text-[#F0F7FF] mb-3">
                    Perangkat Pengunjung
                  </h3>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="rounded-xl border border-[#E6F0FA] dark:border-[#163659] bg-[#F3F8FD] dark:bg-[#051324] p-3 text-center">
                      <Smartphone className="w-4 h-4 mx-auto text-rose-600 dark:text-rose-400 mb-1" />
                      <p className="font-mono-nums text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                        {analyticsSummary.deviceCounts.Mobile}
                      </p>
                      <p className="text-[11px] text-[#4B6E91] dark:text-[#7DA4CB]">Mobile</p>
                    </div>
                    <div className="rounded-xl border border-[#E6F0FA] dark:border-[#163659] bg-[#F3F8FD] dark:bg-[#051324] p-3 text-center">
                      <Monitor className="w-4 h-4 mx-auto text-[#0284C7] dark:text-[#38BDF8] mb-1" />
                      <p className="font-mono-nums text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                        {analyticsSummary.deviceCounts.Desktop}
                      </p>
                      <p className="text-[11px] text-[#4B6E91] dark:text-[#7DA4CB]">Desktop</p>
                    </div>
                    <div className="rounded-xl border border-[#E6F0FA] dark:border-[#163659] bg-[#F3F8FD] dark:bg-[#051324] p-3 text-center">
                      <Tablet className="w-4 h-4 mx-auto text-[#0284C7] dark:text-[#38BDF8] mb-1" />
                      <p className="font-mono-nums text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                        {analyticsSummary.deviceCounts.Tablet}
                      </p>
                      <p className="text-[11px] text-[#4B6E91] dark:text-[#7DA4CB]">Tablet</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E6F0FA] dark:border-[#163659]">
                  <h4 className="text-xs font-semibold text-[#061B31] dark:text-[#F0F7FF] mb-2.5">
                    Sumber Trafik Teratas
                  </h4>
                  {analyticsSummary.topReferrers.length === 0 ? (
                    <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                      Belum ada data sumber kunjungan.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {analyticsSummary.topReferrers.map((ref) => (
                        <div
                          key={ref.source}
                          className="flex items-center justify-between text-xs py-1"
                        >
                          <span className="inline-flex items-center gap-2 text-[#284B6E] dark:text-[#B4CEE8] truncate">
                            <Globe className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8] shrink-0" />
                            <span className="truncate">{ref.source}</span>
                          </span>
                          <span className="font-mono-nums font-semibold text-[#061B31] dark:text-[#F0F7FF]">
                            {ref.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Filterable Activity Timeline */}
            <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-base font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  Riwayat Aktivitas Terbaru ({filteredAnalytics.length})
                </h3>

                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#E6F0FA] dark:bg-[#051324] border border-[#C5DAF0] dark:border-[#1B426A]">
                  {(
                    [
                      { id: 'all', label: 'Semua' },
                      { id: 'clicks', label: 'Klik Tombol Pesan' },
                      { id: 'views', label: 'Kunjungan' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setAnalyticsFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        analyticsFilter === f.id
                          ? 'bg-rose-600 text-white'
                          : 'text-[#284B6E] dark:text-[#9FC2E6] hover:text-[#061B31] dark:hover:text-[#F0F7FF]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredAnalytics.length === 0 ? (
                <div className="py-10 text-center text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                  Belum ada aktivitas tercatat pada filter ini.
                </div>
              ) : (
                <div className="divide-y divide-[#E6F0FA] dark:divide-[#163659]">
                  {filteredAnalytics.map((ev) => {
                    const badge = getEventBadge(ev.eventType);
                    return (
                      <div
                        key={ev.id}
                        className="py-3 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex flex-wrap items-center gap-3 min-w-0">
                          <span
                            className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold shrink-0 ${badge.cls}`}
                          >
                            {badge.text}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-[#061B31] dark:text-[#F0F7FF] truncate">
                              {ev.label}
                            </p>
                            <p className="text-[11px] text-[#4B6E91] dark:text-[#7DA4CB]">
                              {ev.deviceType} · {ev.referrerSource} · ID Pengunjung{' '}
                              <span className="font-mono-nums">{ev.visitorId.slice(0, 12)}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="font-mono-nums text-[11px] text-[#4B6E91] dark:text-[#7DA4CB]">
                            {formatAnalyticsTimestamp(ev.createdAt)}
                          </span>
                          <button
                            type="button"
                            aria-label="Hapus catatan aktivitas"
                            onClick={() => void deleteAnalyticsEvent(ev.id)}
                            className="p-1.5 rounded-lg text-[#4B6E91] dark:text-[#7DA4CB] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 0: PROMO PRODUK TERBARU & UNGGULAN
           ========================================================= */}
        {activeTab === 'promos' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  Kelola Promo Terbaru &amp; Produk Unggulan
                </h2>
                <p className="text-xs text-[#284B6E] dark:text-[#B4CEE8] mt-1">
                  Tonjolkan produk terbaru atau penawaran spesial beserta gambar yang dapat Anda ganti kapan saja.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {storedPromoIds.size > 0 && hasMissingDefaultPromos && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleRestoreDefaultPromos()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-semibold hover:bg-[#0369A1] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Pulihkan Promo Bawaan</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openPromoEditor()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Promo / Produk</span>
                </button>
              </div>
            </div>

            {editingPromo && (
              <form
                onSubmit={handleSavePromo}
                className="rounded-2xl border border-rose-400/50 dark:border-rose-500/50 bg-white dark:bg-[#0A2038] p-6 space-y-5"
              >
                <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  {editingPromo.isNew
                    ? 'Tambah Promo / Produk Unggulan Baru'
                    : `Edit Promo: ${editingPromo.title}`}
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left: Visual Image Preview + Editable URL + Studio Presets */}
                  <div className="lg:col-span-5 space-y-3">
                    <label className="block text-xs font-semibold text-[#061B31] dark:text-[#F0F7FF]">
                      Pratinjau &amp; Pilihan Gambar Promo
                    </label>
                    <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324]">
                      {editingPromo.imageUrl.trim() ? (
                        <img
                          src={editingPromo.imageUrl}
                          alt="Pratinjau promo"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-xs text-[#4B6E91] dark:text-[#7DA4CB] gap-1.5">
                          <ImageIcon className="w-6 h-6 opacity-60" />
                          <span>Belum ada gambar</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block text-xs font-medium">
                          URL Gambar (https://... atau preset)
                        </label>
                        {editingPromo.imageUrl !== PRESET_PROMO_IMAGES[0].url && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditingPromo({
                                ...editingPromo,
                                imageUrl: PRESET_PROMO_IMAGES[0].url,
                              })
                            }
                            className="text-[11px] font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                          >
                            Pakai Gambar Default
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        maxLength={LIMITS.promo.imageUrlMax}
                        value={editingPromo.imageUrl}
                        onChange={(e) =>
                          setEditingPromo({ ...editingPromo, imageUrl: e.target.value })
                        }
                        placeholder="https://contoh.com/gambar-promo.jpg"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <p className="text-[11px] font-medium text-[#4B6E91] dark:text-[#7DA4CB] mb-1.5">
                        Atau pilih cepat gambar studio:
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {PRESET_PROMO_IMAGES.map((preset) => {
                          const selected = editingPromo.imageUrl === preset.url;
                          return (
                            <button
                              key={preset.url}
                              type="button"
                              onClick={() =>
                                setEditingPromo({ ...editingPromo, imageUrl: preset.url })
                              }
                              className={`group relative rounded-lg overflow-hidden border text-left transition-all cursor-pointer ${
                                selected
                                  ? 'border-rose-500 ring-2 ring-rose-500/40'
                                  : 'border-[#C5DAF0] dark:border-[#1B426A] hover:border-[#0284C7]'
                              }`}
                            >
                              <img
                                src={preset.url}
                                alt={preset.label}
                                className="w-full h-12 object-cover"
                              />
                              <span className="block px-1.5 py-1 text-[10px] font-medium truncate bg-white/95 dark:bg-[#051324]/95 text-[#061B31] dark:text-[#F0F7FF]">
                                {preset.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right: Promo Text & Pricing Fields */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-medium mb-1">
                          Judul Promo / Produk *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={LIMITS.promo.title.max}
                          value={editingPromo.title}
                          onChange={(e) =>
                            setEditingPromo({ ...editingPromo, title: e.target.value })
                          }
                          placeholder="Paket Branding & Desain Promosi"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Label Badge *</label>
                        <input
                          type="text"
                          required
                          maxLength={LIMITS.promo.badgeText.max}
                          value={editingPromo.badgeText}
                          onChange={(e) =>
                            setEditingPromo({ ...editingPromo, badgeText: e.target.value })
                          }
                          placeholder="Promo Terbaru"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">Tagline Singkat *</label>
                      <input
                        type="text"
                        required
                        maxLength={LIMITS.promo.tagline.max}
                        value={editingPromo.tagline}
                        onChange={(e) =>
                          setEditingPromo({ ...editingPromo, tagline: e.target.value })
                        }
                        placeholder="Solusi lengkap identitas visual & materi promosi siap cetak..."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Deskripsi Lengkap Penawaran *
                      </label>
                      <textarea
                        rows={3}
                        required
                        maxLength={LIMITS.promo.description.max}
                        value={editingPromo.description}
                        onChange={(e) =>
                          setEditingPromo({ ...editingPromo, description: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">Harga Promo *</label>
                        <input
                          type="text"
                          required
                          maxLength={LIMITS.promo.promoPrice.max}
                          value={editingPromo.promoPrice}
                          onChange={(e) =>
                            setEditingPromo({ ...editingPromo, promoPrice: e.target.value })
                          }
                          placeholder="Rp 799.000"
                          className={`${inputClass} font-mono-nums`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Harga Normal (Coret)
                        </label>
                        <input
                          type="text"
                          maxLength={LIMITS.promo.originalPriceMax}
                          value={editingPromo.originalPrice}
                          onChange={(e) =>
                            setEditingPromo({ ...editingPromo, originalPrice: e.target.value })
                          }
                          placeholder="Rp 1.450.000"
                          className={`${inputClass} font-mono-nums`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Masa Berlaku</label>
                        <input
                          type="text"
                          maxLength={LIMITS.promo.validUntilMax}
                          value={editingPromo.validUntil}
                          onChange={(e) =>
                            setEditingPromo({ ...editingPromo, validUntil: e.target.value })
                          }
                          placeholder="Berlaku hingga akhir bulan"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Teks Tombol WhatsApp *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={LIMITS.promo.ctaLabel.max}
                          value={editingPromo.ctaLabel}
                          onChange={(e) =>
                            setEditingPromo({ ...editingPromo, ctaLabel: e.target.value })
                          }
                          placeholder="Ambil Promo via WhatsApp"
                          className={inputClass}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
                        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingPromo.isActive}
                            onChange={(e) =>
                              setEditingPromo({ ...editingPromo, isActive: e.target.checked })
                            }
                          />
                          <span>Aktif</span>
                        </label>

                        <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editingPromo.isHighlighted}
                            onChange={(e) =>
                              setEditingPromo({
                                ...editingPromo,
                                isHighlighted: e.target.checked,
                              })
                            }
                          />
                          <span>Sorot Utama</span>
                        </label>

                        <div className="flex items-center gap-1.5">
                          <label className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                            Urutan:
                          </label>
                          <input
                            type="number"
                            min={1}
                            max={99}
                            value={editingPromo.orderIndex}
                            onChange={(e) =>
                              setEditingPromo({
                                ...editingPromo,
                                orderIndex: Number(e.target.value) || 1,
                              })
                            }
                            className="w-16 px-2 py-1 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm font-mono-nums"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E6F0FA] dark:border-[#163659]">
                  <button
                    type="button"
                    onClick={() => setEditingPromo(null)}
                    className="px-4 py-2 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                  >
                    {busy ? 'Menyimpan...' : 'Simpan Promo & Gambar'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {promos.map((promo) => (
                <div
                  key={promo.id}
                  className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-44 bg-[#E6F0FA] dark:bg-[#051324]">
                      {promo.imageUrl ? (
                        <img
                          src={promo.imageUrl}
                          alt={promo.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                          <ImageIcon className="w-6 h-6 opacity-50" />
                        </div>
                      )}
                      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                        <span className="px-2.5 py-1 rounded-md bg-rose-600 text-white text-[11px] font-semibold">
                          {promo.badgeText}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-md text-[11px] font-semibold ${
                            promo.isActive
                              ? 'bg-[#0284C7] text-white'
                              : 'bg-slate-700 text-slate-200'
                          }`}
                        >
                          {promo.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                        <span className="font-mono-nums">Urutan #{promo.orderIndex}</span>
                        {promo.isHighlighted && (
                          <span className="font-semibold text-rose-600 dark:text-rose-400">
                            Sorotan Utama
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                        {promo.title}
                      </h3>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono-nums text-lg font-bold text-rose-600 dark:text-rose-400">
                          {promo.promoPrice}
                        </span>
                        {promo.originalPrice && (
                          <span className="font-mono-nums text-xs text-[#4B6E91] dark:text-[#7DA4CB] line-through">
                            {promo.originalPrice}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#284B6E] dark:text-[#B4CEE8] line-clamp-2">
                        {promo.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-[#E6F0FA] dark:border-[#163659] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openPromoEditor(promo)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium hover:border-[#0284C7] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Ubah &amp; Ganti Gambar</span>
                    </button>
                    {storedPromoIds.has(promo.id) && (
                      <button
                        type="button"
                        onClick={() => void deletePromo(promo.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 1: DAFTAR HARGA (FULLY EDITABLE)
           ========================================================= */}
        {activeTab === 'pricing' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  Kelola Daftar Harga & Paket Pemesanan
                </h2>
                <p className="text-xs text-[#284B6E] dark:text-[#B4CEE8] mt-1">
                  Ubah harga, fitur, atau template pesan WhatsApp kapan saja. Perubahan langsung tampil di website utama.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openPlanEditor()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Paket Harga</span>
              </button>
            </div>

            {editingPlan && (
              <form
                onSubmit={handleSavePlan}
                className="rounded-2xl border border-rose-400/50 dark:border-rose-500/50 bg-white dark:bg-[#0A2038] p-6 space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  {editingPlan.isNew ? 'Tambah Paket Harga Baru' : `Edit Paket: ${editingPlan.name}`}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Nama Paket *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.pricingPlan.name.max}
                      value={editingPlan.name}
                      onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Tampilan Harga (Bebas) *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.pricingPlan.priceDisplay.max}
                      value={editingPlan.priceDisplay}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, priceDisplay: e.target.value })
                      }
                      placeholder="Rp 18.500.000"
                      className={`${inputClass} font-mono-nums`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Satuan *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.pricingPlan.billingUnit.max}
                      value={editingPlan.billingUnit}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, billingUnit: e.target.value })
                      }
                      placeholder="/ proyek"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1">Estimasi Pengerjaan *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.pricingPlan.deliveryEstimate.max}
                      value={editingPlan.deliveryEstimate}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, deliveryEstimate: e.target.value })
                      }
                      placeholder="3–4 Minggu"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Deskripsi Singkat Paket *</label>
                  <input
                    type="text"
                    required
                    maxLength={LIMITS.pricingPlan.subtitle.max}
                    value={editingPlan.subtitle}
                    onChange={(e) => setEditingPlan({ ...editingPlan, subtitle: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Daftar Fitur (Satu fitur per baris, maks. 12)
                    </label>
                    <textarea
                      rows={5}
                      value={editingPlan.featuresText}
                      onChange={(e) =>
                        setEditingPlan({ ...editingPlan, featuresText: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Kalimat Pembuka WhatsApp Otomatis
                      </label>
                      <textarea
                        rows={3}
                        maxLength={LIMITS.pricingPlan.whatsappTemplateMax}
                        value={editingPlan.whatsappTemplate}
                        onChange={(e) =>
                          setEditingPlan({ ...editingPlan, whatsappTemplate: e.target.value })
                        }
                        placeholder="Halo tim, saya ingin memesan paket ini..."
                        className={inputClass}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingPlan.isRecommended}
                          onChange={(e) =>
                            setEditingPlan({ ...editingPlan, isRecommended: e.target.checked })
                          }
                        />
                        <span>Tandai sebagai Paket Paling Diminati</span>
                      </label>

                      <div className="flex items-center gap-2">
                        <label className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">Urutan:</label>
                        <input
                          type="number"
                          min={1}
                          max={99}
                          value={editingPlan.orderIndex}
                          onChange={(e) =>
                            setEditingPlan({
                              ...editingPlan,
                              orderIndex: Number(e.target.value) || 1,
                            })
                          }
                          className="w-16 px-2 py-1 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm font-mono-nums"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingPlan(null)}
                    className="px-4 py-2 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                  >
                    {busy ? 'Menyimpan...' : 'Simpan Paket'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {pricingPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#4B6E91] dark:text-[#7DA4CB] mb-2">
                      <span className="font-mono-nums">Urutan #{plan.orderIndex}</span>
                      {plan.isRecommended && (
                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                          Unggulan
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                      {plan.name}
                    </h3>
                    <p className="font-mono-nums text-xl font-bold text-[#0284C7] dark:text-[#38BDF8] mt-1">
                      {plan.priceDisplay}{' '}
                      <span className="text-xs font-normal text-[#4B6E91] dark:text-[#7DA4CB]">
                        {plan.billingUnit}
                      </span>
                    </p>
                    <p className="text-xs text-[#284B6E] dark:text-[#B4CEE8] mt-2 line-clamp-2">
                      {plan.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-4 border-t border-[#E6F0FA] dark:border-[#163659]">
                    <button
                      type="button"
                      onClick={() => openPlanEditor(plan)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium hover:border-[#0284C7] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Ubah</span>
                    </button>
                    {storedPlanIds.has(plan.id) && (
                      <button
                        type="button"
                        onClick={() => void deletePricingPlan(plan.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 2: MENU LAYANAN & JASA
           ========================================================= */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  Kelola Menu Layanan & Jasa
                </h2>
                <p className="text-xs text-[#284B6E] dark:text-[#B4CEE8] mt-1">
                  Tambahkan atau perbarui daftar layanan dan jasa studio secara real-time.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {storedServiceIds.size > 0 && hasMissingDefaultServices && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleRestoreDefaultServices()}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0284C7] text-white text-xs font-semibold hover:bg-[#0369A1] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Pulihkan Layanan Bawaan</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openServiceEditor()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Layanan</span>
                </button>
              </div>
            </div>

            {editingService && (
              <form
                onSubmit={handleSaveService}
                className="rounded-2xl border border-rose-400/50 dark:border-rose-500/50 bg-white dark:bg-[#0A2038] p-6 space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  {editingService.isNew
                    ? 'Tambah Layanan Baru'
                    : `Edit Layanan: ${editingService.title}`}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Nama Layanan *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.service.title.max}
                      value={editingService.title}
                      onChange={(e) =>
                        setEditingService({ ...editingService, title: e.target.value })
                      }
                      placeholder="Graphic Desain & Branding"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Kategori Menu *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.service.category.max}
                      value={editingService.category}
                      onChange={(e) =>
                        setEditingService({ ...editingService, category: e.target.value })
                      }
                      placeholder="Desain & Cetak"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Mulai Harga *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.service.priceEstimate.max}
                      value={editingService.priceEstimate}
                      onChange={(e) =>
                        setEditingService({ ...editingService, priceEstimate: e.target.value })
                      }
                      placeholder="Mulai Rp 150.000"
                      className={`${inputClass} font-mono-nums`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Estimasi Pengerjaan *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.service.turnaround.max}
                      value={editingService.turnaround}
                      onChange={(e) =>
                        setEditingService({ ...editingService, turnaround: e.target.value })
                      }
                      placeholder="1–3 Hari Kerja"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Deskripsi Singkat Layanan *</label>
                  <textarea
                    rows={2}
                    required
                    maxLength={LIMITS.service.summary.max}
                    value={editingService.summary}
                    onChange={(e) =>
                      setEditingService({ ...editingService, summary: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-medium mb-1">Ikon Kategori</label>
                    <select
                      value={editingService.iconKey}
                      onChange={(e) =>
                        setEditingService({
                          ...editingService,
                          iconKey: e.target.value as ServiceIconKey,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="palette">Desain & Branding (Palet)</option>
                      <option value="share">Sosial Media (Share)</option>
                      <option value="globe">Website & Aplikasi (Globe)</option>
                      <option value="megaphone">Iklan Digital / ADS (Megaphone)</option>
                      <option value="layers">Layanan Umum (Layers)</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-4 pb-1.5">
                    <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingService.featured}
                        onChange={(e) =>
                          setEditingService({ ...editingService, featured: e.target.checked })
                        }
                      />
                      <span>Sorot sebagai Layanan Utama</span>
                    </label>

                    <div className="flex items-center gap-2">
                      <label className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">Urutan:</label>
                      <input
                        type="number"
                        min={1}
                        max={99}
                        value={editingService.orderIndex}
                        onChange={(e) =>
                          setEditingService({
                            ...editingService,
                            orderIndex: Number(e.target.value) || 1,
                          })
                        }
                        className="w-16 px-2 py-1 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm font-mono-nums"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    className="px-4 py-2 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                  >
                    {busy ? 'Menyimpan...' : 'Simpan Layanan'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                      <span>
                        {service.category} · {service.turnaround}
                      </span>
                      <span className="font-mono-nums font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                        {service.priceEstimate}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF] mt-1">
                      {service.title}
                    </h3>
                    <p className="text-xs text-[#284B6E] dark:text-[#B4CEE8] mt-1 line-clamp-2">
                      {service.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#E6F0FA] dark:border-[#163659]">
                    <button
                      type="button"
                      onClick={() => openServiceEditor(service)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium hover:border-[#0284C7] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Ubah</span>
                    </button>
                    {storedServiceIds.has(service.id) && (
                      <button
                        type="button"
                        onClick={() => void deleteService(service.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 3: PORTOFOLIO KLIEN
           ========================================================= */}
        {activeTab === 'clients' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  Kelola Portofolio Klien
                </h2>
                <p className="text-xs text-[#284B6E] dark:text-[#B4CEE8] mt-1">
                  Perbarui daftar perusahaan, industri, cakupan proyek, dan hasil kolaborasi.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openClientEditor()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Klien</span>
              </button>
            </div>

            {editingClient && (
              <form
                onSubmit={handleSaveClient}
                className="rounded-2xl border border-rose-400/50 dark:border-rose-500/50 bg-white dark:bg-[#0A2038] p-6 space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  {editingClient.isNew ? 'Tambah Klien Baru' : `Edit Klien: ${editingClient.name}`}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Nama Klien *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.client.name.max}
                      value={editingClient.name}
                      onChange={(e) => setEditingClient({ ...editingClient, name: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Industri *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.client.industry.max}
                      value={editingClient.industry}
                      onChange={(e) =>
                        setEditingClient({ ...editingClient, industry: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Gaya Logo</label>
                    <select
                      value={editingClient.logoStyle}
                      onChange={(e) =>
                        setEditingClient({
                          ...editingClient,
                          logoStyle: e.target.value as ClientLogoStyle,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="geometric">Geometric Mark</option>
                      <option value="grid">Grid Mark</option>
                      <option value="monogram">Monogram Solid</option>
                      <option value="typographic">Typographic Box</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Cakupan Proyek *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.client.projectScope.max}
                      value={editingClient.projectScope}
                      onChange={(e) =>
                        setEditingClient({ ...editingClient, projectScope: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Hasil Terukur *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.client.resultHighlight.max}
                      value={editingClient.resultHighlight}
                      onChange={(e) =>
                        setEditingClient({ ...editingClient, resultHighlight: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">URL Situs (Opsional)</label>
                    <input
                      type="text"
                      maxLength={LIMITS.client.websiteUrlMax}
                      value={editingClient.websiteUrl}
                      onChange={(e) =>
                        setEditingClient({ ...editingClient, websiteUrl: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingClient(null)}
                    className="px-4 py-2 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                  >
                    {busy ? 'Menyimpan...' : 'Simpan Klien'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clients.map((client) => (
                <div
                  key={client.id}
                  className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">{client.industry}</p>
                    <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF] mt-1">
                      {client.name}
                    </h3>
                    <p className="text-xs text-[#284B6E] dark:text-[#B4CEE8] mt-1">
                      {client.projectScope}
                    </p>
                    <p className="font-mono-nums text-xs font-semibold text-rose-600 dark:text-rose-400 mt-2">
                      {client.resultHighlight}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#E6F0FA] dark:border-[#163659]">
                    <button
                      type="button"
                      onClick={() => openClientEditor(client)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium hover:border-[#0284C7] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Ubah</span>
                    </button>
                    {storedClientIds.has(client.id) && (
                      <button
                        type="button"
                        onClick={() => void deleteClient(client.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 4: TESTIMONIAL
           ========================================================= */}
        {activeTab === 'testimonials' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  Kelola Testimoni Slider Otomatis
                </h2>
                <p className="text-xs text-[#284B6E] dark:text-[#B4CEE8] mt-1">
                  Testimoni baru akan langsung tampil dalam carousel otomatis di website.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openTestimonialEditor()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Testimoni</span>
              </button>
            </div>

            {editingTestimonial && (
              <form
                onSubmit={handleSaveTestimonial}
                className="rounded-2xl border border-rose-400/50 dark:border-rose-500/50 bg-white dark:bg-[#0A2038] p-6 space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  {editingTestimonial.isNew
                    ? 'Tambah Testimoni Baru'
                    : `Edit Testimoni: ${editingTestimonial.authorName}`}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Nama Lengkap *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.testimonial.authorName.max}
                      value={editingTestimonial.authorName}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          authorName: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Jabatan *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.testimonial.role.max}
                      value={editingTestimonial.role}
                      onChange={(e) =>
                        setEditingTestimonial({ ...editingTestimonial, role: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Perusahaan *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.testimonial.company.max}
                      value={editingTestimonial.company}
                      onChange={(e) =>
                        setEditingTestimonial({ ...editingTestimonial, company: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Metrik Hasil *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.testimonial.outcomeMetric.max}
                      value={editingTestimonial.outcomeMetric}
                      onChange={(e) =>
                        setEditingTestimonial({
                          ...editingTestimonial,
                          outcomeMetric: e.target.value,
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Kutipan Testimoni *</label>
                  <textarea
                    rows={3}
                    required
                    maxLength={LIMITS.testimonial.quote.max}
                    value={editingTestimonial.quote}
                    onChange={(e) =>
                      setEditingTestimonial({ ...editingTestimonial, quote: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingTestimonial(null)}
                    className="px-4 py-2 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                  >
                    {busy ? 'Menyimpan...' : 'Simpan Testimoni'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="font-mono-nums text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8] mb-2">
                      {t.outcomeMetric}
                    </p>
                    <p className="text-sm text-[#1E3F60] dark:text-[#D1E4F7] leading-relaxed mb-3">
                      “{t.quote}”
                    </p>
                    <p className="text-xs font-semibold text-[#061B31] dark:text-[#F0F7FF]">
                      {t.authorName} ·{' '}
                      <span className="font-normal text-[#4B6E91] dark:text-[#7DA4CB]">
                        {t.role}, {t.company}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#E6F0FA] dark:border-[#163659]">
                    <button
                      type="button"
                      onClick={() => openTestimonialEditor(t)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium hover:border-[#0284C7] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Ubah</span>
                    </button>
                    {storedTestimonialIds.has(t.id) && (
                      <button
                        type="button"
                        onClick={() => void deleteTestimonial(t.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* =========================================================
            TAB 5: INBOX KONTAK & PENGATURAN WEBSITE
           ========================================================= */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <form
                onSubmit={handleSaveSettings}
                className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-6 space-y-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Settings className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                  <h2 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                    Pengaturan Studio & WhatsApp
                  </h2>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Nama Agency *</label>
                  <input
                    type="text"
                    required
                    maxLength={LIMITS.siteSettings.agencyName.max}
                    value={settingsForm.agencyName}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, agencyName: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label className="block text-xs font-medium">
                      URL Logo Studio (Header Atas)
                    </label>
                    {settingsForm.logoUrl.trim().length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSettingsForm({ ...settingsForm, logoUrl: '' })}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset Logo Bawaan</span>
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] flex items-center justify-center shrink-0">
                      <StudioLogoMark
                        logoUrl={settingsForm.logoUrl}
                        agencyName={settingsForm.agencyName}
                        sizeClass="w-8 h-8"
                      />
                    </div>
                    <input
                      type="text"
                      maxLength={LIMITS.siteSettings.logoUrlMax}
                      value={settingsForm.logoUrl}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, logoUrl: e.target.value })
                      }
                      placeholder="https://contoh.com/logo-studio.png"
                      className={inputClass}
                    />
                  </div>
                  <p className="text-[11px] text-[#4B6E91] dark:text-[#7DA4CB] mt-1">
                    Kosongkan untuk memakai logo monogram bawaan. Gunakan link langsung PNG, SVG, JPG, atau WebP.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Nomor WhatsApp Pemesanan (Format 628xxx) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={LIMITS.siteSettings.whatsappNumber.max}
                    value={settingsForm.whatsappNumber}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                    }
                    className={`${inputClass} font-mono-nums`}
                  />
                  <p className="text-[11px] text-[#4B6E91] dark:text-[#7DA4CB] mt-1">
                    Link aktif: https://wa.me/{normalizeWhatsappDigits(settingsForm.whatsappNumber)}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Tagline Studio *</label>
                  <input
                    type="text"
                    required
                    maxLength={LIMITS.siteSettings.tagline.max}
                    value={settingsForm.tagline}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, tagline: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Email Kontak *</label>
                    <input
                      type="email"
                      required
                      maxLength={LIMITS.siteSettings.contactEmail.max}
                      value={settingsForm.contactEmail}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Lokasi Kantor *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.siteSettings.officeLocation.max}
                      value={settingsForm.officeLocation}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, officeLocation: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Judul Utama Hero *</label>
                  <input
                    type="text"
                    required
                    maxLength={LIMITS.siteSettings.heroHeadline.max}
                    value={settingsForm.heroHeadline}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, heroHeadline: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Subjudul Hero *</label>
                  <textarea
                    rows={3}
                    required
                    maxLength={LIMITS.siteSettings.heroSubheadline.max}
                    value={settingsForm.heroSubheadline}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, heroSubheadline: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                >
                  {busy ? 'Menyimpan...' : 'Simpan Pengaturan Studio'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  Pesan Masuk Formulir Kontak ({contactMessages.length})
                </h2>
              </div>

              {contactMessages.length === 0 ? (
                <div className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-10 text-center text-sm text-[#4B6E91] dark:text-[#7DA4CB]">
                  Belum ada pesan masuk dari formulir kontak website.
                </div>
              ) : (
                <div className="space-y-4">
                  {contactMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-base font-bold text-[#061B31] dark:text-[#F0F7FF]">
                            {msg.name}{' '}
                            {msg.company && (
                              <span className="font-normal text-sm text-[#4B6E91] dark:text-[#7DA4CB]">
                                · {msg.company}
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                            {msg.email} · +{msg.whatsapp}
                          </p>
                        </div>

                        <select
                          aria-label={`Status pesan dari ${msg.name}`}
                          value={msg.status}
                          onChange={(e) =>
                            void updateContactStatus(msg.id, e.target.value as ContactStatus)
                          }
                          className="px-3 py-1.5 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-xs font-medium"
                        >
                          <option value="Baru">Status: Baru</option>
                          <option value="Dihubungi">Status: Dihubungi</option>
                          <option value="Selesai">Status: Selesai</option>
                        </select>
                      </div>

                      <div className="text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                        {msg.serviceInterest} · {msg.budgetRange}
                      </div>

                      <p className="text-sm text-[#284B6E] dark:text-[#B4CEE8] leading-relaxed">
                        {msg.message}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6F0FA] dark:border-[#163659]">
                        <a
                          href={buildWhatsappUrl(
                            msg.whatsapp,
                            `Halo ${msg.name}, terima kasih telah menghubungi ${settings.agencyName} mengenai ${msg.serviceInterest}. Kapan waktu yang tepat untuk berdiskusi?`,
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Balas via WhatsApp</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => void deleteContactMessage(msg.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
