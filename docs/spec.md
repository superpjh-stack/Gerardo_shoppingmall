# Technical Specification

## 기술 스택

| 영역 | 선택 | 이유 |
|------|------|------|
| Framework | Next.js 14 (App Router) | SSR/SSG, API Routes 내장, Vercel 배포 최적 |
| Styling | Tailwind CSS | 모바일 우선 유틸리티 클래스 |
| Database | Supabase (PostgreSQL) | 무료 tier, 이미지 스토리지 포함, Auth 내장 |
| 결제 | 토스페이먼츠 SDK | 국내 최간단 연동, 위젯 방식 |
| 배포 | Vercel | GitHub push → 자동 배포, 무료 |
| 이미지 스토리지 | Supabase Storage | DB와 동일 플랫폼 |

---

## 화면 구성 (Pages)

### 구매자 화면
| 경로 | 설명 |
|------|------|
| `/` | 상품 목록 (모바일 카드 그리드) |
| `/product/[id]` | 상품 상세 + 구매 버튼 |
| `/order` | 주문자 정보 입력 (이름, 연락처, 주소) |
| `/payment` | 토스페이먼츠 결제 위젯 |
| `/order/complete` | 주문 완료 확인 페이지 |

### 운영자 화면 (어드민)
| 경로 | 설명 |
|------|------|
| `/admin` | 로그인 (Supabase Auth, 이메일+비밀번호) |
| `/admin/products` | 상품 목록 관리 |
| `/admin/products/new` | 상품 등록 (사진 업로드, 이름, 가격, 설명) |
| `/admin/products/[id]/edit` | 상품 수정 |
| `/admin/orders` | 주문 목록 |
| `/admin/orders/[id]` | 주문 상세 + 운송장 번호 입력 |

---

## 데이터 모델

```sql
-- 상품
products (
  id          uuid PRIMARY KEY,
  name        text NOT NULL,
  price       integer NOT NULL,       -- 원 단위
  description text,
  image_url   text,
  is_active   boolean DEFAULT true,
  stock       integer DEFAULT 999,
  created_at  timestamptz DEFAULT now()
)

-- 주문
orders (
  id              uuid PRIMARY KEY,
  product_id      uuid REFERENCES products,
  quantity        integer DEFAULT 1,
  buyer_name      text NOT NULL,
  buyer_phone     text NOT NULL,
  address         text NOT NULL,
  address_detail  text,
  total_amount    integer NOT NULL,
  status          text DEFAULT 'pending',  -- pending | paid | shipped | done
  tracking_number text,
  payment_key     text,                    -- 토스페이먼츠 paymentKey
  created_at      timestamptz DEFAULT now()
)
```

---

## 결제 플로우

```
구매자 → /product/[id] → 구매하기 클릭
  → /order (배송지 입력)
  → /payment (토스페이먼츠 위젯 렌더링)
  → 결제 성공 → /order/complete
  → 서버 webhook → orders.status = 'paid'
```

- 토스페이먼츠 **일반결제** 위젯 사용 (카드/계좌이체/간편결제)
- 성공 콜백: `successUrl=/order/complete`, `failUrl=/order/fail`
- 서버에서 `confirmPayment` API 호출 후 주문 상태 업데이트

---

## 운영자 주문 처리 플로우

```
/admin/orders → 주문 목록 확인
  → 주문 클릭 → 상세 페이지
  → 포장 완료 후 운송장 번호 입력
  → status = 'shipped' 로 변경
```

---

## 환경 변수

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# 토스페이먼츠
NEXT_PUBLIC_TOSS_CLIENT_KEY=
TOSS_SECRET_KEY=
```

---

## 비기능 요구사항

- **모바일 우선**: 375px 기준, 터치 타겟 44px 이상
- **이미지 최적화**: Next.js `<Image>` 컴포넌트, WebP 변환
- **운영자 보호**: `/admin/*` 경로는 Supabase Auth 세션 필수
- **주문 중복 방지**: 결제 위젯 `orderId`는 uuid로 생성, 서버에서 중복 확인

---

## MVP 제외 항목 (v2 이후)

- 장바구니 (현재: 단품 즉시구매)
- 회원가입 / 마이페이지
- 재고 알림
- 카카오 알림톡 발송
- 다중 이미지
