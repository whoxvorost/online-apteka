import { Link } from 'react-router-dom'
import { formatPrice } from '../utils'

export function ProductImage({ product }) {
  return <div className="product-image">{product.image ? <img src={product.image} alt={product.name} /> : '💊'}</div>
}

export function PriceTag({ product }) {
  return (
    <div>
      {product.promo_percent > 0 && <div className="old-price">{formatPrice(product.price)}</div>}
      <span className="fs-5 fw-bold text-success">{formatPrice(product.final_price)}</span>
      {product.promo_percent > 0 && <span className="badge bg-danger ms-2">−{product.promo_percent}%</span>}
    </div>
  )
}

export default function ProductCard({ product }) {
  return (
    <div className="card h-100 product-card">
      <Link to={`/products/${product.id}`}>
        <ProductImage product={product} />
      </Link>
      <div className="card-body d-flex flex-column">
        <div className="small text-muted">{product.category_name}</div>
        <Link to={`/products/${product.id}`} className="text-decoration-none text-dark fw-semibold">
          {product.name}
        </Link>
        <div className="small text-muted mb-2">{product.manufacturer_name}</div>
        <div className="mb-2">
          {product.is_prescription && <span className="badge bg-warning text-dark me-1">За рецептом</span>}
          {product.social_eligible && <span className="badge bg-info text-dark me-1">Соц. знижка</span>}
          {product.total_stock > 0 ? (
            <span className="badge bg-light text-success border">В наявності</span>
          ) : (
            <span className="badge bg-light text-secondary border">Немає</span>
          )}
        </div>
        <div className="mt-auto">
          <PriceTag product={product} />
        </div>
      </div>
    </div>
  )
}
