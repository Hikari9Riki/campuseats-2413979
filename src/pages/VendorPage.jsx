import { Link, useParams } from 'react-router'
import { useVendors } from '../hooks/useVendors.js'
import { useCart } from '../hooks/useCart.js'
import { useAuth } from '../hooks/useAuth.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function VendorPage() {
  const { id } = useParams()
  const { vendors, loading, error, reload } = useVendors()
  const { recentlyViewed, clearRecentlyViewed } = useCart()
  const { user } = useAuth()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  const vendor = vendors.find((v) => v.id === id)

  if (!vendor) {
    return (
      <div className="card">
        <h2>Vendor not found</h2>
        <p className="muted">We could not find a vendor with ID &ldquo;{id}&rdquo;.</p>
        <p><Link to="/">← Back to vendors</Link></p>
      </div>
    )
  }

  return (
    <>
      <p><Link to="/">← All vendors</Link></p>
      <div className="card vendor-card" style={{ marginBottom: '1.5rem' }}>
        <div className="thumb" aria-hidden="true">{vendor.name.charAt(0)}</div>
        <div>
          <h2>{vendor.name}</h2>
          <p className="muted">{vendor.location}</p>
          <p className="muted">Open: {vendor.openHours}</p>
          <span className={vendor.isOpen ? 'status open' : 'status closed'}>
            {vendor.isOpen ? 'Open now' : 'Closed'}
          </span>
        </div>
      </div>

      {user && recentlyViewed.length > 0 && (
        <section style={{ marginBottom: '1.5rem' }}>
          <div className="row">
            <h2 className="section-title">Recently viewed</h2>
            <button
              type="button"
              className="btn btn-small"
              onClick={clearRecentlyViewed}
            >
              Clear
            </button>
          </div>
          <div className="grid">
            {recentlyViewed.map((item) => (
              <Link
                key={item.id}
                to={`/vendor/${item.vendorId}`}
                className="card"
              >
                <span className="tag">{item.category}</span>
                <h3>{item.name}</h3>
                <p className="muted">{item.vendorName}</p>
                {typeof item.price === 'number' && (
                  <p className="price">RM {item.price.toFixed(2)}</p>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      <h2 className="section-title">Menu</h2>
      <MenuList items={vendor.menu} vendor={vendor} />
    </>
  )
}

export default VendorPage
