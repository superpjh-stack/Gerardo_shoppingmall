# Admin UI Design Specification

**작성자**: Designer 2 — Admin Panel Designer  
**기준일**: 2026-06-08  
**대상**: 1인 운영자, 모바일 우선 어드민 패널  
**기준 해상도**: 375px (iPhone SE) / 최대 1280px (데스크톱)

---

## 목차

1. [디자인 시스템 기반](#1-디자인-시스템-기반)
2. [어드민 로그인 화면](#2-어드민-로그인-화면--admin)
3. [상품 목록 화면](#3-상품-목록-화면--adminproducts)
4. [상품 등록 화면](#4-상품-등록-화면--adminproductsnew)
5. [상품 수정 화면](#5-상품-수정-화면--adminproductside-edit)
6. [주문 목록 화면](#6-주문-목록-화면--adminorders)
7. [주문 상세 화면](#7-주문-상세-화면--adminordersid)
8. [공통 컴포넌트](#8-공통-컴포넌트)
9. [반응형 전략](#9-반응형-전략)

---

## 1. 디자인 시스템 기반

### 1-1. 컬러 팔레트

| 토큰 | Tailwind 클래스 | Hex | 용도 |
|------|----------------|-----|------|
| Primary | `bg-indigo-600` | #4F46E5 | 주요 액션 버튼, 링크 |
| Primary Hover | `hover:bg-indigo-700` | #4338CA | 버튼 호버/탭 |
| Surface | `bg-white` | #FFFFFF | 카드, 폼 배경 |
| Background | `bg-gray-50` | #F9FAFB | 페이지 배경 |
| Border | `border-gray-200` | #E5E7EB | 구분선, 인풋 테두리 |
| Text Primary | `text-gray-900` | #111827 | 제목, 주요 텍스트 |
| Text Secondary | `text-gray-500` | #6B7280 | 부가 정보, 라벨 |
| Text Muted | `text-gray-400` | #9CA3AF | 플레이스홀더, 비활성 |
| Error | `text-red-600` | #DC2626 | 에러 메시지 |
| Error Surface | `bg-red-50` | #FEF2F2 | 에러 배경 |
| Success | `text-green-700` | #15803D | 성공 메시지 |
| Success Surface | `bg-green-50` | #F0FDF4 | 성공 배경 |
| Warning | `text-amber-700` | #B45309 | 경고 |
| Warning Surface | `bg-amber-50` | #FFFBEB | 경고 배경 |

### 1-2. 주문 상태 배지 색상

| 상태 | 한국어 | Tailwind 클래스 조합 |
|------|--------|---------------------|
| `pending` | 결제대기 | `bg-gray-100 text-gray-600 border border-gray-300` |
| `paid` | 결제완료 | `bg-blue-100 text-blue-700 border border-blue-300` |
| `shipped` | 발송완료 | `bg-amber-100 text-amber-700 border border-amber-300` |
| `done` | 구매확정 | `bg-green-100 text-green-700 border border-green-300` |

배지 기본 구조:
```
<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium {상태별 클래스}">
  {상태 레이블}
</span>
```

### 1-3. 타이포그래피

| 역할 | Tailwind 클래스 |
|------|----------------|
| 페이지 제목 | `text-xl font-bold text-gray-900` |
| 섹션 제목 | `text-base font-semibold text-gray-900` |
| 본문 | `text-sm text-gray-700` |
| 캡션 / 라벨 | `text-xs text-gray-500` |
| 에러 메시지 | `text-xs text-red-600 mt-1` |

### 1-4. 인터랙티브 요소 공통 규칙

- 모든 버튼/링크 최소 터치 타겟: `min-h-[44px]`
- 인풋 공통 클래스: `w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20`
- 비활성 인풋: `bg-gray-50 cursor-not-allowed text-gray-500`
- 에러 인풋: `border-red-500 focus:border-red-500 focus:ring-red-500/20`
- 주요 버튼: `w-full min-h-[44px] rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors`
- 보조 버튼: `w-full min-h-[44px] rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition-colors`
- 위험 버튼: `rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors`

---

## 2. 어드민 로그인 화면 — `/admin`

### 2-1. 레이아웃 구조

```
[전체 화면]  bg-gray-50 min-h-screen flex items-center justify-center px-4
  └── [로그인 카드]  w-full max-w-sm bg-white rounded-2xl shadow-md p-8
        ├── [헤더 영역]
        │     ├── [로고/타이틀]  텍스트 또는 이미지 로고
        │     └── [서브타이틀]  "운영자 로그인"
        ├── [에러 배너]  (조건부, 로그인 실패 시)
        ├── [폼 영역]
        │     ├── [이메일 필드]
        │     ├── [비밀번호 필드 + 표시 토글]
        │     └── [로그인 버튼]
        └── [하단 여백]
```

### 2-2. 컴포넌트 상세 스펙

#### 헤더 영역
```
[로고]
  class: "mx-auto mb-6 flex flex-col items-center gap-2"
  - 아이콘 or 텍스트: text-2xl font-bold text-indigo-600
  - 서브타이틀: text-sm text-gray-500 mt-1 "운영자 전용 관리 패널"
```

#### 에러 배너 (로그인 실패 시 표시)
```
class: "mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 flex items-start gap-2"
- 아이콘: ⚠ text-red-500 text-sm flex-shrink-0 mt-0.5
- 텍스트: text-sm text-red-700
  내용: "이메일 또는 비밀번호가 올바르지 않습니다."
```

#### 이메일 필드
```
[라벨]  class: "block text-sm font-medium text-gray-700 mb-1.5"
        내용: "이메일"
[인풋]  type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="admin@example.com"
        class: [인풋 공통 클래스]
        에러 시: border-red-500 추가
```

#### 비밀번호 필드
```
[라벨]  class: "block text-sm font-medium text-gray-700 mb-1.5"
        내용: "비밀번호"
[인풋 래퍼]  class: "relative"
  [인풋]  type="password" | type="text" (토글)
          autoComplete="current-password"
          placeholder="••••••••"
          class: [인풋 공통 클래스] pr-12
  [토글 버튼]
          class: "absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600"
          min-size: 44×44px (p-1.5 + 아이콘 24px)
          아이콘: EyeIcon (숨김 상태) / EyeSlashIcon (표시 상태)
          aria-label: "비밀번호 표시" / "비밀번호 숨기기"
```

#### 로그인 버튼
```
class: [주요 버튼 공통] + "mt-6"
내용 (기본): "로그인"
내용 (로딩 중): [스피너 아이콘 animate-spin] + "로그인 중..."
disabled: 로딩 중 true
```

### 2-3. 폼 유효성 검사

| 필드 | 규칙 | 에러 메시지 |
|------|------|------------|
| 이메일 | 필수, 이메일 형식 | "유효한 이메일 주소를 입력해주세요." |
| 비밀번호 | 필수, 1자 이상 | "비밀번호를 입력해주세요." |

- 에러 메시지 위치: 인풋 바로 아래 `<p class="text-xs text-red-600 mt-1">`
- 서버 에러: 에러 배너에 표시 (필드 에러 없음)

### 2-4. 상태 흐름

```
초기 → 입력 중 → 제출 시도
  → 클라이언트 유효성 실패: 인라인 에러 표시
  → 서버 호출 중: 버튼 disabled + 스피너
  → 성공: /admin/products 이동
  → 실패: 에러 배너 표시, 버튼 재활성화
```

### 2-5. 전체 Tailwind 클래스 패턴 요약

```jsx
// 페이지 래퍼
<div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
  // 카드
  <div className="w-full max-w-sm bg-white rounded-2xl shadow-md px-8 py-10">
    // 타이틀
    <h1 className="text-2xl font-bold text-gray-900 text-center mb-1">관리자</h1>
    <p className="text-sm text-gray-500 text-center mb-8">운영자 전용 관리 패널</p>
    // 에러 배너
    <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
    // 폼 필드 그룹
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">이메일</label>
        <input className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm ..."/>
        <p className="text-xs text-red-600 mt-1">에러 메시지</p>
      </div>
    </div>
    // 로그인 버튼
    <button className="mt-6 w-full min-h-[44px] rounded-lg bg-indigo-600 py-3 text-sm font-semibold text-white ...">
```

---

## 3. 상품 목록 화면 — `/admin/products`

### 3-1. 레이아웃 구조

```
[페이지]  bg-gray-50 min-h-screen
  └── [헤더]  sticky top-0 z-10 bg-white border-b border-gray-200 safe-area-top
        ├── [제목]  "상품 관리"
        └── [헤더 우측]  [로그아웃 버튼]
  └── [콘텐츠 영역]  px-4 py-4 max-w-2xl mx-auto
        ├── [액션 바]  "새 상품 등록" 버튼
        ├── [상품 카운트]  "총 {n}개 상품"
        └── [상품 목록]
              ├── [상품 카드 × n]  (데이터 있을 때)
              └── [빈 상태]  (데이터 없을 때)
```

### 3-2. 헤더 컴포넌트

```
[헤더 컨테이너]
  class: "sticky top-0 z-10 bg-white border-b border-gray-200 px-4 h-14 flex items-center justify-between"
  (+ safe area: pt-safe 또는 padding-top: env(safe-area-inset-top))

  [좌측: 제목]
    class: "text-lg font-bold text-gray-900"
    내용: "상품 관리"

  [우측: 로그아웃]
    class: "text-sm text-gray-500 hover:text-gray-700 min-h-[44px] flex items-center px-2"
    내용: "로그아웃"
```

### 3-3. 액션 바

```
[액션 바]
  class: "flex items-center justify-between mb-4"

  [좌측: 카운트]
    class: "text-sm text-gray-500"
    내용: "총 {n}개 상품"

  [우측: 등록 버튼]
    class: "inline-flex items-center gap-1.5 min-h-[44px] rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 active:bg-indigo-800 transition-colors"
    내용: [+ 아이콘] "새 상품 등록"
    href: /admin/products/new
```

### 3-4. 상품 카드 (목록 아이템)

모바일에서 카드형 레이아웃 사용 (테이블은 375px에서 가독성 불량):

```
[카드 컨테이너]
  class: "bg-white rounded-xl border border-gray-200 overflow-hidden mb-3 shadow-sm"

  [카드 내부 레이아웃]
    class: "flex items-center gap-3 p-3"

    [썸네일]
      class: "w-16 h-16 rounded-lg object-cover bg-gray-100 flex-shrink-0"
      없을 때: bg-gray-100 + 이미지 아이콘 (text-gray-300)

    [정보 영역]  class: "flex-1 min-w-0"
      [상품명]   class: "text-sm font-semibold text-gray-900 truncate"
      [가격]     class: "text-sm text-gray-700 mt-0.5"  내용: "₩{price:,}"
      [재고]     class: "text-xs text-gray-500 mt-0.5"  내용: "재고 {stock}개"
      [활성 상태 배지]
        활성: class: "inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700"  내용: "판매중"
        비활성: class: "inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500"  내용: "비활성"

    [액션 영역]  class: "flex flex-col items-end gap-2 flex-shrink-0"
      [활성 토글]
        class: "relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
        활성: bg-indigo-600   비활성: bg-gray-300
        토글 핸들: class: "inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform"
        활성: translate-x-6   비활성: translate-x-1
        aria-label: "상품 활성화/비활성화"

      [수정 링크]
        class: "min-h-[36px] flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-800 px-2"
        내용: "수정"
        href: /admin/products/{id}/edit
```

### 3-5. 빈 상태

```
[빈 상태 컨테이너]
  class: "flex flex-col items-center justify-center py-20 text-center"

  [아이콘]  class: "text-5xl mb-4"  내용: 📦 또는 BoxIcon (text-gray-300 w-16 h-16)
  [제목]    class: "text-base font-semibold text-gray-700 mb-2"
            내용: "등록된 상품이 없습니다."
  [설명]    class: "text-sm text-gray-500 mb-6"
            내용: "첫 상품을 등록하여 쇼핑몰을 시작하세요."
  [버튼]    class: [주요 버튼 공통] + "w-auto px-6"
            내용: "첫 상품 등록하기"
```

### 3-6. 전체 Tailwind 클래스 패턴 요약

```jsx
// 페이지
<div className="min-h-screen bg-gray-50">
  // 헤더
  <header className="sticky top-0 z-10 bg-white border-b border-gray-200 px-4 h-14 flex items-center justify-between">
  // 콘텐츠
  <main className="px-4 py-4 max-w-2xl mx-auto">
    // 액션 바
    <div className="flex items-center justify-between mb-4">
      <span className="text-sm text-gray-500">총 {count}개 상품</span>
      <a href="/admin/products/new" className="inline-flex items-center gap-1.5 min-h-[44px] rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors">
    // 상품 카드
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-3 shadow-sm">
      <div className="flex items-center gap-3 p-3">
        <img className="w-16 h-16 rounded-lg object-cover bg-gray-100 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{name}</p>
          <p className="text-sm text-gray-700 mt-0.5">₩{price}</p>
```

---

## 4. 상품 등록 화면 — `/admin/products/new`

### 4-1. 레이아웃 구조

```
[페이지]  bg-gray-50 min-h-screen
  └── [헤더]  sticky  [← 뒤로가기] [상품 등록]
  └── [콘텐츠]  px-4 py-4 max-w-2xl mx-auto pb-32
        ├── [이미지 업로드 섹션]
        ├── [상품명 필드]
        ├── [가격 필드]
        ├── [재고 필드]
        ├── [설명 필드]
        └── [활성화 토글]
  └── [하단 고정 버튼 영역]  fixed bottom-0 safe-area-bottom
        └── [등록 버튼]
```

### 4-2. 헤더

```
class: "sticky top-0 z-10 bg-white border-b border-gray-200 h-14 flex items-center px-4 gap-3"

[뒤로가기 버튼]
  class: "min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2 text-gray-600 hover:text-gray-900"
  아이콘: ChevronLeftIcon (w-5 h-5)
  href: /admin/products

[제목]
  class: "text-base font-bold text-gray-900"
  내용: "새 상품 등록"
```

### 4-3. 이미지 업로드 섹션

```
[섹션 컨테이너]  class: "mb-6"

[상태 A: 이미지 미선택]
  [업로드 트리거 영역]
    class: "relative w-full aspect-square max-w-xs mx-auto rounded-2xl border-2 border-dashed border-gray-300 bg-white flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
    [아이콘]   CameraIcon w-10 h-10 text-gray-300
    [텍스트]   class: "text-sm text-gray-500"  내용: "사진 선택 또는 촬영"
    [서브텍스트]  class: "text-xs text-gray-400"  내용: "JPG, PNG, WebP · 최대 5MB"
    [숨겨진 input]
      type="file"
      accept="image/*"
      capture="environment"
      class: "absolute inset-0 opacity-0 cursor-pointer"

[상태 B: 이미지 선택됨]
  [미리보기 래퍼]
    class: "relative w-full aspect-square max-w-xs mx-auto rounded-2xl overflow-hidden bg-gray-100"
    [이미지]  class: "w-full h-full object-cover"  src: objectURL
    [삭제 버튼 오버레이]
      class: "absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70"
      아이콘: XMarkIcon w-4 h-4

[상태 C: 업로드 중]
  [오버레이]
    class: "absolute inset-0 bg-white/70 flex items-center justify-center rounded-2xl"
    [스피너]  animate-spin w-8 h-8 text-indigo-600
    [텍스트]  class: "text-sm text-gray-600 mt-2"  내용: "업로드 중..."
```

### 4-4. 폼 필드

#### 상품명
```
[필드 그룹]  class: "mb-5"
[라벨]
  class: "block text-sm font-medium text-gray-700 mb-1.5"
  내용: "상품명 *"
[인풋]
  type="text"
  placeholder="상품명을 입력하세요"
  maxLength={100}
  class: [인풋 공통 클래스]
[글자수 카운터]  class: "text-xs text-gray-400 text-right mt-1"  내용: "{n}/100"
```

#### 가격
```
[필드 그룹]  class: "mb-5"
[라벨]  내용: "가격 *"
[인풋 래퍼]  class: "relative"
  [통화 접두사]  class: "absolute left-4 top-1/2 -translate-y-1/2 text-sm text-gray-500 pointer-events-none"  내용: "₩"
  [인풋]
    type="text"
    inputMode="numeric"
    placeholder="0"
    class: [인풋 공통 클래스] + "pl-8 text-right"
    동작: 입력 시 천단위 콤마 자동 포맷 (10000 → 10,000)
    저장값: 콤마 제거 후 정수
```

#### 재고
```
[필드 그룹]  class: "mb-5"
[라벨]  내용: "재고 수량"
[인풋]
  type="text"
  inputMode="numeric"
  defaultValue="999"
  placeholder="999"
  class: [인풋 공통 클래스]
[설명]  class: "text-xs text-gray-400 mt-1"  내용: "기본값 999 (무제한)"
```

#### 상품 설명
```
[필드 그룹]  class: "mb-5"
[라벨]  내용: "상품 설명 (선택)"
[텍스트에리어]
  rows={4}
  placeholder="상품에 대한 상세 설명을 입력하세요..."
  class: "w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none"
```

#### 판매 활성화 토글
```
[필드 그룹]  class: "flex items-center justify-between py-4 border-t border-gray-100"
[라벨 영역]
  [제목]   class: "text-sm font-medium text-gray-900"  내용: "판매 활성화"
  [설명]   class: "text-xs text-gray-500 mt-0.5"  내용: "비활성화 시 고객에게 노출되지 않습니다."
[토글 스위치]
  활성: bg-indigo-600   비활성: bg-gray-200
  기본값: true
```

### 4-5. 하단 고정 버튼

```
[고정 컨테이너]
  class: "fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 pb-safe"
  (pb-safe = padding-bottom: max(12px, env(safe-area-inset-bottom)))

[등록 버튼]
  class: [주요 버튼 공통]
  상태별 내용:
    기본: "상품 등록"
    로딩: [스피너] "등록 중..."
    disabled: 필수 필드 미입력 시
```

### 4-6. 유효성 검사

| 필드 | 규칙 | 에러 메시지 |
|------|------|------------|
| 상품명 | 필수, 1자 이상 | "상품명을 입력해주세요." |
| 가격 | 필수, 양의 정수, 1 이상 | "가격을 입력해주세요." / "올바른 가격을 입력해주세요." |
| 재고 | 0 이상 정수 | "올바른 재고 수량을 입력해주세요." |
| 이미지 | 선택, 5MB 이하 | "파일 크기가 5MB를 초과합니다." |

---

## 5. 상품 수정 화면 — `/admin/products/[id]/edit`

### 5-1. 등록 화면과의 차이점

상품 수정 화면은 등록 화면과 동일한 레이아웃을 공유하며, 아래 사항이 다름:

| 항목 | 등록 화면 | 수정 화면 |
|------|-----------|-----------|
| 헤더 제목 | "새 상품 등록" | "상품 수정" |
| 폼 초기값 | 모두 빈값 | 기존 DB 데이터로 pre-fill |
| 이미지 초기 상태 | 미선택 상태 | 기존 image_url로 미리보기 표시 |
| 하단 버튼 | "상품 등록" | "변경사항 저장" |
| 취소 버튼 추가 | 없음 | 있음 |
| 로딩 상태 | 없음 (빈 폼) | 스켈레톤 로딩 (데이터 조회 중) |

### 5-2. 수정 화면 추가 요소

#### 취소 버튼
```
[하단 버튼 영역]  class: "fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 pb-safe"
  [버튼 그룹]  class: "flex gap-3"
    [취소]   class: [보조 버튼 공통] + "flex-1"  내용: "취소"  href: /admin/products
    [저장]   class: [주요 버튼 공통] + "flex-2"  내용: "변경사항 저장"  flex: 0 0 60%
```

#### 스켈레톤 로딩 (데이터 조회 중)
```
[스켈레톤 아이템]  class: "animate-pulse"
  [이미지 스켈레톤]  class: "w-full aspect-square max-w-xs mx-auto rounded-2xl bg-gray-200"
  [텍스트 스켈레톤]  class: "h-4 bg-gray-200 rounded w-1/3 mb-1.5"
  [인풋 스켈레톤]   class: "h-12 bg-gray-200 rounded-lg w-full"
```

#### 이미지 교체 안내
```
기존 이미지 표시 상태에서 이미지 영역 탭 시:
  [오버레이]  class: "absolute inset-0 bg-black/30 flex items-center justify-center rounded-2xl"
  [텍스트]   class: "text-white text-sm font-medium"  내용: "사진 변경"
```

---

## 6. 주문 목록 화면 — `/admin/orders`

### 6-1. 레이아웃 구조

```
[페이지]  bg-gray-50 min-h-screen
  └── [헤더]  sticky  [주문 관리] [로그아웃]
  └── [상태 탭 바]  sticky top-14 (헤더 아래)
        [전체] [결제완료] [발송완료] [구매확정] 탭
  └── [콘텐츠]  px-4 py-4 max-w-2xl mx-auto
        ├── [주문 카운트]
        ├── [주문 카드 목록]
        └── [빈 상태]
```

### 6-2. 상태 탭 바

```
[탭 바 컨테이너]
  class: "sticky top-14 z-10 bg-white border-b border-gray-200 px-4"
  (top-14 = 헤더 높이 56px)

[탭 스크롤 영역]
  class: "flex overflow-x-auto scrollbar-none gap-1 py-2"
  -webkit-overflow-scrolling: touch (iOS 모멘텀 스크롤)

[탭 버튼 공통]
  class: "flex-shrink-0 px-4 min-h-[36px] rounded-full text-sm font-medium transition-colors whitespace-nowrap"
  활성: "bg-indigo-600 text-white"
  비활성: "bg-gray-100 text-gray-600 hover:bg-gray-200"

탭 목록:
  "전체"     → status: all
  "결제완료"  → status: paid    (배지: bg-blue-100 text-blue-700)
  "발송완료"  → status: shipped (배지: bg-amber-100 text-amber-700)
  "구매확정"  → status: done    (배지: bg-green-100 text-green-700)

[탭 배지 카운트]  class: "ml-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full text-xs"
  활성 탭: bg-white/20 text-white
  비활성 탭: bg-gray-200 text-gray-600
```

### 6-3. 주문 카드

```
[카드 컨테이너]
  class: "bg-white rounded-xl border border-gray-200 mb-3 shadow-sm overflow-hidden active:bg-gray-50 cursor-pointer"
  role: "button"  (전체 행 탭 → 상세 이동)

[카드 내부]  class: "p-4"

  [상단: 주문번호 + 상태 배지]
    class: "flex items-center justify-between mb-3"
    [주문번호]
      class: "text-xs text-gray-400 font-mono"
      내용: "주문 #{id.substring(0,8).toUpperCase()}"
    [상태 배지]  → 1-2절 배지 스펙 참조

  [중단: 상품 정보 + 구매자]
    class: "flex items-center gap-3 mb-3"
    [구분선 없이 정보 나열]

    [상품명]
      class: "text-sm font-semibold text-gray-900 truncate flex-1"
    [금액]
      class: "text-sm font-bold text-gray-900 flex-shrink-0"
      내용: "₩{total_amount:,}"

  [하단: 구매자 + 일시]
    class: "flex items-center justify-between"
    [구매자명]
      class: "text-xs text-gray-500"
      내용: "{buyer_name} 님"
    [주문 일시]
      class: "text-xs text-gray-400"
      내용: "MM.DD HH:mm" 포맷

  [paid 상태 강조 — 상단 좌측 파란 세로줄]
    class: "absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-l-xl"
    (카드 컨테이너에 position: relative 추가)
    paid 상태일 때만 렌더링
```

### 6-4. 빈 상태

```
[빈 상태]  class: "flex flex-col items-center justify-center py-20 text-center"
  [아이콘]  ShoppingBagIcon class: "w-16 h-16 text-gray-200 mb-4"
  [제목]    class: "text-base font-semibold text-gray-700 mb-2"  내용: "아직 주문이 없습니다."
  [설명]    class: "text-sm text-gray-500"  내용: "고객의 첫 주문을 기다리고 있어요."
```

### 6-5. 전체 Tailwind 클래스 패턴 요약

```jsx
// 탭 바
<div className="sticky top-14 z-10 bg-white border-b border-gray-200 px-4">
  <div className="flex overflow-x-auto scrollbar-none gap-1 py-2">
    <button className="flex-shrink-0 px-4 min-h-[36px] rounded-full text-sm font-medium bg-indigo-600 text-white whitespace-nowrap">
      전체
    </button>
    <button className="flex-shrink-0 px-4 min-h-[36px] rounded-full text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 whitespace-nowrap">
      결제완료 <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full text-xs bg-gray-200 text-gray-600">3</span>
    </button>
  </div>
</div>

// 주문 카드
<div className="relative bg-white rounded-xl border border-gray-200 mb-3 shadow-sm overflow-hidden cursor-pointer active:bg-gray-50">
  {isPaid && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-l-xl" />}
  <div className="p-4">
    <div className="flex items-center justify-between mb-3">
      <span className="text-xs text-gray-400 font-mono">주문 #{shortId}</span>
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 border border-blue-300">결제완료</span>
    </div>
  </div>
</div>
```

---

## 7. 주문 상세 화면 — `/admin/orders/[id]`

### 7-1. 레이아웃 구조

```
[페이지]  bg-gray-50 min-h-screen
  └── [헤더]  sticky  [← 목록으로] [주문 상세] [상태 배지]
  └── [콘텐츠]  px-4 py-4 max-w-2xl mx-auto pb-36
        ├── [주문 요약 카드]
        ├── [구매자 정보 카드]
        ├── [배송지 카드]
        └── [운송장 입력 카드]  (paid 상태) / [운송장 확인 카드]  (shipped/done 상태)
  └── [하단 고정 버튼]  "발송 완료 처리" (paid 상태에서만)
```

### 7-2. 헤더

```
[헤더]  class: "sticky top-0 z-10 bg-white border-b border-gray-200 h-14 flex items-center px-4"

[좌측: 뒤로가기]
  class: "min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2 text-gray-600"
  href: /admin/orders

[중앙: 제목]  class: "flex-1 text-center"
  [텍스트]  class: "text-base font-bold text-gray-900"  내용: "주문 상세"

[우측: 상태 배지]  → 1-2절 배지 스펙
```

### 7-3. 주문 요약 카드

```
[카드]  class: "bg-white rounded-xl border border-gray-200 mb-3 shadow-sm"

[카드 헤더]  class: "px-4 py-3 border-b border-gray-100"
  [섹션 제목]  class: "text-sm font-semibold text-gray-900"  내용: "주문 정보"

[카드 바디]  class: "px-4 py-4"
  [상품 정보 행]  class: "flex items-center gap-3 mb-4"
    [상품 이미지]  class: "w-14 h-14 rounded-lg object-cover bg-gray-100 flex-shrink-0"
    [상품 정보]
      [상품명]    class: "text-sm font-semibold text-gray-900"
      [수량/금액] class: "text-sm text-gray-600 mt-0.5"  내용: "1개 · ₩{amount:,}"

  [구분선]  class: "border-t border-gray-100 mb-4"

  [주문 메타 정보] - 정보 행 반복 패턴:
    class: "flex items-center justify-between py-2"
    [라벨]  class: "text-xs text-gray-500"
    [값]    class: "text-sm text-gray-900 font-medium"

    행 목록:
      "주문번호" → "{id.substring(0,8).toUpperCase()}" (font-mono + 탭으로 클립보드 복사)
      "주문일시" → "YYYY.MM.DD HH:mm"
      "결제금액" → "₩{total_amount:,}" (font-bold text-indigo-700)
```

### 7-4. 구매자 정보 카드

```
[카드]  class: "bg-white rounded-xl border border-gray-200 mb-3 shadow-sm"

[카드 헤더]  내용: "구매자 정보"

[카드 바디]  class: "px-4 divide-y divide-gray-50"

  [정보 행 공통]  class: "flex items-center justify-between py-3"
    [라벨]  class: "text-xs text-gray-500 w-16 flex-shrink-0"
    [값 + 복사 버튼]  class: "flex items-center gap-2 flex-1 justify-end"
      [값]    class: "text-sm text-gray-900"
      [복사 버튼]
        class: "p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
        아이콘: ClipboardIcon w-4 h-4
        aria-label: "복사"
        복사 성공 시: 아이콘 → CheckIcon, 1.5초 후 원복

  행 목록:
    "이름"   → {buyer_name}
    "연락처" → {buyer_phone}  (복사 버튼 포함)
```

### 7-5. 배송지 카드

```
[카드]  class: "bg-white rounded-xl border border-gray-200 mb-3 shadow-sm"

[카드 헤더]  내용: "배송지"

[카드 바디]  class: "px-4 py-4"
  [주소 텍스트 블록]
    class: "text-sm text-gray-900 leading-relaxed"
    내용: "{address}"
  [상세주소] (있을 때)
    class: "text-sm text-gray-700 mt-0.5"
    내용: "{address_detail}"
  [전체 복사 버튼]
    class: "mt-3 inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-medium"
    내용: [ClipboardIcon] "배송지 전체 복사"
    복사 내용: "{address} {address_detail}" (합치기)
```

### 7-6. 운송장 입력 카드 (paid 상태 — 발송 처리 전)

```
[카드]  class: "bg-white rounded-xl border border-gray-200 mb-3 shadow-sm"

[카드 헤더]  class: "px-4 py-3 border-b border-gray-100 flex items-center gap-2"
  [아이콘]  TruckIcon class: "w-4 h-4 text-indigo-600"
  [제목]    class: "text-sm font-semibold text-gray-900"  내용: "발송 처리"

[카드 바디]  class: "px-4 py-4"

  [안내 문구]
    class: "text-sm text-gray-600 mb-4"
    내용: "포장 완료 후 운송장 번호를 입력하고 발송 처리하세요."

  [택배사 선택] (선택사항 — MVP에서는 생략 가능)
    [라벨]  내용: "택배사"
    [셀렉트]  "CJ대한통운 / 롯데택배 / 한진택배 / 우체국 / 기타"

  [운송장 번호 입력]
    [라벨]  class: "block text-sm font-medium text-gray-700 mb-1.5"  내용: "운송장 번호 *"
    [인풋]
      type="text"
      inputMode="numeric"
      placeholder="운송장 번호를 입력하세요 (숫자/하이픈)"
      class: [인풋 공통 클래스] + "text-lg tracking-widest"
      (tracking-widest: 운송장 번호 가독성 향상)
      에러 시: border-red-500

    [에러 메시지] (미입력 시)
      class: "text-xs text-red-600 mt-1"
      내용: "운송장 번호를 입력해주세요."
```

### 7-7. 운송장 확인 카드 (shipped / done 상태 — 읽기 전용)

```
[카드]  class: "bg-amber-50 rounded-xl border border-amber-200 mb-3"

[카드 바디]  class: "px-4 py-4"

  [상태 아이콘 + 텍스트]
    class: "flex items-center gap-2 mb-3"
    [아이콘]  CheckCircleIcon class: "w-5 h-5 text-amber-600"
    [텍스트]  class: "text-sm font-semibold text-amber-800"  내용: "발송 완료"

  [운송장 정보]
    class: "bg-white rounded-lg px-4 py-3"
    [라벨]   class: "text-xs text-gray-500 mb-1"  내용: "운송장 번호"
    [번호]   class: "text-base font-mono font-semibold text-gray-900 tracking-widest"
             내용: {tracking_number}
    [복사 버튼]  (상단 우측 절대 위치)

  (done 상태 추가 표시)
  [구매확정 배지]
    class: "mt-3 inline-flex items-center gap-1.5 text-xs text-green-700 font-medium"
    내용: [CheckCircleIcon] "구매 확정됨"
```

### 7-8. 하단 고정 버튼 (paid 상태에서만)

```
[고정 컨테이너]
  class: "fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 pb-safe"

[발송 완료 버튼]
  class: "w-full min-h-[52px] rounded-xl bg-indigo-600 text-base font-bold text-white hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
  기본 내용: [TruckIcon w-5 h-5] "발송 완료 처리"
  로딩 내용: [스피너] "처리 중..."
  disabled: 운송장 번호 미입력 또는 처리 중

[성공 토스트 메시지]
  위치: fixed bottom-24 left-1/2 -translate-x-1/2 (버튼 위)
  class: "bg-gray-900 text-white text-sm font-medium px-5 py-3 rounded-full shadow-lg animate-in fade-in slide-in-from-bottom-2"
  내용: "✓ 발송 처리 완료"
  지속시간: 2.5초 후 자동 제거
```

### 7-9. 전체 Tailwind 클래스 패턴 요약

```jsx
// 정보 행 (구매자 정보, 주문 요약 등)
<div className="flex items-center justify-between py-3">
  <span className="text-xs text-gray-500 w-16 flex-shrink-0">이름</span>
  <div className="flex items-center gap-2">
    <span className="text-sm text-gray-900">{buyer_name}</span>
    <button className="p-1.5 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100">
      <ClipboardIcon className="w-4 h-4" />
    </button>
  </div>
</div>

// 운송장 입력
<input
  type="text"
  inputMode="numeric"
  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-lg tracking-widest text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
  placeholder="1234-5678-9012"
/>

// 발송 완료 버튼
<button className="w-full min-h-[52px] rounded-xl bg-indigo-600 text-base font-bold text-white hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 transition-colors">
  <TruckIcon className="inline-block w-5 h-5 mr-2" />
  발송 완료 처리
</button>

// 성공 토스트
<div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm font-medium px-5 py-3 rounded-full shadow-lg">
  ✓ 발송 처리 완료
</div>
```

---

## 8. 공통 컴포넌트

### 8-1. AdminHeader 컴포넌트

```
Props:
  title: string          — 페이지 제목
  backHref?: string      — 뒤로가기 링크 (없으면 뒤로가기 버튼 미표시)
  rightContent?: ReactNode — 우측 커스텀 콘텐츠

class: "sticky top-0 z-10 bg-white border-b border-gray-200"
내부: "h-14 flex items-center px-4 gap-3 + safe-area-inset-top"
```

### 8-2. StatusBadge 컴포넌트

```
Props:
  status: 'pending' | 'paid' | 'shipped' | 'done'

반환: <span> with 상태별 Tailwind 클래스 (1-2절 참조)
텍스트 맵:
  pending → "결제대기"
  paid    → "결제완료"
  shipped → "발송완료"
  done    → "구매확정"
```

### 8-3. FormField 컴포넌트

```
Props:
  label: string
  required?: boolean
  error?: string
  hint?: string
  children: ReactNode (인풋 요소)

레이아웃:
  <div className="mb-5">
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    {hint && !error && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
  </div>
```

### 8-4. InfoRow 컴포넌트 (상세 화면 정보 표시)

```
Props:
  label: string
  value: string
  copyable?: boolean  — 복사 버튼 표시 여부

레이아웃:
  <div className="flex items-center justify-between py-3">
    <span className="text-xs text-gray-500 flex-shrink-0">{label}</span>
    <div className="flex items-center gap-2 ml-4">
      <span className="text-sm text-gray-900 text-right">{value}</span>
      {copyable && <CopyButton value={value} />}
    </div>
  </div>
```

### 8-5. LoadingSpinner 컴포넌트

```
크기 변형:
  sm: w-4 h-4
  md: w-6 h-6 (기본)
  lg: w-8 h-8

class: "animate-spin text-indigo-600" (색상 variant로 조정 가능)
SVG: border-circle 또는 heroicons ArrowPathIcon
```

### 8-6. Toast 컴포넌트

```
Props:
  message: string
  type: 'success' | 'error'
  duration?: number (기본 2500ms)

위치: fixed bottom-24 left-1/2 -translate-x-1/2 z-50

success:
  class: "bg-gray-900 text-white text-sm font-medium px-5 py-3 rounded-full shadow-lg"

error:
  class: "bg-red-600 text-white text-sm font-medium px-5 py-3 rounded-full shadow-lg"

애니메이션:
  진입: translate-y-2 opacity-0 → translate-y-0 opacity-100 (150ms ease-out)
  퇴장: translate-y-0 opacity-100 → translate-y-2 opacity-0 (150ms ease-in)
```

---

## 9. 반응형 전략

### 9-1. 기본 원칙

- **모바일 우선 (Mobile First)**: 기본 스타일은 375px 기준으로 작성
- **브레이크포인트**: `sm:640px`, `md:768px`, `lg:1024px` (Tailwind 기본)
- **최대 콘텐츠 너비**: `max-w-2xl mx-auto` (모든 메인 콘텐츠 영역)

### 9-2. 화면별 반응형 처리

#### 로그인 화면
```
모바일 (375px):   카드 전체 너비, px-4
태블릿+ (640px+): max-w-sm 고정, 중앙 정렬
```

#### 상품 목록
```
모바일:   카드형 레이아웃 (1열 세로 스택)
태블릿+:  2열 그리드 가능 (sm:grid-cols-2)
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
```

#### 상품 등록/수정
```
모바일:   이미지 업로드 영역 정사각형, 폼 필드 1열
태블릿+:  이미지 + 폼 2열 레이아웃
          <div className="md:grid md:grid-cols-2 md:gap-6">
            <div><!-- 이미지 업로드 --></div>
            <div><!-- 폼 필드 --></div>
          </div>
```

#### 주문 목록
```
모바일:   카드형 1열
태블릿+:  테이블 레이아웃으로 전환 권장
          <table className="hidden md:table w-full">
          <div className="md:hidden space-y-3"><!-- 카드 목록 -->
```

#### 주문 상세
```
모바일:   카드 세로 스택
태블릿+:  2열 레이아웃 (주문 요약 | 구매자+배송지)
          <div className="md:grid md:grid-cols-2 md:gap-4">
```

### 9-3. 하단 고정 버튼 Safe Area 처리

```css
/* tailwind.config.js 또는 global.css */
/* tailwindcss-safe-area 플러그인 사용 시 */

/* pb-safe 클래스 */
.pb-safe {
  padding-bottom: max(12px, env(safe-area-inset-bottom));
}
```

```jsx
// 모든 하단 고정 버튼 영역에 적용
<div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 pt-3 pb-safe">
```

### 9-4. 입력 필드 모바일 최적화

```jsx
// 운송장 번호
<input inputMode="numeric" />

// 가격
<input inputMode="numeric" />

// 재고
<input inputMode="numeric" />

// 이메일 (로그인)
<input type="email" inputMode="email" autoComplete="email" />

// 비밀번호
<input type="password" autoComplete="current-password" />
```

### 9-5. 스크롤 동작

- **헤더**: `sticky top-0` — 스크롤 시 상단 고정
- **탭 바** (주문 목록): `sticky top-14` — 헤더 아래 고정
- **하단 버튼**: `fixed bottom-0` — 항상 화면 하단 고정
- **콘텐츠 영역**: 하단 버튼 높이(≈80px) + safe area 만큼 `pb-32` 또는 `pb-safe` 여백 확보

### 9-6. 터치 인터랙션

```
버튼 탭 피드백:
  active:scale-[0.98] transition-transform  (약한 눌림 효과)
  또는 active:bg-{color}-700/800

리스트 아이템 탭:
  active:bg-gray-50 cursor-pointer

토글 스위치:
  transition-colors duration-200 (색상 전환)
  transform duration-200 (핸들 이동)
```

---

## 주요 Tailwind 클래스 패턴 모음

### 인풋 공통
```
w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-900
placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20
```

### 주요 버튼
```
w-full min-h-[44px] rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white
hover:bg-indigo-700 active:bg-indigo-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors
```

### 보조 버튼
```
w-full min-h-[44px] rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700
hover:bg-gray-50 active:bg-gray-100 transition-colors
```

### 카드 컨테이너
```
bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden
```

### 카드 헤더 (구분선 있음)
```
px-4 py-3 border-b border-gray-100
```

### 카드 바디
```
px-4 py-4
```

### 섹션 제목
```
text-sm font-semibold text-gray-900
```

### 정보 행 (라벨+값)
```
flex items-center justify-between py-3
라벨: text-xs text-gray-500
값: text-sm text-gray-900
```

### 에러 메시지
```
text-xs text-red-600 mt-1
```

### 에러 인풋 추가 클래스
```
border-red-500 focus:border-red-500 focus:ring-red-500/20
```

### 스켈레톤 로딩
```
animate-pulse bg-gray-200 rounded
```

### 토스트 (성공)
```
fixed bottom-24 left-1/2 -translate-x-1/2 z-50
bg-gray-900 text-white text-sm font-medium px-5 py-3 rounded-full shadow-lg
```

### 상태 배지 (paid 예시)
```
inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
bg-blue-100 text-blue-700 border border-blue-300
```

---

*이 문서는 구현 단계에서 세부 조정될 수 있습니다.*  
*참조 문서: `plan-userflow.md`, `spec.md`*
