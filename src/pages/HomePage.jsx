import { Link } from 'react-router'
import { useVendors } from '../hooks/useVendors.js'
import { useAuth } from '../hooks/useAuth.js'
import { useRecentItems } from '../hooks/useRecentItems.js'
import VendorCard from '../components/VendorCard.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function HomePage() {
  const { vendors, loading, error, reload } = useVendors()
  const { user } = useAuth()
  const { recentItems, error: recentError, clearRecent } = useRecentItems()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  const viewedItems = user
    ? recentItems.filter((item) => item && item.vendorId)
    : []

  return (
    <>
      <section>
        <h2 className="section-title">Choose a vendor</h2>
        <div className="vendor-grid">
          {vendors.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </div>
      </section>

      <section>
        <div className="row">
          <h2 className="section-title">Recently viewed</h2>
          {user && viewedItems.length > 0 && (
            <button
              type="button"
              className="btn btn-small"
              onClick={clearRecent}
            >
              Clear
            </button>
          )}
        </div>

        {recentError && (
          <p className="field-error" role="alert">{recentError}</p>
        )}

        {!user ? (
          <p className="muted">
            <Link to="/login">Log in</Link> to track your recently viewed items.
          </p>
        ) : viewedItems.length === 0 ? (
          <p className="muted">
            No items viewed yet. Open a vendor menu and click “View item →” on any dish.
          </p>
        ) : (
          <div className="grid">
            {viewedItems.map((item) => (
              <Link
                key={item.id}
                to={`/vendor/${item.vendorId}`}
                className="card"
              >
                {item.category && <span className="tag">{item.category}</span>}
                <h3>{item.name}</h3>
                <p className="muted">{item.vendorName}</p>
                {typeof item.price === 'number' && (
                  <p className="price">RM {item.price.toFixed(2)}</p>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  )
}

export default HomePage
