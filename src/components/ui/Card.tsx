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
      {...(props as HTMLAttributes<HTMLElement>)}
    >
      {children}
    </Tag>
  )
}

Card.Image = function CardImage({
  src,
  alt,
  aspectRatio = 'square',
}: CardImageProps) {
  return (
    <div className={cn('w-full overflow-hidden bg-gray-100', aspectStyles[aspectRatio])}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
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
