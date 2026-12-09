import { Clock, MapPin, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import Logo from './Logo'

export default function Footer() {
  const [cities, setCities] = useState([])

  useEffect(() => {
    api.get('/pharmacies/cities/').then(({ data }) => setCities(data))
  }, [])

  return (
    <footer className="mt-16 bg-coal text-ice/75">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="space-y-3 md:col-span-2">
          <Logo light />
          <p className="max-w-sm text-sm">
            Ліки та товари для здоров’я з доставкою додому або самовивозом з найближчої аптеки. Бонуси з кожної покупки та знижки для
            пільговиків.
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold text-white">Покупцям</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-white" to="/">Каталог</Link></li>
            <li><Link className="hover:text-white" to="/account">Бонусна картка</Link></li>
            <li><Link className="hover:text-white" to="/account/prescriptions">Завантажити рецепт</Link></li>
            <li><Link className="hover:text-white" to="/account/reminders">Нагадування про ліки</Link></li>
          </ul>
        </div>
        <div className="space-y-3 text-sm">
          <h3 className="mb-3 font-semibold text-white">Наші аптеки</h3>
          <p className="flex gap-2"><MapPin className="size-4 shrink-0 text-teal" /> {new Intl.ListFormat('uk').format(cities)}</p>
          <p className="flex gap-2"><Clock className="size-4 shrink-0 text-teal" /> Щодня, є цілодобові</p>
          <p className="flex gap-2"><ShieldCheck className="size-4 shrink-0 text-teal" /> Рецепти перевіряє фармацевт</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-ice/50">© {new Date().getFullYear()} Волошка — інтернет-аптека</div>
    </footer>
  )
}
