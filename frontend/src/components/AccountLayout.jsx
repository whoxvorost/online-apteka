import { NavLink, Outlet } from 'react-router-dom'

const TABS = [
  ['/account', 'Профіль і бонуси'],
  ['/account/orders', 'Мої замовлення'],
  ['/account/prescriptions', 'Мої рецепти'],
  ['/account/reminders', 'Регулярні препарати'],
  ['/account/subscriptions', 'Очікую наявність'],
]

export default function AccountLayout() {
  return (
    <div className="container">
      <ul className="nav nav-pills mb-4">
        {TABS.map(([to, label]) => (
          <li className="nav-item" key={to}>
            <NavLink className="nav-link" to={to} end>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
      <Outlet />
    </div>
  )
}
