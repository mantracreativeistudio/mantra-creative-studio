import {
  ClientItem,
  PricingPlan,
  ProjectItem,
  PromoItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../types';

export const HERO_STUDIO_IMAGE = '/src/assets/images/hero_agency_studio_1797050959345.jpg';

export const PRESET_PROJECT_IMAGES = [
  {
    label: 'Fintech Mobile App',
    url: '/src/assets/images/project_fintech_app_1797050958043.jpg',
  },
  {
    label: 'Luxury E-Commerce',
    url: '/src/assets/images/project_luxury_commerce_1797050958735.jpg',
  },
  {
    label: 'SaaS Analytics Platform',
    url: '/src/assets/images/project_saas_analytics_1797050959272.jpg',
  },
  {
    label: 'Brand Identity System',
    url: '/src/assets/images/project_brand_identity_1797050960690.jpg',
  },
  {
    label: 'Electric Mobility Web',
    url: '/src/assets/images/project_mobility_platform_1797050959738.jpg',
  },
];

export const PRESET_PROMO_IMAGES = [
  {
    label: 'Branding & Kemasan',
    url: '/src/assets/images/project_brand_identity_1797050960690.jpg',
  },
  {
    label: 'Produk & Toko Online',
    url: '/src/assets/images/project_luxury_commerce_1797050958735.jpg',
  },
  {
    label: 'Dashboard & Web App',
    url: '/src/assets/images/project_saas_analytics_1797050959272.jpg',
  },
  {
    label: 'Aplikasi & Ads Digital',
    url: '/src/assets/images/project_fintech_app_1797050958043.jpg',
  },
  {
    label: 'Platform Web Modern',
    url: '/src/assets/images/project_mobility_platform_1797050959738.jpg',
  },
  {
    label: 'Studio Kreatif',
    url: '/src/assets/images/hero_agency_studio_1797050959345.jpg',
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'agency',
  agencyName: 'Mantra Creative Digital',
  tagline: 'Studio Produk Digital, Web Engineering & Sistem Brand',
  whatsappNumber: '6289512761251',
  contactEmail: 'mantracreativeindonesia@gmail.com',
  officeLocation: 'Gudo, Jombang, Jawa Timur',
  heroHeadline: 'Merancang Produk Digital yang Terukur, Cepat, dan Berkarakter',
  heroSubheadline:
    'Kami membantu untuk mendorong pertumbuhan bisnis nyata. Dari konten sosmed, desain banner & stiker, Ads, hingga website, dan aplikasi mobile. Semua kami kerjakan dengan rapi, agar Anda bisa fokus mengurus bisnis.',
  logoUrl: '',
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'proj_mintbank',
    title: 'MintBank Mobile Wealth',
    client: 'PT Mint Finansial Nusantara',
    category: 'Mobile App',
    year: '2026',
    impactMetric: '+165% Aktivasi Akun Investasi dalam 90 Hari',
    summary:
      'Redesain menyeluruh aplikasi perbankan mobile dan alur investasi otomatis untuk mempercepat pembukaan rekening nasabah ritel.',
    challenge:
      'Pengguna baru mengalami tingkat drop-off 48% pada tahap verifikasi portofolio karena navigasi multi-langkah yang lambat dan bahasa visual yang padat.',
    solution:
      'Kami menyederhanakan arsitektur informasi menjadi 3 alur inti dengan visualisasi arus kas real-time, biometrik instan, dan sistem komponen modular.',
    deliverables: ['Riset UX & Arsitektur', 'Desain Sistem Mobile', 'Prototipe Interaktif', 'Handoff React Native'],
    imageUrl: '/src/assets/images/project_fintech_app_1797050958043.jpg',
    liveUrl: 'https://mintbank.example.id',
    featured: true,
    orderIndex: 1,
  },
  {
    id: 'proj_aurora',
    title: 'Aurora Fine Goods Commerce',
    client: 'Aurora Atelier Indonesia',
    category: 'Web Platform',
    year: '2026',
    impactMetric: '+142% Konversi Checkout dalam 4 Bulan',
    summary:
      'Platform e-commerce headless dengan kurasi editorial dan performa muat sub-detik untuk lini produk fashion dan aksesori premium.',
    challenge:
      'Situs storefront lama memiliki waktu muat 4,8 detik di perangkat mobile dan alur checkout terpisah yang menurunkan nilai pesanan rata-rata.',
    solution:
      'Membangun storefront Next.js dengan optimasi gambar adaptif, filter koleksi instan, dan checkout satu halaman yang terintegrasi penuh.',
    deliverables: ['Headless Storefront', 'Art Direction & Grid', 'Checkout Optimization', 'Integrasi Pembayaran'],
    imageUrl: '/src/assets/images/project_luxury_commerce_1797050958735.jpg',
    liveUrl: 'https://auroraatelier.example.id',
    featured: false,
    orderIndex: 2,
  },
  {
    id: 'proj_aether',
    title: 'Aether B2B Revenue Suite',
    client: 'Aether Cloud Analytics',
    category: 'SaaS & Product',
    year: '2025',
    impactMetric: '-38% Waktu Onboarding Tim Enterprise',
    summary:
      'Dashboard analitik B2B real-time yang menyatukan metrik ARR, retensi pelanggan, dan kesehatan pipeline penjualan dalam satu layar kerja.',
    challenge:
      'Tim eksekutif harus mengekspor 6 laporan CSV terpisah setiap minggu untuk membaca metrik CAC, LTV, dan churn kohort.',
    solution:
      'Merancang ruang kerja analitik berdensitas tinggi dengan tabel angka tabular presisi, filter kohort cepat, dan ekspor laporan otomatis.',
    deliverables: ['Product Discovery', 'Design System SaaS', 'Frontend TypeScript', 'Data Visualization'],
    imageUrl: '/src/assets/images/project_saas_analytics_1797050959272.jpg',
    liveUrl: 'https://aethercloud.example.id',
    featured: false,
    orderIndex: 3,
  },
  {
    id: 'proj_element',
    title: 'Element Studio Identity',
    client: 'Element Architecture Group',
    category: 'Brand System',
    year: '2025',
    impactMetric: '3.2x Kenaikan Proposal Klien Komersial',
    summary:
      'Sistem identitas visual, tipografi editorial, dan panduan kemasan fisik untuk firma arsitektur serta studio desain interior lintas kota.',
    challenge:
      'Identitas lama tidak konsisten antara materi cetak presentasi proyek dan kehadiran digital saat membidik klien properti komersial.',
    solution:
      'Menyusun pedoman grid Swiss, sistem monogram arsitektural, palet material monokrom, serta template proposal interaktif.',
    deliverables: ['Strategi Brand', 'Sistem Tipografi', 'Pedoman Identitas', 'Desain Kemasan & Cetak'],
    imageUrl: '/src/assets/images/project_brand_identity_1797050960690.jpg',
    liveUrl: 'https://elementgroup.example.id',
    featured: false,
    orderIndex: 4,
  },
  {
    id: 'proj_evconnect',
    title: 'VoltFleet Mobility Portal',
    client: 'VoltFleet Mobilitas Elektrik',
    category: 'Web Platform',
    year: '2026',
    impactMetric: '12.400+ Reservasi Armada per Bulan',
    summary:
      'Portal reservasi armada kendaraan listrik korporat dengan pelacakan status baterai dan kalkulasi rute ketersediaan unit real-time.',
    challenge:
      'Manajer armada kesulitan memetakan unit EV yang siap pakai dengan kapasitas baterai memadai di 18 titik hub kota.',
    solution:
      'Menghadirkan antarmuka peta gelap yang kontras tinggi, filter kapasitas baterai instan, dan konfirmasi pemesanan dalam dua klik.',
    deliverables: ['Web App Architecture', 'Interactive Fleet Map', 'UI/UX Dark Mode', 'API Integration'],
    imageUrl: '/src/assets/images/project_mobility_platform_1797050959738.jpg',
    liveUrl: 'https://voltfleet.example.id',
    featured: false,
    orderIndex: 5,
  },
];

export const DEFAULT_CLIENTS: ClientItem[] = [
  {
    id: 'client_mintbank',
    name: 'MintBank Nusantara',
    industry: 'Fintech & Perbankan',
    projectScope: 'Mobile App Redesign & Design System',
    resultHighlight: '+165% Aktivasi Akun',
    logoStyle: 'geometric',
    websiteUrl: 'https://mintbank.example.id',
    orderIndex: 1,
  },
  {
    id: 'client_aurora',
    name: 'Aurora Atelier',
    industry: 'Ritel & Luxury Commerce',
    projectScope: 'Headless E-Commerce Platform',
    resultHighlight: '+142% Konversi Checkout',
    logoStyle: 'typographic',
    websiteUrl: 'https://auroraatelier.example.id',
    orderIndex: 2,
  },
  {
    id: 'client_aether',
    name: 'Aether Cloud',
    industry: 'Enterprise SaaS',
    projectScope: 'Analytics Workspace & UI Kit',
    resultHighlight: '-38% Waktu Onboarding',
    logoStyle: 'grid',
    websiteUrl: 'https://aethercloud.example.id',
    orderIndex: 3,
  },
  {
    id: 'client_element',
    name: 'Element Group',
    industry: 'Arsitektur & Properti',
    projectScope: 'Brand System & Company Profile',
    resultHighlight: '3.2x Inbound Enterprise',
    logoStyle: 'monogram',
    websiteUrl: 'https://elementgroup.example.id',
    orderIndex: 4,
  },
  {
    id: 'client_voltfleet',
    name: 'VoltFleet ID',
    industry: 'Mobilitas & Energi Bersih',
    projectScope: 'Fleet Booking Web Platform',
    resultHighlight: '12.400+ Booking / Bulan',
    logoStyle: 'geometric',
    websiteUrl: 'https://voltfleet.example.id',
    orderIndex: 5,
  },
  {
    id: 'client_karsa',
    name: 'Karsa Medika',
    industry: 'Healthtech & Klinik',
    projectScope: 'Portal Pasien & Telekonsultasi',
    resultHighlight: '98% Skor Kepuasan Pasien',
    logoStyle: 'monogram',
    websiteUrl: 'https://karsamedika.example.id',
    orderIndex: 6,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'testi_nadia',
    authorName: 'Nadia Kusuma',
    role: 'VP of Product',
    company: 'MintBank Nusantara',
    quote:
      'Tim Mantra Digital memotong proses pembukaan rekening kami dari 9 layar menjadi 3 langkah yang sangat intuitif. Dalam tiga bulan pertama setelah rilis, aktivasi akun investasi naik 165% tanpa tambahan biaya akuisisi iklan.',
    outcomeMetric: '+165% Aktivasi dalam 90 Hari',
    rating: 5,
    orderIndex: 1,
  },
  {
    id: 'testi_hendra',
    authorName: 'Hendra Wijaya',
    role: 'Founder & Creative Director',
    company: 'Aurora Atelier',
    quote:
      'Kami membutuhkan toko online yang terasa sekelas galeri editorial namun tetap cepat di jaringan seluler Indonesia. Hasilnya waktu muat turun drastis di bawah 1 detik dan konversi checkout naik lebih dari dua kali lipat.',
    outcomeMetric: '+142% Konversi Checkout',
    rating: 5,
    orderIndex: 2,
  },
  {
    id: 'testi_clara',
    authorName: 'Clara Tanuwijaya',
    role: 'Head of Operations',
    company: 'VoltFleet Mobilitas',
    quote:
      'Dashboard manajemen armada yang mereka bangun membuat tim operasional kami dapat memetakan unit EV yang siap jalan secara instan. Kolaborasi berjalan terstruktur dengan pembaruan mingguan yang transparan.',
    outcomeMetric: '12.400+ Reservasi Bulanan',
    rating: 5,
    orderIndex: 3,
  },
  {
    id: 'testi_dimas',
    authorName: 'Dimas Prasetyo',
    role: 'Chief Revenue Officer',
    company: 'Aether Cloud Analytics',
    quote:
      'Sistem desain dan dashboard B2B yang dirancang Mantra Digital langsung dipakai oleh ratusan tim analis klien kami. Waktu onboarding turun 38% karena antarmukanya jelas sejak pertama kali dibuka.',
    outcomeMetric: '-38% Durasi Onboarding',
    rating: 5,
    orderIndex: 4,
  },
];

export const DEFAULT_PRICING_PLANS: PricingPlan[] = [
  {
    id: 'plan_starter',
    name: 'Brand & Launch Web',
    subtitle: 'Ideal untuk startup baru, studio profesional, dan peluncuran produk yang butuh kredibilitas instan.',
    priceDisplay: 'Rp 15.000.000',
    billingUnit: '/ proyek',
    deliveryEstimate: '2–3 Minggu',
    features: [
      'Website responsif hingga 6 halaman kustom',
      'Desain UI/UX modern dengan mode terang & gelap',
      'Animasi interaktif Framer Motion yang halus',
      'Formulir kontak & tombol pemesanan WhatsApp',
      'Optimasi SEO teknis & kecepatan Core Web Vitals',
      'Garansi pemeliharaan & dukungan 30 hari',
    ],
    isRecommended: false,
    whatsappTemplate:
      'Halo tim Mantra Digital, saya tertarik memesan paket Brand & Launch Web untuk membangun kehadiran digital bisnis kami.',
    orderIndex: 1,
  },
  {
    id: 'plan_growth',
    name: 'Growth Digital Platform',
    subtitle: 'Paket paling diminati untuk perusahaan berkembang dengan galeri dinamis dan dashboard CMS real-time.',
    priceDisplay: 'Rp 32.000.000',
    billingUnit: '/ proyek',
    deliveryEstimate: '4–6 Minggu',
    features: [
      'Desain sistem lengkap + hingga 15 halaman/modul',
      'Dashboard admin real-time kelola proyek, harga & konten',
      'Galeri studi kasus interaktif & slider testimoni',
      'Integrasi database cloud & autentikasi aman',
      'Alur konversi WhatsApp otomatis per paket/layanan',
      'Pelatihan tim & dukungan teknis prioritas 60 hari',
    ],
    isRecommended: true,
    whatsappTemplate:
      'Halo tim Mantra Digital, saya ingin memesan paket Growth Digital Platform lengkap dengan dashboard admin real-time.',
    orderIndex: 2,
  },
  {
    id: 'plan_enterprise',
    name: 'Custom Product & SaaS',
    subtitle: 'Solusi end-to-end untuk aplikasi web kompleks, portal klien, atau transformasi produk digital skala penuh.',
    priceDisplay: 'Mulai Rp 65.000.000',
    billingUnit: '/ fase',
    deliveryEstimate: '8–12 Minggu',
    features: [
      'Product discovery, riset pengguna & arsitektur sistem',
      'Aplikasi web / mobile full-stack berperforma tinggi',
      'Multi-role akses kontrol & audit keamanan menyeluruh',
      'Integrasi API eksternal, pembayaran & analitik lanjutan',
      'Dedicated Product Designer & Senior Engineer',
      'SLA pemeliharaan & skalabilitas 90 hari pasca-rilis',
    ],
    isRecommended: false,
    whatsappTemplate:
      'Halo tim Mantra Digital, perusahaan kami ingin mendiskusikan pengembangan produk digital skala khusus (Custom Product & SaaS).',
    orderIndex: 3,
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv_graphic_branding',
    title: 'Graphic Desain & Branding',
    category: 'Desain & Cetak',
    summary:
      'Solusi desain visual profesional untuk kebutuhan promosi cetak maupun digital agar identitas bisnis tampil rapi, konsisten, dan mudah diingat pelanggan.',
    priceEstimate: 'Mulai Rp 150.000',
    turnaround: '1–3 Hari Kerja',
    subServices: [
      'Desain Banner, Spanduk & Baliho',
      'Desain Kalender Meja & Dinding',
      'Desain Stiker, Label & Kemasan',
      'Desain Brosur, Flyer & Daftar Menu',
      'Logo & Panduan Identitas Brand',
      'Desain Kartu Nama, ID Card & Merchandise',
    ],
    iconKey: 'palette',
    imageUrl: '/src/assets/images/project_brand_identity_1797050960690.jpg',
    featured: true,
    orderIndex: 1,
  },
  {
    id: 'srv_sosmed_management',
    title: 'Sosial Media Manajemen',
    category: 'Konten & Sosmed',
    summary:
      'Pengelolaan akun Instagram, TikTok, dan Facebook secara menyeluruh—mulai dari riset ide konten, produksi desain/video, hingga jadwal tayang rutin.',
    priceEstimate: 'Mulai Rp 1.500.000 / bln',
    turnaround: 'Rutin Bulanan',
    subServices: [
      'Perencanaan Kalender Konten Bulanan',
      'Desain Feed & Carousel Instagram',
      'Produksi & Editing Video Reels / TikTok',
      'Copywriting Caption & Riset Hashtag',
      'Optimasi Bio, Highlight & Jadwal Posting',
      'Laporan Insight & Evaluasi Bulanan',
    ],
    iconKey: 'share',
    imageUrl: '/src/assets/images/project_luxury_commerce_1797050958735.jpg',
    featured: false,
    orderIndex: 2,
  },
  {
    id: 'srv_website_apps',
    title: 'Pembuatan Website & Aplikasi',
    category: 'Website & Mobile',
    summary:
      'Pengembangan website bisnis cepat, responsif di HP, dan aplikasi mobile modern yang terhubung langsung ke WhatsApp untuk meningkatkan kredibilitas & penjualan.',
    priceEstimate: 'Mulai Rp 2.500.000',
    turnaround: '1–4 Minggu',
    subServices: [
      'Landing Page Promo & Konversi Iklan',
      'Website Company Profile Bisnis',
      'Toko Online & Katalog Order WhatsApp',
      'Sistem Web Custom & Dashboard Admin',
      'Aplikasi Mobile Android / iOS',
      'Optimasi Kecepatan, Domain & SEO Dasar',
    ],
    iconKey: 'globe',
    imageUrl: '/src/assets/images/project_saas_analytics_1797050959272.jpg',
    featured: false,
    orderIndex: 3,
  },
  {
    id: 'srv_digital_ads',
    title: 'Jasa Iklan Digital (ADS)',
    category: 'Performa & Iklan',
    summary:
      'Strategi dan pengelolaan iklan berbayar tertarget untuk mendatangkan calon pembeli potensial, chat WhatsApp harian, serta memaksimalkan ROI anggaran iklan Anda.',
    priceEstimate: 'Mulai Rp 850.000 / kampanye',
    turnaround: 'Setup 1–2 Hari',
    subServices: [
      'Meta Ads (Instagram & Facebook Ads)',
      'TikTok Ads & Promosi Video Produk',
      'Google Search & Google Maps Ads',
      'Riset Target Audiens & Funnel Penjualan',
      'Desain Gambar & Teks Materi Iklan',
      'Monitoring Harian & Laporan Hasil ROI',
    ],
    iconKey: 'megaphone',
    imageUrl: '/src/assets/images/project_fintech_app_1797050958043.jpg',
    featured: false,
    orderIndex: 4,
  },
];

export const DEFAULT_PROMOS: PromoItem[] = [
  {
    id: 'promo_branding_cetak',
    title: 'Paket Branding & Desain Promosi Bisnis',
    badgeText: 'Promo Terbaru',
    tagline: 'Solusi lengkap identitas visual & materi promosi siap cetak untuk UMKM hingga perusahaan berkembang.',
    description:
      'Dapatkan desain logo profesional, banner promosi, stiker kemasan, dan template feed siap pakai dalam satu paket hemat dengan revisi fleksibel dan file master siap cetak.',
    promoPrice: 'Rp 799.000',
    originalPrice: 'Rp 1.450.000',
    validUntil: 'Berlaku hingga akhir bulan ini',
    imageUrl: '/src/assets/images/project_brand_identity_1797050960690.jpg',
    ctaLabel: 'Ambil Promo via WhatsApp',
    isActive: true,
    isHighlighted: true,
    orderIndex: 1,
  },
  {
    id: 'promo_website_kilat',
    title: 'Website Profil Bisnis & Katalog Order WA',
    badgeText: 'Produk Unggulan',
    tagline: 'Tampil kredibel di Google dan terima pesanan langsung ke WhatsApp resmi bisnis Anda.',
    description:
      'Website cepat, responsif di HP dan desktop, lengkap dengan domain, desain modern sesuai karakter brand, serta tombol pemesanan WhatsApp otomatis.',
    promoPrice: 'Rp 2.250.000',
    originalPrice: 'Rp 3.500.000',
    validUntil: 'Kuota terbatas untuk 10 klien pertama',
    imageUrl: '/src/assets/images/project_luxury_commerce_1797050958735.jpg',
    ctaLabel: 'Pesan Paket Ini',
    isActive: true,
    isHighlighted: false,
    orderIndex: 2,
  },
  {
    id: 'promo_sosmed_ads',
    title: 'Bundling Konten Sosmed + Setup Meta Ads',
    badgeText: 'Paling Dicari',
    tagline: 'Tingkatkan jangkauan akun Instagram & datangkan calon pembeli tertarget setiap hari.',
    description:
      'Paket kolaborasi desain konten rutin dan pengaturan kampanye iklan Meta Ads yang terukur untuk mendorong trafik chat WhatsApp serta penjualan produk Anda.',
    promoPrice: 'Rp 1.650.000',
    originalPrice: 'Rp 2.400.000',
    validUntil: 'Bonus riset target audiens gratis',
    imageUrl: '/src/assets/images/project_saas_analytics_1797050959272.jpg',
    ctaLabel: 'Konsultasi Promo Ads',
    isActive: true,
    isHighlighted: false,
    orderIndex: 3,
  },
];
