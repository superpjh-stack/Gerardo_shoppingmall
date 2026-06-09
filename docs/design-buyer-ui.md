# Buyer Mobile UI Specification
## Light Shopping Mall — 구매자 화면 모바일 UI 설계서

**작성자**: Designer 1 — Mobile Buyer Experience Designer  
**기준일**: 2026-06-08  
**기준 해상도**: 375px (iPhone SE / 모바일 기본값)  
**터치 타겟 최소값**: 44 × 44px

---

## 목차

1. [컬러 팔레트](#1-컬러-팔레트)
2. [타이포그래피](#2-타이포그래피)
3. [공통 컴포넌트 스펙](#3-공통-컴포넌트-스펙)
4. [화면별 레이아웃](#4-화면별-레이아웃)
   - 4-1. 상품 목록 `/`
   - 4-2. 상품 상세 `/product/[id]`
   - 4-3. 주문 정보 입력 `/order`
   - 4-4. 결제 `/payment`
   - 4-5. 주문 완료 `/order/complete`
5. [결제 플로우 UI 특별 고려사항](#5-결제-플로우-ui-특별-고려사항)
6. [Tailwind 클래스 주요 패턴](#6-tailwind-클래스-주요-패턴)

---

## 1. 컬러 팔레트

모바일 쇼핑몰 특성상 상품 이미지가 주인공이 되도록 UI 크로마(채도)를 낮추고, 핵심 CTA(구매하기/결제하기)에만 포인트 컬러를 집중한다.

### 1-1. 기본 색상 토큰

| 토큰명 | Hex | Tailwind 클래스 | 용도 |
|--------|-----|-----------------|------|
| `primary` | `#111827` | `gray-900` | 주요 텍스트, 헤더 |
| `secondary` | `#6B7280` | `gray-500` | 보조 텍스트, 가격 레이블 |
| `muted` | `#9CA3AF` | `gray-400` | 플레이스홀더, 비활성 |
| `surface` | `#FFFFFF` | `white` | 카드 배경, 폼 배경 |
| `bg` | `#F9FAFB` | `gray-50` | 페이지 배경 |
| `border` | `#E5E7EB` | `gray-200` | 구분선, 인풋 테두리 |
| `accent` | `#111827` | `gray-900` | CTA 버튼 배경 (다크 미니멀) |
| `accent-fg` | `#FFFFFF` | `white` | CTA 버튼 텍스트 |
| `danger` | `#EF4444` | `red-500` | 에러 메시지, 품절 배지 |
| `success` | `#10B981` | `emerald-500` | 완료 아이콘, 결제 성공 |
| `badge-sold` | `#1F2937` | `gray-800` | 품절 오버레이 배경 (70% 불투명) |

### 1-2. 컬러 사용 원칙

- **배경**: `gray-50` 로 전체 화면 배경을 처리하고, 카드/폼은 `white` 로 부유(floating) 효과를 준다.
- **텍스트 계층**: 상품명 `gray-900` → 가격 `gray-900 font-semibold` → 보조 정보 `gray-500` → 플레이스홀더 `gray-400`
- **CTA 버튼**: 다크 미니멀 스타일(`bg-gray-900 text-white`). 구매 의지를 명확히 유도하면서 브랜드 이미지 충돌을 방지한다.
- **에러**: `red-500` 텍스트 + `red-50` 배경 인라인 에러 박스
- **품절 오버레이**: `bg-gray-800/70` (Tailwind JIT 투명도 슬래시 문법)

---

## 2. 타이포그래피

iOS/Android 자동 줌 방지를 위해 본문 최소 16px를 유지한다.

### 2-1. 폰트 패밀리

```css
font-family: -apple-system, BlinkMacSystemFont, 'Pretendard Variable',
             'Pretendard', 'Noto Sans KR', sans-serif;
```

- 시스템 폰트 우선 (번들 크기 0)
- 한글 fallback: Pretendard → Noto Sans KR 순

### 2-2. 타이포그래피 스케일

| 역할 | font-size | font-weight | line-height | Tailwind 클래스 |
|------|-----------|-------------|-------------|-----------------|
| 페이지 타이틀 | 20px | 700 | 28px | `text-xl font-bold` |
| 섹션 헤더 | 18px | 600 | 26px | `text-lg font-semibold` |
| 상품명 (카드) | 14px | 500 | 20px | `text-sm font-medium` |
| 상품명 (상세) | 20px | 700 | 28px | `text-xl font-bold` |
| 가격 (카드) | 15px | 700 | 22px | `text-[15px] font-bold` |
| 가격 (상세/주문) | 22px | 700 | 30px | `text-[22px] font-bold` |
| 본문 설명 | 16px | 400 | 26px | `text-base leading-relaxed` |
| 레이블 (폼) | 14px | 500 | 20px | `text-sm font-medium` |
| 인풋 텍스트 | 16px | 400 | 24px | `text-base` |
| 에러 메시지 | 13px | 400 | 18px | `text-[13px]` |
| 배지 | 11px | 700 | 14px | `text-[11px] font-bold` |
| 버튼 텍스트 | 16px | 600 | 24px | `text-base font-semibold` |
| 보조 텍스트 | 13px | 400 | 18px | `text-[13px] text-gray-500` |

---

## 3. 공통 컴포넌트 스펙

### 3-1. 상품 카드 컴포넌트

#### 이미지 비율

```
비율: 1:1 (정방형, aspect-ratio: 1/1)
최대 너비: (375px - 16px 좌우 패딩 - 8px 갭) / 2 = 175.5px ≈ 176px
이미지 렌더 크기: 176 × 176px (1x), 352 × 352px (2x)
object-fit: cover
border-radius: 8px (rounded-lg)
```

#### 카드 구조 스펙

```
┌─────────────────────────┐  ← rounded-xl (12px), shadow-sm, bg-white
│  ┌───────────────────┐  │
│  │                   │  │  ← 이미지 영역 (aspect-square, rounded-lg)
│  │   상품 이미지     │  │  ← overflow-hidden
│  │                   │  │
│  └───────────────────┘  │
│  ┌───────────────────┐  │  ← 텍스트 영역 (p-3)
│  │ 상품명 (2줄 클램프)│  │  ← text-sm font-medium text-gray-900 line-clamp-2
│  │ ₩ 가격            │  │  ← text-[15px] font-bold text-gray-900 mt-1
│  └───────────────────┘  │
└─────────────────────────┘
```

**품절 오버레이:**
```
상품 이미지 위에 절대 위치(absolute inset-0)
bg-gray-800/70 rounded-lg
중앙에 "품절" 텍스트: text-white text-[13px] font-bold tracking-widest
```

**Skeleton Placeholder:**
```
이미지 영역: animate-pulse bg-gray-200 rounded-lg aspect-square
상품명: animate-pulse bg-gray-200 rounded h-4 w-3/4 mt-3
가격: animate-pulse bg-gray-200 rounded h-4 w-1/2 mt-2
```

#### 카드 Tailwind 클래스 조합

```jsx
// 카드 래퍼
<div className="bg-white rounded-xl shadow-sm overflow-hidden active:scale-[0.98] transition-transform">
  // 이미지 컨테이너
  <div className="relative aspect-square overflow-hidden rounded-t-xl">
    <Image fill className="object-cover" ... />
    {/* 품절 오버레이 */}
    {isSoldOut && (
      <div className="absolute inset-0 bg-gray-800/70 flex items-center justify-center rounded-t-xl">
        <span className="text-white text-[11px] font-bold tracking-[0.15em]">품절</span>
      </div>
    )}
  </div>
  // 텍스트 영역
  <div className="p-3">
    <p className="text-sm font-medium text-gray-900 line-clamp-2 leading-[1.4]">{name}</p>
    <p className="text-[15px] font-bold text-gray-900 mt-1.5">{price.toLocaleString()}원</p>
  </div>
</div>
```

### 3-2. CTA 버튼 (메인 액션)

```
높이: 52px (h-[52px]) — 터치 타겟 44px 초과
너비: 전체 너비 (w-full)
배경: bg-gray-900
텍스트: text-white text-base font-semibold
radius: rounded-xl (12px)
비활성: bg-gray-300 text-gray-500 cursor-not-allowed
로딩: 스피너 아이콘 좌측 + "처리 중..." 텍스트
```

```jsx
<button className="w-full h-[52px] bg-gray-900 text-white text-base font-semibold
                   rounded-xl active:bg-gray-700 transition-colors
                   disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed">
  구매하기
</button>
```

### 3-3. 폼 인풋

```
높이: 48px (h-12) — 터치 타겟 확보
테두리: border border-gray-200 rounded-xl
포커스: focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none
폰트: text-base (16px) — iOS 자동 줌 방지
패딩: px-4
에러 상태: border-red-400 focus:border-red-500 focus:ring-red-500
```

```jsx
<input className="w-full h-12 px-4 text-base border border-gray-200 rounded-xl
                  focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900
                  placeholder:text-gray-400" />
// 에러 시 추가: "border-red-400 focus:border-red-500 focus:ring-red-500"
```

### 3-4. 공통 헤더

```
높이: 56px
배경: bg-white
하단 테두리: border-b border-gray-100
뒤로가기 아이콘: 44×44px 터치 영역 (ChevronLeft, 20px 아이콘)
타이틀: text-base font-semibold text-gray-900 (center)
Safe area: pt-[env(safe-area-inset-top)]
```

### 3-5. 인라인 에러 메시지

```jsx
{error && (
  <p className="mt-1.5 text-[13px] text-red-500 flex items-center gap-1">
    <span>!</span>{error}
  </p>
)}
```

### 3-6. 주문 요약 바 (공통)

상품 정보를 구매 플로우 전체에서 상단에 고정 표시하는 컴포넌트.

```
높이: 64px
배경: bg-white border-b border-gray-100
구성: 좌측 썸네일(40×40, rounded-lg) + 중앙 상품명/수량 + 우측 금액
```

---

## 4. 화면별 레이아웃

### 4-1. 상품 목록 `/`

#### 레이아웃 스케치 (375px 기준)

```
┌─────────────────────────────────────┐  ← 전체 너비 375px
│ ┌─────────────────────────────────┐ │  ← 헤더 56px, bg-white, sticky top-0
│ │  [쇼핑몰 이름]                  │ │  ← text-lg font-bold text-center
│ └─────────────────────────────────┘ │
│                                     │
│  ┌──────────────┐  ┌──────────────┐ │  ← 2열 그리드, gap-3, px-4
│  │              │  │              │ │
│  │  [이미지]    │  │  [이미지]    │ │  ← aspect-square
│  │  176×176px   │  │  176×176px   │ │
│  │              │  │              │ │
│  │ 상품명       │  │ 상품명       │ │  ← line-clamp-2, text-sm
│  │ ₩ 가격       │  │ ₩ 가격       │ │  ← font-bold
│  └──────────────┘  └──────────────┘ │
│                                     │
│  ┌──────────────┐  ┌──────────────┐ │
│  │              │  │   [이미지]   │ │
│  │   [이미지]   │  │   품절 오버  │ │  ← 품절 배지 오버레이
│  │              │  │    레이      │ │
│  │ 상품명       │  │ 상품명       │ │
│  │ ₩ 가격       │  │ ₩ 가격       │ │
│  └──────────────┘  └──────────────┘ │
│                                     │
│  ... (스크롤)                       │
│                                     │
│ ┌─────────────────────────────────┐ │  ← Safe area bottom padding
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

#### 구현 세부사항

| 요소 | 스펙 |
|------|------|
| 페이지 배경 | `bg-gray-50 min-h-screen` |
| 헤더 | `sticky top-0 z-10 bg-white border-b border-gray-100` |
| 그리드 | `grid grid-cols-2 gap-3 px-4 pt-4 pb-safe` |
| 빈 상태 | 중앙 아이콘 + "등록된 상품이 없습니다" (text-gray-400) |
| 스크롤 | 네이티브 스크롤 (무한스크롤 MVP 제외) |

#### 빈 상태 스케치

```
┌─────────────────────────────────────┐
│                                     │
│                                     │
│          [쇼핑백 아이콘 48px]        │
│                                     │
│      등록된 상품이 없습니다          │
│   (text-gray-400 text-sm mt-3)      │
│                                     │
└─────────────────────────────────────┘
```

---

### 4-2. 상품 상세 `/product/[id]`

#### 레이아웃 스케치

```
┌─────────────────────────────────────┐
│ ┌─────────────────────────────────┐ │  ← 헤더 56px
│ │  [←]        상품 상세           │ │  ← 뒤로가기 44×44px
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │                                 │ │  ← 상품 이미지
│ │                                 │ │  ← w-full aspect-square
│ │        [상품 이미지]             │ │  ← object-cover
│ │        375 × 375px              │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐  │  ← 정보 영역 bg-white
│  │ 상품명                        │  │  ← text-xl font-bold text-gray-900
│  │ (multi-line 허용)             │  │
│  │                               │  │
│  │ ₩ 12,000원                   │  │  ← text-[22px] font-bold mt-2
│  │                               │  │
│  │ ─────────────────────────     │  │  ← divider
│  │                               │  │
│  │ 상품 설명                     │  │  ← text-base leading-relaxed text-gray-600
│  │ Lorem ipsum dolor...          │  │
│  │ sit amet consectetur          │  │
│  │ adipiscing elit               │  │
│  │                               │  │
│  │                               │  │
│  │ [남은 공간 스크롤]             │  │
│  │                               │  │
│  └───────────────────────────────┘  │
│                                     │
├─────────────────────────────────────┤  ← sticky bottom-0
│ ┌─────────────────────────────────┐ │  ← 하단 고정 영역
│ │     pb-[env(safe-area-inset-    │ │
│ │              bottom)]           │ │
│ │  ┌───────────────────────────┐  │ │
│ │  │       구매하기             │  │ │  ← h-[52px] bg-gray-900 rounded-xl
│ │  └───────────────────────────┘  │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

#### 구현 세부사항

| 요소 | 스펙 |
|------|------|
| 이미지 컨테이너 | `relative w-full aspect-square` |
| 이미지 | `<Image fill className="object-cover" priority />` |
| 정보 영역 | `bg-white px-4 pt-5 pb-4` |
| 상품명 | `text-xl font-bold text-gray-900 leading-tight` |
| 가격 | `text-[22px] font-bold text-gray-900 mt-2` |
| 구분선 | `border-t border-gray-100 my-4` |
| 설명 | `text-base leading-relaxed text-gray-600 whitespace-pre-line` |
| 하단 고정 버튼 영역 | `fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]` |
| 품절 상태 버튼 | `w-full h-[52px] bg-gray-200 text-gray-400 text-base font-semibold rounded-xl cursor-not-allowed` 텍스트: "품절" |

---

### 4-3. 주문 정보 입력 `/order`

#### 레이아웃 스케치

```
┌─────────────────────────────────────┐
│ ┌─────────────────────────────────┐ │  ← 헤더 56px
│ │  [←]       주문 정보 입력       │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │  ← 주문 요약 바 bg-gray-50 border-b
│ │ [썸네일] 상품명         ₩12,000 │ │  ← 40×40px 이미지, 1개
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │  ← 폼 영역 bg-white px-4 py-5
│ │ 배송 정보                       │ │  ← text-base font-semibold mb-4
│ │                                 │ │
│ │ 이름 *                          │ │  ← label text-sm font-medium text-gray-700
│ │ ┌─────────────────────────────┐ │ │
│ │ │  홍길동                     │ │ │  ← h-12 border rounded-xl px-4 text-base
│ │ └─────────────────────────────┘ │ │
│ │                                 │ │
│ │ 연락처 *                        │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │  010-0000-0000               │ │ │  ← inputMode="numeric"
│ │ └─────────────────────────────┘ │ │
│ │ ! 연락처를 입력해주세요          │ │  ← 에러 text-[13px] text-red-500
│ │                                 │ │
│ │ 주소 *                          │ │
│ │ ┌────────────────────┐[검색]  │ │ │  ← 주소 버튼 44px, bg-gray-900 text-white
│ │ │  서울시 강남구...   │        │ │ │  ← readOnly 필드
│ │ └────────────────────┘        │ │ │
│ │                                 │ │
│ │ 상세주소                        │ │
│ │ ┌─────────────────────────────┐ │ │
│ │ │  101동 202호                 │ │ │
│ │ └─────────────────────────────┘ │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │  ← 결제 금액 요약 bg-white px-4 py-4
│ │ ─────────────────────────────── │ │
│ │ 상품금액      ₩12,000           │ │  ← text-sm text-gray-600 + font-medium
│ │ 배송비        무료              │ │
│ │ ─────────────────────────────── │ │
│ │ 합계          ₩12,000           │ │  ← text-base font-bold
│ └─────────────────────────────────┘ │
│                                     │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │  ← 하단 고정
│ │  ┌───────────────────────────┐  │ │
│ │  │         결제하기           │  │ │  ← bg-gray-900 h-[52px] rounded-xl
│ │  └───────────────────────────┘  │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

#### 폼 필드 상세 스펙

| 필드 | type | inputMode | autocomplete | 검증 규칙 |
|------|------|-----------|--------------|-----------|
| 이름 | text | text | name | 2자 이상 |
| 연락처 | tel | numeric | tel | 010-XXXX-XXXX 정규식 |
| 주소 | text | — | off | readOnly, 카카오 API 팝업으로만 입력 |
| 상세주소 | text | text | address-line2 | 선택, 최대 100자 |

#### 카카오 주소 API 팝업 처리

```
트리거: "주소 검색" 버튼 탭 (min-w-[72px] h-12 bg-gray-900 text-white rounded-xl text-sm)
팝업: daum.Postcode 위젯 → 모바일에서 전체화면(100dvh) 오버레이로 표시
닫기: 우측 상단 [X] 버튼 44×44px
완료: address 필드 자동 채움 + focus를 address_detail 필드로 이동
```

---

### 4-4. 결제 `/payment`

#### 레이아웃 스케치

```
┌─────────────────────────────────────┐
│ ┌─────────────────────────────────┐ │  ← 헤더 56px
│ │  [←]           결제             │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │  ← 주문 요약 바 64px
│ │ [썸네일] 상품명         ₩12,000 │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │  ← 토스페이먼츠 위젯 삽입 영역
│ │                                 │ │  ← id="payment-widget" bg-white
│ │   ╔═══════════════════════╗    │ │  ← 결제 수단 탭
│ │   ║  카드  계좌  간편결제 ║    │ │
│ │   ╚═══════════════════════╝    │ │
│ │                                 │ │
│ │   ┌─────────────────────────┐  │ │  ← 위젯 내부 카드 입력 영역
│ │   │  카드번호               │  │ │
│ │   │  [0000] [0000] [0000]   │  │ │
│ │   │  유효기간  CVC          │  │ │
│ │   └─────────────────────────┘  │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │  ← min-h-[400px]로 위젯 공간 확보
│                                     │
│ ┌─────────────────────────────────┐ │  ← 결제 동의 영역
│ │ id="payment-agreement"          │ │  ← 토스 약관 동의 위젯 삽입
│ └─────────────────────────────────┘ │
│                                     │
│  [결제하기 ₩12,000]                 │  ← w-full h-[52px] bg-gray-900 mx-4
│                                     │     mb-safe
└─────────────────────────────────────┘
```

---

### 4-5. 주문 완료 `/order/complete`

#### 레이아웃 스케치

```
┌─────────────────────────────────────┐
│ ┌─────────────────────────────────┐ │  ← 헤더 (뒤로가기 없음, 홈 버튼만)
│ │              주문 완료           │ │
│ └─────────────────────────────────┘ │
│                                     │
│                                     │
│          ┌─────────────┐            │
│          │      ✓      │            │  ← 성공 아이콘 w-16 h-16
│          │  (emerald)  │            │  ← bg-emerald-100 rounded-full
│          └─────────────┘            │  ← text-emerald-500
│                                     │
│       결제가 완료되었습니다          │  ← text-xl font-bold text-center mt-4
│                                     │
│ ┌─────────────────────────────────┐ │  ← 주문 정보 카드 bg-white rounded-2xl
│ │                                 │ │  ← border border-gray-100 p-5 mx-4
│ │ 주문번호                        │ │  ← text-sm text-gray-500
│ │ 3F8A92BC  [복사]               │ │  ← font-mono text-base font-bold
│ │ ────────────────────────────── │ │  ← (UUID 앞 8자리 대문자)
│ │ 상품명                          │ │
│ │ [상품명 텍스트]                  │ │
│ │ ────────────────────────────── │ │
│ │ 결제금액                        │ │
│ │ ₩12,000                        │ │  ← text-lg font-bold
│ │ ────────────────────────────── │ │
│ │ 배송지                          │ │
│ │ 홍길동                          │ │
│ │ 서울시 강남구 역삼동 100        │ │
│ │ 101동 202호                     │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │  ← 안내 문구
│ │ 주문 정보를 저장해두시면         │ │  ← text-[13px] text-gray-400 text-center
│ │ 배송 조회 시 유용합니다.         │ │
│ └─────────────────────────────────┘ │
│                                     │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐ │  ← 하단 고정
│ │  ┌───────────────────────────┐  │ │
│ │  │      쇼핑 계속하기         │  │ │  ← bg-gray-900 h-[52px] rounded-xl
│ │  └───────────────────────────┘  │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

#### 구현 세부사항

| 요소 | 스펙 |
|------|------|
| 성공 아이콘 | `w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center` |
| Check 아이콘 | `text-emerald-500 w-8 h-8` (Heroicons CheckIcon) |
| 주문번호 영역 | `font-mono text-base font-bold` + 탭으로 클립보드 복사 (navigator.clipboard) |
| 복사 피드백 | 복사 완료 시 "복사됨 ✓" toast (하단 고정, 2초 후 사라짐) |
| 배송지 텍스트 | `text-sm text-gray-700 leading-6` |

---

## 5. 결제 플로우 UI 특별 고려사항

### 5-1. 토스페이먼츠 위젯 삽입 영역 스펙

```jsx
// /payment 페이지 구조
<div className="min-h-screen bg-gray-50">
  {/* 헤더 */}
  <header>...</header>

  {/* 주문 요약 */}
  <div className="bg-white border-b border-gray-100 px-4 py-3">...</div>

  {/* 위젯 컨테이너 — 반드시 bg-white로 감싸야 위젯 스타일 오염 방지 */}
  <div className="bg-white mx-0 mt-0">
    {/* 결제 수단 위젯 */}
    <div id="payment-widget" className="w-full" />

    {/* 약관 동의 위젯 */}
    <div id="payment-agreement" className="w-full" />
  </div>

  {/* 결제 금액 요약 + 버튼 */}
  <div className="px-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))]">
    <div className="flex justify-between items-center mb-4">
      <span className="text-base font-medium text-gray-700">최종 결제 금액</span>
      <span className="text-xl font-bold text-gray-900">₩12,000</span>
    </div>
    <button className="w-full h-[52px] bg-gray-900 text-white text-base font-semibold rounded-xl">
      결제하기
    </button>
  </div>
</div>
```

### 5-2. 위젯 초기화 패턴

```typescript
// 토스페이먼츠 위젯 동적 로딩 (결제 페이지에서만 로드)
import { loadTossPayments } from '@tosspayments/payment-sdk'

useEffect(() => {
  const initWidget = async () => {
    const tossPayments = await loadTossPayments(process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY!)
    const widgets = tossPayments.widgets({ customerKey: ANONYMOUS })

    await widgets.setAmount({
      currency: 'KRW',
      value: order.total_amount
    })

    await Promise.all([
      widgets.renderPaymentMethods({
        selector: '#payment-widget',
        variantKey: 'DEFAULT'
      }),
      widgets.renderAgreement({
        selector: '#payment-agreement',
        variantKey: 'AGREEMENT'
      })
    ])
  }
  initWidget()
}, [])
```

### 5-3. 모바일 위젯 표시 주의사항

| 항목 | 처리 방법 |
|------|-----------|
| 위젯 최소 너비 | `width: 100%` — 375px 기준으로 위젯이 자체 반응형 처리 |
| 위젯 배경 충돌 | 위젯 컨테이너를 반드시 `bg-white`로 감싸기 (gray-50 배경에서 위젯 내부 색상 오염 방지) |
| 스크롤 처리 | 위젯 내부 스크롤과 페이지 스크롤 충돌 방지를 위해 `overflow-x-hidden` 페이지 적용 |
| 키보드 오버랩 | 카드 입력 시 가상 키보드가 위젯을 가리지 않도록 `scroll-into-view` 자동 처리 (위젯 자체 지원) |
| 로딩 상태 | 위젯 초기화 중 `#payment-widget`에 skeleton pulse 오버레이 표시 (`min-h-[280px] animate-pulse bg-gray-100`) |
| 버튼 중복 제출 | 결제하기 버튼 탭 후 `disabled + loading spinner` 처리, 위젯 요청 완료 전까지 재탭 불가 |

### 5-4. 결제 실패 `/order/fail` 화면

```
┌─────────────────────────────────────┐
│ ┌─────────────────────────────────┐ │
│ │              결제 실패           │ │
│ └─────────────────────────────────┘ │
│                                     │
│          ┌─────────────┐            │
│          │      ✕      │            │  ← bg-red-100 rounded-full
│          │  (red-500)  │            │
│          └─────────────┘            │
│                                     │
│       결제에 실패하였습니다          │  ← text-xl font-bold text-center
│                                     │
│ ┌─────────────────────────────────┐ │  ← 에러 메시지 bg-red-50 rounded-xl p-4 mx-4
│ │ 카드 한도를 초과하였습니다.     │ │  ← text-sm text-red-600
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │  ← 하단 버튼 영역
│ │  [다시 시도하기]                │ │  ← bg-gray-900 h-[52px] w-full rounded-xl
│ │  [홈으로 돌아가기]              │ │  ← bg-white border border-gray-300 h-[52px]
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

---

## 6. Tailwind 클래스 주요 패턴

### 6-1. 레이아웃 패턴

```jsx
// 페이지 래퍼 (기본)
<div className="min-h-screen bg-gray-50 overflow-x-hidden">

// 헤더 (sticky)
<header className="sticky top-0 z-20 bg-white border-b border-gray-100
                   pt-[env(safe-area-inset-top)]">
  <div className="flex items-center h-14 px-2">
    <button className="flex items-center justify-center w-11 h-11">
      <ChevronLeftIcon className="w-5 h-5 text-gray-900" />
    </button>
    <h1 className="flex-1 text-center text-base font-semibold text-gray-900 pr-11">
      페이지 타이틀
    </h1>
  </div>
</header>

// 하단 고정 버튼 영역
<div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100
                px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] z-20">

// 콘텐츠 영역 (하단 고정 버튼 공간 확보)
<main className="pb-[calc(52px+env(safe-area-inset-bottom)+24px)]">
```

### 6-2. 상품 그리드 패턴

```jsx
// 2열 그리드
<div className="grid grid-cols-2 gap-3 px-4 pt-4">

// 그리드 아이템 (상품 카드 래퍼)
<div className="bg-white rounded-xl overflow-hidden shadow-sm
                active:scale-[0.97] transition-transform duration-100">

// 이미지 컨테이너
<div className="relative aspect-square overflow-hidden">
  <Image fill sizes="(max-width: 375px) 50vw, 176px"
         className="object-cover" alt={name} src={imageUrl} />
</div>

// 카드 텍스트 영역
<div className="p-3">
  <p className="text-sm font-medium text-gray-900 line-clamp-2 leading-[1.4]">{name}</p>
  <p className="text-[15px] font-bold text-gray-900 mt-1.5">{price}원</p>
</div>
```

### 6-3. 폼 패턴

```jsx
// 폼 필드 그룹
<div className="space-y-5 px-4 py-5 bg-white">

// 레이블 + 인풋 조합
<div className="space-y-1.5">
  <label className="block text-sm font-medium text-gray-700">
    이름 <span className="text-red-500">*</span>
  </label>
  <input
    className={cn(
      "w-full h-12 px-4 text-base border rounded-xl transition-colors",
      "placeholder:text-gray-400 focus:outline-none",
      error
        ? "border-red-400 focus:border-red-500 focus:ring-1 focus:ring-red-500 bg-red-50"
        : "border-gray-200 focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
    )}
  />
  {error && (
    <p className="text-[13px] text-red-500 flex items-center gap-1">
      <ExclamationCircleIcon className="w-3.5 h-3.5 flex-shrink-0" />
      {error}
    </p>
  )}
</div>

// 주소 필드 (읽기 전용 + 검색 버튼)
<div className="flex gap-2">
  <input readOnly
    className="flex-1 h-12 px-4 text-base border border-gray-200 rounded-xl
               bg-gray-50 text-gray-700 cursor-not-allowed focus:outline-none" />
  <button className="h-12 px-4 bg-gray-900 text-white text-sm font-medium
                     rounded-xl whitespace-nowrap active:bg-gray-700">
    주소 검색
  </button>
</div>
```

### 6-4. 구분선 & 요약 카드 패턴

```jsx
// 금액 요약 행
<div className="flex justify-between items-center py-2.5">
  <span className="text-sm text-gray-500">{label}</span>
  <span className="text-sm font-medium text-gray-900">{value}</span>
</div>
<div className="border-t border-gray-100" />

// 총합계 행
<div className="flex justify-between items-center py-3">
  <span className="text-base font-semibold text-gray-900">합계</span>
  <span className="text-xl font-bold text-gray-900">{total}원</span>
</div>
```

### 6-5. 배지 & 상태 패턴

```jsx
// 품절 배지 (카드 오버레이)
<div className="absolute inset-0 bg-gray-800/70 flex items-center justify-center">
  <span className="text-white text-[11px] font-bold tracking-[0.15em]">품절</span>
</div>

// 상태 배지 (주문 목록 등)
const statusBadge = {
  pending: "bg-yellow-100 text-yellow-700",
  paid:    "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  done:    "bg-green-100 text-green-700",
}
<span className={`inline-flex items-center px-2.5 py-0.5 rounded-full
                  text-[11px] font-bold ${statusBadge[status]}`}>
  {statusLabel[status]}
</span>

// 토스트 메시지
<div className="fixed bottom-[calc(env(safe-area-inset-bottom)+16px)] left-4 right-4
                bg-gray-900 text-white text-sm font-medium text-center
                py-3 px-4 rounded-xl shadow-lg z-50 animate-in fade-in slide-in-from-bottom-2">
  복사되었습니다
</div>
```

### 6-6. 로딩 & 스켈레톤 패턴

```jsx
// 상품 카드 스켈레톤
<div className="bg-white rounded-xl overflow-hidden">
  <div className="aspect-square bg-gray-200 animate-pulse" />
  <div className="p-3 space-y-2">
    <div className="h-4 bg-gray-200 rounded animate-pulse w-4/5" />
    <div className="h-4 bg-gray-200 rounded animate-pulse w-2/5" />
  </div>
</div>

// 인라인 로딩 버튼
<button disabled className="w-full h-[52px] bg-gray-900 text-white rounded-xl
                             flex items-center justify-center gap-2">
  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
  <span className="text-base font-semibold">처리 중...</span>
</button>
```

### 6-7. Safe Area & 반응형 패턴

```jsx
// Tailwind CSS safe-area 유틸리티 (tailwind.config.js 플러그인 필요)
// 또는 인라인 스타일로 처리:

// 헤더 상단 패딩
style={{ paddingTop: 'env(safe-area-inset-top)' }}

// 하단 고정 버튼 패딩
className="pb-[max(12px,env(safe-area-inset-bottom))]"

// 콘텐츠 하단 여백 (고정 버튼 높이 + safe area + 여유)
className="pb-[calc(68px+env(safe-area-inset-bottom))]"
```

---

## 부록: 화면 흐름 요약

```
[/ 상품목록]
  ↓ 카드 탭 (품절 아닌 상품)
[/product/[id] 상품상세]
  ↓ "구매하기" 탭 → sessionStorage 저장
[/order 주문정보 입력]
  ↓ 폼 완료 → "결제하기" 탭 → orders (pending) 생성
[/payment 결제]
  ↓ 토스페이먼츠 위젯 결제 완료 → successUrl
[/order/complete 주문완료]
  ↓ "쇼핑 계속하기" 탭 → sessionStorage 초기화
[/ 상품목록]
```

---

*이 문서는 구현 단계에서 발견되는 변경사항에 따라 업데이트될 수 있습니다.*
