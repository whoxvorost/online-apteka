import { AlarmClock, CalendarClock, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import api, { errorMessage } from '../../api/client'
import EmptyState from '../../components/EmptyState'
import Hint from '../../components/Hint'
import { formatDate } from '../../utils'

export default function RemindersPage() {
  const [items, setItems] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({ product: '', interval_days: 30 })

  const load = () => api.get('/regular-medications/').then(({ data }) => setItems(data))

  useEffect(() => {
    load()
    api.get('/products/', { params: { page_size: 100 } }).then(({ data }) => setProducts(data.results))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/regular-medications/', form)
      setForm({ product: '', interval_days: 30 })
      toast.success('Нагадування додано')
      load()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const toggle = (item) => api.patch(`/regular-medications/${item.id}/`, { is_active: !item.is_active }).then(load)
  const remove = (item) => api.delete(`/regular-medications/${item.id}/`).then(load)

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-3">
        {items.length === 0 && (
          <EmptyState
            icon={AlarmClock}
            title="Нагадувань немає"
            description="Додайте препарат, який приймаєте регулярно, — ми нагадаємо, коли час замовити знову."
          />
        )}
        {items.map((item) => (
          <div key={item.id} className={cn('flex items-center gap-4 rounded-2xl border border-border bg-card p-4', !item.is_active && 'opacity-60')}>
            <span className="flex size-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <CalendarClock className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{item.product_name}</div>
              <div className="text-sm text-muted-foreground">
                Кожні {item.interval_days} дн., {item.is_active ? `наступне ${formatDate(item.next_reminder_date)}` : 'вимкнено'}
              </div>
            </div>
            <Hint text={item.is_active ? 'Призупинити нагадування' : 'Увімкнути нагадування'}>
              <span>
                <Switch checked={item.is_active} onCheckedChange={() => toggle(item)} />
              </span>
            </Hint>
            <Hint text="Видалити">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => remove(item)}>
                <Trash2 />
              </Button>
            </Hint>
          </div>
        ))}
      </div>
      <form className="h-fit space-y-4 rounded-2xl border border-border bg-card p-6" onSubmit={handleSubmit}>
        <h2 className="font-semibold">Новий регулярний препарат</h2>
        <div className="space-y-1.5">
          <Label htmlFor="product">Препарат</Label>
          <NativeSelect id="product" className="w-full" required value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })}>
            <NativeSelectOption value="">Оберіть препарат</NativeSelectOption>
            {products.map((product) => (
              <NativeSelectOption key={product.id} value={product.id}>
                {product.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="interval">Нагадувати кожні, днів</Label>
          <Input id="interval" type="number" min="1" max="365" value={form.interval_days} onChange={(e) => setForm({ ...form, interval_days: e.target.value })} />
          <p className="text-xs text-muted-foreground">Наприклад, 30 — для упаковки на місяць.</p>
        </div>
        <Button className="w-full">
          <Plus /> Додати
        </Button>
      </form>
    </div>
  )
}
