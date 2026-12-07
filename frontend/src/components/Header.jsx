import { Bell, LogIn, LogOut, Search, ShoppingBag, UserPlus, UserRound } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import Hint from './Hint'
import Logo from './Logo'

const ROLE_LABELS = { client: 'Клієнт', pharmacist: 'Фармацевт', admin: 'Адміністратор' }

const LINKS = {
  guest: [['/', 'Каталог']],
  client: [
    ['/', 'Каталог'],
    ['/account/orders', 'Мої замовлення'],
    ['/account/prescriptions', 'Рецепти'],
    ['/account/reminders', 'Нагадування'],
  ],
  pharmacist: [
    ['/', 'Каталог'],
    ['/staff/orders', 'Замовлення'],
    ['/staff/prescriptions', 'Перевірка рецептів'],
  ],
  admin: [
    ['/', 'Каталог'],
    ['/staff/orders', 'Замовлення'],
    ['/staff/prescriptions', 'Перевірка рецептів'],
    ['/admin/products', 'Товари'],
    ['/admin/promotions', 'Акції'],
    ['/admin/loyalty', 'Лояльність'],
    ['/admin/stats', 'Статистика'],
  ],
}

const TIPS = [
  'Бонуси нараховуються з кожного виконаного замовлення',
  'Рецептурні препарати — після перевірки рецепта фармацевтом',
  'Самовивіз з аптеки або доставка кур’єром',
  'Немає в наявності? Підпишіться — ми повідомимо',
  'Нагадаємо, коли час повторити регулярні ліки',
]

function TipsBar() {
  const [promotions, setPromotions] = useState([])

  useEffect(() => {
    api.get('/promotions/active/').then(({ data }) => setPromotions(data))
  }, [])

  const items = [...promotions.map((p) => `${p.title}: −${p.discount_percent}%`), ...TIPS]

  return (
    <div className="overflow-hidden bg-coal py-2 text-xs text-ice/80">
      <div className="animate-marquee flex w-max gap-12 whitespace-nowrap">
        {[...items, ...items].map((text, i) => (
          <span key={i} className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-teal" />
            {text}
          </span>
        ))}
      </div>
    </div>
  )
}

function CounterIcon({ to, hint, icon: Icon, count }) {
  return (
    <Hint text={hint} side="bottom">
      <Link to={to} className="relative flex size-10 items-center justify-center rounded-xl text-coal transition-colors hover:bg-ice" aria-label={hint}>
        <Icon className="size-5" />
        <AnimatePresence>
          {count > 0 && (
            <motion.span
              key={count}
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-teal px-1 text-[11px] font-bold text-white ring-2 ring-white"
            >
              {count}
            </motion.span>
          )}
        </AnimatePresence>
      </Link>
    </Hint>
  )
}

function HeaderSearch({ className }) {
  const [params] = useSearchParams()
  const [value, setValue] = useState(params.get('search') || '')
  const navigate = useNavigate()

  return (
    <form
      className={cn('relative max-w-md flex-1', className)}
      onSubmit={(e) => {
        e.preventDefault()
        navigate(value ? `/?search=${encodeURIComponent(value)}` : '/')
      }}
    >
      <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Пошук ліків, категорій, виробників…"
        className="h-11 w-full rounded-xl border border-border bg-muted/60 pr-4 pl-10 text-sm transition outline-none focus:border-teal focus:bg-white focus:ring-3 focus:ring-teal/20"
      />
    </form>
  )
}

function UserMenu({ user, onLogout }) {
  const name = user.first_name || user.username
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-2 rounded-xl border border-border py-1 pr-3 pl-1 transition-colors hover:border-teal/50">
          <span className="flex size-8 items-center justify-center rounded-lg bg-teal text-sm font-bold text-white">{name[0].toUpperCase()}</span>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-sm font-semibold">{name}</span>
            <span className="block text-[11px] text-muted-foreground">{ROLE_LABELS[user.role]}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuLabel>{user.email || user.username}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {user.role === 'client' && (
          <>
            <DropdownMenuItem asChild>
              <Link to="/account">
                <UserRound /> Профіль і бонуси
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/account/orders">
                <ShoppingBag /> Мої замовлення
              </Link>
            </DropdownMenuItem>
          </>
        )}
        {user.role === 'admin' && (
          <DropdownMenuItem asChild>
            <a href="http://localhost:8000/admin/" target="_blank" rel="noreferrer">
              <UserRound /> Django admin
            </a>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onLogout}>
          <LogOut /> Вийти
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default function Header() {
  const { user, logout } = useAuth()
  const { cartCount, unread } = useShop()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40">
      <TipsBar />
      <div className="border-b border-border bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center gap-6 px-4">
          <Logo />
          <HeaderSearch key={params.get('search') || ''} className="hidden md:block" />
          <div className="ml-auto flex items-center gap-1.5">
            {user ? (
              <>
                {user.role === 'client' && <CounterIcon to="/cart" hint="Кошик" icon={ShoppingBag} count={cartCount} />}
                <CounterIcon to="/notifications" hint="Сповіщення" icon={Bell} count={unread} />
                <div className="ml-2">
                  <UserMenu user={user} onLogout={handleLogout} />
                </div>
              </>
            ) : (
              <>
                <Button asChild variant="outline" className="h-10 rounded-xl border-2 border-teal px-4 font-semibold text-teal-dark hover:bg-ice">
                  <Link to="/login">
                    <LogIn /> Увійти
                  </Link>
                </Button>
                <Button asChild className="h-10 rounded-xl border-2 border-teal px-4 font-semibold shadow-md shadow-teal/25">
                  <Link to="/register">
                    <UserPlus /> Реєстрація
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
        <div className="px-4 pb-2 md:hidden">
          <HeaderSearch key={params.get('search') || ''} className="max-w-none" />
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
          {LINKS[user?.role || 'guest'].map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors',
                  isActive ? 'bg-ice text-teal-dark' : 'text-muted-foreground hover:text-coal',
                )
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
