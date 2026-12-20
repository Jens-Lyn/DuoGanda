import { render, screen } from '@testing-library/react'

import { describe, expect, it } from 'vitest'

import { StrengthDots } from './StrengthDots'

describe('StrengthDots', () => {
  it('renders 5 dots by default', () => {
    const { container } = render(<StrengthDots strength={3} />)
    const dots = container.querySelectorAll('span span')
    expect(dots).toHaveLength(5)
  })

  it('renders correct number of filled dots', () => {
    const { container } = render(<StrengthDots strength={3} />)
    const filled = container.querySelectorAll('.text-uganda-yellow')
    expect(filled).toHaveLength(3)
  })

  it('renders correct number of empty dots', () => {
    const { container } = render(<StrengthDots strength={2} />)
    const empty = container.querySelectorAll('.text-uganda-light-grey')
    expect(empty).toHaveLength(3)
  })

  it('handles strength 0 (all empty)', () => {
    const { container } = render(<StrengthDots strength={0} />)
    const filled = container.querySelectorAll('.text-uganda-yellow')
    expect(filled).toHaveLength(0)
  })

  it('handles strength 5 (all filled)', () => {
    const { container } = render(<StrengthDots strength={5} />)
    const filled = container.querySelectorAll('.text-uganda-yellow')
    expect(filled).toHaveLength(5)
  })

  it('shows strength in title attribute', () => {
    render(<StrengthDots strength={4} />)
    expect(screen.getByTitle('Strength: 4/5')).toBeInTheDocument()
  })

  it('respects custom max value', () => {
    const { container } = render(<StrengthDots strength={3} max={10} />)
    const dots = container.querySelectorAll('span span')
    expect(dots).toHaveLength(10)
  })
})
