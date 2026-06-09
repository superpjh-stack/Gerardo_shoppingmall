import { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** Apply min-h-screen to fill viewport height */
  fullHeight?: boolean
}

export function Container({
  children,
  fullHeight = false,
  className,
  ...props
}: ContainerProps) {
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
