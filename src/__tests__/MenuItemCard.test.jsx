import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import MenuItemCard from '../components/MenuItemCard.jsx'

const item = {
  id: 'x1',
  name: 'Nasi Lemak Ayam',
  description: 'Coconut rice',
  price: 7.5,
  category: 'Rice',
  available: true,
}

describe('MenuItemCard', () => {
  it('displays the name and price to two decimal places', () => {
    render(<MenuItemCard item={item} />)
    expect(screen.getByText('Nasi Lemak Ayam')).toBeInTheDocument()
    expect(screen.getByText('RM 7.50')).toBeInTheDocument()
  })

  it('passes the item to the add handler', async () => {
    const onAdd = vi.fn()
    render(<MenuItemCard item={item} onAdd={onAdd} />)
    await userEvent.click(screen.getByRole('button', { name: 'Add to cart' }))
    expect(onAdd).toHaveBeenCalledExactlyOnceWith(item)
  })

  it('disables ordering when the item is sold out', () => {
    render(<MenuItemCard item={{ ...item, available: false }} />)
    expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled()
  })
})
