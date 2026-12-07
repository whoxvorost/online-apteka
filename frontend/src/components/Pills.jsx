import { cn } from '@/lib/utils'

export const pillClass = (active) =>
  cn(
    'inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors',
    active ? 'border-teal bg-teal text-white shadow-sm' : 'border-border bg-card text-muted-foreground hover:border-teal/50 hover:text-teal-dark',
  )

export default function Pills({ options, value, onChange }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2">
      {options.map(([key, label]) => (
        <button key={key} type="button" className={pillClass(value === key)} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  )
}
