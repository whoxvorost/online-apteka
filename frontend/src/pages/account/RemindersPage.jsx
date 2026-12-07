import { useEffect, useState } from 'react'
import api, { errorMessage } from '../../api/client'
import { formatDate } from '../../utils'

export default function RemindersPage() {
  const [items, setItems] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState({ product: '', interval_days: 30 })
  const [error, setError] = useState('')

  const load = () => api.get('/regular-medications/').then(({ data }) => setItems(data))

  useEffect(() => {
    load()
    api.get('/products/', { params: { page_size: 100 } }).then(({ data }) => setProducts(data.results))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/regular-medications/', form)
      setForm({ product: '', interval_days: 30 })
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const toggle = (item) => api.patch(`/regular-medications/${item.id}/`, { is_active: !item.is_active }).then(load)
  const remove = (item) => api.delete(`/regular-medications/${item.id}/`).then(load)

  return (
    <div className="row g-4">
      <div className="col-lg-7">
        <p className="text-muted">Ми нагадаємо, коли настане час знову замовити препарат, який ви приймаєте регулярно.</p>
        {items.length > 0 && (
          <table className="table bg-white">
            <thead>
              <tr>
                <th>Препарат</th>
                <th>Кожні</th>
                <th>Наступне нагадування</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className={item.is_active ? '' : 'text-muted'}>
                  <td>{item.product_name}</td>
                  <td>{item.interval_days} дн.</td>
                  <td>{item.is_active ? formatDate(item.next_reminder_date) : 'вимкнено'}</td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => toggle(item)}>
                      {item.is_active ? 'Вимкнути' : 'Увімкнути'}
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => remove(item)}>
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="col-lg-5">
        <form className="card card-body" onSubmit={handleSubmit}>
          <h5>Додати препарат</h5>
          {error && <div className="alert alert-danger">{error}</div>}
          <select className="form-select mb-2" required value={form.product} onChange={(e) => setForm({ ...form, product: e.target.value })}>
            <option value="">Оберіть препарат</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
          <label className="form-label small mb-1">Нагадувати кожні (днів)</label>
          <input
            type="number"
            min="1"
            max="365"
            className="form-control mb-3"
            value={form.interval_days}
            onChange={(e) => setForm({ ...form, interval_days: e.target.value })}
          />
          <button className="btn btn-success">Додати</button>
        </form>
      </div>
    </div>
  )
}
