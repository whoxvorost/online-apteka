import { ChevronDown, ChevronLeft, ChevronRight, MapPin, PackageSearch, Plus, RotateCcw, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import api from '../api/client'
import EmptyState from '../components/EmptyState'
import { InfoHint } from '../components/Hint'
import ProductArt, { categoryMeta } from '../components/ProductArt'
import ProductCard from '../components/ProductCard'

const FILTER_KEYS = ['search', 'category', 'manufacturer', 'min_price', 'max_price', 'is_prescription', 'in_stock', 'city', 'ordering']

function Shelf({ products }) {
  const varied = [...new Map(products.map((p) => [p.category_name, p])).values()]
  const picked = [...new Set([...varied, ...products])].slice(0, 6)
  const rows = [picked.slice(0, 3), picked.slice(3, 6)]
  return (
    <div className="rounded-2xl bg-ice/60 p-4 sm:p-6">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-teal-dark">
        <span className="flex size-7 items-center justify-center rounded-md bg-teal text-white">
          <Plus className="size-5" strokeWidth={3} />
        </span>
        Аптека «Волошка»
      </div>
      {rows.map((row, i) => (
        <div key={i} className={cn(i > 0 && 'mt-4 hidden sm:block')}>
          <div className="-mb-3 grid grid-cols-3 items-end gap-2">
            {row.map((product) => (
              <Link key={product.id} to={`/products/${product.id}`} className="aspect-[5/4] transition-transform hover:-translate-y-1">
                <ProductArt product={product} />
              </Link>
            ))}
          </div>
          <div className="h-2.5 rounded-sm bg-[#b9cfd2]" />
        </div>
      ))}
    </div>
  )
}

function Hero({ promotions, cities, products }) {
  return (
    <section className="mb-8 border-b border-border pb-8">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-coal md:text-5xl">Ліки поруч у кілька кліків</h1>
          <p className="mt-4 max-w-lg text-lg text-muted-foreground">
            Інтернет-аптека: знайдіть препарат, перевірте наявність у найближчій аптеці та оберіть доставку або самовивіз.
          </p>
          {cities.length > 0 && (
            <p className="mt-6 flex items-center gap-2 text-sm text-teal-dark">
              <MapPin className="size-4" /> Аптеки у містах {new Intl.ListFormat('uk').format(cities)}
            </p>
          )}
        </div>
        {products?.length > 0 && <Shelf products={products} />}
      </div>
      {promotions.length > 0 && (
        <div className="mt-8 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {promotions.map((promo) => (
            <div key={promo.id} className="flex items-baseline gap-4 rounded-lg bg-ice/60 px-4 py-3">
              <span className="w-16 shrink-0 text-2xl font-extrabold text-teal-dark tabular-nums">−{promo.discount_percent}%</span>
              <span>
                <span className="block font-semibold">{promo.title}</span>
                <span className="text-sm text-muted-foreground">{promo.description}</span>
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function Field({ label, hint, children }) {
  return (
    <div className="space-y-1.5">
      <Label className="flex items-center gap-1.5 text-sm font-medium text-coal">
        {label} {hint && <InfoHint text={hint} />}
      </Label>
      {children}
    </div>
  )
}

function Pagination({ page, pages, onChange }) {
  if (pages < 2) return null
  return (
    <div className="mt-8 flex items-center justify-center gap-1.5">
      <Button variant="outline" size="icon" disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Попередня">
        <ChevronLeft />
      </Button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <Button key={n} variant={n === page ? 'default' : 'outline'} size="icon" onClick={() => onChange(n)}>
          {n}
        </Button>
      ))}
      <Button variant="outline" size="icon" disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Наступна">
        <ChevronRight />
      </Button>
    </div>
  )
}

export default function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState(null)
  const [count, setCount] = useState(0)
  const [categories, setCategories] = useState([])
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [manufacturers, setManufacturers] = useState([])
  const [cities, setCities] = useState([])
  const [promotions, setPromotions] = useState([])
  const page = Number(params.get('page') || 1)

  useEffect(() => {
    api.get('/categories/').then(({ data }) => setCategories(data))
    api.get('/manufacturers/').then(({ data }) => setManufacturers(data))
    api.get('/pharmacies/cities/').then(({ data }) => setCities(data))
    api.get('/promotions/active/').then(({ data }) => setPromotions(data))
  }, [])

  useEffect(() => {
    api.get('/products/', { params: Object.fromEntries(params) }).then(({ data }) => {
      setProducts(data.results)
      setCount(data.count)
    })
  }, [params])

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    next.delete('page')
    setParams(next)
  }

  const setPage = (value) => {
    const next = new URLSearchParams(params)
    next.set('page', value)
    setParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const hasFilters = FILTER_KEYS.some((key) => params.get(key))
  const category = params.get('category') || ''

  return (
    <>
      {!hasFilters && page === 1 && <Hero promotions={promotions} cities={cities} products={products} />}

      <div className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {categories.map((c) => {
          const { color, icon: Icon } = categoryMeta(c.name)
          const active = category === String(c.id)
          return (
            <button
              key={c.id}
              onClick={() => setFilter('category', active ? '' : c.id)}
              className={cn(
                'flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-all',
                active ? 'border-transparent text-white' : 'border-border bg-card hover:border-teal/50',
              )}
              style={active ? { background: color } : undefined}
            >
              <span
                className="flex size-7 items-center justify-center rounded-lg"
                style={{
                  background: active ? 'rgb(255 255 255 / 0.2)' : `${color}1f`,
                  color: active ? '#fff' : color,
                }}
              >
                <Icon className="size-4" />
              </span>
              {c.name}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-36">
          <button
            type="button"
            onClick={() => setFiltersOpen(!filtersOpen)}
            aria-expanded={filtersOpen}
            className="flex w-full items-center gap-2 font-semibold lg:pointer-events-none"
          >
            <SlidersHorizontal className="size-4 text-teal" /> Фільтри
            <ChevronDown className={cn('ml-auto size-4 transition-transform lg:hidden', filtersOpen && 'rotate-180')} />
          </button>
          <div className={cn('mt-5 space-y-5', !filtersOpen && 'hidden lg:block')}>
            <Field label="Виробник">
              <NativeSelect
                className="w-full"
                value={params.get('manufacturer') || ''}
                onChange={(e) => setFilter('manufacturer', e.target.value)}
              >
                <NativeSelectOption value="">Усі виробники</NativeSelectOption>
                {manufacturers.map((m) => (
                  <NativeSelectOption key={m.id} value={m.id}>
                    {m.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>

            <Field label="Ціна, ₴" hint="Враховується ціна з урахуванням акцій">
              <div className="flex items-center gap-2">
                <Input
                  key={`min-${params.get('min_price')}`}
                  type="number"
                  placeholder="від"
                  defaultValue={params.get('min_price') || ''}
                  onBlur={(e) => setFilter('min_price', e.target.value)}
                />
                <span className="text-muted-foreground">—</span>
                <Input
                  key={`max-${params.get('max_price')}`}
                  type="number"
                  placeholder="до"
                  defaultValue={params.get('max_price') || ''}
                  onBlur={(e) => setFilter('max_price', e.target.value)}
                />
              </div>
            </Field>

            <Field label="Рецептурність">
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
                {[
                  ['', 'Усі'],
                  ['false', 'Без'],
                  ['true', 'Рецепт'],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    onClick={() => setFilter('is_prescription', value)}
                    className={cn(
                      'rounded-lg py-1.5 text-xs font-semibold transition-colors',
                      (params.get('is_prescription') || '') === value ? 'bg-white text-teal-dark' : 'text-muted-foreground',
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Місто" hint="Наявність рахується лише по аптеках обраного міста">
              <NativeSelect className="w-full" value={params.get('city') || ''} onChange={(e) => setFilter('city', e.target.value)}>
                <NativeSelectOption value="">Усі міста</NativeSelectOption>
                {cities.map((city) => (
                  <NativeSelectOption key={city}>{city}</NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>

            <label className="flex cursor-pointer items-center justify-between rounded-xl bg-muted/60 px-3 py-2.5 text-sm font-medium">
              Тільки в наявності
              <Switch
                checked={params.get('in_stock') === 'true'}
                onCheckedChange={(checked) => setFilter('in_stock', checked ? 'true' : '')}
              />
            </label>

            {hasFilters && (
              <Button variant="outline" className="w-full" onClick={() => setParams({})}>
                <RotateCcw /> Скинути фільтри
              </Button>
            )}
          </div>
        </aside>

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              Знайдено <span className="font-semibold text-coal">{count}</span>
              {params.get('search') && (
                <button
                  onClick={() => setFilter('search', '')}
                  className="flex items-center gap-1 rounded-full bg-ice px-3 py-1 text-xs font-medium text-teal-dark"
                >
                  «{params.get('search')}» <X className="size-3" />
                </button>
              )}
            </div>
            <NativeSelect value={params.get('ordering') || ''} onChange={(e) => setFilter('ordering', e.target.value)}>
              <NativeSelectOption value="">За назвою</NativeSelectOption>
              <NativeSelectOption value="price">Спочатку дешевші</NativeSelectOption>
              <NativeSelectOption value="-price">Спочатку дорожчі</NativeSelectOption>
            </NativeSelect>
          </div>

          {products === null ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <Skeleton key={i} className="h-96 rounded-2xl" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState icon={PackageSearch} title="Нічого не знайдено" description="Спробуйте змінити запит або скинути фільтри.">
              <Button variant="outline" onClick={() => setParams({})}>
                <RotateCcw /> Скинути фільтри
              </Button>
            </EmptyState>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product, i) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          <Pagination page={page} pages={Math.ceil(count / 12)} onChange={setPage} />
        </section>
      </div>
    </>
  )
}
