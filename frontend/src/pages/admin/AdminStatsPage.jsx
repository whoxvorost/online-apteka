import { useEffect, useState } from 'react'
import api from '../../api/client'
import { CATEGORY_LABELS, formatDate, formatPrice } from '../../utils'

const STATUS_LABELS = {
  new: 'Нові',
  confirmed: 'Підтверджені',
  ready_for_pickup: 'Готові до видачі',
  shipped: 'У доставці',
  completed: 'Виконані',
  cancelled: 'Скасовані',
}

function Bars({ rows, value, label }) {
  const max = Math.max(...rows.map(value), 1)
  return rows.map((row) => (
    <div key={label(row)} className="d-flex align-items-center mb-1 small">
      <div style={{ width: 180 }} className="text-truncate">
        {label(row)}
      </div>
      <div className="flex-grow-1 bg-light rounded">
        <div className="bg-success rounded" style={{ width: `${(value(row) / max) * 100}%`, height: 14 }} />
      </div>
      <div style={{ width: 90 }} className="text-end">
        {value(row)}
      </div>
    </div>
  ))
}

export default function AdminStatsPage() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/admin/stats/').then(({ data }) => setStats(data))
  }, [])

  if (!stats) return null

  return (
    <div className="container">
      <h2 className="mb-3">Статистика</h2>
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card card-body">
            <div className="text-muted small">Замовлень за 30 днів</div>
            <div className="display-6">{stats.orders_30_days}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card card-body">
            <div className="text-muted small">Виручка за 30 днів</div>
            <div className="display-6">{formatPrice(stats.revenue_30_days)}</div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card card-body">
            <div className="text-muted small">Клієнтів</div>
            <div className="display-6">{stats.clients_by_category.reduce((sum, row) => sum + row.count, 0)}</div>
          </div>
        </div>
      </div>
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card card-body">
            <h6>Виручка по днях, ₴</h6>
            {stats.by_day.length === 0 && <p className="text-muted small">Даних ще немає.</p>}
            <Bars rows={stats.by_day} value={(row) => Number(row.revenue)} label={(row) => `${formatDate(row.day)} (${row.orders} зам.)`} />
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card card-body mb-4">
            <h6>Топ-5 товарів, шт.</h6>
            {stats.top_products.length === 0 && <p className="text-muted small">Даних ще немає.</p>}
            <Bars rows={stats.top_products} value={(row) => row.quantity} label={(row) => row.name} />
          </div>
          <div className="card card-body mb-4">
            <h6>Замовлення за статусами</h6>
            <Bars rows={stats.by_status} value={(row) => row.count} label={(row) => STATUS_LABELS[row.status]} />
          </div>
          <div className="card card-body">
            <h6>Клієнти за категоріями</h6>
            <Bars rows={stats.clients_by_category} value={(row) => row.count} label={(row) => CATEGORY_LABELS[row.customer_category]} />
          </div>
        </div>
      </div>
    </div>
  )
}
