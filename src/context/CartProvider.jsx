import { useCallback, useMemo } from 'react'
import { CartContext } from './cart-context.js'
import { useLocalStorage } from '../hooks/useLocalStorage.js'

const EMPTY_LIST = []

export function CartProvider({ children }) {
  const [rawCart, setCart] = useLocalStorage('campuseats-cart', EMPTY_LIST)

  // Drop any legacy pre-Week-6 localStorage lines missing vendorId so Firestore batch writes never fail
  const cart = useMemo(
    () => rawCart.filter((line) => Boolean(line?.item?.vendorId)),
    [rawCart],
  )

  const addToCart = useCallback((item) => {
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
  }, [setCart])

  const changeQty = useCallback((itemId, delta) => {
    setCart((prev) =>
      prev
        .filter((line) => Boolean(line?.item?.vendorId))
        .map((line) =>
          line.item.id === itemId ? { ...line, qty: line.qty + delta } : line,
        )
        .filter((line) => line.qty > 0),
    )
  }, [setCart])

  const removeFromCart = useCallback((itemId) => {
    setCart((prev) =>
      prev.filter((line) => Boolean(line?.item?.vendorId) && line.item.id !== itemId),
    )
  }, [setCart])

  const clearCart = useCallback(() => {
    setCart(EMPTY_LIST)
  }, [setCart])

  const value = useMemo(() => {
    const count = cart.reduce((sum, line) => sum + line.qty, 0)
    const total = cart.reduce((sum, line) => sum + line.item.price * line.qty, 0)

    return { cart, count, total, addToCart, changeQty, removeFromCart, clearCart }
  }, [cart, addToCart, changeQty, removeFromCart, clearCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
