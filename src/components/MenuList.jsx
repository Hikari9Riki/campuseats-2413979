import { useCallback } from 'react'
import MenuItemCard from './MenuItemCard.jsx'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { recordRecentItem } from '../services/recent.js'

function MenuList({ items }) {
  const { addToCart } = useCart()
  const { user } = useAuth()
  const uid = user?.uid
  const handleView = useCallback((item) => recordRecentItem(uid, item), [uid])

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }

  return (
    <div className="grid">
      {items.map((item) => (
        <MenuItemCard
          key={item.id}
          item={item}
          onAdd={addToCart}
          onView={uid ? handleView : undefined}
        />
      ))}
    </div>
  )
}

export default MenuList
