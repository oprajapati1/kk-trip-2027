import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import RainPlanCard from '../features/today/RainPlanCard'
import { useAppStore } from '../store/useAppStore'

beforeEach(() => useAppStore.setState({ rainDays: {} }))

const day = { date: '2027-06-04', rainPlan: 'Namba Parks and Shinsaibashi arcade' }

describe('RainPlanCard', () => {
  it('shows the plan when rain is coming', () => { render(<RainPlanCard day={day} rainSoon />); expect(screen.getByText(/Namba Parks/)).toBeInTheDocument() })
  it('offers the manual switch otherwise', () => {
    render(<RainPlanCard day={day} rainSoon={false} />)
    expect(screen.queryByText(/Namba Parks/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /it's raining/i }))
    expect(screen.getByText(/Namba Parks/)).toBeInTheDocument()
  })
  it('renders nothing without a rain plan', () => { const { container } = render(<RainPlanCard day={{ date: '2027-06-08' }} rainSoon />); expect(container).toBeEmptyDOMElement() })
})
