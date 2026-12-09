import { Check, FileSearch, ImageOff, Stethoscope, UserRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import api, { errorMessage } from '../../api/client'
import EmptyState from '../../components/EmptyState'
import PageHeader from '../../components/PageHeader'
import Pills from '../../components/Pills'
import StatusBadge from '../../components/StatusBadge'
import { formatDate } from '../../utils'

const STATUSES = [
  ['pending', 'На перевірці'],
  ['approved', 'Підтверджені'],
  ['rejected', 'Відхилені'],
  ['', 'Усі'],
]

export default function StaffPrescriptionsPage() {
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('pending')
  const [comments, setComments] = useState({})

  const load = () =>
    api.get('/staff/prescriptions/', { params: { status: status || undefined, page_size: 50 } }).then(({ data }) => setItems(data.results))

  useEffect(() => {
    load()
  }, [status])

  const review = async (item, decision) => {
    try {
      await api.post(`/staff/prescriptions/${item.id}/${decision}/`, { comment: comments[item.id] || '' })
      toast.success(decision === 'approve' ? 'Рецепт підтверджено' : 'Рецепт відхилено', { description: 'Клієнт отримав сповіщення' })
      load()
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <>
      <PageHeader icon={FileSearch} title="Перевірка рецептів" subtitle="Звірте фото з даними рецепта перед підтвердженням" />
      <Pills options={STATUSES} value={status} onChange={setStatus} />
      {items.length === 0 && <EmptyState icon={FileSearch} title="Рецептів немає" description="Нові рецепти клієнтів з'являться тут." />}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.id} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5">
            <div className="flex items-start justify-between">
              <div className="font-semibold">Рецепт №{item.number}</div>
              <StatusBadge status={item.status} label={item.status_display} />
            </div>
            <div className="space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <UserRound className="size-4" /> {item.customer}
              </div>
              <div className="flex items-center gap-2">
                <Stethoscope className="size-4" /> {item.doctor_name}
              </div>
              <div className="text-xs">
                Виданий {formatDate(item.issued_at)}, дійсний до {formatDate(item.expires_at)}
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {item.product_names.map((name) => (
                <span key={name} className="rounded-md bg-ice px-2 py-0.5 text-xs font-medium text-teal-dark">
                  {name}
                </span>
              ))}
            </div>
            {item.image ? (
              <a href={item.image} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-border">
                <img src={item.image} alt="Рецепт" className="max-h-44 w-full object-cover transition-transform hover:scale-105" />
              </a>
            ) : (
              <div className="flex items-center gap-2 rounded-xl bg-muted p-3 text-sm text-muted-foreground">
                <ImageOff className="size-4" /> Фото не додано
              </div>
            )}
            {item.review_comment && <div className="text-sm">Коментар: {item.review_comment}</div>}
            {item.status === 'pending' && (
              <div className="mt-auto space-y-2">
                <Input
                  placeholder="Коментар для клієнта (необов'язково)"
                  value={comments[item.id] || ''}
                  onChange={(e) => setComments({ ...comments, [item.id]: e.target.value })}
                />
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={() => review(item, 'approve')}>
                    <Check /> Підтвердити
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => review(item, 'reject')}>
                    <X /> Відхилити
                  </Button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
}
