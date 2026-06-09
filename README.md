# Light Shopping Mall

1인 셀러를 위한 경량 쇼핑몰. Next.js 14 + Supabase + TossPayments.

## 기술 스택

| 영역 | 기술 |
|------|------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS 3.4 |
| Database / Auth / Storage | Supabase |
| 결제 | TossPayments SDK |
| 배포 | Vercel |

---

## 로컬 개발 시작하기

### 1. 사전 준비

- Node.js 18 이상
- Supabase 프로젝트 생성 ([supabase.com](https://supabase.com))
- TossPayments 테스트 키 발급 ([developers.tosspayments.com](https://developers.tosspayments.com))

### 2. 저장소 클론 및 의존성 설치

```bash
git clone <repo-url>
cd lightshoppingmall
npm install
```

### 3. 환경 변수 설정

```bash
cp .env.local.example .env.local
```

`.env.local`을 열고 각 값을 입력합니다:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_TOSS_CLIENT_KEY=test_ck_...
TOSS_SECRET_KEY=test_sk_...
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

### 4. Supabase DB 스키마 적용

Supabase Dashboard > SQL Editor에서 아래 SQL을 순서대로 실행합니다.

#### 테이블 생성

```sql
CREATE TABLE products (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text        NOT NULL,
  price       integer     NOT NULL CHECK (price > 0),
  description text,
  image_url   text,
  is_active   boolean     NOT NULL DEFAULT true,
  stock       integer     NOT NULL DEFAULT 999 CHECK (stock >= 0),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE orders (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id      uuid        NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity        integer     NOT NULL DEFAULT 1 CHECK (quantity > 0),
  buyer_name      text        NOT NULL,
  buyer_phone     text        NOT NULL,
  address         text        NOT NULL,
  address_detail  text,
  total_amount    integer     NOT NULL CHECK (total_amount > 0),
  status          text        NOT NULL DEFAULT 'pending'
                              CHECK (status IN ('pending','paid','shipped','done','cancelled')),
  tracking_number text,
  payment_key     text UNIQUE,
  toss_order_id   text UNIQUE NOT NULL,
  paid_at         timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
```

#### updated_at 트리거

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

#### RLS 정책

```sql
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders   ENABLE ROW LEVEL SECURITY;

-- 구매자: 활성 상품 조회
CREATE POLICY "public_read_active_products" ON products
  FOR SELECT TO anon USING (is_active = true);

-- 운영자: 상품 전체 관리
CREATE POLICY "admin_all_products" ON products
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 구매자: 주문 생성
CREATE POLICY "public_insert_orders" ON orders
  FOR INSERT TO anon WITH CHECK (status = 'pending');

-- 운영자: 주문 전체 관리
CREATE POLICY "admin_all_orders" ON orders
  FOR ALL TO authenticated USING (true) WITH CHECK (true);
```

### 5. Supabase Storage 버킷 생성

Supabase Dashboard > Storage > New Bucket:
- 이름: `product-images`
- Public bucket: 체크 (공개 읽기 허용)

버킷 RLS 정책:

```sql
CREATE POLICY "public_read_product_images"
  ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'product-images');

CREATE POLICY "admin_write_product_images"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'product-images');

CREATE POLICY "admin_delete_product_images"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'product-images');
```

### 6. 운영자 계정 생성

Supabase Dashboard > Authentication > Users > Invite user (이메일 입력)

### 7. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속.

운영자 화면: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 프로젝트 구조

```
src/
├── app/
│   ├── (buyer)/               # 구매자 화면
│   │   ├── page.tsx           # / 상품 목록
│   │   ├── product/[id]/      # 상품 상세
│   │   ├── order/             # 주문자 정보 입력
│   │   ├── order/complete/    # 주문 완료
│   │   ├── order/fail/        # 결제 실패
│   │   └── payment/           # TossPayments 위젯
│   ├── (admin)/admin/         # 운영자 화면 (/admin/*)
│   │   ├── login/             # 로그인
│   │   ├── products/          # 상품 관리
│   │   └── orders/            # 주문 관리
│   └── api/                   # Route Handlers
│       ├── orders/            # 주문 생성 / 조회
│       ├── products/[id]/     # 상품 상세 (공개)
│       ├── payment/confirm/   # TossPayments 결제 승인
│       ├── payment/webhook/   # TossPayments 웹훅
│       └── admin/             # 운영자 API (인증 필요)
├── components/
│   ├── ui/                    # Button, Input, Badge, Card, Modal, Spinner, Textarea
│   └── layout/                # Header, Container, MobileNav, PageTitle
├── lib/
│   ├── supabase/              # client.ts, server.ts, middleware.ts
│   ├── toss/                  # config.ts (confirmPayment, webhook verify)
│   └── utils.ts               # cn, formatKRW, formatPhone, formatDate ...
├── types/
│   └── index.ts               # Product, Order, OrderStatus, API types
└── middleware.ts              # /admin/* 인증 가드
```

---

## 결제 플로우

```
/ (상품 목록)
  → /product/[id] (상품 상세 + 구매하기)
  → /order (배송지 입력 → POST /api/orders)
  → /payment (TossPayments 위젯)
  → /order/complete (POST /api/payments/confirm → DB 업데이트)
```

---

## 배포 (Vercel)

1. GitHub에 푸시
2. [vercel.com](https://vercel.com) > Import Git Repository
3. Environment Variables 설정 (`.env.local.example` 참고)
4. Deploy

TossPayments 라이브 키로 전환 시: Vercel > Project > Settings > Environment Variables에서
`NEXT_PUBLIC_TOSS_CLIENT_KEY`와 `TOSS_SECRET_KEY`를 `live_` 키로 교체 후 Redeploy.

---

## 개발 명령어

```bash
npm run dev      # 개발 서버 (localhost:3000)
npm run build    # 프로덕션 빌드
npm run start    # 프로덕션 서버
npm run lint     # ESLint
```
