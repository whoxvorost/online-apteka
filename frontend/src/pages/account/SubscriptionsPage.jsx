import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/client'
import { formatDate } from '../../utils'

export default function SubscriptionsPage() {
  const [items, setItems] = useState([])

  const load = () => api.get('/stock-subscriptions/').then(({ data }) => setItems(data))

  useEffect(() => {
    load()
  }, [])

  const remove = (item) => api.delete(`/stock-subscriptions/${item.id}/`).then(load)

  if (items.length === 0) {
    return <p className="text-muted">Ви не очікуєте жодного товару. Підписатися можна на сторінці товару, якого немає в наявності.</p>
  }

  return (
    <table className="table bg-white">
      <thead>
        <tr>
          <th>Товар</th>
          <th>Аптека</th>
          <th>Підписка від</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id}>
            <td>
              <Link to={`/products/${item.product}`}>{item.product_name}</Link>
            </td>
            <td>{item.pharmacy_name || 'будь-яка'}</td>
            <td>{formatDate(item.created_at)}</td>
            <td className="text-end">
              <button className="btn btn-sm btn-outline-danger" onClick={() => remove(item)}>
                Відписатися
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
