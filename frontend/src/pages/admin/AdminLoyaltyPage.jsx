import { Gift, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import api, { errorMessage } from '../../api/client'
import PageHeader from '../../components/PageHeader'

const GROUPS = [
  [
    'Бонуси від суми замовлення, %',
    [
      ['regular_bonus_percent', 'Звичайний клієнт'],
      ['social_bonus_percent', 'Соціальна категорія'],
      ['premium_bonus_percent', 'Преміум'],
    ],
  ],
  [
    'Знижки, %',
    [
      ['social_discount_percent', 'Соціальна (на соц. препарати)'],
      ['premium_discount_percent', 'Преміум'],
      ['max_bonus_payment_percent', 'Максимум оплати бонусами'],
    ],
  ],
  [
    "Кур'єрська доставка, ₴",
    [
      ['delivery_price', 'Вартість'],
      ['free_delivery_threshold', 'Безкоштовно від суми'],
    ],
  ],
]

export default function AdminLoyaltyPage() {
  const [form, setForm] = useState(null)

  useEffect(() => {
    api.get('/admin/loyalty/').then(({ data }) => setForm(data))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.put('/admin/loyalty/', form)
      setForm(data)
      toast.success('Налаштування збережено', { description: 'Нові умови діють для наступних замовлень' })
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  if (!form) return <Skeleton className="h-96 rounded-2xl" />

  return (
    <>
      <PageHeader icon={Gift} title="Програма лояльності" subtitle="Бонуси, знижки за категоріями клієнтів і доставка" />
      <form className="max-w-3xl space-y-4" onSubmit={handleSubmit}>
        {GROUPS.map(([title, fields]) => (
          <section key={title} className="rounded-2xl border border-border bg-card p-6">
            <h2 className="mb-4 font-semibold">{title}</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {fields.map(([name, label]) => (
                <div key={name} className="space-y-1.5">
                  <Label htmlFor={name}>{label}</Label>
                  <Input
                    id={name}
                    type="number"
                    min="0"
                    max={name.endsWith('_percent') ? 100 : undefined}
                    step="0.01"
                    required
                    value={form[name]}
                    onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          </section>
        ))}
        <Button size="lg">
          <Save /> Зберегти
        </Button>
      </form>
    </>
  )
}
