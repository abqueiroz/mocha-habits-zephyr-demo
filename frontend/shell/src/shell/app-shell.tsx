import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  Button,
  SidebarNav,
  Skeleton,
  Tooltip,
  Typography,
  useSidebar,
  type MenuGroupType,
} from '@mocha/design-system'
import {
  BarChart3,
  HelpCircle,
  Home,
  ListChecks,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { matchPath, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { logout, queryClient, SESSION_KEY, useSessionUser } from '@mocha-demo/api-client'
import { useMutation } from '@tanstack/react-query'
import { useT, type T } from '@mocha-demo/messages'
import { openOnboardingTour, useOnboardingState, useThemeMode } from '@mocha-demo/state'
import { UserAvatar } from '@mocha-demo/ui'
import { useTimezoneSync } from '../features/auth/use-timezone-sync'
import { useDailyLogin } from '../features/profile/use-daily-login'

/*
 * From Mocha Habits (frontend/src/shell/app-shell.tsx), with the pages of this
 * demo only (Home, Performance, Goals): no notification bell. The pages
 * themselves come from the remotes, through the router.
 */

const NAVIGATION = [
  { id: 'home', path: '/', icon: Home, end: true },
  { id: 'performance', path: '/performance', icon: BarChart3, end: false },
  { id: 'goals', path: '/goals', icon: ListChecks, end: false },
] as const

type NavigationId = (typeof NAVIGATION)[number]['id']

const navLabel = (t: T<'common'>, id: NavigationId) => t(`nav.${id}`)

/**
 * The destinations a person reaches for every day, in the thumb zone. The
 * account actions live behind the "Mais" tab, which opens the full menu as a
 * sheet.
 */
const TAB_IDS = ['home', 'goals', 'performance'] as const
const TABS = TAB_IDS.map((id) => NAVIGATION.find((item) => item.id === id)!)

function Tab({
  icon: Icon,
  label,
  active,
  badge = false,
  disabled = false,
  ...props
}: {
  icon: LucideIcon
  label: string
  active: boolean
  badge?: boolean
  disabled?: boolean
} & ({ to: string; end: boolean } | { onClick: () => void })) {
  const className =
    'group/tab flex min-w-0 flex-1 flex-col items-center gap-1 pt-2 pb-1.5 text-[11px] font-medium leading-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-main'
  const content = (
    <>
      <span
        className={`relative flex h-7 w-12 items-center justify-center rounded-control transition-colors duration-150 ${active
          ? 'bg-primary-subtle/60 text-primary-main'
          : 'text-content-secondary group-active/tab:bg-action-hover'
          }`}
      >
        <Icon className="size-[22px]" strokeWidth={active ? 2.25 : 1.9} aria-hidden />
        {badge && (
          <span
            className="absolute top-0.5 right-2 size-2 rounded-full bg-error-main ring-2 ring-surface-1"
            aria-hidden
          />
        )}
      </span>
      <span className={`truncate ${active ? 'text-primary-main' : 'text-content-secondary'}`}>
        {label}
      </span>
    </>
  )

  if (disabled) {
    return (
      <button type="button" disabled className={`${className} opacity-50`}>
        {content}
      </button>
    )
  }
  if ('to' in props) {
    return (
      <NavLink
        to={props.to}
        end={props.end}
        className={className}
        aria-current={active ? 'page' : undefined}
      >
        {content}
      </NavLink>
    )
  }
  return (
    <button type="button" className={className} onClick={props.onClick}>
      {content}
    </button>
  )
}

/** Phone navigation. Rendered inside SidebarNav so "Mais" can open its menu. */
function MobileTabBar({ pathname }: { pathname: string }) {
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

function SidebarAccount() {
  const user = useSessionUser()
  const navigate = useNavigate()
  const { setOpenMobile } = useSidebar()
  const { resolvedTheme, toggleTheme } = useThemeMode()
  const t = useT('common')
  const leave = useMutation({
    mutationFn: logout,
    // Signed out here even if the API couldn't be reached: the token is gone.
    onSettled: () => {
      queryClient.clear()
      queryClient.setQueryData(SESSION_KEY, null)
      navigate('/login')
    },
  })

  return (
    <div className="flex flex-col gap-2 p-3 group-data-[collapsible=icon]:items-center">
      <div className="flex min-w-0 items-center gap-2">
        <UserAvatar name={user.name} avatarUrl={user.avatarUrl} className="size-8" />
        <div className="min-w-0 group-data-[collapsible=icon]:hidden">
          <Typography as="p" variant="body-2" weight="medium" className="truncate">
            {user.name}
          </Typography>
          <Typography as="p" variant="caption" color="secondary" className="truncate">
            {user.email}
          </Typography>
        </div>
      </div>
      <div className="flex gap-1 group-data-[collapsible=icon]:flex-col">
        <Tooltip content={t('account.howItWorks')}>
          <Button
            variant="text"
            size="icon-sm"
            onClick={openOnboardingTour}
            aria-label={t('account.openTour')}
          >
            <HelpCircle aria-hidden />
          </Button>
        </Tooltip>
        <Tooltip content={resolvedTheme === 'dark' ? t('account.lightTheme') : t('account.darkTheme')}>
          <Button
            variant="text"
            size="icon-sm"
            onClick={toggleTheme}
            aria-label={
              resolvedTheme === 'dark' ? t('account.useLightTheme') : t('account.useDarkTheme')
            }
          >
            {resolvedTheme === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
          </Button>
        </Tooltip>
        <Tooltip content={t('nav.settings')}>
          <Button
            variant="text"
            size="icon-sm"
            onClick={() => {
              // Like the navigation items: on phones the menu sheet gives way to the page.
              setOpenMobile(false)
              navigate('/settings')
            }}
            aria-label={t('nav.settings')}
          >
            <Settings aria-hidden />
          </Button>
        </Tooltip>
        <Tooltip content={t('account.logout')}>
          <Button
            variant="text"
            size="icon-sm"
            onClick={() => leave.mutate()}
            aria-label={t('account.logout')}
          >
            <LogOut aria-hidden />
          </Button>
        </Tooltip>
      </div>
    </div>
  )
}

/** Names the tab after the current page. */
function useDocumentTitle(pathname: string) {
  const t = useT('common')
  const appName = t('appName')
  const current = NAVIGATION.find(({ path, end }) => matchPath({ path, end }, pathname))
  const page = matchPath('/settings', pathname)
    ? t('nav.settings')
    : current && navLabel(t, current.id)

  useEffect(() => {
    document.title = page ? `${page} · ${appName}` : appName
  }, [page, appName])

  useEffect(() => () => void (document.title = appName), [appName])
}

/**
 * The tour is seen once per person, so its code (texts, presets, layout) is
 * only downloaded when it is about to open: on the first visit, or from
 * "How it works".
 */
const OnboardingDialog = lazy(async () => ({
  default: (await import('../features/onboarding/onboarding-dialog')).OnboardingDialog,
}))

function OnboardingGate() {
  const user = useSessionUser()
  const { isOpen } = useOnboardingState(user.publicId)
  // Once opened it stays mounted, so closing can play its exit animation.
  const [requested, setRequested] = useState(isOpen)
  if (isOpen && !requested) setRequested(true)
  if (!requested) return null
  return (
    <Suspense fallback={null}>
      <OnboardingDialog />
    </Suspense>
  )
}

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
