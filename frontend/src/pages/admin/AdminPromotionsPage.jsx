import { CalendarRange, Megaphone, Send, Tag, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import api, { errorMessage } from '../../api/client'
import ConfirmButton from '../../components/ConfirmButton'
import EmptyState from '../../components/EmptyState'
import { InfoHint } from '../../components/Hint'
import PageHeader from '../../components/PageHeader'
import { formatDate } from '../../utils'

const EMPTY = { title: '', description: '', discount_percent: 10, category: '', product: '', starts_at: '', ends_at: '', is_seasonal: false }

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState([])
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(EMPTY)

  const load = () => api.get('/admin/promotions/').then(({ data }) => setPromotions(data))

  useEffect(() => {
    load()
    api.get('/categories/').then(({ data }) => setCategories(data))
    api.get('/products/', { params: { page_size: 100 } }).then(({ data }) => setProducts(data.results))
  }, [])

  const set = (name, value) => setForm({ ...form, [name]: value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/promotions/', { ...form, category: form.category || null, product: form.product || null })
      setForm(EMPTY)
      toast.success('Акцію створено', { description: 'Клієнти отримали сповіщення' })
      load()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const remove = async (promotion) => {
    await api.delete(`/admin/promotions/${promotion.id}/`)
    toast.success('Акцію видалено')
    load()
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <>
      <PageHeader icon={Megaphone} title="Акції" subtitle="Нова акція одразу розсилається всім клієнтам" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-3">
          {promotions.length === 0 && <EmptyState icon={Tag} title="Акцій ще немає" description="Створіть першу акцію у формі праворуч." />}
          {promotions.map((p) => {
            const active = p.starts_at <= today && p.ends_at >= today
            return (
              <div key={p.id} className={cn('flex items-center gap-4 rounded-2xl border border-border bg-card p-4', p.ends_at < today && 'opacity-60')}>
                <div
                  className={cn(
                    'flex size-14 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold',
                    active ? 'bg-teal text-white' : 'bg-muted text-muted-foreground',
                  )}
                >
                  −{p.discount_percent}%
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 font-semibold">
                    {p.title}
                    {p.is_seasonal && <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-medium text-sky-800">сезонна</span>}
                    {active && <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">діє</span>}
                  </div>
                  <div className="text-sm text-muted-foreground">{p.product_name || p.category_name}</div>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CalendarRange className="size-3" /> {formatDate(p.starts_at)} – {formatDate(p.ends_at)}
                  </div>
                </div>
                <ConfirmButton
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive"
                  title={`Видалити акцію «${p.title}»?`}
                  description="Ціни на товари повернуться до звичайних."
                  confirmLabel="Видалити"
                  onConfirm={() => remove(p)}
                  aria-label="Видалити"
                >
                  <Trash2 />
                </ConfirmButton>
              </div>
            )
          })}
        </div>

        <form className="h-fit space-y-4 rounded-2xl border border-border bg-card p-6" onSubmit={handleSubmit}>
          <h2 className="font-semibold">Нова акція</h2>
          <div className="space-y-1.5">
            <Label htmlFor="title">Назва</Label>
            <Input id="title" required value={form.title} onChange={(e) => set('title', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Опис</Label>
            <Textarea id="description" rows="2" value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="discount">Знижка, %</Label>
            <Input id="discount" type="number" min="1" max="90" required value={form.discount_percent} onChange={(e) => set('discount_percent', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label className="flex items-center gap-1.5">
              На що діє <InfoHint text="Оберіть категорію або конкретний товар. Якщо обрано товар, акція діє лише на нього" />
            </Label>
            <NativeSelect className="w-full" value={form.category} onChange={(e) => set('category', e.target.value)}>
              <NativeSelectOption value="">— категорія —</NativeSelectOption>
              {categories.map((c) => (
                <NativeSelectOption key={c.id} value={c.id}>
                  {c.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <NativeSelect className="w-full" value={form.product} onChange={(e) => set('product', e.target.value)}>
              <NativeSelectOption value="">— товар —</NativeSelectOption>
              {products.map((p) => (
                <NativeSelectOption key={p.id} value={p.id}>
                  {p.name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="starts_at">Початок</Label>
              <Input id="starts_at" type="date" required value={form.starts_at} onChange={(e) => set('starts_at', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ends_at">Кінець</Label>
              <Input id="ends_at" type="date" required value={form.ends_at} onChange={(e) => set('ends_at', e.target.value)} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <Checkbox checked={form.is_seasonal} onCheckedChange={(checked) => set('is_seasonal', checked === true)} />
            Сезонна знижка
          </label>
          <Button className="w-full">
            <Send /> Створити і розіслати
          </Button>
        </form>
      </div>
    </>
  )
}
