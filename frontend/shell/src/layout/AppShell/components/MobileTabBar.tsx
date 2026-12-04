import { useSidebar } from '@mocha/design-system'
import { Menu } from 'lucide-react'
import { matchPath } from 'react-router'
import { useT } from '@mocha-demo/messages'
import { TABS, navLabel } from '../constants'
import { Tab } from './Tab'

/** Phone navigation. Rendered inside SidebarNav so "Mais" can open its menu. */
export function MobileTabBar({ pathname }: { pathname: string }) {
  const { openMobile, setOpenMobile } = useSidebar()
  const onTab = TABS.some(({ path, end }) => matchPath({ path, end }, pathname))
  const t = useT('common')

  return (
    <nav
      aria-label={t('nav.main')}
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-outline-1 bg-surface-1/95 pb-safe backdrop-blur-md md:hidden dark:bg-[var(--color-surface-canvas)]/95"
    >
      {TABS.map(({ id, path, icon, end }) => (
        <Tab
          key={id}
          to={path}
          end={end}
          icon={icon}
          label={navLabel(t, id)}
          active={Boolean(matchPath({ path, end }, pathname))}
        />
      ))}
      <Tab
        icon={Menu}
        label={t('nav.more')}
        active={openMobile || !onTab}
        onClick={() => setOpenMobile(!openMobile)}
      />
    </nav>
  )
}
