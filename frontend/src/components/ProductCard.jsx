import { BadgePercent, FileText, HandHeart, Plus } from 'lucide-react'
import { motion } from 'motion/react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import api, { errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { formatPrice } from '../utils'
import Hint from './Hint'
import ProductArt, { categoryMeta } from './ProductArt'

export function useAddToCart() {
  const { user } = useAuth()
  const { setCartCount } = useShop()
  const navigate = useNavigate()

  return async (product, quantity = 1) => {
    if (!user) {
      toast.info('Увійдіть, щоб додати товар у кошик')
      navigate('/login', { state: { from: { pathname: `/products/${product.id}` } } })
      return
    }
    try {
      const { data } = await api.post('/cart/items/', { product_id: product.id, quantity })
      setCartCount(data.count)
      toast.success(`«${product.name}» у кошику`, { action: { label: 'Перейти', onClick: () => navigate('/cart') } })
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }
}

export function ProductImage({ product, className }) {
  return (
    <div className={cn('relative flex items-center justify-center bg-gradient-to-br from-ice via-white to-ice/60 p-4', className)}>
      {product.image ? <img src={product.image} alt={product.name} className="h-full w-full object-contain" /> : <ProductArt product={product} />}
    </div>
  )
}

export function PriceTag({ product, large = false }) {
  const promo = product.promo_percent > 0
  return (
    <div className="flex items-baseline gap-2">
      <span className={cn('font-bold tracking-tight', large ? 'text-3xl' : 'text-xl', promo ? 'text-[#c4553f]' : 'text-coal')}>
        {formatPrice(product.final_price)}
      </span>
      {promo && <span className="text-sm text-muted-foreground line-through">{formatPrice(product.price)}</span>}
    </div>
  )
}

export function ProductBadges({ product }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {product.is_prescription && (
        <Hint text="Відпускається лише за рецептом, підтвердженим фармацевтом">
          <span className="inline-flex cursor-help items-center gap-1 rounded-md bg-amber/15 px-2 py-0.5 text-xs font-medium text-amber-800">
            <FileText className="size-3" /> Рецепт
          </span>
        </Hint>
      )}
      {product.social_eligible && (
        <Hint text="Для клієнтів соціальної категорії діє додаткова знижка">
          <span className="inline-flex cursor-help items-center gap-1 rounded-md bg-teal/12 px-2 py-0.5 text-xs font-medium text-teal-dark">
            <HandHeart className="size-3" /> Соц. знижка
          </span>
        </Hint>
      )}
    </div>
  )
}

export function StockLabel({ quantity }) {
  return quantity > 0 ? (
    <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
      <span className="size-2 rounded-full bg-emerald-500" /> В наявності
    </span>
  ) : (
    <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
      <span className="size-2 rounded-full bg-muted-foreground/40" /> Немає в наявності
    </span>
  )
}

export default function ProductCard({ product, index = 0 }) {
  const { user } = useAuth()
  const addToCart = useAddToCart()
  const { color } = categoryMeta(product.category_name)
  const canBuy = (!user || user.role === 'client') && product.total_stock > 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      whileHover={{ y: -4 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-xl hover:shadow-teal/10"
    >
      <Link to={`/products/${product.id}`} className="relative">
        <ProductImage product={product} className="aspect-[5/4] transition-transform duration-300 group-hover:scale-[1.03]" />
        {product.promo_percent > 0 && (
          <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-[#c4553f] px-2.5 py-1 text-xs font-bold text-white shadow">
            <BadgePercent className="size-3.5" /> −{product.promo_percent}%
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-2 rounded-full" style={{ background: color }} />
          <span className="truncate">{product.category_name}</span>
        </div>
        <Link to={`/products/${product.id}`} className="line-clamp-2 leading-snug font-semibold text-coal hover:text-teal-dark">
          {product.name}
        </Link>
        <div className="text-xs text-muted-foreground">{product.manufacturer_name}</div>
        <ProductBadges product={product} />
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <PriceTag product={product} />
            <StockLabel quantity={product.total_stock} />
          </div>
          {canBuy && (
            <Hint text="Додати в кошик">
              <Button size="icon" className="size-10 rounded-xl shadow-md shadow-teal/30" onClick={() => addToCart(product)} aria-label="Додати в кошик">
                <Plus className="size-5" />
              </Button>
            </Hint>
          )}
        </div>
      </div>
    </motion.div>
  )
}
