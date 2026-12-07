import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../api/client'
import { PriceTag, ProductImage } from '../components/ProductCard'

export default function ProductPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [cities, setCities] = useState([])
  const [city, setCity] = useState('')

  useEffect(() => {
    api.get('/pharmacies/cities/').then(({ data }) => setCities(data))
  }, [])

  useEffect(() => {
    api.get(`/products/${id}/`, { params: city ? { city } : {} }).then(({ data }) => setProduct(data))
  }, [id, city])

  if (!product) return null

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
