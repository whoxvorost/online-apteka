import { Lock, LogIn, User } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { errorMessage } from '../api/client'
import AuthLayout from '../components/AuthLayout'
import Hint from '../components/Hint'
import { useAuth } from '../context/AuthContext'

const DEMO = [
  ['client', 'client12345', 'Клієнт'],
  ['social', 'client12345', 'Соціальний'],
  ['premium', 'client12345', 'Преміум'],
  ['pharmacist', 'pharm12345', 'Фармацевт'],
  ['admin', 'admin12345', 'Адмін'],
]

export function IconInput({ icon: Icon, ...props }) {
  return (
    <div className="relative">
      <Icon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input className="h-11 rounded-xl pl-9" {...props} />
    </div>
  )
}

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.username, form.password)
      toast.success('Вітаємо!')
      navigate(location.state?.from?.pathname || '/')
    } catch (err) {
      setError(err.response?.status === 401 ? 'Невірний логін або пароль' : errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Вхід" subtitle="Раді бачити вас знову">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <Label htmlFor="username">Логін</Label>
          <IconInput id="username" icon={User} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Пароль</Label>
          <IconInput
            id="password"
            icon={Lock}
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
        </div>
        {error && <div className="rounded-xl bg-destructive/10 px-4 py-2.5 text-sm text-destructive">{error}</div>}
        <Button size="lg" className="w-full shadow-lg shadow-teal/25" disabled={loading}>
          <LogIn /> Увійти
        </Button>
      </form>

      <div className="mt-6 rounded-2xl border border-dashed border-teal/40 bg-ice/40 p-4">
        <div className="mb-2 text-xs font-semibold tracking-wide text-teal-dark uppercase">Демо-акаунти</div>
        <div className="flex flex-wrap gap-2">
          {DEMO.map(([username, password, label]) => (
            <Hint key={username} text={`Логін ${username} — натисніть, щоб підставити`}>
              <button
                type="button"
                onClick={() => setForm({ username, password })}
                className="rounded-lg border border-border bg-white px-3 py-1 text-xs font-medium transition-colors hover:border-teal hover:text-teal-dark"
              >
                {label}
              </button>
            </Hint>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Немає акаунта?{' '}
        <Link to="/register" className="font-semibold text-teal-dark hover:underline">
          Зареєструватися
        </Link>
      </p>
    </AuthLayout>
  )
}
