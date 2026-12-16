import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import ProtectedRoute from '../components/ProtectedRoute.jsx'
import { useAuth } from '../hooks/useAuth.js'

vi.mock('../hooks/useAuth.js', () => ({ useAuth: vi.fn() }))

function renderOrders() {
  render(
    <MemoryRouter initialEntries={['/orders']}>
      <Routes>
        <Route path="/login" element={<p>Login page</p>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/orders" element={<p>Orders page</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  it('redirects a guest to login', () => {
    useAuth.mockReturnValue({ user: null, loading: false })
    renderOrders()
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('shows orders to a signed-in user', () => {
    useAuth.mockReturnValue({ user: { uid: 'u1' }, loading: false })
    renderOrders()
    expect(screen.getByText('Orders page')).toBeInTheDocument()
  })
})
