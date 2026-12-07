import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import { PriceTag, ProductImage } from '../components/ProductCard'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'

export default function ProductPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [cities, setCities] = useState([])
  const [city, setCity] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState(null)
  const { user } = useAuth()
  const { setCartCount } = useShop()
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/pharmacies/cities/').then(({ data }) => setCities(data))
  }, [])

  useEffect(() => {
    api.get(`/products/${id}/`, { params: city ? { city } : {} }).then(({ data }) => setProduct(data))
  }, [id, city])

  if (!product) return null

  const inStock = product.availability.some((a) => a.quantity > 0)
  const isClient = user?.role === 'client'

  const requireClient = () => {
    if (!user) navigate('/login', { state: { from: { pathname: `/products/${id}` } } })
    return isClient
  }

  const addToCart = async () => {
    if (!requireClient()) return
    try {
      const { data } = await api.post('/cart/items/', { product_id: product.id, quantity })
      setCartCount(data.count)
      setMessage({ type: 'success', text: 'Додано в кошик' })
    } catch (err) {
      setMessage({ type: 'danger', text: errorMessage(err) })
    }
  }

  const subscribe = async () => {
    if (!requireClient()) return
    await api.post('/stock-subscriptions/', { product: product.id })
    setMessage({ type: 'info', text: "Ми повідомимо, щойно товар з'явиться в наявності" })
  }

  return (
    <div className="container">
      <Link to="/" className="d-inline-block mb-3">
        ← До каталогу
      </Link>
      <div className="row g-4">
        <div className="col-md-4">
          <div className="card">
            <ProductImage product={product} />
          </div>
        </div>
        <div className="col-md-8">
          <div className="text-muted">{product.category_name}</div>
          <h2>{product.name}</h2>
          <div className="mb-2">Виробник: {product.manufacturer_name}</div>
          <div className="mb-3">
            {product.is_prescription && <span className="badge bg-warning text-dark me-1">Відпускається за рецептом</span>}
            {product.social_eligible && <span className="badge bg-info text-dark">Діє соціальна знижка</span>}
          </div>
          <PriceTag product={product} />
          <p className="mt-3">{product.description}</p>
          {message && <div className={`alert alert-${message.type} py-2`}>{message.text}</div>}
          {(!user || isClient) && (
            <div className="d-flex gap-2 align-items-center">
              {product.total_stock > 0 && (
                <>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    className="form-control"
                    style={{ width: 90 }}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                  />
                  <button className="btn btn-success" onClick={addToCart}>
                    У кошик
                  </button>
                </>
              )}
              {!inStock && (
                <button className="btn btn-outline-success" onClick={subscribe}>
                  Повідомити про наявність
                </button>
              )}
            </div>
          )}
          {product.is_prescription && (
            <p className="small text-muted mt-2">Для оформлення потрібен рецепт, підтверджений фармацевтом.</p>
          )}
        </div>
      </div>

      <div className="card mt-4">
        <div className="card-header d-flex justify-content-between align-items-center">
          <strong>Наявність в аптеках</strong>
          <select className="form-select form-select-sm w-auto" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="">Усі міста</option>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <table className="table mb-0">
          <thead>
            <tr>
              <th>Аптека</th>
              <th>Адреса</th>
              <th>Години роботи</th>
              <th>Кількість</th>
            </tr>
          </thead>
          <tbody>
            {product.availability.map(({ pharmacy, quantity }) => (
              <tr key={pharmacy.id}>
                <td>{pharmacy.name}</td>
                <td>
                  {pharmacy.city}, {pharmacy.address}
                </td>
                <td>{pharmacy.working_hours}</td>
                <td>{quantity > 0 ? <span className="text-success">{quantity} шт.</span> : <span className="text-secondary">немає</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
