import { ClipboardList, PartyPopper, RotateCcw, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import api, { errorMessage } from '../../api/client'
import ConfirmButton from '../../components/ConfirmButton'
import EmptyState from '../../components/EmptyState'
import Hint from '../../components/Hint'
import OrderCard from '../../components/OrderCard'
import { useShop } from '../../context/ShopContext'

export default function OrdersPage() {
  const [orders, setOrders] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()
  const { setCartCount } = useShop()

  const load = () => api.get('/orders/').then(({ data }) => setOrders(data.results))

  useEffect(() => {
    load()
  }, [])

  const repeat = async (order) => {
    const { data } = await api.post(`/orders/${order.id}/repeat/`)
    setCartCount(data.count)
    toast.success('Товари додано в кошик')
    navigate('/cart')
  }

  const cancel = async (order) => {
    try {
      await api.post(`/orders/${order.id}/cancel/`)
      toast.success(`Замовлення #${order.id} скасовано`)
      load()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  if (!orders) return null

  return (
    <div className="space-y-4">
      {location.state?.created && (
        <div className="flex items-center gap-3 rounded-2xl bg-teal p-4 text-white shadow-lg shadow-teal/25">
          <PartyPopper className="size-6" />
          Замовлення #{location.state.created} оформлено! Статус оновлюватиметься тут і в сповіщеннях.
        </div>
      )}
      {orders.length === 0 && (
        <EmptyState icon={ClipboardList} title="Замовлень ще немає" description="Оформлені замовлення та їх статуси з'являться тут.">
          <Button asChild>
            <Link to="/">До каталогу</Link>
          </Button>
        </EmptyState>
      )}
      {orders.map((order) => (
        <OrderCard key={order.id} order={order}>
          <Hint text="Додасть ті самі товари в кошик з актуальними цінами">
            <Button variant="outline" onClick={() => repeat(order)}>
              <RotateCcw /> Повторити замовлення
            </Button>
          </Hint>
          {['new', 'confirmed'].includes(order.status) && (
            <ConfirmButton
              variant="destructive"
              title={`Скасувати замовлення #${order.id}?`}
              description="Товари повернуться в аптеку, а списані бонуси — на ваш рахунок."
              confirmLabel="Скасувати"
              onConfirm={() => cancel(order)}
            >
              <X /> Скасувати
            </ConfirmButton>
          )}
        </OrderCard>
      ))}
    </div>
  )
}
