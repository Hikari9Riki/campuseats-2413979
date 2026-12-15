import { Link, useParams } from 'react-router'
import { useVendor } from '../hooks/useVendor.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'

function VendorPage() {
  const { id } = useParams()
  const { vendor, menu, loading, error } = useVendor(id)

  if (loading) return <Loading />
  if (error) {
    return (
      <ErrorMessage message={error} onRetry={() => window.location.reload()} />
    )
  }
  if (!vendor) {
    return (
      <div className="card">
        <h2>Vendor not found</h2>
        <p className="muted">We could not find a vendor with ID &ldquo;{id}&rdquo;.</p>
        <p><Link to="/">← Back to vendors</Link></p>
      </div>
    )
  }

  // Each cart line must know its vendor and owner, so orders can be split per vendor.
  const items = menu.map((item) => ({
    ...item,
    vendorName: vendor.name,
    vendorOwnerUid: vendor.ownerUid ?? null,
  }))

  return (
    <section>
      <p><Link to="/">← All vendors</Link></p>
      <div className="card vendor-card" style={{ marginBottom: '1.5rem' }}>
        <div className="thumb" aria-hidden="true">{vendor.name.charAt(0)}</div>
        <div>
          <h2>{vendor.name}</h2>
          <p className="muted">{vendor.location} &middot; {vendor.openHours}</p>
          <span className={vendor.isOpen ? 'status open' : 'status closed'}>
            {vendor.isOpen ? 'Open now' : 'Closed'}
          </span>
        </div>
      </div>

      <h2 className="section-title">Menu</h2>
      <MenuList items={items} />
    </section>
  )
}

export default VendorPage
