import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { errorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'

const FIELDS = [
  ['username', 'Логін', 'text', true],
  ['email', 'Email', 'email', true],
  ['password', 'Пароль', 'password', true],
  ['first_name', 'Ім\'я', 'text', true],
  ['last_name', 'Прізвище', 'text', true],
  ['phone', 'Телефон', 'tel', false],
  ['city', 'Місто', 'text', false],
  ['address', 'Адреса доставки', 'text', false],
]

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({})
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/auth/register/', form)
      await login(form.username, form.password)
      navigate('/')
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="container" style={{ maxWidth: 480 }}>
      <form className="card card-body" onSubmit={handleSubmit}>
        <h3 className="mb-3">Реєстрація</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        {FIELDS.map(([name, label, type, required]) => (
          <div className="mb-2" key={name}>
            <label className="form-label small mb-1">{label}</label>
            <input
              className="form-control"
              type={type}
              required={required}
              value={form[name] || ''}
              onChange={(e) => setForm({ ...form, [name]: e.target.value })}
            />
          </div>
        ))}
        <button className="btn btn-success mt-2">Зареєструватися</button>
      </form>
    </div>
  )
}
