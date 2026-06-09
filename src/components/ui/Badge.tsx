import { cn } from '@/lib/utils'
import type { OrderStatus } from '@/types'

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
  cancelled: 'bg-red-100 text-red-700',
}

const statusLabel: Record<OrderStatus, string> = {
  pending: '결제대기',
  paid: '결제완료',
  shipped: '배송중',
  done: '배송완료',
  cancelled: '취소됨',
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

/** Convenience component that renders a status badge with the Korean label */
export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge variant={status}>{statusLabel[status]}</Badge>
}
