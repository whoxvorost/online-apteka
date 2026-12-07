export const formatPrice = (value) => `${Number(value).toFixed(2)} ₴`

export const formatDate = (value) => new Date(value).toLocaleDateString('uk-UA')

export const formatDateTime = (value) =>
  new Date(value).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' })

export const CATEGORY_LABELS = {
  regular: 'Звичайний',
  social: 'Соціальний',
  premium: 'Преміум',
}

export const STATUS_COLORS = {
  new: 'primary',
  confirmed: 'info',
  ready_for_pickup: 'warning',
  shipped: 'warning',
  completed: 'success',
  cancelled: 'secondary',
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
}

export const ACTION_LABELS = {
  confirm: 'Підтвердити',
  mark_ready: 'Готове до видачі',
  ship: 'Передати кур\'єру',
  complete: 'Виконано',
  cancel: 'Скасувати',
}
