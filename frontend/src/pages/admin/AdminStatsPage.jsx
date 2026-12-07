import { BarChart3, ShoppingCart, Users, Wallet } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import api from '../../api/client'
import PageHeader from '../../components/PageHeader'
import { CATEGORY_LABELS, formatDate, formatPrice } from '../../utils'

const STATUS_LABELS = {
  new: 'Нові',
  confirmed: 'Підтверджені',
  ready_for_pickup: 'Готові до видачі',
  shipped: 'У доставці',
  completed: 'Виконані',
  cancelled: 'Скасовані',
}

function Bars({ rows, value, label, format = (v) => v }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">Даних ще немає.</p>
  const max = Math.max(...rows.map(value), 1)
  return (
    <div className="space-y-2.5">
      {rows.map((row, i) => (
        <div key={label(row)} className="text-sm">
          <div className="mb-1 flex justify-between gap-3">
            <span className="truncate text-muted-foreground">{label(row)}</span>
            <span className="font-semibold">{format(value(row))}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(value(row) / max) * 100}%` }}
              transition={{ duration: 0.6, delay: i * 0.05 }}
              className="h-full rounded-full bg-gradient-to-r from-teal to-teal-dark"
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function Panel({ title, children }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {children}
    </div>
  )
}

export default function AdminStatsPage() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/admin/stats/').then(({ data }) => setStats(data))
  }, [])

  if (!stats) return null

  const tiles = [
    [ShoppingCart, 'Замовлень за 30 днів', stats.orders_30_days],
    [Wallet, 'Виручка за 30 днів', formatPrice(stats.revenue_30_days)],
    [Users, 'Клієнтів', stats.clients_by_category.reduce((sum, row) => sum + row.count, 0)],
  ]

  return (
    <>
      <PageHeader icon={BarChart3} title="Статистика" subtitle="За останні 30 днів, без скасованих замовлень" />
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {tiles.map(([Icon, label, value], i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`rounded-2xl p-5 shadow-sm ${i === 1 ? 'bg-coal text-white' : 'border border-border bg-card'}`}
          >
            <Icon className={`mb-3 size-6 ${i === 1 ? 'text-[#8fc1cd]' : 'text-teal'}`} />
            <div className={`text-sm ${i === 1 ? 'text-ice/70' : 'text-muted-foreground'}`}>{label}</div>
            <div className="text-3xl font-extrabold tracking-tight">{value}</div>
          </motion.div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Виручка по днях">
          <Bars rows={stats.by_day} value={(row) => Number(row.revenue)} label={(row) => `${formatDate(row.day)} · ${row.orders} зам.`} format={formatPrice} />
        </Panel>
        <Panel title="Топ-5 товарів, шт.">
          <Bars rows={stats.top_products} value={(row) => row.quantity} label={(row) => row.name} />
        </Panel>
        <Panel title="Замовлення за статусами">
          <Bars rows={stats.by_status} value={(row) => row.count} label={(row) => STATUS_LABELS[row.status]} />
        </Panel>
        <Panel title="Клієнти за категоріями">
          <Bars rows={stats.clients_by_category} value={(row) => row.count} label={(row) => CATEGORY_LABELS[row.customer_category]} />
        </Panel>
      </div>
    </>
  )
}
