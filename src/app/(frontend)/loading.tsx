import { Loader2 } from 'lucide-react'

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-muted-foreground"
    >
      <Loader2 className="size-8 animate-spin text-primary" />
      <p className="text-sm">Loading...</p>
      <span className="sr-only">Loading</span>
    </div>
  )
}
