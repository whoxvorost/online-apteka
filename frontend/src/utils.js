export const formatPrice = (value) => `${Number(value).toFixed(2)} ₴`

export const formatDate = (value) => new Date(value).toLocaleDateString('uk-UA')

export const formatDateTime = (value) =>
  new Date(value).toLocaleString('uk-UA', { dateStyle: 'short', timeStyle: 'short' })

export const CATEGORY_LABELS = {
  regular: 'Звичайний',
  social: 'Соціальний',
  premium: 'Преміум',
}
