import { describe, expect, it } from '@jest/globals'
import { errorMessage, translateApiMessage } from './errors'

describe('translateApiMessage()', () => {
  it('turns an API key into its sentence', () => {
    expect(translateApiMessage('goal.notFound')).toBe('Goal not found')
  })

  it('fills the parameters the API sends after "?"', () => {
    expect(translateApiMessage('shield.insufficientPoints?cost=500&balance=120')).toBe(
      'Not enough points. You need 500 available points (current balance: 120 pts).',
    )
  })

  it('falls back to the generic sentence for anything else', () => {
    const generic = 'Something went wrong. Please try again.'
    expect(translateApiMessage('unknown.key')).toBe(generic)
    expect(translateApiMessage(undefined)).toBe(generic)
    expect(translateApiMessage(['goal.notFound'])).toBe(generic)
  })
})

describe('errorMessage()', () => {
  it("uses an Error's message, else the generic sentence", () => {
    expect(errorMessage(new Error('Goal not found'))).toBe('Goal not found')
    expect(errorMessage('boom')).toBe('Something went wrong. Please try again.')
  })
})
