import { Banknote, CheckCircle2, FileText, MapPin, Store, Truck } from 'lucide-react'
import { formatDateTime, formatPrice } from '../utils'
import StatusBadge from './StatusBadge'

const FLOW = {
  pickup: ['new', 'confirmed', 'ready_for_pickup', 'completed'],
  courier: ['new', 'confirmed', 'shipped', 'completed'],
}

function Progress({ order }) {
  const steps = FLOW[order.delivery_type]
  const current = steps.indexOf(order.status)
  if (order.status === 'cancelled') return null
  return (
    <div className="mb-4 flex gap-1.5">
      {steps.map((step, i) => (
        <span key={step} className={`h-1.5 flex-1 rounded-full ${i <= current ? 'bg-teal' : 'bg-muted'}`} />
      ))}
    </div>
  )
}

export default function OrderCard({ order, title, children }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-5 py-3">
        <div className="flex flex-wrap items-center gap-x-3">
          <span className="font-bold">Замовлення #{order.id}</span>
          <span className="text-sm text-muted-foreground">{formatDateTime(order.created_at)}</span>
          {title}
        </div>
        <StatusBadge status={order.status} label={order.status_display} />
      </div>
      <div className="p-5">
        <Progress order={order} />
        <ul className="mb-4 divide-y divide-border text-sm">
          {order.items.map((item) => (
            <li key={item.product_id} className="flex justify-between gap-3 py-2">
              <span>{item.product_name}</span>
              <span className="shrink-0 text-muted-foreground">
                {item.quantity} × {formatPrice(item.unit_price)} = <b className="text-coal">{formatPrice(item.line_total)}</b>
              </span>
            </li>
          ))}
        </ul>
        <div className="grid gap-4 text-sm md:grid-cols-2">
          <div className="space-y-1.5 text-muted-foreground">
            <div className="flex items-center gap-2">
              {order.delivery_type === 'courier' ? <Truck className="size-4" /> : <Store className="size-4" />}
              {order.delivery_type_display}: {order.pharmacy.name} ({order.pharmacy.city}, {order.pharmacy.address})
            </div>
            {order.address && (
              <div className="flex items-center gap-2">
                <MapPin className="size-4" /> {order.address}
              </div>
            )}
            <div className="flex items-center gap-2">
              <Banknote className="size-4" /> {order.payment_method_display}
              {order.is_paid ? (
                <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                  <CheckCircle2 className="size-3.5" /> оплачено
                </span>
              ) : (
                <span>· не оплачено</span>
              )}
            </div>
            {order.prescription_number && (
              <div className="flex items-center gap-2">
                <FileText className="size-4" /> Рецепт №{order.prescription_number}
              </div>
            )}
          </div>
          <div className="space-y-1 md:text-right">
            <div className="text-muted-foreground">Товари: {formatPrice(order.subtotal)}</div>
            {Number(order.discount) > 0 && <div className="text-emerald-700">Знижка: −{formatPrice(order.discount)}</div>}
            <div className="text-muted-foreground">Доставка: {formatPrice(order.delivery_cost)}</div>
            {Number(order.bonus_used) > 0 && <div className="text-emerald-700">Бонусами: −{formatPrice(order.bonus_used)}</div>}
            <div className="text-lg font-extrabold">Разом: {formatPrice(order.total)}</div>
          </div>
        </div>
        {children && <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">{children}</div>}
      </div>
    </div>
  )
}
