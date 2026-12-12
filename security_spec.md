# Security Specification — Mantra Digital Agency Portfolio & Admin CMS

## 1. Data Invariants
1. **Admin Authority**: Only verified Google-authenticated users matching the bootstrapped administrator email (`mantracreativeindonesia@gmail.com`) or possessing a trusted document in `/admins/{uid}` may mutate `siteSettings`, `projects`, `clients`, `testimonials`, `pricingPlans`, or manage `admins`.
2. **PII Isolation**: Visitor inquiries in `contactMessages` contain PII (`email`, `whatsapp`, `name`, `message`). Public users can only `create` an inquiry with `status == 'Baru'` and server timestamps; `get`, `list`, `update`, and `delete` are strictly restricted to verified admins.
3. **Immutable Audit Timestamps**: `createdAt` is locked to `request.time` on creation and immutable (`incoming().createdAt == existing().createdAt`) on update. `updatedAt` must always equal `request.time`.
4. **Strict Payload Boundaries**: Every entity enforces exact key allowlists (`hasAll` + `hasOnly` on create; `affectedKeys().hasOnly(...)` on update), bounded string `.size()`, bounded array `.size()` with element type checks, and valid ID regex (`^[a-zA-Z0-9_-]+$`).
5. **No Self-Privilege Escalation**: Users cannot create or modify their own document in `/admins/{uid}` unless already verified as an admin.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Write to Pricing**: Anonymous user attempts `update` on `/pricingPlans/growth` to change `priceDisplay` to `"Rp 1"`.
2. **Non-Admin Signed-In Write to Projects**: Regular Google user (`other@gmail.com`) attempts `create` on `/projects/p_evil`.
3. **Unverified Email Admin Spoof**: Token with `email: "mantracreativeindonesia@gmail.com"` but `email_verified: false` attempts `update` on `/siteSettings/agency`.
4. **Self-Admin Escalation**: Non-admin user attempts `create` on `/admins/<their_uid>` with `{ role: "admin" }`.
5. **PII Leakage via Contact List**: Non-admin user attempts `list` or `get` on `/contactMessages`.
6. **Shadow Field Injection on Contact Form**: Anonymous visitor submits `/contactMessages/msg1` with extra ghost field `isVerified: true` or `adminNotes: "approved"`.
7. **Status Forgery on Contact Form**: Anonymous visitor submits `/contactMessages/msg2` with `status: "Selesai"` instead of `"Baru"`.
8. **Client-Spoofed Timestamp**: Admin or visitor sends `createdAt: Timestamp(1999-01-01)` instead of `request.time`.
9. **Immutable `createdAt` Tampering**: Admin attempts `update` on `/projects/p1` changing `createdAt`.
10. **ID Poisoning Attack**: Attacker attempts `create` at `/contactMessages/invalid$id!withSpacesAndLongJunk...` exceeding regex or 128 chars.
11. **Resource Exhaustion ("Denial of Wallet")**: Attacker sends a 10,000-character string in `contactMessages.message` or `pricingPlans.features` with > 12 items.
12. **Array Type Poisoning**: Admin payload attempts `pricingPlans.features = [12345]` (non-string array element).
