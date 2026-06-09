import { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface HeaderProps {
  title?: string
  /** Left slot — back button, logo, etc. */
  left?: ReactNode
  /** Right slot — icon buttons, etc. */
  right?: ReactNode
  /** Stick to top of viewport */
  sticky?: boolean
  /** Show bottom border */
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
      {/* Left slot */}
      <div className="flex items-center w-10">{left}</div>

      {/* Title */}
      {title && (
        <h1 className="flex-1 text-center text-base font-semibold text-gray-900 truncate">
          {title}
        </h1>
      )}

      {/* Right slot */}
      <div className="flex items-center justify-end w-10">{right}</div>
    </header>
  )
}

/** Standalone back-chevron button for use in Header's left slot */
export function BackButton({ onClick }: { onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-[44px] min-w-[44px] flex items-center justify-center -ml-2 text-gray-700 hover:text-gray-900"
      aria-label="뒤로가기"
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>
  )
}
