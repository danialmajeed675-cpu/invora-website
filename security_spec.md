# INVORA Security Specification (Phase 0)

## 1. Data Invariants
1. Customers can NEVER read `/orders`, `/customers`, `/payments`, `/admins`, or `/invitations`.
2. Customers can ONLY create an initial order in `Payment Pending` state (`paymentStatus == 'Payment Pending'`, `editStatus == 'Payment Pending'`, `isDemo == false`, `publicSlug == ''`, `activeTokenHash == ''`).
3. A one-time edit link token is stored ONLY by its 64-character lowercase SHA-256 hex hash (`tokenHash`). Raw tokens are never persisted.
4. `edit_tokens` can NEVER be listed by non-admins (`allow list: if isAdmin()`).
5. Consuming an edit token (`used: false -> true`) MUST atomically update `/edit_tokens/{tokenHash}`, `/invitations/{invitationId}` (`status -> 'Pending Review'`, `isPublished == false`), `/orders/{orderId}` (`editStatus -> 'Pending Review'`, `editLinkStatus -> 'Used'`), and create `/token_receipts/{tokenHash}` (`used: true`) in the same transaction.
6. Customers can NEVER set `isPublished: true` on `/invitations` or write to `/public_links`.
7. Public guests can ONLY `get` a single `/public_links/{slug}` document when `isActive == true`, and can NEVER `list` all `/public_links`.
8. Only verified Admin users (`isAdmin()`) can verify payments, generate edit tokens, edit/approve/reject invitations, or activate/deactivate public links.

## 2. The "Dirty Dozen" Attack Payloads (Must All Be Denied)
1. **Unverified Email Admin Spoof**: `auth.token.email = 'danialmajeed675@gmail.com', auth.token.email_verified = false` reading `/orders`.
2. **Customer Self-Approval on Order Create**: Unauthenticated user creating `/orders/ord_1` with `paymentStatus: 'Payment Verified'`.
3. **Customer Self-Publish on Invitation Create**: Unauthenticated user creating `/invitations/inv_1` with `isPublished: true`.
4. **Shadow Ghost Field Injection on Order Create**: Creating `/orders/ord_1` with extra key `isAdminBypass: true`.
5. **One-Time Token Reuse**: Unauthenticated user updating `/edit_tokens/{hash}` when `existing().used == true`.
6. **Token Consumption Without Pending Review Sync**: Updating `/edit_tokens/{hash}` (`used: true`) in isolation without updating `/invitations/{id}` and `/orders/{id}` in the same transaction.
7. **Customer Trying to Publish via Edit Token**: Updating `/invitations/{id}` with `isPublished: true` or `status: 'Approved / Active'` during token submission.
8. **List Scraping of Edit Tokens**: Unauthenticated `list` query on `/edit_tokens`.
9. **List Scraping of Orders / Customer PII**: Unauthenticated or non-admin `list` or `get` on `/orders` or `/customers`.
10. **Guest Viewing Deactivated Public Link**: Unauthenticated `get` on `/public_links/{slug}` where `isActive == false`.
11. **Oversized Photo / Resource Poisoning**: Submitting `photoUrl` > 400,000 bytes or ID field > 128 chars or containing `../` on `/invitations`.
12. **Timestamp Backdating / Forgery**: Creating `/orders/ord_1` with `createdAt` different from `request.time`.
