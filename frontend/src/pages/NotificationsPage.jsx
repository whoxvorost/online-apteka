import { Bell, CheckCheck, Clock, FileText, Gift, Package, PackageCheck, Tag } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import api from '../api/client'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import { useShop } from '../context/ShopContext'
import { formatDateTime } from '../utils'

const KINDS = {
  order: [Package, 'bg-teal/15 text-teal-dark'],
  bonus: [Gift, 'bg-amber/20 text-amber-800'],
  stock: [PackageCheck, 'bg-emerald-100 text-emerald-700'],
  promotion: [Tag, 'bg-rose-100 text-rose-700'],
  reminder: [Clock, 'bg-sky-100 text-sky-700'],
  prescription: [FileText, 'bg-violet-100 text-violet-700'],
}

export default function NotificationsPage() {
  const [items, setItems] = useState([])
  const { refreshCounters } = useShop()

  const load = () => api.get('/notifications/', { params: { page_size: 50 } }).then(({ data }) => setItems(data.results))

  useEffect(() => {
    load()
  }, [])

  const markRead = async (item) => {
    if (item.is_read) return
    await api.post(`/notifications/${item.id}/read/`)
    load()
    refreshCounters()
  }

  const readAll = async () => {
    await api.post('/notifications/read-all/')
    load()
    refreshCounters()
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader icon={Bell} title="Сповіщення" subtitle="Натисніть на непрочитане, щоб позначити його">
        {items.some((item) => !item.is_read) && (
          <Button variant="outline" onClick={readAll}>
            <CheckCheck /> Прочитати всі
          </Button>
        )}
      </PageHeader>
      {items.length === 0 && (
        <EmptyState icon={Bell} title="Сповіщень немає" description="Тут з'являться статуси замовлень, бонуси, акції та нагадування." />
      )}
      <div className="space-y-2">
        {items.map((item, i) => {
          const [Icon, style] = KINDS[item.kind] || KINDS.order
          return (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => markRead(item)}
              className={cn(
                'flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors',
                item.is_read ? 'border-border bg-card' : 'border-teal/40 bg-ice/50 hover:bg-ice',
              )}
            >
              <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl', style)}>
                <Icon className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-3">
                  <span className="font-semibold">{item.title}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatDateTime(item.created_at)}</span>
                </span>
                <span className="block text-sm text-muted-foreground">{item.message}</span>
              </span>
              {!item.is_read && <span className="mt-2 size-2.5 shrink-0 rounded-full bg-teal" />}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
