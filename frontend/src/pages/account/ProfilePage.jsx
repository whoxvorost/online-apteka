import { Gift, Percent, Save, Truck, Wallet } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import api, { errorMessage } from '../../api/client'
import { LogoMark } from '../../components/Logo'
import { useAuth } from '../../context/AuthContext'
import { formatDateTime, formatPrice } from '../../utils'

const CARD_STYLES = {
  regular: 'from-teal to-teal-dark',
  social: 'from-[#5b8fc7] to-teal-dark',
  premium: 'from-coal via-[#3a3a44] to-coal',
}

const FIELDS = [
  ['first_name', "Ім'я"],
  ['last_name', 'Прізвище'],
  ['email', 'Email'],
  ['phone', 'Телефон'],
  ['city', 'Місто'],
  ['address', 'Адреса доставки'],
]

function LoyaltyCard({ loyalty, name }) {
  const perks = [
    [Percent, `Знижка: ${loyalty.discount}`],
    [Gift, `Нарахування ${Number(loyalty.bonus_percent)}% від суми замовлення`],
    [
      Truck,
      loyalty.free_delivery
        ? 'Безкоштовна доставка'
        : `Доставка ${formatPrice(loyalty.delivery_price)}, безкоштовно від ${formatPrice(loyalty.free_delivery_threshold)}`,
    ],
    [Wallet, `Бонусами — до ${Number(loyalty.max_bonus_payment_percent)}% замовлення`],
  ]
  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, rotateX: 20, y: 10 }}
        animate={{ opacity: 1, rotateX: 0, y: 0 }}
        className={cn('relative aspect-[1.6] overflow-hidden rounded-3xl bg-gradient-to-br p-6 text-white shadow-xl', CARD_STYLES[loyalty.category])}
      >
        <div className="absolute -top-16 -right-16 size-52 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 -left-10 size-52 rounded-full bg-white/5" />
        <div className="relative flex h-full flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs tracking-widest text-white/70 uppercase">Бонусна картка</div>
              <div className="text-lg font-bold">{loyalty.category_display}</div>
            </div>
            <LogoMark className="size-10" />
          </div>
          <div>
            <div className="text-4xl font-extrabold tracking-tight">{formatPrice(loyalty.bonus_balance)}</div>
            <div className="text-sm text-white/70">бонусів на рахунку</div>
          </div>
          <div className="text-sm font-medium tracking-wide">{name}</div>
        </div>
      </motion.div>
      <ul className="space-y-2 rounded-2xl border border-border bg-card p-4 text-sm">
        {perks.map(([Icon, text]) => (
          <li key={text} className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-lg bg-ice text-teal-dark">
              <Icon className="size-4" />
            </span>
            {text}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function ProfilePage() {
  const { user, reloadUser } = useAuth()
  const [loyalty, setLoyalty] = useState(null)
  const [form, setForm] = useState(Object.fromEntries(FIELDS.map(([name]) => [name, user[name]])))

  useEffect(() => {
    api.get('/loyalty/me/').then(({ data }) => setLoyalty(data))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.patch('/auth/me/', form)
      await reloadUser()
      toast.success('Профіль збережено')
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
      <div className="space-y-4">
        {loyalty && <LoyaltyCard loyalty={loyalty} name={`${user.first_name} ${user.last_name}`} />}
        {loyalty?.transactions.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-4">
            <h3 className="mb-3 font-semibold">Історія бонусів</h3>
            <ul className="divide-y divide-border text-sm">
              {loyalty.transactions.map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 py-2">
                  <span>
                    {t.kind_display} {t.order && <span className="text-muted-foreground">· #{t.order}</span>}
                    <span className="block text-xs text-muted-foreground">{formatDateTime(t.created_at)}</span>
                  </span>
                  <span className={cn('font-bold', t.kind === 'spend' ? 'text-[#c4553f]' : 'text-emerald-700')}>
                    {t.kind === 'spend' ? '−' : '+'}
                    {t.amount}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <form className="h-fit rounded-2xl border border-border bg-card p-6 shadow-sm" onSubmit={handleSubmit}>
        <h2 className="mb-1 text-lg font-semibold">Особисті дані</h2>
        <p className="mb-5 text-sm text-muted-foreground">Місто та адресу підставимо під час оформлення замовлення.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map(([name, label]) => (
            <div key={name} className="space-y-1.5">
              <Label htmlFor={name}>{label}</Label>
              <Input id={name} value={form[name] || ''} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
            </div>
          ))}
        </div>
        <Button className="mt-5">
          <Save /> Зберегти
        </Button>
      </form>
    </div>
  )
}
