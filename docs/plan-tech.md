# 기술 결정 문서 (Technical Decisions)

> 작성일: 2026-06-08  
> 프로젝트: Light Shopping Mall — 1인 셀러용 경량 쇼핑몰

---

## 1. 기술 스택 최종 확정 및 버전

| 영역 | 패키지 / 서비스 | 확정 버전 | 선택 근거 |
|------|----------------|-----------|-----------|
| Framework | `next` | **14.2.x** | App Router stable, Server Actions 지원, Vercel 네이티브 최적화 |
| React | `react` / `react-dom` | **18.3.x** | Next.js 14 peer dependency |
| Styling | `tailwindcss` | **3.4.x** | 모바일 우선 유틸리티, JIT 빌드 |
| Supabase JS | `@supabase/supabase-js` | **2.x (latest 2)** | Auth, DB, Storage 단일 클라이언트 |
| Supabase Auth Helpers | `@supabase/ssr` | **0.5.x** | App Router 쿠키 기반 세션 관리 |
| 토스페이먼츠 | `@tosspayments/tosspayments-sdk` | **latest (1.x)** | 위젯 방식 일반결제, npm 공식 패키지 |
| TypeScript | `typescript` | **5.x** | 타입 안전성, IDE 지원 |
| 배포 | Vercel (Hobby) | — | GitHub push → 자동 배포, 무료 |
| DB / Auth / Storage | Supabase (Free tier) | — | PostgreSQL, 500 MB DB, 1 GB Storage |

### 버전 고정 정책

- `package.json`에서 `^` 범위를 사용하되, `package-lock.json`을 커밋하여 CI/CD 재현성 확보.
- 토스페이먼츠 SDK는 결제 흐름에 직접 영향을 주므로 마이너 업그레이드 전 반드시 테스트 환경에서 검증.

---

## 2. 폴더 구조 설계 (App Router 기반)

```
lightshoppingmall/
├── app/                          # Next.js App Router 루트
│   ├── layout.tsx                # 글로벌 레이아웃 (폰트, Tailwind base)
│   ├── page.tsx                  # / — 상품 목록
│   ├── product/
│   │   └── [id]/
│   │       └── page.tsx          # /product/[id] — 상품 상세
│   ├── order/
│   │   ├── page.tsx              # /order — 주문자 정보 입력
│   │   ├── complete/
│   │   │   └── page.tsx          # /order/complete — 주문 완료
│   │   └── fail/
│   │       └── page.tsx          # /order/fail — 결제 실패
│   ├── payment/
│   │   └── page.tsx              # /payment — 토스페이먼츠 위젯
│   ├── admin/
│   │   ├── layout.tsx            # /admin/* 공통 레이아웃 + 인증 가드
│   │   ├── page.tsx              # /admin — 로그인
│   │   ├── products/
│   │   │   ├── page.tsx          # /admin/products — 상품 목록 관리
│   │   │   ├── new/
│   │   │   │   └── page.tsx      # /admin/products/new — 상품 등록
│   │   │   └── [id]/
│   │   │       └── edit/
│   │   │           └── page.tsx  # /admin/products/[id]/edit
│   │   └── orders/
│   │       ├── page.tsx          # /admin/orders — 주문 목록
│   │       └── [id]/
│   │           └── page.tsx      # /admin/orders/[id] — 주문 상세 + 운송장
│   └── api/
│       ├── payments/
│       │   └── confirm/
│       │       └── route.ts      # POST — 토스페이먼츠 confirmPayment
│       └── webhooks/
│           └── toss/
│               └── route.ts      # POST — 토스페이먼츠 웹훅 (선택적)
│
├── components/                   # 재사용 UI 컴포넌트
│   ├── ui/                       # 공통 원자 컴포넌트 (Button, Input 등)
│   ├── product/                  # ProductCard, ProductGrid
│   ├── order/                    # OrderForm, OrderSummary
│   └── admin/                    # AdminNav, ProductForm, OrderRow
│
├── lib/                          # 순수 유틸 / 외부 클라이언트 초기화
│   ├── supabase/
│   │   ├── client.ts             # 브라우저용 Supabase 클라이언트
│   │   ├── server.ts             # 서버 컴포넌트용 Supabase 클라이언트
│   │   └── middleware.ts         # 세션 갱신 미들웨어 헬퍼
│   ├── toss.ts                   # 토스페이먼츠 서버 측 API 래퍼
│   └── utils.ts                  # 공통 유틸 (uuid, 금액 포맷 등)
│
├── types/                        # 전역 TypeScript 타입 정의
│   └── index.ts                  # Product, Order, OrderStatus 타입
│
├── middleware.ts                 # Next.js 미들웨어 — /admin/* 인증 라우팅
├── public/                       # 정적 에셋 (favicon, og-image)
├── .env.local                    # 로컬 개발 환경변수 (git 제외)
├── .env.example                  # 환경변수 템플릿 (git 포함)
├── next.config.ts                # Next.js 설정 (이미지 도메인 등)
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

### 주요 설계 원칙

- **Server Components 기본**: 데이터 패칭은 서버 컴포넌트에서 수행. 인터랙션이 필요한 부분만 `"use client"` 선언.
- **미들웨어 인증 가드**: `middleware.ts`에서 `/admin/*` 경로를 검사하여 세션이 없으면 `/admin`(로그인)으로 리다이렉트.
- **API Route 최소화**: 결제 확인(`/api/payments/confirm`)은 secret key를 서버에서만 사용하므로 반드시 Route Handler로 처리. 나머지 DB 조작은 Server Actions 또는 Server Components에서 직접 처리 가능.

---

## 3. 환경변수 전체 목록 및 설명

### 3.1 변수 목록

| 변수명 | 범위 | 설명 | 획득 위치 |
|--------|------|------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | 클라이언트 + 서버 | Supabase 프로젝트 API URL | Supabase Dashboard > Settings > API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | 클라이언트 + 서버 | 공개 anon 키 (RLS로 보호) | Supabase Dashboard > Settings > API |
| `SUPABASE_SERVICE_ROLE_KEY` | 서버 전용 | RLS 우회 가능 관리자 키 — 절대 클라이언트 노출 금지 | Supabase Dashboard > Settings > API |
| `NEXT_PUBLIC_TOSS_CLIENT_KEY` | 클라이언트 | 토스페이먼츠 위젯 초기화 키 (`test_ck_` 또는 `live_ck_`) | 토스페이먼츠 개발자센터 > 내 상점 |
| `TOSS_SECRET_KEY` | 서버 전용 | 결제 확인 API 호출용 시크릿 키 (`test_sk_` 또는 `live_sk_`) — 절대 클라이언트 노출 금지 | 토스페이먼츠 개발자센터 > 내 상점 |

### 3.2 환경별 값 전략

| 환경 | Supabase 프로젝트 | 토스페이먼츠 키 프리픽스 |
|------|-----------------|------------------------|
| 로컬 개발 (`localhost`) | 개발 프로젝트 (별도 생성 권장) 또는 운영 프로젝트 | `test_ck_` / `test_sk_` |
| Vercel Preview (PR 브랜치) | 개발 프로젝트 | `test_ck_` / `test_sk_` |
| Vercel Production (`main`) | 운영 프로젝트 | `live_ck_` / `live_sk_` |

### 3.3 관리 방법

```
# 로컬 개발
.env.local          ← 실제 값 입력, .gitignore에 포함

# 저장소에 커밋
.env.example        ← 키 이름만 있고 값은 비워둔 템플릿

# Vercel 배포
Vercel Dashboard > Project > Settings > Environment Variables
- Production / Preview / Development 각각 별도 설정
- SUPABASE_SERVICE_ROLE_KEY, TOSS_SECRET_KEY는 Production과 Preview 환경에만 추가
```

### 3.4 `.env.example` 내용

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

## 4. 개발 순서 및 의존성

아래 순서는 각 단계가 이전 단계의 완료에 의존하는 블로킹 관계를 기준으로 구성되었다.

### Phase 0 — 인프라 설정 (선행 필수)

1. Supabase 프로젝트 생성 → DB 스키마(`products`, `orders`) 마이그레이션 실행
2. Supabase Storage 버킷 `product-images` 생성 + RLS 정책 설정 (운영자 업로드, 공개 읽기)
3. Supabase Auth 이메일/비밀번호 활성화, 운영자 계정 1개 생성
4. 토스페이먼츠 테스트 키 발급 (회원가입만으로 즉시 가능)
5. `.env.local` 설정, Next.js 프로젝트 초기화 (`npx create-next-app@14`)

> 이 단계가 완료되지 않으면 이후 모든 개발이 불가능하다.

### Phase 1 — 공통 기반 (병렬 작업 가능)

- `lib/supabase/client.ts`, `lib/supabase/server.ts` 작성
- `types/index.ts` — `Product`, `Order`, `OrderStatus` 타입 정의
- `middleware.ts` — `/admin/*` 인증 가드
- Tailwind 기본 설정 + 공통 UI 컴포넌트 (Button, Input)

### Phase 2 — 구매자 화면 (Phase 1 완료 후)

| 순서 | 작업 | 의존 |
|------|------|------|
| 2-1 | `/` 상품 목록 페이지 | Supabase products 테이블 |
| 2-2 | `/product/[id]` 상품 상세 | 2-1 |
| 2-3 | `/order` 주문자 정보 입력 | 2-2 |
| 2-4 | `/payment` 토스페이먼츠 위젯 | 2-3, 토스페이먼츠 테스트 키 |
| 2-5 | `/api/payments/confirm` Route Handler | 2-4 |
| 2-6 | `/order/complete`, `/order/fail` | 2-5 |

### Phase 3 — 운영자(어드민) 화면 (Phase 2와 병렬 가능)

| 순서 | 작업 | 의존 |
|------|------|------|
| 3-1 | `/admin` 로그인 페이지 | Supabase Auth |
| 3-2 | `/admin/products` 상품 목록 | 3-1 |
| 3-3 | `/admin/products/new` 상품 등록 + 이미지 업로드 | 3-2, Supabase Storage |
| 3-4 | `/admin/products/[id]/edit` 상품 수정 | 3-3 |
| 3-5 | `/admin/orders` 주문 목록 | 3-1, Phase 2-5 |
| 3-6 | `/admin/orders/[id]` 운송장 입력 | 3-5 |

### Phase 4 — 통합 테스트 및 배포

1. 토스페이먼츠 테스트 결제 전체 플로우 검증 (주문 생성 → 결제 → 상태 업데이트)
2. 어드민 로그인 / 상품 등록 / 주문 상태 변경 검증
3. Vercel 프로젝트 연결, 환경변수 설정, 첫 배포
4. 프로덕션 도메인으로 토스페이먼츠 라이브 키 교체 (PG 심사 완료 후)

---

## 5. 알려진 리스크 및 대응방안

### Risk 1 — 토스페이먼츠 사업자 심사 지연

| 항목 | 내용 |
|------|------|
| 리스크 | 토스페이먼츠 라이브 결제 사용을 위해 사업자등록증 제출 및 PG 심사가 필요하다. 심사 기간은 통상 3~10 영업일이며, 서류 보완 요청 시 추가 지연이 발생한다. |
| 영향 | 개발 완료 후에도 실제 결제를 받을 수 없는 기간이 존재한다. |
| 대응 1 — 테스트 키로 선개발 | 테스트 키(`test_ck_`, `test_sk_`)는 즉시 사용 가능하므로 전체 결제 플로우를 완성해 둔다. 라이브 키는 환경변수 교체만으로 전환된다. |
| 대응 2 — 심사 선제 신청 | 개발 착수와 동시에 토스페이먼츠 계정 생성 및 서류 제출을 시작하여 대기 시간을 코딩 기간과 겹친다. |
| 대응 3 — 소프트론치 플랜 | 심사 지연 시 주문 정보를 DB에 저장하되, 결제는 계좌이체(무통장) 안내로 임시 대체하는 페이지를 준비해 둔다. |

### Risk 2 — Supabase 무료 티어 용량 한계

| 항목 | 내용 |
|------|------|
| 리스크 | Supabase Free tier 제한: DB 500 MB (행 수 제한 없음), Storage 1 GB. 상품 이미지가 원본 JPEG로 업로드되거나 주문량이 급증하면 한계에 도달할 수 있다. |
| 영향 | Storage 초과 시 신규 이미지 업로드 불가. DB 초과 시 신규 행 삽입 차단. |
| 대응 1 — 이미지 업로드 제한 | 클라이언트에서 업로드 전 이미지를 리사이즈/압축 (`browser-image-compression` 라이브러리 또는 Canvas API). 목표: 상품 이미지 1장 ≤ 500 KB. 상품 20개 기준 ≈ 10 MB — 1 GB 여유 충분. |
| 대응 2 — Next.js Image 최적화 | `next.config.ts`에서 Supabase Storage 도메인을 `images.remotePatterns`에 등록하고 `<Image>` 컴포넌트를 사용하여 WebP 자동 변환 및 크기별 서빙. |
| 대응 3 — 사용량 모니터링 | Supabase Dashboard의 Usage 페이지를 주 1회 확인. 70% 도달 시 Pro 플랜($25/월) 업그레이드 또는 오래된 미사용 이미지 정리 실행. |
| 대응 4 — 장기 대안 | 주문 및 이미지가 지속 증가하는 경우 이미지 스토리지를 Cloudflare R2(무료 10 GB)로 분리 이전 검토. DB는 Supabase Pro 또는 PlanetScale 등으로 마이그레이션 경로 확보. |

### Risk 3 — 미들웨어 인증 우회 (보안)

| 항목 | 내용 |
|------|------|
| 리스크 | Next.js 미들웨어만으로 인증을 처리할 경우, 미들웨어 버그나 Edge Runtime 제한으로 인해 `/admin/*` 경로가 노출될 수 있다. |
| 대응 | 미들웨어에서 1차 리다이렉트, 각 admin 서버 컴포넌트에서 `supabase.auth.getUser()`로 2차 세션 확인을 이중으로 적용. `SUPABASE_SERVICE_ROLE_KEY`는 Server Action / Route Handler에서만 사용. |

### Risk 4 — 결제 중복 처리

| 항목 | 내용 |
|------|------|
| 리스크 | 네트워크 오류나 새로고침으로 인해 `/api/payments/confirm`이 중복 호출되면 이중 주문이 생성될 수 있다. |
| 대응 | `orders` 테이블에 `payment_key` 컬럼에 UNIQUE 제약 추가. 서버에서 `confirmPayment` 전에 `payment_key` 존재 여부를 먼저 확인하고, 이미 존재하면 기존 주문을 반환한다. `orderId`는 UUID로 생성하여 위젯에 전달하고 서버에서 동일하게 검증한다. |

---

## 6. 배포 파이프라인 (로컬 → Vercel 프로덕션)

```
로컬 개발
  .env.local (test 키)
  npm run dev → localhost:3000
       │
       ▼
Git Push → GitHub (feature branch)
       │
       ▼
Vercel Preview 자동 배포
  - Preview 환경변수 (test 키)
  - 고유 Preview URL 생성
  - 기능 테스트 / 결제 플로우 검증
       │
       ▼
PR Merge → main branch
       │
       ▼
Vercel Production 자동 배포
  - Production 환경변수 (live 키, PG 심사 완료 후 교체)
  - 커스텀 도메인 연결
```

### Vercel 환경변수 설정 절차

1. Vercel Dashboard > 프로젝트 선택 > Settings > Environment Variables
2. 각 변수를 Production / Preview / Development 환경에 맞게 개별 추가
3. `SUPABASE_SERVICE_ROLE_KEY`, `TOSS_SECRET_KEY`는 **절대 `NEXT_PUBLIC_` 접두사 없이** 추가
4. 환경변수 변경 후 Redeploy 필요 (자동 재빌드되지 않음)

### 로컬 개발에서 Vercel 환경변수 동기화 (선택)

```bash
# Vercel CLI 설치 후
vercel env pull .env.local
```

이 명령으로 Vercel에 등록된 Development 환경변수를 `.env.local`로 내려받아 로컬과 동기화할 수 있다.

---

*이 문서는 개발 착수 전 기술 결정 사항을 확정하기 위한 것이며, 구현 중 변경이 필요한 경우 해당 섹션을 업데이트하고 변경 이유를 기록한다.*
