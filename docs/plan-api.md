# API & Data Architecture Plan

> Light Shopping Mall — Payment Flow: `/product/[id]` → TossPayments → `orders.status`

---

## 1. 완전한 DB 스키마

### 1.1 테이블 정의

#### `products`

```sql
CREATE TABLE products (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text        NOT NULL,
  price       integer     NOT NULL CHECK (price > 0),       -- 원 단위
  description text,
  image_url   text,                                          -- Supabase Storage public URL
  is_active   boolean     NOT NULL DEFAULT true,
  stock       integer     NOT NULL DEFAULT 999 CHECK (stock >= 0),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
```

#### `orders`

```sql
CREATE TABLE orders (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      uuid        NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity        integer     NOT NULL DEFAULT 1 CHECK (quantity > 0),
  buyer_name      text        NOT NULL,
  buyer_phone     text        NOT NULL,
  address         text        NOT NULL,
  address_detail  text,
  total_amount    integer     NOT NULL CHECK (total_amount > 0),  -- 원 단위
  status          text        NOT NULL DEFAULT 'pending'
                              CHECK (status IN ('pending','paid','shipped','done','cancelled')),
  tracking_number text,
  payment_key     text UNIQUE,           -- 토스페이먼츠 paymentKey (결제 후 발급)
  toss_order_id   text UNIQUE NOT NULL,  -- 위젯에 전달한 orderId (uuid, 중복 방지용)
  paid_at         timestamptz,           -- confirmPayment 성공 시점
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
```

> `toss_order_id`: 결제 위젯 초기화 시 클라이언트가 생성한 uuid. 서버는 이 값으로 중복 결제를 방어한다.

---

### 1.2 인덱스

```sql
-- 상품 목록 조회 (활성 상품만, 최신순)
CREATE INDEX idx_products_active_created
  ON products (is_active, created_at DESC);

-- 주문 목록 (어드민: 최신순)
CREATE INDEX idx_orders_created
  ON orders (created_at DESC);

-- 주문 상태별 필터 (어드민 대시보드)
CREATE INDEX idx_orders_status
  ON orders (status, created_at DESC);

-- 상품별 주문 집계
CREATE INDEX idx_orders_product_id
  ON orders (product_id);

-- toss_order_id 중복 확인 (UNIQUE 인덱스 자동 생성되지만 명시)
-- payment_key 중복 확인 (UNIQUE 인덱스 자동 생성)
```

---

### 1.3 트리거 (updated_at 자동 갱신)

```sql
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```

---

### 1.4 RLS (Row Level Security) 정책

```sql
-- RLS 활성화
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders   ENABLE ROW LEVEL SECURITY;
```

#### `products` RLS

```sql
-- 비인증 사용자(구매자): 활성 상품만 SELECT
CREATE POLICY "public_read_active_products"
  ON products FOR SELECT
  TO anon
  USING (is_active = true);

-- 인증된 운영자: 전체 CRUD
CREATE POLICY "admin_all_products"
  ON products FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);
```

#### `orders` RLS

```sql
-- 비인증 사용자: INSERT만 허용 (주문 생성)
CREATE POLICY "public_insert_orders"
  ON orders FOR INSERT
  TO anon
  WITH CHECK (status = 'pending');

-- 비인증 사용자: 본인 주문 SELECT (toss_order_id 기준 — URL 파라미터로 전달)
CREATE POLICY "public_read_own_order"
  ON orders FOR SELECT
  TO anon
  USING (toss_order_id = current_setting('app.current_toss_order_id', true));

-- 인증된 운영자: 전체 CRUD
CREATE POLICY "admin_all_orders"
  ON orders FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Service Role (API Route 서버): RLS 우회 (SUPABASE_SERVICE_ROLE_KEY 사용)
-- confirmPayment, webhook 등 서버 사이드 업데이트는 service role 클라이언트 사용
```

> 서버 API Route에서는 `SUPABASE_SERVICE_ROLE_KEY`로 초기화한 클라이언트를 사용하므로 RLS를 우회한다. 클라이언트(브라우저)에서는 `ANON_KEY`만 노출된다.

---

## 2. API Routes (Next.js App Router)

> 모든 경로 기준: `app/api/`

### 2.1 상품 API

| Method | Path | 설명 |
|--------|------|------|
| GET | `/api/products` | 활성 상품 목록 |
| GET | `/api/products/[id]` | 상품 상세 |
| POST | `/api/admin/products` | 상품 등록 (어드민) |
| PATCH | `/api/admin/products/[id]` | 상품 수정 (어드민) |
| DELETE | `/api/admin/products/[id]` | 상품 삭제/비활성화 (어드민) |

#### GET `/api/products`
```
Response 200:
{
  "products": [
    {
      "id": "uuid",
      "name": "상품명",
      "price": 29000,
      "image_url": "https://...",
      "stock": 50,
      "is_active": true
    }
  ]
}
```

#### GET `/api/products/[id]`
```
Response 200:
{
  "id": "uuid",
  "name": "상품명",
  "price": 29000,
  "description": "상품 설명",
  "image_url": "https://...",
  "stock": 50,
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z"
}

Response 404: { "error": "Product not found" }
```

#### POST `/api/admin/products`
```
Headers: Cookie: supabase-auth-token (세션 쿠키)
Request (multipart/form-data):
  name: string (required)
  price: number (required)
  description: string
  stock: number
  image: File

Response 201:
{
  "id": "uuid",
  "name": "...",
  "price": 29000,
  "image_url": "https://..."
}

Response 401: { "error": "Unauthorized" }
Response 400: { "error": "Validation error", "details": {...} }
```

#### PATCH `/api/admin/products/[id]`
```
Headers: Cookie: supabase-auth-token
Request (application/json):
{
  "name": "string?",
  "price": "number?",
  "description": "string?",
  "stock": "number?",
  "is_active": "boolean?"
}

Response 200: { updated product object }
Response 401: { "error": "Unauthorized" }
Response 404: { "error": "Product not found" }
```

#### DELETE `/api/admin/products/[id]`
```
Headers: Cookie: supabase-auth-token
-- 물리 삭제 대신 is_active = false 처리

Response 200: { "message": "Product deactivated" }
Response 401: { "error": "Unauthorized" }
```

---

### 2.2 주문 API

| Method | Path | 설명 |
|--------|------|------|
| POST | `/api/orders` | 주문 생성 (결제 전 pending) |
| GET | `/api/orders/[tossOrderId]` | 주문 완료 페이지 조회 |
| GET | `/api/admin/orders` | 주문 목록 (어드민) |
| GET | `/api/admin/orders/[id]` | 주문 상세 (어드민) |
| PATCH | `/api/admin/orders/[id]` | 운송장 입력 / 상태 변경 (어드민) |

#### POST `/api/orders`
```
Request (application/json):
{
  "product_id": "uuid",
  "quantity": 1,
  "buyer_name": "홍길동",
  "buyer_phone": "010-1234-5678",
  "address": "서울시 강남구 ...",
  "address_detail": "101동 202호",
  "toss_order_id": "uuid"   -- 클라이언트가 생성한 uuid
}

Response 201:
{
  "order_id": "uuid",
  "toss_order_id": "uuid",
  "total_amount": 29000,
  "order_name": "상품명"   -- 토스페이먼츠 위젯에 표시할 주문명
}

Response 400: { "error": "Out of stock" }
Response 409: { "error": "Duplicate order" }  -- toss_order_id 중복
```

#### GET `/api/orders/[tossOrderId]`
```
-- 주문 완료 페이지(/order/complete)에서 결제 결과 표시용

Response 200:
{
  "order_id": "uuid",
  "toss_order_id": "uuid",
  "buyer_name": "홍길동",
  "product_name": "상품명",
  "quantity": 1,
  "total_amount": 29000,
  "status": "paid",
  "paid_at": "2024-01-01T10:00:00Z"
}

Response 404: { "error": "Order not found" }
```

#### GET `/api/admin/orders`
```
Headers: Cookie: supabase-auth-token
Query params:
  status: pending|paid|shipped|done|cancelled (optional)
  page: number (default: 1)
  limit: number (default: 20)

Response 200:
{
  "orders": [
    {
      "id": "uuid",
      "buyer_name": "홍길동",
      "buyer_phone": "010-...",
      "product_name": "상품명",
      "quantity": 1,
      "total_amount": 29000,
      "status": "paid",
      "tracking_number": null,
      "created_at": "..."
    }
  ],
  "total": 42,
  "page": 1,
  "limit": 20
}
```

#### PATCH `/api/admin/orders/[id]`
```
Headers: Cookie: supabase-auth-token
Request (application/json):
{
  "tracking_number": "1234567890123",   -- 운송장 입력 시
  "status": "shipped"                   -- 상태 변경 시
}

Response 200: { updated order object }
Response 400: { "error": "Invalid status transition" }
Response 401: { "error": "Unauthorized" }
```

---

### 2.3 결제 API (TossPayments 연동 핵심)

| Method | Path | 설명 |
|--------|------|------|
| POST | `/api/payments/confirm` | 결제 승인 (TossPayments confirmPayment) |
| POST | `/api/payments/webhook` | TossPayments 가상계좌 웹훅 수신 |

#### POST `/api/payments/confirm`
```
-- /payment 페이지에서 결제 위젯 successCallback 후 호출
-- 클라이언트가 받은 paymentKey, orderId, amount를 서버로 전달

Request (application/json):
{
  "paymentKey": "toss_paymentKey_string",
  "orderId": "uuid",       -- toss_order_id
  "amount": 29000
}

Processing:
  1. DB에서 toss_order_id = orderId인 주문 조회
  2. total_amount === amount 금액 검증 (변조 방지)
  3. status가 'pending'인지 확인 (중복 결제 방지)
  4. TossPayments /v1/payments/confirm API 호출
  5. 성공 시 orders 업데이트: status='paid', payment_key, paid_at
  6. 재고 차감: products.stock -= quantity

Response 200:
{
  "success": true,
  "order_id": "uuid",
  "toss_order_id": "uuid",
  "payment_key": "...",
  "status": "paid"
}

Response 400: { "error": "Amount mismatch" }
Response 409: { "error": "Already paid" }
Response 502: { "error": "TossPayments API error", "toss_code": "..." }
```

#### POST `/api/payments/webhook`
```
-- 가상계좌 입금 완료 등 비동기 이벤트 수신
-- TossPayments 대시보드에 웹훅 URL 등록 필요

Headers:
  TossPayments-Signature: HMAC-SHA256 서명 (검증 필수)

Request (application/json): TossPayments 웹훅 페이로드
{
  "eventType": "PAYMENT_STATUS_CHANGED",
  "createdAt": "2024-01-01T10:00:00+09:00",
  "data": {
    "paymentKey": "...",
    "orderId": "uuid",   -- toss_order_id
    "status": "DONE",
    "totalAmount": 29000
  }
}

Processing:
  1. TossPayments-Signature 헤더 HMAC 검증
  2. eventType === 'PAYMENT_STATUS_CHANGED' && data.status === 'DONE' 처리
  3. orders 업데이트: status='paid', payment_key, paid_at
  4. 재고 차감

Response 200: { "received": true }
Response 400: { "error": "Invalid signature" }
```

---

### 2.4 이미지 업로드 API

| Method | Path | 설명 |
|--------|------|------|
| POST | `/api/admin/upload` | 상품 이미지 Supabase Storage 업로드 |

#### POST `/api/admin/upload`
```
Headers: Cookie: supabase-auth-token
Request (multipart/form-data):
  file: File (image/jpeg, image/png, image/webp, max 5MB)

Processing:
  1. 파일 타입 / 크기 검증
  2. 파일명: {uuid}.{ext} 으로 rename
  3. Supabase Storage 'product-images' 버킷에 업로드
  4. Public URL 반환

Response 200:
{
  "url": "https://{supabase-url}/storage/v1/object/public/product-images/{uuid}.jpg"
}

Response 400: { "error": "Invalid file type or size" }
Response 401: { "error": "Unauthorized" }
```

---

### 2.5 인증 API

| Method | Path | 설명 |
|--------|------|------|
| POST | `/api/auth/login` | 어드민 로그인 (이메일+비밀번호) |
| POST | `/api/auth/logout` | 어드민 로그아웃 |
| GET | `/api/auth/session` | 현재 세션 확인 |

> Supabase Auth의 `signInWithPassword` / `signOut`을 래핑한다.
> Next.js middleware (`middleware.ts`)에서 `/admin/*` 경로 접근 시 세션 쿠키 검증.

---

## 3. Supabase 설정 항목

### 3.1 Storage 버킷

| 버킷 이름 | 공개 여부 | 허용 MIME | 최대 파일 크기 | 설명 |
|-----------|-----------|-----------|----------------|------|
| `product-images` | Public (공개) | image/jpeg, image/png, image/webp | 5 MB | 상품 이미지 |

```sql
-- Supabase Storage RLS (product-images 버킷)

-- 비인증 사용자: 이미지 READ (공개 접근)
CREATE POLICY "public_read_product_images"
  ON storage.objects FOR SELECT
  TO anon
  USING (bucket_id = 'product-images');

-- 인증된 운영자: 업로드 / 삭제
CREATE POLICY "admin_write_product_images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "admin_delete_product_images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images');
```

### 3.2 Auth 설정

| 항목 | 설정값 | 비고 |
|------|--------|------|
| Provider | Email (이메일 + 비밀번호) | 소셜 로그인 불필요 (운영자 전용) |
| Email Confirm | 비활성화 | 운영자 계정은 수동 생성 |
| Session 만료 | 8시간 | 운영자 업무 시간 기준 |
| Refresh Token | 활성화 | 자동 갱신 |
| JWT Expiry | 3600초 (1시간) | 기본값 유지 |
| Site URL | `https://your-domain.vercel.app` | Vercel 배포 URL |
| Redirect URLs | `https://your-domain.vercel.app/**` | 와일드카드 허용 |

```
운영자 계정 생성 방법:
  Supabase 대시보드 → Authentication → Users → "Invite user"
  또는 service_role 키로 supabase.auth.admin.createUser() 호출
```

### 3.3 Next.js Middleware (세션 보호)

```typescript
// middleware.ts
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'

export async function middleware(req) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient({ req, res })
  const { data: { session } } = await supabase.auth.getSession()

  if (!session && req.nextUrl.pathname.startsWith('/admin')) {
    return NextResponse.redirect(new URL('/admin', req.url))
    // /admin 로그인 페이지로 리다이렉트
  }
  return res
}

export const config = {
  matcher: ['/admin/:path*']
}
```

### 3.4 환경 변수 전체 목록

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...          # 클라이언트 노출 가능
SUPABASE_SERVICE_ROLE_KEY=eyJ...              # 서버 전용, 절대 노출 금지

# 토스페이먼츠
NEXT_PUBLIC_TOSS_CLIENT_KEY=test_ck_...       # 클라이언트 노출 (위젯 초기화)
TOSS_SECRET_KEY=test_sk_...                    # 서버 전용 (confirmPayment, 웹훅 검증)

# 앱
NEXT_PUBLIC_BASE_URL=https://your-domain.vercel.app
```

---

## 4. 토스페이먼츠 연동 API 흐름

### 4.1 전체 시퀀스 다이어그램

```
[구매자 브라우저]          [Next.js Server]          [TossPayments]     [Supabase DB]
      |                         |                          |                   |
1. GET /product/[id]            |                          |                   |
      |---------------------> (SSR) <----------------------------------------->
      |                         |                          |                   |
2. "구매하기" 클릭              |                          |                   |
   /order 페이지 이동           |                          |                   |
      |                         |                          |                   |
3. 배송지 입력 완료             |                          |                   |
   toss_order_id = uuid()       |                          |                   |
   POST /api/orders ----------->|                          |                   |
      |                         |-- INSERT orders (pending) ----------------->|
      |                         |<-------------------------------------------|
      |<-- { order_id,          |                          |                   |
      |      toss_order_id,     |                          |                   |
      |      total_amount,      |                          |                   |
      |      order_name }       |                          |                   |
      |                         |                          |                   |
4. /payment 페이지 이동         |                          |                   |
   위젯 초기화:                  |                          |                   |
   loadTossPayments(clientKey)  |                          |                   |
   widget.renderPaymentMethods  |                          |                   |
   widget.renderAgreement       |                          |                   |
      |                         |                          |                   |
5. "결제하기" 버튼 클릭          |                          |                   |
   widget.requestPayment({      |                          |                   |
     orderId: toss_order_id,    |                          |                   |
     orderName: "상품명",       |                          |                   |
     amount: total_amount,      |                          |                   |
     successUrl: /order/complete|                          |                   |
     failUrl: /order/fail       |                          |                   |
   })                           |                          |                   |
      |------------------------------------------------------------>|          |
      |                         |                          |  결제창 표시        |
      |                         |                          |  (카드/간편결제 등) |
      |                         |                          |                   |
6. 결제 성공                     |                          |                   |
      |<-------------------------------------------------------------|          |
      | Redirect to:            |                          |                   |
      | /order/complete?        |                          |                   |
      |   paymentKey=xxx&       |                          |                   |
      |   orderId=uuid&         |                          |                   |
      |   amount=29000          |                          |                   |
      |                         |                          |                   |
7. /order/complete 페이지 로드   |                          |                   |
   POST /api/payments/confirm ->|                          |                   |
      |                         |-- 금액 검증 (DB 조회) ------------------>|   |
      |                         |<-------------------------------------------  |
      |                         |-- POST /v1/payments/confirm ------------->|   |
      |                         |   { paymentKey, orderId, amount }        |   |
      |                         |<-- { status: "DONE", ... } --------------|   |
      |                         |-- UPDATE orders SET                          |
      |                         |     status='paid',                           |
      |                         |     payment_key=paymentKey,                  |
      |                         |     paid_at=now()              ----------->|  |
      |                         |-- UPDATE products SET                        |
      |                         |     stock = stock - quantity   ----------->|  |
      |<-- { success: true,     |                          |                   |
      |      order_id,          |                          |                   |
      |      status: "paid" }   |                          |                   |
      |                         |                          |                   |
8. 주문 완료 화면 표시            |                          |                   |
   GET /api/orders/[tossOrderId]|                          |                   |
      |------------------(서버)--|-------------------------------------------->|
      |<-- { 주문 상세 정보 }    |                          |                   |
```

### 4.2 결제 승인 API 상세 (`/api/payments/confirm`)

```
TossPayments confirmPayment 엔드포인트:
  POST https://api.tosspayments.com/v1/payments/confirm

Authorization 헤더:
  Basic base64(secretKey + ":")

Request Body:
  { "paymentKey": "...", "orderId": "...", "amount": 29000 }

성공 Response (200):
  {
    "paymentKey": "...",
    "orderId": "...",
    "status": "DONE",
    "totalAmount": 29000,
    "method": "카드",
    "approvedAt": "2024-01-01T10:00:00+09:00",
    ...
  }

서버 처리 순서 (트랜잭션 보장):
  1. SELECT orders WHERE toss_order_id = orderId AND status = 'pending'
     → 없으면 409 (이미 처리됨 또는 존재하지 않음)
  2. order.total_amount === amount 검증
     → 불일치 시 400 (금액 변조 의심)
  3. TossPayments /v1/payments/confirm 호출
     → 실패 시 502 + toss 에러 코드 전달
  4. BEGIN TRANSACTION
     UPDATE orders SET status='paid', payment_key=..., paid_at=now()
       WHERE toss_order_id = orderId AND status = 'pending'
     UPDATE products SET stock = stock - quantity
       WHERE id = order.product_id AND stock >= quantity
     COMMIT
     → stock 부족 시 ROLLBACK (극히 드문 케이스, 결제 취소 처리 필요)
```

### 4.3 가상계좌 웹훅 (`/api/payments/webhook`)

```
TossPayments 대시보드 설정:
  웹훅 URL: https://your-domain.vercel.app/api/payments/webhook
  이벤트: PAYMENT_STATUS_CHANGED

서버 처리 순서:
  1. TossPayments-Signature 헤더 검증
     HMAC-SHA256(requestBody, TOSS_SECRET_KEY) === signature
  2. eventType === 'PAYMENT_STATUS_CHANGED' 확인
  3. data.status === 'DONE' (입금 완료) → orders 업데이트
  4. data.status === 'CANCELED' → orders.status = 'cancelled'
  5. 멱등성 보장: status가 이미 변경된 경우 200 반환 (무시)
```

### 4.4 결제 실패 플로우

```
widget.requestPayment → 실패
  → Redirect to /order/fail?
      code=PAY_PROCESS_CANCELED&
      message=사용자가+결제를+취소했습니다&
      orderId=uuid

/order/fail 페이지:
  - 에러 메시지 표시
  - "다시 시도" → /payment (같은 toss_order_id 재사용 가능)
  - orders 레코드는 'pending' 상태 유지 (자동 만료 처리 불필요 — MVP)
```

### 4.5 상태 전이 다이어그램

```
                 결제 위젯 성공
pending ─────────────────────────> paid
   │         (confirmPayment)        │
   │                                 │
   │ 사용자 취소 /                    │ 운영자 운송장 입력
   │ 결제 실패                        ↓
   │ (status 유지)               shipped
   │                                 │
   │                                 │ 배송 완료
   │                                 ↓
   └──────────────────────────── done
   
   paid / shipped → cancelled  (취소 처리, MVP 이후 구현)
```

---

## 5. 통합 체크포인트 요약

| # | 체크포인트 | 위치 | 검증 항목 |
|---|-----------|------|-----------|
| 1 | 주문 생성 | `POST /api/orders` | toss_order_id 중복 확인, 재고 확인 |
| 2 | 금액 검증 | `POST /api/payments/confirm` | DB total_amount === 전달된 amount |
| 3 | 중복 결제 방지 | `POST /api/payments/confirm` | status === 'pending' 확인 후 UPDATE |
| 4 | TossPayments confirm | TossPayments API | 실제 결제 승인 (서버→토스) |
| 5 | DB 업데이트 원자성 | Supabase Transaction | orders + products stock 동시 업데이트 |
| 6 | 웹훅 서명 검증 | `POST /api/payments/webhook` | HMAC-SHA256 검증 (위조 방지) |
| 7 | 어드민 인증 | Next.js Middleware | 세션 쿠키 검증, 미인증 시 리다이렉트 |
| 8 | 이미지 접근 제어 | Supabase Storage RLS | 업로드는 authenticated만, 조회는 public |
