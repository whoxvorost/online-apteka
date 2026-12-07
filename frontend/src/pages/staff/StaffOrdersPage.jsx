import { ClipboardList, Phone, UserRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import api, { errorMessage } from '../../api/client'
import ConfirmButton from '../../components/ConfirmButton'
import EmptyState from '../../components/EmptyState'
import OrderCard from '../../components/OrderCard'
import PageHeader from '../../components/PageHeader'
import Pills from '../../components/Pills'
import { ACTION_LABELS } from '../../utils'

const STATUSES = [
  ['new', 'Нові'],
  ['confirmed', 'Підтверджені'],
  ['ready_for_pickup', 'Готові до видачі'],
  ['shipped', 'У доставці'],
  ['completed', 'Виконані'],
  ['cancelled', 'Скасовані'],
  ['', 'Усі'],
]

export default function StaffOrdersPage() {
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('new')

  const load = () =>
    api.get('/staff/orders/', { params: { status: status || undefined, page_size: 50 } }).then(({ data }) => setOrders(data.results))

  useEffect(() => {
    load()
  }, [status])

  const run = async (order, action) => {
    try {
      await api.post(`/staff/orders/${order.id}/transition/`, { action })
      toast.success(`#${order.id}: ${ACTION_LABELS[action].toLowerCase()}`)
      load()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <>
      <PageHeader icon={ClipboardList} title="Обробка замовлень" subtitle="Доступні лише дозволені для поточного статусу дії" />
      <Pills options={STATUSES} value={status} onChange={setStatus} />
      {orders.length === 0 && <EmptyState icon={ClipboardList} title="Замовлень немає" description="У цьому статусі зараз порожньо." />}
      <div className="space-y-4">
        {orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            title={
              <span className="flex items-center gap-3 text-sm">
                <span className="flex items-center gap-1">
                  <UserRound className="size-3.5" /> {order.customer.name}
                </span>
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Phone className="size-3.5" /> {order.customer.phone || order.customer.email}
                </span>
              </span>
            }
          >
            {order.available_actions.map((action) =>
              action === 'cancel' ? (
                <ConfirmButton
                  key={action}
                  variant="destructive"
                  title={`Скасувати замовлення #${order.id}?`}
                  description="Товар повернеться на склад, бонуси — клієнту."
                  confirmLabel="Скасувати"
                  onConfirm={() => run(order, action)}
                >
                  <X /> {ACTION_LABELS[action]}
                </ConfirmButton>
              ) : (
                <Button key={action} onClick={() => run(order, action)}>
                  {ACTION_LABELS[action]}
                </Button>
              ),
            )}
          </OrderCard>
        ))}
      </div>
    </>
  )
}
