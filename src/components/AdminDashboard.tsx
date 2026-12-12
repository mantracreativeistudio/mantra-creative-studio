import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Database,
  Inbox,
  Layers,
  LogIn,
  LogOut,
  MessageCircle,
  Moon,
  Plus,
  Quote,
  RotateCcw,
  Settings,
  ShieldAlert,
  Sun,
  Tag,
  Trash2,
  Users,
  Edit3,
} from 'lucide-react';
import { useAgencyData } from '../context/AgencyDataContext';
import { StudioLogoMark } from './Navbar';
import { PRESET_PROJECT_IMAGES } from '../data/defaultData';
import { PRIMARY_ADMIN_EMAIL } from '../firebase';
import { LIMITS, normalizeWhatsappDigits } from '../lib/validation';
import { buildWhatsappUrl } from '../lib/whatsapp';
import {
  ClientItem,
  ClientLogoStyle,
  ContactStatus,
  PricingPlan,
  ProjectCategory,
  ProjectItem,
  TestimonialItem,
} from '../types';

type AdminTab = 'pricing' | 'projects' | 'clients' | 'testimonials' | 'settings';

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
    projects,
    clients,
    testimonials,
    pricingPlans,
    contactMessages,
    storedProjectIds,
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
    saveProject,
    deleteProject,
    saveClient,
    deleteClient,
    saveTestimonial,
    deleteTestimonial,
    savePricingPlan,
    deletePricingPlan,
    updateContactStatus,
    deleteContactMessage,
    seedAllDefaults,
  } = useAgencyData();

  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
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
  // Project Editor State
  // =========================================================
  const [editingProject, setEditingProject] = useState<{
    id: string;
    isNew: boolean;
    title: string;
    client: string;
    category: ProjectCategory;
    year: string;
    impactMetric: string;
    summary: string;
    challenge: string;
    solution: string;
    deliverablesText: string;
    imageUrl: string;
    liveUrl: string;
    featured: boolean;
    orderIndex: number;
  } | null>(null);

  const openProjectEditor = (project?: ProjectItem) => {
    if (project) {
      setEditingProject({
        id: project.id,
        isNew: false,
        title: project.title,
        client: project.client,
        category: project.category,
        year: project.year,
        impactMetric: project.impactMetric,
        summary: project.summary,
        challenge: project.challenge,
        solution: project.solution,
        deliverablesText: project.deliverables.join('\n'),
        imageUrl: project.imageUrl,
        liveUrl: project.liveUrl,
        featured: project.featured,
        orderIndex: project.orderIndex,
      });
    } else {
      setEditingProject({
        id: '',
        isNew: true,
        title: '',
        client: '',
        category: 'Web Platform',
        year: '2026',
        impactMetric: '+120% Konversi Digital',
        summary: '',
        challenge: '',
        solution: '',
        deliverablesText: 'UI/UX Design\nFrontend Engineering',
        imageUrl: PRESET_PROJECT_IMAGES[0].url,
        liveUrl: '',
        featured: false,
        orderIndex: projects.length + 1,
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

  const needsInitialSeed =
    !hasStoredSettings ||
    storedProjectIds.size === 0 ||
    storedClientIds.size === 0 ||
    storedTestimonialIds.size === 0 ||
    storedPlanIds.size === 0;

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

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    const deliverables = editingProject.deliverablesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (
      editingProject.title.trim().length < 2 ||
      editingProject.summary.trim().length < 10 ||
      editingProject.challenge.trim().length < 10 ||
      editingProject.solution.trim().length < 10
    ) {
      showToast('error', 'Judul, ringkasan, tantangan, dan solusi minimal 10 karakter.');
      return;
    }
    setBusy(true);
    try {
      await saveProject(
        {
          id: editingProject.id,
          title: editingProject.title,
          client: editingProject.client,
          category: editingProject.category,
          year: editingProject.year,
          impactMetric: editingProject.impactMetric,
          summary: editingProject.summary,
          challenge: editingProject.challenge,
          solution: editingProject.solution,
          deliverables: deliverables.length > 0 ? deliverables : ['Web Engineering'],
          imageUrl: editingProject.imageUrl,
          liveUrl: editingProject.liveUrl,
          featured: editingProject.featured,
          orderIndex: editingProject.orderIndex,
        },
        editingProject.isNew,
      );
      setEditingProject(null);
      showToast('success', 'Proyek portofolio berhasil disimpan.');
    } catch {
      showToast('error', 'Gagal menyimpan proyek.');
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
    { id: 'pricing', label: 'Daftar Harga', icon: <Tag className="w-4 h-4" />, count: pricingPlans.length },
    { id: 'projects', label: 'Galeri Proyek', icon: <Layers className="w-4 h-4" />, count: projects.length },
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
            TAB 2: GALERI PROYEK
           ========================================================= */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  Kelola Galeri Proyek & Studi Kasus
                </h2>
                <p className="text-xs text-[#284B6E] dark:text-[#B4CEE8] mt-1">
                  Tambahkan studi kasus baru atau perbarui metrik pencapaian klien secara real-time.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openProjectEditor()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Proyek</span>
              </button>
            </div>

            {editingProject && (
              <form
                onSubmit={handleSaveProject}
                className="rounded-2xl border border-rose-400/50 dark:border-rose-500/50 bg-white dark:bg-[#0A2038] p-6 space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF]">
                  {editingProject.isNew ? 'Tambah Proyek Baru' : `Edit Proyek: ${editingProject.title}`}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Judul Proyek *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.project.title.max}
                      value={editingProject.title}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, title: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Nama Klien *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.project.client.max}
                      value={editingProject.client}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, client: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Kategori *</label>
                    <select
                      value={editingProject.category}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          category: e.target.value as ProjectCategory,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="Web Platform">Web Platform</option>
                      <option value="Mobile App">Mobile App</option>
                      <option value="SaaS & Product">SaaS & Product</option>
                      <option value="Brand System">Brand System</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Tahun *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.project.year.max}
                      value={editingProject.year}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, year: e.target.value })
                      }
                      className={`${inputClass} font-mono-nums`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Metrik Dampak *</label>
                    <input
                      type="text"
                      required
                      maxLength={LIMITS.project.impactMetric.max}
                      value={editingProject.impactMetric}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, impactMetric: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">URL Gambar / Preset Studio</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={LIMITS.project.imageUrlMax}
                        value={editingProject.imageUrl}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, imageUrl: e.target.value })
                        }
                        className={inputClass}
                      />
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            setEditingProject({ ...editingProject, imageUrl: e.target.value });
                          }
                        }}
                        className="px-2.5 py-2 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-xs"
                      >
                        <option value="">Pilih Preset...</option>
                        {PRESET_PROJECT_IMAGES.map((img) => (
                          <option key={img.url} value={img.url}>
                            {img.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Ringkasan Proyek *</label>
                  <textarea
                    rows={2}
                    required
                    maxLength={LIMITS.project.summary.max}
                    value={editingProject.summary}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, summary: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1">Tantangan *</label>
                    <textarea
                      rows={3}
                      required
                      maxLength={LIMITS.project.challenge.max}
                      value={editingProject.challenge}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, challenge: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Solusi *</label>
                    <textarea
                      rows={3}
                      required
                      maxLength={LIMITS.project.solution.max}
                      value={editingProject.solution}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, solution: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Deliverables (1 per baris)
                    </label>
                    <textarea
                      rows={2}
                      value={editingProject.deliverablesText}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, deliverablesText: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">URL Live (Opsional)</label>
                    <input
                      type="text"
                      maxLength={LIMITS.project.liveUrlMax}
                      value={editingProject.liveUrl}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, liveUrl: e.target.value })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingProject.featured}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, featured: e.target.checked })
                        }
                      />
                      <span>Unggulan (2 Kolom)</span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={editingProject.orderIndex}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          orderIndex: Number(e.target.value) || 1,
                        })
                      }
                      className="w-16 px-2 py-1 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] bg-[#F3F8FD] dark:bg-[#051324] text-sm font-mono-nums"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="px-4 py-2 rounded-xl border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-60 cursor-pointer"
                  >
                    {busy ? 'Menyimpan...' : 'Simpan Proyek'}
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="rounded-2xl border border-[#D3E3F3] dark:border-[#183B5E] bg-white dark:bg-[#0A2038] p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-[#4B6E91] dark:text-[#7DA4CB]">
                      {project.category} · {project.year}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#061B31] dark:text-[#F0F7FF] mt-1">
                      {project.title}
                    </h3>
                    <p className="text-xs text-[#0284C7] dark:text-[#38BDF8] font-mono-nums mt-1">
                      {project.impactMetric}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#E6F0FA] dark:border-[#163659]">
                    <button
                      type="button"
                      onClick={() => openProjectEditor(project)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C5DAF0] dark:border-[#1B426A] text-xs font-medium hover:border-[#0284C7] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Ubah</span>
                    </button>
                    {storedProjectIds.has(project.id) && (
                      <button
                        type="button"
                        onClick={() => void deleteProject(project.id)}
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
