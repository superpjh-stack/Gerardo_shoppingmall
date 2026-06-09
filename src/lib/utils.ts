import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { OrderStatus } from '@/types'

// ------------------------------------------------------------
// Tailwind class merger
// ------------------------------------------------------------

/** Merge Tailwind CSS classes without conflicts */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ------------------------------------------------------------
// Currency / number formatting
// ------------------------------------------------------------

/** Format a KRW amount: 29000 → "29,000원" */
export function formatKRW(amount: number): string {
  return amount.toLocaleString('ko-KR') + '원'
}

/** Format a number with thousands separators: 29000 → "29,000" */
export function formatNumber(value: number): string {
  return value.toLocaleString('ko-KR')
}

// ------------------------------------------------------------
// Phone number formatting
// ------------------------------------------------------------

/**
 * Format a phone number string.
 * Accepts digits-only or already-hyphenated input.
 * "01012345678" → "010-1234-5678"
 */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 11) {
    return digits.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3')
  }
  if (digits.length === 10) {
    return digits.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')
  }
  return phone
}

// ------------------------------------------------------------
// Date formatting
// ------------------------------------------------------------

/**
 * Format an ISO 8601 date string to a Korean-locale display string.
 * "2024-01-15T10:30:00Z" → "2024. 1. 15."
 */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('ko-KR')
}

/**
 * Format an ISO 8601 date string to date + time.
 * "2024-01-15T10:30:00Z" → "2024. 1. 15. 오전 10:30"
 */
export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// ------------------------------------------------------------
// Order status helpers
// ------------------------------------------------------------

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: '결제대기',
  paid: '결제완료',
  shipped: '배송중',
  done: '배송완료',
  cancelled: '취소됨',
}

/** Return a Korean label for an order status */
export function getStatusLabel(status: OrderStatus): string {
  return STATUS_LABELS[status] ?? status
}

// ------------------------------------------------------------
// Validation helpers
// ------------------------------------------------------------

/** Simple Korean phone number validation */
export function isValidPhone(phone: string): boolean {
  return /^(010|011|016|017|018|019)-?\d{3,4}-?\d{4}$/.test(phone)
}

/** Check that a string is not blank */
export function isNotEmpty(value: string): boolean {
  return value.trim().length > 0
}
