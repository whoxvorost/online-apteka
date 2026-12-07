import { Route, Routes } from 'react-router-dom'
import AccountLayout from './components/AccountLayout'
import Header from './components/Header'
import ProtectedRoute from './components/ProtectedRoute'
import CartPage from './pages/CartPage'
import CatalogPage from './pages/CatalogPage'
import CheckoutPage from './pages/CheckoutPage'
import LoginPage from './pages/LoginPage'
import NotificationsPage from './pages/NotificationsPage'
import ProductPage from './pages/ProductPage'
import RegisterPage from './pages/RegisterPage'
import OrdersPage from './pages/account/OrdersPage'
import PrescriptionsPage from './pages/account/PrescriptionsPage'
import ProfilePage from './pages/account/ProfilePage'
import RemindersPage from './pages/account/RemindersPage'
import SubscriptionsPage from './pages/account/SubscriptionsPage'

const client = (page) => <ProtectedRoute roles={['client']}>{page}</ProtectedRoute>

export default function App() {
  return (
    <>
      <Header />
      <main className="pb-5">
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/products/:id" element={<ProductPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/cart" element={client(<CartPage />)} />
          <Route path="/checkout" element={client(<CheckoutPage />)} />
          <Route path="/notifications" element={<ProtectedRoute>{<NotificationsPage />}</ProtectedRoute>} />
          <Route path="/account" element={client(<AccountLayout />)}>
            <Route index element={<ProfilePage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="prescriptions" element={<PrescriptionsPage />} />
            <Route path="reminders" element={<RemindersPage />} />
            <Route path="subscriptions" element={<SubscriptionsPage />} />
          </Route>
          <Route path="*" element={<div className="container">Сторінку не знайдено</div>} />
        </Routes>
      </main>
    </>
  )
}
