import { useEffect, useState } from 'react'
import api, { errorMessage } from '../../api/client'
import { formatDate } from '../../utils'

const EMPTY = { title: '', description: '', discount_percent: 10, category: '', product: '', starts_at: '', ends_at: '', is_seasonal: false }

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState([])
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [message, setMessage] = useState(null)

  const load = () => api.get('/admin/promotions/').then(({ data }) => setPromotions(data))

  useEffect(() => {
    load()
    api.get('/categories/').then(({ data }) => setCategories(data))
    api.get('/products/', { params: { page_size: 100 } }).then(({ data }) => setProducts(data.results))
  }, [])

  const set = (name, value) => setForm({ ...form, [name]: value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.post('/admin/promotions/', { ...form, category: form.category || null, product: form.product || null })
      setForm(EMPTY)
      setMessage({ type: 'success', text: 'Акцію створено, клієнти отримали сповіщення' })
      load()
    } catch (err) {
      setMessage({ type: 'danger', text: errorMessage(err) })
    }
  }

  const remove = async (promotion) => {
    if (!confirm(`Видалити акцію «${promotion.title}»?`)) return
    await api.delete(`/admin/promotions/${promotion.id}/`)
    load()
  }

  const today = new Date().toISOString().slice(0, 10)

  return (
    <div className="container">
      <h2 className="mb-3">Акції</h2>
      <div className="row g-4">
        <div className="col-lg-7">
          <table className="table bg-white">
            <thead>
              <tr>
                <th>Назва</th>
                <th>Знижка</th>
                <th>На що</th>
                <th>Період</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {promotions.map((p) => (
                <tr key={p.id} className={p.ends_at < today ? 'text-muted' : ''}>
                  <td>
                    {p.title} {p.is_seasonal && <span className="badge bg-info text-dark">сезонна</span>}
                  </td>
                  <td>{p.discount_percent}%</td>
                  <td>{p.product_name || p.category_name}</td>
                  <td className="small">
                    {formatDate(p.starts_at)} – {formatDate(p.ends_at)}
                  </td>
                  <td>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => remove(p)}>
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="col-lg-5">
          <form className="card card-body" onSubmit={handleSubmit}>
            <h5>Нова акція</h5>
            {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
            <input className="form-control mb-2" placeholder="Назва" required value={form.title} onChange={(e) => set('title', e.target.value)} />
            <textarea className="form-control mb-2" placeholder="Опис" rows="2" value={form.description} onChange={(e) => set('description', e.target.value)} />
            <label className="form-label small mb-1">Знижка, %</label>
            <input type="number" min="1" max="90" className="form-control mb-2" required value={form.discount_percent} onChange={(e) => set('discount_percent', e.target.value)} />
            <label className="form-label small mb-1">Категорія або конкретний товар</label>
            <select className="form-select mb-2" value={form.category} onChange={(e) => set('category', e.target.value)}>
              <option value="">— категорія —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <select className="form-select mb-2" value={form.product} onChange={(e) => set('product', e.target.value)}>
              <option value="">— товар —</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <div className="row g-2 mb-2">
              <div className="col">
                <label className="form-label small mb-1">Початок</label>
                <input type="date" className="form-control" required value={form.starts_at} onChange={(e) => set('starts_at', e.target.value)} />
              </div>
              <div className="col">
                <label className="form-label small mb-1">Кінець</label>
                <input type="date" className="form-control" required value={form.ends_at} onChange={(e) => set('ends_at', e.target.value)} />
              </div>
            </div>
            <div className="form-check mb-3">
              <input id="seasonal" type="checkbox" className="form-check-input" checked={form.is_seasonal} onChange={(e) => set('is_seasonal', e.target.checked)} />
              <label htmlFor="seasonal" className="form-check-label">
                Сезонна знижка
              </label>
            </div>
            <button className="btn btn-success">Створити і розіслати</button>
          </form>
        </div>
      </div>
    </div>
  )
}
