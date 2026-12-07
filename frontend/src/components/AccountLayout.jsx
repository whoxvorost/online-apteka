import { Bell, ClipboardList, FileText, Gift, PackageSearch } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { pillClass } from './Pills'

const TABS = [
  ['/account', 'Профіль і бонуси', Gift],
  ['/account/orders', 'Мої замовлення', ClipboardList],
  ['/account/prescriptions', 'Мої рецепти', FileText],
  ['/account/reminders', 'Регулярні препарати', Bell],
  ['/account/subscriptions', 'Очікую наявність', PackageSearch],
]

export default function AccountLayout() {
  return (
    <>
      <nav className="mb-6 flex flex-wrap gap-2">
        {TABS.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => pillClass(isActive)}>
            <Icon className="size-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  )
}
