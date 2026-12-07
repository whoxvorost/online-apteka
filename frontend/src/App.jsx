import { Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import CatalogPage from './pages/CatalogPage'
import LoginPage from './pages/LoginPage'
import ProductPage from './pages/ProductPage'
import RegisterPage from './pages/RegisterPage'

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
          <Route path="*" element={<div className="container">Сторінку не знайдено</div>} />
        </Routes>
      </main>
    </>
  )
}
