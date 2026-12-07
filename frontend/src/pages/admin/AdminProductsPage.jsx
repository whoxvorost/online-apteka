import { ChevronLeft, ChevronRight, ImageUp, Package, PackagePlus, Save, Search, Warehouse } from 'lucide-react'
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
import EmptyState from '../../components/EmptyState'
import { InfoHint } from '../../components/Hint'
import PageHeader from '../../components/PageHeader'
import { ProductImage } from '../../components/ProductCard'
import { formatPrice } from '../../utils'

const EMPTY = { name: '', description: '', price: '', category: '', manufacturer: '', is_prescription: false, social_eligible: false, is_active: true }
const FLAGS = [
  ['is_prescription', 'Рецептурний'],
  ['social_eligible', 'Соціальна знижка'],
  ['is_active', 'Показувати в каталозі'],
]

function ProductForm({ product, categories, manufacturers, onSaved }) {
  const [form, setForm] = useState(product ? { ...EMPTY, ...product } : EMPTY)
  const [image, setImage] = useState(null)
  const [stocks, setStocks] = useState(product?.stocks ?? [])

  const set = (name, value) => setForm({ ...form, [name]: value })

  const saveProduct = async (e) => {
    e.preventDefault()
    const data = new FormData()
    Object.keys(EMPTY).forEach((key) => data.append(key, form[key]))
    if (image) data.append('image', image)
    try {
      const { data: saved } = product ? await api.patch(`/admin/products/${product.id}/`, data) : await api.post('/admin/products/', data)
      toast.success(product ? 'Товар збережено' : 'Товар додано')
      onSaved(saved)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const saveStock = async () => {
    try {
      const { data } = await api.put(`/admin/products/${product.id}/stock/`, stocks.map(({ pharmacy, quantity }) => ({ pharmacy, quantity: quantity || 0 })))
      toast.success('Залишки оновлено', { description: 'Підписники отримали сповіщення про надходження' })
      onSaved(data)
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <div className="space-y-4">
      <form className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm" onSubmit={saveProduct}>
        <h2 className="font-semibold">{product ? product.name : 'Новий товар'}</h2>
        <div className="space-y-1.5">
          <Label htmlFor="name">Назва</Label>
          <Input id="name" required value={form.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="description">Опис</Label>
          <Textarea id="description" rows="3" value={form.description} onChange={(e) => set('description', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="price">Ціна, ₴</Label>
            <Input id="price" type="number" min="0" step="0.01" required value={form.price} onChange={(e) => set('price', e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="image">Фото</Label>
            <label className="flex h-9 cursor-pointer items-center gap-2 truncate rounded-md border border-input px-3 text-sm text-muted-foreground hover:border-teal">
              <ImageUp className="size-4 shrink-0" /> {image ? image.name : 'Обрати файл'}
              <input id="image" type="file" accept="image/*" className="sr-only" onChange={(e) => setImage(e.target.files[0])} />
            </label>
          </div>
        </div>
        <NativeSelect className="w-full" required value={form.category} onChange={(e) => set('category', e.target.value)}>
          <NativeSelectOption value="">— категорія —</NativeSelectOption>
          {categories.map((c) => (
            <NativeSelectOption key={c.id} value={c.id}>
              {c.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <NativeSelect className="w-full" required value={form.manufacturer} onChange={(e) => set('manufacturer', e.target.value)}>
          <NativeSelectOption value="">— виробник —</NativeSelectOption>
          {manufacturers.map((m) => (
            <NativeSelectOption key={m.id} value={m.id}>
              {m.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
        <div className="space-y-2">
          {FLAGS.map(([name, label]) => (
            <label key={name} className="flex items-center gap-2 text-sm">
              <Checkbox checked={form[name]} onCheckedChange={(checked) => set(name, checked === true)} />
              {label}
            </label>
          ))}
        </div>
        <Button className="w-full">
          <Save /> {product ? 'Зберегти' : 'Додати товар'}
        </Button>
      </form>

      {product && (
        <div className="space-y-3 rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-semibold">
            <Warehouse className="size-4 text-teal-dark" /> Залишки по аптеках
            <InfoHint text="Коли кількість змінюється з 0, клієнти з підпискою отримують сповіщення" />
          </h2>
          {stocks.map((row, index) => (
            <div key={row.pharmacy} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-muted-foreground">{row.pharmacy_name}</span>
              <Input
                type="number"
                min="0"
                className="h-8 w-24"
                value={row.quantity}
                onChange={(e) => setStocks(stocks.map((s, i) => (i === index ? { ...s, quantity: e.target.value } : s)))}
              />
            </div>
          ))}
          <Button variant="outline" className="w-full" onClick={saveStock}>
            <Save /> Оновити залишки
          </Button>
        </div>
      )}
    </div>
  )
}

export default function AdminProductsPage() {
  const [data, setData] = useState({ results: [], count: 0 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [categories, setCategories] = useState([])
  const [manufacturers, setManufacturers] = useState([])

  const load = () => api.get('/admin/products/', { params: { page, search } }).then(({ data }) => setData(data))

  useEffect(() => {
    api.get('/categories/').then(({ data }) => setCategories(data))
    api.get('/manufacturers/').then(({ data }) => setManufacturers(data))
  }, [])

  useEffect(() => {
    const timer = setTimeout(load, 300)
    return () => clearTimeout(timer)
  }, [page, search])

  const pages = Math.ceil(data.count / 12)

  return (
    <>
      <PageHeader icon={Package} title="Товари" subtitle="Каталог, фото та залишки в аптеках">
        <Button onClick={() => setSelected('new')}>
          <PackagePlus /> Новий товар
        </Button>
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="h-10 pl-9"
              placeholder="Назва або виробник"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>
          {data.results.length === 0 && <EmptyState icon={Package} title="Нічого не знайдено" description="Змініть запит або додайте новий товар." />}
          {data.results.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelected(p)}
              className={cn(
                'flex w-full items-center gap-4 rounded-2xl border bg-card p-3 text-left shadow-sm transition-colors hover:border-teal/50',
                selected?.id === p.id ? 'border-teal' : 'border-border',
                !p.is_active && 'opacity-60',
              )}
            >
              <ProductImage product={p} className="size-14 shrink-0 rounded-xl p-1.5" />
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{p.name}</div>
                <div className="text-sm text-muted-foreground">
                  {p.category_name} · {p.manufacturer_name}
                </div>
              </div>
              <div className="text-right text-sm">
                <div className="font-semibold">{formatPrice(p.price)}</div>
                <div className={p.total_stock > 0 ? 'text-emerald-700' : 'text-muted-foreground'}>{p.total_stock} шт.</div>
              </div>
            </button>
          ))}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-3 text-sm">
              <Button variant="outline" size="icon" disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Назад">
                <ChevronLeft />
              </Button>
              {page} / {pages}
              <Button variant="outline" size="icon" disabled={page === pages} onClick={() => setPage(page + 1)} aria-label="Далі">
                <ChevronRight />
              </Button>
            </div>
          )}
        </div>

        {selected ? (
          <ProductForm
            key={selected === 'new' ? 'new' : `${selected.id}-${selected.total_stock}`}
            product={selected === 'new' ? null : selected}
            categories={categories}
            manufacturers={manufacturers}
            onSaved={(product) => {
              setSelected(product)
              load()
            }}
          />
        ) : (
          <EmptyState icon={Package} title="Оберіть товар" description="Або створіть новий кнопкою вгорі." />
        )}
      </div>
    </>
  )
}
