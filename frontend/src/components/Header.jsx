import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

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
        </div>
        <div className="navbar-nav align-items-center gap-1">
          {user ? (
            <>
              <span className="navbar-text text-white me-2">{user.first_name || user.username}</span>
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
