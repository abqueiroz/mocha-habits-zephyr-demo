import { useCallback, useSyncExternalStore } from 'react'

// From Mocha Habits (frontend/src/features/onboarding/onboarding-storage.ts).
const STORAGE_PREFIX = 'mocha:onboarding-seen:'

const listeners = new Set<() => void>()
let manualOpen = false

function notify() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function hasSeenOnboarding(publicId: string): boolean {
  if (!publicId) return true
  try {
    return localStorage.getItem(`${STORAGE_PREFIX}${publicId}`) === '1'
  } catch {
    return false
  }
}

export function markOnboardingSeen(publicId: string) {
  if (!publicId) return
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${publicId}`, '1')
  } catch {
    // ignore storage errors
  }
  manualOpen = false
  notify()
}

export function openOnboardingTour() {
  manualOpen = true
  notify()
}

export function closeOnboardingTour(publicId?: string) {
  if (publicId) {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${publicId}`, '1')
    } catch {
      // ignore storage errors
    }
  }
  manualOpen = false
  notify()
}

export function useOnboardingState(publicId: string) {
  const isOpen = useSyncExternalStore(
    subscribe,
    () => manualOpen || !hasSeenOnboarding(publicId),
    () => false,
  )

  const open = useCallback(() => {
    openOnboardingTour()
  }, [])

  const close = useCallback(() => {
    closeOnboardingTour(publicId)
  }, [publicId])

  return { isOpen, open, close }
}

