# Security Specification — Kanso Goods

## Data Invariants
1. **Default Deny**: Any unmatched path or operation returns `PERMISSION_DENIED`.
2. **Admin Identity Gate**: Only Google-authenticated users with `request.auth.token.email_verified == true` AND `request.auth.token.email == 'aftausif435@gmail.com'` can perform admin operations (read drafts, write products, read/list/update/delete orders, update store settings).
3. **Draft Isolation**: Unauthenticated shoppers and non-admin signed-in users can only `get` or `list` `/products` where `resource.data.status == 'published'`. Draft product slots are never readable by customers.
4. **Order PII Isolation**: Customer orders contain names, emails, phones, and street addresses. Public shoppers may only `create` a strictly validated new order in status `'Preparing'` with `createdAt == request.time`. They cannot `get`, `list`, `update`, or `delete` any order.
5. **Settings Integrity**: Only the singleton document `/settings/store` is readable publicly via `get`. No `list` or `delete` is permitted.
6. **Strict Schema & Bounds**: Every string field enforces `.size()` limits, every array enforces `.size() <= MAX`, and `keys().hasAll(...)` + `keys().hasOnly(...)` block shadow fields.

## Dirty Dozen Adversarial Payloads (all rejected)
1. **Spoofed admin email with `email_verified: false`** reading `/orders` -> DENIED.
2. **Non-admin customer** listing `/products` without `status == 'published'` -> DENIED.
3. **Non-admin customer** reading a draft slot via `get /products/slot-123` -> DENIED.
4. **Non-admin customer** creating or updating `/products/lamp` -> DENIED.
5. **Shadow field attack**: adding `isVerified: true` to a new order payload -> DENIED (`hasOnly` gate).
6. **State shortcutting**: customer creating an order with `status: 'Delivered'` -> DENIED (`status == 'Preparing'`).
7. **Timestamp spoofing**: customer creating an order with a fake `createdAt` -> DENIED (`createdAt == request.time`).
8. **ID poisoning**: creating `/orders/` with a 500-character invalid ID -> DENIED (`isValidId`).
9. **Value poisoning**: updating order `total` with a string or negative number -> DENIED (`isValidOrder`).
10. **PII scraping**: customer calling `list /orders` or `get /orders/abc` -> DENIED (`isAdmin()`).
11. **Unbounded array DoS**: submitting an order with 200 line items -> DENIED (`items.size() <= 50`).
12. **Settings hijack**: non-admin writing `/settings/store` or listing `/settings` -> DENIED.
