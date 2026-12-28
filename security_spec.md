# Security Specification (RBAC & Approval Gate)

## 1. Data Invariants
1. **Default Deny**: No Firestore document is readable or writable unless explicitly matched and permitted.
2. **No Self-Approval / No Privilege Escalation**: A newly registered user can ONLY create their own `/users/{uid}` document with `role == 'technician'` and `status == 'pending'`. Only the bootstrapped verified owner email (`ba34rca@gmail.com` with `email_verified == true`) can initialize with `role == 'admin'` and `status == 'active'`.
3. **Immutable Ownership & Timestamps**: `uid`, `email`, `ownerId`, and `createdAt` cannot change on update; `createdAt`/`updatedAt` must equal `request.time`.
4. **Hard Approval Gate**: Pending or suspended technicians cannot read `/customErrorCodes`, cannot create/read/update/delete `/serviceLogs`, and cannot list `/users`.
5. **PII Isolation**: `/users/{uid}` (contains `email`) is strictly readable only by `isOwner(uid)` or `isAdmin()`. Blanket `allow list` on `/users` is forbidden except for `isAdmin()`.
6. **Public Registration Settings**: Only `/settings/public` is readable publicly (no PII) so the registration screen knows whether registration is enabled and can display an admin announcement.

## 2. Dirty Dozen Attack Payloads (All Must Be Denied)
1. Unauthenticated read on `/users/{uid}` → `PERMISSION_DENIED`
2. Technician listing `/users` collection to scrape emails → `PERMISSION_DENIED`
3. Technician registering with `{ role: "admin", status: "active" }` → `PERMISSION_DENIED`
4. Technician spoofing `ba34rca@gmail.com` with `email_verified: false` → `PERMISSION_DENIED`
5. Pending technician updating their own `status` to `"active"` → `PERMISSION_DENIED`
6. Pending technician creating a `/serviceLogs` entry → `PERMISSION_DENIED`
7. Active technician reading another technician's `/serviceLogs` → `PERMISSION_DENIED`
8. Active technician injecting a ghost field (`isVerified: true`) into `/users/{uid}` → `PERMISSION_DENIED`
9. Technician modifying `/settings/public` to re-enable registration → `PERMISSION_DENIED`
10. Technician creating or deleting `/customErrorCodes/{id}` → `PERMISSION_DENIED`
11. Technician creating a `/serviceLogs` entry with `ownerId` belonging to another user → `PERMISSION_DENIED`
12. Creating any document with a 1.5KB malformed ID or oversized string field → `PERMISSION_DENIED`
