import { Route, Routes } from 'react-router-dom'
import AccountLayout from './components/AccountLayout'
import Footer from './components/Footer'
import Header from './components/Header'
import ProtectedRoute from './components/ProtectedRoute'
import CartPage from './pages/CartPage'
import CatalogPage from './pages/CatalogPage'
import CheckoutPage from './pages/CheckoutPage'
import LoginPage from './pages/LoginPage'
import NotificationsPage from './pages/NotificationsPage'
import ProductPage from './pages/ProductPage'
import NotFound from './pages/NotFound'
import RegisterPage from './pages/RegisterPage'
import OrdersPage from './pages/account/OrdersPage'
import PrescriptionsPage from './pages/account/PrescriptionsPage'
import ProfilePage from './pages/account/ProfilePage'
import RemindersPage from './pages/account/RemindersPage'
import SubscriptionsPage from './pages/account/SubscriptionsPage'
import AdminLoyaltyPage from './pages/admin/AdminLoyaltyPage'
import AdminProductsPage from './pages/admin/AdminProductsPage'
import AdminPromotionsPage from './pages/admin/AdminPromotionsPage'
import AdminStatsPage from './pages/admin/AdminStatsPage'
import StaffOrdersPage from './pages/staff/StaffOrdersPage'
import StaffPrescriptionsPage from './pages/staff/StaffPrescriptionsPage'

const client = (page) => <ProtectedRoute roles={['client']}>{page}</ProtectedRoute>
const staff = (page) => <ProtectedRoute roles={['pharmacist', 'admin']}>{page}</ProtectedRoute>
const admin = (page) => <ProtectedRoute roles={['admin']}>{page}</ProtectedRoute>

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6">
        <Routes>
          <Route path="/" element={<CatalogPage />} />
          <Route path="/products/:id" element={<ProductPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/cart" element={client(<CartPage />)} />
          <Route path="/checkout" element={client(<CheckoutPage />)} />
          <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
          <Route path="/account" element={client(<AccountLayout />)}>
            <Route index element={<ProfilePage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="prescriptions" element={<PrescriptionsPage />} />
            <Route path="reminders" element={<RemindersPage />} />
            <Route path="subscriptions" element={<SubscriptionsPage />} />
          </Route>
          <Route path="/staff/orders" element={staff(<StaffOrdersPage />)} />
          <Route path="/staff/prescriptions" element={staff(<StaffPrescriptionsPage />)} />
          <Route path="/admin/products" element={admin(<AdminProductsPage />)} />
          <Route path="/admin/loyalty" element={admin(<AdminLoyaltyPage />)} />
          <Route path="/admin/promotions" element={admin(<AdminPromotionsPage />)} />
          <Route path="/admin/stats" element={admin(<AdminStatsPage />)} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
