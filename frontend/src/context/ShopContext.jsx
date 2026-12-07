import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../api/client'
import { useAuth } from './AuthContext'

const ShopContext = createContext(null)

export function ShopProvider({ children }) {
  const { user } = useAuth()
  const [cartCount, setCartCount] = useState(0)
  const [unread, setUnread] = useState(0)

  const refreshCounters = useCallback(async () => {
    if (!user) return
    const requests = [api.get('/notifications/unread-count/')]
    if (user.role === 'client') requests.push(api.get('/cart/'))
    const [notifications, cart] = await Promise.all(requests)
    setUnread(notifications.data.unread)
    setCartCount(cart ? cart.data.count : 0)
  }, [user])

  useEffect(() => {
    if (!user) return
    refreshCounters()
    const timer = setInterval(refreshCounters, 30000)
    return () => clearInterval(timer)
  }, [user, refreshCounters])

  return (
    <ShopContext.Provider value={{ cartCount: user ? cartCount : 0, unread: user ? unread : 0, setCartCount, refreshCounters }}>
      {children}
    </ShopContext.Provider>
  )
}

export function useShop() {
  return useContext(ShopContext)
}
