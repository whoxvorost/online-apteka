import { useEffect, useState } from 'react'
import api, { errorMessage } from '../../api/client'
import StatusBadge from '../../components/StatusBadge'
import { ACTION_LABELS, formatDateTime } from '../../utils'
import { OrderDetails } from '../account/OrdersPage'

const STATUSES = [
  ['', 'Усі'],
  ['new', 'Нові'],
  ['confirmed', 'Підтверджені'],
  ['ready_for_pickup', 'Готові до видачі'],
  ['shipped', 'У доставці'],
  ['completed', 'Виконані'],
  ['cancelled', 'Скасовані'],
]

export default function StaffOrdersPage() {
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('new')
  const [error, setError] = useState('')

  const load = () =>
    api.get('/staff/orders/', { params: { status: status || undefined, page_size: 50 } }).then(({ data }) => setOrders(data.results))

  useEffect(() => {
    load()
  }, [status])

  const run = async (order, action) => {
    if (action === 'cancel' && !confirm(`Скасувати замовлення #${order.id}? Товар повернеться на склад.`)) return
    setError('')
    try {
      await api.post(`/staff/orders/${order.id}/transition/`, { action })
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="container">
      <h2 className="mb-3">Обробка замовлень</h2>
      <ul className="nav nav-pills mb-3">
        {STATUSES.map(([value, label]) => (
          <li className="nav-item" key={value}>
            <button className={`nav-link ${status === value ? 'active' : ''}`} onClick={() => setStatus(value)}>
              {label}
            </button>
          </li>
        ))}
      </ul>
      {error && <div className="alert alert-danger">{error}</div>}
      {orders.length === 0 && <p className="text-muted">Замовлень немає.</p>}
      {orders.map((order) => (
        <div className="card mb-3" key={order.id}>
          <div className="card-header d-flex justify-content-between align-items-center">
            <div>
              <strong>#{order.id}</strong> <span className="small text-muted ms-2">{formatDateTime(order.created_at)}</span>
              <span className="ms-3">
                {order.customer.name}, {order.customer.phone || order.customer.email}
              </span>
            </div>
            <StatusBadge status={order.status} label={order.status_display} />
          </div>
          <div className="card-body">
            <OrderDetails order={order} />
            {order.available_actions.length > 0 && (
              <div className="mt-3 d-flex gap-2">
                {order.available_actions.map((action) => (
                  <button
                    key={action}
                    className={`btn btn-sm ${action === 'cancel' ? 'btn-outline-danger' : 'btn-success'}`}
                    onClick={() => run(order, action)}
                  >
                    {ACTION_LABELS[action]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
