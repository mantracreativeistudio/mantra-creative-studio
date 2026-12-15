import { AnalyticsDeviceType } from '../types';
import { clampString, LIMITS } from './validation';

const VISITOR_STORAGE_KEY = 'mantra_visitor_id';
const SESSION_VISIT_KEY = 'mantra_visit_logged';

export function getAnonymousVisitorId(): string {
  if (typeof window === 'undefined') return 'v_server';
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && existing.length >= 4 && existing.length <= 64) {
      return existing;
    }
    const generated = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`.slice(
      0,
      LIMITS.analyticsEvent.visitorId.max,
    );
    window.localStorage.setItem(VISITOR_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `v_${Math.random().toString(36).slice(2, 10)}`;
  }
}

export function detectDeviceType(): AnalyticsDeviceType {
  if (typeof window === 'undefined') return 'Desktop';
  const width = window.innerWidth;
  if (width < 768) return 'Mobile';
  if (width < 1024) return 'Tablet';
  return 'Desktop';
}

export function getReferrerSource(): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return 'Akses Langsung';
  }
  const rawRef = (document.referrer || '').trim();
  if (!rawRef) return 'Akses Langsung';
  try {
    const refUrl = new URL(rawRef);
    if (refUrl.hostname === window.location.hostname) {
      return 'Akses Langsung';
    }
    return clampString(
      refUrl.hostname.replace(/^www\./i, '') || 'Akses Langsung',
      LIMITS.analyticsEvent.referrerSource.max,
    );
  } catch {
    return 'Akses Langsung';
  }
}

export function hasLoggedSessionVisit(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.sessionStorage.getItem(SESSION_VISIT_KEY) === '1';
  } catch {
    return false;
  }
}

export function markSessionVisitLogged(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_VISIT_KEY, '1');
  } catch {
    // Ignore storage quota / privacy mode restrictions
  }
}

export function formatAnalyticsTimestamp(ts: unknown): string {
  if (!ts) return 'Baru saja';
  try {
    let date: Date | null = null;
    if (ts instanceof Date) {
      date = ts;
    } else if (
      typeof ts === 'object' &&
      ts !== null &&
      'toDate' in ts &&
      typeof (ts as { toDate: () => Date }).toDate === 'function'
    ) {
      date = (ts as { toDate: () => Date }).toDate();
    }
    if (!date || Number.isNaN(date.getTime())) return 'Baru saja';
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return 'Baru saja';
  }
}
