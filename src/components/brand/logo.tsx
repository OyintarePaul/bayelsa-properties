import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={cn('h-9 w-9', className)}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="10" fill="#0e5e3f" />
      <path d="M20 9 L31 18 V30 H9 V18 Z" fill="#ffffff" />
      <rect x="17" y="22" width="6" height="8" rx="1" fill="#0e5e3f" />
      <path
        d="M8 34 Q12 32 16 34 T24 34 T32 34"
        fill="none"
        stroke="#e0a526"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Logo({
  className,
  showText = true,
}: {
  className?: string
  showText?: boolean
}) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark />
      {showText && (
        <span className="font-heading text-lg font-extrabold tracking-tight text-primary">
          Bayelsa Homes
        </span>
      )}
    </span>
  )
}
