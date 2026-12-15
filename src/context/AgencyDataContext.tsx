import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, PRIMARY_ADMIN_EMAIL } from '../firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreError';
import {
  DEFAULT_CLIENTS,
  DEFAULT_PRICING_PLANS,
  DEFAULT_PROJECTS,
  DEFAULT_PROMOS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from '../data/defaultData';
import {
  AnalyticsEvent,
  AnalyticsEventType,
  AnalyticsSection,
  ClientItem,
  ContactMessage,
  ContactStatus,
  PricingPlan,
  ProjectItem,
  PromoItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../types';
import { clampString, LIMITS, normalizeWhatsappDigits } from '../lib/validation';
import {
  detectDeviceType,
  getAnonymousVisitorId,
  getReferrerSource,
} from '../lib/analytics';

interface AgencyDataContextValue {
  settings: SiteSettings;
  projects: ProjectItem[];
  services: ServiceItem[];
  promos: PromoItem[];
  clients: ClientItem[];
  testimonials: TestimonialItem[];
  pricingPlans: PricingPlan[];
  contactMessages: ContactMessage[];
  analyticsEvents: AnalyticsEvent[];
  storedProjectIds: Set<string>;
  storedServiceIds: Set<string>;
  storedPromoIds: Set<string>;
  storedClientIds: Set<string>;
  storedTestimonialIds: Set<string>;
  storedPlanIds: Set<string>;
  hasStoredSettings: boolean;
  loadingData: boolean;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  checkingAdmin: boolean;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  saveSiteSettings: (data: Omit<SiteSettings, 'id' | 'updatedAt'>) => Promise<void>;
  saveProject: (data: Omit<ProjectItem, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  saveService: (data: Omit<ServiceItem, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  savePromo: (data: Omit<PromoItem, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  deletePromo: (id: string) => Promise<void>;
  saveClient: (data: Omit<ClientItem, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  deleteClient: (id: string) => Promise<void>;
  saveTestimonial: (
    data: Omit<TestimonialItem, 'createdAt' | 'updatedAt'>,
    isNew: boolean,
  ) => Promise<void>;
  deleteTestimonial: (id: string) => Promise<void>;
  savePricingPlan: (
    data: Omit<PricingPlan, 'createdAt' | 'updatedAt'>,
    isNew: boolean,
  ) => Promise<void>;
  deletePricingPlan: (id: string) => Promise<void>;
  submitContactMessage: (
    data: Omit<ContactMessage, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
  ) => Promise<void>;
  updateContactStatus: (id: string, status: ContactStatus) => Promise<void>;
  deleteContactMessage: (id: string) => Promise<void>;
  trackAnalyticsEvent: (params: {
    eventType: AnalyticsEventType;
    targetSection: AnalyticsSection;
    label: string;
    itemTitle?: string;
  }) => Promise<void>;
  deleteAnalyticsEvent: (id: string) => Promise<void>;
  clearAnalyticsEvents: () => Promise<void>;
  seedAllDefaults: () => Promise<void>;
  restoreDefaultServices: () => Promise<void>;
  restoreDefaultPromos: () => Promise<void>;
}

const AgencyDataContext = createContext<AgencyDataContextValue | null>(null);

export function AgencyDataProvider({ children }: { children: React.ReactNode }) {
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [hasStoredSettings, setHasStoredSettings] = useState(false);

  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [storedProjectIds, setStoredProjectIds] = useState<Set<string>>(new Set());

  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [storedServiceIds, setStoredServiceIds] = useState<Set<string>>(new Set());

  const [promos, setPromos] = useState<PromoItem[]>(DEFAULT_PROMOS);
  const [storedPromoIds, setStoredPromoIds] = useState<Set<string>>(new Set());

  const [clients, setClients] = useState<ClientItem[]>(DEFAULT_CLIENTS);
  const [storedClientIds, setStoredClientIds] = useState<Set<string>>(new Set());

  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [storedTestimonialIds, setStoredTestimonialIds] = useState<Set<string>>(new Set());

  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>(DEFAULT_PRICING_PLANS);
  const [storedPlanIds, setStoredPlanIds] = useState<Set<string>>(new Set());

  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [analyticsEvents, setAnalyticsEvents] = useState<AnalyticsEvent[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  if (fatalError) {
    throw fatalError;
  }

  // Auth listener & admin check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setIsAdmin(false);
        setCheckingAdmin(false);
        setAuthReady(true);
        return;
      }

      setCheckingAdmin(true);
      try {
        if (
          firebaseUser.emailVerified &&
          firebaseUser.email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()
        ) {
          setIsAdmin(true);
        } else if (firebaseUser.emailVerified) {
          const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
          setIsAdmin(adminDoc.exists());
        } else {
          setIsAdmin(false);
        }
      } catch (error) {
        console.error('Admin verification check failed:', error);
        setIsAdmin(false);
      } finally {
        setCheckingAdmin(false);
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  // Public real-time Firestore listeners
  useEffect(() => {
    const captureError = (err: unknown, op: OperationType, path: string) => {
      try {
        handleFirestoreError(err, op, path);
      } catch (structuredErr) {
        setFatalError(structuredErr as Error);
      }
    };

    const unsubSettings = onSnapshot(
      doc(db, 'siteSettings', 'agency'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setSettings({
            id: snap.id,
            agencyName:
              String(d.agencyName || DEFAULT_SITE_SETTINGS.agencyName) === 'Mantra Creative Studio'
                ? 'Mantra Creative Digital'
                : String(d.agencyName || DEFAULT_SITE_SETTINGS.agencyName),
            tagline: String(d.tagline || DEFAULT_SITE_SETTINGS.tagline),
            whatsappNumber: String(d.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber),
            contactEmail: String(d.contactEmail || DEFAULT_SITE_SETTINGS.contactEmail),
            officeLocation: String(d.officeLocation || DEFAULT_SITE_SETTINGS.officeLocation),
            heroHeadline: String(d.heroHeadline || DEFAULT_SITE_SETTINGS.heroHeadline),
            heroSubheadline: String(d.heroSubheadline || DEFAULT_SITE_SETTINGS.heroSubheadline),
            logoUrl: String(d.logoUrl || ''),
            updatedAt: d.updatedAt,
          });
          setHasStoredSettings(true);
        } else {
          setSettings(DEFAULT_SITE_SETTINGS);
          setHasStoredSettings(false);
        }
      },
      (err) => captureError(err, OperationType.GET, 'siteSettings/agency'),
    );

    const unsubProjects = onSnapshot(
      query(collection(db, 'projects'), orderBy('orderIndex', 'asc'), limit(30)),
      (snap) => {
        if (!snap.empty) {
          const ids = new Set<string>();
          const items: ProjectItem[] = snap.docs.map((docSnap) => {
            ids.add(docSnap.id);
            const d = docSnap.data();
            return {
              id: docSnap.id,
              title: String(d.title || ''),
              client: String(d.client || ''),
              category: d.category,
              year: String(d.year || '2026'),
              impactMetric: String(d.impactMetric || ''),
              summary: String(d.summary || ''),
              challenge: String(d.challenge || ''),
              solution: String(d.solution || ''),
              deliverables: Array.isArray(d.deliverables) ? d.deliverables.map(String) : [],
              imageUrl: String(d.imageUrl || ''),
              liveUrl: String(d.liveUrl || ''),
              featured: Boolean(d.featured),
              orderIndex: Number(d.orderIndex ?? 1),
              createdAt: d.createdAt,
              updatedAt: d.updatedAt,
            };
          });
          setProjects(items);
          setStoredProjectIds(ids);
        } else {
          setProjects(DEFAULT_PROJECTS);
          setStoredProjectIds(new Set());
        }
        setLoadingData(false);
      },
      (err) => captureError(err, OperationType.LIST, 'projects'),
    );

    const unsubClients = onSnapshot(
      query(collection(db, 'clients'), orderBy('orderIndex', 'asc'), limit(30)),
      (snap) => {
        if (!snap.empty) {
          const ids = new Set<string>();
          const items: ClientItem[] = snap.docs.map((docSnap) => {
            ids.add(docSnap.id);
            const d = docSnap.data();
            return {
              id: docSnap.id,
              name: String(d.name || ''),
              industry: String(d.industry || ''),
              projectScope: String(d.projectScope || ''),
              resultHighlight: String(d.resultHighlight || ''),
              logoStyle: d.logoStyle || 'geometric',
              websiteUrl: String(d.websiteUrl || ''),
              orderIndex: Number(d.orderIndex ?? 1),
              createdAt: d.createdAt,
              updatedAt: d.updatedAt,
            };
          });
          setClients(items);
          setStoredClientIds(ids);
        } else {
          setClients(DEFAULT_CLIENTS);
          setStoredClientIds(new Set());
        }
      },
      (err) => captureError(err, OperationType.LIST, 'clients'),
    );

    const unsubTestimonials = onSnapshot(
      query(collection(db, 'testimonials'), orderBy('orderIndex', 'asc'), limit(30)),
      (snap) => {
        if (!snap.empty) {
          const ids = new Set<string>();
          const items: TestimonialItem[] = snap.docs.map((docSnap) => {
            ids.add(docSnap.id);
            const d = docSnap.data();
            return {
              id: docSnap.id,
              authorName: String(d.authorName || ''),
              role: String(d.role || ''),
              company: String(d.company || ''),
              quote: String(d.quote || ''),
              outcomeMetric: String(d.outcomeMetric || ''),
              rating: Number(d.rating ?? 5),
              orderIndex: Number(d.orderIndex ?? 1),
              createdAt: d.createdAt,
              updatedAt: d.updatedAt,
            };
          });
          setTestimonials(items);
          setStoredTestimonialIds(ids);
        } else {
          setTestimonials(DEFAULT_TESTIMONIALS);
          setStoredTestimonialIds(new Set());
        }
      },
      (err) => captureError(err, OperationType.LIST, 'testimonials'),
    );

    const unsubPricing = onSnapshot(
      query(collection(db, 'pricingPlans'), orderBy('orderIndex', 'asc'), limit(20)),
      (snap) => {
        if (!snap.empty) {
          const ids = new Set<string>();
          const items: PricingPlan[] = snap.docs.map((docSnap) => {
            ids.add(docSnap.id);
            const d = docSnap.data();
            return {
              id: docSnap.id,
              name: String(d.name || ''),
              subtitle: String(d.subtitle || ''),
              priceDisplay: String(d.priceDisplay || ''),
              billingUnit: String(d.billingUnit || ''),
              deliveryEstimate: String(d.deliveryEstimate || ''),
              features: Array.isArray(d.features) ? d.features.map(String) : [],
              isRecommended: Boolean(d.isRecommended),
              whatsappTemplate: String(d.whatsappTemplate || ''),
              orderIndex: Number(d.orderIndex ?? 1),
              createdAt: d.createdAt,
              updatedAt: d.updatedAt,
            };
          });
          setPricingPlans(items);
          setStoredPlanIds(ids);
        } else {
          setPricingPlans(DEFAULT_PRICING_PLANS);
          setStoredPlanIds(new Set());
        }
      },
      (err) => captureError(err, OperationType.LIST, 'pricingPlans'),
    );

    const unsubServices = onSnapshot(
      query(collection(db, 'services'), orderBy('orderIndex', 'asc'), limit(30)),
      (snap) => {
        if (!snap.empty) {
          const ids = new Set<string>();
          const items: ServiceItem[] = snap.docs.map((docSnap) => {
            ids.add(docSnap.id);
            const d = docSnap.data();
            return {
              id: docSnap.id,
              title: String(d.title || ''),
              category: String(d.category || 'Layanan'),
              summary: String(d.summary || ''),
              priceEstimate: String(d.priceEstimate || ''),
              turnaround: String(d.turnaround || ''),
              subServices: Array.isArray(d.subServices) ? d.subServices.map(String) : [],
              iconKey: d.iconKey || 'layers',
              imageUrl: String(d.imageUrl || ''),
              featured: Boolean(d.featured),
              orderIndex: Number(d.orderIndex ?? 1),
              createdAt: d.createdAt,
              updatedAt: d.updatedAt,
            };
          });
          setServices(items);
          setStoredServiceIds(ids);
        } else {
          setServices(DEFAULT_SERVICES);
          setStoredServiceIds(new Set());
        }
      },
      (err) => captureError(err, OperationType.LIST, 'services'),
    );

    const unsubPromos = onSnapshot(
      query(collection(db, 'promos'), orderBy('orderIndex', 'asc'), limit(20)),
      (snap) => {
        if (!snap.empty) {
          const ids = new Set<string>();
          const items: PromoItem[] = snap.docs.map((docSnap) => {
            ids.add(docSnap.id);
            const d = docSnap.data();
            return {
              id: docSnap.id,
              title: String(d.title || ''),
              badgeText: String(d.badgeText || 'Promo Terbaru'),
              tagline: String(d.tagline || ''),
              description: String(d.description || ''),
              promoPrice: String(d.promoPrice || ''),
              originalPrice: String(d.originalPrice || ''),
              validUntil: String(d.validUntil || ''),
              imageUrl: String(d.imageUrl || ''),
              ctaLabel: String(d.ctaLabel || 'Ambil Promo via WhatsApp'),
              isActive: d.isActive !== false,
              isHighlighted: Boolean(d.isHighlighted),
              orderIndex: Number(d.orderIndex ?? 1),
              createdAt: d.createdAt,
              updatedAt: d.updatedAt,
            };
          });
          setPromos(items);
          setStoredPromoIds(ids);
        } else {
          setPromos(DEFAULT_PROMOS);
          setStoredPromoIds(new Set());
        }
      },
      (err) => captureError(err, OperationType.LIST, 'promos'),
    );

    return () => {
      unsubSettings();
      unsubProjects();
      unsubClients();
      unsubTestimonials();
      unsubPricing();
      unsubServices();
      unsubPromos();
    };
  }, []);

  // Admin-only real-time listener for contactMessages (PII isolated)
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setContactMessages([]);
      return;
    }

    const q = query(
      collection(db, 'contactMessages'),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const items: ContactMessage[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            name: String(d.name || ''),
            email: String(d.email || ''),
            whatsapp: String(d.whatsapp || ''),
            company: String(d.company || ''),
            serviceInterest: String(d.serviceInterest || ''),
            budgetRange: String(d.budgetRange || ''),
            message: String(d.message || ''),
            status: (d.status as ContactStatus) || 'Baru',
            createdAt: d.createdAt,
            updatedAt: d.updatedAt,
          };
        });
        setContactMessages(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'contactMessages');
        } catch (structuredErr) {
          setFatalError(structuredErr as Error);
        }
      },
    );

    return unsubscribe;
  }, [authReady, isAdmin]);

  // Admin-only real-time listener for analyticsEvents
  useEffect(() => {
    if (!authReady || !isAdmin) {
      setAnalyticsEvents([]);
      return;
    }

    const q = query(
      collection(db, 'analyticsEvents'),
      orderBy('createdAt', 'desc'),
      limit(120),
    );
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const items: AnalyticsEvent[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            eventType: d.eventType || 'page_view',
            targetSection: d.targetSection || 'website',
            label: String(d.label || ''),
            itemTitle: String(d.itemTitle || ''),
            deviceType: d.deviceType || 'Desktop',
            referrerSource: String(d.referrerSource || 'Akses Langsung'),
            visitorId: String(d.visitorId || ''),
            createdAt: d.createdAt,
          };
        });
        setAnalyticsEvents(items);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'analyticsEvents');
        } catch (structuredErr) {
          setFatalError(structuredErr as Error);
        }
      },
    );

    return unsubscribe;
  }, [authReady, isAdmin]);

  const signInAdmin = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const signOutAdmin = async () => {
    await signOut(auth);
  };

  const saveSiteSettings = async (data: Omit<SiteSettings, 'id' | 'updatedAt'>) => {
    const path = 'siteSettings/agency';
    const payload = {
      agencyName: clampString(data.agencyName, LIMITS.siteSettings.agencyName.max),
      tagline: clampString(data.tagline, LIMITS.siteSettings.tagline.max),
      whatsappNumber: normalizeWhatsappDigits(data.whatsappNumber),
      contactEmail: clampString(data.contactEmail, LIMITS.siteSettings.contactEmail.max),
      officeLocation: clampString(data.officeLocation, LIMITS.siteSettings.officeLocation.max),
      heroHeadline: clampString(data.heroHeadline, LIMITS.siteSettings.heroHeadline.max),
      heroSubheadline: clampString(data.heroSubheadline, LIMITS.siteSettings.heroSubheadline.max),
      logoUrl: clampString(data.logoUrl || '', LIMITS.siteSettings.logoUrlMax),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'siteSettings', 'agency'), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const saveProject = async (
    data: Omit<ProjectItem, 'createdAt' | 'updatedAt'>,
    isNew: boolean,
  ) => {
    const cleanDeliverables = data.deliverables
      .map((item) => clampString(item, LIMITS.project.deliverableItemMax))
      .filter(Boolean)
      .slice(0, LIMITS.project.deliverablesMax);
    const deliverables = cleanDeliverables.length > 0 ? cleanDeliverables : ['Desain & Engineering'];

    const basePayload = {
      title: clampString(data.title, LIMITS.project.title.max),
      client: clampString(data.client, LIMITS.project.client.max),
      category: data.category,
      year: clampString(data.year, LIMITS.project.year.max),
      impactMetric: clampString(data.impactMetric, LIMITS.project.impactMetric.max),
      summary: clampString(data.summary, LIMITS.project.summary.max),
      challenge: clampString(data.challenge, LIMITS.project.challenge.max),
      solution: clampString(data.solution, LIMITS.project.solution.max),
      deliverables,
      imageUrl: clampString(data.imageUrl, LIMITS.project.imageUrlMax),
      liveUrl: clampString(data.liveUrl, LIMITS.project.liveUrlMax),
      featured: Boolean(data.featured),
      orderIndex: Number(data.orderIndex) || 1,
      updatedAt: serverTimestamp(),
    };

    try {
      if (storedProjectIds.size === 0) {
        const batch = writeBatch(db);
        const targetRef =
          isNew || !data.id.trim()
            ? doc(collection(db, 'projects'))
            : doc(db, 'projects', data.id);
        batch.set(targetRef, {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
        for (const item of DEFAULT_PROJECTS) {
          if (isNew || item.id !== data.id) {
            const { id, ...rest } = item;
            batch.set(doc(db, 'projects', id), {
              ...rest,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await batch.commit();
      } else if (isNew) {
        await addDoc(collection(db, 'projects'), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      } else if (storedProjectIds.has(data.id)) {
        await updateDoc(doc(db, 'projects', data.id), basePayload);
      } else {
        await setDoc(doc(db, 'projects', data.id), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(
        error,
        isNew ? OperationType.CREATE : OperationType.UPDATE,
        `projects/${data.id || 'new'}`,
      );
    }
  };

  const deleteProject = async (id: string) => {
    if (!storedProjectIds.has(id)) return;
    try {
      await deleteDoc(doc(db, 'projects', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `projects/${id}`);
    }
  };

  const saveService = async (
    data: Omit<ServiceItem, 'createdAt' | 'updatedAt'>,
    isNew: boolean,
  ) => {
    const cleanSubServices = data.subServices
      .map((item) => clampString(item, LIMITS.service.subServiceItemMax))
      .filter(Boolean)
      .slice(0, LIMITS.service.subServicesMax);
    const subServices = cleanSubServices.length > 0 ? cleanSubServices : ['Konsultasi & Eksekusi'];

    const basePayload = {
      title: clampString(data.title, LIMITS.service.title.max),
      category: clampString(data.category, LIMITS.service.category.max),
      summary: clampString(data.summary, LIMITS.service.summary.max),
      priceEstimate: clampString(data.priceEstimate, LIMITS.service.priceEstimate.max),
      turnaround: clampString(data.turnaround, LIMITS.service.turnaround.max),
      subServices,
      iconKey: data.iconKey,
      imageUrl: clampString(data.imageUrl, LIMITS.service.imageUrlMax),
      featured: Boolean(data.featured),
      orderIndex: Number(data.orderIndex) || 1,
      updatedAt: serverTimestamp(),
    };

    try {
      if (storedServiceIds.size === 0) {
        const batch = writeBatch(db);
        const targetRef =
          isNew || !data.id.trim()
            ? doc(collection(db, 'services'))
            : doc(db, 'services', data.id);
        batch.set(targetRef, {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
        for (const item of DEFAULT_SERVICES) {
          if (isNew || item.id !== data.id) {
            const { id, ...rest } = item;
            batch.set(doc(db, 'services', id), {
              ...rest,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await batch.commit();
      } else if (isNew) {
        await addDoc(collection(db, 'services'), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      } else if (storedServiceIds.has(data.id)) {
        await updateDoc(doc(db, 'services', data.id), basePayload);
      } else {
        await setDoc(doc(db, 'services', data.id), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(
        error,
        isNew ? OperationType.CREATE : OperationType.UPDATE,
        `services/${data.id || 'new'}`,
      );
    }
  };

  const deleteService = async (id: string) => {
    if (!storedServiceIds.has(id)) return;
    try {
      await deleteDoc(doc(db, 'services', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `services/${id}`);
    }
  };

  const savePromo = async (
    data: Omit<PromoItem, 'createdAt' | 'updatedAt'>,
    isNew: boolean,
  ) => {
    const basePayload = {
      title: clampString(data.title, LIMITS.promo.title.max),
      badgeText: clampString(data.badgeText || 'Promo Terbaru', LIMITS.promo.badgeText.max),
      tagline: clampString(data.tagline, LIMITS.promo.tagline.max),
      description: clampString(data.description, LIMITS.promo.description.max),
      promoPrice: clampString(data.promoPrice, LIMITS.promo.promoPrice.max),
      originalPrice: clampString(data.originalPrice, LIMITS.promo.originalPriceMax),
      validUntil: clampString(data.validUntil, LIMITS.promo.validUntilMax),
      imageUrl: clampString(data.imageUrl, LIMITS.promo.imageUrlMax),
      ctaLabel: clampString(data.ctaLabel || 'Ambil Promo via WhatsApp', LIMITS.promo.ctaLabel.max),
      isActive: Boolean(data.isActive),
      isHighlighted: Boolean(data.isHighlighted),
      orderIndex: Number(data.orderIndex) || 1,
      updatedAt: serverTimestamp(),
    };

    try {
      if (storedPromoIds.size === 0) {
        const batch = writeBatch(db);
        const targetRef =
          isNew || !data.id.trim()
            ? doc(collection(db, 'promos'))
            : doc(db, 'promos', data.id);
        batch.set(targetRef, {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
        for (const item of DEFAULT_PROMOS) {
          if (isNew || item.id !== data.id) {
            const { id, ...rest } = item;
            batch.set(doc(db, 'promos', id), {
              ...rest,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await batch.commit();
      } else if (isNew) {
        await addDoc(collection(db, 'promos'), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      } else if (storedPromoIds.has(data.id)) {
        await updateDoc(doc(db, 'promos', data.id), basePayload);
      } else {
        await setDoc(doc(db, 'promos', data.id), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(
        error,
        isNew ? OperationType.CREATE : OperationType.UPDATE,
        `promos/${data.id || 'new'}`,
      );
    }
  };

  const deletePromo = async (id: string) => {
    if (!storedPromoIds.has(id)) return;
    try {
      await deleteDoc(doc(db, 'promos', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `promos/${id}`);
    }
  };

  const saveClient = async (
    data: Omit<ClientItem, 'createdAt' | 'updatedAt'>,
    isNew: boolean,
  ) => {
    const basePayload = {
      name: clampString(data.name, LIMITS.client.name.max),
      industry: clampString(data.industry, LIMITS.client.industry.max),
      projectScope: clampString(data.projectScope, LIMITS.client.projectScope.max),
      resultHighlight: clampString(data.resultHighlight, LIMITS.client.resultHighlight.max),
      logoStyle: data.logoStyle,
      websiteUrl: clampString(data.websiteUrl, LIMITS.client.websiteUrlMax),
      orderIndex: Number(data.orderIndex) || 1,
      updatedAt: serverTimestamp(),
    };

    try {
      if (storedClientIds.size === 0) {
        const batch = writeBatch(db);
        const targetRef =
          isNew || !data.id.trim()
            ? doc(collection(db, 'clients'))
            : doc(db, 'clients', data.id);
        batch.set(targetRef, {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
        for (const item of DEFAULT_CLIENTS) {
          if (isNew || item.id !== data.id) {
            const { id, ...rest } = item;
            batch.set(doc(db, 'clients', id), {
              ...rest,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await batch.commit();
      } else if (isNew) {
        await addDoc(collection(db, 'clients'), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      } else if (storedClientIds.has(data.id)) {
        await updateDoc(doc(db, 'clients', data.id), basePayload);
      } else {
        await setDoc(doc(db, 'clients', data.id), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(
        error,
        isNew ? OperationType.CREATE : OperationType.UPDATE,
        `clients/${data.id || 'new'}`,
      );
    }
  };

  const deleteClient = async (id: string) => {
    if (!storedClientIds.has(id)) return;
    try {
      await deleteDoc(doc(db, 'clients', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `clients/${id}`);
    }
  };

  const saveTestimonial = async (
    data: Omit<TestimonialItem, 'createdAt' | 'updatedAt'>,
    isNew: boolean,
  ) => {
    const basePayload = {
      authorName: clampString(data.authorName, LIMITS.testimonial.authorName.max),
      role: clampString(data.role, LIMITS.testimonial.role.max),
      company: clampString(data.company, LIMITS.testimonial.company.max),
      quote: clampString(data.quote, LIMITS.testimonial.quote.max),
      outcomeMetric: clampString(data.outcomeMetric, LIMITS.testimonial.outcomeMetric.max),
      rating: Math.min(5, Math.max(1, Math.round(Number(data.rating) || 5))),
      orderIndex: Number(data.orderIndex) || 1,
      updatedAt: serverTimestamp(),
    };

    try {
      if (storedTestimonialIds.size === 0) {
        const batch = writeBatch(db);
        const targetRef =
          isNew || !data.id.trim()
            ? doc(collection(db, 'testimonials'))
            : doc(db, 'testimonials', data.id);
        batch.set(targetRef, {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
        for (const item of DEFAULT_TESTIMONIALS) {
          if (isNew || item.id !== data.id) {
            const { id, ...rest } = item;
            batch.set(doc(db, 'testimonials', id), {
              ...rest,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await batch.commit();
      } else if (isNew) {
        await addDoc(collection(db, 'testimonials'), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      } else if (storedTestimonialIds.has(data.id)) {
        await updateDoc(doc(db, 'testimonials', data.id), basePayload);
      } else {
        await setDoc(doc(db, 'testimonials', data.id), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(
        error,
        isNew ? OperationType.CREATE : OperationType.UPDATE,
        `testimonials/${data.id || 'new'}`,
      );
    }
  };

  const deleteTestimonial = async (id: string) => {
    if (!storedTestimonialIds.has(id)) return;
    try {
      await deleteDoc(doc(db, 'testimonials', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `testimonials/${id}`);
    }
  };

  const savePricingPlan = async (
    data: Omit<PricingPlan, 'createdAt' | 'updatedAt'>,
    isNew: boolean,
  ) => {
    const cleanFeatures = data.features
      .map((item) => clampString(item, LIMITS.pricingPlan.featureItemMax))
      .filter(Boolean)
      .slice(0, LIMITS.pricingPlan.featuresMax);
    const features = cleanFeatures.length > 0 ? cleanFeatures : ['Konsultasi & Implementasi'];

    const basePayload = {
      name: clampString(data.name, LIMITS.pricingPlan.name.max),
      subtitle: clampString(data.subtitle, LIMITS.pricingPlan.subtitle.max),
      priceDisplay: clampString(data.priceDisplay, LIMITS.pricingPlan.priceDisplay.max),
      billingUnit: clampString(data.billingUnit, LIMITS.pricingPlan.billingUnit.max),
      deliveryEstimate: clampString(
        data.deliveryEstimate,
        LIMITS.pricingPlan.deliveryEstimate.max,
      ),
      features,
      isRecommended: Boolean(data.isRecommended),
      whatsappTemplate: clampString(
        data.whatsappTemplate,
        LIMITS.pricingPlan.whatsappTemplateMax,
      ),
      orderIndex: Number(data.orderIndex) || 1,
      updatedAt: serverTimestamp(),
    };

    try {
      if (storedPlanIds.size === 0) {
        const batch = writeBatch(db);
        const targetRef =
          isNew || !data.id.trim()
            ? doc(collection(db, 'pricingPlans'))
            : doc(db, 'pricingPlans', data.id);
        batch.set(targetRef, {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
        for (const item of DEFAULT_PRICING_PLANS) {
          if (isNew || item.id !== data.id) {
            const { id, ...rest } = item;
            batch.set(doc(db, 'pricingPlans', id), {
              ...rest,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await batch.commit();
      } else if (isNew) {
        await addDoc(collection(db, 'pricingPlans'), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      } else if (storedPlanIds.has(data.id)) {
        await updateDoc(doc(db, 'pricingPlans', data.id), basePayload);
      } else {
        await setDoc(doc(db, 'pricingPlans', data.id), {
          ...basePayload,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(
        error,
        isNew ? OperationType.CREATE : OperationType.UPDATE,
        `pricingPlans/${data.id || 'new'}`,
      );
    }
  };

  const deletePricingPlan = async (id: string) => {
    if (!storedPlanIds.has(id)) return;
    try {
      await deleteDoc(doc(db, 'pricingPlans', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `pricingPlans/${id}`);
    }
  };

  const submitContactMessage = async (
    data: Omit<ContactMessage, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
  ) => {
    const payload = {
      name: clampString(data.name, LIMITS.contactMessage.name.max),
      email: clampString(data.email, LIMITS.contactMessage.email.max),
      whatsapp: clampString(data.whatsapp, LIMITS.contactMessage.whatsapp.max),
      company: clampString(data.company, LIMITS.contactMessage.companyMax),
      serviceInterest: clampString(
        data.serviceInterest,
        LIMITS.contactMessage.serviceInterest.max,
      ),
      budgetRange: clampString(data.budgetRange, LIMITS.contactMessage.budgetRange.max),
      message: clampString(data.message, LIMITS.contactMessage.message.max),
      status: 'Baru',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await addDoc(collection(db, 'contactMessages'), payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'contactMessages');
    }
  };

  const updateContactStatus = async (id: string, status: ContactStatus) => {
    try {
      await updateDoc(doc(db, 'contactMessages', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `contactMessages/${id}`);
    }
  };

  const deleteContactMessage = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contactMessages', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `contactMessages/${id}`);
    }
  };

  const trackAnalyticsEvent = async (params: {
    eventType: AnalyticsEventType;
    targetSection: AnalyticsSection;
    label: string;
    itemTitle?: string;
  }) => {
    const cleanLabel = clampString(params.label, LIMITS.analyticsEvent.label.max);
    if (cleanLabel.length < LIMITS.analyticsEvent.label.min) return;

    const payload = {
      eventType: params.eventType,
      targetSection: params.targetSection,
      label: cleanLabel,
      itemTitle: clampString(params.itemTitle || '', LIMITS.analyticsEvent.itemTitleMax),
      deviceType: detectDeviceType(),
      referrerSource: getReferrerSource(),
      visitorId: getAnonymousVisitorId(),
      createdAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, 'analyticsEvents'), payload);
    } catch (error) {
      // Never block public visitor browsing or WhatsApp redirects if analytics write fails
      console.warn('Analytics logging skipped:', error);
    }
  };

  const deleteAnalyticsEvent = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'analyticsEvents', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `analyticsEvents/${id}`);
    }
  };

  const clearAnalyticsEvents = async () => {
    if (analyticsEvents.length === 0) return;
    try {
      const batch = writeBatch(db);
      for (const item of analyticsEvents) {
        batch.delete(doc(db, 'analyticsEvents', item.id));
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'analyticsEvents/clear');
    }
  };

  const seedAllDefaults = async () => {
    try {
      const batch1 = writeBatch(db);
      if (!hasStoredSettings) {
        batch1.set(doc(db, 'siteSettings', 'agency'), {
          agencyName: DEFAULT_SITE_SETTINGS.agencyName,
          tagline: DEFAULT_SITE_SETTINGS.tagline,
          whatsappNumber: DEFAULT_SITE_SETTINGS.whatsappNumber,
          contactEmail: DEFAULT_SITE_SETTINGS.contactEmail,
          officeLocation: DEFAULT_SITE_SETTINGS.officeLocation,
          heroHeadline: DEFAULT_SITE_SETTINGS.heroHeadline,
          heroSubheadline: DEFAULT_SITE_SETTINGS.heroSubheadline,
          logoUrl: DEFAULT_SITE_SETTINGS.logoUrl,
          updatedAt: serverTimestamp(),
        });
      }
      if (storedProjectIds.size === 0) {
        for (const p of DEFAULT_PROJECTS) {
          const { id, ...rest } = p;
          batch1.set(doc(db, 'projects', id), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      if (storedPlanIds.size === 0) {
        for (const plan of DEFAULT_PRICING_PLANS) {
          const { id, ...rest } = plan;
          batch1.set(doc(db, 'pricingPlans', id), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch1.commit();

      const batch2 = writeBatch(db);
      if (storedClientIds.size === 0) {
        for (const c of DEFAULT_CLIENTS) {
          const { id, ...rest } = c;
          batch2.set(doc(db, 'clients', id), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      if (storedTestimonialIds.size === 0) {
        for (const t of DEFAULT_TESTIMONIALS) {
          const { id, ...rest } = t;
          batch2.set(doc(db, 'testimonials', id), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      if (storedServiceIds.size === 0) {
        for (const s of DEFAULT_SERVICES) {
          const { id, ...rest } = s;
          batch2.set(doc(db, 'services', id), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      if (storedPromoIds.size === 0) {
        for (const promo of DEFAULT_PROMOS) {
          const { id, ...rest } = promo;
          batch2.set(doc(db, 'promos', id), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch2.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seedDefaults');
    }
  };

  const restoreDefaultServices = async () => {
    const missingServices = DEFAULT_SERVICES.filter((item) => !storedServiceIds.has(item.id));
    if (missingServices.length === 0) return;

    try {
      const batch = writeBatch(db);
      for (const s of missingServices) {
        const { id, ...rest } = s;
        batch.set(doc(db, 'services', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'services/restoreDefaults');
    }
  };

  const restoreDefaultPromos = async () => {
    const missingPromos = DEFAULT_PROMOS.filter((item) => !storedPromoIds.has(item.id));
    if (missingPromos.length === 0) return;

    try {
      const batch = writeBatch(db);
      for (const p of missingPromos) {
        const { id, ...rest } = p;
        batch.set(doc(db, 'promos', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'promos/restoreDefaults');
    }
  };

  return (
    <AgencyDataContext.Provider
      value={{
        settings,
        projects,
        services,
        promos,
        clients,
        testimonials,
        pricingPlans,
        contactMessages,
        analyticsEvents,
        storedProjectIds,
        storedServiceIds,
        storedPromoIds,
        storedClientIds,
        storedTestimonialIds,
        storedPlanIds,
        hasStoredSettings,
        loadingData,
        authReady,
        user,
        isAdmin,
        checkingAdmin,
        signInAdmin,
        signOutAdmin,
        saveSiteSettings,
        saveProject,
        deleteProject,
        saveService,
        deleteService,
        savePromo,
        deletePromo,
        saveClient,
        deleteClient,
        saveTestimonial,
        deleteTestimonial,
        savePricingPlan,
        deletePricingPlan,
        submitContactMessage,
        updateContactStatus,
        deleteContactMessage,
        trackAnalyticsEvent,
        deleteAnalyticsEvent,
        clearAnalyticsEvents,
        seedAllDefaults,
        restoreDefaultServices,
        restoreDefaultPromos,
      }}
    >
      {children}
    </AgencyDataContext.Provider>
  );
}

export function useAgencyData() {
  const ctx = useContext(AgencyDataContext);
  if (!ctx) {
    throw new Error('useAgencyData must be used inside AgencyDataProvider');
  }
  return ctx;
}
