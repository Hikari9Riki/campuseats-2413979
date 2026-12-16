import { memo } from 'react'

function MenuItemCard({ item, onAdd, onView }) {
  return (
    <article className="card menu-card">
      {item.photoUrl ? (
        <img className="photo" src={item.photoUrl} alt={item.name} />
      ) : (
        <div className="thumb" aria-hidden="true">{item.name.charAt(0)}</div>
      )}
      <p className="tag">{item.category}</p>
      <h3>{item.name}</h3>
      <p className="muted">{item.description}</p>
      <p className="price">RM {Number(item.price).toFixed(2)}</p>
      <button type="button" className="btn" disabled={!item.available} onClick={() => onAdd(item)}>
        {item.available ? 'Add to cart' : 'Sold out'}
      </button>
      {onView && (
        <button type="button" className="view-link" onClick={() => onView(item)}>
          View item →
        </button>
      )}
    </article>
  )
}

export default memo(MenuItemCard)
