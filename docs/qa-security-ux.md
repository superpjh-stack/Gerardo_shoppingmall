# QA Report — Security & UX Validation

**Date:** 2026-06-08
**Engineer:** QA Engineer 3 — Security & UX Validator
**Scope:** Admin auth protection, order status transitions, API security, client-side safety, UX quality

---

## Executive Summary

Overall security posture is **GOOD**. No critical vulnerabilities found. Two medium-severity issues identified (unauthenticated order creation endpoint and unprotected public order lookup). Several minor UX observations noted.

---

## Security Checks

### 1. /admin Route Authentication

**Result: PASS**

- `src/middleware.ts` runs on every request via a broad matcher pattern.
- `src/lib/supabase/middleware.ts` (`updateSession`) correctly:
  - Calls `supabase.auth.getUser()` on every request (not `getSession()`, which can be spoofed).
  - Redirects unauthenticated users hitting any `/admin/*` path (except `/admin/login`) to `/admin/login`.
  - Redirects already-authenticated users away from `/admin/login` to `/admin/products`.
- `/admin` root page performs a server-side `redirect('/admin/login')` as an additional guard.

**No bypass possible via middleware.**

---

### 2. Server-Side Validation in API Routes

**Result: PASS with one MEDIUM finding**

| Route | Auth Check | Input Validation |
|---|---|---|
| `POST /api/orders` | None (public) | Required fields, stock check, duplicate toss_order_id guard | 
| `GET /api/orders/[tossOrderId]` | None (public) | N/A |
| `POST /api/payment/confirm` | None (public) | Amount integrity check vs DB, duplicate payment guard |
| `POST /api/payment/webhook` | HMAC-SHA256 signature | Idempotent, status check |
| `GET /api/admin/orders/[id]` | `supabase.auth.getUser()` | N/A |
| `PATCH /api/admin/orders/[id]` | `supabase.auth.getUser()` | Status transition validation |
| `POST /api/admin/products` | `supabase.auth.getUser()` | name/price required, price > 0 |
| `PATCH /api/admin/products/[id]` | `supabase.auth.getUser()` | N/A |
| `DELETE /api/admin/products/[id]` | `supabase.auth.getUser()` | N/A |
| `POST /api/admin/upload` | `supabase.auth.getUser()` | MIME type whitelist, 5MB size limit |

**MEDIUM — M1: `GET /api/orders/[tossOrderId]` is unauthenticated and exposes PII**

- File: `src/app/api/orders/[tossOrderId]/route.ts`
- Anyone who guesses or enumerates a `toss_order_id` can retrieve `buyer_name`, `buyer_phone`, `address`, `quantity`, and `total_amount`.
- Recommendation: Require a session token OR a short-lived signed token tied to the order, or at minimum strip PII fields from the response.

**MEDIUM — M2: `POST /api/orders` is unauthenticated (expected for buyers, but no rate limiting)**

- File: `src/app/api/orders/route.ts`
- Order creation uses `createAdminClient()` (service role key), bypassing RLS for the insert. This is necessary because unauthenticated buyers create orders, but it means no per-user rate limiting exists at the application layer.
- Recommendation: Add rate limiting middleware (e.g., Upstash Ratelimit or Vercel Edge Config) to prevent order spam/stock exhaustion attacks.

---

### 3. TossPayments Secret Key Exposure

**Result: PASS**

- `TOSS_SECRET_KEY` is accessed only via `process.env.TOSS_SECRET_KEY` inside `src/lib/toss/config.ts`.
- The file has a clear `SERVER ONLY` comment. No `NEXT_PUBLIC_` prefix is used for the secret key.
- Only `NEXT_PUBLIC_TOSS_CLIENT_KEY` is exposed to the browser (in `src/app/(buyer)/payment/page.tsx`), which is the correct Toss client-side publishable key — not the secret.
- No secret key leakage detected in any client component.

---

### 4. SQL Injection via Supabase

**Result: PASS**

- All database queries use the Supabase JS client with parameterized `.eq()`, `.select()`, `.insert()`, `.update()` methods. No raw SQL string interpolation is used.
- Supabase's PostgREST layer always uses parameterized queries internally.
- RLS is the recommended additional layer; RPC functions (`confirm_order_payment`, `decrement_stock`) are used for atomic operations.
- No SQL injection surface identified.

**NOTE — N1: RLS enforcement is assumed but not verified in this audit**

- Admin routes use `createAdminClient()` (service role), which intentionally bypasses RLS — this is correct for admin operations.
- Public routes (buyer-facing) use `createClient()` (anon key), which is subject to RLS policies defined in Supabase.
- Recommendation: Confirm that RLS policies on `orders` and `products` tables are enabled and tested. This cannot be verified from source code alone.

---

### 5. XSS Vulnerabilities (dangerouslySetInnerHTML)

**Result: PASS**

- Grep across all `src/` files found **zero** uses of `dangerouslySetInnerHTML`.
- All user-facing data (buyer_name, address, product_name, tracking_number) is rendered via React text nodes, which auto-escape HTML.
- Error messages use static Korean strings, not user-supplied input.
- No XSS surface identified.

---

## Order Status Transition Validation

**Result: PASS**

Defined in `src/app/api/admin/orders/[id]/route.ts`:

```
VALID_TRANSITIONS = {
  pending:   ['paid', 'cancelled']
  paid:      ['shipped', 'cancelled']
  shipped:   ['done']
  done:      []        // terminal
  cancelled: []        // terminal
}
```

- Transition validation runs **before** the DB update in the `PATCH` handler.
- Current status is fetched fresh from DB (not from client payload), preventing replay attacks.
- Invalid transitions return HTTP 400 with a descriptive message: `Invalid status transition: {from} → {to}`.
- Payment confirmation (`POST /api/payment/confirm`) independently guards against double-payment with a `status !== 'pending'` check returning HTTP 409.
- Webhook handler (`POST /api/payment/webhook`) is idempotent: re-checks `order.status !== 'pending'` before updating.

**The full chain `pending -> paid -> shipped -> done` is correctly enforced.**

---

## UX Checks

### 1. Mobile Touch Targets (44px minimum)

**Result: PASS with one minor finding**

| Element | Size | Pass |
|---|---|---|
| Login submit button | `min-h-[44px]` | Yes |
| Admin order detail ship button | `min-h-[52px]` | Yes |
| Password visibility toggle | `p-1.5` on a 20px icon (effective ~36px) | Borderline |
| Back navigation button (order detail) | `min-h-[44px] min-w-[44px]` | Yes |
| Order status filter tabs | `min-h-[36px]` | **MINOR — below 44px** |

**MINOR — U1: Order status filter tabs use `min-h-[36px]`**

- File: `src/app/(admin)/admin/orders/OrdersListClient.tsx`, line 65
- Tabs are `min-h-[36px]` which is below the 44px WCAG/Apple HIG guideline.
- Recommendation: Change to `min-h-[44px]`.

### 2. Loading States

**Result: PASS**

- Login page: spinner animation + "로그인 중..." text shown during submit (`loading` state, `animate-spin` SVG).
- Admin order detail page: full skeleton loading state (`animate-pulse` cards) while fetching order data.
- Ship button: spinner + "처리 중..." text shown during save (`saving` state).
- Admin products list, edit, and new pages: all have `loading` state guards (confirmed by grep hit on those files).

### 3. Error Messages (User-Friendly)

**Result: PASS**

- Login errors: "이메일 또는 비밀번호가 올바르지 않습니다." — does not reveal which field is wrong (good for security).
- Field validation: inline Korean messages per field ("유효한 이메일 주소를 입력해주세요.", "비밀번호를 입력해주세요.").
- Network error fallback: "네트워크 오류가 발생했습니다." (order detail page).
- API error messages are in English ("Missing required fields", "Amount mismatch") which are surfaced via `alert()` in the admin UI — these are admin-only and acceptable, but could be localized.
- No raw stack traces or internal error details are exposed to the client (all server errors return generic "Internal server error").

**MINOR — U2: `alert()` used for ship action errors in order detail page**

- File: `src/app/(admin)/admin/orders/[id]/page.tsx`, lines 109, 115
- `alert()` is disruptive on mobile and inconsistent with the toast pattern used elsewhere in the same page.
- Recommendation: Replace `alert()` calls with the existing `toast` state mechanism.

---

## Summary of Findings

| ID | Severity | Category | Description |
|---|---|---|---|
| M1 | Medium | Security | `GET /api/orders/[tossOrderId]` exposes PII without authentication |
| M2 | Medium | Security | No rate limiting on `POST /api/orders` (order spam / stock exhaustion) |
| N1 | Note | Security | RLS policies on Supabase tables not verifiable from source — manual confirmation required |
| U1 | Minor | UX | Order status filter tabs below 44px touch target minimum |
| U2 | Minor | UX | `alert()` used for ship errors instead of consistent toast pattern |

**No critical security issues found.**
