import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api, { errorMessage } from '../../api/client'
import StatusBadge from '../../components/StatusBadge'
import { useShop } from '../../context/ShopContext'
import { formatDateTime, formatPrice } from '../../utils'

export function OrderDetails({ order }) {
  return (
    <>
      <table className="table table-sm">
        <tbody>
          {order.items.map((item) => (
            <tr key={item.product_id}>
              <td>{item.product_name}</td>
              <td className="text-end">
                {item.quantity} × {formatPrice(item.unit_price)}
              </td>
              <td className="text-end" style={{ width: 110 }}>
                {formatPrice(item.line_total)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="row small">
        <div className="col-md-6">
          <div>
            {order.delivery_type_display}: {order.pharmacy.name} ({order.pharmacy.city}, {order.pharmacy.address})
          </div>
          {order.address && <div>Адреса: {order.address}</div>}
          <div>
            Оплата: {order.payment_method_display} {order.is_paid ? '✔ оплачено' : '— не оплачено'}
          </div>
          {order.prescription_number && <div>Рецепт №{order.prescription_number}</div>}
        </div>
        <div className="col-md-6 text-md-end">
          <div>Товари: {formatPrice(order.subtotal)}</div>
          {Number(order.discount) > 0 && <div>Знижка: −{formatPrice(order.discount)}</div>}
          <div>Доставка: {formatPrice(order.delivery_cost)}</div>
          {Number(order.bonus_used) > 0 && <div>Бонусами: −{formatPrice(order.bonus_used)}</div>}
          <div className="fw-bold fs-6">Разом: {formatPrice(order.total)}</div>
        </div>
      </div>
    </>
  )
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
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
    navigate('/cart')
  }

  const cancel = async (order) => {
    if (!confirm(`Скасувати замовлення #${order.id}?`)) return
    try {
      await api.post(`/orders/${order.id}/cancel/`)
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <>
      {location.state?.created && (
        <div className="alert alert-success">Замовлення #{location.state.created} оформлено! Статус можна відстежувати тут.</div>
      )}
      {error && <div className="alert alert-danger">{error}</div>}
      {orders.length === 0 && <p className="text-muted">Замовлень ще немає.</p>}
      {orders.map((order) => (
        <div className="card mb-3" key={order.id}>
          <div className="card-header d-flex justify-content-between align-items-center">
            <div>
              <strong>Замовлення #{order.id}</strong>
              <span className="text-muted small ms-2">{formatDateTime(order.created_at)}</span>
            </div>
            <StatusBadge status={order.status} label={order.status_display} />
          </div>
          <div className="card-body">
            <OrderDetails order={order} />
            <div className="mt-3 d-flex gap-2">
              <button className="btn btn-outline-success btn-sm" onClick={() => repeat(order)}>
                Повторити замовлення
              </button>
              {['new', 'confirmed'].includes(order.status) && (
                <button className="btn btn-outline-danger btn-sm" onClick={() => cancel(order)}>
                  Скасувати
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </>
  )
}
