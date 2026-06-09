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
