/**
 * Security Rules Verification Suite (Dirty Dozen Payloads)
 * Documents expected PERMISSION_DENIED assertions against firestore.rules.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid?: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenSuite: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Write to Pricing',
    operation: 'update',
    path: 'pricingPlans/growth',
    auth: null,
    payload: { priceDisplay: 'Rp 1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Non-Admin Signed-In Write to Projects',
    operation: 'create',
    path: 'projects/p_evil',
    auth: { uid: 'user_123', email: 'other@gmail.com', email_verified: true },
    payload: { title: 'Hacked' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Unverified Email Admin Spoof',
    operation: 'update',
    path: 'siteSettings/agency',
    auth: { uid: 'spoof_1', email: 'mantracreativeindonesia@gmail.com', email_verified: false },
    payload: { whatsappNumber: '620000000000' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Self-Admin Escalation',
    operation: 'create',
    path: 'admins/user_123',
    auth: { uid: 'user_123', email: 'other@gmail.com', email_verified: true },
    payload: { email: 'other@gmail.com', displayName: 'Hacker', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'PII Leakage via Contact List',
    operation: 'list',
    path: 'contactMessages',
    auth: { uid: 'user_123', email: 'other@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow Field Injection on Contact Form',
    operation: 'create',
    path: 'contactMessages/msg_shadow',
    auth: null,
    payload: {
      name: 'Budi',
      email: 'budi@example.com',
      whatsapp: '628123456789',
      company: 'PT Budi',
      serviceInterest: 'Web Platform',
      budgetRange: 'Rp 15-30 Jt',
      message: 'Butuh website agency.',
      status: 'Baru',
      isVerified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Status Forgery on Contact Form',
    operation: 'create',
    path: 'contactMessages/msg_status',
    auth: null,
    payload: {
      name: 'Budi',
      email: 'budi@example.com',
      whatsapp: '628123456789',
      company: 'PT Budi',
      serviceInterest: 'Web Platform',
      budgetRange: 'Rp 15-30 Jt',
      message: 'Butuh website agency.',
      status: 'Selesai',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client-Spoofed Timestamp',
    operation: 'create',
    path: 'contactMessages/msg_time',
    auth: null,
    payload: {
      name: 'Budi',
      email: 'budi@example.com',
      whatsapp: '628123456789',
      company: 'PT Budi',
      serviceInterest: 'Web Platform',
      budgetRange: 'Rp 15-30 Jt',
      message: 'Butuh website agency.',
      status: 'Baru',
      createdAt: '1999-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immutable createdAt Tampering',
    operation: 'update',
    path: 'projects/proj_1',
    auth: { uid: 'admin_1', email: 'mantracreativeindonesia@gmail.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'ID Poisoning Attack',
    operation: 'create',
    path: 'contactMessages/bad id with spaces!',
    auth: null,
    payload: { name: 'Attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Resource Exhaustion Oversized String',
    operation: 'create',
    path: 'contactMessages/msg_long',
    auth: null,
    payload: {
      name: 'Budi',
      email: 'budi@example.com',
      whatsapp: '628123456789',
      company: '',
      serviceInterest: 'Web Platform',
      budgetRange: 'Rp 15-30 Jt',
      message: 'x'.repeat(2500),
      status: 'Baru',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Array Type Poisoning',
    operation: 'create',
    path: 'pricingPlans/plan_bad',
    auth: { uid: 'admin_1', email: 'mantracreativeindonesia@gmail.com', email_verified: true },
    payload: {
      name: 'Plan Bad',
      subtitle: 'Subtitle',
      priceDisplay: 'Rp 10 Jt',
      billingUnit: '/ proyek',
      deliveryEstimate: '2 Minggu',
      features: [12345],
      isRecommended: false,
      whatsappTemplate: '',
      orderIndex: 1,
    },
    expected: 'PERMISSION_DENIED',
  },
];
