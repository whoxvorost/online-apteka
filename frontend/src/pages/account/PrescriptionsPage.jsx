import { useEffect, useState } from 'react'
import api, { errorMessage } from '../../api/client'
import StatusBadge from '../../components/StatusBadge'
import { formatDate } from '../../utils'

const EMPTY = { number: '', doctor_name: '', issued_at: '', expires_at: '', products: [], image: null }

export default function PrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState([])
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')

  const load = () => api.get('/prescriptions/').then(({ data }) => setPrescriptions(data))

  useEffect(() => {
    load()
    api.get('/products/', { params: { is_prescription: true, page_size: 100 } }).then(({ data }) => setProducts(data.results))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const data = new FormData()
    Object.entries(form).forEach(([key, value]) => {
      if (key === 'products') value.forEach((id) => data.append('products', id))
      else if (value) data.append(key, value)
    })
    try {
      await api.post('/prescriptions/', data)
      setForm(EMPTY)
      e.target.reset()
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="row g-4">
      <div className="col-lg-7">
        {prescriptions.length === 0 && <p className="text-muted">Рецептів ще немає.</p>}
        {prescriptions.map((p) => (
          <div className="card mb-3" key={p.id}>
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <h6>
                  Рецепт №{p.number} <span className="text-muted fw-normal">від {p.doctor_name}</span>
                </h6>
                <StatusBadge status={p.status} label={p.status_display} />
              </div>
              <div className="small text-muted mb-2">
                Виданий {formatDate(p.issued_at)}, дійсний до {formatDate(p.expires_at)}
                {p.status === 'approved' && !p.is_valid && <span className="text-danger ms-2">прострочений</span>}
              </div>
              <div>{p.product_names.join(', ')}</div>
              {p.review_comment && <div className="small mt-1">Коментар фармацевта: {p.review_comment}</div>}
              {p.image && (
                <a href={p.image} target="_blank" rel="noreferrer" className="small">
                  Фото рецепта
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="col-lg-5">
        <form className="card card-body" onSubmit={handleSubmit}>
          <h5>Додати рецепт</h5>
          <p className="small text-muted">Після перевірки фармацевтом рецепт можна використати для замовлення рецептурних препаратів.</p>
          {error && <div className="alert alert-danger">{error}</div>}
          <input className="form-control mb-2" placeholder="Номер рецепта" required value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
          <input className="form-control mb-2" placeholder="Лікар" required value={form.doctor_name} onChange={(e) => setForm({ ...form, doctor_name: e.target.value })} />
          <div className="row g-2 mb-2">
            <div className="col">
              <label className="form-label small mb-1">Дата видачі</label>
              <input type="date" className="form-control" required value={form.issued_at} onChange={(e) => setForm({ ...form, issued_at: e.target.value })} />
            </div>
            <div className="col">
              <label className="form-label small mb-1">Дійсний до</label>
              <input type="date" className="form-control" required value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} />
            </div>
          </div>
          <label className="form-label small mb-1">Препарати (Ctrl для кількох)</label>
          <select
            multiple
            required
            className="form-select mb-2"
            style={{ height: 160 }}
            value={form.products}
            onChange={(e) => setForm({ ...form, products: [...e.target.selectedOptions].map((o) => o.value) })}
          >
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
          <label className="form-label small mb-1">Фото рецепта</label>
          <input type="file" accept="image/*" className="form-control mb-3" onChange={(e) => setForm({ ...form, image: e.target.files[0] })} />
          <button className="btn btn-success">Надіслати на перевірку</button>
        </form>
      </div>
    </div>
  )
}
