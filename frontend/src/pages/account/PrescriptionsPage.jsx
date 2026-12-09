import { Camera, FilePlus2, FileText, MessageSquare, Search, Send } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import api, { errorMessage } from '../../api/client'
import EmptyState from '../../components/EmptyState'
import StatusBadge from '../../components/StatusBadge'
import { formatDate } from '../../utils'

const EMPTY = { number: '', doctor_name: '', issued_at: '', expires_at: '', products: [], image: null }

export default function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [query, setQuery] = useState('')

  const load = () => api.get('/prescriptions/').then(({ data }) => setPrescriptions(data))

  useEffect(() => {
    load()
    api.get('/products/', { params: { is_prescription: true, page_size: 100 } }).then(({ data }) => setProducts(data.results))
  }, [])

  const toggleProduct = (id) =>
    setForm({ ...form, products: form.products.includes(id) ? form.products.filter((p) => p !== id) : [...form.products, id] })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.products.length === 0) {
      toast.error('Позначте хоча б один препарат')
      return
    }
    const data = new FormData()
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'products') value.forEach((id) => data.append('products', id))
      else if (value) data.append(key, value)
    })
    try {
      await api.post('/prescriptions/', data)
      setForm(EMPTY)
      e.target.reset()
      toast.success('Рецепт надіслано на перевірку. Ми повідомимо про результат')
      load()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  const field = (name) => ({ id: name, value: form[name], required: true, onChange: (e) => setForm({ ...form, [name]: e.target.value }) })
  const visible = products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-3">
        {prescriptions.length === 0 && (
          <EmptyState icon={FileText} title="Рецептів ще немає" description="Додайте рецепт праворуч — після перевірки фармацевтом його можна використати при оформленні." />
        )}
        {prescriptions.map((p) => (
          <div key={p.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="mb-2 flex items-start justify-between gap-3">
              <div>
                <div className="font-semibold">Рецепт №{p.number}</div>
                <div className="text-sm text-muted-foreground">Лікар: {p.doctor_name}</div>
              </div>
              <StatusBadge status={p.status} label={p.status_display} />
            </div>
            <div className="mb-3 text-xs text-muted-foreground">
              Виданий {formatDate(p.issued_at)}, дійсний до {formatDate(p.expires_at)}
              {p.status === 'approved' && !p.is_valid && <span className="ml-2 font-semibold text-[#c4553f]">прострочений</span>}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {p.product_names.map((name) => (
                <span key={name} className="rounded-md bg-ice px-2 py-0.5 text-xs font-medium text-teal-dark">
                  {name}
                </span>
              ))}
            </div>
            {p.review_comment && <div className="mt-3 flex gap-2 rounded-xl bg-muted p-3 text-sm"><MessageSquare className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> {p.review_comment}</div>}
            {p.image && (
              <a href={p.image} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-teal-dark hover:underline">
                <Camera className="size-4" /> Фото рецепта
              </a>
            )}
          </div>
        ))}
      </div>

      <form className="h-fit space-y-4 rounded-2xl border border-border bg-card p-6" onSubmit={handleSubmit}>
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-ice text-teal-dark">
            <FilePlus2 className="size-5" />
          </span>
          <div>
            <h2 className="font-semibold">Додати рецепт</h2>
            <p className="text-xs text-muted-foreground">Фармацевт перевірить його найближчим часом</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="number">Номер</Label>
            <Input {...field('number')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="doctor_name">Лікар</Label>
            <Input {...field('doctor_name')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="issued_at">Дата видачі</Label>
            <Input type="date" {...field('issued_at')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="expires_at">Дійсний до</Label>
            <Input type="date" {...field('expires_at')} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Препарати ({form.products.length} обрано)</Label>
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Знайти препарат" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="max-h-44 space-y-1 overflow-y-auto rounded-xl border border-border p-2">
            {visible.map((product) => (
              <label key={product.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-muted">
                <Checkbox checked={form.products.includes(String(product.id))} onCheckedChange={() => toggleProduct(String(product.id))} />
                {product.name}
              </label>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="image">Фото рецепта</Label>
          <Input id="image" type="file" accept="image/*" className="h-auto py-2" onChange={(e) => setForm({ ...form, image: e.target.files[0] })} />
        </div>
        <Button className="w-full">
          <Send /> Надіслати на перевірку
        </Button>
      </form>
    </div>
  )
}
