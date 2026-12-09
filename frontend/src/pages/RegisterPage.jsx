import { AtSign, Home, Lock, MapPin, Phone, User, UserPlus, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import api, { errorMessage } from '../api/client'
import AuthLayout from '../components/AuthLayout'
import { InfoHint } from '../components/Hint'
import { useAuth } from '../context/AuthContext'
import { IconInput } from './LoginPage'

const FIELDS = [
  ['first_name', "Ім'я", 'text', true, UserRound],
  ['last_name', 'Прізвище', 'text', true, UserRound],
  ['username', 'Логін', 'text', true, User],
  ['email', 'Email', 'email', true, AtSign],
  ['password', 'Пароль', 'password', true, Lock, 'Щонайменше 8 символів, не лише цифри і не схожий на логін'],
  ['phone', 'Телефон', 'tel', false, Phone],
  ['city', 'Місто', 'text', false, MapPin, 'Підставимо аптеки вашого міста під час оформлення'],
  ['address', 'Адреса доставки', 'text', false, Home, "Для доставки кур'єром, можна змінити пізніше"],
]

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/auth/register/', form)
      await login(form.username, form.password)
      toast.success('Акаунт створено. Ласкаво просимо!')
      navigate('/')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Реєстрація" subtitle="Створіть акаунт за хвилину">
      <form className="grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
        {FIELDS.map(([name, label, type, required, icon, hint]) => (
          <div key={name} className={`space-y-1.5 ${name === 'address' ? 'sm:col-span-2' : ''}`}>
            <Label htmlFor={name} className="flex items-center gap-1.5">
              {label}
              {required && <span className="text-[#c4553f]">*</span>}
              {hint && <InfoHint text={hint} />}
            </Label>
            <IconInput
              id={name}
              icon={icon}
              type={type}
              required={required}
              value={form[name] || ''}
              onChange={(e) => setForm({ ...form, [name]: e.target.value })}
            />
          </div>
        ))}
        {error && <div className="rounded-xl bg-destructive/10 px-4 py-2.5 text-sm text-destructive sm:col-span-2">{error}</div>}
        <Button size="lg" className="shadow-lg shadow-teal/25 sm:col-span-2" disabled={loading}>
          <UserPlus /> Зареєструватися
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Вже є акаунт?{' '}
        <Link to="/login" className="font-semibold text-teal-dark hover:underline">
          Увійти
        </Link>
      </p>
    </AuthLayout>
  )
}
