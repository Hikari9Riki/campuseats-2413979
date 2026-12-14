import MenuItemCard from './MenuItemCard.jsx'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import { recordRecentItem } from '../services/recent.js'

function MenuList({ items }) {
  const { addToCart } = useCart()
  const { user } = useAuth()

  if (items.length === 0) {
    return <p className="muted">No items on this menu yet.</p>
  }

  return (
    <div className="grid">
      {items.map((item) => (
        <MenuItemCard
          key={item.id}
          item={item}
          onAdd={() => addToCart(item)}
          onView={user ? () => recordRecentItem(user.uid, item) : undefined}
        />
      ))}
    </div>
  )
}

export default MenuList
