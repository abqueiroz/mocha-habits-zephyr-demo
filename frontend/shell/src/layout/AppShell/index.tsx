/*
 * From Mocha Habits (frontend/src/shell/app-shell.tsx), with the pages of this
 * demo only (Home, Performance, Goals): no notification bell. The pages
 * themselves come from the remotes, through the router.
 */
import { Suspense, useMemo } from 'react'
import { SidebarNav, Skeleton, type MenuGroupType } from '@mocha/design-system'
import { matchPath, Outlet, useLocation, useNavigate } from 'react-router'
import { useT } from '@mocha-demo/messages'
import { useDailyLogin, useTimezoneSync } from '../../hooks'
import { MobileTabBar } from './components/MobileTabBar'
import { OnboardingGate } from './components/OnboardingGate'
import { SidebarAccount } from './components/SidebarAccount'
import { NAVIGATION, navLabel } from './constants'
import { useDocumentTitle } from './hooks/useDocumentTitle'

export function AppShell() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const t = useT('common')

  useTimezoneSync()
  useDailyLogin()
  useDocumentTitle(pathname)

  const groups = useMemo<MenuGroupType[]>(
    () => [
      {
        id: 'main',
        label: '',
        items: NAVIGATION.map(({ id, path, icon, end }) => ({
          id,
          label: navLabel(t, id),
          icon,
          path,
          isActive: Boolean(matchPath({ path, end }, pathname)),
          onClick: () => navigate(path),
        })),
      },
    ],
    [navigate, pathname, t],
  )

  return (
    <div className="bg-surface-2 dark:bg-[var(--color-surface-shell)] overflow-hidden [&_main]:min-w-0 [&_main]:bg-surface-2 [&_main]:dark:bg-[var(--color-surface-shell)]">
      <SidebarNav
        collapsible="icon"
        mobileHidden
        mobileTrigger={false}
        mobileTriggerLabel={t('nav.openMenu')}
        showRail
        defaultOpen
        triggerInMenu
        CollapseText={t('appName')}
        groups={groups}
        footer={<SidebarAccount />}
      >
        {/*
          On a phone the page fills the screen and navigation is the tab bar at
          the bottom; the full menu opens from its "Mais" tab as a sheet. The
          framed card only appears once there is room around it (sm and up),
          and the sidebar from md up.
        */}
        <div className="flex h-dvh w-full min-w-0 flex-col sm:p-3">
          <div className="flex-1 min-h-0 min-w-0 overflow-y-auto bg-surface-1 dark:bg-[var(--color-surface-canvas)] px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 max-md:pb-tabbar sm:rounded-[8px] sm:border sm:border-outline-1/80 sm:px-8 sm:shadow-level-2">
            <Suspense fallback={<Skeleton variant="page" />}>
              {/* Keyed by path so each page settles in when it opens. */}
              <div key={pathname} className="mx-auto max-w-[1120px] animate-page-enter">
                <Outlet />
              </div>
            </Suspense>
          </div>
        </div>
        <MobileTabBar pathname={pathname} />
      </SidebarNav>
      <OnboardingGate />
    </div>
  )
}
