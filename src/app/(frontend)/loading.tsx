import { Loader2 } from 'lucide-react'
import { LogoMark } from '@/components/brand/logo'

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-muted-foreground"
    >
      <LogoMark className="size-14 animate-pulse" />
      <div className="flex items-center gap-2 text-sm font-medium">
        <Loader2 className="size-4 animate-spin text-primary" />
        Loading...
      </div>
      <span className="sr-only">Loading</span>
    </div>
  )
}
