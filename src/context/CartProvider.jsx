import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'
import { useAuth } from '../hooks/useAuth.js'

const EMPTY_LIST = []

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useLocalStorage('campuseats-cart', EMPTY_LIST)
  const [orders, setOrders] = useLocalStorage('campuseats-orders', EMPTY_LIST)

  // Personal feature (matric last digit 9): Recently viewed items saved per user
  // under 'ce-recent-' + user.uid; guests pass null so nothing is saved.
  const recentKey = user ? 'ce-recent-' + user.uid : null
  const [recentlyViewed, setRecentlyViewed] = useLocalStorage(recentKey, EMPTY_LIST)

  const count = cart.reduce((sum, line) => sum + line.qty, 0)
  const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0)

  function addToCart(item) {
    setCart((prev) => {
      const existing = prev.find((line) => line.item.id === item.id)
      if (existing) {
        return prev.map((line) =>
          line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line
        )
      }
      return [...prev, { item, qty: 1 }]
    })
  }

  function changeQty(itemId, delta) {
    setCart((prev) =>
      prev
        .map((line) =>
          line.item.id === itemId ? { ...line, qty: line.qty + delta } : line
        )
        .filter((line) => line.qty > 0)
    )
  }

  function removeFromCart(itemId) {
    setCart((prev) => prev.filter((line) => line.item.id !== itemId))
  }

  function placeOrder(details) {
    const newOrder = {
      id: `ORD-${Date.now()}`,
      ...details,
      items: cart,
      total,
      placedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setOrders((prev) => [newOrder, ...prev])
    setCart(EMPTY_LIST)
    return newOrder
  }

  // Personal feature (last digit 9): save recently viewed item for signed-in users
  function recordView(item, vendor) {
    if (!user) return
    const entry = {
      id: item.id,
      name: item.name,
      price: item.price,
      category: item.category,
      vendorId: vendor.id,
      vendorName: vendor.name,
    }
    setRecentlyViewed((prev) =>
      [entry, ...prev.filter((v) => v.id !== item.id)].slice(0, 5)
    )
  }

  function clearRecentlyViewed() {
    setRecentlyViewed(EMPTY_LIST)
    if (user?.uid) {
      window.localStorage.removeItem('ce-recent-' + user.uid)
    }
  }

  const value = {
    cart,
    orders,
    count,
    total,
    addToCart,
    changeQty,
    removeFromCart,
    placeOrder,
    recentlyViewed,
    recordView,
    clearRecentlyViewed,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
