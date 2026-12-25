# Security Specification — XBOT YEP 2026 Invitation Card

## 1. Data Invariants
1. **No PII on public invitation documents**: `/invitations/{invitationId}` stores only display fields (`passId`, `fullName`, `department`, `attendance`, `iconicTitle`, `signatureQuote`, `photoUrl`, `ownerId`, `createdAt`, `updatedAt`). `phone` and `email` live exclusively in `/invitations/{invitationId}/private/contact`.
2. **No blanket public scraping**: `get` on `/invitations/{invitationId}` is allowed only with a valid `invitationId` so invite links (`?id=<passId>`) work seamlessly; `list` requires authentication and restricts results strictly to `isAdmin()` or `resource.data.ownerId == request.auth.uid`.
3. **Owner & Admin Integrity**: `ownerId` must equal `request.auth.uid` on create and is immutable on update. `passId` must match the path `invitationId` and is immutable.
4. **Master Gate for private subcollection**: Every access to `/invitations/{invitationId}/private/contact` verifies the parent invitation exists and matches either `isAdmin()` or parent `ownerId == request.auth.uid`.
5. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time`; `createdAt` is immutable.
6. **Verified Identity**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
7. **Admin Protection**: `/admins/{userId}` forbids all client-side writes; bootstrapped admin email checks require `email_verified == true`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Shadow field on create** (`invitations/XBT-2026-AB12`): valid fields + `"isAdmin": true` -> `PERMISSION_DENIED` (`hasOnly`).
2. **PII leak on public doc** (`invitations/XBT-2026-AB12`): valid fields + `"phone": "0901234567"` -> `PERMISSION_DENIED` (`hasOnly`).
3. **Spoofed ownerId on create** (`invitations/XBT-2026-AB12`): `"ownerId": "someone-else"` -> `PERMISSION_DENIED`.
4. **Mismatched passId** (`invitations/XBT-2026-AB12`): `"passId": "OTHER-ID"` -> `PERMISSION_DENIED`.
5. **Unverified email write**: authenticated user with `email_verified: false` creating an invitation -> `PERMISSION_DENIED`.
6. **ID poisoning**: document ID longer than 128 chars or containing spaces/slashes -> `PERMISSION_DENIED` (`isValidId`).
7. **Value poisoning on update**: setting `fullName` to a 500-char string or number -> `PERMISSION_DENIED` (`isValidInvitation`).
8. **Immutable field mutation**: changing `createdAt`, `passId`, or `ownerId` on update -> `PERMISSION_DENIED`.
9. **Spoofed timestamp**: passing a client Date instead of `serverTimestamp()` -> `PERMISSION_DENIED` (`== request.time`).
10. **Blanket list query by unauthenticated guest**: `list` on `/invitations` without auth -> `PERMISSION_DENIED`.
11. **Cross-user private contact read**: signed-in non-owner reading `/invitations/other/private/contact` -> `PERMISSION_DENIED`.
12. **Self-assigned admin**: creating `/admins/{uid}` from client SDK -> `PERMISSION_DENIED`.
13. **Unsafe `photoUrl` scheme**: `"photoUrl": "javascript:alert(1)"` -> `PERMISSION_DENIED`.
14. **Invalid attendance enum**: `"attendance": "maybe"` -> `PERMISSION_DENIED`.
