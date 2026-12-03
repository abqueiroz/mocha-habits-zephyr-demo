import { useCallback, useSyncExternalStore } from 'react'
import type { GoalInput } from '@mocha-demo/api-types'

export interface UserGoalTemplate {
  id: string
  input: GoalInput
}

const STORAGE_KEY = 'mocha:goal-templates'
export const MAX_USER_GOAL_TEMPLATES = 6

const listeners = new Set<() => void>()
let cache: UserGoalTemplate[] | null = null

const read = (): UserGoalTemplate[] => {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    cache = Array.isArray(parsed) ? (parsed as UserGoalTemplate[]) : []
  } catch {
    cache = []
  }
  return cache
}

const write = (next: UserGoalTemplate[]) => {
  cache = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // storage unavailable: keep in memory only
  }
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useUserGoalTemplates() {
  const templates = useSyncExternalStore(subscribe, read, read)

  const add = useCallback((input: GoalInput) => {
    const current = read()
    const title = input.title.trim().toLowerCase()
    const entry: UserGoalTemplate = {
      id: crypto.randomUUID(),
      input: { ...input, endDate: null },
    }
    const others = current.filter(
      (t) => t.input.title.trim().toLowerCase() !== title,
    )
    if (others.length >= MAX_USER_GOAL_TEMPLATES) return
    write([entry, ...others])
  }, [])

  const remove = useCallback((id: string) => {
    write(read().filter((t) => t.id !== id))
  }, [])

  const isFull = templates.length >= MAX_USER_GOAL_TEMPLATES

  return { templates, add, remove, isFull }
}
