import { Badge } from '@/components/ui/badge'

type Status = 'pending' | 'approved' | 'rejected'

const STYLES: Record<Status, { label: string; className: string }> = {
  pending: {
    label: 'Pending',
    className: 'border-amber-300 bg-amber-50 text-amber-800',
  },
  approved: {
    label: 'Approved',
    className: 'border-green-300 bg-green-50 text-green-800',
  },
  rejected: {
    label: 'Rejected',
    className: 'border-red-300 bg-red-50 text-red-800',
  },
}

export function StatusBadge({ status }: { status: Status }) {
  const style = STYLES[status] ?? STYLES.pending
  return (
    <Badge variant="outline" className={style.className}>
      {style.label}
    </Badge>
  )
}
