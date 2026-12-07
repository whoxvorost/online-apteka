import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api/client'
import ProductCard from '../components/ProductCard'

const FILTER_KEYS = ['search', 'category', 'manufacturer', 'min_price', 'max_price', 'is_prescription', 'in_stock', 'city', 'ordering']

export default function CatalogPage() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [count, setCount] = useState(0)
  const [categories, setCategories] = useState([])
  const [manufacturers, setManufacturers] = useState([])
  const [cities, setCities] = useState([])
  const [promotions, setPromotions] = useState([])
  const [search, setSearch] = useState(params.get('search') || '')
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
  }

  const resetFilters = () => {
    setSearch('')
    setParams({})
  }

  const hasFilters = FILTER_KEYS.some((key) => params.get(key))
  const pages = Math.ceil(count / 12)

  return (
    <div className="container">
      {promotions.length > 0 && (
        <div className="row g-3 mb-4">
          {promotions.map((promo) => (
            <div className="col-md-6" key={promo.id}>
              <div className="alert alert-success mb-0 h-100">
                <strong>
                  {promo.title} −{promo.discount_percent}%
                </strong>
                <div className="small">{promo.description}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="row">
        <aside className="col-lg-3 mb-4">
          <form
            className="card card-body"
            onSubmit={(e) => {
              e.preventDefault()
              setFilter('search', search)
            }}
          >
            <label className="form-label fw-semibold">Пошук</label>
            <div className="input-group mb-3">
              <input
                className="form-control"
                placeholder="Назва, категорія, виробник"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="btn btn-success">🔍</button>
            </div>

            <label className="form-label">Категорія</label>
            <select className="form-select mb-3" value={params.get('category') || ''} onChange={(e) => setFilter('category', e.target.value)}>
              <option value="">Усі</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <label className="form-label">Виробник</label>
            <select className="form-select mb-3" value={params.get('manufacturer') || ''} onChange={(e) => setFilter('manufacturer', e.target.value)}>
              <option value="">Усі</option>
              {manufacturers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            <label className="form-label">Ціна, ₴</label>
            <div className="d-flex gap-2 mb-3">
              <input
                type="number"
                className="form-control"
                placeholder="від"
                defaultValue={params.get('min_price') || ''}
                onBlur={(e) => setFilter('min_price', e.target.value)}
              />
              <input
                type="number"
                className="form-control"
                placeholder="до"
                defaultValue={params.get('max_price') || ''}
                onBlur={(e) => setFilter('max_price', e.target.value)}
              />
            </div>

            <label className="form-label">Рецептурність</label>
            <select className="form-select mb-3" value={params.get('is_prescription') || ''} onChange={(e) => setFilter('is_prescription', e.target.value)}>
              <option value="">Усі</option>
              <option value="false">Без рецепта</option>
              <option value="true">За рецептом</option>
            </select>

            <label className="form-label">Місто</label>
            <select className="form-select mb-3" value={params.get('city') || ''} onChange={(e) => setFilter('city', e.target.value)}>
              <option value="">Усі міста</option>
              {cities.map((city) => (
                <option key={city}>{city}</option>
              ))}
            </select>

            <div className="form-check mb-3">
              <input
                id="in_stock"
                type="checkbox"
                className="form-check-input"
                checked={params.get('in_stock') === 'true'}
                onChange={(e) => setFilter('in_stock', e.target.checked ? 'true' : '')}
              />
              <label htmlFor="in_stock" className="form-check-label">
                Тільки в наявності
              </label>
            </div>

            {hasFilters && (
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={resetFilters}>
                Скинути фільтри
              </button>
            )}
          </form>
        </aside>

        <section className="col-lg-9">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span className="text-muted">Знайдено: {count}</span>
            <select className="form-select w-auto" value={params.get('ordering') || ''} onChange={(e) => setFilter('ordering', e.target.value)}>
              <option value="">За назвою</option>
              <option value="price">Спочатку дешевші</option>
              <option value="-price">Спочатку дорожчі</option>
            </select>
          </div>

          <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-3 g-3">
            {products.map((product) => (
              <div className="col" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
          {products.length === 0 && <p className="text-muted">Нічого не знайдено.</p>}

          {pages > 1 && (
            <nav className="mt-4">
              <ul className="pagination justify-content-center">
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <li key={n} className={`page-item ${n === page ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setPage(n)}>
                      {n}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </section>
      </div>
    </div>
  )
}
