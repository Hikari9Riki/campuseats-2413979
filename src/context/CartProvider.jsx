import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

const EMPTY_LIST = []

export function CartProvider({ children }) {
  const [rawCart, setCart] = useLocalStorage('campuseats-cart', EMPTY_LIST)

  // Drop any legacy pre-Week-6 localStorage lines missing vendorId so Firestore batch writes never fail
  const cart = rawCart.filter((line) => Boolean(line?.item?.vendorId))

  const count = cart.reduce((sum, line) => sum + line.qty, 0)
  const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0)

  function addToCart(item) {
    setCart((prev) => {
      const valid = prev.filter((line) => Boolean(line?.item?.vendorId))
      const existing = valid.find((line) => line.item.id === item.id)
      if (existing) {
        return valid.map((line) =>
          line.item.id === item.id ? { ...line, qty: line.qty + 1 } : line,
        )
      }
      return [...valid, { item, qty: 1 }]
    })
  }

  function changeQty(itemId, delta) {
    setCart((prev) =>
      prev
        .filter((line) => Boolean(line?.item?.vendorId))
        .map((line) =>
          line.item.id === itemId ? { ...line, qty: line.qty + delta } : line,
        )
        .filter((line) => line.qty > 0),
    )
  }

  function removeFromCart(itemId) {
    setCart((prev) =>
      prev.filter((line) => Boolean(line?.item?.vendorId) && line.item.id !== itemId),
    )
  }

  function clearCart() {
    setCart(EMPTY_LIST)
  }

  const value = {
    cart,
    count,
    total,
    addToCart,
    changeQty,
    removeFromCart,
    clearCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
