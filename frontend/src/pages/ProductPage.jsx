import { ArrowLeft, BellRing, Building2, Clock, FileText, MapPin, Minus, Plus, ShoppingBag } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import api, { errorMessage } from '../api/client'
import Hint, { InfoHint } from '../components/Hint'
import { categoryMeta } from '../components/ProductArt'
import { PriceTag, ProductBadges, ProductImage, StockLabel, useAddToCart } from '../components/ProductCard'
import { useAuth } from '../context/AuthContext'

export default function ProductPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [cities, setCities] = useState([])
  const [city, setCity] = useState('')
  const [quantity, setQuantity] = useState(1)
  const { user } = useAuth()
  const addToCart = useAddToCart()
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/pharmacies/cities/').then(({ data }) => setCities(data))
  }, [])

  useEffect(() => {
    api.get(`/products/${id}/`, { params: city ? { city } : {} }).then(({ data }) => setProduct(data))
  }, [id, city])

  if (!product) return <Skeleton className="h-[480px] rounded-3xl" />

  const inStock = product.availability.some((a) => a.quantity > 0)
  const canBuy = !user || user.role === 'client'
  const { color } = categoryMeta(product.category_name)

  const subscribe = async (pharmacy) => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } })
      return
    }
    try {
      await api.post('/stock-subscriptions/', { product: product.id, pharmacy: pharmacy?.id ?? null })
      toast.success(
        pharmacy ? `Повідомимо, щойно товар надійде: ${pharmacy.name}, ${pharmacy.city}` : "Ми повідомимо, щойно товар з'явиться в наявності",
      )
    } catch (err) {
      toast.error(errorMessage(err))
    }
  }

  return (
    <>
      <Link to="/" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-teal-dark">
        <ArrowLeft className="size-4" /> До каталогу
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="overflow-hidden rounded-3xl border border-border shadow-sm">
          <ProductImage product={product} className="aspect-square p-10" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex flex-col gap-4">
          <span className="w-fit rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `${color}1f`, color }}>
            {product.category_name}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-coal">{product.name}</h1>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Building2 className="size-4" /> {product.manufacturer_name}
          </div>
          <ProductBadges product={product} />
          <p className="text-muted-foreground">{product.description}</p>

          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="mb-4 flex items-end justify-between">
              <div>
                <PriceTag product={product} large />
                <StockLabel quantity={product.total_stock} />
              </div>
              {product.promo_percent > 0 && (
                <span className="rounded-full bg-[#c4553f]/10 px-3 py-1 text-sm font-bold text-[#c4553f]">Акція −{product.promo_percent}%</span>
              )}
            </div>

            {canBuy && product.total_stock > 0 && (
              <div className="flex gap-3">
                <div className="flex items-center rounded-xl border border-border">
                  <Button variant="ghost" size="icon" onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Менше">
                    <Minus />
                  </Button>
                  <span className="w-8 text-center font-semibold">{quantity}</span>
                  <Button variant="ghost" size="icon" onClick={() => setQuantity(Math.min(99, quantity + 1))} aria-label="Більше">
                    <Plus />
                  </Button>
                </div>
                <Button size="lg" className="flex-1 shadow-lg shadow-teal/25" onClick={() => addToCart(product, quantity)}>
                  <ShoppingBag /> Додати в кошик
                </Button>
              </div>
            )}
            {canBuy && !inStock && (
              <Button size="lg" variant="outline" className="w-full border-2 border-teal text-teal-dark" onClick={() => subscribe()}>
                <BellRing /> Повідомити про наявність
              </Button>
            )}
            {product.is_prescription && (
              <div className="mt-4 flex gap-3 rounded-xl bg-amber/10 p-3 text-sm text-amber-900">
                <FileText className="mt-0.5 size-4 shrink-0" />
                <span>
                  Для оформлення потрібен рецепт, підтверджений фармацевтом.{' '}
                  {user?.role === 'client' && (
                    <Link to="/account/prescriptions" className="font-semibold underline">
                      Завантажити рецепт
                    </Link>
                  )}
                </span>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            Наявність в аптеках <InfoHint text="Оберіть аптеку з наявністю під час оформлення — звідти буде самовивіз або доставка" />
          </h2>
          <NativeSelect value={city} onChange={(e) => setCity(e.target.value)}>
            <NativeSelectOption value="">Усі міста</NativeSelectOption>
            {cities.map((c) => (
              <NativeSelectOption key={c}>{c}</NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {product.availability.map(({ pharmacy, quantity: count }) => (
            <div
              key={pharmacy.id}
              className={cn('rounded-2xl border bg-card p-4 transition-shadow hover:shadow-md', count > 0 ? 'border-border' : 'border-dashed bg-muted/30')}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-semibold">{pharmacy.name}</span>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                    count > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-muted text-muted-foreground',
                  )}
                >
                  {count > 0 ? `${count} шт.` : 'немає'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="size-3.5" /> {pharmacy.city}, {pharmacy.address}
              </div>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="size-3.5" /> {pharmacy.working_hours}
              </div>
              {count === 0 && canBuy && (
                <Hint text="Сповістимо, коли товар надійде саме в цю аптеку">
                  <Button variant="outline" size="sm" className="mt-3 w-full" onClick={() => subscribe(pharmacy)}>
                    <BellRing /> Повідомити про надходження
                  </Button>
                </Hint>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
