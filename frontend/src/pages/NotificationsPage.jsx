import { useEffect, useState } from 'react'
import api from '../api/client'
import { useShop } from '../context/ShopContext'
import { formatDateTime } from '../utils'

const ICONS = {
  order: '📦',
  bonus: '🎁',
  stock: '✅',
  promotion: '🏷️',
  reminder: '⏰',
  prescription: '📄',
}

export default function NotificationsPage() {
  const [items, setItems] = useState([])
  const { refreshCounters } = useShop()

  const load = () => api.get('/notifications/', { params: { page_size: 50 } }).then(({ data }) => setItems(data.results))

  useEffect(() => {
    load()
  }, [])

  const markRead = async (item) => {
    if (item.is_read) return
    await api.post(`/notifications/${item.id}/read/`)
    load()
    refreshCounters()
  }

  const readAll = async () => {
    await api.post('/notifications/read-all/')
    load()
    refreshCounters()
  }

  return (
    <div className="container" style={{ maxWidth: 760 }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Сповіщення</h2>
        {items.some((item) => !item.is_read) && (
          <button className="btn btn-outline-success btn-sm" onClick={readAll}>
            Позначити всі прочитаними
          </button>
        )}
      </div>
      {items.length === 0 && <p className="text-muted">Сповіщень немає.</p>}
      <div className="list-group">
        {items.map((item) => (
          <button
            key={item.id}
            className={`list-group-item list-group-item-action ${item.is_read ? '' : 'list-group-item-success'}`}
            onClick={() => markRead(item)}
          >
            <div className="d-flex justify-content-between">
              <strong>
                {ICONS[item.kind]} {item.title}
              </strong>
              <small className="text-muted">{formatDateTime(item.created_at)}</small>
            </div>
            <div className="small">{item.message}</div>
          </button>
        ))}
      </div>
    </div>
  )
}
