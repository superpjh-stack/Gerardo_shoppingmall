# Design System — Light Shopping Mall

> Next.js 14 + Tailwind CSS 기반 모바일 우선 디자인 시스템

---

## 1. 디자인 토큰 (Design Tokens)

### 색상 팔레트

| 토큰 | 값 | 용도 |
|------|-----|------|
| `primary` | `#111827` (gray-900) | CTA 버튼, 강조 텍스트 |
| `primary-hover` | `#374151` (gray-700) | 버튼 호버 |
| `accent` | `#2563EB` (blue-600) | 링크, 활성 상태 |
| `accent-hover` | `#1D4ED8` (blue-700) | 링크 호버 |
| `danger` | `#DC2626` (red-600) | 삭제, 오류 |
| `success` | `#16A34A` (green-600) | 완료, 성공 |
| `warning` | `#D97706` (amber-600) | 경고, 배송중 |
| `surface` | `#FFFFFF` | 카드 배경 |
| `background` | `#F9FAFB` (gray-50) | 페이지 배경 |
| `border` | `#E5E7EB` (gray-200) | 구분선, 입력 테두리 |
| `text-primary` | `#111827` (gray-900) | 본문 텍스트 |
| `text-secondary` | `#6B7280` (gray-500) | 보조 텍스트 |
| `text-disabled` | `#D1D5DB` (gray-300) | 비활성 텍스트 |

### 타이포그래피

| 스케일 | 클래스 | 크기 / 용도 |
|--------|---------|-------------|
| `display` | `text-2xl font-bold` | 페이지 제목 (24px) |
| `heading` | `text-xl font-semibold` | 섹션 제목 (20px) |
| `subheading` | `text-base font-semibold` | 카드 제목 (16px) |
| `body` | `text-sm` | 본문 (14px) |
| `caption` | `text-xs text-gray-500` | 캡션, 날짜 (12px) |
| `price` | `text-lg font-bold` | 가격 표시 (18px) |

### 간격 & 레이아웃

- 기준 그리드: `4px` 단위 (Tailwind 기본)
- 모바일 기준: `375px`
- 최대 컨텐츠 너비: `480px` (모바일 중심)
- 터치 타겟 최소: `44px` (Tailwind: `min-h-[44px]`)
- 페이지 수평 패딩: `px-4` (16px)

### 상태 뱃지 색상

| 상태 | 배경 | 텍스트 |
|------|------|--------|
| `pending` | `bg-yellow-100` | `text-yellow-800` |
| `paid` | `bg-blue-100` | `text-blue-800` |
| `shipped` | `bg-purple-100` | `text-purple-800` |
| `done` | `bg-green-100` | `text-green-800` |

---

## 2. tailwind.config.ts 제안

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#111827',
          hover: '#374151',
          foreground: '#FFFFFF',
        },
        accent: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          foreground: '#FFFFFF',
        },
        danger: {
          DEFAULT: '#DC2626',
          hover: '#B91C1C',
          foreground: '#FFFFFF',
        },
        success: {
          DEFAULT: '#16A34A',
          foreground: '#FFFFFF',
        },
        surface: '#FFFFFF',
        background: '#F9FAFB',
        border: '#E5E7EB',
      },
      fontFamily: {
        sans: ['Pretendard', 'Apple SD Gothic Neo', 'sans-serif'],
      },
      fontSize: {
        'price': ['1.125rem', { lineHeight: '1.5rem', fontWeight: '700' }],
      },
      spacing: {
        'touch': '44px',
      },
      maxWidth: {
        'mobile': '480px',
      },
      borderRadius: {
        'card': '12px',
        'button': '8px',
        'badge': '9999px',
        'input': '8px',
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0,0,0,0.08), 0 1px 2px -1px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px 0 rgba(0,0,0,0.12)',
        'modal': '0 20px 60px 0 rgba(0,0,0,0.3)',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { transform: 'translateY(16px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.15s ease-out',
        'slide-up': 'slide-up 0.2s ease-out',
      },
    },
  },
  plugins: [],
}

export default config
```

---

## 3. 공통 컴포넌트 목록

| 컴포넌트 | 파일 경로 | 용도 |
|----------|-----------|------|
| `Button` | `src/components/ui/Button.tsx` | CTA, 액션, 취소 버튼 |
| `Input` | `src/components/ui/Input.tsx` | 텍스트 입력, 전화번호 등 |
| `Textarea` | `src/components/ui/Textarea.tsx` | 주소 상세, 설명 입력 |
| `Badge` | `src/components/ui/Badge.tsx` | 주문 상태 표시 |
| `Card` | `src/components/ui/Card.tsx` | 상품 카드, 주문 카드 |
| `Modal` | `src/components/ui/Modal.tsx` | 확인 대화상자 |
| `Spinner` | `src/components/ui/Spinner.tsx` | 로딩 상태 |
| `Header` | `src/components/layout/Header.tsx` | 페이지 상단 헤더 |
| `Container` | `src/components/layout/Container.tsx` | 최대 너비 래퍼 |
| `MobileNav` | `src/components/layout/MobileNav.tsx` | 하단 네비게이션 (어드민) |
| `PageTitle` | `src/components/layout/PageTitle.tsx` | 페이지 제목 영역 |

---

## 4. 컴포넌트 Props 인터페이스 (TypeScript)

### Button

```typescript
// src/components/ui/Button.tsx
import { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'
type ButtonSize = 'sm' | 'md' | 'lg' | 'full'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
  children: ReactNode
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-white hover:bg-primary-hover active:scale-[0.98] disabled:bg-gray-300',
  secondary:
    'bg-gray-100 text-gray-900 hover:bg-gray-200 active:scale-[0.98] disabled:bg-gray-50 disabled:text-gray-300',
  danger:
    'bg-danger text-white hover:bg-red-700 active:scale-[0.98] disabled:bg-gray-300',
  ghost:
    'bg-transparent text-gray-700 hover:bg-gray-100 active:scale-[0.98] disabled:text-gray-300',
  outline:
    'bg-transparent border border-gray-300 text-gray-700 hover:border-gray-400 hover:bg-gray-50 active:scale-[0.98] disabled:text-gray-300',
}

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm rounded-button',
  md: 'h-11 px-4 text-sm rounded-button min-h-[44px]',
  lg: 'h-12 px-6 text-base rounded-button min-h-[44px]',
  full: 'h-12 w-full px-4 text-base rounded-button min-h-[44px]',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  leftIcon,
  rightIcon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-semibold',
        'transition-all duration-150 ease-in-out',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        'disabled:cursor-not-allowed disabled:pointer-events-none',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <Spinner size="sm" className="text-current" />
      ) : (
        leftIcon
      )}
      {children}
      {!loading && rightIcon}
    </button>
  )
}
```

### Input

```typescript
// src/components/ui/Input.tsx
import { InputHTMLAttributes, forwardRef, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  leftAddon?: ReactNode
  rightAddon?: ReactNode
  required?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, leftAddon, rightAddon, required, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
            {label}
            {required && <span className="ml-1 text-danger">*</span>}
          </label>
        )}
        <div className="relative flex items-center">
          {leftAddon && (
            <span className="absolute left-3 text-gray-400">{leftAddon}</span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full rounded-input border bg-white px-3 py-2.5 text-sm text-gray-900',
              'min-h-[44px] placeholder:text-gray-400',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent',
              'disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed',
              error
                ? 'border-danger focus:ring-danger focus:border-danger'
                : 'border-border hover:border-gray-400',
              leftAddon && 'pl-10',
              rightAddon && 'pr-10',
              className,
            )}
            aria-invalid={!!error}
            aria-describedby={error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined}
            {...props}
          />
          {rightAddon && (
            <span className="absolute right-3 text-gray-400">{rightAddon}</span>
          )}
        </div>
        {error && (
          <p id={`${inputId}-error`} className="text-xs text-danger" role="alert">
            {error}
          </p>
        )}
        {!error && hint && (
          <p id={`${inputId}-hint`} className="text-xs text-gray-500">
            {hint}
          </p>
        )}
      </div>
    )
  },
)
Input.displayName = 'Input'
```

### Textarea

```typescript
// src/components/ui/Textarea.tsx
import { TextareaHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  hint?: string
  required?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, required, className, id, ...props }, ref) => {
    const textareaId = id ?? label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={textareaId} className="text-sm font-medium text-gray-700">
            {label}
            {required && <span className="ml-1 text-danger">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            'w-full rounded-input border bg-white px-3 py-2.5 text-sm text-gray-900',
            'resize-none placeholder:text-gray-400',
            'transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent',
            'disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed',
            error
              ? 'border-danger focus:ring-danger focus:border-danger'
              : 'border-border hover:border-gray-400',
            className,
          )}
          aria-invalid={!!error}
          {...props}
        />
        {error && (
          <p className="text-xs text-danger" role="alert">{error}</p>
        )}
        {!error && hint && (
          <p className="text-xs text-gray-500">{hint}</p>
        )}
      </div>
    )
  },
)
Textarea.displayName = 'Textarea'
```

### Badge

```typescript
// src/components/ui/Badge.tsx
import { cn } from '@/lib/utils'

type OrderStatus = 'pending' | 'paid' | 'shipped' | 'done'
type BadgeVariant = OrderStatus | 'default' | 'outline'

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-gray-100 text-gray-700',
  outline: 'border border-gray-300 text-gray-600 bg-transparent',
  pending: 'bg-yellow-100 text-yellow-800',
  paid: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  done: 'bg-green-100 text-green-800',
}

const statusLabel: Record<OrderStatus, string> = {
  pending: '결제대기',
  paid: '결제완료',
  shipped: '배송중',
  done: '배송완료',
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-badge px-2.5 py-0.5 text-xs font-medium',
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}

// 주문 상태 뱃지 전용 편의 컴포넌트
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant={status}>
      {statusLabel[status]}
    </Badge>
  )
}
```

### Card

```typescript
// src/components/ui/Card.tsx
import { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  hover?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  as?: 'div' | 'article' | 'li'
}

interface CardImageProps {
  src: string
  alt: string
  aspectRatio?: 'square' | '4/3' | '16/9'
}

interface CardBodyProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
}

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
}

const aspectStyles = {
  square: 'aspect-square',
  '4/3': 'aspect-[4/3]',
  '16/9': 'aspect-video',
}

export function Card({
  children,
  hover = false,
  padding = 'none',
  as: Tag = 'div',
  className,
  ...props
}: CardProps) {
  return (
    <Tag
      className={cn(
        'bg-surface rounded-card shadow-card overflow-hidden',
        hover && 'transition-shadow duration-200 hover:shadow-card-hover cursor-pointer',
        paddingStyles[padding],
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  )
}

Card.Image = function CardImage({ src, alt, aspectRatio = 'square' }: CardImageProps) {
  return (
    <div className={cn('w-full overflow-hidden bg-gray-100', aspectStyles[aspectRatio])}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        loading="lazy"
      />
    </div>
  )
}

Card.Body = function CardBody({ children, className, ...props }: CardBodyProps) {
  return (
    <div className={cn('p-3', className)} {...props}>
      {children}
    </div>
  )
}
```

### Modal

```typescript
// src/components/ui/Modal.tsx
'use client'

import { useEffect, useRef, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'
import { Button } from './Button'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  children?: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md'
}

interface ConfirmModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  confirmVariant?: 'primary' | 'danger'
  loading?: boolean
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: ModalProps) {
  const backdropRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (open) document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      onClick={(e) => e.target === backdropRef.current && onClose()}
      role="dialog"
      aria-modal
      aria-labelledby={title ? 'modal-title' : undefined}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 animate-fade-in" />

      {/* Panel */}
      <div
        className={cn(
          'relative bg-white w-full animate-slide-up',
          'rounded-t-2xl sm:rounded-2xl shadow-modal',
          size === 'sm' ? 'sm:max-w-sm' : 'sm:max-w-md',
          'max-h-[90vh] flex flex-col',
        )}
      >
        {(title || description) && (
          <div className="px-5 pt-5 pb-4 border-b border-border">
            {title && (
              <h2 id="modal-title" className="text-base font-semibold text-gray-900">
                {title}
              </h2>
            )}
            {description && (
              <p className="mt-1 text-sm text-gray-500">{description}</p>
            )}
          </div>
        )}

        {children && (
          <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        )}

        {footer && (
          <div className="px-5 pb-5 pt-3 border-t border-border">{footer}</div>
        )}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = '확인',
  cancelLabel = '취소',
  confirmVariant = 'primary',
  loading = false,
}: ConfirmModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <div className="flex gap-2">
          <Button variant="secondary" size="full" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariant}
            size="full"
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </div>
      }
    />
  )
}
```

### Spinner

```typescript
// src/components/ui/Spinner.tsx
import { cn } from '@/lib/utils'

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const sizeStyles = {
  sm: 'w-4 h-4 border-2',
  md: 'w-6 h-6 border-2',
  lg: 'w-8 h-8 border-[3px]',
}

export function Spinner({ size = 'md', className }: SpinnerProps) {
  return (
    <div
      role="status"
      aria-label="로딩 중"
      className={cn(
        'animate-spin rounded-full border-current border-t-transparent',
        sizeStyles[size],
        className,
      )}
    />
  )
}
```

---

## 5. 레이아웃 컴포넌트

### Container

```typescript
// src/components/layout/Container.tsx
import { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** 페이지 전체 높이 (min-h-screen) */
  fullHeight?: boolean
}

export function Container({ children, fullHeight = false, className, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full max-w-mobile bg-white',
        fullHeight && 'min-h-screen',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}
```

### Header

```typescript
// src/components/layout/Header.tsx
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface HeaderProps {
  title?: string
  /** 좌측 영역 (뒤로가기 버튼 등) */
  left?: ReactNode
  /** 우측 영역 (아이콘 버튼 등) */
  right?: ReactNode
  /** 고정 헤더 여부 */
  sticky?: boolean
  /** 하단 구분선 */
  border?: boolean
}

export function Header({
  title,
  left,
  right,
  sticky = true,
  border = true,
}: HeaderProps) {
  return (
    <header
      className={cn(
        'bg-white z-40 h-14 flex items-center px-4 gap-3',
        sticky && 'sticky top-0',
        border && 'border-b border-border',
      )}
    >
      {/* 좌측 */}
      <div className="flex items-center w-10">
        {left}
      </div>

      {/* 타이틀 */}
      {title && (
        <h1 className="flex-1 text-center text-base font-semibold text-gray-900 truncate">
          {title}
        </h1>
      )}

      {/* 우측 */}
      <div className="flex items-center justify-end w-10">
        {right}
      </div>
    </header>
  )
}

/** 뒤로가기 버튼 */
export function BackButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2 text-gray-700 hover:text-gray-900"
      aria-label="뒤로가기"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>
  )
}
```

### MobileNav (어드민 하단 탭바)

```typescript
// src/components/layout/MobileNav.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
  activeIcon?: React.ReactNode
}

interface MobileNavProps {
  items: NavItem[]
}

export function MobileNav({ items }: MobileNavProps) {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-mobile bg-white border-t border-border z-50">
      <ul className="flex items-stretch h-16 safe-area-bottom" role="tablist">
        {items.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <li key={item.href} className="flex-1" role="presentation">
              <Link
                href={item.href}
                role="tab"
                aria-selected={isActive}
                className={cn(
                  'flex flex-col items-center justify-center h-full gap-1 text-xs font-medium transition-colors',
                  'min-h-[44px]',
                  isActive ? 'text-primary' : 'text-gray-400 hover:text-gray-600',
                )}
              >
                <span className="w-6 h-6 flex items-center justify-center">
                  {isActive && item.activeIcon ? item.activeIcon : item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/** 어드민 기본 탭 설정 */
export const adminNavItems: NavItem[] = [
  {
    href: '/admin/products',
    label: '상품',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
    ),
  },
  {
    href: '/admin/orders',
    label: '주문',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1" ry="1"/><path d="M9 12h6M9 16h4"/></svg>
    ),
  },
]
```

### PageTitle

```typescript
// src/components/layout/PageTitle.tsx
import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface PageTitleProps {
  title: string
  subtitle?: string
  action?: ReactNode
  className?: string
}

export function PageTitle({ title, subtitle, action, className }: PageTitleProps) {
  return (
    <div className={cn('flex items-start justify-between px-4 py-4 gap-3', className)}>
      <div>
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  )
}
```

---

## 6. 컴포넌트 사용 예시 코드

### 상품 목록 카드 그리드

```tsx
// 구매자 홈 — 상품 목록
import { Card } from '@/components/ui/Card'
import { Container } from '@/components/layout/Container'
import { Header } from '@/components/layout/Header'

export default function HomePage() {
  return (
    <Container fullHeight>
      <Header title="라이트몰" />
      <main className="px-4 py-4">
        <ul className="grid grid-cols-2 gap-3">
          {products.map((product) => (
            <li key={product.id}>
              <Card as="article" hover>
                <Card.Image src={product.image_url} alt={product.name} />
                <Card.Body>
                  <p className="text-sm font-medium text-gray-900 line-clamp-2">
                    {product.name}
                  </p>
                  <p className="mt-1 text-price">
                    {product.price.toLocaleString()}원
                  </p>
                </Card.Body>
              </Card>
            </li>
          ))}
        </ul>
      </main>
    </Container>
  )
}
```

### 주문 폼

```tsx
// 주문자 정보 입력 폼
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Button } from '@/components/ui/Button'

export function OrderForm({ onSubmit, loading }: { onSubmit: () => void, loading: boolean }) {
  return (
    <form onSubmit={onSubmit} className="px-4 py-5 flex flex-col gap-5">
      <Input
        label="주문자 이름"
        name="buyer_name"
        placeholder="홍길동"
        required
        autoComplete="name"
      />
      <Input
        label="연락처"
        name="buyer_phone"
        type="tel"
        placeholder="010-0000-0000"
        required
        autoComplete="tel"
        hint="하이픈(-) 없이 입력 가능합니다"
      />
      <Input
        label="주소"
        name="address"
        placeholder="도로명 주소를 입력해주세요"
        required
        rightAddon={<SearchIcon />}
      />
      <Textarea
        label="상세 주소"
        name="address_detail"
        placeholder="동/호수, 건물명 등"
        rows={2}
      />
      <Button
        type="submit"
        size="full"
        loading={loading}
        className="mt-2"
      >
        결제하기
      </Button>
    </form>
  )
}
```

### 주문 상태 목록 (어드민)

```tsx
// 어드민 주문 목록 아이템
import { Badge, OrderStatusBadge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'

export function OrderListItem({ order }: { order: Order }) {
  return (
    <Card padding="md" hover>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">
            {order.buyer_name}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">{order.buyer_phone}</p>
          <p className="mt-1 text-sm text-gray-700">
            {order.total_amount.toLocaleString()}원
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-2 text-xs text-gray-400">
        {new Date(order.created_at).toLocaleDateString('ko-KR')}
      </p>
    </Card>
  )
}
```

### 삭제 확인 모달

```tsx
// 상품 삭제 확인
import { ConfirmModal } from '@/components/ui/Modal'
import { useState } from 'react'

export function DeleteProductButton({ productId }: { productId: string }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleConfirm = async () => {
    setLoading(true)
    await deleteProduct(productId)
    setLoading(false)
    setOpen(false)
  }

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        삭제
      </Button>
      <ConfirmModal
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirm}
        title="상품을 삭제할까요?"
        description="삭제된 상품은 복구할 수 없습니다."
        confirmLabel="삭제"
        confirmVariant="danger"
        loading={loading}
      />
    </>
  )
}
```

### 버튼 상태 변형 전체 예시

```tsx
// 버튼 갤러리
<div className="flex flex-col gap-3 p-4">
  <Button variant="primary" size="full">주문하기</Button>
  <Button variant="secondary" size="full">취소</Button>
  <Button variant="danger" size="full">삭제</Button>
  <Button variant="outline" size="full">수정</Button>
  <Button variant="ghost" size="md">더보기</Button>
  <Button variant="primary" size="full" loading>처리 중...</Button>
  <Button variant="primary" size="full" disabled>비활성</Button>
  <Button variant="primary" size="sm">소형</Button>
  <Button variant="primary" size="lg">대형</Button>
</div>
```

---

## 7. 유틸리티 함수

```typescript
// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Tailwind 클래스 병합 유틸리티 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** 원화 포맷 */
export function formatKRW(amount: number): string {
  return amount.toLocaleString('ko-KR') + '원'
}

/** 전화번호 포맷 (01012345678 → 010-1234-5678) */
export function formatPhone(phone: string): string {
  return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3')
}
```

패키지 설치:

```bash
npm install clsx tailwind-merge
```

---

## 8. 폴더 구조

```
src/
├── app/
│   ├── (buyer)/          # 구매자 라우트 그룹
│   │   ├── page.tsx      # /  상품 목록
│   │   ├── product/[id]/
│   │   ├── order/
│   │   └── payment/
│   └── admin/            # 어드민 라우트 그룹
│       ├── products/
│       └── orders/
├── components/
│   ├── ui/               # 아토믹 UI 컴포넌트
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Textarea.tsx
│   │   ├── Badge.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   └── Spinner.tsx
│   └── layout/           # 레이아웃 컴포넌트
│       ├── Container.tsx
│       ├── Header.tsx
│       ├── MobileNav.tsx
│       └── PageTitle.tsx
└── lib/
    └── utils.ts
```

---

## 9. 접근성 & 모바일 체크리스트

- [ ] 모든 인터랙티브 요소 `min-h-[44px]` 보장
- [ ] `focus-visible` 스타일 모든 인터랙티브 요소 적용
- [ ] `aria-label` / `aria-labelledby` 모달, 버튼에 적용
- [ ] 색상 대비 WCAG AA 기준 (4.5:1) 충족
- [ ] `role="alert"` 에러 메시지에 적용
- [ ] 이미지 `alt` 텍스트 필수
- [ ] 로딩 상태 `aria-busy` 또는 Spinner `role="status"` 적용
