import { BellRing, PackageSearch } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import api from '../../api/client'
import EmptyState from '../../components/EmptyState'
import { formatDate } from '../../utils'

export default function SubscriptionsPage() {
  const [items, setItems] = useState([])

  const load = () => api.get('/stock-subscriptions/').then(({ data }) => setItems(data))

  useEffect(() => {
    load()
  }, [])

  const remove = (item) => api.delete(`/stock-subscriptions/${item.id}/`).then(load)

  if (items.length === 0) {
    return (
      <EmptyState
        icon={PackageSearch}
        title="Ви нічого не очікуєте"
        description="На сторінці товару, якого немає в наявності, натисніть «Повідомити про наявність»."
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4">
          <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <BellRing className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <Link to={`/products/${item.product}`} className="font-semibold hover:text-teal-dark">
              {item.product_name}
            </Link>
            <div className="text-sm text-muted-foreground">
              {item.pharmacy_name || 'Будь-яка аптека'}, підписка з {formatDate(item.created_at)}
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => remove(item)}>
            Відписатися
          </Button>
        </div>
      ))}
    </div>
  )
}
