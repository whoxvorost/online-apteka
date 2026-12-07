export const formatPrice = (value) => `${Number(value).toFixed(2)} ₴`

export const formatDate = (value) => new Date(value).toLocaleDateString('uk-UA')

export const formatDateTime = (value) =>
  new Date(value).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' })

export const CATEGORY_LABELS = {
  regular: 'Звичайний',
  social: 'Соціальний',
  premium: 'Преміум',
}

export const STATUS_STYLES = {
  new: 'bg-teal/15 text-teal-dark',
  confirmed: 'bg-sky-100 text-sky-800',
  ready_for_pickup: 'bg-amber/20 text-amber-800',
  shipped: 'bg-amber/20 text-amber-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-muted text-muted-foreground',
  pending: 'bg-amber/20 text-amber-800',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-700',
}

export const ACTION_LABELS = {
  confirm: 'Підтвердити',
  mark_ready: 'Готове до видачі',
  ship: 'Передати кур\'єру',
  complete: 'Виконано',
  cancel: 'Скасувати',
}
