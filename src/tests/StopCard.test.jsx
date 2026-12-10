import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import StopCard from '../components/StopCard'

vi.mock('../hooks/useCurrentPhase', () => ({ useCurrentPhase: () => 'tokyo' }))

const full = {
  id: 'sensoji', name: 'Senso-ji', coords: [139.7966, 35.7148], type: 'temple',
  note: "Tokyo's oldest temple, with the huge red Kaminarimon gate.",
  cost: 'Free', hours: 'Grounds always open', practical: 'Ginza line from Shibuya (~30 min).',
  tips: 'Go before 9:30 while it is calm.',
}

describe('StopCard', () => {
  it('shows every detail of the stop', () => {
    render(<StopCard pin={full} phaseKey="tokyo" />)
    expect(screen.getByText('Senso-ji')).toBeInTheDocument()
    expect(screen.getByText(full.note)).toBeInTheDocument()
    expect(screen.getByText('Free')).toBeInTheDocument()
    expect(screen.getByText('Grounds always open')).toBeInTheDocument()
    expect(screen.getByText(full.practical)).toBeInTheDocument()
    expect(screen.getByText(full.tips)).toBeInTheDocument()
  })
  it('has a Directions button that opens Google Maps', () => {
    render(<StopCard pin={full} phaseKey="tokyo" />)
    const link = screen.getByRole('link', { name: /directions/i })
    expect(link).toHaveAttribute('href', expect.stringContaining('destination=35.7148,139.7966'))
    expect(link).toHaveAttribute('target', '_blank')
  })
  it('adds Naver Map in Seoul', () => {
    render(<StopCard pin={full} phaseKey="seoul" />)
    expect(screen.getByRole('link', { name: /naver map/i })).toBeInTheDocument()
  })
  it('leaves out what a stop does not have', () => {
    render(<StopCard pin={{ id: 'x', name: 'Just a name', type: 'food', note: '' }} phaseKey="tokyo" />)
    expect(screen.getByText('Just a name')).toBeInTheDocument()
    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.queryByTestId('stop-tip')).toBeNull()
    expect(screen.queryByTestId('stop-chips')).toBeNull()
  })
  it('shows a time-of-day label when given', () => {
    render(<StopCard pin={full} phaseKey="tokyo" when="Morning" />)
    expect(screen.getByText('Morning')).toBeInTheDocument()
  })
})

describe('StopCard number', () => {
  it('shows the same stop number as the map', () => {
    render(<StopCard pin={full} phaseKey="tokyo" number={2} />)
    expect(screen.getByLabelText('Stop 2')).toHaveTextContent('2')
  })
})

describe('StopCard prices', () => {
  it('shows dollars first with the yen after', () => {
    render(<StopCard pin={{ ...full, cost: 'Bowls from ¥500', tips: 'Draw a fortune (¥100).' }} phaseKey="tokyo" />)
    expect(screen.getByText('Bowls from $3 (¥500)')).toBeInTheDocument()
    expect(screen.getByText('Draw a fortune ($1 · ¥100).')).toBeInTheDocument()
  })
})
