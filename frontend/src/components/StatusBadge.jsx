import { cn } from '@/lib/utils'
import { STATUS_STYLES } from '../utils'

export default function StatusBadge({ status, label }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', STATUS_STYLES[status])}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}
