# QA Gap Analysis — TossPayments 결제 플로우
**분석일**: 2026-06-08  
**분석 범위**: spec.md vs src/app/ 전체 구현  
**분석 항목**: 페이지, API routes, DB 스키마/TypeScript types, 환경변수

---

## Match Rate: 88%

---

## 구현된 항목 목록

### 구매자 페이지 (5/5)
- `/` — 상품 목록 (`src/app/(buyer)/page.tsx`)
- `/product/[id]` — 상품 상세 + 구매 버튼 (`src/app/(buyer)/product/[id]/page.tsx`, `BuyButton.tsx`)
- `/order` — 주문자 정보 입력 (`src/app/(buyer)/order/page.tsx`)
- `/payment` — 토스페이먼츠 결제 위젯 (`src/app/(buyer)/payment/page.tsx`)
- `/order/complete` — 주문 완료 확인 페이지 (`src/app/(buyer)/order/complete/page.tsx`)

### 운영자 페이지 (6/6)
- `/admin` — 루트 → `/admin/login` 리다이렉트 (`src/app/(admin)/admin/page.tsx`)
- `/admin/login` — Supabase Auth 로그인 (`src/app/(admin)/admin/login/page.tsx`)
- `/admin/products` — 상품 목록 관리 (`src/app/(admin)/admin/products/page.tsx`)
- `/admin/products/new` — 상품 등록 (`src/app/(admin)/admin/products/new/page.tsx`)
- `/admin/products/[id]/edit` — 상품 수정 (`src/app/(admin)/admin/products/[id]/edit/page.tsx`)
- `/admin/orders` — 주문 목록 (`src/app/(admin)/admin/orders/page.tsx`)
- `/admin/orders/[id]` — 주문 상세 + 운송장 입력 (`src/app/(admin)/admin/orders/[id]/page.tsx`)

### 추가 구현 (spec 외)
- `/order/fail` — 결제 실패 페이지 (`src/app/(buyer)/order/fail/page.tsx`) — spec에 failUrl 언급은 있으나 별도 페이지 요구사항은 없었음. 구현됨.

### API Routes (8/8)
- `POST /api/orders` — 주문 생성, duplicate toss_order_id 검사 포함
- `GET /api/orders/[tossOrderId]` — 주문 상세 조회 (주문 완료 페이지용)
- `GET /api/products/[id]` — 상품 단건 조회
- `POST /api/payment/confirm` — 토스페이먼츠 confirmPayment + DB 업데이트
- `POST /api/payment/webhook` — 토스페이먼츠 웹훅, HMAC-SHA256 서명 검증
- `GET/POST /api/admin/products` — 관리자 상품 목록/등록
- `PATCH/DELETE /api/admin/products/[id]` — 관리자 상품 수정/삭제
- `GET/PATCH /api/admin/orders/[id]` — 관리자 주문 상세/운송장 업데이트
- `POST /api/admin/upload` — 상품 이미지 업로드

### 결제 플로우 시나리오
- **성공 결제**: 위젯 → successUrl `/order/complete` → `POST /api/payment/confirm` → DB status `paid` 업데이트
- **실패 결제**: failUrl `/order/fail` → 에러 코드/메시지 표시 + 다시 결제하기 버튼
- **중복 orderId 거부**: `POST /api/orders`에서 `toss_order_id` unique 검사 (409), `POST /api/payment/confirm`에서 `status !== 'pending'` 검사 (409)

### DB 스키마 vs TypeScript Types
- `products` 테이블 컬럼 — TypeScript `Product` 인터페이스와 일치
- `orders` 테이블 컬럼 — TypeScript `Order` 인터페이스와 일치
- `toss_order_id` (text UNIQUE NOT NULL) — spec의 `orderId uuid` 표현과 실질적 동일 (UUID 문자열로 저장)
- `paid_at`, `updated_at` 컬럼 — spec에는 없지만 구현에 추가됨 (적절한 확장)
- `cancelled` status — spec에는 없지만 구현에 추가됨 (적절한 확장)
- `OrderStatus` 타입: `'pending' | 'paid' | 'shipped' | 'done' | 'cancelled'` — DB CHECK 제약과 일치

### 환경변수 (.env.local.example)
- `NEXT_PUBLIC_SUPABASE_URL` — 있음
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — 있음
- `SUPABASE_SERVICE_ROLE_KEY` — 있음
- `NEXT_PUBLIC_TOSS_CLIENT_KEY` — 있음
- `TOSS_SECRET_KEY` — 있음
- `NEXT_PUBLIC_BASE_URL` — spec에 없지만 추가됨 (successUrl/failUrl 절대경로 생성에 필요)

---

## 누락된 항목 목록

### 1. [버그 - Critical] API 경로 불일치 (클라이언트 호출 vs 실제 파일)

| 클라이언트 호출 경로 | 실제 파일 위치 |
|---|---|
| `POST /api/payments/confirm` (복수) | `src/app/api/payment/confirm/route.ts` (단수) |

**위치**: `src/app/(buyer)/order/complete/page.tsx` 38번째 줄  
```
fetch('/api/payments/confirm', ...)
```
실제 라우트 파일은 `api/payment/confirm` (단수)이므로 완료 페이지 호출이 404 반환됩니다.  
동일 불일치가 `src/types/index.ts` 주석(115, 122번째 줄)에도 반영되어 있습니다.

### 2. [부재 - Medium] DB 스키마에 `updated_at` 컬럼 존재, spec에는 미정의

spec의 데이터 모델에는 `updated_at` 컬럼이 없으나 실제 DB 스키마와 TypeScript `Product`/`Order` 인터페이스에는 포함됨. spec 업데이트 필요.

### 3. [부재 - Low] 재고 원자적 감소 RPC 함수 (`confirm_order_payment`, `decrement_stock`)

`src/app/api/payment/confirm/route.ts`에서 `supabase.rpc('confirm_order_payment', ...)` 및 `supabase.rpc('decrement_stock', ...)`를 호출하나 `supabase/schema.sql`에 해당 함수 정의가 없음.  
현재는 RPC 실패 시 폴백 로직이 작동하지만, 원자성 보장을 위한 RPC 함수가 schema.sql에 추가되어야 합니다.

### 4. [부재 - Low] spec의 `/admin` 경로 설명 불일치

spec은 `/admin`을 "로그인 (Supabase Auth, 이메일+비밀번호)"으로 정의했으나 실제 구현은 `/admin/login`이 로그인 페이지이고 `/admin`은 리다이렉트 역할. 기능적으로는 동일하나 spec과 일치하지 않음.

---

## 권장 수정사항

### 우선순위 1 (즉시 수정 필요)
**API 경로 오타 수정**  
`src/app/(buyer)/order/complete/page.tsx` 38번째 줄:
```typescript
// 현재 (잘못된 경로)
const res = await fetch('/api/payments/confirm', {

// 수정 후 (올바른 경로)
const res = await fetch('/api/payment/confirm', {
```

### 우선순위 2 (배포 전 수정 권장)
**RPC 함수를 schema.sql에 추가**  
`supabase/schema.sql`에 `confirm_order_payment` 및 `decrement_stock` PostgreSQL 함수를 정의하여 결제 확인과 재고 감소를 원자적으로 처리.

### 우선순위 3 (문서 정비)
- spec.md의 데이터 모델에 `updated_at`, `toss_order_id`, `paid_at`, `cancelled` status 추가
- spec.md의 `/admin` 경로 설명을 실제 구현 구조에 맞게 업데이트

---

## 요약표

| 항목 | 상태 |
|---|---|
| 구매자 페이지 (5개) | 완전 구현 |
| 어드민 페이지 (6개) | 완전 구현 |
| 결제 성공 플로우 | 구현 (Critical 버그 있음: API 경로 오타) |
| 결제 실패 플로우 | 구현 |
| 중복 orderId 거부 | 구현 (주문 생성 + 결제 확인 이중 검사) |
| API Routes (8개) | 완전 구현 |
| DB 스키마 | 구현 (RPC 함수 2개 누락) |
| TypeScript Types | DB와 일치 |
| 환경변수 | spec 5개 + 추가 1개 모두 있음 |
| Toss 웹훅 서명 검증 | 구현 |
| 어드민 Auth 보호 | middleware 구현 |
