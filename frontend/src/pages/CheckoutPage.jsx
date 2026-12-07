import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'
import { formatPrice } from '../utils'

export default function CheckoutPage() {
  const { user, reloadUser } = useAuth()
  const { refreshCounters } = useShop()
  const navigate = useNavigate()
  const [cart, setCart] = useState(null)
  const [pharmacies, setPharmacies] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [city, setCity] = useState(user.city || '')
  const [form, setForm] = useState({
    delivery_type: 'pickup',
    pharmacy: '',
    address: user.address || '',
    payment_method: 'online',
    prescription: '',
    bonus_to_use: 0,
  })
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get('/cart/').then(({ data }) => setCart(data))
    api.get('/pharmacies/').then(({ data }) => setPharmacies(data))
    api.get('/prescriptions/').then(({ data }) => setPrescriptions(data.filter((p) => p.is_valid)))
  }, [])

  const payload = {
    ...form,
    pharmacy: form.pharmacy || null,
    prescription: form.prescription || null,
    bonus_to_use: form.bonus_to_use || 0,
  }

  const formKey = JSON.stringify(form)

  useEffect(() => {
    if (!form.pharmacy) return
    const timer = setTimeout(() => {
      api
        .post('/orders/checkout/?preview=1', payload)
        .then(({ data }) => setPreview(data))
        .catch((err) => setPreview({ error: errorMessage(err) }))
    }, 300)
    return () => clearTimeout(timer)
  }, [formKey])

  const set = (name, value) => setForm({ ...form, [name]: value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const { data } = await api.post('/orders/checkout/', payload)
      await Promise.all([reloadUser(), refreshCounters()])
      navigate('/account/orders', { state: { created: data.id } })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (!cart) return null
  if (cart.items.length === 0) {
    return (
      <div className="container">
        Кошик порожній. <Link to="/">До каталогу</Link>
      </div>
    )
  }

  const cities = [...new Set(pharmacies.map((p) => p.city))]
  const cityPharmacies = pharmacies.filter((p) => !city || p.city === city)

  return (
    <div className="container">
      <h2 className="mb-4">Оформлення замовлення</h2>
      <form className="row g-4" onSubmit={handleSubmit}>
        <div className="col-lg-7">
          <div className="card card-body mb-3">
            <h5>1. Спосіб отримання</h5>
            {[
              ['pickup', 'Самовивіз з аптеки'],
              ['courier', 'Доставка кур\'єром'],
            ].map(([value, label]) => (
              <div className="form-check" key={value}>
                <input
                  id={value}
                  type="radio"
                  className="form-check-input"
                  checked={form.delivery_type === value}
                  onChange={() => set('delivery_type', value)}
                />
                <label htmlFor={value} className="form-check-label">
                  {label}
                </label>
              </div>
            ))}
          </div>

          <div className="card card-body mb-3">
            <h5>2. Аптека</h5>
            <p className="small text-muted mb-2">
              {form.delivery_type === 'pickup' ? 'Звідки заберете замовлення.' : 'Звідки кур\'єр привезе замовлення.'}
            </p>
            <div className="row g-2">
              <div className="col-sm-4">
                <select className="form-select" value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="">Усі міста</option>
                  {cities.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="col-sm-8">
                <select className="form-select" required value={form.pharmacy} onChange={(e) => set('pharmacy', e.target.value)}>
                  <option value="">Оберіть аптеку</option>
                  {cityPharmacies.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.city}, {p.address} ({p.working_hours})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {form.delivery_type === 'courier' && (
              <input
                className="form-control mt-2"
                placeholder="Адреса доставки"
                value={form.address}
                onChange={(e) => set('address', e.target.value)}
              />
            )}
          </div>

          {preview?.requires_prescription && (
            <div className="card card-body mb-3">
              <h5>3. Рецепт</h5>
              {prescriptions.length > 0 ? (
                <select className="form-select" value={form.prescription} onChange={(e) => set('prescription', e.target.value)}>
                  <option value="">Оберіть підтверджений рецепт</option>
                  {prescriptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      №{p.number} від {p.doctor_name}: {p.product_names.join(', ')}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="mb-0">
                  У вас немає підтверджених рецептів. <Link to="/account/prescriptions">Додати рецепт</Link>
                </p>
              )}
            </div>
          )}

          <div className="card card-body mb-3">
            <h5>Бонуси</h5>
            <p className="small text-muted mb-2">
              На рахунку {formatPrice(user.bonus_balance)}. Можна використати до {formatPrice(preview?.max_bonus || 0)}.
            </p>
            <input
              type="number"
              min="0"
              step="0.01"
              max={preview?.max_bonus || 0}
              className="form-control"
              value={form.bonus_to_use}
              onChange={(e) => set('bonus_to_use', e.target.value)}
            />
          </div>

          <div className="card card-body">
            <h5>Оплата</h5>
            {[
              ['online', 'Онлайн карткою'],
              ['cash', 'При отриманні'],
            ].map(([value, label]) => (
              <div className="form-check" key={value}>
                <input
                  id={`pay-${value}`}
                  type="radio"
                  className="form-check-input"
                  checked={form.payment_method === value}
                  onChange={() => set('payment_method', value)}
                />
                <label htmlFor={`pay-${value}`} className="form-check-label">
                  {label}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card card-body sticky-top" style={{ top: 16 }}>
            <h5>Ваше замовлення</h5>
            <ul className="list-unstyled small">
              {cart.items.map((item) => (
                <li key={item.id} className="d-flex justify-content-between">
                  <span>
                    {item.product.name} × {item.quantity}
                  </span>
                  <span>{formatPrice(item.product.final_price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <hr />
            {preview && !preview.subtotal && <div className="text-muted small">Оберіть аптеку для розрахунку.</div>}
            {preview?.subtotal && (
              <>
                <Row label="Товари" value={preview.subtotal} />
                <Row label="Знижка за категорією" value={-preview.discount} />
                <Row label="Доставка" value={preview.delivery_cost} />
                <Row label="Бонусами" value={-preview.bonus_used} />
                <div className="d-flex justify-content-between fs-5 mt-2">
                  <span>До сплати</span>
                  <strong>{formatPrice(preview.total)}</strong>
                </div>
              </>
            )}
            {!preview && <div className="text-muted small">Оберіть аптеку для розрахунку.</div>}
            {preview?.error && <div className="alert alert-warning mt-3 mb-0 small">{preview.error}</div>}
            {error && <div className="alert alert-danger mt-3 mb-0">{error}</div>}
            <button className="btn btn-success btn-lg mt-3" disabled={submitting || !preview || preview.error}>
              {form.payment_method === 'online' ? 'Оплатити' : 'Підтвердити замовлення'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div className="d-flex justify-content-between">
      <span>{label}</span>
      <span>{formatPrice(value)}</span>
    </div>
  )
}
