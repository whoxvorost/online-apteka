import { AlertTriangle, Banknote, Clock, CreditCard, FileText, Gift, MapPin, Store, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import api, { errorMessage } from '../api/client'
import { InfoHint } from '../components/Hint'
import PageHeader from '../components/PageHeader'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { formatPrice } from '../utils'
import { CheckoutSteps } from './CartPage'

const DELIVERY = [
  ['pickup', 'Самовивіз', 'Заберіть в аптеці, коли замовлення буде готове', Store],
  ['courier', "Кур'єр", 'Доставка за вашою адресою', Truck],
]

const PAYMENT = [
  ['online', 'Онлайн карткою', 'Оплата одразу під час оформлення', CreditCard],
  ['cash', 'При отриманні', 'Готівкою або карткою в аптеці чи кур’єру', Banknote],
]

function Section({ number, title, hint, children }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="mb-4 flex items-center gap-3 font-semibold">
        <span className="flex size-7 items-center justify-center rounded-full bg-teal text-xs font-bold text-white">{number}</span>
        {title}
        {hint && <InfoHint text={hint} />}
      </h2>
      {children}
    </section>
  )
}

function ChoiceCard({ active, onClick, icon: Icon, title, text, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-start gap-3 rounded-xl border-2 p-4 text-left transition-all',
        active ? 'border-teal bg-ice/50' : 'border-border hover:border-teal/40',
      )}
    >
      {Icon && (
        <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-lg', active ? 'bg-teal text-white' : 'bg-muted text-muted-foreground')}>
          <Icon className="size-5" />
        </span>
      )}
      <span className="min-w-0">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-muted-foreground">{text}</span>
        {children}
      </span>
    </button>
  )
}

function Row({ label, value, negative }) {
  if (negative && Number(value) === 0) return null
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={negative ? 'font-medium text-emerald-700' : 'font-medium'}>
        {negative && '−'}
        {Number(value) === 0 && !negative ? 'безкоштовно' : formatPrice(value)}
      </span>
    </div>
  )
}

export default function CheckoutPage() {
  const { user, reloadUser } = useAuth()
  const { refreshCounters } = useShop()
  const navigate = useNavigate()
  const [cart, setCart] = useState(null)
  const [pharmacies, setPharmacies] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [city, setCity] = useState(user.city || '')
  const [form, setForm] = useState({
    delivery_type: 'pickup',
    pharmacy: '',
    address: user.address || '',
    payment_method: 'online',
    prescription: '',
    bonus_to_use: 0,
  })
  const [preview, setPreview] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get('/cart/').then(({ data }) => setCart(data))
    api.get('/pharmacies/').then(({ data }) => setPharmacies(data))
    api.get('/prescriptions/').then(({ data }) => setPrescriptions(data.filter((p) => p.is_valid)))
  }, [])

  const payload = {
    ...form,
    pharmacy: form.pharmacy || null,
    prescription: form.prescription || null,
    bonus_to_use: form.bonus_to_use || 0,
  }

  const formKey = JSON.stringify(form)

  useEffect(() => {
    if (!form.pharmacy) return
    const timer = setTimeout(() => {
      api
        .post('/orders/checkout/?preview=1', payload)
        .then(({ data }) => setPreview(data))
        .catch((err) => setPreview({ error: errorMessage(err) }))
    }, 300)
    return () => clearTimeout(timer)
  }, [formKey])

  const set = (name, value) => setForm({ ...form, [name]: value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const { data } = await api.post('/orders/checkout/', payload)
      await Promise.all([reloadUser(), refreshCounters()])
      toast.success(`Замовлення #${data.id} оформлено`)
      navigate('/account/orders', { state: { created: data.id } })
    } catch (err) {
      toast.error(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (!cart) return <Skeleton className="h-96 rounded-2xl" />
  if (cart.items.length === 0) {
    return (
      <p>
        Кошик порожній. <Link to="/">До каталогу</Link>
      </p>
    )
  }

  const cities = [...new Set(pharmacies.map((p) => p.city))]
  const cityPharmacies = pharmacies.filter((p) => !city || p.city === city)
  const ready = preview?.subtotal && form.pharmacy

  return (
    <>
      <PageHeader icon={CreditCard} title="Оформлення замовлення" subtitle="Кілька кроків — і ліки вже в дорозі" />
      <CheckoutSteps current={1} />
      <form className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]" onSubmit={handleSubmit}>
        <div className="space-y-4">
          <Section number="1" title="Спосіб отримання">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DELIVERY.map(([value, title, text, icon]) => (
                <ChoiceCard key={value} active={form.delivery_type === value} onClick={() => set('delivery_type', value)} icon={icon} title={title} text={text} />
              ))}
            </div>
            {form.delivery_type === 'courier' && (
              <div className="relative mt-3">
                <MapPin className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input className="h-11 pl-9" placeholder="Вулиця, будинок, квартира" value={form.address} onChange={(e) => set('address', e.target.value)} />
              </div>
            )}
          </Section>

          <Section
            number="2"
            title="Аптека"
            hint={form.delivery_type === 'pickup' ? 'Звідки ви заберете замовлення' : "Звідки кур'єр привезе замовлення"}
          >
            <NativeSelect className="mb-3 w-full sm:w-56" value={city} onChange={(e) => setCity(e.target.value)}>
              <NativeSelectOption value="">Усі міста</NativeSelectOption>
              {cities.map((c) => (
                <NativeSelectOption key={c}>{c}</NativeSelectOption>
              ))}
            </NativeSelect>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {cityPharmacies.map((p) => (
                <ChoiceCard key={p.id} active={form.pharmacy === String(p.id)} onClick={() => set('pharmacy', String(p.id))} title={p.name} text={`${p.city}, ${p.address}`}>
                  <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="size-3" /> {p.working_hours}
                  </span>
                </ChoiceCard>
              ))}
            </div>
          </Section>

          {preview?.requires_prescription && (
            <Section number="3" title="Рецепт" hint="У кошику є рецептурні препарати — оберіть рецепт, який підтвердив фармацевт">
              {prescriptions.length > 0 ? (
                <div className="grid gap-3">
                  {prescriptions.map((p) => (
                    <ChoiceCard
                      key={p.id}
                      active={form.prescription === String(p.id)}
                      onClick={() => set('prescription', String(p.id))}
                      icon={FileText}
                      title={`№${p.number} — ${p.doctor_name}`}
                      text={p.product_names.join(', ')}
                    />
                  ))}
                </div>
              ) : (
                <p className="flex items-center gap-2 rounded-xl bg-amber/10 p-3 text-sm text-amber-900">
                  <AlertTriangle className="size-4" /> Підтверджених рецептів немає.
                  <Link to="/account/prescriptions" className="font-semibold underline">
                    Додати рецепт
                  </Link>
                </p>
              )}
            </Section>
          )}

          <Section number={preview?.requires_prescription ? 4 : 3} title="Бонуси" hint="1 бонус = 1 ₴. Бонусами можна оплатити лише частину замовлення">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl bg-ice/60 px-3 py-2 text-sm">
                <Gift className="size-4 text-teal-dark" /> На рахунку <b>{formatPrice(user.bonus_balance)}</b>
              </div>
              <Input
                type="number"
                min="0"
                step="0.01"
                max={preview?.max_bonus || 0}
                className="h-10 w-32"
                value={form.bonus_to_use}
                onChange={(e) => set('bonus_to_use', e.target.value)}
              />
              <Button type="button" variant="outline" disabled={!preview?.max_bonus} onClick={() => set('bonus_to_use', preview.max_bonus)}>
                Максимум {formatPrice(preview?.max_bonus || 0)}
              </Button>
            </div>
          </Section>

          <Section number={preview?.requires_prescription ? 5 : 4} title="Оплата">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PAYMENT.map(([value, title, text, icon]) => (
                <ChoiceCard key={value} active={form.payment_method === value} onClick={() => set('payment_method', value)} icon={icon} title={title} text={text} />
              ))}
            </div>
          </Section>
        </div>

        <aside className="h-fit space-y-4 rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-36">
          <h2 className="font-semibold">Ваше замовлення</h2>
          <ul className="space-y-2 text-sm">
            {cart.items.map((item) => (
              <li key={item.id} className="flex justify-between gap-3">
                <span className="text-muted-foreground">
                  {item.product.name} <span className="text-coal">× {item.quantity}</span>
                </span>
                <span className="shrink-0 font-medium">{formatPrice(item.product.final_price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <Separator />
          {ready ? (
            <div className="space-y-1.5">
              <Row label="Товари" value={preview.subtotal} />
              <Row label="Знижка за категорією" value={preview.discount} negative />
              <Row label="Доставка" value={preview.delivery_cost} />
              <Row label="Бонусами" value={preview.bonus_used} negative />
              <div className="flex items-baseline justify-between pt-2">
                <span className="font-semibold">До сплати</span>
                <span className="text-2xl font-extrabold">{formatPrice(preview.total)}</span>
              </div>
            </div>
          ) : (
            <p className="rounded-xl bg-muted p-3 text-sm text-muted-foreground">Оберіть аптеку — і ми порахуємо знижки та доставку.</p>
          )}
          {preview?.error && (
            <div className="flex gap-2 rounded-xl bg-amber/10 p-3 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {preview.error}
            </div>
          )}
          <Button size="lg" className="w-full" disabled={submitting || !ready || Boolean(preview.error)}>
            {form.payment_method === 'online' ? 'Оплатити' : 'Підтвердити замовлення'}
          </Button>
        </aside>
      </form>
    </>
  )
}
