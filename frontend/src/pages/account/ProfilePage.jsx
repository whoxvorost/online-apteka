import { useEffect, useState } from 'react'
import api, { errorMessage } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { formatDateTime, formatPrice } from '../../utils'

const CARD_STYLES = {
  regular: 'bg-secondary',
  social: 'bg-info',
  premium: 'bg-dark',
}

export default function ProfilePage() {
  const { user, reloadUser } = useAuth()
  const [loyalty, setLoyalty] = useState(null)
  const [form, setForm] = useState({
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    phone: user.phone,
    city: user.city,
    address: user.address,
  })
  const [message, setMessage] = useState(null)

  useEffect(() => {
    api.get('/loyalty/me/').then(({ data }) => setLoyalty(data))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await api.patch('/auth/me/', form)
      await reloadUser()
      setMessage({ type: 'success', text: 'Профіль збережено' })
    } catch (err) {
      setMessage({ type: 'danger', text: errorMessage(err) })
    }
  }

  return (
    <div className="row g-4">
      <div className="col-lg-5">
        {loyalty && (
          <div className={`card text-white ${CARD_STYLES[loyalty.category]} mb-3`}>
            <div className="card-body">
              <div className="small text-uppercase opacity-75">Бонусна картка</div>
              <h4 className="mb-3">{loyalty.category_display}</h4>
              <div className="display-6">{formatPrice(loyalty.bonus_balance)}</div>
              <div className="small opacity-75">бонусів на рахунку</div>
              <hr />
              <div className="small">Знижка: {loyalty.discount}</div>
              <div className="small">Нарахування: {Number(loyalty.bonus_percent)}% від суми замовлення</div>
              <div className="small">
                Доставка:{' '}
                {loyalty.free_delivery
                  ? 'безкоштовна'
                  : `${formatPrice(loyalty.delivery_price)}, безкоштовно від ${formatPrice(loyalty.free_delivery_threshold)}`}
              </div>
              <div className="small">Бонусами можна оплатити до {Number(loyalty.max_bonus_payment_percent)}% замовлення</div>
            </div>
          </div>
        )}
        {loyalty?.transactions.length > 0 && (
          <div className="card">
            <div className="card-header">Історія бонусів</div>
            <table className="table table-sm mb-0">
              <tbody>
                {loyalty.transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="small">{formatDateTime(t.created_at)}</td>
                    <td>{t.kind_display}</td>
                    <td className={t.kind === 'spend' ? 'text-danger' : 'text-success'}>
                      {t.kind === 'spend' ? '−' : '+'}
                      {t.amount}
                    </td>
                    <td className="small text-muted">{t.order && `#${t.order}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="col-lg-7">
        <form className="card card-body" onSubmit={handleSubmit}>
          <h5 className="mb-3">Особисті дані</h5>
          {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
          <div className="row g-2">
            {[
              ['first_name', 'Ім\'я'],
              ['last_name', 'Прізвище'],
              ['email', 'Email'],
              ['phone', 'Телефон'],
              ['city', 'Місто'],
              ['address', 'Адреса доставки'],
            ].map(([name, label]) => (
              <div className="col-sm-6" key={name}>
                <label className="form-label small mb-1">{label}</label>
                <input className="form-control" value={form[name] || ''} onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
              </div>
            ))}
          </div>
          <button className="btn btn-success mt-3 align-self-start">Зберегти</button>
        </form>
      </div>
    </div>
  )
}
