import { Bell, Gift, ShieldCheck } from 'lucide-react'
import { LogoMark } from './Logo'

const BENEFITS = [
  [Gift, 'Бонусна картка', 'Нарахування з кожного виконаного замовлення'],
  [Bell, 'Розумні сповіщення', 'Статус замовлення, наявність і нагадування про ліки'],
  [ShieldCheck, 'Рецепти онлайн', 'Завантажте фото — фармацевт перевірить'],
]

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="hidden bg-ice/60 p-10 md:block">
        <div>
          <LogoMark className="size-12" />
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-coal">Турбота про здоров’я щодня</h2>
          <p className="mt-2 text-muted-foreground">Один акаунт — замовлення, рецепти, бонуси та нагадування.</p>
          <div className="mt-10 space-y-5">
            {BENEFITS.map(([Icon, name, text]) => (
              <div key={name} className="flex gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white text-teal-dark">
                  <Icon className="size-5" />
                </div>
                <div>
                  <div className="font-semibold">{name}</div>
                  <div className="text-sm text-muted-foreground">{text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="p-8 md:p-10">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mb-6 text-sm text-muted-foreground">{subtitle}</p>
        {children}
      </div>
    </div>
  )
}
