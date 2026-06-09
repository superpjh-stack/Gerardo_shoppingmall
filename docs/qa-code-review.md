# QA Code Review — Light Shopping Mall
**Reviewer:** QA Engineer 2 (Code Quality)
**Date:** 2026-06-08
**Scope:** `src/` — TypeScript safety, error handling, code duplication, Next.js best practices, Supabase query optimization, mobile responsiveness (375 px), touch targets (≥44 px), WebP image optimization

---

## Summary

| Severity | Count |
|----------|-------|
| HIGH     | 6     |
| MED      | 10    |
| LOW      | 6     |
| **Total**| **22**|

---

## Issues

### TypeScript 타입 안전성

- **[SEVERITY: HIGH]** `src/app/(buyer)/payment/page.tsx:30` — `paymentWidgetRef` 타입이 `useRef<unknown>(null)`으로 선언됨. 라인 84에서 inline cast로 `requestPayment` 시그니처를 재정의하여 타입 안전성 우회 — `@tosspayments/tosspayments-sdk`의 실제 위젯 타입(`PaymentWidgetInstance` 또는 동등 인터페이스)을 `lib/toss/` 아래 별도 타입 파일에 정의하고 ref 선언에 적용할 것

- **[SEVERITY: MED]** `src/app/(admin)/admin/orders/page.tsx:25` — Supabase join 결과를 `(o.products as { name: string } | null)` 로 강제 캐스팅. 같은 패턴이 `api/orders/[tossOrderId]/route.ts:35`, `api/admin/orders/[id]/route.ts:35,90` 등 4곳에 반복됨 — Supabase generated types(`supabase gen types typescript`)를 사용하거나 join 응답 전용 타입을 `types/index.ts`에 추가하여 캐스팅 제거

- **[SEVERITY: MED]** `src/app/(buyer)/order/page.tsx:70-71` — Kakao 주소 API 접근 시 `window as unknown as { daum?: ... }` 패턴 사용. `unknown` 경유 이중 캐스팅으로 타입 추론 불가 — `src/types/kakao.d.ts` 전역 선언 파일을 만들어 `Window` 인터페이스를 확장할 것

- **[SEVERITY: MED]** `src/app/(admin)/admin/orders/[id]/route.ts:64` — `current.status as OrderStatus` 캐스팅 사용. DB에서 반환된 status 값이 `OrderStatus` 유니온에 속하는지 런타임 검증 없음 — `OrderStatus` 배열로 타입 가드 함수(`isOrderStatus(s): s is OrderStatus`)를 만들어 검증 후 사용

- **[SEVERITY: LOW]** `src/app/api/payment/confirm/route.ts:50` — `tossResult`가 `TossPaymentConfirmResponse`로 타입되어 있으나 `[key: string]: unknown` 인덱스 시그니처 포함. 실사용 필드(approvedAt)만 명시적으로 선언하고 인덱스 시그니처 제거를 고려할 것

---

### 에러 핸들링

- **[SEVERITY: HIGH]** `src/app/(admin)/admin/orders/[id]/page.tsx:80-93` — `fetchOrder` 내 `fetch` 에러 발생 시 catch 블록 없이 `finally`만 존재. 네트워크 오류 시 에러 메시지 표시 없이 빈 화면(`null` 반환)이 렌더됨 — try/catch로 감싸고 에러 상태를 컴포넌트 state로 관리하여 사용자에게 재시도 UI를 제공할 것

- **[SEVERITY: HIGH]** `src/app/(admin)/admin/products/[id]/edit/page.tsx:51-69` — `fetchProduct`에 catch 블록 없음. `finally`만 실행되어 fetch 실패 시 빈 폼이 노출됨. `AdminOrderDetailPage`와 동일한 패턴 — try/catch 추가 및 에러 상태 렌더링 필요

- **[SEVERITY: HIGH]** `src/app/(buyer)/order/complete/page.tsx:74-83` — `handleCopyOrderId`에서 clipboard API 실패 시 catch 블록이 주석 `// fallback: select text`만 있고 실제 fallback 구현 없음. iOS Safari 등 일부 환경에서 clipboard API가 제한됨 — `document.execCommand('copy')` fallback 또는 toast 메시지로 수동 복사 유도 UI 추가

- **[SEVERITY: MED]** `src/app/(admin)/admin/products/new/page.tsx:114,119` 및 `src/app/(admin)/admin/products/[id]/edit/page.tsx:127,130` 및 `src/app/(admin)/admin/orders/[id]/page.tsx:109,114` — 총 6곳에서 API 에러 처리로 `alert()`를 사용. 모바일 환경에서 `alert()`는 UX를 방해하며 스타일 커스터마이즈 불가 — 기존 `Modal` 또는 toast 컴포넌트(`/components/ui/Modal.tsx`)를 활용하여 인라인 에러 메시지로 교체할 것

- **[SEVERITY: MED]** `src/app/api/payment/webhook/route.ts:42-48` — 웹훅 처리 시 주문 업데이트(`orders` 테이블)는 에러 체크를 하지 않고 즉시 stock 감소 로직으로 진행. 주문 업데이트 실패 시 stock만 감소될 위험 — `await supabase.from('orders').update(...)` 결과의 `error`를 확인하고 실패 시 로그 및 비정상 응답 처리 추가

- **[SEVERITY: LOW]** `src/app/(buyer)/page.tsx:20-22` — Supabase 에러 시 `console.error`만 하고 UI에는 에러 상태를 표시하지 않음. 사용자는 DB 오류와 단순 빈 목록을 구분할 수 없음 — `error` 상태를 별도 렌더링 분기로 처리하여 "일시적 오류" 메시지 표시

---

### 코드 중복

- **[SEVERITY: HIGH]** `src/app/(admin)/admin/orders/[id]/page.tsx:23-29` — `formatKRW`와 `formatDateTime`이 파일 로컬로 재정의됨. `src/lib/utils.ts`에 동일 기능의 `formatKRW`, `formatDateTime`이 이미 존재함 — 로컬 정의를 삭제하고 `import { formatKRW, formatDateTime } from '@/lib/utils'`로 교체

- **[SEVERITY: MED]** `src/app/(admin)/admin/orders/[id]/page.tsx:8-21` 및 `src/app/(admin)/admin/orders/OrdersListClient.tsx:16-29` — `STATUS_BADGE`와 `STATUS_LABEL` 상수가 두 파일에 동일하게 중복 선언됨 — `src/lib/utils.ts` 또는 `src/lib/orderStatus.ts`에 공통 상수로 추출하여 두 파일에서 import

- **[SEVERITY: MED]** `src/app/(admin)/admin/products/new/page.tsx:7-10` 및 `src/app/(admin)/admin/products/[id]/edit/page.tsx:8-11` — `inputCls`와 `inputErrCls` 문자열 상수가 두 파일에 동일하게 중복 선언됨 — `src/components/ui/Input.tsx` 또는 공통 상수 파일로 추출

- **[SEVERITY: MED]** `src/app/(admin)/admin/products/new/page.tsx:12-16` 및 `src/app/(admin)/admin/products/[id]/edit/page.tsx:13-17` — `formatPrice` 함수(가격 문자열 포매팅)가 두 파일에 동일하게 중복 정의됨 — `src/lib/utils.ts`의 `formatNumber`를 활용하거나 동일 함수를 utils에 추가 후 공유

- **[SEVERITY: LOW]** `src/app/(admin)/admin/orders/OrdersListClient.tsx:32-39` — `formatOrderDate` 로컬 함수가 `src/lib/utils.ts`의 `formatDate`/`formatDateTime`과 거의 동일한 역할. 약간 다른 포맷(MM.DD HH:mm)이 필요하다면 `formatDateTime`에 옵션 파라미터 추가 가능 — 통합 검토 권고

---

### Next.js Best Practices

- **[SEVERITY: HIGH]** `src/app/layout.tsx:7` — `viewport`를 `Metadata` 객체에 문자열로 포함. Next.js 13.4+에서 viewport 설정은 별도 `export const viewport: Viewport = { ... }` 내보내기를 사용해야 하며, Metadata 내 viewport 키는 deprecated — `import type { Viewport } from 'next'`로 분리하여 `export const viewport: Viewport = { width: 'device-width', initialScale: 1, maximumScale: 1 }` 형태로 교체

- **[SEVERITY: MED]** `src/app/(admin)/admin/products/new/page.tsx:296` 및 `src/app/(admin)/admin/products/[id]/edit/page.tsx:292` — 고정 하단 버튼의 `<button type="submit" form="">` 에서 `form=""`(빈 문자열)로 설정됨. `form` 속성에 빈 문자열은 어떤 form과도 연결되지 않아 `type="submit"`이 동작하지 않음. 현재는 `onClick={handleSubmit}`으로 우회하고 있어 기능은 작동하나 의미론적으로 잘못됨 — `form` 속성을 제거하거나, form에 `id="product-form"`을 부여하고 `form="product-form"`으로 올바르게 연결할 것

- **[SEVERITY: LOW]** `src/components/ui/Card.tsx:64`, `src/app/(admin)/admin/products/ProductListClient.tsx:55-56`, `src/app/(admin)/admin/products/new/page.tsx:149`, `src/app/(admin)/admin/products/[id]/edit/page.tsx:161` — 4곳에서 `// eslint-disable-next-line @next/next/no-img-element`로 경고를 억제하고 `<img>` 태그를 직접 사용. Next.js `<Image>` 컴포넌트를 사용하지 않아 WebP 자동 변환 및 이미지 최적화가 비활성화됨 — `next.config.js`의 `remotePatterns`에 Supabase 도메인이 이미 등록되어 있으므로 `<Image fill sizes="...">` 또는 `<Image width height>`로 교체 가능

- **[SEVERITY: LOW]** `src/app/(admin)/admin/products/[id]/edit/page.tsx:54` — `useEffect` 내 `fetchProduct`에서 `/api/products/${id}` (공개 API, anon key)를 호출. 이 엔드포인트는 `is_active=true` 필터가 있어 비활성 상품 수정 불가 — 관리자 편집 페이지는 `/api/admin/products/${id}` (서비스 롤 키, 인증 필요) 엔드포인트를 호출해야 함. 비활성 상품도 수정할 수 있어야 하므로 실질적인 기능 버그

---

### Supabase 쿼리 최적화

- **[SEVERITY: MED]** `src/app/(buyer)/product/[id]/page.tsx:19` 및 `src/app/api/products/[id]/route.ts:13` — `.select('*')`로 모든 컬럼을 조회. `description`, `updated_at` 등 일부 컬럼은 목록이 아닌 상세 페이지에서만 필요 — `.select('id, name, price, description, image_url, stock, is_active, created_at')`처럼 필요한 컬럼만 명시하여 페이로드 최소화

- **[SEVERITY: MED]** `src/app/(admin)/admin/products/page.tsx:19` — 관리자 상품 목록에서 `.select('*')` 사용. `description` 컬럼은 목록에서 불필요 — `.select('id, name, price, image_url, stock, is_active, created_at, updated_at')`으로 축소

- **[SEVERITY: LOW]** `src/app/api/admin/orders/[id]/route.ts:25,81` — `GET`과 `PATCH` 두 핸들러 모두 `.select('*, products ( name )')` 사용으로 orders의 전체 컬럼을 조회. 응답 DTO에 실제로 사용되지 않는 컬럼 포함 가능 — 응답에 필요한 컬럼만 명시적으로 나열하여 DB 전송량 절감

---

### 모바일 반응형 (375px) / 터치 타겟

- **[SEVERITY: LOW]** `src/app/(admin)/admin/orders/OrdersListClient.tsx:65` — 탭 필터 버튼의 `min-h-[36px]` 설정. Apple HIG 및 Google 가이드라인 권장 최소값인 44px 미달 — `min-h-[44px]`로 증가시킬 것

- **[SEVERITY: LOW]** `src/app/(admin)/admin/products/ProductListClient.tsx:109` — 수정 링크의 `min-h-[36px]` 설정. 44px 터치 타겟 기준 미달 — `min-h-[44px]`로 증가시킬 것

---

## 모바일 반응형 확인 결과 (375px)

| 화면 | 375px 대응 | 비고 |
|------|-----------|------|
| 홈(상품목록) | 양호 | `grid-cols-2 gap-3`, ISR 적용 |
| 상품 상세 | 양호 | `aspect-square`, safe-area 적용 |
| 주문 입력 | 양호 | `h-12` 입력 필드, Kakao 팝업 full-height |
| 결제 | 양호 | TossPayments 위젯 `w-full min-h-[280px]` |
| 주문 완료 | 양호 | 고정 하단 버튼 safe-area 적용 |
| 주문 실패 | 양호 | full-screen flex layout |
| 어드민 로그인 | 양호 | `max-w-sm`, `min-h-[44px]` 버튼 |
| 어드민 상품목록 | 양호 | 단일 컬럼, 고정 하단 nav |
| 어드민 주문목록 | 양호 | sticky tab bar, card layout |
| 어드민 주문상세 | 양호 | `md:grid-cols-2`, 고정 하단 버튼 |
| 어드민 상품등록/수정 | 양호 | `md:grid-cols-2`, safe-area 미적용 주의 |

## WebP 최적화 현황

- **활성화:** `next.config.js`의 `images.remotePatterns`에 `*.supabase.co` 등록 완료. `<Image>` 컴포넌트를 사용하는 곳(홈, 상품상세, 주문, 결제 등)은 Next.js가 자동으로 WebP/AVIF 변환 및 CDN 캐싱 적용
- **비활성화(요개선):** `ProductListClient.tsx`, `Card.tsx`, `new/page.tsx`, `edit/page.tsx` 4곳에서 `<img>` 직접 사용으로 WebP 변환 미적용 — HIGH 이슈 항목 참조
