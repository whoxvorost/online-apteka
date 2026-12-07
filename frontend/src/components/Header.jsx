import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useShop } from '../context/ShopContext'

export default function Header() {
  const { user, logout } = useAuth()
  const { cartCount, unread } = useShop()
  const navigate = useNavigate()
  const isStaff = user && ['pharmacist', 'admin'].includes(user.role)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-success mb-4">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/">
          ✚ Інтернет-аптека
        </Link>
        <div className="navbar-nav me-auto">
          <NavLink className="nav-link" to="/" end>
            Каталог
          </NavLink>
          {isStaff && (
            <>
              <NavLink className="nav-link" to="/staff/orders">
                Замовлення
              </NavLink>
              <NavLink className="nav-link" to="/staff/prescriptions">
                Рецепти
              </NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <>
              <NavLink className="nav-link" to="/admin/promotions">
                Акції
              </NavLink>
              <NavLink className="nav-link" to="/admin/stats">
                Статистика
              </NavLink>
              <a className="nav-link" href="http://localhost:8000/admin/" target="_blank" rel="noreferrer">
                Django admin
              </a>
            </>
          )}
        </div>
        <div className="navbar-nav align-items-center gap-1">
          {user ? (
            <>
              {user.role === 'client' && (
                <NavLink className="nav-link" to="/cart">
                  🛒 Кошик {cartCount > 0 && <span className="badge bg-light text-success">{cartCount}</span>}
                </NavLink>
              )}
              <NavLink className="nav-link" to="/notifications" title="Сповіщення">
                🔔 {unread > 0 && <span className="badge bg-danger notification-dot">{unread}</span>}
              </NavLink>
              {user.role === 'client' && (
                <NavLink className="nav-link" to="/account">
                  {user.first_name || user.username}
                </NavLink>
              )}
              {user.role !== 'client' && <span className="navbar-text text-white mx-2">{user.first_name || user.username}</span>}
              <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                Вийти
              </button>
            </>
          ) : (
            <>
              <NavLink className="nav-link" to="/login">
                Увійти
              </NavLink>
              <NavLink className="nav-link" to="/register">
                Реєстрація
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
