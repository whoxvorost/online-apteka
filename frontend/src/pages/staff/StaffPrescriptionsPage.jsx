import { useEffect, useState } from 'react'
import api, { errorMessage } from '../../api/client'
import StatusBadge from '../../components/StatusBadge'
import { formatDate } from '../../utils'

export default function StaffPrescriptionsPage() {
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('pending')
  const [comments, setComments] = useState({})
  const [error, setError] = useState('')

  const load = () =>
    api.get('/staff/prescriptions/', { params: { status: status || undefined, page_size: 50 } }).then(({ data }) => setItems(data.results))

  useEffect(() => {
    load()
  }, [status])

  const review = async (item, decision) => {
    setError('')
    try {
      await api.post(`/staff/prescriptions/${item.id}/${decision}/`, { comment: comments[item.id] || '' })
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="container">
      <h2 className="mb-3">Перевірка рецептів</h2>
      <ul className="nav nav-pills mb-3">
        {[
          ['pending', 'На перевірці'],
          ['approved', 'Підтверджені'],
          ['rejected', 'Відхилені'],
          ['', 'Усі'],
        ].map(([value, label]) => (
          <li className="nav-item" key={value}>
            <button className={`nav-link ${status === value ? 'active' : ''}`} onClick={() => setStatus(value)}>
              {label}
            </button>
          </li>
        ))}
      </ul>
      {error && <div className="alert alert-danger">{error}</div>}
      {items.length === 0 && <p className="text-muted">Рецептів немає.</p>}
      <div className="row g-3">
        {items.map((item) => (
          <div className="col-md-6" key={item.id}>
            <div className="card h-100">
              <div className="card-body">
                <div className="d-flex justify-content-between">
                  <h6>Рецепт №{item.number}</h6>
                  <StatusBadge status={item.status} label={item.status_display} />
                </div>
                <div>Пацієнт: {item.customer}</div>
                <div>Лікар: {item.doctor_name}</div>
                <div className="small text-muted">
                  Виданий {formatDate(item.issued_at)}, дійсний до {formatDate(item.expires_at)}
                </div>
                <div className="my-2">{item.product_names.join(', ')}</div>
                {item.image ? (
                  <a href={item.image} target="_blank" rel="noreferrer">
                    <img src={item.image} alt="Рецепт" className="img-thumbnail" style={{ maxHeight: 160 }} />
                  </a>
                ) : (
                  <div className="small text-muted">Фото не додано</div>
                )}
                {item.review_comment && <div className="small mt-2">Коментар: {item.review_comment}</div>}
                {item.status === 'pending' && (
                  <>
                    <input
                      className="form-control form-control-sm mt-3"
                      placeholder="Коментар для клієнта"
                      value={comments[item.id] || ''}
                      onChange={(e) => setComments({ ...comments, [item.id]: e.target.value })}
                    />
                    <div className="d-flex gap-2 mt-2">
                      <button className="btn btn-success btn-sm" onClick={() => review(item, 'approve')}>
                        Підтвердити
                      </button>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => review(item, 'reject')}>
                        Відхилити
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
