# Security Specification — Mama Care 360 Google Member Auth

## Data Invariants
1. Default-deny catch-all at root `/{document=**}`.
2. A member can only create/read/update their own `/users/{userId}` document (`userId == request.auth.uid`) and must have `request.auth.token.email_verified == true`.
3. Self-registered members cannot assign elevated tiers (`membershipTier` must be `'Mama Bronze'` on create), non-zero points (`pointsBalance == 0` on create), or inject shadow fields (`role`, `isAdmin`, etc.).
4. PII (`email`, `marketingConsent`) is isolated in `/users/{userId}/private/info` and strictly readable only by the owner or a verified admin.
5. `uid`, `tenantId`, and `createdAt` are immutable after creation; timestamps must equal `request.time`.
6. No blanket `allow list` rules on `/users` or `/users/{userId}/private`.

## Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated read** of `/users/abc` → DENIED
2. **Cross-user read** of `/users/otherUid` → DENIED
3. **Unverified email write** (`email_verified: false`) → DENIED
4. **Spoofed UID** (`incoming.uid != request.auth.uid`) → DENIED
5. **Self-assigned Platinum tier** on create (`membershipTier: 'Mama Platinum'`) → DENIED
6. **Self-assigned points** on create (`pointsBalance: 9999`) → DENIED
7. **Shadow field injection** on create (`isAdmin: true`) → DENIED
8. **Shadow field injection** on update (`pointsBalance: 500`) → DENIED
9. **Client-forged timestamp** (`createdAt` != `request.time`) → DENIED
10. **Oversized ID / Poisoned path** (`userId` > 128 chars or invalid chars) → DENIED
11. **Oversized displayName** (> 80 chars) → DENIED
12. **Blanket collection scrape** (`list` on `/users` by non-admin) → DENIED
