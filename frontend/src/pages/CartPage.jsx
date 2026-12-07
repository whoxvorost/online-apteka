import { ArrowRight, FileText, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import api from '../api/client'
import EmptyState from '../components/EmptyState'
import Hint from '../components/Hint'
import PageHeader from '../components/PageHeader'
import { ProductImage } from '../components/ProductCard'
import { useShop } from '../context/ShopContext'
import { formatPrice } from '../utils'

const STEPS = ['Кошик', 'Отримання та оплата', 'Підтвердження']

export function CheckoutSteps({ current }) {
  return (
    <ol className="mb-6 flex flex-wrap items-center gap-2 text-sm">
      {STEPS.map((step, i) => (
        <li key={step} className="flex items-center gap-2">
          <span
            className={`flex size-7 items-center justify-center rounded-full text-xs font-bold ${
              i <= current ? 'bg-teal text-white' : 'bg-muted text-muted-foreground'
            }`}
          >
            {i + 1}
          </span>
          <span className={i <= current ? 'font-semibold text-coal' : 'text-muted-foreground'}>{step}</span>
          {i < STEPS.length - 1 && <span className="mx-1 h-px w-8 bg-border" />}
        </li>
      ))}
    </ol>
  )
}

export default function CartPage() {
  const [cart, setCart] = useState(null)
  const { setCartCount } = useShop()
  const navigate = useNavigate()

  const update = ({ data }) => {
    setCart(data)
    setCartCount(data.count)
  }

  useEffect(() => {
    api.get('/cart/').then(update)
  }, [])

  const changeQuantity = (item, quantity) => {
    if (quantity < 1) return
    api.patch(`/cart/items/${item.id}/`, { quantity }).then(update)
  }

  const remove = (item) => api.delete(`/cart/items/${item.id}/`).then(update)

  if (!cart) return <Skeleton className="h-80 rounded-2xl" />

  if (cart.items.length === 0) {
    return (
      <EmptyState icon={ShoppingBag} title="Кошик порожній" description="Додайте товари з каталогу — кнопка «+» на картці товару.">
        <Button asChild>
          <Link to="/">Перейти до каталогу</Link>
        </Button>
      </EmptyState>
    )
  }

  return (
    <>
      <PageHeader icon={ShoppingBag} title="Кошик" subtitle={`${cart.count} шт. товарів`} />
      <CheckoutSteps current={0} />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {cart.items.map((item) => (
              <motion.div
                key={item.id}
                layout
                exit={{ opacity: 0, x: -30 }}
                className="flex items-center gap-4 rounded-2xl border border-border bg-card p-3 shadow-sm"
              >
                <Link to={`/products/${item.product.id}`} className="w-24 shrink-0 overflow-hidden rounded-xl">
                  <ProductImage product={item.product} className="aspect-square p-1.5" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/products/${item.product.id}`} className="font-semibold hover:text-teal-dark">
                    {item.product.name}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    {formatPrice(item.product.final_price)} / шт.
                    {item.product.is_prescription && (
                      <Hint text="При оформленні знадобиться підтверджений рецепт">
                        <span className="inline-flex cursor-help items-center gap-1 rounded-md bg-amber/15 px-2 py-0.5 text-xs font-medium text-amber-800">
                          <FileText className="size-3" /> Рецепт
                        </span>
                      </Hint>
                    )}
                  </div>
                </div>
                <div className="flex items-center rounded-xl border border-border">
                  <Button variant="ghost" size="icon" onClick={() => changeQuantity(item, item.quantity - 1)} aria-label="Менше">
                    <Minus />
                  </Button>
                  <span className="w-7 text-center font-semibold">{item.quantity}</span>
                  <Button variant="ghost" size="icon" onClick={() => changeQuantity(item, item.quantity + 1)} aria-label="Більше">
                    <Plus />
                  </Button>
                </div>
                <div className="w-24 text-right font-bold">{formatPrice(item.product.final_price * item.quantity)}</div>
                <Hint text="Видалити з кошика">
                  <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => remove(item)}>
                    <Trash2 />
                  </Button>
                </Hint>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <aside className="h-fit rounded-2xl border border-border bg-card p-5 shadow-sm lg:sticky lg:top-36">
          <div className="mb-1 flex items-baseline justify-between">
            <span className="text-muted-foreground">Разом</span>
            <span className="text-2xl font-extrabold">{formatPrice(cart.total)}</span>
          </div>
          <p className="mb-5 text-xs text-muted-foreground">Знижка за категорією, доставка та оплата бонусами розраховуються на наступному кроці.</p>
          <Button size="lg" className="w-full shadow-lg shadow-teal/25" onClick={() => navigate('/checkout')}>
            Оформити замовлення <ArrowRight />
          </Button>
          <Button asChild variant="ghost" className="mt-2 w-full">
            <Link to="/">Продовжити покупки</Link>
          </Button>
        </aside>
      </div>
    </>
  )
}
