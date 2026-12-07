import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/client'
import { useShop } from '../context/ShopContext'
import { formatPrice } from '../utils'

export default function CartPage() {
  const [cart, setCart] = useState(null)
  const { setCartCount } = useShop()
  const navigate = useNavigate()

  const update = ({ data }) => {
    setCart(data)
    setCartCount(data.count)
  }

  useEffect(() => {
    api.get('/cart/').then(update)
  }, [])

  const changeQuantity = (item, quantity) => {
    if (quantity < 1) return
    api.patch(`/cart/items/${item.id}/`, { quantity }).then(update)
  }

  const remove = (item) => api.delete(`/cart/items/${item.id}/`).then(update)

  if (!cart) return null

  return (
    <div className="container">
      <h2 className="mb-4">Кошик</h2>
      {cart.items.length === 0 ? (
        <div className="card card-body text-center">
          <p className="mb-3">Кошик порожній.</p>
          <Link to="/" className="btn btn-success align-self-center">
            Перейти до каталогу
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="card">
              <ul className="list-group list-group-flush">
                {cart.items.map((item) => (
                  <li key={item.id} className="list-group-item d-flex align-items-center gap-3">
                    <div className="flex-grow-1">
                      <Link to={`/products/${item.product.id}`} className="fw-semibold text-decoration-none">
                        {item.product.name}
                      </Link>
                      <div className="small text-muted">
                        {formatPrice(item.product.final_price)} / шт.
                        {item.product.is_prescription && <span className="badge bg-warning text-dark ms-2">За рецептом</span>}
                      </div>
                    </div>
                    <div className="input-group" style={{ width: 120 }}>
                      <button className="btn btn-outline-secondary" onClick={() => changeQuantity(item, item.quantity - 1)}>
                        −
                      </button>
                      <input className="form-control text-center" value={item.quantity} readOnly />
                      <button className="btn btn-outline-secondary" onClick={() => changeQuantity(item, item.quantity + 1)}>
                        +
                      </button>
                    </div>
                    <div className="fw-bold" style={{ width: 100, textAlign: 'right' }}>
                      {formatPrice(item.product.final_price * item.quantity)}
                    </div>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => remove(item)} title="Видалити">
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="card card-body">
              <div className="d-flex justify-content-between fs-5 mb-3">
                <span>Разом:</span>
                <strong>{formatPrice(cart.total)}</strong>
              </div>
              <p className="small text-muted">Знижки за категорією клієнта, доставка та бонуси розраховуються при оформленні.</p>
              <button className="btn btn-success" onClick={() => navigate('/checkout')}>
                Оформити замовлення
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
