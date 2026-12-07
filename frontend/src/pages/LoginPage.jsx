import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await login(form.username, form.password)
      navigate(location.state?.from?.pathname || '/')
    } catch (err) {
      setError(err.response?.status === 401 ? 'Невірний логін або пароль' : errorMessage(err))
    }
  }

  return (
    <div className="container" style={{ maxWidth: 420 }}>
      <form className="card card-body" onSubmit={handleSubmit}>
        <h3 className="mb-3">Вхід</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <input
          className="form-control mb-2"
          placeholder="Логін"
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          required
        />
        <input
          className="form-control mb-3"
          type="password"
          placeholder="Пароль"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button className="btn btn-success">Увійти</button>
        <div className="mt-3 small">
          Немає акаунта? <Link to="/register">Зареєструватися</Link>
        </div>
      </form>
    </div>
  )
}
