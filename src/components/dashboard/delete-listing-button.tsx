'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { deleteListing } from '@/app/(frontend)/dashboard/actions'

export function DeleteListingButton({ id, title }: { id: number; title: string }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onDelete() {
    const ok = window.confirm(`Delete "${title}"? This cannot be undone.`)
    if (!ok) return

    setBusy(true)
    setError(null)
    const res = await deleteListing(id)

    if (!res.ok) {
      setError(res.error)
      setBusy(false)
      return
    }

    router.refresh()
  }

  return (
    <>
      <Button size="sm" variant="destructive" onClick={onDelete} disabled={busy}>
        {busy ? 'Deleting...' : 'Delete'}
      </Button>
      {error && <span className="text-sm text-destructive">{error}</span>}
    </>
  )
}
