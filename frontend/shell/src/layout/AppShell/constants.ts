import { BarChart3, Home, ListChecks } from 'lucide-react'
import type { T } from '@mocha-demo/messages'

export const NAVIGATION = [
  { id: 'home', path: '/', icon: Home, end: true },
  { id: 'performance', path: '/performance', icon: BarChart3, end: false },
  { id: 'goals', path: '/goals', icon: ListChecks, end: false },
] as const

export type NavigationId = (typeof NAVIGATION)[number]['id']

export const navLabel = (t: T<'common'>, id: NavigationId) => t(`nav.${id}`)

/**
 * The destinations a person reaches for every day, in the thumb zone. The
 * account actions live behind the "Mais" tab, which opens the full menu as a
 * sheet.
 */
const TAB_IDS = ['home', 'goals', 'performance'] as const
export const TABS = TAB_IDS.map((id) => NAVIGATION.find((item) => item.id === id)!)
