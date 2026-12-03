import { act, renderHook } from '@testing-library/react'
import {
  closeOnboardingTour,
  hasSeenOnboarding,
  markOnboardingSeen,
  openOnboardingTour,
  useOnboardingState,
} from './onboarding'

const ID = 'DZVW8ZYQLP'

beforeEach(() => {
  localStorage.clear()
  closeOnboardingTour()
})

describe('onboarding storage', () => {
  it('remembers, per person, that the tour was seen', () => {
    expect(hasSeenOnboarding(ID)).toBe(false)

    markOnboardingSeen(ID)

    expect(hasSeenOnboarding(ID)).toBe(true)
    expect(hasSeenOnboarding('OTHERPERSON')).toBe(false)
  })

  it('treats no id (session still loading) as seen, so the tour never flashes', () => {
    expect(hasSeenOnboarding('')).toBe(true)
  })
})

describe('useOnboardingState()', () => {
  it('opens the tour on the first visit and closes it for good', () => {
    const { result } = renderHook(() => useOnboardingState(ID))
    expect(result.current.isOpen).toBe(true)

    act(() => result.current.close())

    expect(result.current.isOpen).toBe(false)
    expect(hasSeenOnboarding(ID)).toBe(true)
  })

  it('reopens the tour on demand, for anyone listening', () => {
    markOnboardingSeen(ID)
    const first = renderHook(() => useOnboardingState(ID))
    const second = renderHook(() => useOnboardingState(ID))
    expect(first.result.current.isOpen).toBe(false)

    act(() => openOnboardingTour())

    expect(first.result.current.isOpen).toBe(true)
    expect(second.result.current.isOpen).toBe(true)

    act(() => first.result.current.close())
    expect(second.result.current.isOpen).toBe(false)
  })

  it('opens through the hook too', () => {
    markOnboardingSeen(ID)
    const { result } = renderHook(() => useOnboardingState(ID))

    act(() => result.current.open())

    expect(result.current.isOpen).toBe(true)
  })
})
