import MenuItemCard from './MenuItemCard.jsx'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'

function MenuList({ items, vendor }) {
  const { addToCart, recordView } = useCart()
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
          onView={user && vendor ? () => recordView(item, vendor) : undefined}
        />
      ))}
    </div>
  )
}

export default MenuList
