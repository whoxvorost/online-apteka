import { Bell, Gift, ShieldCheck } from 'lucide-react'
import { motion } from 'motion/react'
import { LogoMark } from './Logo'

const BENEFITS = [
  [Gift, 'Бонусна картка', 'Нарахування з кожного виконаного замовлення'],
  [Bell, 'Розумні сповіщення', 'Статус замовлення, наявність і нагадування про ліки'],
  [ShieldCheck, 'Рецепти онлайн', 'Завантажте фото — фармацевт перевірить'],
]

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-teal/10 md:grid-cols-[1fr_1.1fr]">
      <div className="bg-grid relative hidden overflow-hidden bg-coal p-10 text-white md:block">
        <div className="absolute -bottom-20 -left-20 size-64 rounded-full bg-teal/40 blur-3xl" />
        <div className="relative">
          <LogoMark className="size-12" />
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight">Турбота про здоров’я щодня</h2>
          <p className="mt-2 text-ice/70">Один акаунт — замовлення, рецепти, бонуси та нагадування.</p>
          <div className="mt-10 space-y-5">
            {BENEFITS.map(([Icon, name, text], i) => (
              <motion.div
                key={name}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.1 }}
                className="flex gap-3"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal/25 text-[#8fc1cd]">
                  <Icon className="size-5" />
                </div>
                <div>
                  <div className="font-semibold">{name}</div>
                  <div className="text-sm text-ice/60">{text}</div>
                </div>
              </motion.div>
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
